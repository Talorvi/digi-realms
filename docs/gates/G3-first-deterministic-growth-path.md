# G3 — First Deterministic Growth Path

STATUS: PASSED

- Evaluation date: 2026-07-24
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

The third slice adds bond foundations. Bond uses five versioned levels and integer experience. The
foundation grants bond only for the shared evolution memory, because current care buttons are not
yet tied to legitimate care calls, favourite activities, recovery, or other canonical meaningful
events.

The fourth slice adds continuous personality foundations. Eight signed axes persist on the partner
identity. Pulse Focus is the only currently justified impulse source and applies bounded discipline
and patience deltas with deterministic diminishing returns. Raw axes and events remain private;
the client receives only safe derived tendencies and never receives route scores.

The fifth slice adds continuous environment-affinity foundations. Warmth, moisture, and exploration
persist on the stable partner identity. Three explicit Pollen habitat interactions apply bounded
affinity deltas with deterministic diminishing returns. Raw axes and event rows remain private;
the client receives only safe derived labels and the latest confirmed exposure.

The sixth slice adds stage-aware random-event eligibility and selection. Event definitions,
eligibility, scope budgets, rarity weights, and server rolls are versioned. The first G3
pool is limited to bounded care, personality, bond or memory, environment, growth-timer, research,
and evolution-evidence effects. Item, health-condition, injury, and lifespan operators are reserved
for later phases that own those invariants.

The event catalog is layered. G3 must prove that one universal event, one event scoped to the
partner's persistent Egg-family provenance (`line.pulseglass`), and one Pollen-specific event can all
be eligible through the same engine. A stable `originLineKey` must survive evolution and must not be
inferred from the current species.

The seventh slice materializes the selected definition as one durable private event instance. The
client receives only a caller-scoped event copy and its currently legal choices. Automatic events
resolve immediately, ordinary choices wait for a player command, and timed choices use a stored
deadline plus a content-declared safe default. Outcome mutation remains deferred to DR-0336.

The eighth slice snapshots and applies bounded outcomes. Each effect is delegated to its owning
domain and produces immutable evidence with state revisions. The client receives only safe summaries
for the latest event; raw deltas, evidence keys, and route interpretation remain private.

The ninth slice establishes legitimate Pollen care calls and executable Cinderlyn recognition. Calls
have persisted availability and grace deadlines, resolve through existing authoritative care or
habitat commands, and never create retroactive or silent care mistakes. Cinderlyn resonance remains
server-private; the client receives only safe state, maturity, and answered-call progress.

The tenth slice defines Mirebit as a positive environmental route built from moisture, exploration,
patient adaptation, environmental breadth, focused observation, bond, mood, and adaptive-listening
memory. An expired call is optional bounded evidence and is never required.

The eleventh slice evaluates both Rookie routes from one server snapshot and chooses by score, route
priority, then stable route key. The reducer repeats the evaluation at transaction time and rejects a
stale client route. Cinderlyn and Mirebit both preserve the same partner identity and append a third
immutable form-history row.

## Gate blockers

None.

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

## Bond-foundation local evidence

- ADR `0003-bond-foundation-progression.md` records the explicit progression decision;
- versioned `bond.pulseglass.foundation` content defines Familiar, Trusted, Close, Devoted, and
  Unbreakable levels with normalized values `0 / 0.25 / 0.5 / 0.75 / 1`;
- shared evolution memory grants `100` experience while Trusted begins at `250`, so one evolution
  creates visible progress without satisfying the route signal by itself;
- pure bond domain logic has 4 focused tests covering initial state, event application, threshold
  transitions, final-level behavior, and invalid inputs;
- private `partner_bond_state` and immutable `partner_bond_event` tables are absent from generated
  client bindings;
- new partners start at Familiar with zero experience;
- existing partners receive migration-safe Familiar initialization on reconnect;
- successful `evolve_partner` records one `bond.memory.evolution` event at the entered Pollen form;
- retrying the same evolution command creates no duplicate bond event or experience;
- caller-scoped `my_partner_bond` exposes current level, experience, next-level progress, and latest
  shared milestone without exposing raw events;
- Habitat displays relationship level and progress while ordinary care actions do not alter bond;
- local browser smoke verifies Familiar at hatch, `100 / 250` after evolution, and reload persistence;
- SQL smoke verifies one state row and one event row despite duplicate evolution retry;
- `corepack pnpm verify` passed with 56/56 Vitest tests;
- standard Playwright passed 18/18 desktop/mobile tests;
- production Vue/PWA build passed;
- local staging schema gate passed for module `0.5.0-bond-foundation`, schema `5`.

## Personality-foundation local evidence

- ADR `0004-personality-impulse-foundation.md` freezes the eight canonical axes, signed `-1000..1000`
  scale, stable-label threshold, diminishing-return sequence, and current impulse scope;
