# G63 — Minimal battle sprite clips

## Gate intent

G63 proves that battle presentation no longer requires a dedicated sprite row for every semantic
pose and that a creature can enter battle with one approved idle strip.

## Acceptance criteria

- `idle` is the only required battle atlas clip;
- `action` is optional;
- acting uses action when available and idle otherwise;
- moving, defending, hit, dodge, victory, and defeat use idle plus renderer choreography;
- existing seven-row previews remain compatible through rows 0 and 4;
- `data-sprite-pose` continues to expose semantic state;
- `data-sprite-clip` exposes the selected atlas clip;
- no binary spritesheet assets are regenerated for the migration;
- web typecheck, tests, build, and full verification pass;
- module remains `0.70.0-combat-mass-reciprocal-terrain-impact` on schema 49.

## Out of scope

- final canonical Pulseglass battle art;
- per-technique animation clips;
- collision-specific poses;
- material debris atlases;
- skeletal animation or blend trees.
