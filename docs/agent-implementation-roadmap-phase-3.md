# Digital Realms — agent implementation roadmap: Phase 3 combat and practice PvE

## Objective

Deliver the smallest server-authoritative combat path that can resolve and replay a safe practice
battle for Cinderlyn or Mirebit without creating rewards or mutating lifecycle health.

## Gate

Phase 3 closes through [G4 — First deterministic practice battle](gates/G4-first-deterministic-practice-battle.md).

## Scope boundaries

Included:

- versioned techniques and practice opponents;
- deterministic integer combat rules;
- immutable combatant and ruleset snapshots;
- seeded accuracy and auditable ordered events;
- one safe PvE practice encounter;
- caller-scoped battle summary and replay;
- responsive desktop/mobile Battle UX;
- fast isolated local and Maincloud verification.

Excluded from G4:

- ranked or live PvP;
- matchmaking, ratings, seasons, currencies, items, or material rewards;
- injury, sickness, death, revival, or permanent lifecycle damage;
- equipment, inheritance, bosses, expeditions, and team battles;
- arbitrary scripting or JavaScript embedded in technique content.

## Dependency graph

```text
DR-0400 Phase 3 contracts and G4 gate
├── DR-0410 Versioned combat content contract
│   ├── DR-0411 Seeded deterministic random source
│   ├── DR-0412 Damage, energy, barrier, initiative, and cooldown interpreter
│   └── DR-0413 First bounded status foundation
├── DR-0420 Immutable battle and combatant snapshots
│   ├── DR-0421 Idempotent start_practice_battle reducer
│   └── DR-0422 Ordered battle-event persistence and replay projection
├── DR-0430 Partner technique knowledge and four-slot loadout
│   └── DR-0431 Deterministic automatic strategy profile
├── DR-0440 Battle centre, result, and replay UX
└── DR-0450 Full fast cross-stack practice battle
    └── DR-0451 G4 gate closure
```

## Tasks

### DR-0400 — Phase 3 contracts and G4 gate

- freeze practice-battle scope and explicit exclusions;
- resolve the historical Phase 3/Phase 4 numbering conflict;
- define replay, idempotency, privacy, and migration acceptance criteria.

### DR-0410 — Versioned combat content contract

- add a JSON schema and immutable TypeScript parser;
- define Cinderlyn, Mirebit, and Signal Training Droid profiles;
- define canonical Ember Packet, Ember Relay, Silt Guard, Static Ripple, Guard Cycle, and Calibration
  Pulse techniques;
- keep the full ruleset server-only;
- validate all species, technique, strategy, encounter, release, and stage references.

### DR-0411 — Seeded deterministic random source

- accept an explicit unsigned 32-bit seed;
- produce replayable integer rolls without `Math.random()`;
- reject invalid seeds and bounds;
- persist the seed with future battle snapshots.

### DR-0412 — Core deterministic interpreter

- validate snapshots and equipped strategy references;
- order actors by speed and stable combatant ID;
- apply costs, cooldowns, accuracy, damage, defence, barriers, and energy effects with integer math;
- cap effects and rounds;
- produce an immutable ordered event log and deterministic draw result.

### DR-0413 — First bounded status foundation

- add one readable, capped, turn-based status through the effect DSL;
- define stacking, duration, refresh, cleanse category, and event presentation;
- prove no infinite trigger or repeated-effect loop.

### DR-0420 — Immutable battle persistence

- persist battle metadata, seed, ruleset/content versions, participants, profiles, techniques, and
  starting statistics;
- ensure later pet or balance changes cannot rewrite a historical battle;
- add non-destructive schema migration coverage.

### DR-0421 — Idempotent practice-battle command

- validate the caller owns an active eligible Rookie;
- accept only the declared practice encounter, not a desired result or seed;
- derive the authoritative seed server-side;
- resolve and store exactly one battle per `command_id`;
- grant no rewards and apply no lifecycle health mutation.

### DR-0422 — Replay projection

- expose only caller-owned battle summaries and ordered public events;
- keep raw private snapshots and strategy internals server-only;
- restore the same result after reconnect and reload.

