# ADR 0076 — Expedition preparation and revealed field risk

## Status

Accepted.

## Context

The first expedition timeline made route events server-authoritative and private until their reveal
time, but preparation had no mechanical role. Materials were only rewards, equipment did not exist,
and negative events could not leave a persistent health consequence. Adding those effects in Vue
would expose future outcomes and allow refresh-based rerolls.

## Decision

Expedition preparation and field risk remain authoritative in SpaceTimeDB.

- Every account receives one field ration and one field medical kit when the schema-52 state is
  first reconciled.
- Consumable provisions are removed when the expedition starts. Equipped field gear loses one
  durability in the same transaction.
- Crafting and repairs spend materials from the expedition wallet through an idempotent reducer.
- A run stores an immutable preparation snapshot. Later inventory changes cannot alter an active
  route.
- Each private timeline event stores its hazard, unmodified risk, mitigated risk, deterministic
  roll, adverse outcome, and strongest successful mitigation.
- Hazard and consequence fields remain absent from the caller projection until the event is
  revealed.
- A revealed failed hazard may apply an existing recoverable health condition or compatible minor
  injury. Expedition consequences never create a permanent wound and their care calls cannot create
  an additional Care Mistake.
- If a species has no compatible injury anatomy, the server falls back to the recoverable condition
  path instead of blocking event revelation.

## Initial preparation catalog

### Provisions

- Field rations reduce the negative-event weight and general risk and increase partner experience.
- A field medical kit substantially reduces health and injury risk.

### Equipment

- Weather cloak protects against weather hazards.
- Climbing harness protects against unstable terrain.
- Sealed sample case protects against contamination and can preserve an additional material unit.

Equipment has six durability points. Crafting creates it at full durability; later crafting actions
repair one point using the smaller repair recipe.

## Consequences

- Materials now form the first closed expedition economy loop.
- Preparation choices are meaningful without revealing the generated route.
- Negative events can influence the partner after return while reusing the existing health and
  injury treatment systems.
- Future camp upgrades, equipment tiers, species aptitudes, and region mastery can extend the same
  snapshot rather than replacing the timeline model.
