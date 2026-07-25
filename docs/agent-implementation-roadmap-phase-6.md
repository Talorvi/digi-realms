# Digital Realms — agent implementation roadmap: Phase 6 technique progression

## Objective

Deliver the first horizontal level reward: reaching level 3 teaches Cinderlyn or Mirebit one new
species-specific technique, records its exact source, leaves the current loadout untouched, and lets
the player equip the technique through the existing four-slot editor.

## Gate

Phase 6 closes through [G7 — First level-based technique unlock](gates/G7-first-level-technique-unlock.md).

## Scope boundaries

Included in G7:

- versioned species/level/technique unlock definitions;
- separation of initial and species-eligible technique pools;
- pure threshold-crossing and already-qualified resolution;
- transactional source-linked technique learning;
- reconnect-driven backfill for qualified existing partners;
- manual loadout equipment and strategy ordering;
- Battle unlock notification and Habitat milestone copy;
- schema-16-to-17 migration and desktop/mobile verification.

Excluded from G7:

- stat scaling, passive traits, skill trees, technique upgrades, or random technique rolls;
- automatic equipment or automatic strategy replacement;
- currency, items, training projects, research unlocks, inheritance, or PvP rewards;
- Champion evolution or level-based evolution requirements;
- retroactive progression events for historical battles.

## Dependency graph

```text
DR-0700 Phase 6 contracts and G7 gate
├── DR-0710 Unlock content and pure threshold rules
├── DR-0720 Initial-versus-eligible combat profile split
├── DR-0730 Transactional and migration-safe technique learning
├── DR-0740 Unlock, milestone, and loadout UX
└── DR-0750 Local, migration, desktop/mobile, and shared Maincloud verification
    └── DR-0751 G7 closure
```

## Tasks

### DR-0700 — Contracts and gate

- freeze level 3 as the first technique milestone;
- record no-stat-scaling and no-auto-equip boundaries;
- define exactly-once, privacy, migration, and production acceptance evidence.

### DR-0710 — Content and pure rules

- define Relay Pounce, Silt Echo, and Signal Drag;
- validate species, required level, technique existence, eligibility, and uniqueness;
- resolve unlocks crossed by a level transition and all unlocks available at an existing level.

### DR-0720 — Combat profile split

- keep two canonical initial techniques for each foundation Rookie;
- add the third technique only to the species eligibility pool;
- initialize knowledge and loadouts from the initial set only.

### DR-0730 — Authoritative learning

- learn the technique in the same transaction as the progression event;
- store source event and unlock level;
- reject duplicate partner/technique rows;
- backfill already-qualified partners on reconnect without changing their loadout.

### DR-0740 — Player experience

- show the exact new technique after the battle that unlocked it;
- show the next technique milestone before it is reached;
- expose safe technique name, summary, category, source, and level;
- allow manual equipment and strategy ordering through the revisioned loadout command.

### DR-0750 — Verification

- use a test-only 300-XP reward to reach level 3 in one short isolated practice;
- keep production Signal Calibration at 100 XP;
- verify Cinderlyn and Mirebit on Desktop Chrome and Pixel 7;
- prove retry creates one XP event and one technique unlock;
- prove migration preserves level, battles, replay, health, and loadout;
- run isolated Maincloud with automatic cleanup and coordinated production deployment.

### DR-0751 — Gate closure

- collect local, migration, shared Maincloud, production schema, and cleanup evidence;
- close only when the unlock is source-linked, exactly-once, manually equipped, and stat-neutral.

## Current status

- DR-0700: completed locally — scope, ADR, roadmap, and G7 criteria recorded.
- DR-0710: completed locally — versioned unlock content, Relay Pounce, Silt Echo, Signal Drag,
  cross-content validation, and pure domain rules added.
- DR-0720: completed locally — combat profiles separate initial and eligible technique pools.
- DR-0730: completed locally — schema 17 stores source reference and unlock level, performs
  transactional learning, and reconciles already-qualified partners without auto-equipping.
- DR-0740: completed locally — Battle shows the source-linked unlock, Habitat shows the next
  milestone, and the existing loadout editor equips the third technique.
- DR-0750: completed and deployed — 117/117 tests, 18/18 standard E2E, local
  fast cross-stack, safe migration, four desktop/mobile level-three unlocks, revision-two loadouts,
  and verified temporary-database cleanup pass. Production Vercel and Maincloud use matching
  schema-17 bindings, and the remote diagnostic passes in 1.8 seconds.
- DR-0751: completed — G7 passed with source-linked exactly-once learning, manual equipment,
  no-stat-scaling rules, migration backfill, desktop/mobile reload persistence, production schema
  compatibility, and verified cleanup.

