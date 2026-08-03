# Decision 0070 — Minimal battle sprite clips

## Status

Accepted.

## Context

The runtime battle pipeline represented eight semantic poses and initially assigned a separate atlas
row to nearly every pose. That contract made battle art appear to require dedicated movement,
defence, hit, dodge, victory, and defeat animations for every creature before it could be presented
cleanly. Digital Realms already uses camera motion, battlefield movement, impact effects, recoil,
filters, and unit transforms, so most of those sprite rows duplicated presentation work performed by
the renderer.

## Decision

1. Battle components retain the semantic poses `idle`, `acting`, `moving`, `defending`, `hit`,
   `dodge`, `victory`, and `defeat`.
2. A battle sprite profile requires exactly one atlas clip: `idle`.
3. A profile may additionally provide one `action` clip.
4. `acting` uses `action` when available and otherwise falls back to `idle`.
5. All other semantic poses use `idle` and receive their visual meaning from deterministic CSS
   choreography, battlefield position changes, camera direction, effects, and filters.
6. Existing seven-row preview atlases map row 0 to `idle` and row 4 to `action`; they do not need to
   be regenerated.
7. Habitat and care may continue to use walking, sleeping, eating, happy, and angry strips. Those
   states do not expand the battle runtime contract.
8. New creatures may enter battle with only an approved idle strip.
9. Dedicated battle-only hit, collision, dodge, victory, defeat, and debris atlases are not planned
   for the current production scope.

## Consequences

- The minimum battle-art requirement drops from multiple pose rows to one idle strip.
- An optional fighting strip improves action readability without blocking integration.
- Existing semantic pose logic, replay events, camera cues, and accessibility labels remain intact.
- Existing preview atlases remain compatible while future production assets can be substantially
  smaller.
- Sprite production can prioritize creature identity and a stable neutral silhouette before
  secondary animation work.

## Versioning

- This is a client presentation contract change.
- SpaceTimeDB module identity remains `0.70.0-combat-mass-reciprocal-terrain-impact`.
- Persistent schema remains version 49.
