import { spawnSync } from 'node:child_process';
// Production only; preview environments need their own database/migrations.
if (process.env.VERCEL_ENV === 'production' && process.env.DATABASE_URL) {
  let direct;
  try {
    direct = new URL(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
    if (!['postgres:', 'postgresql:'].includes(direct.protocol) || !direct.hostname || !direct.username) throw new Error();
  } catch {
    // URL parsing errors otherwise include the raw input, potentially a password.
    console.error('Invalid DATABASE_URL or DATABASE_URL_UNPOOLED: use the full PostgreSQL connection string from Neon, not the compute ID.');
    process.exit(1);
  }
  // Neon pooled hosts use a -pooler suffix on the endpoint label. Prefer the
  // direct connection for CLI migrations; runtime keeps the pooled URL.
  if (!process.env.DATABASE_URL_UNPOOLED && /\.(neon\.tech|neon\.com)$/.test(direct.hostname)) {
    direct.hostname = direct.hostname.replace(/-pooler\./, '.');
  }
  const result = spawnSync('node', ['node_modules/prisma/build/index.js', 'migrate', 'deploy'], {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: direct.href },
  });
  if (result.error || result.status !== 0) process.exit(result.status || 1);
}
