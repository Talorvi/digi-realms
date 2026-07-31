# Phase 29 — Global techniques and Combat Balance V2

## Goal

Replace stage-gated technique compatibility and draw-prone combat math with one global capability
library and a measurable battle model in which training can overcome one evolution stage.

## Delivered scope

1. Capability-only shared-technique compatibility in typed content, validation, and runtime
   generation.
2. Human-readable 80/85/90/95/100 accuracy bands for the global catalog and active combat slice.
3. Optional versioned Combat Balance V2 rules shared by practice, rich, and team resolvers.
4. Diminishing Defence, minimum chip damage, HP compression, temporary barrier caps, barrier decay,
   and late Battle Pressure.
5. Eighteen-round animated-combat budget with deterministic decision resolution instead of routine
   draws.
6. Training-derived Vitality, Power, Guard, Agility, and Focus based on existing authoritative
   session history.
7. Focus integration for hit chance, secondary status chance, and status resistance.
8. Revised species profiles and strategy order so defensive AI still makes offensive progress.
9. Deterministic 10,000-battle stage/training matrix and complete current-species draw sweep.
10. Versioned documentation for global technique authoring and the reusable archetype framework.

## Explicit non-goals

- Removing historical species-signature keys from saved loadouts or replays.
- Replacing every species-signature move in one destructive migration.
- Granting every global technique automatically; account learning and partner compatibility still
  apply.
- Final PvP matchmaking ratings, ranked seasons, or public numerical Battle Rating display.
- Final animation timing, camera direction, or VFX duration.

## Verification path

- domain combat and training tests;
- typed content and compatibility tests;
- content validator and generated runtime drift checks;
- module typecheck and SpaceTimeDB build;
- `pnpm combat:balance` stage/training and complete-species matrices;
- full workspace verification.