- versioned `personality.pulseglass.foundation` content defines all axes, label mappings, neutral
  initial state, and one `training.pulse_focus` impulse;
- the first Pulse Focus applies discipline `+120` and patience `+100` at multiplier `1000`;
- the second consecutive Pulse Focus applies discipline `+90` and patience `+75` at multiplier `750`;
- any different successful care action resets the repetition sequence;
- pure personality domain logic has 4 focused tests for full-strength application, diminishing
  returns, signed clamping, and threshold-based label derivation;
- private `partner_personality_state` and immutable `partner_personality_event` tables remain absent
  from generated client bindings;
- new partners start with all axes at zero and existing partners receive migration-safe initialization;
- failed commands and idempotent retries create no personality event;
- caller-scoped `my_partner_personality` exposes only development state, safe primary/secondary
  labels, event count, and latest impulse;
- Blinkseed keeps named labels hidden while Pollen may reveal stable tendencies;
- Habitat displays forming, emerging, and stable personality states without raw axes or route scoring;
- local browser smoke verifies zero state, first emerging impulse, second stable Disciplined result,
  bond independence, and reload persistence;
- SQL smoke verifies exactly two events despite retry, multipliers `1000 / 750`, deltas `120/100` and
  `90/75`, and final private state discipline `210`, patience `175`;
- `corepack pnpm verify` passed with 61/61 Vitest tests;
- architecture check passed with 114 modules, 177 dependencies, and 0 violations;
- standard Playwright passed 18/18 desktop/mobile tests;
- production Vue/PWA build passed;
- local staging schema gate passed for module `0.6.0-personality-foundation`, schema `6`.

## Personality-foundation shared staging evidence

- database: `digital-realms-staging-talorvi`;
- migration mode: `--delete-data=never`;
- module version: `0.6.0-personality-foundation`;
- schema version: `6`;
- `partner_personality_state` and `partner_personality_event` were created as private tables;
- both tables have indexes by partner and player where required;
- `my_partner_personality` was created as a caller-scoped, non-anonymous view;
- existing player, Egg, partner, form-history, care-evidence, bond, and command-ledger data were
  preserved;
- committed generated bindings match the published Maincloud schema.

## Environment-foundation local evidence

- ADR `0006-environment-affinity-foundation.md` freezes warmth, moisture, and exploration on a
  `0..1000` scale, stable-label threshold `200`, and diminishing multipliers
  `1000 / 750 / 500 / 250 / 100`;
- versioned `environment.pulseglass.foundation` content defines three Pollen interactions derived
  directly from its canonical care profile: warm lamp, shallow water, and supervised exploration;
- content validation cross-checks every eligible species and stage against the Pulseglass manifest;
- pure environment domain logic has 4 focused tests for diminishing returns, scale clamping,
  deterministic primary/secondary ordering, and emerging state below the stable threshold;
- private `partner_environment_state` and immutable `partner_environment_event` tables remain absent
  from generated client bindings;
- new partners start with all affinities at zero and existing partners receive migration-safe
  initialization on reconnect;
- `interact_with_environment` validates ownership, active/awake state, species, stage, release,
  ruleset, and client-generated `command_id` without accepting final affinity values;
- duplicate retries create no additional event or affinity gain;
- caller-scoped `my_partner_environment` exposes only forming/emerging/stable state, safe labels,
  event count, revision, and latest exposure;
- Blinkseed receives no environment action UI; Pollen receives only currently eligible interactions;
- local browser smoke verifies zero state, first emerging warm exposure, second stable Warm-attuned
  result, care/bond independence, and reload persistence;
- SQL smoke verifies exactly two event rows despite retry, multipliers `1000 / 750`, warmth deltas
  `120 / 90`, form sequence `1`, and final private warmth state `210`;
- `corepack pnpm verify` passed with 66/66 Vitest tests;
- architecture check passed with 119 modules, 188 dependencies, and 0 violations;
- standard Playwright passed 18/18 desktop/mobile tests;
- production Vue/PWA build passed;
- local cross-stack and local staging schema gate passed for module
  `0.7.0-environment-foundation`, schema `7`.

## Environment-foundation shared staging evidence

- database: `digital-realms-staging-talorvi`;
- migration mode: `--delete-data=never`;
- module version: `0.7.0-environment-foundation`;
- schema version: `7`;
- `partner_environment_state` and `partner_environment_event` were created as private tables with
  required partner/player indexes;
- `my_partner_environment` was created as a caller-scoped, non-anonymous view;
- `interact_with_environment` is present in the published reducer surface;
- existing player, Egg, partner, form-history, care-evidence, bond, personality, and command-ledger
  data were preserved;
- committed generated bindings match the published Maincloud schema.

## Vercel → Maincloud environment-affinity evidence

