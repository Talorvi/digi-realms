# Digital Realms — Phase 2 Growth and Evolution Roadmap

## Purpose

Phase 2 begins after G2 and extends the first partner loop into the first deterministic growth path:

```text
Blinkseed care
→ elapsed-time maturity
→ server-side evolution evaluation
→ Pollen
→ relationship and care evidence
→ stage-aware random events and player choices
→ deterministic Rookie route readiness
```

This phase establishes reusable evolution infrastructure without implementing Champion, combat,
expedition, economy, social, sickness, death, or revival systems.

## Gate

The phase ends at **G3 — First Deterministic Growth Path**.

G3 passes only when a player can:

1. retain one continuous partner identity across evolution;
2. observe a safe public readiness projection for Blinkseed → Pollen;
3. evolve through an idempotent server reducer after the configured maturity gates pass;
4. inspect a private form history proving the transition and pinned ruleset;
5. accumulate the minimum care, bond, personality, and environment evidence needed by Pollen;
6. receive deterministic Cinderlyn/Mirebit route evaluation without hidden client-side rules;
7. receive and resolve at least one stage-eligible random event whose selection and effects are
   authoritative, versioned, idempotent, and preserved as evidence;
8. disconnect and return with the same evolved form, pending choices, and resolved evidence;
9. complete the path on desktop and mobile against shared staging.

## Dependency graph

```text
DR-0300 Phase 2 contracts and G3 gate
├── DR-0310 Blinkseed → Pollen requirement content
│   ├── DR-0311 Generic requirement evaluator
│   └── DR-0312 Runtime evolution route generation
├── DR-0320 Partner form-history persistence
│   └── DR-0321 Idempotent evolve_partner reducer
│       ├── DR-0322 my_active_partner readiness projection
│       └── DR-0323 Habitat growth UX
├── DR-0330 Care evidence ledger
├── DR-0331 Bond foundation
├── DR-0332 Personality impulse foundation
├── DR-0333 Environment affinity foundation
├── DR-0334 Stage-aware random-event catalog and eligibility
│   ├── DR-0335 Pending events, player choices, and expiry resolution
│   └── DR-0336 Bounded event outcomes and evidence integration
├── DR-0340 Pollen → Cinderlyn requirement completion
├── DR-0341 Pollen → Mirebit requirement definition
├── DR-0342 Deterministic multi-route evaluation and tie-break
└── DR-0350 Full Phase 2 E2E
    └── DR-0351 G3 gate
```

## Current implementation slice

The first slice covers DR-0300 through DR-0323 only. Blinkseed → Pollen is intentionally simple:

- minimum stage elapsed time is versioned content;
- the original acknowledgement loop must exist;
- the partner must remain active;
- no weighted route score or random roll is used;
- care state is preserved;
- the same `pet_id` continues into Pollen;
- an immutable form-history record stores the transition.

## Evidence-foundation slice

DR-0330 records neutral, immutable evidence for successful care commands. DR-0331 adds a versioned
five-level bond foundation and one canonical event source: a shared evolution memory. DR-0332 adds
continuous personality axes with deterministic diminishing returns. DR-0340 and DR-0341 complete the
two server-private Rookie requirement sets. DR-0342 evaluates them from one authoritative snapshot,
uses score, route priority, and stable route key as deterministic tie-breaks, and preserves the same
partner identity through either Rookie transition.

## Random-event slice

DR-0334 through DR-0336 add a reusable event system without moving randomness or outcome authority
into the browser. Event definitions are versioned content and are eligible by origin evolution line,
partner form, stage, age band, care state, environment, personality, bond, prior event history,
cooldown, and release.

Event content is layered rather than species-only:

- universal events can occur for any eligible partner;
- stage-wide events can be shared by every Egg, Fresh, In-Training, Rookie, or later-stage partner;
- origin-line events belong to an Egg family such as `line.pulseglass` and remain eligible after
  evolution;
- species/form events provide unique moments for Blinkseed, Pollen, Cinderlyn, Mirebit, or another
  current form;
- route/history events depend on how the partner reached its current state;
- habitat, region, season, expedition, health, and other contextual selectors may narrow any layer.

The current species must not be used to guess the Egg family. DR-0334 persists a stable
`originLineKey` from the chosen starter or Egg because one species may participate in multiple
evolution lines. The authoritative eligible set combines all matching layers and uses per-scope
weight budgets so a large universal pool cannot starve family- or species-specific content.

The first G3 event pool may contain:

- automatic low-impact events;
- two-to-four-option player-choice events;
- timed choices with a declared safe default;
- effects on care statistics, personality impulses, bond or memories, environment affinity,
  evolution evidence, and bounded growth timers;
- event-only flavour, journal observations, and research clues.

