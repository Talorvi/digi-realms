# ADR 0049 — Authoritative persistent battlefields

## Status

Accepted — 2026-08-01.

## Context

The shared technique catalog already defined battlefield techniques such as Wildfire Front, High
Tide, Stormfront, Unstable Ground, Overgrowth, and Miasma Basin. The original rich-combat slice did
not compile `set_field`, so those techniques could not participate in deterministic battles. A
client-only visual interpretation would make the arena attractive, but it would not provide a stable
source for duration, replacement, replay, reconnect, or future combat interactions.

Digital Realms requires randomness, costs, outcomes, and time progression to remain authoritative and
versioned. A battlefield is part of battle state even when its first release changes presentation
only.

## Decision

- Rich combat owns at most one active battlefield at a time.
- The active field contains a stable field key, remaining rounds, and the stable technique key that
  created it.
- `set_field` is a reusable rich-combat effect compiled from canonical technique content.
- Applying a field emits an immutable `field_changed` event with one of these transitions:
  `set`, `refreshed`, or `replaced`.
- Round-end processing decrements field duration and emits `advanced` or `expired`.
- Replacing a field is explicit; fields are not stacked or merged implicitly.
- The complete deterministic battle result includes the final active field, while the existing
  caller-scoped event table persists every transition for replay.
- The browser reconstructs the field only from persisted `field_changed` events. It does not infer
  duration from a technique name, run its own round timer, or decide replacement.
- Field presentation may vary by client version without changing the persisted combat result.
- G38 does not assign mechanical bonuses or penalties to field keys. Those interactions require a
  separately versioned balance decision and domain implementation.
- The feature uses existing JSON snapshots and event rows. SpaceTimeDB schema 49 remains unchanged.

## Consequences

- Replays and reconnects reproduce the same battlefield state and remaining duration.
- Future field mechanics have a server-authoritative state foundation and cannot be hidden inside UI
  effects.
- A field-only technique may currently spend energy without directly changing damage or statistics;
  this is an explicit balance boundary rather than client-side missing logic.
- Only one field can be active in 1v1 rich combat. Multiple simultaneous fields, side-owned fields,
  and team-battle field interactions remain future decisions.
- The rich combat catalog and ruleset advance to `shared-rich-effects-2` and
  `combat-rich-effects-2`; module identity advances to `0.51.0-persistent-battlefields`.