- deployment: `https://digi-realms-web-2j65.vercel.app/`;
- test: `apps/web/e2e-cross-stack/remote-canonical-loop.spec.ts`;
- duration: 20.1 minutes;
- staging player: `g3_mrx6e881`;
- active partner remained `019f8ddc-6bc2-7000-8000-00003d97623d` across Blinkseed and Pollen;
- Egg and Blinkseed each respected the canonical 600-second server-authoritative timer;
- Pollen started with zero environment events and no stable affinity label;
- first warm-lamp exposure created one form-sequence `1` event at multiplier `1000`, warmth `+120`,
  and UI state `Affinity emerging`;
- second consecutive exposure created one event at multiplier `750`, warmth `+90`, final warmth
  `210`, and UI state `Stable affinity` with primary label `Warm-attuned`;
- moisture and exploration remained zero;
- both environment commands left lifetime care evidence unchanged until the later explicit training
  commands;
- bond remained Familiar with `100` experience throughout the environment interactions;
- reload restored Pollen, the same partner identity, Warm-attuned, two environment events, care
  evidence, personality, and bond;
- Maincloud SQL confirmed exactly two environment events with distinct command IDs and the expected
  multipliers and deltas.

## Random-event eligibility local evidence

- ADR `0005-layered-random-event-scopes.md` defines universal, stage, origin-line, species,
  route-history, and contextual layers with per-scope budgets;
- ADR `0007-first-random-event-trigger.md` fixes successful form transition as the first trigger and
  explicitly excludes reconnect, reload, and Habitat opening from roll boundaries;
- versioned `event_catalog.pulseglass.foundation` content contains one universal definition, one
  `line.pulseglass` definition, and one Pollen-specific definition;
- JSON Schema and typed parser cover rarity weights, cooldowns, all six eligibility layers,
  automatic/choice/timed-choice shapes, defaults, response windows, and typed outcome operators;
- current catalog enables only journal and research outcomes while care, personality, bond,
  environment, evolution, growth-timer, inventory, health, and lifespan capabilities remain typed
  but inactive until their owning slices apply them;
- validator cross-checks species, canonical stages, line keys, route keys, prior event references,
  scope selectors, timed-choice defaults, capability activation, and global event-key uniqueness;
- pure domain engine has 7 focused tests covering layered eligibility, persistent origin-line
  provenance, scope-budget selection, route/context/history/cooldown conditions, and empty pools;
- scope and event rolls use injected `RandomSource` integer rolls and return complete audit evidence;
- private `partner_provenance` stores stable `originLineKey` derived only from
  `originEggId → starterKey → starter.lineKey`;
- new partners receive provenance at hatch; existing partners receive migration-safe provenance
  backfill on reconnect without selecting an event;
- `corepack pnpm smoke:migration:random-events` publishes the schema-7 baseline, raises a real Pollen,
  migrates the populated database to schema 8 with `--delete-data=never`, and verifies the same
  `pet_id`, `origin_egg_id`, starter-derived `line.pulseglass`, `migration_backfill` source, and zero
  random-event selections after reconnect;
- private `random_event_selection` persists trigger reason/reference, form sequence, origin line,
  catalog/definition versions, seed timestamp, eligible count, selected scope/event, and both rolls;
- private `random_event_selection_candidate` persists the complete eligible definition set and marks
  exactly one selected candidate;
- successful Blinkseed → Pollen evolution is the only current roll trigger;
- duplicate evolution commands and browser reloads create no duplicate selection;
- local browser plus CLI smoke produced exactly two selections and six candidates: universal,
  Pulseglass origin-line, and Pollen species definitions for each partner;
- CLI SQL confirmed form sequence `1`, origin line `line.pulseglass`, scope total `440`, three
  eligible definitions, one selected candidate, and persisted random seed timestamp;
- private provenance and roll tables have no generated client table accessors or subscription
  surface; generated schema types alone do not make their rows queryable;
- `corepack pnpm verify` passed with 74/74 Vitest tests;
- architecture check passed with 123 modules, 200 dependencies, and 0 violations;
- standard Playwright passed 18/18 desktop/mobile tests;
- production Vue/PWA build passed;
- the production browser bundle contains none of the private catalog key or event-definition keys;
- local cross-stack and local staging schema gate passed for module
  `0.8.0-random-event-eligibility`, schema `8`.

## Random-event instance local evidence

- ADR `0008-random-event-instance-lifecycle.md` freezes the offered/resolved/expired/dismissed
  lifecycle, one-non-dismissed-instance policy, snapshot semantics, retry boundary, and DR-0336
  outcome separation;
- pure domain lifecycle validates automatic, choice, and timed-choice definitions, legal choices,
  deadline handling, safe-default expiry, and dismissal transitions;
- private `random_event_instance` snapshots the selected definition version, player-facing copy,
  lifecycle timestamps, resolution source, and pinned release/ruleset;
