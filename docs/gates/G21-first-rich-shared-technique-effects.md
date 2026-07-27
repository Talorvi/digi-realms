# G21 — First rich shared technique effects

## Status

COMPLETE — verified July 26, 2026

## Purpose

Prove that approved shared techniques with chance-based statuses and richer effects can execute in a
new deterministic V2 combat path without changing any V1 battle result, persisted snapshot, or replay
projection.

## Entry criteria

- G20 is complete;
- the forty-technique catalog and species compatibility matrix remain authoritative;
- V1 shared pilot techniques continue to resolve through the existing one-versus-one resolver;
- historical schema-28 practice battles remain migration-safe.

## Required proof

- the same seed produces identical accuracy, effect, periodic, and reaction rolls;
- every roll is represented by a stable event and consumed in a documented order;
- healing, cleanse, damage-over-time, regeneration, status chance, temporary modifiers, conditional
  effects, and contact reactions are bounded;
- no nested condition or reaction chain exceeds configured depth or triggered-effect limits;
- Quick Claw, Crushing Bite, Cinder Spit, Pressure Jet, Dive Breaker, Quarry Slam, Thermal Shell, and
  Echo Bolt use their existing stable keys;
- V1 fixtures, database rows, result snapshots, and replay projections remain unchanged;
- V2 battle persistence and caller-scoped replay views survive migration and reconnect;
- desktop and Pixel 7 UI expose power, accuracy, cost, cooldown, target, status chance, compatibility,
  and understandable rich-effect replay events;
- no shared technique is equipped automatically.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm content:validate
corepack pnpm content:runtime:check
corepack pnpm smoke:migration:shared-techniques
corepack pnpm smoke:rich-combat
corepack pnpm smoke:shared-techniques
```

## Completion evidence

- a separate pure V2 effect interpreter exists in `packages/domain/src/combat/rich-effects.ts`;
- eight focused domain scenarios cover deterministic rolls, periodic effects, cleanse, conditions,
  modifiers, full battles, cooldown waits, contact-reaction depth, and invalid nested effects;
- the rich-status content catalog passes JSON Schema, semantic validation, parser tests, generation,
  and server-only type checking;
- the domain-owned `compileRichSharedTechniqueSlice` adapter compiles all eight activation keys and
  rejects unsupported targets, effects, duplicates, and missing statuses;
- cross-package tests execute all eight canonical rich techniques through the same compiler and
  interpreter path while preserving their stable keys;
- schema 34 adds isolated private `rich_practice_battle` and `rich_practice_battle_event` tables,
  immutable rules/content/result snapshots, and caller-scoped battle, replay, and rich catalog views;
- rich techniques use existing account ownership and partner knowledge but remain
  `format_restricted` for the V1 four-slot loadout, so none are equipped automatically;
- Desktop Chrome and Pixel 7 isolated-Maincloud smoke runs execute Quick Claw through V2, preserve
  replay after reload, expose power `330` and Bleeding `20%`, and leave V1 battle/event counts at zero;
- SQL evidence confirms explicit effect rolls, status changes, damage, battle completion, account
  ownership, partner materialization, and unchanged V1 loadout slots;
- schema-28-to-34 migration preserves the historical V1 loadout, one battle, 49 events, and result
  snapshot byte-for-byte while adding rich persistence and safe UI metadata;
- the schema-34 Mirebit/Patchmire regression smoke preserves manual Undertow Grip equipment, replay
  use, dormancy, and no auto-equip after evolution;
- the final workspace verification passes 31 test files and 166 tests, SpaceTimeDB and PWA builds,
  architecture checks across 198 modules, and server-private bundle isolation;
- every temporary local or Maincloud database used by these smokes is removed by cleanup traps.
