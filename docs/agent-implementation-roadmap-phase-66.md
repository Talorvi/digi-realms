# Phase 66 — Regional weather fronts

## Goal

Add a shared, server-authoritative weather cycle to expedition regions, expose a useful forecast,
and make actual field conditions affect route setbacks, hazard risk, and material recovery without
revealing future event outcomes.

## Allowed paths

- `packages/domain/src/expeditions/**`
- `packages/contracts/src/index.ts`
- `modules/game/src/index.ts`
- `apps/web/src/generated/**`
- `apps/web/src/services/spacetime/**`
- `apps/web/src/stores/spacetime-session.ts`
- `apps/web/src/features/expeditions/**`
- `apps/web/src/views/ExpeditionsView.vue`
- `apps/web/e2e-cross-stack/expedition-live-timeline.spec.ts`
- `tools/spacetime/create-fast-test-module.sh`
- `tools/spacetime/smoke-expedition-preparation.sh`
- `tools/spacetime/smoke-expedition-weather-migration.sh`
- `docs/decisions/0077-regional-weather-fronts.md`
- `docs/gates/G71-regional-weather-fronts.md`
- `README.md`
- `package.json`

## Acceptance

1. Every expedition region has one shared current weather front.
2. Fronts advance deterministically in contiguous six-hour windows.
3. The server maintains one scheduled transition per region.
4. The public forecast exposes the current front and the next three periods.
5. Weather changes event-tone pressure, hazard risk, and selected material yields.
6. The Weather Cloak remains the strongest preparation against weather hazards.
7. Every expedition stores immutable departure weather.
8. Every route event stores the weather active at its reveal time.
9. Forecast weather is public while future event tone, reward, risk roll, and consequence remain
   private.
10. Existing schema-52 players and expedition supplies survive the schema-53 update unchanged.
11. Desktop, mobile, domain, type, lint, build, bindings, migration, and private-content checks pass.

## Compatibility

Schema 53 adds separate weather-state, schedule, run-snapshot, and event-snapshot tables. Existing
schema-52 expedition rows remain valid and appear without historical weather when no snapshot exists.
No existing partner, inventory, preparation, or reward column is rewritten.