- private `random_event_instance_choice` snapshots two-to-four legal choices and the declared safe
  default so later content edits cannot mutate an offered interaction;
- caller-scoped `my_random_event` exposes only the active player's latest non-dismissed copy;
- caller-scoped `my_random_event_choices` exposes only choices that are still offered;
- `resolve_random_event` rejects illegal, stale, and cross-player choices and records one processed
  command for any retry sequence;
- late resolution uses the server transaction timestamp and records the declared default with
  `expired` status and source `expiry_default`, regardless of the requested alternative;
- `dismiss_random_event` is independently idempotent and removes the instance from the public view
  without deleting its private audit row;
- Habitat restores offered/resolved/expired copies after reload, displays a timed countdown, marks
  the safe default, and sends only instance ID plus choice key;
- deterministic local smoke forced the Pollen timed choice with a one-second test-only window, then
  submitted the non-default choice after expiry; SQL confirmed `choice.pollen.wait`,
  `expiry_default`, one resolve ledger row, one dismiss ledger row, and final `dismissed` state;
- browser and CLI partners each produced exactly one persistent instance for one selection; both
  survived reload/retry without duplicate rows;
- schema-8-to-9 migration with `--delete-data=never` preserved the existing Pollen, starter-derived
  provenance, and one schema-8 selection while creating no retroactive interactive instance;
- generated bindings expose the two caller-scoped views and resolve/dismiss reducers but no private
  event-instance tables;
- module and web typechecks, local schema build, and cross-stack browser/CLI smoke passed for module
  `0.9.0-random-event-instances`, schema `9`;
- `corepack pnpm verify` passed with 77/77 Vitest tests, 127 modules and 207 dependencies with zero
  architecture violations, successful SpaceTimeDB and PWA builds, and no private catalog content in
  the browser bundle;
- standard Playwright passed 18/18 desktop/mobile tests.

## Random-event outcome local evidence

- ADR `0009-random-event-outcome-application.md` freezes immutable outcome snapshots, owner-domain
  delegation, bounds, generic evidence, safe projection, and the non-retroactive schema-9 policy;
- schema `10`, module `0.10.0-random-event-outcomes`, adds private outcome snapshots and evidence plus
  private journal, research, form-scoped growth timing, and evolution-evidence state/event tables;
- content and runtime validation enable only journal, research, care, personality, bond, environment,
  evolution, and growth-timer operators; item, condition, injury, and lifespan effects are rejected;
- every resolution validates at most eight bounded outcomes and reads only the snapshot captured when
  the instance was offered;
- care, personality, bond, and environment effects reuse their existing owner-domain calculations;
  growth timing is limited to 3,600 seconds per event and 86,400 seconds per form, while evolution
  evidence is limited to 100 per event and clamped to ±1,000 per form/key;
- one immutable `random_event_outcome_evidence` row records resolution source and owner-state revision
  before/after for each applied snapshot; unique outcome IDs prevent replay on retries or reconnect;
- caller-scoped `my_random_event_outcomes` exposes only safe summaries and resulting revisions for the
  active partner's latest event; Habitat restores those summaries after dismiss and reload;
- deterministic cross-stack coverage forced all three eligible layers through the same engine:
  universal automatic applied journal plus care, `line.pulseglass` choice applied research plus
  personality, and Pollen timed expiry applied journal, environment, and evolution evidence;
- SQL confirmed the Pollen safe default as `choice.pollen.wait` with `expiry_default`, exactly three
  evidence rows, revisions `journal 0→1`, `environment 2→3`, and `evolution 0→1`, and no growth effect
  from the unselected comparison choice;
- the complete smoke retained exactly four selections and four instances: two independent Pollen
  events, one universal event, and one Pulseglass origin-line event; all were dismissed once after
  their effects were observed;
- schema-9-to-10 migration with `--delete-data=never` preserved one pending Pollen instance and two
  legal choices, created zero retroactive snapshots/evidence, and allowed a legacy no-op resolution;
- generated bindings include the safe outcome view but no private snapshot, evidence, journal,
  research, growth, or evolution-evidence tables;
- module build, workspace typecheck, binding drift check, migration smoke, and local browser/CLI
  cross-stack smoke passed;
- `corepack pnpm verify` passed with 82/82 Vitest tests, 128 modules and 209 dependencies with zero
  architecture violations, successful SpaceTimeDB and PWA builds, and no server-only event content in
  the browser bundle;
- standard Playwright passed 18/18 desktop/mobile tests.

## Random-event outcome shared staging evidence

- database: `digital-realms-staging-talorvi`;
- migration mode: `--delete-data=never`;
- module version: `0.10.0-random-event-outcomes`;
- schema version: `10`;
- private outcome snapshot/evidence, journal, research, growth-timing, and evolution-evidence tables
  were created while existing player, Egg, partner, event-instance, and prior evidence data remained
  available;
