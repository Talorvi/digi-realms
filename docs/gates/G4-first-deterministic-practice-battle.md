# G4 — First deterministic practice battle

STATUS: PASSED

- Evaluation date: 2026-07-24
- Scope: DR-0400 through DR-0451
- Previous gate: G3 `PASSED`

## Required player path

1. A player with an active Cinderlyn or Mirebit opens Battle → Training.
2. The client requests the declared Signal Calibration encounter.
3. The server validates ownership, eligibility, loadout, content release, and command idempotency.
4. The server snapshots both combatants, techniques, ruleset, strategy, and seed.
5. The shared deterministic engine resolves the battle exactly once.
6. The caller receives a safe result and ordered replay events.
7. Reload restores the identical result without rerolling, duplicating, or granting rewards.

## Pass criteria

- normal techniques and opponents are validated, versioned content;
- no normal technique requires a species-specific class or reducer branch;
- the browser never submits damage, winner, opponent statistics, random rolls, or rewards;
- identical snapshots, seed, and ruleset produce an identical event sequence and result;
- every roll, cost, cooldown, damage, barrier, energy change, defeat, and final reason is auditable;
- integer limits prevent negative health, energy overflow, barrier overflow, excessive effects, and
  unbounded rounds;
- `start_practice_battle` is idempotent by `command_id`;
- battle inputs and events are immutable and preserve content/ruleset versions;
- historical replay is unchanged by later partner state or balance changes;
- caller-scoped projections expose no other player's records or server-only strategy data;
- Signal Calibration grants no items, currency, experience, research, or permanent lifecycle change;
- Cinderlyn and Mirebit both complete the encounter on desktop and mobile;
- local, migration, Vercel/Maincloud, and temporary shared-staging cleanup checks pass.

## Current local evidence

- `content/combat/pulseglass-foundation-1.json` defines six techniques, Cinderlyn, Mirebit, Signal
  Training Droid, and one `rewardPolicy: none` practice encounter;
- the JSON schema, TypeScript parser, project validator, runtime generator, and server-private bundle
  check reject invalid references or client leakage;
- `createSeededRandomSource` reproduces bounded rolls from an unsigned 32-bit seed;
- `resolveDeterministicBattle` validates snapshots and applies speed/stable-ID initiative, energy,
  cooldowns, accuracy, integer damage, defence, barriers, round limits, and deterministic draws;
- the first bounded status, `Exposed`, uses refresh-only stacking, one-stack and two-round limits,
  modifies defence through derived combat statistics, and emits explicit apply/refresh/expiry events;
- focused tests cover replay equality, initiative tie-breaks, barriers, cooldowns, draws, invalid
  strategy references, invalid random bounds, and both canonical Rookie profiles against the droid;
- the full repository gate passes with 21 test files, 104 tests, 141 modules, 241 dependencies, zero
  architecture violations, successful SpaceTimeDB/PWA builds, and no server-only combat content in
  the browser bundle;
- schema 13 adds private immutable `practice_battle` and `practice_battle_event` tables, preserving
  seed, versions, full input snapshots, result snapshot, and ordered event JSON;
- `start_practice_battle` accepts only command and encounter intent, derives the seed server-side,
  creates exactly one snapshot/event set per `command_id`, and produces no rewards or care mutation;
- caller-scoped `my_practice_encounters`, `my_practice_battles`, and
  `my_practice_battle_events` expose legal training, safe summaries, and ordered replay only;
- the Battle screen restores Cinderlyn and Mirebit results and equal replay counts after reload on
  Desktop Chrome and Pixel 7;
- local fast cross-stack passed in about 69 seconds, including SQL evidence for one duplicate-safe
  CLI battle with 49 events;
- schema-12-to-13 migration passed in about 6 seconds, preserving Pollen and two historical form rows
  while creating exactly zero battle and event rows;
- isolated Maincloud verification passed two Cinderlyn and two Mirebit browser flows, persisted four
  battles and 267 events, and cleanup was confirmed by a subsequent `404 No such database` query.
- production Vercel activated the schema-13 client, Maincloud migrated with `--delete-data=never`,
  published bindings matched the committed client, and the remote diagnostic passed in 2.2 seconds;
- production SQL reported module `0.13.0-practice-battle-persistence`, schema `13`, and exactly zero
  retroactive `practice_battle` or `practice_battle_event` rows immediately after migration.
- schema 14 adds private `partner_technique_knowledge` and `partner_combat_loadout`, caller-scoped
  `my_known_techniques` and `my_combat_loadout`, and idempotent `update_combat_loadout`;
- pure domain tests enforce one-to-four unique known/eligible slots and a strategy containing every
  equipped technique exactly once;
- desktop and Pixel 7 flows reorder Cinderlyn and Mirebit strategies, persist revision `0 → 1`, run
  practice with the new order, and restore the same order after reload;
- local final verification passes 21 files and 106 tests, 144 modules, 245 dependencies, zero
  architecture violations, 18/18 standard E2E, build/privacy checks, and the full fast cross-stack in
  about 64 seconds;
- schema-13-to-14 migration preserves one historical Cinderlyn battle and 73 events, then creates
  exactly two `migration_backfill` knowledge rows and one revision-zero loadout on reconnect;
- isolated Maincloud persists four revision-one loadouts, eight knowledge rows, four battles, and 309
  events across desktop/mobile Cinderlyn/Mirebit flows; cleanup returns `404 No such database`.

## Gate decision

G4 passed.

Production deployment evidence:

- Vercel activated the schema-14 client from commit `eaa6e2a`;
- Maincloud migrated `digital-realms-staging-talorvi` with `--delete-data=never`;
- published module is `0.14.0-partner-combat-loadouts`, schema `14`;
- published tables, reducer, views, and generated bindings match the committed client;
- Vercel → Maincloud diagnostic passed in 2.2 seconds;
- post-migration SQL reported zero retroactive battle, event, loadout, and knowledge rows;
- reconnect-driven backfill remains the only migration path for an existing active Rookie and is
  covered by the schema-13-to-14 migration smoke;
- deterministic Cinderlyn and Mirebit practice, four-slot persistence, strategy ordering, replay,
  desktop/mobile rendering, idempotency, privacy, and temporary-database cleanup are all verified.

