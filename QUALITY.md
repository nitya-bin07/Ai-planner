# Dayline release checks

- Run npm ci, npm run typecheck, npm test, npm run build on Node 22.18+.
- Verify the original Vercel project deploys the intended commit; duplicates are not production.
- In a fresh browser: welcome, skip/replay intro, guest setup, all wheel links, every workspace, six themes, mobile and desktop widths, keyboard navigation, reduced motion.
- With a disposable test account: Google sign-in, create task/habit/goal/journal, reload, verify same account on another device, check conflict recovery, sign out and verify isolation. Email verification requires configured Resend sender and API key.
- Export backup before destructive tests. Test airplane mode after offline shell reports ready, edit locally, reconnect and verify sync. Never use real journal data for automated tests.
- Compare reference video and deployed UI side by side. Build success is not a substitute for these checks.
