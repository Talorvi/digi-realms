# Digital Realms — agent implementation roadmap: Phase 19 shared technique foundation

## Objective

Deliver the first account-owned reusable techniques without replacing the existing deterministic
one-versus-one battle resolver. One unlocked move may be known by multiple compatible partners while
signature techniques, loadouts, replays, progression, health, and evolution history remain intact.

## Gate

Phase 19 closes through
[G20 — First shared technique library](gates/G20-first-shared-technique-library.md).

## Included scope

- machine-readable shared-technique catalog and species capability profiles;
- deterministic compatibility generation;
- account-level unlock persistence and compatible partner materialization;
- known, dormant, equipped, and repair-required states;
- Champion and Ultimate loadout editing;
- six V1-safe pilot shared techniques;
- deterministic migration grants;
- Technique Library and enhanced loadout presentation;
- schema migration and isolated-Maincloud verification.

## Excluded scope

- multi-participant combat and team targeting;
- automatic equipment of shared techniques;
- unreleased Bloom or Venom runtime activation;
- live PvP;
- replacing existing immutable practice-battle history.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm smoke:migration:shared-techniques
corepack pnpm smoke:shared-techniques
corepack pnpm smoke:shared-techniques:g20-matrix
```

## Current status

- content schemas, forty stable technique definitions, capability profiles, and compatibility
  validation are implemented;
- schema 32 account ownership and partner materialization are implemented idempotently alongside
  the moving-target training and personal-terrarium additions;
- six pilot techniques are available to the V1 resolver;
- loadout repair state and Technique Library UX are implemented;
- schema-28-to-32 migration preserves the existing V1 loadout and replay byte-for-byte;
- the full eleven-species matrix passes on isolated Maincloud for Desktop Chrome and Pixel 7;
- G20 is complete. The next combat-program phase may begin without changing the V1 resolver.
