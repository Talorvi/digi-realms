# ADR 0030 — Restorative combat conversion

## Status

Accepted for Phase 18 / G19.

## Context

Hearthloom's canonical combat identity requires it to heal damage, remove a harmful condition, and
turn the removed condition into protection. The existing deterministic combat foundation supported
damage, barriers, Energy modification, and status application, but not health restoration or
status removal.

A species-specific branch inside the battle resolver would make Hearthloom work, but it would make
future healers, cleansers, conversion techniques, encounter mechanics, and replay validation depend
on hard-coded species knowledge.

Hearthloom's evolution also needs to distinguish a genuinely recovered Patchmire from a currently
healthy partner that has never completed treatment. Current care must be balanced rather than
allowing one high statistic to hide one neglected statistic.

## Decision

Add two reusable combat effects:

- `restore_health` restores a bounded integer amount and never exceeds maximum Health;
- `cleanse_to_barrier` removes a bounded number of statuses of one classification and grants a
  bounded barrier for each status actually removed.

Status selection is deterministic. Matching statuses are ordered by stable status key before the
configured limit is applied.

The replay records:

- `health_changed` for effective restoration;
- `status_changed` with `change: removed` for each cleansed status;
- the resulting `barrier_changed` event only when at least one status was removed.

Hearthloom uses these operators through ordinary content definitions. The battle engine has no
Hearthloom or species-specific branch.

Patchmire-to-Hearthloom evaluation derives:

- recovery-technique mastery from immutable `technique_used` events for techniques tagged
  `recovery`;
- recovered memories from persistent health events whose type is `recovered`;
- care stability from the minimum of current Satiety, Energy, Hygiene, and Mood.

The minimum care statistic is deliberately used so that strong Mood or Satiety cannot compensate
for severe neglect elsewhere.

## Consequences

- Healing, cleansing, and conversion become reusable content operators.
- Battle replays contain enough evidence to verify conversion without recomputing the result in the
  client.
- Hearthloom requires real recovery history rather than a synthetic current-state flag.
- Existing combat techniques and historical replays remain valid.
- The current operator converts status removal only into barrier. Other conversions, such as status
  removal into Energy, damage, or ally effects, require separate reviewed operators.
- Multi-participant ally targeting is not introduced by this phase.
