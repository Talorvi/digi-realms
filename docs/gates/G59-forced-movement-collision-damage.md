# G59 — Forced-movement collision damage

## Gate

G59 passes when forced movement that collides with terrain or the battlefield edge produces a bounded,
deterministic, immutable damage outcome without changing simultaneous roster limits or legacy battle
tables.

## Acceptance criteria

- obstacle contact uses exact expanded-circle geometry;
- occupancy-only blocks remain non-damaging;
- collision raw damage uses unused displacement and authoritative mass;
- raw damage is bounded and then uses normal Defence, balance, and barrier rules;
- lethal impacts enter the normal defeat and occupancy-replan lifecycle;
- `collision_damage_applied` contains a complete audit trail;
- replay renders collision after displacement and updates health/barrier exactly;
- post-battle team damage includes collision damage;
- canonical Tail Sweep exercises the mechanic;
- module `0.67.0-collision-damage-wall-impacts` builds and migrates on schema 49;
- desktop and mobile Maincloud team-combat smoke remain green.

## Result

Passed locally and on isolated Maincloud verification.
