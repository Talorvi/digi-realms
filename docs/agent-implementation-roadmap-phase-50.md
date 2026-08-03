# Phase 50 — Dynamic terrain lifecycle

## Goal

Turn authored battlefield fields into temporary authoritative obstacles that can be created,
refreshed, destroyed, expired, persisted as immutable events, and reconstructed by replay.

## Delivered scope

1. Added `create_obstacle` and `destroy_obstacle` domain effects.
2. Added `clear_field` to shared technique authoring.
3. Compiled `set_field` through server-owned field obstacle profiles.
4. Added stable dynamic obstacle IDs derived from action and effect ordinal.
5. Added deterministic legal-position search for newly created terrain.
6. Prevented terrain creation inside living combatants, existing cover, or battlefield bounds.
7. Added same-actor field refresh semantics.
8. Added bounded replacement when the sixteen-obstacle limit is reached.
9. Added explicit destruction of nearest matching dynamic terrain.
10. Added authored round expiry.
11. Added immutable `terrain_created` and `terrain_removed` events.
12. Added terrain-triggered movement replanning with preserved path prefixes.
13. Made replay obstacle state vary per beat.
14. Activated canonical Unstable Ground as the twelfth bounded-team technique.
15. Added domain, content, contract, replay, migration, and cross-stack coverage.

## Follow-up implementation sequence

1. Completed in Phase 51: terrain durability and heavy-technique structural damage.
2. Add field-specific periodic effects and movement modifiers.
3. Add collision damage and wall impacts.
4. Add bounded polygonal blockers or a navigation graph if circular terrain becomes insufficient.
5. Add splash, piercing, homing, and arcing projectiles.
6. Replace target-preference compatibility with tactic utility scoring.

## Verification path

- create terrain without combatant accuracy rolls;
- refresh and expiry preserve immutable history;
- explicit clear removes only matching dynamic terrain;
- cross-window projectile terrain creation replans active movers at the impact tick;
- replay adds and removes the obstacle at the exact lifecycle beats;
- canonical Unstable Ground compiles and executes with no combatant targets;
- full repository verification;
- schema-49 migration smoke from `0.62.0-static-terrain-line-of-sight` to
  `0.63.0-dynamic-terrain-lifecycle`;
- two-pass desktop/mobile Maincloud PvE/PvP smoke.
