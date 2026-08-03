# Phase 57 — Combatant mass, reciprocal terrain impact, and material presentation

## Goal

Give forced movement a canonical physical mass model, let wall impacts damage destructible terrain,
and make affinity and material interactions legible in team replay without changing schema 49.

## Delivered scope

1. Added canonical `combatMassMilliUnits` to all fourteen Pulseglass capability profiles.
2. Added content schema, parser, generated runtime, and range validation for combat mass.
3. Added optional mass to authoritative team combatants with a legacy default of 1000.
4. Added bounded mass adjustment for push and pull while preserving authored dash distance.
5. Added exact mass evidence to forced-movement and collision events.
6. Changed blocked-force calculation to use the mass-adjusted movement request.
7. Added reciprocal structural damage for collisions with destructible dynamic terrain.
8. Reused terrain armour and structural resistance for reciprocal `structural.impact` damage.
9. Extended terrain damage events with source, impacting combatant, and material evidence.
10. Added movement-affinity evidence to authoritative movement events and replay beats.
11. Added affinity trails, unit aura, material particles, and material-specific team replay audio.
12. Advanced the module to `0.70.0-combat-mass-reciprocal-terrain-impact` without changing schema 49.

## Follow-up implementation sequence

1. Add combatant-to-combatant collision impacts for occupied forced-movement stops.
2. Add physical mass to non-Pulseglass content profiles only when those families enter team combat.

The following ideas are intentionally deferred and are not part of the near-term roadmap:

- temporary mass-changing statuses;
- inventory-backed repair materials;
- resource costs for terrain repair;
- authored material audio samples;
- collision-specific sprite poses;
- material debris atlases.

## Verification path

- light and heavy combatants resolve different push/pull distances from the same authored force;
- dash remains unchanged by mass;
- legacy combatants without mass resolve at 1000;
- collision damage uses only blocked force after mass adjustment;
- dynamic terrain receives reciprocal impact damage after combatant collision damage;
- reciprocal terrain damage respects armour and `structural.impact` resistance;
- static terrain and battlefield edges remain immune to reciprocal damage;
- replay exposes mass adjustment and movement affinity;
- every material produces distinct audio and procedural particles;
- full repository verification;
- schema-49 migration smoke from `0.69.0-field-affinity-material-support` to
  `0.70.0-combat-mass-reciprocal-terrain-impact`;
- desktop/mobile Maincloud PvE/PvP smoke.
