# ADR 0038: Partner battle record and higher-evolution bands

## Status

Accepted.

## Context

Classic V-Pets use battle participation and win ratio as a shared input for higher-stage evolution. Digital
Realms previously counted selected practice encounters inside individual route evaluators, so the same
partner could have different battle totals depending on which route was inspected. Team and rich battles
were not represented consistently.

## Decision

Every resolved battle creates one immutable battle-record event for each participating partner:

- classic practice battle;
- rich practice battle;
- team PvE battle;
- team PvP battle.

The event records the battle ID, battle kind, partner form sequence, result, and source ruleset. Stable event
IDs make reducer retries and migration backfills idempotent.

Each partner owns two aggregate scopes:

- current-form battles, wins, losses, and draws;
- lifetime battles, wins, losses, and draws.

Evolution resets only the current-form counters. Lifetime counters persist. A draw counts as a completed
battle but not as a win.

Higher-stage battle assessment follows the Pendulum-style bands:

- fewer than 15 battles in the current form: not eligible;
- lifetime win ratio below 40%: 0% battle tier;
- 40% through 69.9%: 40% battle tier;
- 70% through 79.9%: 70% battle tier;
- 80% or more: 100% battle tier.

This foundation exposes the band but does not yet replace the current Champion-to-Ultimate route gates.
The following evolution phase will combine the battle tier with route-specific mastery and perform the
authoritative evolution roll at the automatic deadline.

Schema 41 reconstructs existing records from immutable practice, rich-practice, and team battle tables.
The battle timestamp is mapped to the matching form-history interval, preserving both current-form and
lifetime totals.

## Consequences

- All combat modes contribute to one understandable growth record.
- Team battles count once per participating partner, not once per team.
- Route evaluators no longer need to invent incompatible battle counters.
- Players can see progress and win ratio without seeing the name of a future species.
- Random higher-stage evolution remains deferred until complete Ultimate/Mega fallback matrices exist.