The framework must support typed future outcomes for items, health conditions, injuries, and lifespan
adjustments, but those operators remain inactive until the inventory, health, death, and revival
domains exist. Extreme lifespan changes require explicit caps, audit records, player-facing warnings,
and must never create silent instant death.

Random events are not login rewards and cannot be farmed by reconnecting. Selection uses explicit
server-side randomness with a persisted roll or seed, event cooldowns, duplicate protection, and a
maximum pending-choice policy. Resolving an event uses a client-generated command ID and is safe
against retries.

### DR-0334 — Stage-aware random-event catalog and eligibility

- define JSON Schema and typed content for event pools, rarity weights, eligibility, choices, and
  outcome operators;
- support universal, stage-wide, origin-line, species/form, route/history, and contextual scopes;
- persist and migration-backfill the partner's stable `originLineKey` from starter provenance;
- combine matching scope layers with configurable budgets rather than one unbounded global list;
- implement a pure eligibility and weighted-selection domain engine with injected randomness;
- persist the selected definition version, eligible pool, roll evidence, trigger reason, and partner
  form sequence, origin line, and selected scope;
- ensure the client cannot request a specific event or reroll by reconnecting.

### DR-0335 — Pending events, player choices, and expiry resolution

- persist one private event instance with `offered`, `resolved`, `expired`, or `dismissed` state;
- support automatic events and two-to-four-option choices;
- support an optional response deadline and a content-declared safe default;
- expose only the active player's public event copy and legal choices;
- resolve choices transactionally and idempotently.

### DR-0336 — Bounded event outcomes and evidence integration

- apply supported effects through the owning domain rather than directly mutating unrelated tables;
- record immutable event outcome evidence and resulting state revisions;
- allow G3-safe effects on care, personality, bond or memories, environment affinity, growth timing,
  and evolution evidence;
- reject content containing item, condition, injury, or lifespan effects until those capabilities are
  enabled by later phases;
- add Habitat presentation, return-session restoration, local smoke coverage, and a shared-staging
  choice-event verification;
- verify at least one universal event, one `line.pulseglass` event, and one Pollen-specific event can
  coexist in the eligible pool and resolve through the same engine.

### DR-0340 — Pollen → Cinderlyn requirement completion

- define deterministic Pollen care calls with persisted deadlines and grace periods;
- derive response consistency and unresolved-call evidence without creating punitive absence or care
  mistakes;
- make Signal Chase a legitimate open-expression personality source;
- complete the Cinderlyn hard gates, weighted signals, resonance threshold, evidence descriptors,
  and safe public hints;
- expose caller-scoped care-call and Cinderlyn recognition projections without route scores;
- preserve existing Pollen partners through a non-retroactive schema-10-to-11 migration;
- keep the actual Rookie transition disabled until Mirebit and deterministic tie-breaking exist.

### DR-0341 — Pollen → Mirebit requirement definition

- define the complete server-private Mirebit hard gates, weighted signals, threshold, evidence, and
  public research hints;
- make moisture, exploration, patient adaptation, environmental breadth, focused observation, bond,
  mood, and adaptive-listening memories positive route evidence;
- allow an expired care call to contribute only optional bounded adaptation evidence;
- validate that Mirebit remains reachable without intentionally missing a call;
- generate typed server runtime content and keep all exact route logic out of the browser;
- leave route comparison and Rookie transformation to DR-0342.

### DR-0342 — Deterministic multi-route evaluation and tie-break

- evaluate Cinderlyn and Mirebit from one server-owned metric snapshot;
- select the highest ready score, then content route priority, then stable route key;
- expose only safe route states, maturity, selected target, and public hints;
- reject stale, forged, or non-selected route commands;
- preserve partner identity, care state, ownership, release, ruleset, and immutable form history;
- verify both Rookie outcomes through the short test-only timing profile;
- prove schema 11→12 migration preserves existing Pollen data without triggering evolution.

### DR-0350 — Full Phase 2 E2E

- run the complete Egg → Blinkseed → Pollen → Rookie loop through generated bindings and the real
  SpaceTimeDB reducer surface;
- verify Cinderlyn and Mirebit as independent deterministic outcomes;
- preserve partner identity, care state, evidence, form history, route metadata, and reload state;
- verify random-event outcomes, care calls, bond, personality, environment, and idempotency in the
  same integrated run;
- execute both Rookie branches on Desktop Chrome and the Pixel 7 mobile profile;
- use one-second test-only timing overrides while production content retains canonical windows.

## Status

