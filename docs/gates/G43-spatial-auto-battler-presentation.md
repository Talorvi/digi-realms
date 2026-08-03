# G43 — Spatial auto-battler presentation

## Gate statement

The project may claim G43 only when bounded team replay is presented as one compact 2.5D battlefield,
predefined tactical intent replaces editable per-unit target controls, and every spatial decision is
clearly separated from authoritative battle resolution.

## Acceptance criteria

- A four-partner roster is assigned deterministic fallback positions in a four-lane, two-rank zone.
- A sixteen-unit opposing roster remains simultaneously visible in deterministic additional ranks.
- Action beats can persistently move the acting combatant toward the technique's presentation range.
- Single, circle, cone, line, ring, and battlefield technique areas are visibly distinguishable.
- Technique affordances expose range and target-cap information when available.
- Runtime battle sprites have a compact battlefield mode.
- The team setup offers predefined tactics instead of one target-preference select per partner.
- Reduced-motion behavior remains supported.
- Existing immutable team outcomes and stored event payloads are unchanged.
- Automated tests cover spatial placement, movement, AoE bounds, tactic compilation, and replay state.

## Non-claims

Passing G43 does not mean that movement, collision, range legality, AoE target collection, or tactic
utility scoring is authoritative. Those systems require a later domain gate.
