# Dayline

A mobile-first personal planner.

## Run
Open index.html in a modern browser, or serve the repository using `python -m http.server 8000` and visit localhost:8000.

## Implemented
- Task creation, completion and deletion
- Daily habit check-ins
- Task progress
- Local storage and theme preference
- Basic add/done commands

## Roadmap
1. Date-based planning and time blocks.
2. Server-side AI integration with validated task actions and confirmation for destructive changes.
3. Authentication, PostgreSQL persistence and per-user access controls.
4. Voice capture, calendar integration and PWA installation.
5. Automated tests, accessibility review and deployment.

## Limitations
This is an untested browser-only prototype, not a production AI service. Data is stored on the current browser, tasks are not yet date-scoped, and there is no account or cross-device sync. Never commit API keys or personal data.
