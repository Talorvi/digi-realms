# Phase 27 — Persistent injuries and rare PvP wounds

## Goal

Activate the prepared injury lifecycle with understandable wound care and make completed PvP battles the
only current source of rare minor and very rare lasting physical wounds.

## Delivered scope

1. Versioned injury, treatment, anatomy, permanent-wound, and PvP probability content.
2. Pure injury lifecycle, restrictions, deterministic roll, and combat-modifier domain rules.
3. Persistent injury state, care calls, immutable events, and permanent-wound records.
4. Audited post-PvP roll ledger for every evaluated partner.
5. Two-percent defeated and half-percent low-health minor-injury bands.
6. Five-percent conditional lasting-wound roll after an injured defeat.
7. Twenty-four-hour player-pair cooldown and minimum-three-round anti-farming rules.
8. PvP and extreme-training restrictions while an injury is active.
9. Existing mortality injury-episode integration.
10. Habitat treatment, recovery, event-history, and lasting-wound UI.
11. Schema-44-to-48 migration coverage proving no retroactive wounds or rolls.

## Explicit non-goals

- Persistent wounds from practice battles or PvE.
- Injury from ordinary, calm, or extreme training in this slice.
- Severe or immediately fatal battle injuries.
- More than one permanent wound per partner.
- Retroactive evaluation of persisted battle history.
- Reclassifying a wound as a Care Mistake or illness.

## Verification path

- injury lifecycle, probability, deterministic-roll, and modifier domain tests;
- content reference and anatomy coverage validation;
- module, contracts, and web typechecks;
- migration smoke preserving existing lifecycle counts;
- full workspace verification and bounded team-PvP regression.