### DR-0430 — Technique knowledge and loadout

- store known techniques separately from the four equipped active slots;
- validate ownership, species/stage eligibility, uniqueness, and revision;
- provide safe public technique copy without leaking unreleased content.

### DR-0431 — Automatic strategy profile

- define ordered declarative technique preferences;
- guarantee a deterministic legal fallback;
- snapshot the selected profile into each battle.

### DR-0440 — Battle UX

- replace the placeholder Battle page with Training, result, and replay states;
- show health, energy, barrier, round, technique, hit/miss, and damage events;
- provide text-first replay controls on desktop and mobile;
- do not imply rewards or permanent damage for practice battles.

### DR-0450 — Full fast cross-stack verification

- run Cinderlyn and Mirebit through the same backend practice encounter;
- verify idempotency, reload, replay equality, privacy, and unavailable-backend behavior;
- use isolated short test profiles rather than long gameplay timers;
- verify desktop and Pixel 7 against a temporary Maincloud database with cleanup.

### DR-0451 — G4 closure

- collect local, migration, Vercel/Maincloud, desktop/mobile, and cleanup evidence;
- mark G4 passed only when the authoritative persisted replay is reproducible.

## Current status

- DR-0400: completed locally — scope, numbering decision, roadmap, and G4 criteria recorded.
- DR-0410: completed locally — schema, parser, validator, server runtime generation, privacy markers,
  six techniques, three combatant profiles, and one reward-free practice encounter added.
- DR-0411: completed locally — replayable unsigned 32-bit random source with validation added.
- DR-0412: completed locally — pure deterministic one-versus-one interpreter and immutable event log
  added; focused domain and generated-content scenario tests pass for Cinderlyn and Mirebit, and the
  full repository gate passes with 103 tests and zero architecture violations.
- DR-0413: completed locally — bounded `Exposed` status content and interpreter support added with
  refresh-only stacking, one-stack cap, two-round duration, defence modification, application and
  expiry events, status-count limit, and deterministic focused tests.
- DR-0420: completed and deployed — schema-13 private battle/event tables retain
  seed, content/ruleset versions, combatant and technique/status snapshots, final result, and ordered
  events; schema-12-to-13 migration preserves growth data and creates zero retroactive battles.
- DR-0421: completed and deployed — `start_practice_battle` validates an active
  eligible Rookie, derives the seed server-side, grants no rewards, mutates no lifecycle health, and
  persists exactly one battle for a repeated `command_id`.
- DR-0422: completed and deployed — caller-scoped encounter, result, and replay
  views restore the same ordered event count after reload while private snapshots remain server-only.
- DR-0430: completed and deployed — schema 14 stores immutable partner technique
  knowledge and a revisioned four-slot loadout; Rookie evolution initializes source `evolution`,
  existing Rookie reconnect initializes source `migration_backfill`, and safe caller views expose
  name, summary, category, slots, order, and revision without effect internals.
- DR-0431: completed and deployed — strategy contains every equipped technique
  exactly once, uses a pure domain validator and optimistic revision, persists Earlier/Later UI
  changes, and is snapshotted into every subsequent battle.
- DR-0440: completed and deployed — Battle now provides eligible Training, result summaries, health,
  energy, barrier, rounds, and a text-first ordered replay on desktop and mobile.
- DR-0450: completed — the local
  desktop/mobile cross-stack passes in about 64 seconds; isolated Maincloud persists four revision-one
  loadouts, eight knowledge rows, four battles, and 309 events across Cinderlyn and Mirebit desktop
  and Pixel 7 flows, followed by verified database cleanup. Production Vercel activates the matching
  schema-14 client, Maincloud migrated with `--delete-data=never`, and remote diagnostic passes in 2.2
  seconds.
- DR-0451: completed — G4 passed with deterministic content, pure combat/loadout rules, immutable
  snapshots and replay, idempotent practice/loadout commands, non-destructive migrations, responsive
  Battle UX, local and isolated-Maincloud desktop/mobile evidence, production schema compatibility,
  and verified cleanup.

