# Digital Realms — agent implementation roadmap: Phase 20 rich combat effects

## Objective

Introduce a typed deterministic V2 effect interpreter while preserving the existing V1
one-versus-one resolver, persisted practice battles, and historical replay projections byte-for-byte.
Phase 20 activates the first approved shared techniques that require chance-based statuses,
damage-over-time, bounded reactions, and richer defensive effects.

## Gate

Phase 20 closes through
[G21 — First rich shared technique effects](gates/G21-first-rich-shared-technique-effects.md).

## Included scope

- a pure domain interpreter for deterministic per-effect rolls;
- healing, cleanse, periodic damage and recovery, temporary stat modifiers, conditional effects,
  status stacking, and contact reactions;
- explicit limits for effect depth, reaction depth, triggered effects, statuses, and modifiers;
- a server-only rich-status catalog with an exact eight-technique activation set;
- stable event paths and random-roll accounting for replay verification;
- V2 adapters and persistence beside V1 rather than in-place replacement;
- desktop and mobile presentation of power, accuracy, energy cost, cooldown, target, status chance,
  and compatibility.

## First activation set

- Quick Claw;
- Crushing Bite;
- Cinder Spit;
- Pressure Jet;
- Dive Breaker;
- Quarry Slam;
- Thermal Shell;
- Echo Bolt.

## Excluded scope

- two-versus-two battles or team target selection;
- area, ally-team, global, and battlefield targets;
- live PvP;
- automatic shared-technique equipment;
- rewriting or deleting V1 practice-battle rows or events;
- Bloom and Venom activation for incompatible Pulseglass species.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm content:validate
corepack pnpm content:runtime:check
corepack pnpm smoke:migration:shared-techniques
corepack pnpm smoke:rich-combat
corepack pnpm smoke:shared-techniques
```

## Current status

- the standalone V2 domain interpreter is implemented without changing `resolveDeterministicBattle`;
- identical seeds produce identical accuracy, effect, periodic, and reaction rolls;
- DoT, regeneration, cleanse, temporary modifiers, conditional effects, and contact reactions have
  bounded unit coverage;
- `content/techniques/shared-statuses-1.json` defines seven versioned statuses, interpreter limits,
  and the exact eight-technique activation set;
- the server-only generated content exports `pulseglassSharedRichStatusCatalog`;
- `compileRichSharedTechniqueSlice` maps and validates all eight canonical techniques without adding a
  forbidden domain-to-content dependency;
- all eight canonical rich techniques execute through the V2 interpreter in cross-package tests;
- schema 34 persists rich battles and immutable events beside V1, with caller-scoped replay and safe
  rich-effect catalog views;
- Desktop Chrome and Pixel 7 expose compatible rich techniques, power, status chance, deterministic
  roll count, and replay events without exposing private compatibility tags;
- schema-28-to-34 migration and schema-34 V1 regression smokes preserve historical battles and
  four-slot loadouts byte-for-byte;
- G21 is complete. Phase 21 may now introduce generic teams and multi-target resolution on top of V2.
