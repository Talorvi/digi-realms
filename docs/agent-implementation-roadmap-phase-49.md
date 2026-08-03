# Phase 49 — Static terrain and line of sight

## Goal

Make battlefield cover authoritative across movement, target selection, projectiles, forced movement,
persistence, and replay without introducing mutable terrain or a full navmesh.

## Delivered scope

1. Added `TeamBattlefieldObstacle` with stable IDs and circular geometry.
2. Added independent movement, line-of-sight, and projectile blocking flags.
3. Added obstacle count, identity, bounds, and deployment validation.
4. Added endpoint and full-segment movement collision checks.
5. Applied terrain checks to initial path planning and mid-window replanning.
6. Applied terrain checks to push, pull, and dash.
7. Enforced `requiresLineOfSight` during planning and impact-time target reconstruction.
8. Added first-intersection projectile-versus-terrain resolution.
9. Added `obstacleId` to projectile collision and impact payloads.
10. Prevented target effects after terrain impact.
11. Persisted obstacles in `battle_started`, result snapshots, and rules snapshots.
12. Added two canonical signal-reef obstacles to bounded team battles.
13. Added replay obstacle reconstruction, rendering, and terrain-impact narration.
14. Added deterministic pathing, target-selection, projectile, and replay tests.

## Projectile terrain lifecycle

1. `projectile_launched`;
2. `projectile_travelled`;
3. `projectile_collided` with `targetCombatantId: null` and a stable `obstacleId`;
4. `projectile_impacted` with the same obstacle ID;
5. recovery, without `technique_used` or target effects.

## Follow-up implementation sequence

1. Phase 50 adds dynamic terrain creation, destruction, expiry, and movement replanning.
2. Add field-specific periodic effects and movement modifiers.
3. Add polygonal blockers or a bounded navigation graph if circular cover proves insufficient.
4. Add splash, piercing, homing, and arcing projectiles.
5. Add projectile destruction, reflection, and deflection.
6. Replace target-preference compatibility with tactic utility scoring.

## Verification path

- movement routes around an obstacle without segment penetration;
- a preferred hidden target is skipped for a visible legal target;
- a projectile terrain impact emits no damage;
- replay restores obstacles and terrain-impact narration;
- full repository verification;
- schema-49 migration smoke from `0.61.0-authoritative-forced-movement` to
  `0.62.0-static-terrain-line-of-sight`;
- two-pass Maincloud PvE/PvP smoke.
