# ADR 0082 — Server-authoritative regional dungeons

## Status

Accepted — 2026-08-04.

## Context

First Reach needs repeatable combat routes inspired by handheld quest modes without introducing a
second battle engine or allowing the browser to decide progression, rewards, cooldowns, or enemy
strength. A dungeon is a sequence of discrete floors. The player may change the roster and formation
between floors, should be able to leave after a victory and continue later, and must lose the entire
current attempt after any defeat.

The existing continuous team-combat rules already support one to four player partners, up to sixteen
computer opponents, twenty total combatants, immutable replay records, spatial deployment, terrain,
statuses, projectiles, interruptions, forced movement, and collision damage.

## Decision

### Dungeon content

- Dungeons, floors, enemy rosters, formats, unlock prerequisites, rewards, and rebuild durations are
  versioned domain definitions.
- The first release contains seven routes across Nova Nest, Mosslight Shallows, Rootglass Ravine,
  and Windscar Canopy.
- Floors require exactly one, two, or four player partners and contain between one and sixteen
  computer combatants.
- The maximum encounter is 4v16 and remains inside the accepted twenty-combatant team rules.
- Regional field fauna may have `eggFamilyKey = null` conceptually and is not obtainable merely
  because it appears as dungeon opposition.

### Authoritative floor resolution

- Before a floor begins, caller-scoped views expose the full authored enemy roster, statistics,
  behavior profile, and technique loadout.
- The browser submits only the dungeon key, selected partner IDs, tactic, and unique deployment
  slots together with the checkpoint attempt and floor it previewed.
- SpaceTimeDB validates the current checkpoint, unlock state, rebuild window, roster ownership,
  health eligibility, stage restrictions, and encounter limits.
- A stale or concurrent request whose expected attempt or floor no longer matches the authoritative
  checkpoint is rejected instead of silently starting a later floor.
- A floor is resolved through the production `resolveDeterministicTeamBattle` path and persisted as
  an ordinary immutable PvE team battle with combatants, events, terrain snapshot, and replay data.
- Every floor creates fresh battle snapshots. Battle HP, Energy, barriers, cooldowns, temporary
  statuses, and battlefield effects therefore reset. Persistent health conditions, injuries,
  permanent wounds, training, level, loadout, and species capabilities remain authoritative inputs.
- A support behavior profile with no living ally increases the utility of damaging and mobility
  actions so a legal solo loadout does not remain trapped in self-support loops.

### Checkpoints and failure

- Victory on a non-final floor stores the next floor ordinal and highest floor completed.
- The player may close the application and resume from that exact floor with a different eligible
  roster, tactic, or deployment.
- Defeat immediately increments the attempt number and resets the checkpoint to floor one with zero
  floors completed in the new attempt.
- No partial floor reward or accumulated escrow survives a failed attempt.

### Completion, rewards, and rebuilding

- Rewards are granted only after the final floor is won.
- The first complete clear uses the first-clear reward; later complete clears use the repeat reward.
- A unique reward-claim row keyed by player, dungeon, and clear count makes currency, material, and
  partner-XP grants idempotent.
- The rebuild cooldown starts at completion. During rebuilding no reward-bearing run may begin.
- When the deadline has passed, the next authoritative entry reconciles the dungeon to a fresh
  attempt at floor one.

## Consequences

- Dungeon combat automatically inherits future compatible battle improvements and replay tooling.
- Preview information is useful for roster decisions without exposing hidden random rolls.
- A floor victory is a durable checkpoint, but a defeat preserves the intended whole-dungeon stake.
- Field-fauna collection records, regional boss phases, dungeon-specific terrain sets, and a full
  statistical balance matrix can extend this foundation without changing the checkpoint contract.
