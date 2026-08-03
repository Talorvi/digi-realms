# G60 — Terrain support and field resistance

## Gate

G60 passes when allied dynamic terrain can be repaired and reinforced authoritatively, beneficial
statuses can resist hostile active-field damage and movement penalties, and the complete lifecycle is
persisted and reconstructed by replay.

## Acceptance criteria

- repair restores only missing current durability;
- reinforcement raises bounded maximum durability and armour;
- support selection is allied, dynamic, destructible, spatial, and deterministic;
- immutable repair and reinforcement events preserve exact before/after values;
- field damage events preserve raw, resisted, resolved, barrier, and health values;
- field movement resistance neutralizes penalties without reducing buffs;
- Cooling Mist, Harmonic Lattice, and Harmonic Guard expose the canonical interactions;
- old replay payloads continue to decode with zero resistance and no support events;
- module `0.68.0-terrain-support-field-resistance` builds and migrates on schema 49;
- local verification, migration smoke, and desktop/mobile Maincloud smoke pass.

## Evidence

- domain tests for repair, reinforcement, field damage resistance, and movement resistance;
- canonical content lifecycle test for Unstable Ground, Faultline Wave, Cooling Mist, and Harmonic
  Lattice;
- replay tests for repaired and reinforced obstacle state and resistance narration;
- full repository verification and server-private bundle check;
- byte-for-byte migration preservation;
- isolated Maincloud bounded-team PvE/PvP smoke.