- all newly introduced outcome-domain tables contained zero rows immediately after migration, so
  deployment itself created no retroactive effects;
- public non-anonymous `my_random_event_outcomes` was published and matched committed bindings;
- the matching Vercel client passed the remote schema diagnostic before canonical gameplay began.

## Vercel → Maincloud random-event instance and outcome evidence

- deployment: `https://digi-realms-web-2j65.vercel.app/`;
- test: `apps/web/e2e-cross-stack/remote-canonical-loop.spec.ts`;
- duration: 20.2 minutes;
- staging player: `g3_mrz36bv7`;
- active partner: `019f94bf-3d30-7000-8000-0000793d5ddd`, preserved from Blinkseed into Pollen;
- the canonical 600-second Egg and 600-second Blinkseed windows both completed against Maincloud;
- one selection produced one Pollen timed-choice instance with six snapshotted outcomes covering both
  legal branches;
- the browser selected `choice.pollen.compare`; Maincloud stored source `player`, final status
  `dismissed`, and no duplicate selection or instance;
- exactly three selected-branch effects were applied: research revision `0→1`, growth-timer revision
  `0→1`, and evolution-evidence revision `0→1`;
- the growth owner applied exactly `+30` seconds (`0→30`), the evolution owner stored
  `evidence.pollen.response_consistency` as `0→1`, and research stored
  `research.pollen.sound_comparison` revision `1`;
- Habitat displayed all three safe outcome summaries after resolution, restored them after reload,
  removed the active event after dismiss, and restored the same recent summaries after another
  reload;
- subsequent environment and personality interactions remained functional, and the final Pollen
  retained bond experience `100`, warmth `210`, discipline `210`, and patience `175`.

## Cinderlyn-readiness local evidence

- ADR `0010-pollen-care-calls-and-cinderlyn-readiness.md` freezes the deterministic form-entry
  schedule, grace semantics, oldest-compatible-call resolution, no-silent-penalty rule, migration
  anchor, server-private resonance threshold, and delayed Rookie transition;
- versioned care-call content creates two Pollen calls: one at form entry and one after 300 seconds,
  each with a 300-second grace window and `canGenerateCareMistake = false`;
- private `partner_care_call` preserves schedule, copy, status, compatible action kinds, resolution
  command, source, content release, and ruleset version;
- one successful care or environment command resolves at most the oldest offered compatible call and
  grants one `bond.care_call.timely_response` event through the same command ID;
- pure lifecycle tests cover offered/scheduled creation, exact grace boundaries, oldest-call
  selection, incompatible and late actions, response consistency, and no-care-mistake behavior;
- `requirements.pollen.cinderlyn` is executable content with 600-second Pollen maturity, active-state
  hard gates, a private resonance threshold, and weighted response, unresolved-call, bond, warmth,
  open-expression, food, mood, and event-memory evidence;
- Signal Chase now produces a bounded courage/sociability/playfulness impulse as its legitimate
  open-expression source;
- caller-scoped `my_care_calls` exposes only player-facing call copy, status, deadlines, and confirmed
  resolution kind;
- caller-scoped `my_pollen_cinderlyn_readiness` exposes only `forming`, `responding`, or `ready`, the
  maturity timestamp, answered-call progress, and a safe recognized hint; score, threshold, weights,
  metrics, and evidence keys remain server-private;
- Habitat displays both calls with live countdowns, explains that missed gentle calls do not create
  care mistakes, and shows Cinderlyn recognition separately from maturity without enabling evolution;
- deterministic local cross-stack resolved the two calls through two separate environment commands,
  moved bond `100→150→200`, and changed recognition `forming→responding→ready` while keeping the same
  Pollen identity;
- SQL confirmed exactly two resolved calls, two distinct resolution command IDs, source `evolution`,
  no care-mistake capability, and exactly two bounded care-call bond events;
- schema-10-to-11 migration from commit `ec45746` preserved the Pollen partner, Egg identity, pending
  random-event instance, and all six outcome snapshots;
- the migrated Pollen received one `offered` and one `scheduled` call at first reconnect, both source
  `migration_backfill`, with no retroactive expiry, resolution, care mistake, or bond reward;
- `corepack pnpm verify` passed with 89/89 Vitest tests, 133 modules and 220 dependencies with zero
  architecture violations, successful SpaceTimeDB and PWA builds, and no private Cinderlyn content in
  the browser bundle;
- local cross-stack and schema-10-to-11 migration smoke passed for module
  `0.11.0-cinderlyn-readiness`, schema `11`.

## Cinderlyn-readiness shared staging evidence

