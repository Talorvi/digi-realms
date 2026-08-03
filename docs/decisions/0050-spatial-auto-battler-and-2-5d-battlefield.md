# ADR 0050 — Spatial auto-battler and 2.5D battlefield

## Status

Accepted — 2026-08-02.

## Context

Bounded team combat already resolves every living combatant simultaneously and persists an immutable
event stream, but its first replay presented each participant as a separate card. Players could also
choose a low-level single-target preference for every partner. That exposed implementation detail
instead of the intended fantasy of preparing a team and watching trained creatures execute a plan.

The next combat direction requires movement, range, bounded areas of effect, deployment, and readable
large-roster presentation. Full 3D would multiply asset, camera, animation, collision, and device
requirements. A flat top-down view would be clear, but it would underuse the existing side-view pixel
sprites and make creature scale less expressive.

## Decision

### Player responsibility

Before a team battle the player chooses:

- one to four partners;
- four equipped techniques per partner through the existing loadout system;
- a starting deployment inside a future four-column by two-rank deployment zone;
- one predefined team tactic.

The player does not configure technique order, per-technique conditions, individual target
preferences, movement paths, or cast timing. Combat AI derives those decisions from the selected
tactic, current battlefield state, technique metadata, and deterministic tie-break rules.

The first UI slice replaces editable per-partner target controls with four predefined tactical
intents: Balanced, Focus Fire, Break Frontline, and Controlled Advance. Until the authoritative
spatial resolver is introduced, those intents compile into the existing bounded target-preference
contract. That compatibility adapter is transitional and must not become the final tactical model.

### Battlefield presentation

- Team combat uses a 2.5D presentation: a top-down tactical plane rendered with depth scaling,
  perspective, shadows, and side-facing pixel sprites.
- The first presentation grid is twelve by nine logical tiles.
- Ordinary player deployment occupies a four-lane by two-rank zone on the player's edge.
- Asymmetric PvE may occupy additional deterministic ranks so every active participant remains
  visible; no combatant becomes a reserve or wave.
- Creature rendering uses compact runtime sprites rather than large portrait cards.
- Technique presentation uses simple geometric telegraphs: single, circle, cone, line, ring, or full
  battlefield. Expensive bespoke VFX are not required for tactical readability.

### Technique spatial contract

The authoritative technique model will gain versioned spatial metadata:

- minimum and maximum range;
- target origin: self, unit, tile, or direction;
- area shape and dimensions;
- maximum target count;
- cast time and recovery time;
- projectile speed when applicable;
- line-of-sight and friendly-fire rules;
- movement posture such as engage, hold, or kite.

Local and large AoE must have bounded dimensions and target caps. Battlefield techniques create
persistent areas or change field state. True global techniques remain exceptional and require high
energy, long cooldowns, visible telegraphing, and interruptibility in the future real-time resolver.

### Authority boundary

The G43 replay slice originally derived deterministic presentation positions from the existing
immutable team event stream. ADR 0052 replaces that temporary authority boundary for new team
battles: canonical profiles, target caps, deployment coordinates, movement events, and final
coordinates are now server-owned. They still do not yet determine geometric target membership or
damage falloff.

Full occupancy reservations, pathfinding, range legality, AoE target collection, tactic scoring, and
cast interruption require further versioned domain and module implementation. The browser must never
decide those outcomes.

## Consequences

- Team battles read as one tactical encounter rather than two collections of cards.
- Existing 4v16 simultaneous combat remains representable without waves.
- Compact sprites and geometric effects reduce the asset burden while keeping techniques legible.
- The presentation can evolve immediately without rewriting stored battles.
- The original suffix-based replay catalog remains only as a fallback for older event streams.
- Canonical spatial profiles and the first authoritative movement slice are delivered by ADR 0052.
