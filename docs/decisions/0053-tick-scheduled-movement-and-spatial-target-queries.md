# ADR 0053 — Tick-scheduled movement and spatial target queries

## Status

Accepted — 2026-08-02.

## Context

ADR 0052 made technique profiles, target caps, starting coordinates, and movement endpoints
authoritative. Movement was still represented as one direct relocation, and area techniques selected a
stable capped list before the replay drew a cone, line, circle, or ring around it. The visual geometry
therefore did not yet decide who was hit.

The next step must make battlefield arrangement meaningful without replacing the established
round-based deterministic resolver with a large real-time rewrite.

## Decision

### Deterministic battle ticks

Team combat now maintains a monotonically increasing battle tick. The opening event declares ten
ticks per second. Each round stores its starting tick.

For every action:

1. AI chooses a technique and a primary aim candidate.
2. An ideal movement destination is calculated from the canonical range and movement posture.
3. Movement is divided into speed-bounded tick steps.
4. Every step reserves its battlefield position for that tick.
5. The actor reaches its final movement point or remains at the closest deterministic unblocked point.
6. Targets are collected from the final coordinates and canonical geometry.
7. The action records cast start, impact, and recovery completion ticks.
8. The next action begins after the previous recovery completes.

This is a sequential deterministic scheduler. Actions do not yet overlap in time.

### Path reservations

Movement paths use a minimum 700 milli-tile separation from living combatants and existing
reservations. When the direct interpolated step is occupied, the resolver checks a deterministic
expanding set of nearby offsets. A fallback step may remain in place rather than pass through an
occupied point.

`combatant_moved` now contains:

- start and completion ticks;
- total travelled distance;
- duration;
- the complete ordered path of tick and position pairs.

### Spatial target queries

Target membership is evaluated after movement:

- **single** checks the selected unit at the final legal range;
- **circle** collects units within the profile radius around the authoritative aim point;
- **line** projects units onto the actor-to-aim axis and checks length and half-width;
- **cone** widens from the actor toward the aim direction;
- **ring** checks inner and outer radius around the actor or aim point;
- **battlefield** preserves exceptional field/global behaviour and its explicit target cap.

The resolver evaluates possible primary targets, chooses the aim that covers the most legal targets,
then uses tactical target preference as the deterministic tie-break. The primary target remains first
inside the final capped result.

### Timeline metadata

`technique_used` records:

- primary target;
- authoritative aim position;
- cast start tick;
- impact tick;
- recovery completion tick;
- canonical spatial profile and final target IDs.

The replay uses those values for telegraph placement and action duration. Older event streams without
tick or aim metadata retain the previous deterministic fallback.

## Deferred work

This decision does not introduce:

- overlapping actions;
- continuous initiative accumulation;
- A* or navigation meshes;
- terrain obstacles or line-of-sight blockers;
- projectiles and travel time;
- cast-start and cast-interrupted event kinds;
- knockback, displacement, or forced movement;
- friendly-fire target expansion;
- target falloff based on distance from the centre of an area.

## Consequences

- Formation and lane placement now directly determine area-technique membership.
- A target cap limits only geometrically eligible units instead of selecting an arbitrary prefix.
- Movement replay can follow an exact server-owned path.
- Cast and recovery values affect the authoritative battle timeline, though they are not interruptible.
- Existing round ordering remains intact and deterministic.
- Module identity advances to `0.54.0-spatial-tick-geometry`; schema remains 49.
