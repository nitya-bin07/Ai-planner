# Dayline cloud setup

1. Add a Neon PostgreSQL connection string as DATABASE_URL in Vercel production environment variables. Preview environments should have a separate Neon branch/database or no DATABASE_URL. For migrations, optionally set DATABASE_URL_UNPOOLED from Neon's non-pooled connection; the deployment script can derive the direct host from a standard Neon pooled endpoint.
2. For Google sign-in, create a Web application OAuth client in Google Auth Platform. Add the exact production origin as an authorized JavaScript origin, and its /api/auth/callback/google address as an authorized redirect URI. For a testing consent screen, add your Google account to Test users.
3. Set AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, AUTH_URL (the exact HTTPS production origin) and AUTH_SECRET in Vercel production. Generate AUTH_SECRET locally with node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))". Never paste secrets in a chat or commit them.
4. Redeploy production. The build script runs Prisma's committed migrate deploy if DATABASE_URL is set on the production Vercel build.
5. Open /sync, sign in, and explicitly save a local backup. On another device, sign into the same Google account and restore. No automatic upload, import or merge occurs. To move between different deployment domains, download the local backup from /sync on the old domain and import it on the new domain. Compare-and-swap revision checks reject stale writes.

The application uses Auth.js with verified Google identities, server-owned user IDs, Zod-validated requests, same-origin writes, per-user relational reads/writes and versioned transactions. Public dashboard data remains stored in the current browser, including after signing out. On shared devices, export data and clear the site's local storage before handing the device to another person.

Local development: npm install; configure .env; npm run db:migrate -- --name init only against a development database; npm run dev. Never run development migrations against production. Review production migration history before deployment if the database is not empty. The initial migration assumes a new database.
