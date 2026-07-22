# G3 — First Deterministic Growth Path

STATUS: FIRST SLICE EXTERNALLY VERIFIED — PHASE CONTINUES

- Evaluation date: 2026-07-22
- Scope: DR-0300 through DR-0351
- Previous gate: G2 `PASSED`

## Current slice

The first G3 slice implements Blinkseed → Pollen as the smallest deterministic evolution route.
It must preserve partner identity, care state, ownership, content release, and ruleset version while
recording an immutable form-history transition.

## Gate blockers

- Pollen evidence foundations;
- complete Cinderlyn and Mirebit executable routes;
- shared-staging desktop/mobile verification of the complete Pollen branching flow.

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
were deployed before external growth verification began.

## Vercel → Maincloud canonical growth evidence

- deployment: `https://digi-realms-web-2j65.vercel.app/`;
- test: `apps/web/e2e-cross-stack/remote-canonical-loop.spec.ts`;
- duration: 20.1 minutes;
- staging player: `g3_mrwcmvc4`;
- Egg incubation used the real 600-second authoritative window;
- Blinkseed stage maturity used a second real 600-second authoritative window;
- the evolution action was unavailable before the target timestamp;
- `evolve_partner` transformed the active partner into `species.pollen` / `In-Training`;
- `pet_id` remained `019f8ae1-bc11-7000-8000-00006a222152` across both forms;
- care state, active ownership, content release, and ruleset remained attached to the same partner;
- form history contains sequence `0` Blinkseed and sequence `1` Pollen;
- the Pollen entry records `route.blinkseed.pollen` and `requirements.blinkseed.pollen`;
- the command ledger contains one `feed_partner` and one `evolve_partner` entry for the same partner;
- reload restored Pollen and both private history rows.

## First-slice decision

DR-0300 through DR-0323 are externally verified. G3 remains open because the phase gate also
requires Pollen evidence foundations and deterministic Cinderlyn/Mirebit route evaluation.
