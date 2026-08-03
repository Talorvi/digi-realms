# G62 — Combatant mass and reciprocal terrain impact

## Gate intent

G62 proves that bounded-team forced movement has canonical species mass, reciprocal destructible
terrain impact, and accessible material-specific replay presentation.

## Acceptance criteria

- all approved Pulseglass combat profiles define validated mass between 500 and 3000;
- old mass-less snapshots resolve with mass 1000;
- push and pull use a bounded 50–150% mass multiplier;
- dash ignores mass adjustment;
- forced-movement and collision events preserve authored, adjusted, actual, and blocked distances;
- destructible dynamic terrain receives reciprocal `structural.impact` damage;
- terrain armour and resistance mitigate reciprocal damage;
- reciprocal terrain damage is ordered after combatant collision damage;
- movement affinity is visible in the movement beat;
- material-specific replay audio and particles respect replay accessibility preferences;
- module `0.70.0-combat-mass-reciprocal-terrain-impact` builds and migrates on schema 49;
- full verify, migration smoke, and Maincloud desktop/mobile smoke pass.

## Out of scope

- combatant-to-combatant collision damage;
- destructible static battlefield geometry.

The following are explicitly deferred rather than expected follow-ups for G62:

- temporary mass-changing statuses;
- inventory-backed repair materials and resource costs;
- binary material audio samples;
- collision-specific sprite poses;
- material debris atlases.
