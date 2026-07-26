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
```

## Current status

- content schemas, forty stable technique definitions, capability profiles, and compatibility
  validation are implemented;
- schema 31 account ownership and partner materialization are implemented idempotently;
- six pilot techniques are available to the V1 resolver;
- loadout repair state and Technique Library UX are implemented;
- schema-28-to-31 migration and focused isolated-Maincloud verification pass;
- the full eleven-species desktop/mobile matrix remains the final G20 closure requirement.
