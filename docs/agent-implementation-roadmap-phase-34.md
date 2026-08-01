# Phase 34 — Runtime battle sprite pipeline

## Goal

Replace the replay's eager, fixed-row sprite handling with a lazy runtime contract that can accept
final species atlases without changing Battle Director, camera, or combat authority.

## Delivered scope

1. Battle sprite profiles now define frame dimensions, scale, ground offset, shadow scale, and
   source kind.
2. Every replay pose has explicit row, frame count, duration, and loop behaviour.
3. Profiles expose normalized ground, hit, and projectile-origin anchors for future choreography.
4. Atlas imports are dynamic; the replay no longer statically imports all six temporary sheets.
5. Loaded profiles are cached by stable sprite key and shared between repeated replay mounts.
6. `BattleSprite` owns asynchronous loading so route-level replay state remains synchronous.
7. A biological silhouette is rendered while an atlas is loading or when its asset cannot load.
8. Unknown opponents retain deterministic profile selection instead of changing between reloads.
9. Cinderlyn and Mirebit mappings are protected by unit tests, while all existing Pulseglass forms
   continue to use the same temporary profile mapping.
10. Desktop and mobile Maincloud smoke verify profile key, loaded source, pose, hit anchor, and
    projectile anchor through Quick Claw and Wildfire Front replays.
11. Replay fixtures no longer depend on local wall-clock sleep or either automatic early evolution
    scheduler.

## Runtime contract

The current profile contract is intentionally independent of the temporary fungal art:

```text
frameWidth / frameHeight
scale / groundOffset / shadowScale
pose -> row / frameCount / durationMs / loop
ground anchor
hit anchor
projectile-origin anchor
source kind
lazy sheet loader
```

Final Pulseglass atlases can replace individual profiles without changing replay events or battle
resolution.

## Explicit non-goals

- Declaring the fungal preview sheets canonical for Pulseglass species.
- Producing final Cinderlyn, Mirebit, Champion, Ultimate, or Mega battle art.
- Adding per-technique skeletal animation, blend trees, or client-authoritative hit detection.
- Loading sprite metadata from SpaceTimeDB.
- Changing module schema, combat rules, persisted events, or battle outcomes.

## Verification path

- sprite profile and lazy-loader unit tests;
- web typecheck, tests, production build, and server-private bundle check;
- build output inspection confirming separate dynamic atlas modules;
- isolated Maincloud desktop and mobile replay smoke;
- full repository verification on the isolated G39 commit.