- DR-0300: completed — Phase 2 scope and G3 criteria frozen.
- DR-0310: completed — executable Blinkseed → Pollen requirement content added.
- DR-0311: completed — generic deterministic hard-gate and weighted-signal evaluator added.
- DR-0312: completed — runtime growth policy generated from manifest and requirement content.
- DR-0320: completed — private immutable partner form history added with migration-safe fallback.
- DR-0321: completed — idempotent `evolve_partner` reducer added.
- DR-0322: completed — caller-scoped readiness and form-history projections added.
- DR-0323: completed — canonical Vercel → Maincloud growth loop verified across two real 600-second windows.
- DR-0330: completed — immutable care evidence ledger, current-form summary, retry safety, reload persistence, responsive Habitat projection, schema-4 migration, and canonical Vercel → Maincloud form-scoped evidence flow verified.
- DR-0331: completed — versioned bond ruleset, deterministic progression, private state/event persistence, migration-safe Familiar initialization, idempotent evolution-memory award, caller-scoped summary, Habitat projection, schema-5 gates, non-destructive Maincloud migration, and canonical Vercel → Maincloud bond flow verified.
- DR-0332: completed — versioned eight-axis personality ruleset, bounded deterministic impulses, diminishing returns, private state/event persistence, migration-safe initialization, caller-scoped label summary, Habitat projection, schema-6 gates, non-destructive Maincloud migration, matching Vercel deployment, and canonical Vercel → Maincloud personality flow verified.
- DR-0333: completed — versioned warmth/moisture/exploration affinity ruleset, deterministic diminishing returns, private state/event persistence, migration-safe initialization, idempotent environment interaction, caller-scoped summary, Habitat projection, schema-7 gates, non-destructive Maincloud migration, matching Vercel deployment, and canonical Vercel → Maincloud environment flow verified.
- DR-0334: completed — layered universal/stage/origin-line/species/route-history/contextual catalog schema, typed choices and outcome operators, stable starter-derived partner provenance, pure eligibility and budgeted weighted selection, private selection/candidate audit persistence, schema-8 gates, schema-7-to-8 migration smoke, non-destructive Maincloud migration, matching server-private Vercel deployment, and canonical Vercel → Maincloud selection flow verified.
- DR-0335: completed — schema-9 private event/choice snapshots, automatic/choice/timed-choice
  lifecycle, caller-scoped public copy, legal-choice projection, server-authoritative safe-default
  expiry, idempotent resolve/dismiss reducers, Habitat restoration and countdown UX, schema-8-to-9
  migration smoke, non-destructive Maincloud migration, matching Vercel deployment, and canonical
  resolve/dismiss/reload verification.
- DR-0336: completed — schema-10 immutable outcome snapshots, owner-domain application for care,
  personality, bond, environment, journal, research, growth timing, and evolution evidence; bounded
  runtime/content validation; generic outcome evidence with resulting revisions; caller-scoped safe
  summaries; Habitat and reload restoration; schema-9-to-10 non-retroactive migration smoke;
  non-destructive Maincloud migration; matching Vercel deployment; and a canonical 20.2-minute
  outcome application, dismiss, and reload flow.
- DR-0340: completed — schema-11 persisted Pollen care calls, deterministic grace handling,
  migration-safe scheduling, idempotent response rewards, executable private Cinderlyn resonance,
  safe Habitat recognition, schema-10-to-11 migration smoke, non-destructive Maincloud migration,
  matching Vercel deployment, and a canonical 29.6-minute care-call, resonance, maturity, and reload
  verification.
- DR-0341: completed and deployed — executable server-private Mirebit requirements, positive
  environmental reachability, optional non-punitive irregular-reply evidence, generated runtime
  content, route/source/maturity validation, browser-bundle privacy coverage, and inclusion in the
  schema-12 server runtime.
- DR-0342: completed — pure deterministic multi-route selector, shared authoritative metric
  snapshot, score/priority/stable-key tie-break, caller-scoped safe route projection, stale-route
  rejection, idempotent Cinderlyn and Mirebit transitions, schema-12 bindings and Habitat UX, fast
  cross-stack coverage for both branches, non-destructive schema-11-to-12 migration proof, Maincloud
  `--delete-data=never` deployment, matching Vercel bindings, remote schema diagnostic, and shared
  fast staging verification through DR-0350.
- DR-0350: completed — the fast full Phase 2 cross-stack suite completed Cinderlyn and
  Mirebit on Desktop Chrome and Pixel 7, preserved identity through three forms, restored both Rookie
  states after reload, verified event/care/bond/personality/environment evidence and idempotency, and
  completed the backend-unavailable scenario in about 68 seconds without changing production timers.
  The same four branch flows then passed against an isolated Maincloud database in about 93 seconds;
  SQL confirmed two Cinderlyn forms, two Mirebit forms, eight calls, and cleanup removed the database.
- DR-0351: completed — G3 passed with production-timing evidence for the canonical Egg/Pollen windows,
  schema-12 Vercel/Maincloud compatibility, non-destructive migrations, local full-domain verification,
  and isolated shared-Maincloud desktop/mobile verification for both deterministic Rookie branches.
