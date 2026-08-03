# Phase 47 — Dynamic movement replanning

## Goal

Rebuild the unexecuted portion of active movement paths after a combatant changes battlefield occupancy
mid-window, while preserving deterministic ordering and immutable history.

## Delivered scope

1. Active movement records retain the shared window completion tick.
2. Interruptions clear source reservations through the whole movement window.
3. Defeated sources remain non-blocking.
4. Status-stopped living sources reserve their stop position through the window end.
5. Other active movers in the same window become replan candidates.
6. Executed path prefixes remain immutable.
7. Candidate future reservations are removed before recalculation.
8. Replanning runs tick by tick in original reservation-priority order.
9. Stable combatant ID resolves equal priorities.
10. The existing separation and no-swap constraints remain active.
11. Replanning never extends the original individual deadline or shared window.
12. Early completion reserves the final position through the remaining window.
13. Unreachable actors stop at the best legal point available by their deadline.
14. Identical recalculations emit no correction event.
15. Changed routes emit `movement_replanned` with the complete corrected path.
16. Correction events use the movement window's round rather than the source cast round.
17. Defeat-triggered and status-triggered replans are both covered.
18. Reversed input roster order produces byte-identical events and snapshots.
19. Public contracts and the SpaceTimeDB client accept the new event kind.
20. Replay folds replans and later interruptions into one movement beat.

## Event model

`combatant_moved` is the initial approved plan. `movement_replanned` is an immutable replacement for
the unexecuted future portion. `movement_interrupted` may later truncate either the initial or corrected
route.

The relevant ordering after a lethal occupancy change is:

1. impact and damage;
2. `movement_interrupted` for the defeated mover;
3. zero or more `movement_replanned` corrections in stable reservation order;
4. `combatant_defeated`.

## Compatibility

- No table or reducer schema changes are required.
- Old battles without replans render unchanged.
- Replays can process more than one correction for the same movement plan.
- Movement windows, rounds, and cast/projectile event kinds remain compatible.
- Schema remains 49.

## Follow-up implementation sequence

1. Push, pull, dash, interruption, and occupancy replanning are delivered in Phase 48.
2. Add teleportation with explicit destination validation.
3. Add mass, resistance, and displacement immunity.
4. Add terrain blockers and authoritative line of sight.
5. Add projectile splash, piercing, homing, and arcing variants.
6. Add projectile destruction, reflection, and deflection.
7. Replace target-preference compatibility with tactic utility scoring.

## Verification path

- defeat releases future reservations and shortens a follower route;
- Staggered leaves a living obstacle and triggers a different replan;
- the original path prefix remains byte-identical;
- corrected distance and completion are authoritative;
- reverse roster order is deterministic;
- replay folds the corrected route into one movement beat;
- full repository verification;
- schema-49 migration smoke from `0.59.0-movement-interruptions` to
  `0.60.0-dynamic-movement-replanning`;
- two-pass Maincloud PvE/PvP smoke.
