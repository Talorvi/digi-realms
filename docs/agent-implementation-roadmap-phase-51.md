# Phase 51 — Terrain durability and structural damage

## Goal

Make dynamic battlefield cover destructible through explicit heavy-technique effects while preserving
deterministic geometry, immutable history, bounded event volume, and exact replay reconstruction.

## Delivered scope

1. Added optional obstacle maximum and current durability.
2. Added durability validation for authored and initial obstacles.
3. Added `damage_obstacle` to shared technique authoring and domain compilation.
4. Added bounded shape-based obstacle selection and stable tie-breaking.
5. Added Attack-scaled structural damage independent of combatant Defence and barriers.
6. Added immutable `terrain_damaged` events.
7. Added `destroyed_by_damage` terrain removal semantics.
8. Added direct projectile-versus-destructible-terrain resolution.
9. Reused terrain-removal replanning after structural collapse.
10. Preserved current durability when a field is refreshed.
11. Added durability to replay obstacle state and damaged-cover presentation.
12. Activated 1200 durability for Unstable Ground.
13. Added structural terrain damage to canonical Faultline Wave.
14. Added domain, content, replay, migration, and cross-stack coverage.

## Follow-up implementation sequence

1. Add obstacle armour classes, mass, and resistance tags.
2. Add collision damage and wall impacts after forced displacement.
3. Add repair and reinforcement effects.
4. Add capability-based field immunity and movement affinity.
5. Add bounded polygonal blockers or a navigation graph if circular terrain becomes insufficient.
6. Add splash, piercing, homing, and arcing projectiles.

## Verification path

- partial structural damage preserves the obstacle and updates durability;
- lethal structural damage emits damage before removal;
- a projectile can collide with and destroy dynamic terrain;
- Faultline Wave damages canonical Unstable Ground;
- replay shows durability before and after damage and removes collapsed cover;
- full repository verification;
- schema-49 migration smoke from `0.63.0-dynamic-terrain-lifecycle` to
  `0.64.0-terrain-durability`;
- two-pass desktop/mobile Maincloud PvE/PvP smoke.
