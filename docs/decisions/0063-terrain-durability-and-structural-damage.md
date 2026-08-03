# ADR 0063 — Terrain durability and structural damage

## Status

Accepted.

## Context

Dynamic terrain already blocks movement, line of sight, and projectiles, but every created obstacle
remained fully effective until explicit clearing or expiry. Heavy attacks need a deterministic way to
wear down and collapse authored cover without bypassing the immutable replay model.

## Decision

1. Destructible obstacles expose `maximumDurability` and current `durability`.
2. Missing durability fields mean that an obstacle is indestructible in this slice.
3. `damage_obstacle` is an explicit battlefield side effect with bounded power and target count.
4. Structural damage is derived from the attacker's effective Attack and the authored effect power.
5. Structural damage does not use combatant Defence, barriers, accuracy rolls, or status resistance.
6. Eligible obstacles are selected inside the authoritative technique shape, then ordered by distance
   to the aim point and stable obstacle ID.
7. A projectile that physically collides with destructible terrain may resolve `damage_obstacle`
   directly against that collided obstacle.
8. Every durability change emits `terrain_damaged` before any removal event.
9. Reaching zero durability emits `terrain_removed` with `destroyed_by_damage`, which immediately
   releases occupancy and triggers the existing terrain-removal replan path.
10. Refreshing a field extends its lifetime but does not restore durability.
11. Static signal reefs remain indestructible because they do not expose durability.
12. Replay stores durability in per-beat obstacle state and renders damaged cover distinctly.

## Canonical activation

- `field.unstable_ground` has 1200 durability.
- `Faultline Wave` applies bounded structural damage to at most two obstacles in its line.
- The bounded-team activation count remains twelve.

## Event order

For a direct projectile terrain hit:

1. `projectile_collided`;
2. `projectile_impacted`;
3. `technique_used`;
4. `terrain_damaged`;
5. optional `terrain_removed`;
6. optional `movement_replanned`.

## Compatibility

- Existing replay events without durability decode as indestructible obstacles.
- The module identity advances to `0.64.0-terrain-durability`.
- The database schema remains 49 because obstacle durability is persisted inside immutable JSON
  snapshots and event payloads.

## Consequences

- Cover can now be weakened without disappearing immediately.
- Heavy techniques can open routes and firing lines during combat.
- Structural damage is intentionally separate from combatant damage balance.
- Static terrain destruction, terrain armour classes, mass, collision damage, and repair remain future
  work.
