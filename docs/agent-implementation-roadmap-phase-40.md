# Phase 40 — Canonical spatial profiles and first authoritative movement

## Goal

Replace replay-only technique geometry with canonical content data, enforce bounded target counts,
and emit the first server-owned battlefield movement events.

## Delivered scope

1. The shared technique catalog defines eighteen reusable spatial profiles.
2. All forty shared techniques have exactly one validated spatial assignment.
3. Profiles include targeting origin, shape, milli-tile range and size, target cap, movement posture,
   cast ticks, recovery ticks, line-of-sight intent, and friendly-fire intent.
4. The team compiler freezes the assigned spatial profile into every activated technique.
5. The team resolver enforces `maximumTargets` before rolls and effects.
6. Canonical area techniques are bounded in asymmetric 4v16 combat.
7. The domain derives stable starting coordinates from the authoritative deployment snapshot.
8. Engage and kite techniques may move their actor toward legal profile range.
9. Deterministic endpoint occupancy fallback avoids exact living-unit overlap.
10. `combatant_moved` is emitted before `technique_used` with from/to coordinates, distance, and
    movement duration.
11. Final combatant results retain authoritative coordinates.
12. The 2.5D replay reads canonical profile and movement event data, with legacy fallback retained for
    older battles.

## Balance changes

- Tail Sweep: maximum three targets.
- Cinder Fan: maximum four targets.
- Riptide Arc: maximum four targets.
- Crosswind Barrage: maximum five targets.
- Faultline Wave: maximum five targets.
- Pollen Cloud, Toxic Mist, and Resonant Wave: maximum five targets.
- Party support remains capped at four targets.
- Exceptional global profiles are capped separately at eight targets.

## Authority and compatibility

- The browser does not choose coordinates or spatial targets.
- Stable target preference still chooses candidates inside the new cap.
- New event payloads are stored in the existing event JSON table, so schema 49 does not change.
- Older techniques constructed directly in domain tests retain an unbounded compatibility profile.
- Older replay events without spatial metadata continue to use the G43 fallback catalog.

## Follow-up implementation sequence

1. Tick movement, reservations, range checks, and geometric target collection are delivered in Phase 41.
2. Introduce overlapping initiative windows and concurrent reservations.
3. Add cast-start, impact, recovery, and interruption event kinds.
4. Introduce projectiles and line-of-sight blockers where techniques require them.
5. Add forced movement and displacement effects.
6. Replace target-preference compatibility with tactic-owned utility scoring.

## Verification path

- content parser and assignment completeness tests;
- canonical target-cap tests in 4v16;
- authoritative deployment and movement ordering tests;
- replay metadata and explicit movement-beat tests;
- full repository verification;
- schema-49 module migration smoke.
