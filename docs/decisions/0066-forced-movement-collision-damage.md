# ADR 0066 — Forced-movement collision damage

## Status

Accepted.

## Context

Push, pull, and dash already stop at authoritative terrain and battlefield limits, but a blocked
displacement previously had no health consequence. Terrain now exposes bounded mass metadata, so a
forced movement that still has unused force can produce deterministic wall-impact damage.

## Decision

1. Collision damage is evaluated only after `forced_movement_applied`.
2. A collision is eligible when the displacement is stopped by a movement-blocking obstacle or the
   battlefield edge.
3. Occupancy and reservation conflicts remain safe movement stops and do not create collision damage.
4. Obstacle contact is resolved at the exact `radius + combatant clearance` intersection.
5. Impact distance is `requestedDistanceMilliTiles - actualDistanceMilliTiles`.
6. Obstacle impacts use authored `massMilliUnits`; legacy obstacles without mass use 1000.
7. Battlefield edges use a fixed mass of 3000.
8. Raw collision damage is `impactDistance × mass / 10000`, clamped to 1–2000.
9. Collision damage uses normal Defence mitigation, Combat Balance V2 pressure, barriers, and defeat
   lifecycle.
10. `collision_damage_applied` stores the complete movement, surface, mass, damage, barrier, and health
    breakdown.
11. Replay renders collision as a beat after displacement and includes the health damage in team
    analysis.
12. Collision does not currently damage the obstacle itself.

## Event order

1. `forced_movement_applied`;
2. optional `collision_damage_applied`;
3. optional `combatant_defeated`;
4. occupancy replanning for the active movement window.

## Canonical activation

Canonical Tail Sweep and Riptide Arc can produce collision damage when their forced displacement is
blocked by signal reefs, dynamic terrain, or the battlefield edge.

## Compatibility

- Existing replay streams without `collision_damage_applied` are unchanged.
- The module identity advances to `0.67.0-collision-damage-wall-impacts`.
- The database schema remains 49 because collision data is stored in immutable event JSON.

## Consequences

- Heavy terrain is now tactically meaningful even when it cannot be destroyed.
- Forced movement can defeat a combatant through an auditable secondary damage source.
- Occupancy conflicts remain non-damaging and cannot be exploited as invisible walls.
- Reciprocal obstacle damage, combatant-to-combatant impacts, and mass-based displacement resistance
  remain future work.
