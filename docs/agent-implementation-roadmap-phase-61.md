# Phase 61 — deterministic replay test laboratory

## Goal

Provide a dedicated QA surface for the production team-replay director without requiring a specific
player account, historical database rows, or a manually assembled battle roster.

## Delivered scope

1. Added the guarded `/__diagnostics/replays` route and linked it from the SpaceTimeDB diagnostic
   surface.
2. Added six immutable replay fixtures using the same public projection records consumed by live
   SpaceTimeDB replays.
3. Covered 1v1, 2v2, 3v3, 4v4, 1v6, and the maximum supported 4v16 roster.
4. Covered compact, standard, large, and horde battlefield profiles.
5. Exercised movement, concurrent movement, projectiles, interception, support effects, statuses,
   dynamic terrain, field effects, terrain reinforcement, structural damage, forced movement,
   collision damage, waits, defeats, and decision outcomes.
6. Reused `buildTeamBattleReplayTimeline`, `TeamBattleStage`, sprite loading, replay preferences,
   audio direction, and the production playback controller.
7. Added Alpha/Beta perspective switching, speed controls, direct beat navigation, raw-event
   inspection, and expected-beat coverage indicators.
8. Added deterministic fixture integrity tests and desktop/mobile Playwright coverage.

## Access policy

The route remains behind the existing diagnostics environment guard and is not part of production
navigation. The fixture data contains no private player state and performs no authoritative writes.

## Verification path

- web typecheck;
- fixture timeline tests from both perspectives;
- desktop and mobile Playwright replay-lab tests;
- full repository verification;
- SpaceTimeDB staging publish and smoke verification.
