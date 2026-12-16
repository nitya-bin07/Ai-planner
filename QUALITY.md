# Dayline release checks

- Run npm ci, npm run typecheck, npm test, npm run build on Node 22.18+.
- Verify the original Vercel project deploys the intended commit; duplicates are not production.
- In a fresh browser: welcome, skip/replay intro, guest setup, all wheel links, every workspace, six themes, mobile and desktop widths, keyboard navigation, reduced motion.
- With a disposable test account: Google sign-in, create task/habit/goal/journal, reload, verify same account on another device, check conflict recovery, sign out and verify isolation. Email verification requires configured Resend sender and API key.
- Export backup before destructive tests. Test airplane mode after offline shell reports ready, edit locally, reconnect and verify sync. Never use real journal data for automated tests.
- Compare reference video and deployed UI side by side. Build success is not a substitute for these checks.

## Responsive release matrix
Phone: 320x568, 360x800, 390x844, 430x932, landscape 844x390. Tablet: 768x1024. Desktop: 1280x720, 1440x900, 1920x1080. Verify horizontal overflow is limited to designated heatmaps/tables; input focus and soft keyboard; intro wheel and equivalent touch links; drawer close and keyboard focus; desktop expanded/collapsed rail; theme contrast; task movement without drag. Test physical Android Chrome and iOS Safari separately. Do not mark passed from CSS inspection alone.
