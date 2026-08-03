# Phase 43 — Concurrent movement windows

## Goal

Replace serial actor-by-actor walking with one deterministic, collision-safe movement window shared by
the whole battlefield.

## Delivered scope

1. All movement-capable actors start from the same round tick.
2. Movement advances jointly one tick at a time.
3. Initiative defines reservation priority only.
4. Higher-priority actors cannot enter the current space of unresolved lower-priority actors.
5. Same-tick positions retain a 700 milli-tile living-unit separation.
6. Direct swaps are rejected.
7. Blocked actors use deterministic sidesteps, retreat, or a validated wait.
8. Movement is bounded to 64 ticks per round.
9. Each movement event carries a shared movement-window ID and reservation priority.
10. Casts begin after the shared window closes.
11. Technique usefulness and legal geometry are re-evaluated from final positions.
12. Concurrent movement events are grouped into one 2.5D replay beat.

## Deterministic priority

For each tick, movement candidates are evaluated by:

1. effective speed plus planned technique priority;
2. stable combatant ID as the tie-break;
3. deterministic candidate and escape-direction order.

## Compatibility

- Existing movement event fields remain available.
- Older events without `movementWindowId` still produce a single-actor movement beat.
- The event JSON persistence envelope absorbs the additional fields without a schema migration.
- Stored schema-49 battles are not recalculated.

## Follow-up implementation sequence

1. Projectile launch, travel, collision, interception, and impact are delivered in Phase 44.
2. Allow projectiles and casts to resolve while a later movement window is active.
3. Add moving-target projectile collision sampling.
4. Add terrain blockers and authoritative line-of-sight.
5. Add movement interruption and forced displacement.
6. Add concentration, interruption resistance, and uninterruptible technique metadata.
7. Replace target-preference compatibility with tactic utility scoring.

## Verification path

- opposing-movement shared-tick separation test;
- direct reservation-priority assertions;
- grouped concurrent replay beat test;
- full 4v16 deterministic content suite;
- full repository verification;
- schema-49 migration smoke from `0.55.0-cast-interruptions` to
  `0.56.0-concurrent-movement-windows`;
- Maincloud team-combat smoke.
