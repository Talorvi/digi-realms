# Phase 54 — Forced-movement collision damage and wall impacts

## Goal

Turn blocked push, pull, and dash displacement into deterministic health consequences while preserving
bounded movement, immutable replay, and schema-49 compatibility.

## Delivered scope

1. Added exact obstacle-contact reporting to forced movement.
2. Distinguished obstacle and battlefield-edge impacts from ordinary occupancy stops.
3. Added bounded mass-scaled raw collision damage.
4. Reused Defence mitigation, Combat Balance V2, barriers, and defeat lifecycle.
5. Added immutable `collision_damage_applied` events.
6. Preserved `forced_movement_applied` as the authoritative displacement event before damage.
7. Added dedicated collision replay beats and technical event narration.
8. Included collision health damage in team post-battle analysis.
9. Activated canonical Tail Sweep wall impacts against authored heavy terrain.
10. Added domain, canonical content, contract, replay, migration, and cross-stack coverage.

## Follow-up implementation sequence

1. Completed in Phase 55: repair, reinforcement, and field-resistance effects.
2. Add capability-based field immunity and movement affinity.
3. Add reciprocal terrain damage and combatant-to-combatant impacts if gameplay requires them.
4. Add material-specific destruction and collision presentation/audio.
5. Add bounded polygonal blockers or a navigation graph if circular zones become insufficient.
6. Add splash, piercing, homing, and arcing projectiles.

## Verification path

- a heavy obstacle stops forced movement at exact body clearance;
- obstacle mass and unused displacement produce the expected raw damage;
- Defence and barriers reduce the final health loss;
- battlefield-edge impacts use fixed bounded mass;
- lethal collision emits defeat after collision damage;
- canonical Tail Sweep can produce a wall impact;
- replay reconstructs displacement, collision, health, barrier, and analysis;
- full repository verification;
- schema-49 migration smoke from `0.66.0-terrain-material-resistance` to
  `0.67.0-collision-damage-wall-impacts`;
- two-pass desktop/mobile Maincloud PvE/PvP smoke.
