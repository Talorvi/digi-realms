# ADR 0058 — Authoritative movement interruption

## Status

Accepted — 2026-08-02.

## Context

ADR 0057 allowed projectiles and other scheduled impacts to resolve while a later movement window was
still active. Combatant positions were sampled correctly at the impact tick, but the original
`combatant_moved` event still described the complete planned path even when the combatant was defeated
or immobilized halfway through it. The final combatant snapshot could also be overwritten by the
original movement endpoint after the impact had already stopped the unit.

The immutable stream therefore needed a way to preserve both facts:

- the server-approved movement plan that existed when the window opened;
- the shorter path actually completed after a mid-window interruption.

## Decision

### Plan plus correction event

`combatant_moved` remains the immutable movement plan and keeps its original path, destination, timing,
and reservation priority. A later `movement_interrupted` event is the authoritative correction when the
plan does not finish.

The correction records:

- combatant and movement-window identity;
- technique associated with the movement plan;
- interruption tick and reason;
- source combatant and status when available;
- actual stop position;
- originally planned destination and completion tick;
- actual travelled distance;
- path truncated through the interruption tick.

### Supported interruption reasons

This phase supports:

- `defeated` — health reached zero during the path;
- `status` — an applied status explicitly declares `interruptsMovement: true`.

`status.staggered` is the first canonical status to interrupt both casting and movement.

### Reservation truncation

When movement is interrupted, future reservations belonging to that combatant are removed from all
ticks after the interruption through the original completion tick. The combatant remains at the
reserved position from the interruption tick. Defeated combatants do not block later movement or
projectile collision checks.

Other movement paths are not replanned in this phase. They remain collision-safe because they were
planned against a stricter occupancy set; they may merely retain an unnecessary detour.

### Final state

After scheduled impacts for a movement window are drained, combatant positions are reconstructed from
the reservation table rather than reset to the original destination. This makes the final snapshot,
later targeting, projectile sampling, and replay agree on the stop point.

### Replay

Replay preprocesses movement plans with their matching interruption corrections. The resulting movement
beat uses the truncated path, actual distance, actual duration, and stop position. The standalone
correction event remains available in the raw event log but does not create a duplicate movement beat.

## Deferred work

This phase does not yet provide:

- replanning other movers after occupancy changes;
- knockback, pull, dash, teleport, or displacement paths;
- root duration measured in ticks;
- resuming an interrupted path;
- terrain or line-of-sight blockers;
- collision bodies with species-specific sizes.

## Consequences

- Mid-window defeat no longer allows a combatant to finish its planned path.
- Canonical Staggered can stop movement without defeating the target.
- Stored movement plans remain auditable rather than being mutated after emission.
- Replay and final snapshots use the actual truncated route.
- Schema remains 49 because the new event uses the existing immutable JSON envelope.
- Module identity advances to `0.59.0-movement-interruptions`.
