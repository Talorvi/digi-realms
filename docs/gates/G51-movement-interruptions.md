# G51 — Movement interruption and path truncation

## Gate statement

A combatant defeated or explicitly immobilized during an active movement path stops at the exact
authoritative tick, and every later system uses the truncated path and stop position.

## Acceptance criteria

- status content exposes a validated `interruptsMovement` flag;
- Staggered is the first canonical movement-breaking status;
- defeat and status application can interrupt an active movement;
- interruption at or after planned completion creates no correction;
- future reservations for the stopped combatant are removed;
- actual distance is recalculated from the truncated path;
- final snapshots use the stop position;
- projectile sampling after the interruption uses the stop position;
- the immutable stream preserves both the original plan and the correction;
- the web client accepts and displays `movement_interrupted`;
- replay truncates the movement beat without creating a duplicate move;
- old replay payloads remain readable;
- schema remains 49 and server-private content stays outside the browser bundle.

## Explicit non-goals

- replanning other combatants;
- forced displacement and resuming movement;
- terrain, walls, and line of sight;
- species-specific collision radius;
- manual movement control.

## Verification

- domain defeat and status interruption suites;
- canonical content checks for Staggered metadata;
- replay correction suite;
- full workspace verification and private-bundle check;
- local module migration from `0.58.0-moving-projectile-sampling`;
- two-pass Maincloud team-combat smoke.
