# Backend setup

Provision a PostgreSQL database (for example Neon). Set DATABASE_URL locally and in Vercel. Use a supported Node version for Next.js 16. Run npm install, npm run db:generate, npm run db:migrate -- --name init against a development database. Review and commit the generated migration before applying it to production with npm run db:deploy. Do not use development migrations against production.

The schema is a foundation only. No user data is sent to the server yet. Authentication and owner-scoped APIs must be implemented before cloud synchronization. Never accept a user ID from a client as proof of identity. Validate input and use authenticated session identity for every query. Existing browser data remains untouched.
