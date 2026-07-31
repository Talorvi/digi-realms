# Phase 28 — Universal healthy partner storage

## Goal

Expand the partner Library from limited rest to complete, predictable storage for every healthy
non-Egg creature, including the final partner in raising.

## Delivered scope

1. Central domain eligibility with typed reasons for Egg, illness, injury, and mortality blocks.
2. Zero-raising-player support and nullable focused partner state.
3. Complete freeze/resume coverage for all partner-owned clocks introduced through schema 48.
4. Per-partner virtual daily-routine time preserving the exact sleep phase across storage.
5. Caller-scoped eligibility fields and actionable Partners UI.
6. Habitat empty-state for a fully stored collection.
7. Desktop/mobile regression coverage for illness blocking, storing the final partner, reconnecting
   with zero raising partners, and resuming focus.
8. Schema-48-to-49 migration coverage with neutral routine offsets and no automatic state changes.

## Explicit non-goals

- Storing Eggs.
- Storing a partner with an active illness, injury, recovery, or mortality emergency.
- Pausing player-account cooldowns or another player's multiplayer challenge.
- Releasing, trading, retiring, deleting, or memorializing living partners.
- Changing raising or total Library capacity progression.

## Verification path

- domain eligibility tests;
- module, contract, binding, and web typechecks;
- complete-freeze backend smoke;
- schema-48-to-49 migration smoke;
- desktop and mobile cross-stack Library flow;
- full workspace verification.
