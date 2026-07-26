# ADR 0030 — Shared technique library and multi-targeting

## Status

Accepted — 2026-07-26

## Context

The current combat slice proves deterministic one-versus-one battles, partner-owned technique
knowledge, four active loadout slots, species eligibility pools, and level-based technique learning.
Most current techniques are species signatures.

The intended collection loop needs a second layer inspired by the reusable-technique model of classic
virtual-pet games: after the player unlocks a technique, future compatible partners should be able to
use it without every species requiring a duplicate move definition. Team battles also require explicit
area, ally-team, enemy-team, global, friendly-fire, and battlefield targets.

The design must preserve partner identity, historical battle snapshots, server authority, deterministic
resolution, and species anatomy. A small creature without jaws must not equip a bite merely because the
player unlocked it.

## Decision

Digital Realms adopts four separate technique states:

1. **Technique definition** — versioned reusable or signature content.
2. **Player technique unlock** — account-level ownership of a reusable technique.
3. **Species compatibility** — deterministic anatomy, affinity, exclusion, and minimum-stage rules.
4. **Partner knowledge and loadout** — the existing auditable partner-owned record and four-slot choice.

Shared techniques use `technique.shared.<school>.<name>`. Signature techniques retain
`technique.<species>.<name>`.

When an account unlock and species compatibility both exist, the backend may materialize a
partner-knowledge row. It must not equip the technique automatically. Evolution does not delete
knowledge; an incompatible move becomes dormant and cannot pass loadout validation.

The initial reusable schools are Body, Ember, Current, Gale, Stone, Bloom, Venom, and Resonance.
Compatibility uses explicit `requiredAll`, `requiredAny`, `forbidden`, and minimum-stage conditions.

The first position-independent target vocabulary is:

- self;
- one enemy;
- one ally;
- all enemies;
- all allies;
- all combatants;
- all other combatants;
- battlefield.

Area and global resolution uses one seeded accuracy and status roll per affected target unless the
technique explicitly declares a shared roll. Ordered battle events record the declared target selector,
resolved target list, and each target's outcome.

The approved design catalog contains forty shared techniques. It is recorded in
[`content/techniques/shared-foundation-1.md`](../../content/techniques/shared-foundation-1.md). Runtime
activation is a later implementation phase and must not silently modify the current production combat
ruleset.

## Consequences

- unlocking a reusable technique has lasting account value across compatible partners;
- species remain distinct through anatomy, affinities, statistics, passives, and signature techniques;
- partner-owned knowledge and immutable battle snapshots remain valid;
- one-versus-one and multi-creature formats share one effect interpreter;
- global and friendly-fire techniques become explicit rather than inferred from copy;
- current production techniques continue working unchanged until an implementation phase activates the
  shared catalog;
- species compatibility profiles, account unlock persistence, multi-combat state, target selection,
  strategy selectors, and new effect types require focused future tasks.

## Rejected alternatives

### Give every unlocked technique to every species

Rejected because it breaks anatomy, makes species interchangeable, and creates visually implausible
animations.

### Store shared unlocks only on the current partner

Rejected because the reusable-technique collection would be lost when the player changes partners and
would not reproduce the intended long-term library loop.

### Encode compatibility directly in UI code

Rejected because the browser must not decide authoritative eligibility and hidden content conditions.

### Introduce a positional grid immediately

Rejected because safe team, area, global, and battlefield selectors do not require spatial complexity.
Rows, cones, adjacency, and formation movement can extend the target DSL later.
