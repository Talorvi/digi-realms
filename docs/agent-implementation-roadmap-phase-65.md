# Phase 65 — Expedition preparation and field risk

## Goal

Turn expedition materials into usable preparation, let players pack consumables and one durable
equipment item, and resolve private deterministic health risks when route events are revealed.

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
- `tools/spacetime/smoke-web-client.sh`
- `tools/spacetime/smoke-journal-research-migration.sh`
- `docs/decisions/0076-expedition-preparation-and-revealed-field-risk.md`
- `docs/gates/G70-expedition-preparation-and-field-risk.md`
- `README.md`

## Acceptance

1. Existing and new players receive a bounded starter supply exactly once.
2. Provisions and equipment have server-owned quantities or durability.
3. Crafting and repairs spend wallet materials idempotently.
4. Starting an expedition atomically consumes packed provisions and equipment durability.
5. The run persists the exact preparation snapshot.
6. Event generation applies deterministic preparation modifiers and preserves future-event privacy.
7. Revealed failed hazards can create a recoverable condition or compatible minor injury.
8. Expedition consequences never create permanent wounds or secondary Care Mistakes.
9. Vue displays inventory, costs, durability, packed items, successful mitigation, and consequences.
10. Schema 49 upgrades to schema 52 without changing existing partner or journal history.
11. Domain, type, lint, build, binding, migration, desktop, and mobile checks pass.

## Compatibility

Schema 52 adds preparation tables and columns to the uncommitted schema-51 expedition foundation.
Existing accounts are reconciled lazily and receive the same starter supplies as newly registered
accounts. Existing non-expedition gameplay records remain unchanged.
