# G44 — Authoritative team deployment and tactics

## Gate statement

A player can choose a unique 4×2 starting slot for every selected partner and one predefined team
tactic. The server validates and snapshots those choices, derives low-level targeting internally, and
persists the preparation in the immutable team battle opening event.

## Pass criteria

- no team reducer accepts browser-authored target preferences;
- duplicate or unknown deployment slots are rejected;
- unsupported tactic keys are rejected;
- PvE and accepted PvP snapshots contain tactic and deployment data;
- challenge acceptance detects meaningful roster changes and supports legacy offered rows;
- replay positions use persisted deployment when available and stable fallback otherwise;
- all simultaneous combatants remain active, including bounded 4v16 PvE;
- schema stays at 49 and generated bindings match the module;
- unit tests, typechecks, builds, architecture checks, and private-content bundle checks pass.

## Deferred beyond the gate

- authoritative movement and pathfinding;
- collision and footprint rules;
- spatial technique legality;
- cast interruption and projectile travel;
- utility scoring that entirely removes compatibility target preferences.
