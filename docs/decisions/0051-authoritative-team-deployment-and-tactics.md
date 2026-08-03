# ADR 0051 — Authoritative team deployment and predefined tactics

## Status

Accepted — 2026-08-02.

## Context

The first bounded team-combat contract asked the browser to submit one low-level target preference for
every selected partner. The Phase 38 2.5D battlefield replaced those controls with player-facing
tactics and presented a four-lane, two-rank deployment zone, but both concepts still compiled to the
older reducer payload and replay positions remained inferred from roster order.

Digital Realms should let the player choose strategic preparation rather than program individual AI
decisions. Deployment and tactical intent also need to survive challenge acceptance, reconnect, and
replay without allowing the browser to decide any battle outcome.

## Decision

- Player-controlled teams choose one stable tactic key:
  `balanced`, `focus_fire`, `break_frontline`, or `controlled_advance`.
- Every selected player partner is assigned one unique slot in a four-lane, two-rank deployment zone:
  `front_1` through `front_4` or `back_1` through `back_4`.
- Team reducers accept `tacticKey` and ordered `deploymentSlots` paired with the submitted pet IDs.
  They no longer accept browser-authored target preferences.
- The server validates tactic membership, slot membership, one slot per partner, roster ownership,
  health eligibility, and the existing four-partner bound.
- Until utility-scored spatial AI replaces the round resolver, the domain derives the compatibility
  target preference from the stable tactic and combatant ordinal.
- The team descriptor snapshot stores the tactic. Each player combatant snapshot stores the tactic
  and its deployment slot.
- The immutable `battle_started` event stores both side tactics and every available deployment slot.
- Team replay uses those persisted slots when present. Older replay events continue to use the stable
  ordinal fallback.
- Offered challenges store the complete challenger snapshots. Acceptance revalidates the current
  partners against those snapshots. Legacy offered challenges without tactic or deployment fields are
  upgraded through deterministic fallback slots and preserved targeting overrides.
- The reducer contract changes without adding or changing authoritative tables. Schema remains 49 and
  module identity advances to `0.52.0-team-deployment-tactics`.

## Consequences

- The player controls composition, initial formation, and a readable team plan, but not technique
  order, target selection, movement, or outcomes.
- PvE and consent-based PvP replay the exact preparation selected before resolution.
- Deployment data is ready for the future spatial resolver without pretending current round-based
  damage already enforces range or collision.
- Existing completed battles remain immutable and readable.
- Existing challenge rows do not require a table migration.

## Explicit non-goals

- Tick-based movement, occupancy, pathfinding, or collision.
- Range legality and spatial target queries in the authoritative resolver.
- Player-authored conditional AI rules.
- More than four player-controlled partners or hidden reserves.
