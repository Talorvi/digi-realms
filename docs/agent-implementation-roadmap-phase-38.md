# Phase 38 — Spatial auto-battler presentation

## Goal

Replace card-based team replay staging with a compact 2.5D battlefield and establish the migration
path toward authoritative movement, formation, range, and area-of-effect resolution.

## Delivered scope

1. Team replay combatants receive deterministic presentation positions derived from roster ordinal
   and the immutable technique event stream.
2. A twelve-by-nine battlefield presents all simultaneous combatants, including asymmetric 4v16 PvE.
3. The ordinary four-partner fallback deployment uses two ranks inside a four-lane zone.
4. Acting combatants persistently reposition toward legal presentation range instead of lunging from
   isolated cards.
5. Shared techniques receive replay spatial profiles covering single, circle, cone, line, ring, and
   battlefield telegraphs, including visible range and maximum-target summaries.
6. Team sprites use a compact runtime mode with simplified health and resource affordances.
7. Manual per-partner target preference controls are replaced by a predefined team tactic selector.
8. The tactic selector derives compatibility preferences for the current round-based team resolver.
9. New deterministic tests cover deployment, asymmetric ranks, movement, AoE bounds, tactic mapping,
   and director position persistence.

## Authority and compatibility

- Persisted battle results and event payloads are unchanged.
- Presentation positions are reconstructed locally and are explicitly non-authoritative.
- Damage, target legality, action order, energy, statuses, and rewards still come from the server.
- No existing stored replay migration is required.
- The current target-preference reducer contract remains temporarily compatible with compiled tactics.

## Follow-up implementation sequence

1. Add canonical spatial technique metadata to content and generated runtime contracts.
2. **Delivered in Phase 39:** persist player deployment slots and a stable predefined tactic key in
   battle snapshots.
3. Introduce deterministic tick-based movement and occupancy in the domain.
4. Add range legality, AoE tile queries, cast time, recovery, and interruption.
5. Replace compatibility target preferences with server-owned utility scoring per tactic.
6. Emit immutable movement, cast-started, cast-interrupted, and impact events.
7. Drive the 2.5D replay only from those authoritative spatial events.

## Explicit non-goals

- Client-authored battle outcomes.
- Free real-time player commands during an automatic battle.
- Full 3D rendering, skeletal animation, or physics simulation.
- Hiding excess enemies as reserves or spawning them in waves.
- Claiming that current replay choreography enforces range or collision in the resolver.

## Verification path

- spatial presentation and tactic unit tests;
- team director tests;
- web typecheck and complete web unit suite;
- production web build;
- manual desktop, mobile, reduced-motion, 4v4, and 4v16 replay checks.
