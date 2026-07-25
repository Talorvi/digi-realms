# Digital Realms — agent implementation roadmap: Phase 4 progression and persistent health

## Objective

Deliver the first safe persistent-health loop without introducing death: a Rookie can acquire a mild
condition through explicit overexertion, receive a non-punitive health call, start treatment, recover
through elapsed server time, and retain an immutable health history.

## Gate

Phase 4 begins with [G5 — First recoverable health condition](gates/G5-first-recoverable-health-condition.md).

## Scope boundaries

Included in G5:

- strict separation of battle HP and persistent health;
- versioned condition, treatment, trigger, restriction, and health-call content;
- current partner health snapshot and immutable event history;
- one mild condition and one treatment;
- elapsed-time recovery without polling jobs;
- idempotent treatment and caller-scoped safe projections;
- responsive Habitat UX;
- non-destructive migration and fast local/shared verification.

Excluded from G5:

- death, revival, memorials, permanent injuries, lifespan, and release;
- consumable medicine inventory, treatment costs, currencies, or rewards;
- random-event health operators;
- passive disease rolls or hidden unavoidable illness;
- worsening severity, contagion, multi-condition stacking, and emergency care;
- experience, levels, achievements, and notifications beyond the health call.

## Dependency graph

```text
DR-0500 Phase 4 contracts and G5 gate
├── DR-0510 Versioned health content and pure transition engine
├── DR-0520 Persistent health snapshot, history, and caller views
│   ├── DR-0521 Deterministic condition trigger and action restrictions
│   └── DR-0522 Idempotent treatment and elapsed recovery
├── DR-0530 Habitat health, symptoms, treatment, timer, and history UX
└── DR-0540 Fast local, migration, desktop/mobile, and shared Maincloud verification
    └── DR-0541 G5 closure
```

## Tasks

### DR-0500 — Phase 4 contracts and G5 gate

- freeze the first reversible-health scope and exclusions;
- record battle-HP separation and no-cron recovery;
- define migration, privacy, idempotency, and mobile acceptance criteria.

### DR-0510 — Versioned health content and pure engine

- add immutable health schema/parser/validator and server runtime generation;
- define Signal Strain, Guided Recovery, and Recovery Needed call;
- implement healthy → condition → recovering → healthy transitions;
- validate timestamps, severity bounds, treatment eligibility, and restrictions.

### DR-0520 — Persistent health storage

- store one current snapshot per partner;
- store immutable condition, treatment, and recovery events;
- store caller-scoped health calls independently from Pollen growth calls;
- preserve versions and revision transitions.

### DR-0521 — Trigger and restrictions

- trigger Signal Strain only after two consecutive Overclock Sprint actions by a Rookie;
- ensure ordinary Pulse Focus and existing flows remain unchanged;
- block further training while conditioned or recovering;
- allow food, cleaning, sleep, wake, and safe practice battle.

### DR-0522 — Treatment and recovery

- accept only treatment intent, not final health state;
- use the shared command ledger for exactly-once treatment;
- resolve the offered health call without a care mistake;
- derive recovery from `recoveryReadyAt` and reconcile on connection/command.

### DR-0530 — Habitat health UX

- show healthy, condition, and recovering states;
- show symptoms, safe recommendation, health call, and recovery countdown;
- display immutable revision history;
- explain that practice-battle HP is separate.

### DR-0540 — Verification

- verify Cinderlyn health flow on Desktop Chrome and Pixel 7;
- preserve the unaffected Mirebit growth/combat flow;
- verify private tables and command counts through SQL;
- prove schema-14-to-15 migration preserves partner, battle, replay, knowledge, and loadout;
- run isolated Maincloud with one-second test-only recovery and automatic cleanup;
- publish production schema only with matching Vercel bindings.

### DR-0541 — G5 closure

- collect local, migration, shared Maincloud, production diagnostic, and cleanup evidence;
- close only after the canonical fifteen-minute content remains unchanged in production.

## Current status

- DR-0500: completed locally — scope, ADR, roadmap, and G5 criteria recorded.
- DR-0510: completed locally — server-only content, pure transitions, restrictions, parser, validator,
  generator, privacy markers, and focused tests added.
- DR-0520: completed locally — schema-15 health state, event, call, and caller-scoped views added.
- DR-0521: completed locally — two consecutive Overclock Sprint actions create mild Signal Strain;
  training is restricted without affecting safe care or practice battle.
- DR-0522: completed locally — treatment is idempotent and recovery is elapsed-time/reconnect based.
- DR-0530: completed locally — Habitat provides status, symptoms, call, treatment, timer, and history.
- DR-0540: completed and deployed — 111/111 tests, 18/18 standard E2E, fast
  desktop/mobile health flow, private SQL assertions, explicit duplicate-treatment retry, schema
  14→15 migration, four shared health states, six shared health events, two resolved calls, and
  automatic Maincloud database cleanup pass. Vercel and Maincloud schema 15 are compatible and the
  remote diagnostic passes in 2.1 seconds. Canonical recovery remains 900 seconds; tests use one.
- DR-0541: completed — G5 passed with pure health transitions, server-only content, persistent state,
  immutable history, non-punitive health calls, idempotent treatment, elapsed recovery, responsive UX,
  non-destructive migration, local/shared desktop-mobile evidence, production schema compatibility,
  and verified cleanup.

