# ADR 0065 — Terrain material, armour, mass, and resistance

## Status

Accepted.

## Context

Terrain durability previously treated every destructible obstacle identically. Structural attacks
need readable strengths and weaknesses without reusing combatant Defence or introducing hidden
randomness.

## Decision

1. Obstacles may expose a material class: `organic`, `mineral`, `constructed`, or `energy`.
2. Obstacles may expose an armour class: `fragile`, `standard`, `reinforced`, or `fortified`.
3. Armour classes absorb 0, 75, 175, or 300 flat structural damage respectively.
4. `damage_obstacle` may expose flat armour penetration from 0 to 1000.
5. Structural attacks and obstacles may expose up to eight stable `structural.*` tags.
6. Every matching resistance tag reduces post-armour damage by 20%, capped at 60% total.
7. At least one structural damage is preserved whenever a destructible obstacle is hit.
8. Obstacle mass is persisted as positive milli-units. It does not reduce damage in this phase and
   is reserved for authoritative collision and wall-impact calculations.
9. `terrain_damaged` records raw damage, armour absorption, resistance basis points, matching tags,
   resolved damage, and durability damage.
10. Legacy obstacles without the new fields decode as unclassified, fragile, massless replay data
    with no structural resistances.

## Structural formula

```text
raw = effective Attack × power / stat scale
armour absorbed = min(raw - 1, max(0, armour - penetration))
post armour = max(1, raw - armour absorbed)
resistance = min(60%, matching tags × 20%)
resolved = max(1, floor(post armour × (1 - resistance)))
durability damage = min(resolved, current durability)
```

## Canonical activation

- Unstable Ground is `mineral / reinforced`, has mass 1800, and resists
  `structural.piercing`.
- Faultline Wave has 100 armour penetration and the `structural.seismic` tag.
- Static signal reefs are `mineral / fortified`, mass 5000, and expose seismic and piercing
  resistance metadata while remaining indestructible.

## Compatibility

- The module identity advances to `0.66.0-terrain-material-resistance`.
- Database schema remains 49 because terrain metadata and damage breakdowns live in immutable JSON
  payloads and snapshots.

## Consequences

- Structural techniques can now have explicit terrain matchups.
- Replay can explain why displayed damage differs from raw structural power.
- Mass is available for the next collision-damage phase without changing stored terrain again.
- Material-specific visual effects, repair affinity, collision damage, and capability immunity remain
  future work.