- database: `digital-realms-staging-talorvi`;
- migration mode: `--delete-data=never`;
- module version: `0.11.0-cinderlyn-readiness`;
- schema version: `11`;
- private `partner_care_call` was created with partner and player indexes;
- caller-scoped, non-anonymous `my_care_calls` and `my_pollen_cinderlyn_readiness` views were
  published and matched committed generated bindings;
- the new table contained exactly zero rows immediately after publish, proving deployment did not
  synthesize historical calls or retroactive missed responses;
- existing players, Eggs, partners, form history, event selections, instances, outcome snapshots,
  and outcome evidence remained queryable after migration;
- the matching Vercel client passed the schema-11 remote diagnostic before the canonical route proof.

## Vercel → Maincloud Cinderlyn-readiness evidence

- deployment: `https://digi-realms-web-2j65.vercel.app/`;
- test: `apps/web/e2e-cross-stack/remote-canonical-loop.spec.ts`;
- duration: 29.6 minutes;
- staging player: `g3_mrz4lfvw`;
- active partner remained `019f94e3-9ba0-7000-8000-00005101fcbd` across Blinkseed and Pollen;
- Egg incubation and Blinkseed maturity each used their real authoritative 600-second windows;
- Pollen entered at `2026-07-24T16:19:33.885711Z` and remained the active In-Training form after the
  complete test; no Rookie evolution command was exposed or executed;
- `care_call.pollen.first_reply` opened at form entry with deadline `16:24:33.885Z` and resolved via
  environment command `10fb2e16-d1c5-42bb-b7d9-aa60a08442ba`;
- `care_call.pollen.followup_reply` opened exactly 300 seconds later with deadline `16:29:33.885Z`
  and resolved via balanced-feed command `270ce2d9-f60b-4264-9fa6-6167e5af393a`;
- both records remained source `evolution`, status `resolved`, and
  `can_generate_care_mistake = false`;
- exactly two bounded bond events reused those same command IDs and applied `+50` each, moving bond
  experience `100→150→200` without duplicates;
- the configured 600-second Pollen maturity gate incorporated the previously audited event growth
  adjustment of `+30` seconds; the browser did not report `Mature` before the resulting authoritative
  target timestamp;
- Habitat progressed from `Signal forming` to `Signal responding` to `Recognized`, displayed call
  progress `0/2→1/2→2/2`, reached `Mature`, and restored both resolved calls plus the same recognition
  after reload;
- final private route-source state was bond `200`, discipline `210`, patience `175`, warmth `210`,
  growth adjustment `30`, one current-form balanced meal, and two current-form Pulse Focus events;
- SQL confirmed exactly two care-call rows and exactly two care-call bond events for the player.

## Random-event instance shared staging evidence

- database: `digital-realms-staging-talorvi`;
- migration mode: `--delete-data=never`;
- module version: `0.9.0-random-event-instances`;
- schema version: `9`;
- private `random_event_instance` and `random_event_instance_choice` tables were created with
  required selection, partner, player, and instance indexes;
- public non-anonymous `my_random_event` and `my_random_event_choices` views were published;
- `resolve_random_event` and `dismiss_random_event` reducers were published and match committed
  generated bindings;
- migration preserved exactly 10 players, 9 partners, 2 historical selections, and 6 candidate
  rows;
- both new tables remained empty immediately after publish: instance count `0`, choice count `0`;
- historical schema-8 selections were not retroactively materialized, matching ADR 0008;
- existing player, Egg, partner, form-history, care-evidence, bond, personality, environment,
  provenance, selection, candidate, and processed-command data remained intact.

## Random-event eligibility migration evidence

- `tools/spacetime/smoke-random-event-migration.sh` first publishes historical commit `a1e2291` as
  module `0.7.0-environment-foundation`, schema `7`;
- one stable CLI identity creates and evolves a genuine pre-provenance partner to Pollen;
- the same database is migrated to schema `8` using `--delete-data=never`;
- the same identity reconnects after migration and triggers lazy provenance backfill only;
- player ownership, partner ID, origin Egg ID, species, stage, and foundation versions remain
  unchanged across the migration;
- `partner_provenance` records the original Egg, starter, `line.pulseglass`, and source
  `migration_backfill`;
- `random_event_selection` count remains exactly `0`, proving reconnect does not execute a roll;
- the migrated database reports module `0.8.0-random-event-eligibility`, schema `8`.

## Random-event eligibility shared staging evidence

- database: `digital-realms-staging-talorvi`;
- migration mode: `--delete-data=never`;
- module version: `0.8.0-random-event-eligibility`;
- schema version: `8`;
- private `partner_provenance`, `random_event_selection`, and
  `random_event_selection_candidate` tables were created with the required partner, player, and
  selection indexes;
- existing counts were preserved exactly across migration: 8 players, 8 Eggs, 7 pets, 12 form
  history rows, 13 care-evidence rows, 4 bond states, 3 personality states, 2 environment states,
  and 26 processed commands;
