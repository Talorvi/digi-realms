# Phase 63 — Persistent journal research and account progression

## Goal

Replace frontend-only Journal progression with server-authoritative species research, account
experience, mission unlocks, achievements, and a privacy-safe evolution-tree projection.

## Allowed paths

- `packages/domain/src/journal/**`
- `packages/contracts/src/index.ts`
- `modules/game/src/index.ts`
- `apps/web/src/generated/**`
- `apps/web/src/services/spacetime/**`
- `apps/web/src/stores/spacetime-session.ts`
- `apps/web/src/features/journal/**`
- `apps/web/src/views/JournalView.vue`
- `tools/spacetime/smoke-journal-research-migration.sh`
- `package.json`
- `docs/decisions/0074-persistent-journal-research-and-safe-evolution-projection.md`
- `docs/gates/G68-persistent-journal-research.md`
- `README.md`

## Acceptance

1. Species research points and exact research states persist per player and species.
2. Research observations and clues remain traceable to their authoritative source records.
3. Account experience, level, and title persist and use deterministic domain thresholds.
4. Mission unlocks and achievements persist and are reconstructed idempotently for existing players.
5. The Journal no longer derives research state, player rank, or achievement completion in Vue.
6. Caller-scoped evolution-tree views cover every canonical family, expose discovered keys, and
   never expose hidden or future species and route keys.
7. Domain tests prove research thresholds, account levels, and hidden-key removal.
8. A schema 49-to-50 smoke proves backfill idempotence without changing existing form history.
9. Generated bindings, contracts, web subscriptions, and the Journal UI consume the new views.
10. Full repository verification and the web-to-SpaceTimeDB smoke pass.

## Compatibility

Schema 50 adds tables and caller-scoped views. Existing gameplay tables, stable keys, reducers, and
stored partner histories remain compatible. The migration reconciler derives the new state from
existing immutable records.

## Verification path

- normal repository verification;
- generated-binding drift check;
- schema 49-to-50 journal-research migration smoke;
- web production build;
- desktop and mobile web-to-SpaceTimeDB smoke.
