# G20 — First shared technique library

## Status

COMPLETE — verified July 26, 2026

## Purpose

Prove that one account-owned shared technique can become available to several compatible partners
without automatic equipment, duplicate knowledge, anatomy violations, or changes to existing V1
battle history.

## Acceptance criteria

- the forty-technique machine-readable catalog validates and preserves approved stable keys;
- every implemented combat species has a validated capability profile;
- generated compatibility matches the reviewed Pulseglass matrix;
- Bloom and Venom resolve to no current Pulseglass species unless a canonical creature brief supports
  them;
- `playerTechniqueUnlock` stores one idempotent account-level row per shared technique;
- compatible partner knowledge is materialized once with an exact source reference;
- incompatible known moves remain dormant rather than being deleted;
- shared unlocks never change loadout slots, strategy order, or revision;
- Cinderlyn, Mirebit, all seven implemented Champions, Bastiora, and Kernox each receive one pilot
  migration grant;
- Furnace Pounce, Undertow Grip, Wind Slice, Shard Cast, Stonehide, and Dissonant Snap resolve in V1
  one-versus-one practice;
- Champion and Ultimate loadouts can be edited through combat-profile eligibility;
- invalid shared loadouts expose `repair_required` and exact offending technique keys;
- existing V1 combat fixtures, practice rows, replay events, progression, Journal, partner library,
  health, and evolution history remain unchanged;
- desktop and mobile isolated-Maincloud flows pass for all eleven implemented combat species;
- the temporary verification database is deleted.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm smoke:migration:shared-techniques
corepack pnpm smoke:shared-techniques
corepack pnpm smoke:shared-techniques:g20-matrix
```

## Evidence

- the machine-readable catalog contains forty stable techniques, with exactly six marked as pilots;
- eleven Pulseglass capability profiles resolve through the generated compatibility matrix;
- Bloom and Venom resolve to zero currently implemented Pulseglass species;
- content validation passes with zero errors and the existing 59 concept-record warnings;
- content and domain tests pass, including compatibility, stage-gating, idempotent grants, dormant
  knowledge, and loadout eligibility;
- the full workspace passes 146 unit tests, typecheck, formatting, lint, bindings, module build, and
  web build;
- isolated Maincloud smoke passed account ownership, deduplicated partner knowledge, manual
  equipment, Undertow Grip replay use, dormant preservation after evolution, unchanged automatic
  loadout behavior, module `0.32.0-moving-training-targets`, and schema 32;
- the broader isolated-Maincloud regression passed Cinderlyn-to-Rampartusk,
  Mirebit-to-Patchmire, and Cinderlyn-to-Patchmire on Desktop Chrome and Pixel 7, then verified six
  Champion loadouts, 38 partner-knowledge rows, 12 account unlocks, existing progression, health,
  library, freeze/resume, and decision-ledger counters;
- local schema-28-to-32 migration preserved the V1 loadout revision, slots, battle count, event count,
  and result snapshot byte-for-byte, then added exactly one Cinderlyn account unlock and one partner
  knowledge row without auto-equipping;
- the isolated-Maincloud G20 matrix passed nine canonical evolution scenarios on Desktop Chrome and
  Pixel 7, covering Cinderlyn, Mirebit, Rampartusk, Gravemaw, Veilwing, Kilnkin, Patchmire,
  Skyribbon, Tidecoil, Bastiora, and Kernox;
- SQL evidence confirmed all six pilot account grants and partner materializations, while all final
  Champion and Ultimate loadouts remained free of automatically equipped shared techniques;
- both matrix databases and all focused verification databases were deleted by their cleanup traps.
