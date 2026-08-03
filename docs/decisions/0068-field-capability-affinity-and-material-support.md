# Decision 0068 — Field capability affinity and material-specific terrain support

## Status

Accepted.

## Context

Status-based resistance can partially reduce active-field damage and movement penalties, while
terrain support currently treats every material as equally easy to repair and reinforce. This does
not express biological adaptation, specialist movement, or meaningful differences between organic,
mineral, constructed, and energy terrain.

## Decision

1. Team-combat snapshots may persist a sorted, immutable capability set derived from the canonical
   species technique-capability profile.
2. Active fields may declare capability keys that grant complete periodic-damage immunity.
3. The first matching capability is recorded in the immutable field event. Matching is stable by
   lexicographic key order.
4. Active fields may declare movement-affinity capabilities and an affinity movement multiplier.
5. Matching movement affinity replaces a hostile movement penalty with the authored affinity bonus.
   Status resistance remains the fallback when no affinity matches.
6. Existing field buffs are never reduced by resistance or affinity handling.
7. Terrain repair and reinforcement use material support rules:

   | Material | Efficiency | Per-effect amount cap | Maximum durability | Maximum armour |
   | --- | ---: | ---: | ---: | --- |
   | organic | 100% | 400 | 6000 | reinforced |
   | mineral | 80% | 300 | 10000 | fortified |
   | constructed | 110% | 500 | 8000 | fortified |
   | energy | 60% | 200 | 5000 | standard |

8. Efficiency is applied before the per-effect amount cap.
9. Reinforcement cannot raise maximum durability or armour beyond the material limit.
10. Repair and reinforcement events preserve requested amount, effective amount, efficiency, amount
    limit, material class, and applicable durability or armour limits.
11. Old replay events decode with neutral material efficiency and no capability immunity metadata.
12. Schema 49 remains unchanged because capabilities and new event values are stored inside existing
    JSON snapshots.

## Canonical activation

- Species affinities and anatomy are copied from
  `technique_capabilities.pulseglass.foundation` into new team-combat snapshots.
- Unstable Ground grants movement affinity to `affinity.stone`, `burrowing`, and `heavy_frame` at
  115% movement speed.
- `burrowing` grants complete immunity to periodic damage authored by Unstable Ground if damage is
  added to that field later.
- Cooling Mist and Harmonic Lattice now resolve against mineral terrain at 80% material efficiency.

## Consequences

- Adapted species can cross matching battlefield zones without relying on temporary statuses.
- Capability immunity and status resistance remain independently auditable.
- Terrain materials now have distinct maintenance identities and bounded reinforcement ceilings.
- Material-specific energy costs, consumable resources, audio, and animations remain follow-up work.

## Versioning

- Module identity advances to `0.69.0-field-affinity-material-support`.
- Persistent schema remains version 49.
