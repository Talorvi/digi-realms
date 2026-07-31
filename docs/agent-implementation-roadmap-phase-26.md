# Phase 26 — Organic waste and terrarium sanitation

## Goal

Make digestion and sanitation persistent, visible, offline-safe parts of each personal terrarium while
keeping washing the partner and cleaning its enclosure as one understandable care action.

## Delivered scope

1. Versioned sanitation, digestion-source, waste-kind, and sanitation-call content.
2. Pure digestion, spawn, ageing, overflow, and sanitation derivation domain rules.
3. Persistent digestive state and at most three visible waste objects per terrarium.
4. One authoritative scheduled waste cycle per partner with stored random delay.
5. Offline care settlement split at stale and decomposition boundaries.
6. Sanitation-owned hygiene and mood modifiers.
7. Immutable waste event history and caller-scoped projections.
8. Biological waste visuals in the terrarium scene.
9. Existing `cleanPartner` expanded to wash the partner and clear its terrarium atomically.
10. Schema-44-to-48 migration coverage proving no retroactive waste.

## Explicit non-goals

- A separate waste-cleaning action or button.
- Cleaning tools, consumables, currency costs, or minigames.
- Sanitation-generated Care Mistakes or Condition Heart loss.
- A production disease triggered directly by waste.
- More than three visible waste objects in one terrarium.

## Verification path

- sanitation domain and content tests;
- module, contracts, and web typechecks;
- generated runtime and binding checks;
- schema migration smoke with a clean digestive backfill;
- full workspace verification and web-client regression.
