# Phase 64 — Live expedition timeline foundation

## Goal

Create a server-authoritative expedition vertical slice with observable route events, hidden future
outcomes, scheduled live updates, basic rewards, and a responsive event-node visualization.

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
- `docs/decisions/0075-server-authoritative-live-expedition-timelines.md`
- `docs/gates/G69-live-expedition-timeline.md`
- `README.md`

## Acceptance

1. Supported durations generate 3, 5, 8, and 12 ordered event nodes.
2. Routes use deterministic random generation and longer routes contain both positive and negative
   events.
3. Future event details and rewards are inaccessible through public views.
4. Events reveal through server schedules and appear without a page reload.
5. Completion is idempotent and grants currency, placeholder materials, and bounded partner XP.
6. A companion cannot participate in conflicting gameplay while away.
7. The Expeditions view supports route preparation, a live progress clock, event circles, a field
   feed, wallet totals, and completed-run reports.
8. The timeline remains usable at mobile widths and respects reduced-motion preferences.
9. Domain, client, build, binding, privacy, and cross-stack tests pass.

## Compatibility

Schema 51 adds private expedition tables, a scheduled table, caller-scoped views, and one reducer.
Existing partner, care, research, combat, and journal rows remain unchanged. The new reward wallet
starts at zero for existing players.

## Deferred balance slices

- consumable provisions and expedition equipment;
- camp buildings and construction costs;
- expedition injuries, health conditions, and explicit risk mitigation;
- group-egg research progress and discovery campaigns;
- multiple simultaneous expedition slots;
- region mastery and weather windows.

## Verification path

- domain unit tests and TypeScript;
- SpaceTimeDB module build;
- generated-binding drift check;
- web unit tests, typecheck, and production build;
- cross-stack route-start and future-event privacy test;
- full repository verification.
