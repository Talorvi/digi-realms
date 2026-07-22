# G3 — First Deterministic Growth Path

STATUS: CARE EVIDENCE EXTERNALLY VERIFIED — PHASE CONTINUES

- Evaluation date: 2026-07-22
- Scope: DR-0300 through DR-0351
- Previous gate: G2 `PASSED`

## Current slice

The first G3 slice implements Blinkseed → Pollen as the smallest deterministic evolution route.
It must preserve partner identity, care state, ownership, content release, and ruleset version while
recording an immutable form-history transition.

The second slice adds neutral care evidence. Every successful feed, train, clean, sleep, or wake
command records one immutable event keyed by the same idempotent `command_id`. Events are assigned
to the partner form active when the command succeeds. The client receives only a caller-scoped
summary; raw events and future route interpretation remain private.

## Gate blockers

- bond, personality, and environment evidence foundations;
- care-call and grace-period semantics for response consistency and unresolved calls;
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

## Care-evidence local evidence

- pure current-form/lifetime evidence summarizer with 2 focused tests;
- private immutable `care_evidence_event` table;
- one event per successful `feed_partner`, `train_partner`, `clean_partner`,
  `put_partner_to_sleep`, or `wake_partner` command;
- event records preserve `command_id`, form sequence, action key, state revisions, content release,
  ruleset version, and timestamp;
- failed care commands create no evidence;
- duplicate command retries create no duplicate evidence;
- caller-scoped `my_care_evidence_summary` exposes only neutral counts and last confirmed action;
- Habitat displays lifetime count, current-form counts, category totals, action variety, and the
  latest confirmed action without exposing route scoring;
- local cross-stack browser test verifies zero state, five confirmed actions, live projection
  updates, current-form assignment, reload persistence, and second-identity isolation;
- SQL smoke confirms exactly five CLI evidence rows despite a duplicate feed retry;
- `corepack pnpm verify` passed with 51/51 Vitest tests;
- standard Playwright passed 18/18 desktop/mobile tests;
- production Vue/PWA build passed;
- local staging schema gate passed for module `0.4.0-care-evidence`, schema `4`.

## Care-evidence shared staging evidence

- database: `digital-realms-staging-talorvi`;
- migration mode: `--delete-data=never`;
- module version: `0.4.0-care-evidence`;
- schema version: `4`;
- `care_evidence_event` created as a private table with indexes by pet and player;
- `my_care_evidence_summary` created as a caller-scoped view;
- existing partner, form-history, command-ledger, Egg, and player tables were preserved;
- committed generated bindings match the published Maincloud schema;
- matching Vercel client verification passed.

## Vercel → Maincloud care-evidence evidence

- deployment: `https://digi-realms-web-2j65.vercel.app/`;
- test: `apps/web/e2e-cross-stack/remote-canonical-loop.spec.ts`;
- duration: 20.1 minutes;
- staging player: `g3_mrweciia`;
- active partner remained `019f8b0d-9fa0-7000-8000-000065204748` across Blinkseed and Pollen;
- Blinkseed feed created one event at `form_sequence = 0` with revision `1 → 2`;
- the lifetime summary remained `1` after evolution while the Pollen current-form count reset to `0`;
- Pollen training created one event at `form_sequence = 1` with revision `4 → 5`;
- the final summary reported lifetime count `2`, Pollen current-form count `1`, and one training action;
- reload restored Pollen, both form-history rows, and the same evidence summary;
- Maincloud SQL confirmed exactly two evidence rows with distinct command IDs and correct action keys.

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

DR-0300 through DR-0330 are externally verified. G3 remains open because the phase gate also
requires bond, personality, environment, care-call semantics, and deterministic Cinderlyn/Mirebit
route evaluation.
