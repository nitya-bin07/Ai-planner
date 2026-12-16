import { auth, authConfigured } from '../../../auth';
import { db } from '../../../lib/db';
import { ownerSchema, syncSaveSchema } from '../../../lib/snapshot';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const reply = (data: unknown, status = 200) => Response.json(data, {
  status, headers: { 'Cache-Control': 'private, no-store' },
});

async function identity() {
  if (!authConfigured || !process.env.DATABASE_URL) return null;
  const session = await auth();
  const user = session?.user;
  return user?.id && ownerSchema.safeParse(user.id).success && user.email ? { id: user.id, email: user.email } : null;
}
function unavailable() {
  return !authConfigured || !process.env.DATABASE_URL;
}

export async function GET() {
  if (unavailable()) return reply({ error: 'Cloud sync is not configured.' }, 503);
  try {
    const user = await identity();
    if (!user) return reply({ error: 'Sign in to use cloud sync.' }, 401);
    const result = await db.$transaction(async tx => {
      const profile = await tx.plannerProfile.findUnique({ where: { userId: user.id } });
      if (!profile) return { revision: 0, snapshot: null, updatedAt: null };
      const [tasks, habits, wellness] = await Promise.all([
        tx.task.findMany({ where: { userId: user.id }, select: { id: true, name: true, date: true, time: true, duration: true, done: true } }),
        tx.habit.findMany({ where: { userId: user.id }, include: { days: { select: { date: true } } } }),
        tx.wellness.findMany({ where: { userId: user.id } }),
      ]);
      const snapshot = {
        tasks,
        habits: habits.map(h => ({ id: h.id, name: h.name, days: h.days.map(d => d.date) })),
        water: Object.fromEntries(wellness.map(w => [w.date, w.water])),
        reading: Object.fromEntries(wellness.map(w => [w.date, w.reading])),
        life: profile.life ?? undefined, notes: profile.notes, goals: profile.goals, theme: profile.theme, hiddenWidgets: profile.hiddenWidgets,
      };
      return { revision: profile.revision, snapshot, updatedAt: profile.updatedAt.toISOString() };
    }, { isolationLevel: 'RepeatableRead' });
    return reply({ owner: user.id, email: user.email, ...result });
  } catch {
    return reply({ error: 'Cloud data could not be loaded. Check the deployment and database.' }, 503);
  }
}

class Conflict extends Error {}
export async function PUT(request: Request) {
  if (unavailable()) return reply({ error: 'Cloud sync is not configured.' }, 503);
  // Cookie-authenticated writes must originate from the application itself.
  const origin = request.headers.get('origin');
  const canonical = process.env.AUTH_URL;
  const host = request.headers.get('host');
  let validOrigin = false;
  try {
    const source = new URL(origin || '');
    validOrigin = canonical
      ? source.origin === new URL(canonical).origin
      : source.host === host && (source.protocol === 'https:' || (!process.env.VERCEL && source.protocol === 'http:'));
  } catch {}
  if (!validOrigin || !request.headers.get('content-type')?.startsWith('application/json')) {
    return reply({ error: 'Invalid request origin or content type.' }, 403);
  }
  try {
    const user = await identity();
    if (!user) return reply({ error: 'Sign in to use cloud sync.' }, 401);
    const raw = await request.text();
    if (Buffer.byteLength(raw, 'utf8') > 1000000) return reply({ error: 'Snapshot is too large.' }, 413);
    let json: unknown;
    try { json = JSON.parse(raw); } catch { return reply({ error: 'Invalid JSON.' }, 400); }
    const parsed = syncSaveSchema.safeParse(json);
    if (!parsed.success) return reply({ error: 'Planner data is invalid or exceeds its limits.' }, 400);
    const { owner, revision, snapshot } = parsed.data;
    if (owner !== user.id) return reply({ error: 'Account changed. Refresh before saving.' }, 403);
    const result = await db.$transaction(async tx => {
      const googleEmail=user.id.startsWith("google:")?user.email:null;
      await tx.user.upsert({ where: { id: user.id }, create: { id: user.id, email: googleEmail }, update: { email: googleEmail } });
      await tx.plannerProfile.upsert({ where: { userId: user.id }, create: { userId: user.id }, update: {} });
      // Compare-and-swap prevents stale devices from silently overwriting a newer backup.
      const changed = await tx.plannerProfile.updateMany({
        where: { userId: user.id, revision },
        data: { revision: { increment: 1 }, notes: snapshot.notes, goals: snapshot.goals,
          ...(snapshot.life ? { life: snapshot.life } : {}), theme: snapshot.theme, hiddenWidgets: snapshot.hiddenWidgets },
      });
      if (changed.count !== 1) throw new Conflict();
      await tx.task.deleteMany({ where: { userId: user.id } });
      await tx.habit.deleteMany({ where: { userId: user.id } });
      await tx.wellness.deleteMany({ where: { userId: user.id } });
      if (snapshot.tasks.length) await tx.task.createMany({ data: snapshot.tasks.map(t => ({ ...t, userId: user.id })) });
      if (snapshot.habits.length) await tx.habit.createMany({ data: snapshot.habits.map(h => ({ id: h.id, name: h.name, userId: user.id })) });
      const checks = snapshot.habits.flatMap(h => h.days.map(date => ({ userId: user.id, habitId: h.id, date })));
      if (checks.length) await tx.habitCheck.createMany({ data: checks });
      const days = new Set([...Object.keys(snapshot.water), ...Object.keys(snapshot.reading)]);
      if (days.size) await tx.wellness.createMany({ data: Array.from(days, date => ({
        userId: user.id, date, water: snapshot.water[date] ?? 0, reading: snapshot.reading[date] ?? 0,
      })) });
      const profile = await tx.plannerProfile.findUniqueOrThrow({ where: { userId: user.id } });
      return { revision: profile.revision, updatedAt: profile.updatedAt.toISOString() };
    }, { timeout: 15000 });
    return reply({ owner: user.id, email: user.email, snapshot, ...result });
  } catch (error) {
    if (error instanceof Conflict) return reply({ error: 'Another device updated the cloud. Refresh the backup before saving.' }, 409);
    return reply({ error: 'Cloud save failed. Your browser data was not changed.' }, 503);
  }
}
