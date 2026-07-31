# ADR 0047 — Global techniques and Combat Balance V2

## Status

Accepted — 2026-08-01.

## Context

The first combat slice attached most playable moves directly to a species profile and treated
evolution stage as a compatibility gate for shared techniques. Its numerical model also subtracted
Defence directly from raw damage. Together with rapidly growing HP, repeatable barriers, and a hard
round limit, this produced one-damage attacks and frequent draws between defensive creatures.

The intended game is closer to a reusable technique library: a move should be learnable once and
usable by any partner whose anatomy and biological capabilities support it. Evolution history may
grant special Legacy access, but Rookie, Champion, Ultimate, Mega, or egg family membership must not
be ordinary technique gates. Training must also be strong enough for a prepared Rookie to defeat a
poorly trained Champion without erasing the Champion's normal advantage.

## Decision

### Global technique eligibility

- `technique.shared.*` is the canonical namespace for reusable techniques.
- Compatibility is resolved only from required capabilities, alternative capabilities, forbidden
  capabilities, and explicit technique tags forbidden by a species profile.
- Evolution stage is retained on the species profile as descriptive lifecycle data but is ignored by
  technique compatibility.
- Egg family and evolution line are not technique ownership boundaries.
- Route history may grant a reusable Legacy technique. Legacy access opens a tactical option rather
  than applying an unconditional stage-stat bonus.
- Existing species-signature techniques remain supported during migration, but new ordinary moves
  must be authored in the global catalog.

### Accuracy and secondary effects

- Authored accuracy uses the visible bands 80%, 85%, 90%, 95%, and 100%.
- Focus may add a small bounded accuracy bonus.
- Rich and team combat roll technique accuracy separately from secondary status chance.
- Focus raises secondary-effect chance and status resistance independently.

### Combat Balance V2

- Defence has diminishing returns:

  `damage = rawDamage × defenceConstant / (defenceConstant + defence)`

- A successful damaging action always deals at least 10% of raw damage before barriers.
- The current launch profile uses 18 maximum rounds so animated combat has enough visible actions.
- Battle Pressure begins on round 11. It increases damage each round and reduces healing and barrier
  generation, preventing indefinite defensive loops without making the opening turns excessively
  lethal.
- Barriers are capped at 30% of maximum HP and lose 50% of their remaining value at round end.
- A maximum-round battle is decided first by remaining HP percentage, then energy, then speed, and
  finally a deterministic seed tie-break. The limit therefore does not create an ordinary draw.

### Training and stage relationship

- Existing completed training history derives five combat dimensions: Vitality, Power, Guard,
  Agility, and Focus.
- Training is derived at battle-snapshot time; no mutable duplicate stat table is introduced.
- The first 250 raw training points retain full value, the next 100 use half value, and later points
  do not increase combat stats.
- Training is applied before permanent-wound modifiers.
- A well-trained Rookie may cross one stage against a weak Champion, while equal preparation keeps
  the Champion favoured.

### Archetype targets

Balance reports classify future creatures through reusable combat roles rather than stages or egg
families: Fast Striker, Heavy Breaker, Vanguard, Skirmisher, Controller, Attrition, Support, Field
Shaper, Counterguard, Setup Finisher, Energy Disruptor, and Adaptive Generalist. A creature may have
one primary and one secondary role; these labels guide stat budgets and AI but do not grant moves.

## Versioning and migration

- Combat rules are snapshotted with every persisted battle.
- Existing stored battle records and replays retain their original ruleset snapshots.
- Existing training sessions and legacy training evidence are converted deterministically when a new
  battle snapshot is built.
- No schema migration is required because Combat Balance V2 adds no authoritative table.
- Module version changes independently while schema version remains 49.

## Consequences

- Defensive profiles can remain visibly durable without reducing valid attacks to one damage.
- Long tank and support battles may reach 17–18 rounds, but they end in a decision rather than a draw.
- Offence-heavy matchups generally produce six to ten visible rounds.
- Technique authoring is no longer multiplied across stages and egg families.
- Balance changes must update and pass the deterministic combat matrix before release.
