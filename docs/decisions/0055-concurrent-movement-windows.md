# ADR 0055 — Concurrent movement windows

## Status

Accepted — 2026-08-02.

## Context

ADR 0053 introduced tick paths and occupancy reservations, but units still completed movement one
after another. ADR 0054 allowed cast windows to overlap after movement, which made the serial walking
phase increasingly visible and strategically misleading.

Independent precomputed paths were not sufficient. A faster actor could reserve a route that later
left a slower actor without enough speed to maintain the required separation. Resolving that only in
the slower path produced impossible waits and occasional overlap.

## Decision

### Shared movement window

Every round begins with one authoritative movement window. All eligible combatants start that window
at the same battle tick.

The round action order remains the reservation priority, not a command to complete the whole path
before the next actor moves.

### Tick-by-tick resolution

Movement is resolved jointly for every tick:

1. current positions are frozen for the tick;
2. actors propose a speed-bounded step toward their preferred technique position;
3. proposals are accepted in stable initiative order;
4. accepted positions are reserved for that tick;
5. lower-priority actors evaluate both accepted positions and unresolved current positions;
6. blocked actors choose a deterministic sidestep, retreat, or safe wait;
7. direct position swaps are rejected;
8. the next tick starts from the jointly accepted state.

The scheduler preserves a minimum living-combatant separation of 700 milli-tiles.

### Movement and casting phases

The movement window ends when every moving actor reaches a legal cast position, no actor can advance,
or the bounded 64-tick safety limit is reached.

All surviving actors then re-evaluate their legal technique from the final battlefield state. This
allows a support actor to switch to an attack when an earlier zero-cast support action made the
original plan unnecessary.

Casts begin at the common movement-window completion tick. Existing overlapping cast, interruption,
impact, and recovery ordering remains unchanged.

### Event and replay contract

Each `combatant_moved` event records:

- a shared `movementWindowId`;
- reservation priority;
- common start tick;
- individual completion tick;
- the full accepted path.

The 2.5D replay groups events with the same movement-window ID into one beat and animates all affected
sprites as moving combatants.

## Consequences

- Units visibly reposition together instead of taking turns walking.
- Path safety is evaluated against the actual same-tick state.
- Higher initiative wins contested space, but cannot step through the current position of an actor
  that has not yet resolved its tick.
- A technique selected for movement may be replaced after movement by another legal technique.
- New movement geometry can change which subset of a capped area technique is actually inside its
  shape; a target cap remains a maximum, not a guaranteed target count.
- Module identity advances to `0.56.0-concurrent-movement-windows`; schema remains 49.

## Deferred work

This decision does not yet add:

- casts or impacts during the movement window;
- interruption in the middle of a movement path;
- projectile launch and travel;
- terrain or line-of-sight blockers;
- forced displacement;
- a full navmesh or A* planner.
