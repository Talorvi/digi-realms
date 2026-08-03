# Phase 56 — Field affinity and material-specific terrain support

## Goal

Connect canonical species capabilities to authoritative active-field adaptation and make terrain
maintenance depend on the supported material while preserving deterministic replay and schema-49
compatibility.

## Delivered scope

1. Added immutable combatant capability snapshots for team combat.
2. Derived player capabilities from canonical species affinities and anatomy.
3. Added capability-based complete periodic field-damage immunity.
4. Added capability-based movement affinity with authored field speed multipliers.
5. Preserved status resistance as the deterministic fallback for unmatched fields.
6. Added material efficiency and per-effect support caps for all four terrain materials.
7. Added material-specific maximum durability and armour ceilings.
8. Extended repair and reinforcement events with exact material calculation evidence.
9. Extended field events with capability-immunity evidence.
10. Extended replay reconstruction and narration for material efficiency and capability immunity.
11. Activated stone affinity, burrowing, and heavy-frame movement adaptation for Unstable Ground.
12. Advanced the module to `0.69.0-field-affinity-material-support` without changing schema 49.

## Follow-up implementation sequence

1. Add material-specific support energy costs or consumable repair resources.
2. Add material-specific repair, reinforcement, destruction, and collision audio.
3. Add material-specific terrain animation and particles.
4. Add reciprocal terrain damage and combatant-to-combatant collision impacts.
5. Add movement affinity presentation during the actual movement beat.
6. Add field capability metadata to additional canonical active fields as they enter bounded-team
   activation.

## Verification path

- matching capability grants exact 10,000-basis-point field immunity;
- immutable field event identifies the matching capability;
- movement affinity exceeds normal movement speed inside an otherwise slowing field;
- unmatched combatants retain status-based partial resistance;
- mineral repair and reinforcement resolve at 80% efficiency and their bounded amount cap;
- material durability and armour ceilings cannot be exceeded;
- canonical terrain support lifecycle remains deterministic;
- replay narrates requested versus effective support and complete immunity;
- full repository verification;
- schema-49 migration smoke from `0.68.0-terrain-support-field-resistance` to
  `0.69.0-field-affinity-material-support`;
- desktop/mobile Maincloud PvE/PvP smoke.
