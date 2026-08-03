# ADR 0061 — Static terrain and authoritative line of sight

## Status

Accepted.

## Context

The bounded team resolver already owns deployment, concurrent movement, casts, projectiles,
interruptions, forced displacement, and occupancy replanning. Spatial profiles also expose
`requiresLineOfSight`, but no battlefield geometry could obstruct movement, visibility, or a
projectile.

## Decision

1. A battle accepts up to 16 immutable circular obstacles.
2. Each obstacle has a stable ID, center, radius, and independent movement, line-of-sight, and
   projectile blocking flags.
3. Obstacles are validated and sorted by stable ID before combat.
4. Movement collision expands each obstacle by the 350 milli-tile combatant body radius.
5. Both endpoints and full movement segments are checked, preventing high-speed traversal through
   terrain.
6. Initial planning, dynamic replanning, push, pull, and dash share the same checks.
7. Profiles marked `requiresLineOfSight` reject blocked aim points and blocked individual targets.
8. Projectile collision resolves the first segment-circle intersection against terrain and
   combatants. Equal-distance ties prefer terrain, then stable ID.
9. Terrain impacts retain the projectile lifecycle, record `obstacleId`, and apply no technique
   effects.
10. `battle_started`, result snapshots, and replay retain the obstacle list.

## Consequences

- Old battles without obstacles remain compatible.
- No database table or reducer schema change is required because terrain lives in immutable JSON.
- Circular cover is intentionally simpler than polygonal geometry or a navmesh.
- Dynamic terrain creation, destruction, and movement remain deferred.

## Compatibility

- Module identity advances to `0.62.0-static-terrain-line-of-sight`.
- Schema remains 49.
- Migration preserves existing battle rows, ACL rows, combatant snapshots, results, and immutable
  events byte-for-byte.
