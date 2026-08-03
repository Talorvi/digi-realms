# ADR 0059 — Dynamic movement replanning after occupancy changes

## Status

Accepted — 2026-08-02.

## Context

ADR 0058 introduced authoritative movement interruption. A defeated combatant releases its future
reservations, while a combatant stopped by Staggered remains at the interruption position. Other
combatants in the same movement window still retained paths calculated against the old occupancy.

Those paths remained collision-safe, but they could contain unnecessary detours after a defeat or
could approach a position that had become occupied by a stopped combatant. The immutable event stream
also had no way to distinguish the original route from a later server correction.

## Decision

### Replanning trigger

After `movement_interrupted`, the domain examines every other living and still-active movement in the
same `movementWindowId`. A candidate is replanned only when the interruption occurred before its
current planned completion tick.

The source may have changed occupancy because of:

- defeat, which removes it from collision blocking;
- a movement-breaking status, which keeps it blocking at the exact stop position.

### Stable local scheduler

Future reservations for candidate movers are removed and rebuilt from the interruption tick. The
already executed path prefix is immutable. Future steps are resolved tick by tick using:

1. reservation priority inherited from the original window;
2. stable combatant ID as the tie-breaker;
3. the existing 700 milli-tile body separation;
4. the existing no-swap rule and deterministic nearest-position search.

Replanning never extends the movement window or an actor's original movement deadline. A combatant
that cannot reach its preferred destination by that deadline remains at the best legal reachable
position. Once it finishes, that final position stays reserved through the end of the shared window.

### Window-wide reservation correction

Movement reservations exist until the end of the entire window, not merely until an individual path's
completion. Interruption therefore removes the source's reservations through the shared window end.

- A defeated source remains unreserved and non-blocking.
- A living status-stopped source reserves its interruption position through the window end.
- Replanned actors rebuild their movement and final-position reservations through the same boundary.

### Immutable correction event

The original `combatant_moved` event remains the approved initial plan. A changed route emits
`movement_replanned`, containing:

- the movement window and replan tick;
- source combatant and occupancy-change reason;
- previous destination and completion tick;
- corrected destination and completion tick;
- corrected full path, duration, and distance.

No event is emitted when the recalculated path is identical.

Movement corrections belong to the movement window's round, even when the triggering projectile or
cast originated in an earlier round.

### Replay

Replay preprocesses all `movement_replanned` and `movement_interrupted` events for a movement plan in
immutable sequence order. Replanning replaces the future route, and a later interruption may truncate
that corrected route again. Corrections do not create duplicate movement beats.

## Deferred work

This version does not yet provide:

- knockback, pull, dash, teleport, or other forced displacement;
- replanning caused by terrain destruction or newly created terrain;
- path continuation beyond the original movement deadline;
- full A* or navigation meshes;
- line-of-sight or wall blockers;
- continuous initiative without round labels.

## Consequences

- Vacated space can shorten another unit's route during the same movement window.
- A non-defeated stopped unit becomes a stable obstacle for all remaining ticks.
- Multiple movers replan deterministically and retain collision guarantees.
- Original plan history remains auditable rather than being overwritten.
- Existing schema-49 tables remain unchanged because corrections use event JSON.
- Module identity advances to `0.60.0-dynamic-movement-replanning`.
