# G52 — Dynamic movement replanning

## Gate statement

When battlefield occupancy changes during a shared movement window, every affected active mover uses a
deterministically rebuilt, collision-safe future path and the immutable event stream records the
correction without rewriting the original plan.

## Acceptance criteria

- interruption clears source reservations through the full shared window;
- defeated sources become non-blocking immediately;
- living status-stopped sources remain blocking at their exact stop point;
- only movements active after the change tick are considered;
- executed path prefixes are unchanged;
- future reservations are rebuilt tick by tick;
- original reservation priority and stable combatant ID determine ordering;
- separation and no-swap guarantees remain active;
- an actor never receives additional movement ticks beyond its original deadline;
- final occupancy remains reserved through the window end;
- unchanged routes emit no replan event;
- changed routes emit `movement_replanned` with corrected path, endpoint, duration, and distance;
- correction round matches the movement window round;
- defeat and status sources both trigger tested replans;
- reversed roster input produces identical output;
- replay applies replan then interruption corrections in event order;
- replay does not create duplicate movement beats;
- schema remains 49 and private content remains server-only.

## Explicit non-goals

- forced displacement;
- extending movement beyond the original deadline;
- terrain or line-of-sight navigation;
- client-authored path selection;
- manual combatant steering.

## Verification

- deterministic domain tests for defeat and status occupancy changes;
- replay correction test with concurrent movers;
- full workspace verification and private-bundle check;
- local migration from `0.59.0-movement-interruptions`;
- two-pass Maincloud persisted PvE and consent-gated PvP smoke.
