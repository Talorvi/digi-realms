# Phase 53 — Terrain material, armour, mass, and resistance

## Goal

Give destructible terrain deterministic structural matchups while preserving bounded simulation,
immutable replay, and compatibility with existing schema-49 battles.

## Delivered scope

1. Added organic, mineral, constructed, and energy material classes.
2. Added fragile, standard, reinforced, and fortified armour classes.
3. Added positive obstacle mass metadata for future collision calculations.
4. Added stable structural resistance tags.
5. Added structural attack tags and flat armour penetration to `damage_obstacle`.
6. Added deterministic armour and resistance reduction with bounded clamps.
7. Expanded `terrain_damaged` with the complete reduction breakdown.
8. Added replay material state, reduction narration, material styling, and tooltips.
9. Activated canonical Unstable Ground and Faultline Wave material interactions.
10. Added static signal-reef material and mass metadata.
11. Extended TypeScript, JSON-schema, Python-validator, content, domain, replay, migration, and
    cross-stack coverage.

## Follow-up implementation sequence

1. Collision damage and wall impacts after forced displacement were delivered in Phase 54.
2. Add repair, reinforcement, and field resistance effects.
3. Add capability-based field immunity and movement affinity.
4. Add material-specific destruction presentation and audio.
5. Add bounded polygonal blockers or a navigation graph if circular zones become insufficient.
6. Add splash, piercing, homing, and arcing projectiles.

## Verification path

- reinforced armour absorbs the expected flat amount after penetration;
- matching resistance tags reduce post-armour damage by 20% each;
- event ordering and durability removal remain unchanged;
- canonical Faultline Wave deals the expected damage to canonical Unstable Ground;
- replay restores material, armour, mass, resistance tags, and reduction narration;
- full repository verification;
- schema-49 migration smoke from `0.65.0-active-field-effects` to
  `0.66.0-terrain-material-resistance`;
- two-pass desktop/mobile Maincloud PvE/PvP smoke.
