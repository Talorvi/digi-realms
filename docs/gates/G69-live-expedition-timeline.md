# G69 — live expedition timeline

## Gate

The player can start a private expedition and observe a server-authored sequence of route events as
they are reached, without receiving future event information or duplicate completion rewards.

## Acceptance evidence

- four supported durations produce 3, 5, 8, and 12 ordered nodes;
- deterministic generation is covered by domain tests;
- routes with five or more nodes include positive and negative events;
- future nodes expose only a pending tone and generic copy;
- scheduled reducers reveal nodes and complete runs authoritatively;
- completed runs grant currency, materials, and partner experience idempotently;
- companions on expeditions are unavailable to conflicting reducers;
- the web client subscribes to all expedition views and updates nodes reactively;
- the responsive Expeditions screen shows a live clock, progress, event circles, field notes,
  material wallet, planner, and recent reports;
- reload preserves the same active route and hidden future nodes;
- type, unit, module-build, binding, web-build, and cross-stack checks pass.

## Result

Passed.

- repository verification: 59 test files and 421 tests passed;
- SpaceTimeDB module build and generated-binding drift check passed;
- schema 49-to-51 migration preserved partner history, backfilled journal state idempotently, and
  created no expedition records for existing players;
- desktop cross-stack: 9 of 9 passed;
- mobile cross-stack: 6 of 6 passed;
- the expedition privacy, reload, and scheduled live-reveal scenario passed on desktop and mobile;
- unavailable-backend smoke: 1 of 1 passed;
- released non-destructively to permanent Maincloud staging as part of module
  `0.74.0-regional-weather-fronts`, schema 53.
