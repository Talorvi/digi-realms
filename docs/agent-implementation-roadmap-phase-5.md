# Digital Realms — agent implementation roadmap: Phase 5 partner progression

## Objective

Deliver the first persistent partner-progression loop: completing Signal Calibration awards exactly
one server-authoritative experience event, advances the partner through versioned level thresholds,
survives reload, and never changes battle power or evolution eligibility.

## Gate

Phase 5 closes through [G6 — First persistent partner progression](gates/G6-first-persistent-partner-progression.md).

## Scope boundaries

Included in G6:

- versioned experience rewards and level thresholds;
- pure level-resolution and reward application rules;
- one current progression snapshot per partner;
- immutable source-linked progression history;
- exactly-once Signal Calibration reward;
- caller-scoped Habitat and Battle projections;
- non-destructive schema migration and local/shared verification.

Excluded from G6:

- combat-stat scaling or level-adjusted opponents;
- technique unlocks, evolution requirements, achievements, quests, or collections;
- currencies, items, shops, costs, or random reward rolls;
- experience loss, prestige, level reset, or seasonal progression;
- retroactive rewards for historical battles.

## Dependency graph

```text
DR-0600 Phase 5 contracts and G6 gate
├── DR-0610 Versioned progression content and pure domain rules
├── DR-0620 Persistent progression snapshot and immutable ledger
│   └── DR-0621 Transactional exactly-once practice reward
├── DR-0630 Habitat progress and Battle reward UX
└── DR-0640 Local, migration, desktop/mobile, and shared Maincloud verification
    └── DR-0641 G6 closure
```

## Tasks

### DR-0600 — Phase 5 contracts and G6 gate

- freeze participation-based reward policy and explicit exclusions;
- record level thresholds, privacy boundary, idempotency, and migration policy;
- define desktop/mobile and production acceptance evidence.

### DR-0610 — Versioned content and pure rules

- add progression JSON schema, parser, validator, and server runtime generation;
- define five foundation levels and one Signal Calibration reward;
- validate consecutive levels, increasing thresholds, source encounter, and positive deltas;
- calculate progress and reward transitions with integer-only pure functions.

### DR-0620 — Persistent state and history

- store XP, level, revision, versions, and update time per partner;
- store immutable before/after XP, level, revision, reward, and source battle;
- expose safe current progress and history only to the owning caller.

### DR-0621 — Exactly-once practice reward

- award 100 XP in the same transaction as practice-battle persistence;
- use battle ID plus reward stable key as immutable event identity;
- rely on the existing practice command ledger to reject duplicate retries;
- award completion equally for victory, loss, and maximum-round result.

### DR-0630 — Progression UX

- show level, title, XP, level-span progress, and recent immutable events in Habitat;
- show the reward attached to the exact latest battle result;
- state clearly that levels do not yet modify statistics or evolution.

### DR-0640 — Verification

- verify Cinderlyn and Mirebit on Desktop Chrome and Pixel 7;
- verify level 1/0 XP → level 2/100 XP and reload persistence;
- prove duplicate battle command creates one progression event;
- prove schema 15→16 preserves historical battle/replay/health/loadout without retroactive XP;
- run isolated Maincloud with automatic cleanup;
- deploy only with matching Vercel schema-16 bindings.

### DR-0641 — G6 closure

- collect local, migration, shared Maincloud, production diagnostic, and cleanup evidence;
- close only when progression remains power-neutral and exactly-once.

## Current status

- DR-0600: completed locally — scope, ADR, roadmap, and G6 criteria recorded.
- DR-0610: completed locally — server-only content, parser, validator, generator, pure level/reward
  rules, and focused tests added.
- DR-0620: completed locally — schema-16 progression state, immutable event ledger, and caller views
  added.
- DR-0621: completed locally — Signal Calibration awards transactional 100 XP exactly once through
  existing practice-command idempotency.
- DR-0630: completed locally — Habitat and Battle show current level, XP, progress, reward, and
  history without suggesting a power increase.
- DR-0640: completed and deployed — 116/116 tests, 18/18 standard E2E, local
  fast desktop/mobile flow, exactly-once CLI retry evidence, schema-15-to-16 migration, four shared
  level-two states, four immutable shared events, and automatic Maincloud cleanup pass. Production
  Vercel and Maincloud use matching schema-16 bindings, remote diagnostic passes in 2.0 seconds, and
  post-migration SQL reports zero retroactive progression states or events.
- DR-0641: completed — G6 passed with power-neutral versioned levels, transactional exactly-once
  rewards, immutable history, non-destructive migration, desktop/mobile reload persistence, local and
  isolated-Maincloud evidence, production schema compatibility, and verified cleanup.

