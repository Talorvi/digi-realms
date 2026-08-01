# G37 — Phased battle camera rig

STATUS: VERIFIED LOCALLY AND ON ISOLATED MAINCLOUD DESKTOP AND MOBILE

## Required player path

1. The player opens an immutable 1v1 replay.
2. An action begins on the actor without applying its final HP or status state immediately.
3. The camera follows anticipation and travel, then focuses the authoritative target at impact.
4. HP, barrier, floating values, hit reaction, and statuses appear in the impact/reaction window.
5. The camera returns to a neutral frame during recovery.
6. Manual stepping opens an action on a readable impact frame.

## Pass criteria

- action phases never change stored events or combat authority;
- reduced-motion mode resolves to a stable settled frame;
- actor and target camera frames are deterministic and unit tested;
- legacy stage-level camera and shake animations are absent;
- desktop and mobile smoke verify `impact` with opponent focus for player Quick Claw;
- the ready-Cinderlyn fixture exists only in the generated fast test module;
- production module source and schema remain unchanged;
- full repository verification passes.