- all three new tables remained empty immediately after publish, proving deployment itself does not
  backfill provenance or execute a random roll;
- migration-safe provenance backfill remains restricted to authenticated reconnect, while selection
  remains restricted to a successful form transition;
- the historical `talorvi` Pollen still had zero selections after publish and diagnostics; its lazy
  provenance row remained absent because that player's own identity had not reconnected, so no
  Maincloud backfill is claimed for that specific row;
- committed generated bindings match the published Maincloud schema.

## Vercel → Maincloud random-event eligibility evidence

- deployment: `https://digi-realms-web-2j65.vercel.app/`;
- test: `apps/web/e2e-cross-stack/remote-canonical-loop.spec.ts`;
- duration: 20.1 minutes;
- staging player: `g3_mrx9py93`;
- active partner remained `019f8e31-a6be-7000-8000-00007a5e5f3d` across Blinkseed and Pollen;
- origin Egg remained `019f8e28-7d07-7000-8000-0000098002c1`;
- Egg and Blinkseed each respected the canonical 600-second server-authoritative timer;
- hatch persisted provenance source `hatch`, starter `starter.pulseglass.first_signal`, and origin line
  `line.pulseglass` before any random-event selection existed;
- selection count remained exactly `0` throughout Egg incubation and the complete Blinkseed stage;
- successful Blinkseed → Pollen created exactly one selection at form sequence `1` with trigger
  `evolution.entered_form`;
- catalog `event_catalog.pulseglass.foundation` version `pulseglass-foundation-1` produced exactly
  three eligible definitions from universal, Pulseglass origin-line, and Pollen species layers;
- scope roll `355 / 440` selected the species layer;
- event roll `29 / 70` selected `event.pollen.repeated_reply` definition `1.0.0`;
- candidate ledger retained `event.universal.quiet_observation` with budget `100`,
  `event.pulseglass.first_pulse_echo` with budget `160`, and `event.pollen.repeated_reply` with budget
  `180`, marking exactly one candidate selected;
- final browser reload preserved the same Pollen and all prior care, bond, personality, and
  environment state while selection count remained `1` and candidate count remained `3`;
- the browser bundle exposed neither catalog definitions nor provenance/selection ledger markers;
- Maincloud SQL confirmed the seed timestamp, both integer rolls, full eligible pool, and exact
  one-selection-per-transition invariant.

## Vercel → Maincloud personality evidence

- deployment: `https://digi-realms-web-2j65.vercel.app/`;
- test: `apps/web/e2e-cross-stack/remote-canonical-loop.spec.ts`;
- duration: 20.1 minutes;
- staging player: `g3_mrwj6u9s`;
- active partner remained `019f8b89-bf75-7000-8000-000055cb6a6d` across Blinkseed and Pollen;
- hatch initialized all personality axes at zero and the UI showed `Signals forming` with no label;
- Blinkseed feed created care evidence but did not change personality or bond;
- Blinkseed → Pollen preserved the same personality state and created the existing bond memory only;
- first Pollen Pulse Focus created one personality event at form sequence `1`, multiplier `1000`,
  discipline `+120`, patience `+100`, and UI state `Emerging pattern`;
- second consecutive Pulse Focus created one event at multiplier `750`, discipline `+90`, patience
  `+75`, and UI state `Stable pattern` with primary label `Disciplined`;
- final private state was discipline `210`, patience `175`, with all other axes unchanged at zero;
- Pollen care evidence contained exactly two training actions while lifetime care evidence included
  the earlier Blinkseed feed;
- bond remained exactly Familiar with `100` experience throughout both personality impulses;
- reload restored Pollen, the same partner identity, stable Disciplined tendency, two personality
  events, care evidence totals, and bond state;
- Maincloud SQL confirmed exactly two personality rows with distinct command IDs and expected deltas.

## Bond-foundation shared staging evidence

- database: `digital-realms-staging-talorvi`;
- migration mode: `--delete-data=never`;
- module version: `0.5.0-bond-foundation`;
- schema version: `5`;
- `partner_bond_state` and `partner_bond_event` were created as private tables;
- both tables have indexes by partner and player where required;
- `my_partner_bond` was created as a caller-scoped, non-anonymous view;
- existing player, Egg, partner, form-history, care-evidence, and command-ledger data were preserved;
- committed generated bindings match the published Maincloud schema.

## Vercel → Maincloud bond evidence

