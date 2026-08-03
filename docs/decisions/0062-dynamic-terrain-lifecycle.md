# ADR 0062 — Dynamic terrain lifecycle

## Status

Accepted.

## Context

ADR 0061 made circular battlefield obstacles authoritative, but every blocker existed for the full
battle. Canonical techniques such as Unstable Ground already described temporary battlefield fields.
The team resolver therefore needs immutable creation, removal, and expiry semantics without mutating
earlier events or introducing a database table for transient simulation state.

## Decision

1. `set_field` compiles into a bounded `create_obstacle` team effect through a server-owned field
   profile.
2. `clear_field` compiles into `destroy_obstacle` and can remove matching dynamic terrain only.
3. Static encounter obstacles cannot be destroyed by ordinary field-clearing techniques.
4. Every created obstacle receives an action-derived stable ID.
5. Creation searches deterministic 250 milli-tile rings when the requested point is illegal.
6. Dynamic terrain cannot overlap living combatants, existing obstacles, or battlefield bounds.
7. Recasting the same field by the same actor refreshes its expiry without changing geometry.
8. The battlefield supports at most sixteen total obstacles. If necessary, the oldest dynamic
   obstacle is removed before a new one is created.
9. `terrain_created` and `terrain_removed` are immutable public replay events.
10. Creation and removal during a movement window replan every still-active mover while preserving
    its already executed path prefix and original deadline.
11. Terrain expires at the end of its authored final round.
12. Replay obstacle state is reconstructed per beat rather than treated as a battle-wide overlay.

## Event lifecycle

Creation emits `terrain_created` with the complete obstacle snapshot, field key, source action, and
`expiresAfterRound`. Explicit destruction, expiry, replacement, or capacity eviction emits
`terrain_removed` with the stable obstacle ID and reason.

## Compatibility

- Existing battles contain no terrain lifecycle events and continue to render their initial static
  obstacle list.
- No SpaceTimeDB table shape changes are required.
- Module identity advances to `0.63.0-dynamic-terrain-lifecycle` while schema remains 49.

## Consequences

Dynamic fields can now alter movement, line of sight, forced displacement, and projectile collision
after combat begins. Polygonal geometry, destructible static encounter cover, collision damage, and
field-specific periodic effects remain outside this decision.
