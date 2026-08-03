# G54 — Static terrain and line of sight

## Gate

Static battlefield cover must be server-authoritative for pathing, visibility, projectile collision,
forced movement, persistence, and replay.

## Acceptance criteria

- [x] Obstacles use stable IDs and bounded circular geometry.
- [x] Movement blockers reject occupied endpoints and crossing segments.
- [x] Initial movement and dynamic replanning share terrain rules.
- [x] Push, pull, and dash cannot pass through terrain.
- [x] `requiresLineOfSight` affects planning and impact-time targeting.
- [x] Projectiles stop at the earliest terrain or combatant collision.
- [x] Terrain collision records `obstacleId` and applies no target effects.
- [x] `battle_started` and result snapshots retain obstacle geometry.
- [x] Replay renders obstacles and narrates terrain impacts.
- [x] Old obstacle-free battles remain compatible.
- [x] Schema remains 49.
- [x] Full verify, migration smoke, and two-pass Maincloud smoke pass.
