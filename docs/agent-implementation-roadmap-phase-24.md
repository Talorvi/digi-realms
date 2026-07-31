# Digital Realms — Phase 24 player-aligned daily rhythm

## Objective

Replace unrestricted manual sleep/wake with a timezone-aware 16-hour active and 8-hour rest cycle that
is fair during overnight absence while preserving biological aging and evolution.

## Gate

Phase 24 closes through [G29 — First scheduled daily rest cycle](gates/G29-first-scheduled-daily-rest-cycle.md).

## Included scope

- versioned rest content and JSON Schema;
- deterministic IANA timezone and DST domain calculations;
- segmented offline care accumulation;
- player wake-time preference with next-wake activation and cooldown;
- scheduled and early rest states;
- paused care-call and timed-event deadlines;
- energy recovery without hunger, hygiene, or mood decay;
- evolution and biological age continuing during rest;
- shared action guard for care, training, battle, and terrarium interaction;
- schema 45 private state, schedules, immutable events, and caller-scoped views;
- Habitat routine settings and automatic-wake UX;
- reconnect and mobile verification.

## Excluded scope

- manual wake during the inactive window;
- species-specific chronotypes;
- sleep-quality injuries or lights-out care mistakes;
- vacation mode or caretaker delegation;
- push-notification guarantees;
- treating daily rest as library freeze.

## Verification commands

```bash
corepack pnpm format:check
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm content:validate
corepack pnpm content:test
corepack pnpm content:runtime:check
corepack pnpm test
corepack pnpm build:db
corepack pnpm bindings:check
corepack pnpm build:web
corepack pnpm smoke:web:spacetime
```
