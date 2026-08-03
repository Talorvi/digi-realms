# G58 — Terrain material and structural resistance

## Gate

Terrain material, armour, mass, structural tags, and penetration are authoritative, deterministic,
bounded, persisted in immutable battle data, and reconstructed exactly by replay.

## Acceptance criteria

- [x] Destructible obstacles expose validated material, armour, mass, and resistance metadata.
- [x] Structural attacks expose validated tags and armour penetration.
- [x] Armour reduction occurs before tag resistance.
- [x] Matching resistance tags reduce damage by 20% each with a 60% cap.
- [x] `terrain_damaged` records the exact reduction breakdown.
- [x] Canonical Unstable Ground and Faultline Wave use the new model.
- [x] Replay presents material metadata and explains reductions.
- [x] Legacy replay payloads remain readable.
- [x] Schema-49 migration preserves prior immutable battles byte-for-byte.
- [x] Desktop and mobile Maincloud team-combat smoke remain green.
