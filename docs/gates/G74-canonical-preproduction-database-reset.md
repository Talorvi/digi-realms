# G74 — Canonical pre-production database reset

## Result

Passed on 2026-08-04.

## Evidence

- `tools/spacetime/reset-staging-data.sh` refuses to run unless
  `SPACETIME_ALLOW_DESTRUCTIVE_RESET=true` and
  `SPACETIME_RESET_CONFIRM_DATABASE` exactly matches the target database;
- `corepack pnpm smoke:destructive-reset` created one player and one Egg, reset the local database,
  checked 101 persisted tables, and left every player-owned table empty;
- `corepack pnpm verify` passed with 61 test files and 445 tests, followed by successful module and
  PWA builds;
- Maincloud database `digital-realms-staging-talorvi` was reset with the current module using
  `--delete-data=always`;
- the reset removed 19 players, 18 Eggs, 15 partners, 9 account technique unlocks, 14 partner
  technique rows, 2 loadouts, 4 legacy practice battles, 1 rich practice battle, and 3 team battles;
- an independent post-reset query confirmed zero rows in player, Egg, partner, technique, loadout,
  practice-battle, rich-battle, team-battle, and expedition-run tables;
- all 101 persisted tables were checked after the Maincloud reset;
- only five global tables retain rows:
  - `module_info` — 1;
  - `world_calendar_state` — 1;
  - `world_calendar_schedule` — 1;
  - `expedition_region_weather_state` — 3;
  - `expedition_weather_schedule` — 3;
- Maincloud remains on module `0.76.1-world-calendar-seasons`, schema 54;
- the public production calendar smoke passed against `digi-realms-web-2j65.vercel.app` after the
  reset.

## Release

- reset tooling commit: `bb82267 chore(db): add guarded staging reset`;
- database identity was preserved while its data was recreated from canonical module initialization;
- all staging users must register and choose a starter again.
