# Decision 0073 — Continuous tick combat and top-down replay

## Status

Accepted.

## Context

The authoritative team resolver already scheduled movement, casts, projectiles, impacts and recovery
on a ten-ticks-per-second clock, but it still wrapped decisions and upkeep in a bounded round loop.
The replay also converted most event families into consecutive scenes, so actions sharing a tick
looked turn-based. The perspective-scaled 2.5D field made dense formations harder to read.

## Decision

1. New production team battles use a continuous timeline and are not resolved by `maximumRounds`.
2. A 3600-tick guard prevents a broken content configuration from running forever. Reaching it uses
   the existing deterministic decision fallback and is not presented as a gameplay round limit.
3. Energy regeneration, cooldown availability, overtime damage pressure, recovery suppression and
   barrier/status upkeep use tick-derived time.
4. Legacy round-shaped fields remain in persisted projections and event JSON so stored replays and
   schema 49 remain readable. They are compatibility sequence windows, not player-facing turns.
5. Replay beats with the same authoritative tick and different actors are merged. Their duration is
   the maximum constituent duration rather than the sum, and all actors, targets, telegraphs and
   projectiles remain visible together.
6. Consecutive consequences from one actor remain separate beats so terrain damage, collapse,
   displacement and collision evidence stays explainable.
7. Team combat uses a flat top-down tactical camera. Unit scale no longer changes with vertical
   position; the full rectangular grid remains visible on desktop and mobile.
8. Old replay streams without tick metadata retain their existing sequential fallback.
9. The team battlefield is rendered by Phaser on a canvas while Vue owns replay controls, textual
   HUD, accessibility and the immutable timeline bridge.
10. Battlefield dimensions, unit positions, sprite diameter, terrain radius, projectile diameter
    and technique geometry share one tile-to-pixel transform. Density never changes creature scale.
11. Atlas-specific creature scale may adjust silhouettes within a bounded visual envelope, but it
    cannot change their battlefield coordinates or the authored area of effect.
12. Dense rosters may shorten visual labels and spread fallback deployment ranks. Full names and
    authoritative coordinates remain available to assistive technology and the textual HUD.

## Compatibility

- No SpaceTimeDB table shape changes are required.
- `maximumRounds`, `roundsCompleted`, `round`, `cooldownRounds` and `durationRounds` remain temporary
  storage/content names until a dedicated schema migration can rename them safely.
- Tests that intentionally exercise the legacy resolver remain round-bounded unless they opt into
  `timelineMode: continuous`.

## Consequences

- Battles read as auto-battler timelines rather than turn exchanges.
- Same-tick actions are visually simultaneous and do not artificially lengthen playback.
- Overtime still guarantees pressure against healing and barrier loops, now from elapsed ticks.
- The top-down field improves occupancy, range, terrain and large-roster readability.
- A future schema migration may replace compatibility names with tick-native persisted fields, but
  it must not recalculate stored battles.

## Supersedes

This decision supersedes the player-facing round and 2.5D presentation portions of ADR 0050 and the
round-window framing of ADR 0055. Their authoritative spatial, collision and deterministic ordering
rules remain in force.
