# ADR 0064 — Active field effects and movement costs

## Status

Accepted.

## Context

Dynamic terrain already had authoritative geometry, expiry, durability, and replay state, but fields
could only block space. Authored battlefield fields also need deterministic gameplay inside a wider
zone: periodic damage or healing and slower or faster movement.

## Decision

1. A dynamic obstacle may expose a larger `effectRadiusMilliTiles` independently of its physical
   collision radius.
2. Active fields store their source side and affect `all`, `allies`, or `enemies` relative to that side.
3. A field profile may define one periodic health direction: damage, healing, or neither.
4. Periodic field effects resolve at the end of each round before status ticks, barrier decay, and
   terrain expiry.
5. Fields execute in stable obstacle-ID order and affected combatants in stable combatant-ID order.
6. Field damage uses the current Combat Balance mitigation path and may be absorbed by barriers.
7. Field healing uses the current recovery scaling path and cannot revive defeated combatants.
8. Every resolved health effect emits `field_effect_applied` with raw amount, resolved amount,
   barrier absorption, and exact before/after Health.
9. A lethal field tick uses the normal defeat path, including interruption of an unlaunched cast and
   active movement.
10. Movement speed is evaluated at the start of every movement tick using the actor's current
    position.
11. Overlapping field movement modifiers add their deltas from 10000 basis points and are clamped to
    2500–20000 basis points.
12. Field creation and removal continue to trigger movement replanning; replanned steps use the
    currently active field modifiers.
13. Replay stores the effect radius and profile on each obstacle, renders the aura independently of
    the physical core, and presents periodic effects as dedicated beats.
14. Team post-battle damage analysis attributes field damage to the field creator's side.

## Canonical activation

`field.unstable_ground` now has:

- physical radius: 900 milli-tiles;
- effect radius: 2200 milli-tiles;
- target: all combatants;
- movement speed: 7000 basis points, or 70%;
- periodic damage: 0;
- periodic healing: 0.

The field remains destructible with 1200 durability and the bounded-team activation count remains
twelve.

## Event order

For a lethal final field tick:

1. `field_effect_applied`;
2. optional `cast_interrupted`;
3. optional `movement_interrupted` and replans;
4. `combatant_defeated`;
5. optional `terrain_removed` with `expired`.

## Compatibility

- Existing obstacles without active-field metadata use no periodic effect and 100% movement speed.
- Existing replay events remain readable.
- Module identity advances to `0.65.0-active-field-effects`.
- Database schema remains 49 because field data is stored in immutable JSON snapshots and events.

## Consequences

- Terrain can influence positioning without requiring every field to become a solid wall.
- Round-end field damage and healing are independently replayable and auditable.
- Movement through a field is represented directly by authoritative tick paths.
- Capability immunities, field resistance, material classes, repair, collision damage, and polygonal
  zones remain future work.
