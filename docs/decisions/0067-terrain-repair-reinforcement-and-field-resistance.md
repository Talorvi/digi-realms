# Decision 0067 — Terrain repair, reinforcement, and field resistance

## Status

Accepted.

## Context

Dynamic terrain can already be created, damaged, destroyed, refreshed, and used as an active field.
Without support interactions, however, allied terrain is purely disposable and beneficial statuses
cannot express adaptation to hostile battlefield zones.

## Decision

1. `repair_obstacle` restores current durability on allied dynamic terrain without exceeding its
   existing maximum durability.
2. `reinforce_obstacle` raises maximum durability, restores the same newly added capacity, and may
   advance the obstacle armour class through the bounded armour ladder.
3. Repair and reinforcement only affect dynamic, destructible terrain created by the acting side.
4. Stable selection uses spatial eligibility, distance to the authoritative aim position, then
   `obstacleId`.
5. Maximum durability remains bounded at 10,000 and armour remains capped at `fortified`.
6. Immutable `terrain_repaired` and `terrain_reinforced` events contain complete before/after values.
7. Team statuses may provide independent damage and movement resistance against active fields.
8. Field resistance stacks additively by status stack and is capped at 10,000 basis points.
9. Damage resistance is applied before Combat Balance V2 and barriers. Movement resistance only
   neutralizes penalties; it does not weaken beneficial field speed modifiers.
10. Existing schema-49 records remain unchanged because the new data exists only inside future event
    JSON and authoritative obstacle snapshots.

## Canonical activation

- Cooling Mist repairs one allied dynamic obstacle for 240 durability.
- Harmonic Lattice reinforces one allied dynamic obstacle by 260 maximum durability and one armour
  step.
- Harmonic Guard resists 40% of field damage and 50% of hostile field movement penalties.

## Consequences

- Terrain-oriented teams can preserve investments instead of repeatedly recreating them.
- Damage, repair, and reinforcement remain auditable as separate replay beats.
- Capability-based immunity and affinity can build on the same resistance basis-point model later.
- Static terrain and already destroyed terrain remain outside ordinary repair and reinforcement.

## Versioning

- Module identity advances to `0.68.0-terrain-support-field-resistance`.
- Persistent schema remains version 49.
