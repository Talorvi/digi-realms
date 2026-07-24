# G4 — First deterministic practice battle

STATUS: OPEN — PURE COMBAT FOUNDATION IMPLEMENTED LOCALLY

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
- the full repository gate passes with 21 test files, 104 tests, 137 modules, 234 dependencies, zero
  architecture violations, successful SpaceTimeDB/PWA builds, and no server-only combat content in
  the browser bundle;
- persistence, reducer, status, replay projection, loadout storage, UI, migration, and shared-staging
  evidence remain open.

## Gate decision

G4 remains open. The pure combat and content foundation is ready for the first persisted,
server-authoritative practice-battle command.

