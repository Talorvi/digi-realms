# G24 — V-Pet form care

## Goal

Introduce universal per-form Condition and Effort feedback that survives offline play and resets on
evolution.

## Acceptance criteria

- Every form starts with four Condition Hearts and zero Effort Hearts.
- One ignored mistake-capable care call removes exactly one Condition Heart.
- Condition Hearts never recover before the next form.
- Every four completed trainings grant one Effort Heart, capped at four.
- Both the modern training minigame and legacy training reducer update the same authoritative counter.
- Evolution resets Condition, mistakes, completed trainings, and Effort.
- Hunger and strength calls use ten-minute production deadlines and continue offline.
- Resting a partner pauses outstanding care-call deadlines.
- Schema 39 partners are backfilled from current-form training evidence without retroactive mistakes.
- Habitat displays Condition and Effort without exposing future evolution routes.

## Verification

- domain unit tests for counter boundaries and care-call priority;
- content-schema tests for universal stat-depletion calls;
- focused SpaceTimeDB scheduler smoke;
- schema 39 to 40 migration smoke;
- generated-binding and web type checks;
- desktop and mobile cross-stack coverage through the shared player lifecycle.