- deployment: `https://digi-realms-web-2j65.vercel.app/`;
- test: `apps/web/e2e-cross-stack/remote-canonical-loop.spec.ts`;
- duration: 20.1 minutes;
- staging player: `g3_mrwg99f9`;
- active partner remained `019f8b3e-915a-7000-8000-0000472f01c1` across Blinkseed and Pollen;
- hatch initialized Familiar with `0` experience;
- Blinkseed feed created care evidence but did not alter bond;
- Blinkseed → Pollen created exactly one `bond.memory.evolution` event at form sequence `1`;
- the event applied `100` experience (`0 → 100`) and remained at Familiar as configured;
- the UI reported `100 / 250 toward Trusted` and the same latest shared milestone;
- Pollen training created form-scoped care evidence but bond remained exactly `100` experience;
- reload restored Pollen, Familiar, `100` experience, next-level progress, and the same event;
- Maincloud SQL confirmed one bond event and separate feed/training care events for form sequences
  `0` and `1`.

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

## Rookie route selection local evidence

- schema `12`, module `0.12.0-rookie-route-selection`, adds the caller-scoped
  `my_pollen_rookie_routes` view and a target display name to `my_active_partner`;
- the pure domain selector evaluates every candidate from one snapshot and orders ready routes by
  score, content priority, then stable route key;
- domain tests cover no ready route, one ready route, score selection, priority tie-break, and stable
  key fallback;
- `evolve_partner` recalculates the selected route at transaction time and rejects stale or forged
  route keys;
- Cinderlyn and Mirebit both retain the same `pet_id`, care state, ownership, release, and ruleset,
  close Pollen, and append sequence `2` Rookie history;
- the client receives safe forming/responding/ready state, selected target, maturity timestamp, and
  public hints, but no scores, thresholds, weights, or private metric names;
- the fast cross-stack profile uses one-second test-only windows and completed Cinderlyn plus Mirebit
  browser flows, reload persistence, event outcomes, idempotency, and unavailable-backend handling in
  under one minute;
- the Mirebit scenario answered both calls and reached the route through adaptive listening,
  moisture, exploration, environmental breadth, and Pulse Focus without intentionally missing care;
- schema-11-to-12 migration with `--delete-data=never` preserved an existing Pollen, two form rows,
  two care calls, one event selection, and one event instance, and created no Rookie transition.

## Rookie route selection shared schema evidence

- Vercel served a schema-12 client containing `my_pollen_rookie_routes` before the backend migration;
- Maincloud published module `0.12.0-rookie-route-selection`, schema `12`, with
  `--delete-data=never`;
- the published schema matched committed generated bindings and exposed the new caller-scoped route
  view plus the extended active-partner target copy;
- the remote Vercel → Maincloud diagnostic passed in 2.2 seconds and observed a successful reducer
  round trip;
- SQL immediately after migration reported zero Rookie form-history rows, proving deployment did not
  execute an evolution for existing Pollen partners.

## Full Phase 2 fast E2E evidence

- the integrated test module uses one-second test-only incubation, maturity, delayed-care-call, and
  timed-event windows while committed production content remains unchanged;
- Desktop Chrome completed registration, Egg acknowledgement, hatch, Blinkseed → Pollen, event
  resolution, both care calls, deterministic Cinderlyn selection, Rookie evolution, three form rows,
  and reload persistence;
- a second Desktop Chrome identity completed the positive Mirebit path through adaptive listening,
  moisture, exploration, environmental breadth, and Pulse Focus without intentionally missing care;
- Pixel 7 repeated both complete Cinderlyn and Mirebit branches against the same authoritative module;
- the desktop cross-stack group passed 4 tests in 22.8 seconds and the mobile branching group passed
  2 tests in 15.0 seconds;
- subsequent SQL/CLI checks matched event selections to Pollen transitions, evolution commands to
  Pollen and Rookie history rows, and confirmed all tested event instances were dismissed once;
- the complete smoke, including CLI invariants and unavailable-backend behavior, finished in about
  68 seconds.

## Shared Maincloud fast branching evidence

- an isolated schema-12 database was created on Maincloud from the same committed module with only
  the documented one-second test timing overrides;
- Desktop Chrome completed the full Cinderlyn and Mirebit branches against Maincloud;
- Pixel 7 completed the same two branches against Maincloud;
- desktop branching passed in 36.1 seconds and mobile branching passed in 37.0 seconds;
- Maincloud SQL confirmed exactly two Cinderlyn form-history rows, two Mirebit rows, and eight Pollen
  care-call rows across the four independent players;
- the complete publish, desktop/mobile execution, SQL verification, and cleanup took about 93 seconds;
- cleanup was verified separately: querying the temporary database returned `404 No such database`;
- the production Vercel deployment independently passed its schema-12 Maincloud diagnostic, while
  earlier canonical tests already proved the real authoritative 600-second Egg, Blinkseed, and Pollen
  timing windows.

## Current decision

DR-0300 through DR-0351 pass. G3 is closed: deterministic Cinderlyn and Mirebit growth paths preserve
partner identity and evidence, remain server-authoritative, pass non-destructive migrations, and are
verified on desktop and mobile against shared Maincloud without requiring long per-change test waits.
