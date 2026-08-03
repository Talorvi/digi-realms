# Phase 45 — Cross-window projectile simulation

## Goal

Allow ready combatants to open later movement windows while other casts and projectiles remain active,
then sample projectile collision from authoritative moving positions.

## Delivered scope

1. Combatants have a server-owned `readyAtTick`.
2. Recovery blocks only the affected combatant, not the whole battlefield.
3. Later rounds start no earlier than the next tick and the earliest living combatant readiness.
4. Recovering combatants stay out of movement planning.
5. Recovering waits have an explicit immutable reason.
6. Pending casts are no longer force-drained at every round boundary.
7. Projectile travel is scheduled one path step at a time.
8. Every projectile step reads authoritative movement reservations for the same tick.
9. A moving enemy may intercept after launch.
10. An intended target may leave the collision radius before the final step.
11. Actual impact may occur before the launch-time maximum estimate.
12. Recovery remains on its original bounded reservation.
13. Remaining pending lifecycle work is drained before final battle scoring.
14. Replay reconstructs launch-time and impact-time moving positions.
15. Projectile narration identifies interception during concurrent movement.

## Compatibility

- Existing cast and projectile event kinds remain unchanged.
- `combatant_waited.reason` adds `recovering` inside the existing JSON envelope.
- Old replays without overlapping movement continue to render as before.
- Stored schema-49 battles are not recalculated.
- Round labels remain for bounded status and energy progression.

## Follow-up implementation sequence

1. Defeat and movement-breaking status interruption are delivered in Phase 46.
2. Replan remaining movers after a mid-window occupancy change.
3. Add knockback, pull, dash, and other forced displacement.
4. Add terrain blockers and authoritative line of sight.
5. Add projectile splash, piercing, homing, and arcing variants.
6. Add projectile destruction, reflection, and deflection.
7. Replace target-preference compatibility with tactic utility scoring.

## Verification path

- moving interceptor enters a projectile line in a later movement window;
- recovering caster is excluded while other actors move;
- replay positions the interceptor at the exact impact tick;
- canonical 4v16 deterministic suite;
- full repository verification;
- schema-49 migration smoke from `0.57.0-authoritative-projectiles` to
  `0.58.0-moving-projectile-sampling`;
- two-pass Maincloud PvE/PvP team-combat smoke.
