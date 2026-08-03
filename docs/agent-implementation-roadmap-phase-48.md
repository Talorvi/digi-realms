# Phase 48 — Authoritative forced movement

## Goal

Add collision-safe push, pull, and dash effects that modify the authoritative battlefield at impact
time and integrate with cast interruption, movement interruption, replanning, persistence, and replay.

## Delivered scope

1. Shared effects support `force_movement`.
2. Supported modes are push, pull, and dash.
3. Displacement distance is authored in milli-tiles.
4. Push and pull cannot target self.
5. Dash must target self.
6. Dash occurs only after the associated attack hits.
7. Resolution samples authoritative positions at the impact tick.
8. Displacement advances in bounded 250 milli-tile steps.
9. Battlefield edges and combatant separation can shorten the requested distance.
10. `forced_movement_applied` records requested and actual movement.
11. Active ordinary movement is interrupted before displacement.
12. Pre-launch casts are interrupted by displacement.
13. The displaced endpoint is reserved through the movement-window deadline.
14. Remaining movers replan with source reason `forced_displacement`.
15. Event ordering is movement interruption, forced movement, then replans.
16. Tail Sweep gains 700 milli-tiles of push.
17. Riptide Arc gains 600 milli-tiles of pull.
18. Furnace Pounce gains a 1200 milli-tile self dash.
19. Public contracts and the SpaceTimeDB client accept the event.
20. Replay displays a separate displacement beat.

## Compatibility

- Existing effects are unchanged.
- Existing battles without forced movement render unchanged.
- No reducer or table schema changes are required.
- Schema remains 49.

## Follow-up implementation sequence

1. Add terrain blockers and authoritative line of sight. Delivered in Phase 49.
2. Add teleportation with explicit destination validation.
3. Add mass, resistance, and displacement immunity.
4. Add collision damage and wall impacts.
5. Add splash, piercing, homing, and arcing projectiles.
6. Replace target-preference compatibility with tactic utility scoring.

## Verification path

- isolated push, pull, and dash direction tests;
- bounded collision and edge tests;
- projectile knockback interrupts a later movement window;
- knockback triggers deterministic follower replan;
- canonical content parser assertions;
- displacement replay beat test;
- full repository verification;
- schema-49 migration smoke from `0.60.0-dynamic-movement-replanning` to
  `0.61.0-authoritative-forced-movement`;
- two-pass Maincloud PvE/PvP smoke.
