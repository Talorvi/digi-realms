# ADR 0060 — Authoritative forced movement

## Status

Accepted — 2026-08-02.

## Context

ADR 0058 made movement interruptible and ADR 0059 allowed remaining movers to replan after occupancy
changed. Techniques could still only affect health, barriers, statuses, and ordinary planned movement.
Knockback, pull, and lunging attacks therefore had no server-owned spatial consequence.

Forced movement must not be represented as client animation only. It changes projectile interception,
future target geometry, collision reservations, and the paths of every other combatant in the same
movement window.

## Decision

### Technique effect

Shared technique effects support `force_movement` with:

- `mode`: `push`, `pull`, or `dash`;
- `distanceMilliTiles`;
- the normal target pattern.

Push and pull operate on hit targets. Dash must target `self` and is executed only after the associated
enemy action hits at least one target.

### Authoritative displacement

Displacement is resolved at the technique impact tick. The domain samples the combatant and source
positions at that tick, then advances along the requested direction in bounded 250 milli-tile steps.
Movement stops before the first illegal endpoint, battlefield edge, or combatant collision.

The immutable `forced_movement_applied` event records the requested and actual distance, origin,
destination, collision result, action, mode, tick, and active movement window.

### Interruption and replanning

Forced displacement interrupts an active ordinary movement path and any pre-launch cast owned by the
displaced combatant. The old path emits `movement_interrupted` with reason `forced_displacement`.

The destination is reserved through the end of the active movement window. Other movers in that
window are then recalculated through the existing deterministic `movement_replanned` pipeline with
source reason `forced_displacement`.

### Canonical activation

- Tail Sweep pushes hit enemies by 700 milli-tiles.
- Riptide Arc pulls hit enemies by 600 milli-tiles.
- Furnace Pounce dashes its user by up to 1200 milli-tiles toward the target.

Furnace Pounce remains a pilot technique. Tail Sweep and Riptide Arc are already part of the live
bounded-team activation slice.

### Replay

Replay renders displacement as a dedicated beat using the authoritative origin and destination. It
does not rewrite the preceding attack beat, ordinary movement plan, or projectile lifecycle.

## Deferred work

- teleportation;
- chained displacement reactions;
- collision damage;
- terrain collision and destructible obstacles;
- falling, pits, walls, and height;
- displacement resistance, immunity, or mass classes;
- curved and multi-tick forced movement.

## Consequences

- Spatial control techniques now change future server-owned geometry.
- Forced movement can interrupt movement and casting.
- Existing occupancy replanning is reused rather than duplicated.
- Old battles remain readable because the new effect and event live in JSON payloads.
- Module identity advances to `0.61.0-authoritative-forced-movement`; schema remains 49.
