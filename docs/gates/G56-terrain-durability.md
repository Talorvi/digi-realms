# G56 — Terrain durability

## Gate statement

Dynamic battlefield obstacles have authoritative durability, can receive deterministic structural
damage from explicit technique effects, and collapse through immutable events that update movement,
projectile blocking, line of sight, persistence, and replay.

## Acceptance criteria

- [x] Destructible obstacles expose maximum and current durability.
- [x] Indestructible obstacles remain valid without durability fields.
- [x] `damage_obstacle` is validated, compiled, bounded, and server-authoritative.
- [x] Partial damage preserves occupancy and updates the final snapshot.
- [x] Zero durability emits `terrain_damaged` before `terrain_removed`.
- [x] Terrain collapse uses `destroyed_by_damage` and triggers movement replanning.
- [x] Direct projectile terrain impacts can apply structural damage.
- [x] Refreshing a field does not heal its durability.
- [x] Faultline Wave damages Unstable Ground in canonical content.
- [x] Replay reconstructs durability per beat and visually marks damaged cover.
- [x] Older events without durability remain replay-compatible.
- [x] Module version is `0.64.0-terrain-durability` on schema 49.

## Required verification

- focused domain, content, contract, and replay tests;
- full `corepack pnpm verify`;
- local team-combat migration smoke;
- desktop and mobile Maincloud team-combat smoke;
- `git diff --check` and shell syntax validation.
