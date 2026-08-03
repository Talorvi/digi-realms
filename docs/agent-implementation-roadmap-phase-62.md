# Phase 62 — Continuous top-down auto-battle

## Goal

Remove turn-like pacing from team combat by resolving production battles on a continuous tick clock
and presenting concurrent events together on a readable top-down battlefield.

## Allowed paths

- `packages/domain/src/combat/team-combat.ts`
- `packages/domain/src/combat/team-combat.test.ts`
- `modules/game/src/index.ts`
- `apps/web/src/features/battle-replay/**`
- `apps/web/src/features/battle-hub/BattleReplayHistory.vue`
- `apps/web/src/views/BattleView.vue`
- `apps/web/src/views/TeamBattleReplayView.vue`
- `apps/web/src/views/diagnostics/ReplayTestLabView.vue`
- `apps/web/e2e/replay-test-lab.spec.ts`
- `docs/decisions/0073-continuous-tick-combat-and-top-down-replay.md`
- `docs/gates/G67-continuous-top-down-auto-battle.md`
- `README.md`

## Acceptance

1. Production team combat continues beyond the legacy round cap until defeat or the technical tick
   safety guard.
2. Energy, cooldown, pressure and upkeep advance from tick-derived time.
3. The replay emits no standalone round scenes for new or stored team streams.
4. Consecutive same-tick beats from different actors merge into one presentation beat.
5. Merged beats expose every actor, action, target and projectile needed by the stage.
6. The team stage uses a flat top-down camera with no depth scaling or perspective transform.
7. User-facing team replay, history and diagnostic counters do not describe rounds.
8. Unit tests cover the continuous resolver and same-tick merge.
9. Playwright covers the top-down marker and tick counter.
10. Full repository verification and the relevant E2E suite pass.
11. The battlefield frontend uses Phaser rather than independently positioned DOM sprites.
12. Sprite, terrain, movement, projectile and AoE geometry use one scale-preserving tile transform.
13. Unit tests cover compact, large and changed-aspect viewports; Playwright compares rendered unit
    scale across compact, large and horde fixtures on desktop and mobile.

## Compatibility

Stored round fields remain readable and legacy resolver tests remain available. Generated bindings
are unchanged because the persistent table schema is unchanged.

## Verification path

- normal repository verification;
- web production build;
- replay-lab desktop and mobile Playwright tests;
- local SpaceTimeDB team-combat smoke when the runtime is available.
