# G3 — First Deterministic Growth Path

STATUS: FIRST SLICE LOCAL + MAINCLOUD PASS — VERCEL PENDING

- Evaluation date: pending
- Scope: DR-0300 through DR-0351
- Previous gate: G2 `PASSED`

## Current slice

The first G3 slice implements Blinkseed → Pollen as the smallest deterministic evolution route.
It must preserve partner identity, care state, ownership, content release, and ruleset version while
recording an immutable form-history transition.

## Gate blockers

- Pollen evidence foundations;
- complete Cinderlyn and Mirebit executable routes;
- shared-staging desktop/mobile verification.

## First-slice local evidence

- executable `requirements.blinkseed.pollen` with a versioned 600-second maturity gate;
- generic domain evaluator with 4 focused tests covering conditions, blockers, and score;
- private `pet_form_history` table and caller-scoped `my_partner_form_history` view;
- idempotent `evolve_partner` reducer preserving `pet_id`, care state, ownership, and ruleset;
- `my_active_partner` growth projection with target, ready-at timestamp, and safe recognized hint;
- Habitat countdown, dynamic Blinkseed/Pollen presentation, evolution action, and history list;
- local cross-stack browser test proving Blinkseed → Pollen, unchanged `pet_id`, two history rows,
  care after evolution, reload persistence, and second-identity isolation;
- duplicate `evolve_partner` command recorded exactly once;
- `corepack pnpm verify` passed with 49/49 Vitest tests;
- standard Playwright passed 18/18 desktop/mobile tests;
- production Vue/PWA build passed;
- local staging schema gate passed for module `0.3.0-growth-foundation`, schema `3`.

The local cross-stack smoke uses a temporary module copy that changes both onboarding timers to zero.
Tracked content and production builds retain 600 seconds for Egg incubation and 600 seconds for
Blinkseed stage maturity.

## Shared staging evidence

- database: `digital-realms-staging-talorvi`;
- migration mode: `--delete-data=never`;
- module version: `0.3.0-growth-foundation`;
- schema version: `3`;
- `pet_form_history` created as a private table;
- `my_active_partner` replaced with the growth projection;
- `my_partner_form_history` created as a caller-scoped view;
- `evolve_partner` and committed generated bindings passed the staging schema gate.

The view-shape change intentionally disconnected existing clients once. Matching Vercel bindings
must be deployed before the first slice is marked externally verified.
