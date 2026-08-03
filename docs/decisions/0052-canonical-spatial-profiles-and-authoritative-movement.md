# ADR 0052 — Canonical spatial profiles and authoritative movement

## Status

Accepted — 2026-08-02.

## Context

G43 introduced a compact 2.5D team battlefield, but its range and area descriptions were inferred in
the browser from technique-name suffixes. G44 made the starting 4×2 deployment and team tactic part
of the authoritative snapshot, while the round resolver still selected every target described by a
legacy `all_enemies` pattern.

That arrangement was suitable for presentation prototyping but could not balance large-roster area
techniques safely. It also allowed the replay and resolver to interpret the same technique through
different spatial data.

## Decision

### Canonical profile catalog

The shared technique catalog owns reusable spatial profiles and a complete technique-to-profile
assignment map. Profiles describe:

- target origin;
- shape;
- minimum and maximum range in milli-tiles;
- radius and width;
- maximum target count;
- engage, hold, or kite movement posture;
- cast and recovery ticks;
- line-of-sight and friendly-fire intent.

The catalog uses reusable profiles rather than repeating the same values in every technique record.
Every shared technique must have exactly one assignment and every assignment must reference a known
profile.

### Authoritative target caps

The team resolver compiles the spatial profile with the technique. `maximumTargets` is enforced by
the domain before accuracy rolls and effects are generated. Stable preference ordering remains the
tie-break mechanism until geometric target collection is delivered.

Examples include:

- Tail Sweep: close cone, maximum three targets;
- Cinder Fan: medium cone, maximum four targets;
- Riptide Arc: line, maximum four targets;
- Crosswind Barrage and Faultline Wave: line, maximum five targets;
- battlefield and true-global techniques: separate exceptional profiles.

### First authoritative movement slice

The domain derives starting coordinates from the persisted deployment slot. Before a technique is
used, an engage or kite profile may reposition its actor toward the profile range. The resolver emits
an immutable `combatant_moved` event before `technique_used` and includes final coordinates in the
combatant result.

The first movement implementation is deliberately bounded:

- direct movement toward the selected target centroid;
- deterministic battlefield clamping;
- deterministic nearby endpoint fallback when another living combatant occupies the destination;
- movement duration derived from distance and effective speed;
- no browser-authored coordinates.

### Replay authority

New replays read deployment coordinates, movement events, and spatial technique metadata directly
from the immutable event stream. Technique-name inference remains only as a compatibility fallback
for older stored battles.

## Deferred work

At acceptance time this decision did not yet introduce:

- overlapping or continuous initiative scheduling;
- full pathfinding around multiple occupied tiles;
- projectile travel;
- cast-start, cast-complete, interruption, or recovery locks;
- tactic utility scoring independent of the temporary target-preference adapter.

ADR 0053 delivers sequential tick paths, reservations, range checks, geometric target collection, and
cast/recovery timeline advancement. The remaining capabilities require further versioned domain work.

## Consequences

- Large-roster AoE no longer scales without a target cap.
- Resolver, persistence, and replay share one versioned spatial description.
- A 4v16 battle still contains all twenty simultaneous combatants.
- Existing battles remain replayable through the legacy presentation fallback.
- Movement now affects authoritative final coordinates and event order, but not yet target legality or
  damage geometry.
- Module identity advances to `0.53.0-spatial-technique-profiles`; schema remains 49.
