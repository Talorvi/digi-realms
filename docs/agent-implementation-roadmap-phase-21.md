# Digital Realms — agent implementation roadmap: Phase 21 generic teams and multi-target combat

## Objective

Generalize deterministic combat from one-versus-one into bounded team-owned rosters: player teams up to
four combatants per side and larger computer encounters up to sixteen opponents, without replacing or
mutating the completed V1 and V2 one-versus-one paths.

## Gate

Phase 21 closes through
[G22 — First bounded team battle](gates/G22-first-bounded-team-battle.md).

## Included scope

- stable combatant and team identities;
- generic bounded rosters with player teams of one to four, computer teams of one to sixteen, and a
  hard total cap of twenty combatants;
- explicit player/computer controllers and stable owner IDs suitable for 4v4 PvP and asymmetric PvE;
- explicit `single_enemy`, `single_ally`, `all_enemies`, `all_allies`, and `self` targets;
- target preferences by stable ID and health state rather than client array position;
- deterministic per-target accuracy and status rolls;
- area damage, area control, ally-wide barriers, ally-wide healing, cleanse, and team buffs;
- action continuation after one combatant is defeated;
- victory only after every combatant on one side is defeated;
- immutable team battle snapshots and replay events beside V1 and rich one-versus-one persistence;
- desktop and mobile roster selection, target strategy, battle summary, and replay.

## First canonical activation set

- Tail Sweep;
- Rallying Roar;
- Cinder Fan;
- Riptide Arc;
- Cooling Mist;
- Crosswind Barrage;
- Tailwind Path;
- Faultline Wave;
- Resonant Wave;
- Harmonic Lattice.

## Excluded scope

- battlefield/global effects;
- arbitrary manual mid-battle target prompts;
- synchronous turn-by-turn PvP, ranked matchmaking, spectators, and seasonal rating;
- player teams larger than four, computer teams larger than sixteen, or battles larger than twenty;
- automatic replacement of current V1 or V2 practice battle records;
- Bloom and Venom activation before compatible species exist.

## Current status

- `packages/domain/src/combat/team-combat.ts` implements deterministic generic teams, stable target
  selection, per-target rolls, area/allies effects, cooldowns, energy, statuses, defeat skipping, and
  whole-team victory;
- domain tests prove target selection independent of client order, one outcome per living area target,
  ally-wide support, and continued legal actions after one teammate is defeated;
- `compileTeamTechniqueSlice` compiles structural content without adding a domain-to-content
  dependency;
- `content/techniques/shared-team-effects-1.json` defines the original ten-technique activation set;
  Phase 44 extends it with Cinder Spit as the first live projectile technique,
  bounded team rules, six new statuses, and reuse of `status.burning` and `status.soaked` from G21;
- JSON Schema, parser, semantic validation, generator, and server-only content output are implemented;
- cross-package tests compile and execute all ten canonical techniques against a stable two-target
  roster;
- domain tests prove deterministic 4v4 PvP shape and asymmetric 4v12 PvE, while canonical content
  tests prove the 4v16 hard-cap encounter;
- schema 36 persists team battle, participant ACL, roster, final combatant state, content snapshots,
  immutable events, and private challenge/consent records beside V1 and G21;
- caller-scoped team views, reward-free 1–4 versus 1–16 PvE, and explicit two-player
  decline/cancel/accept orchestration are implemented;
- each selected partner has a server-validated per-technique target preference that is frozen into the
  immutable roster snapshot;
- isolated Maincloud desktop and Pixel 7 prove 1v6 PvE, consent-gated PvP, both-participant replay,
  reconnect persistence, and unchanged V1/G21 tables;
- schema-35-to-36 migration preserves existing team rows, ACL, combatant snapshots, results, and event
  count byte-for-byte;
- domain tests prove the 4v4 player cap and deterministic 4v4 resolution, while content tests prove the
  4v16 PvE hard-cap shape;
- G22 is complete.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm content:validate
corepack pnpm content:runtime:check
```
