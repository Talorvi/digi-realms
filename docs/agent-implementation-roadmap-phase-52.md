# Phase 52 — Active field effects and movement costs

## Goal

Turn dynamic terrain into active battlefield zones with authoritative periodic health effects and
tick-level movement modifiers while preserving bounded deterministic simulation and immutable replay.

## Delivered scope

1. Added independent physical and effect radii to dynamic fields.
2. Added all/allies/enemies field targeting relative to the creator side.
3. Added periodic field damage and healing profiles.
4. Added field movement speed basis points.
5. Evaluated movement modifiers at every movement and replan tick.
6. Added deterministic additive stacking with bounded clamps.
7. Added round-end field processing before statuses and expiry.
8. Reused combat balance mitigation, barrier absorption, recovery scaling, and defeat interruption.
9. Added immutable `field_effect_applied` events.
10. Added active-field state and dedicated beats to team replay.
11. Added active aura presentation and damaging/healing/slowing variants.
12. Included field damage in team post-battle analysis.
13. Activated a 2200-radius, 70%-speed aura for canonical Unstable Ground.
14. Added domain, canonical content, contract, replay, migration, and cross-stack coverage.

## Follow-up implementation sequence

1. Add collision damage and wall impacts after forced displacement.
2. Add repair, reinforcement, and field resistance effects.
3. Add capability-based field immunity and movement affinity.
4. Add bounded polygonal blockers or a navigation graph if circular zones become insufficient.
5. Add splash, piercing, homing, and arcing projectiles.

## Verification path

- enemy-only field damage respects barriers;
- ally-only field healing uses stable target order;
- a lethal final field tick interrupts an unlaunched cast before expiry;
- movement inside a field uses shorter authoritative tick steps;
- canonical Unstable Ground compiles with the exact 2200/7000 active profile;
- replay restores the field aura and applies health changes in a dedicated beat;
- team analysis includes field damage;
- full repository verification;
- schema-49 migration smoke from `0.64.0-terrain-durability` to
  `0.65.0-active-field-effects`;
- two-pass desktop/mobile Maincloud PvE/PvP smoke.
