# Phase 42 — Overlapping casts and authoritative interruptions

## Goal

Turn cast and recovery ticks into a real combat timeline where shorter techniques can resolve during
longer preparation windows and interrupt them through authoritative effects.

## Delivered scope

1. Every scheduled cast receives a stable action ID.
2. `cast_started` commits energy and cooldown before impact.
3. Pending casts coexist while later actors begin their actions.
4. Impacts and recoveries are drained by tick, phase, and stable action ID.
5. `technique_used` is emitted only when an uninterrupted impact resolves.
6. `recovery_completed` is emitted for successful and interrupted casts.
7. Status definitions support `interruptsCasting`.
8. `status.staggered` interrupts an active cast and retains its existing speed penalty.
9. Defeat before impact interrupts the defeated actor's cast.
10. Losing every legal spatial target before impact interrupts the cast.
11. Interrupted actions retain their energy cost and cooldown.
12. Replay displays preparation, interruption, impact, and recovery as separate beats.

## Deterministic ordering

Pending lifecycle events are ordered by:

1. tick;
2. impact before recovery;
3. action ID.

An interrupting effect resolving at the same tick as another pending impact may cancel that impact
when its action ID is resolved first.

## Compatibility

- Existing `technique_used` events remain the authoritative impact record.
- Older replay streams without cast lifecycle events still render through the legacy action path.
- No table or column changes are required.
- Schema remains 49.
- Stored battles are not recalculated.

## Follow-up implementation sequence

1. Concurrent movement windows are delivered in Phase 43.
2. Add projectile launch, travel, collision, and impact events.
3. Add terrain blockers and line-of-sight queries.
4. Add concentration, interruption resistance, and uninterruptible technique metadata.
5. Add forced movement: knockback, pull, dash, and displacement.
6. Replace target-preference compatibility with tactic utility scoring.

## Verification path

- long-cast versus short interrupting-cast domain test;
- energy and interrupted recovery assertions;
- cast/interruption/recovery replay tests;
- shared status content validation;
- full repository verification;
- schema-49 migration smoke from `0.54.0-spatial-tick-geometry` to
  `0.55.0-cast-interruptions`;
- Maincloud team-combat smoke.
