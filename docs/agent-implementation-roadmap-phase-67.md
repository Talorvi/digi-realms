# Phase 67 — Seeded world climate fields

## Goal

Replace independent per-window weather selection with a deterministic random-access climate model
that can reconstruct the same regional weather arbitrarily far into the past or future from a world
seed. Preserve the existing six-hour expedition weather contract while establishing a foundation for
large world-weather simulations.

## Allowed paths

- `packages/domain/src/expeditions/**`
- `modules/game/src/index.ts`
- `tools/spacetime/smoke-expedition-preparation.sh`
- `tools/spacetime/smoke-expedition-weather-migration.sh`
- `tools/spacetime/smoke-journal-research-migration.sh`
- `tools/spacetime/publish-staging.sh`
- `docs/agent-implementation-roadmap-phase-67.md`
- `docs/decisions/0078-seeded-world-climate-fields.md`
- `docs/gates/G72-seeded-world-climate-fields.md`
- `README.md`

## Acceptance

1. A world seed, region key, and signed six-hour sequence always resolve to the same climate and
   weather.
2. The model supports timestamps before and after the weather epoch without replaying intermediate
   windows.
3. A different seed creates a different complete weather history.
4. Every window derives temperature, moisture, pressure, wind, and instability before selecting a
   weather class.
5. Large pressure systems remain correlated across regions while local climate biases preserve
   distinct regional distributions.
6. Consecutive climate windows change smoothly rather than behaving as independent weighted rolls.
7. The public forecast remains current plus three future windows and does not expose route outcomes.
8. A pure domain simulation API can materialize bounded multi-region historical or future ranges.
9. Existing expedition run and event weather snapshots remain immutable.
10. Schema 53 remains compatible; the model update requires no new database columns.
11. Domain, module, lint, type, build, migration, expedition smoke, and full verification checks pass.

## Compatibility

The weather ruleset advances from `expeditions-weather-1` to `expeditions-weather-2`. Current regional
state rows are reconciled to the new deterministic model on connection or scheduled transition.
Existing expedition snapshots keep their stored weather and are never recomputed. The SpaceTimeDB
schema remains at version 53.
