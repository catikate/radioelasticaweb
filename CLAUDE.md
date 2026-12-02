# Radio Elástica: instructions for Claude Code

Independent online radio from Barcelona. Site: https://radioelastica.com

## Stack
- Astro 4 with `output: 'hybrid'`, Netlify adapter, React 18 islands, Tailwind, nanostores, hls.js.
- Mixcloud is the CMS for episodes (API + GraphQL for the live stream). The calendar is a Google Sheet published as CSV (`CALENDAR_SHEET_URL`).
- `chat-worker/` is a separate package: Cloudflare Worker + Durable Object for the community chat. Do not touch it unless asked.
- Import alias: `@/` points to `src/`.

## Commands
- `npm run dev` (localhost:4321), `npm run build`, `npm run preview`, `npm run cf:usage`.
- Node 20 (see `netlify.toml`). There is no test script yet; if one exists when you read this, run it before and after your change.
- `npm run build` must pass before you say a task is finished.

## Conventions
- UI text and code comments are in Spanish. README and commit messages are in English, in Conventional Commits style (`feat`, `fix`, `docs`, `chore`).
- Keep JavaScript to a minimum: React is used for the live player (`src/components/player/LivePlayer.tsx`). Prefer Astro components and small inline scripts for everything else.
- Tailwind utilities first. Global CSS only in `src/styles/global.css`.
- Programs live in `src/lib/constants.ts` (`PROGRAMAS`). Episodes are routed by Mixcloud tags (see README).

## Time zones (critical)
- The station's zone is `Europe/Madrid` (`STATION_TZ` in `src/lib/calendarTime.ts`). Times in the Google Sheet are Barcelona wall-clock times.
- Always convert them to absolute instants with `stationTimeToMs` and format them with `Intl` in the visitor's zone. Never compare local `Date` getters (`getDay`, `getHours`) with Barcelona constants.
- Never format schedule times for visitors at build time: the build runs in UTC.
- Do not use `navigator.geolocation` or IP lookups. The browser time zone (`Intl.DateTimeFormat().resolvedOptions().timeZone`) is enough.
- Spec and acceptance criteria: `docs/spec-horario-local.md`.

## Rules
- No new dependencies without asking me first. Explain why `Intl` is not enough.
- Work on a branch, one commit per step, and show me the diff. Do not push to `main`: Netlify deploys from it.
- Secrets go in `.env` only. Never commit them or print their values.
- Do not change the Cloudflare proxy URL or the Mixcloud GraphQL query in `src/pages/api/live-url.ts` without asking.
- When something is ambiguous (for example which show is the official one), ask me. Do not guess.
- Say clearly what you could not verify (for example anything that needs the live stream or a real device).

## Known loose ends
- `src/components/home/OnAirStrip.tsx` and `src/lib/schedule.ts` (with `EMISSION` in `constants.ts`) are not imported anywhere now. Live detection comes from `/api/live-url` plus the calendar. Check again before deleting.
- The README still mentions `PlayerBar` and `OnAirStrip`. Update it when you touch those files.
- `formatDate` in `src/lib/mixcloud.ts` formats episode dates at build time (server zone is UTC), so a date near midnight can show a day off. Not covered by the spec.
