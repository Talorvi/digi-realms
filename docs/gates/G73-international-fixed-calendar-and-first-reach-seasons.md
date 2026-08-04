# G73 — International Fixed Calendar and First Reach seasons

## Goal

Verify that Digital Realms has one server-authoritative civil date, a complete thirteen-month fixed
calendar, recurring ecological seasons, and distinct local expressions for the first playable world
slice without changing player-local care time or historical expedition records.

## Acceptance evidence

- thirteen original twenty-eight-day months are ordered from Brumel through Stillara, with Sol
  retained as the seventh month;
- seven original weekday names repeat identically in every ordinary month;
- Leap Day sits outside month and week boundaries between Celes and Sol;
- Year Day sits outside month and week boundaries after Stillara;
- Gregorian leap rules cover ordinary years, century exceptions, and divisible-by-400 years;
- one persisted world-calendar state and one midnight UTC schedule exist globally;
- public calendar and First Reach season views are caller-safe and shared by every player;
- Rootwake, Bloomreach, High Sol, Driftfall, and Deepquiet provide continuous climate context;
- Nova Nest, Mosslight Shallows, Rootglass Ravine, and Windscar Canopy expose distinct expressions for
  every global season;
- the seeded weather field consumes global and regional seasonal modifiers before weather
  classification;
- the application shell, full calendar screen, and expedition planner expose the relevant date and
  seasonal context on desktop and mobile;
- schema 53-to-54 preserves player supplies and regional weather and reconciles calendar state
  idempotently;
- historical expedition weather snapshots, local care windows, evolution clocks, and unavailable
  backend behaviour remain unchanged.

## Result

Passed and deployed.

- `pnpm verify`: 60 test files and 441 tests passed;
- calendar domain tests: 7/7;
- dedicated world-calendar smoke: 1/1 desktop and 1/1 mobile;
- dedicated expedition smoke: 1/1 desktop and 1/1 mobile;
- full cross-stack smoke: 10/10 desktop, 7/7 mobile, and 1/1 unavailable backend;
- schema 53-to-54 migration preserved the fixture player, revision-4 supply inventory with 9 field
  rations and 6 medical kits, and all three regional weather rows;
- migration produced exactly one calendar state, one midnight schedule, three weather states, and
  three weather schedules and remained idempotent;
- verified current fixture date: `Vespera, 20 Zephra 2026`, `Driftfall`;
- verified module version: `0.76.1-world-calendar-seasons`, schema 54;
- stale pre-G72 weather schedules were reconciled from six rows to exactly three current rows on the
  permanent Maincloud database;
- release commits `ae84719`, `6956b1f`, and `c9e368f` were pushed to `origin/main`;
- permanent Maincloud database `digital-realms-staging-talorvi` exposes one world date, one midnight
  schedule, four First Reach expressions, three current weather states, and three weather schedules;
- production Vercel deployment `digi-realms-web-2j65-nb6a7akqv` reached `READY` behind
  `https://digi-realms-web-2j65.vercel.app/`;
- production public-calendar smoke passed 1 of 1 against the Maincloud-backed deployment;
- server-private content remained absent from the production web bundle.
