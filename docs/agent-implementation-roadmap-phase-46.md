# Phase 46 — Movement interruption and path truncation

## Goal

Stop an active movement path when the combatant is defeated or receives an explicit movement-breaking
status, then make reservations, final state, and replay use the same authoritative stop point.

## Delivered scope

1. Status definitions support `interruptsMovement`.
2. Canonical Staggered interrupts both casting and movement.
3. Active movement plans are indexed by combatant while their window is unresolved.
4. Defeat checks active movement at the exact impact tick.
5. Movement-breaking statuses check active movement at the exact status-application tick.
6. `movement_interrupted` records reason, source, status, stop position, and the original destination.
7. The correction includes a path truncated through the interruption tick.
8. Actual travelled distance is recalculated from the truncated path.
9. Future reservations for the stopped combatant are removed.
10. The stop position remains authoritative in the final combatant snapshot.
11. Defeated combatants remain non-blocking after the interruption.
12. Other preplanned movement paths remain unchanged and collision-safe.
13. Public event contracts and SpaceTimeDB client allowlists accept the new event.
14. Battle View describes the interruption reason and tick.
15. Replay folds the correction into the original movement beat.
16. Replay duration, destination, path, and narration reflect the actual movement.
17. Older battles without interruption events render unchanged.

## Event ordering

For a lethal projectile hitting during movement, the relevant order is:

1. projectile collision and impact;
2. `technique_used` and damage;
3. `movement_interrupted`;
4. `combatant_defeated`.

For a movement-breaking status, `status_changed` is followed by `movement_interrupted` at the same tick.

## Compatibility

- `combatant_moved` remains a plan rather than being rewritten.
- The new correction event lives in the existing event JSON table.
- Old replay streams have no correction and continue to use the planned endpoint.
- Schema remains 49.

## Follow-up implementation sequence

1. Dynamic replanning after a mid-window occupancy change is delivered in Phase 47.
2. Add knockback, pull, dash, and forced displacement events.
3. Replan nearby movers after forced displacement.
4. Add terrain blockers and authoritative line of sight.
5. Add projectile splash, piercing, homing, and arcing variants.
6. Add projectile destruction, reflection, and deflection.
7. Replace target-preference compatibility with tactic utility scoring.

## Verification path

- lethal moving-interceptor test;
- non-lethal Staggered movement interruption test;
- final snapshot equals interruption position;
- actual distance is less than planned distance;
- replay movement beat truncation test;
- full repository verification;
- schema-49 migration smoke from `0.58.0-moving-projectile-sampling` to
  `0.59.0-movement-interruptions`;
- two-pass Maincloud PvE/PvP team-combat smoke.
