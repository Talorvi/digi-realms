# Phase 33 — Authoritative battlefields and impact language

## Goal

Promote battlefield techniques from presentation-only concepts into immutable rich-combat state,
then render that state as persistent arena changes with a clearer impact and barrier-break language.

## Delivered scope

1. `set_field` is compiled and resolved by the authoritative rich-combat interpreter.
2. A battle owns at most one active field with a stable key, source technique, and remaining rounds.
3. Field techniques emit immutable `field_changed` events for set, refresh, replacement, duration
   advancement, and expiry.
4. Field duration is reduced by the server at round end and is preserved in deterministic snapshots.
5. Six canonical shared field techniques are activated in rich combat:
   - Wildfire Front;
   - High Tide;
   - Stormfront;
   - Unstable Ground;
   - Overgrowth;
   - Miasma Basin.
6. The rich-effects catalog advances to `combat-rich-effects-2`; module identity advances to
   `0.51.0-persistent-battlefields` without changing schema 49.
7. The web contract accepts `field_changed` as a caller-scoped rich replay event.
8. Battle Director reconstructs field state exclusively from stored events and keeps system duration
   changes separate from technique beats.
9. Persistent arena layers render wildfire, high tide, storm, unstable ground, overgrowth, and
   miasma, including remaining-round labels and reduced-motion fallbacks.
10. A dedicated impact component distinguishes damage, miss, support, field creation, barrier
    absorption, and barrier break.
11. Barrier-break fragments inherit mineral, current, resonance, bloom, thermal, or veil styling.
12. Desktop and mobile cross-stack smoke separately verify Quick Claw and Wildfire Front through
    persistence, replay, reconnect, and unchanged V1 loadouts.

## Explicit non-goals

- Adding attack, defence, accuracy, energy, or status modifiers to fields before dedicated balance
  rules are approved.
- Supporting multiple simultaneous fields or per-side battlefield ownership.
- Team-battle field resolution and multi-target impact choreography.
- Final particle textures, audio, haptics, or canonical species battle sprites.
- Changing SpaceTimeDB tables or schema version 49.

## Verification path

- content schema, generator, and compiled fourteen-technique rich slice;
- domain tests for set, advance, expiry, and complete deterministic field battles;
- Director and field-presentation tests;
- module typecheck and SpaceTimeDB build;
- isolated Maincloud desktop and mobile smoke with separate damage and field players;
- SQL confirmation of four battles, `field_changed`, `field.wildfire`, V2 ownership, reconnect
  persistence, and unchanged V1 tables/loadouts;
- full repository verification and server-private bundle check.
