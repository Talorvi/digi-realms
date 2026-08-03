# Phase 41 — Tick movement and authoritative spatial queries

## Goal

Make battlefield positions determine target membership and replace endpoint-only movement with a
deterministic tick path and reservation model.

## Delivered scope

1. Team battles expose a ten-ticks-per-second timeline.
2. Every round records its starting tick.
3. Movement is divided into ordered speed-bounded path steps.
4. Each path step reserves an authoritative coordinate for its tick.
5. Living combatants and reservations enforce a 700 milli-tile separation.
6. Blocked movement checks deterministic nearby offsets and may wait instead of clipping.
7. Single, circle, cone, line, ring, and battlefield target queries are resolved in the domain.
8. Area aim selection maximizes legal target coverage with tactical preference as a tie-break.
9. Geometry is recalculated after movement before energy is spent or rolls are generated.
10. Actions without a remaining spatial target wait with `no_spatial_target`.
11. Cast start, impact, and recovery completion are represented as battle ticks.
12. Replay telegraphs use the authoritative aim position and action duration.

## Compatibility

- Techniques without canonical spatial metadata keep the legacy battlefield profile.
- Older replay events continue to infer presentation metadata when authoritative fields are absent.
- No new database table or column is required; event JSON remains the persistence envelope.
- Stored schema-49 battles are preserved byte-for-byte during module migration.

## Verification path

- geometry tests for line, cone, circle, and ring;
- tick path ordering and endpoint tests;
- occupied-path separation tests;
- 4v16 canonical AoE determinism tests;
- replay aim and scheduled-duration tests;
- full repository verification;
- module migration smoke from `0.53.0-spatial-technique-profiles` to
  `0.54.0-spatial-tick-geometry`.

## Follow-up implementation sequence

1. Overlapping cast windows and authoritative interruption events are delivered in Phase 42.
2. Introduce concurrent movement progression and shared occupancy reservations.
3. Add projectile travel and impact scheduling.
4. Add terrain blockers and authoritative line-of-sight queries.
5. Add knockback, pull, dash, and forced displacement.
6. Replace the temporary target-preference adapter with tactic utility scoring.
