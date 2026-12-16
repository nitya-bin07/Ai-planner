import { handlers, authConfigured } from '../../../../auth';

export const runtime = 'nodejs';
export async function GET(request: Parameters<typeof handlers.GET>[0]) {
  if (!authConfigured) return Response.json({ error: 'Sign-in is not configured.' }, { status: 503 });
  return handlers.GET(request);
}
export async function POST(request: Parameters<typeof handlers.POST>[0]) {
  if (!authConfigured) return Response.json({ error: 'Sign-in is not configured.' }, { status: 503 });
  return handlers.POST(request);
}
