# G53 — Authoritative forced movement

## Gate statement

Live team techniques can push, pull, or dash combatants through collision-safe server-owned
displacement, and every resulting interruption and occupancy change is reproducible from immutable
events.

## Acceptance criteria

- content supports push, pull, and dash metadata;
- invalid mode, distance, or self-target combinations are rejected;
- displacement uses impact-tick authoritative positions;
- actual movement never exceeds requested movement;
- battlefield edges and occupied positions can block displacement;
- active movement emits a forced-displacement interruption;
- pre-launch casts can be interrupted by displacement;
- remaining movers receive deterministic replans;
- Tail Sweep and Riptide Arc exercise the feature in live content;
- Furnace Pounce provides the pilot dash example;
- replay presents the authoritative origin and endpoint;
- old replay streams remain readable;
- schema remains 49.

## Explicit non-goals

- teleportation;
- wall or collision damage;
- mass and displacement resistance;
- forced movement over several ticks;
- terrain and vertical battlefield geometry.

## Verification

- domain push, pull, dash, interruption, and replan tests;
- canonical content and replay tests;
- full workspace verification;
- migration from module 0.60;
- two-pass Maincloud team-combat smoke.
