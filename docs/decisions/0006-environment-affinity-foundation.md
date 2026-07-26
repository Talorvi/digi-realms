# ADR 0006 — Environment affinity foundation

## Status

Accepted for DR-0333.

The original temporary player-facing exposure buttons were replaced by personal functional
terrariums in ADR 0031. The affinity state, diminishing-return operation, and immutable exposure
evidence remain the authoritative evolution inputs; compatible terrarium objects now emit that
evidence instead of asking the player to repeat abstract actions.

## Context

Pollen's canonical care profile names warmth, moisture, and exploration affinity as inputs to the
first Rookie branch. The current game has no habitat-placement system, expedition system, weather,
or environmental random events, so inferring affinity from unrelated feed or training commands would
create hidden and arbitrary route logic.

The foundation needs auditable evidence now while remaining compatible with later habitat objects,
expeditions, random events, regions, and species-specific preferences.

## Decision

Environment affinity is a continuous partner-owned state with three initial axes:

- `warmth`;
- `moisture`;
- `exploration`.

Each axis uses the integer range `0..1000`. New partners begin at zero. Affinity never resets when the
partner evolves because it describes accumulated environmental experience attached to the stable
`pet_id`.

The first explicit exposure definitions come directly from Pollen's canonical preferred activities:

- `environment.warm_lamp`;
- `environment.shallow_water`;
- `environment.supervised_exploration`.

Each exposure adds `120` points to one axis. Consecutive identical exposures use deterministic
diminishing multipliers `1000, 750, 500, 250, 100`. A different exposure starts a new repetition
series. The first stable player-facing affinity appears at `200` points.

The reducer accepts only an exposure key. Eligibility, deltas, multipliers, bounds, and display copy
come from versioned content. The browser never sends final affinity values.

Raw axis values and event rows remain private. The client receives only a caller-scoped summary with
forming/emerging/stable state, safe primary and secondary affinity labels, event count, and the last
confirmed exposure.

## Consequences

- DR-0333 can produce deterministic environment evidence without requiring the future habitat system.
- Later habitat objects, expeditions, random events, and regions can call the same domain operation or
  emit typed exposure events instead of editing affinity tables directly.
- Repeatedly clicking one option cannot dominate a route indefinitely.
- Current values are foundation balance and can change only through a new ruleset version.
- `scavenging`, pressure, wind, depth, and other later affinities are not guessed in this slice.

## Follow-up

ADR 0031 adds the habitat-placement system anticipated here. `interact_with_environment` remains a
compatibility and scenario-testing command, but it is no longer the normal Habitat UI. New gameplay
should prefer typed sources such as functional terrarium objects, expeditions, regions, and random
events.
