# ADR 0018 — Level-based technique unlocks without automatic equipment

## Status

Accepted — 2026-07-25

## Context

G6 introduced persistent partner experience and visible levels while intentionally keeping progression
power-neutral. The next horizontal progression step should add strategic options rather than permanent
stat multiplication.

Combat profiles previously used one `techniqueKeys` collection both as the species eligibility pool
and as the techniques learned immediately at Rookie evolution. Adding a future technique to that list
would therefore teach it retroactively to every Rookie, bypassing progression and obscuring its source.

## Decision

Combat profiles now separate:

- `initialTechniqueKeys` — techniques learned when the Rookie combat state is created;
- `techniqueKeys` — the complete technique pool currently eligible for that species.

The production progression ruleset defines two level-three unlocks:

- Cinderlyn learns `Relay Pounce` at level 3;
- Mirebit learns `Silt Echo` at level 3.

When an experience event crosses a configured level threshold, the same transaction inserts one
partner-owned technique-knowledge row with:

- stable partner/technique identity;
- source `level_unlock`;
- the exact progression-event ID as `sourceRef`;
- the configured `unlockLevel`;
- content and ruleset versions.

The new technique is not automatically equipped. The player chooses whether to add it to one of the
four existing loadout slots and where it belongs in the deterministic strategy order.

Existing partners who already satisfy the level threshold receive one reconnect-driven
`migration_backfill` knowledge row. Their XP, level, historical battles, progression events, and
loadout revision remain unchanged.

## Consequences

- level progression adds strategy breadth without changing health, Attack, Defence, Speed, or
  evolution eligibility;
- retrying the same practice command cannot duplicate the experience event or technique unlock;
- historical partners retain an auditable reason for learning the technique;
- future techniques can use other levels without changing persistence boundaries;
- content validators must cross-check unlock species, level, technique existence, species
  eligibility, and exclusion from the initial set;
- schema migrations may disconnect clients when caller-scoped view columns change, so Vercel must
  activate matching bindings before Maincloud publication.

