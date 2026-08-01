# Phase 32 — Phased battle direction and camera rig

## Goal

Make immutable 1v1 replays read like directed combat scenes by separating action timing from the
stored result and moving the viewport between actor, travel path, target impact, and recovery.

## Delivered scope

1. A six-state presentation timeline: settled, anticipation, travel, impact, reaction, and recovery.
2. Playback-speed-aware phase scheduling that pauses with replay playback.
3. A readable impact frame for manual stepping and a settled fallback for reduced-motion users.
4. A dedicated `BattleCameraRig` with independent viewport movement and impact shake layers.
5. Pure camera-frame resolution for actor focus, tracking, target focus, area overview, critical
   close-up, finishers, and neutral recovery.
6. HUD state remains at the authoritative pre-action snapshot until impact; energy expenditure may
   appear during travel while HP, barriers, and statuses wait for impact.
7. Barrier breaks, floating values, hit reactions, and persistent statuses appear only in the
   impact/reaction window.
8. Legacy whole-stage camera and shake animations were removed to avoid duplicated motion.
9. Responsive camera bounds support desktop and mobile.
10. A stable development-only ready-Cinderlyn fixture drives replay cross-stack tests.

## Explicit non-goals

- Changing immutable events, battle outcomes, rewards, or reducer inputs.
- Persisting camera frames or action phases in SpaceTimeDB.
- Final species-specific animation strips, audio, haptics, field environments, or team formations.
- Exposing the ready-partner fixture in the production SpaceTimeDB module.

## Verification path

- camera-frame unit tests;
- phase-scheduler unit tests;
- web typecheck, tests, production build, and private-content bundle check;
- isolated Maincloud desktop and mobile smoke through rich combat, action impact, camera focus,
  playback controls, persistence, and reconnect;
- full repository verification.
