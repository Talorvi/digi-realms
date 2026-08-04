# G74 — Canonical pre-production database reset

## Result

Pending implementation verification.

## Required evidence

- guarded reset command with explicit database-name confirmation;
- local reset smoke with non-empty player state before the reset;
- all persisted tables checked after reset;
- only five global tables retaining rows:
  - `module_info` — 1;
  - `world_calendar_state` — 1;
  - `world_calendar_schedule` — 1;
  - `expedition_region_weather_state` — 3;
  - `expedition_weather_schedule` — 3;
- Maincloud reset and post-reset verification;
- current module and frontend smoke after the reset.
