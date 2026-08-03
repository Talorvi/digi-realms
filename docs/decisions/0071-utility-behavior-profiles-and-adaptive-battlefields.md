# Decision 0071 — Utility behavior profiles and adaptive battlefields

## Status

Accepted.

## Context

Team combat previously selected the first legal and useful technique in a combatant strategy. That
made loadout order carry most of the combat intelligence and caused support, guardian, control, and
terrain-oriented creatures to behave too similarly. The fixed 12×9 battlefield also worked well for
small teams but compressed large PvE rosters into the same space.

## Decision

1. A loadout defines the bounded techniques a combatant may use; it no longer directly determines
   the selected action through first-match order.
2. Every authoritative combatant has one canonical behavior profile. Missing profiles use
   `balanced` for old snapshots and fixtures.
3. Supported profiles are `balanced`, `support`, `guardian`, `striker`, `controller`, `artillery`,
   `skirmisher`, `terrain_specialist`, `bruiser`, and `setup_striker`.
4. The resolver evaluates every available, legal, and currently useful technique plan. It scores
   damage, predicted defeat, healing urgency, barriers, cleansing, buffs, disruption, movement,
   terrain interaction, target count, energy cost, cast time, recovery, and profile-specific weights.
5. Team tactics continue to determine target preference. Strategy order is retained only as a stable
   tie-breaker after utility score.
6. Behavior profile and chosen utility score are stored in cast and technique events so replay and
   diagnostics can explain the choice.
7. New battles select one canonical battlefield profile from roster size:

   | Profile | Roster bound | Size |
   |---|---:|---:|
   | Compact | up to 4 total and 2 per side | 9×7 |
   | Standard | up to 8 total and 4 per side | 12×9 |
   | Large | up to 14 total and 8 per side | 14×11 |
   | Horde | every larger legal roster up to 20 | 16×13 |

8. Each profile owns deployment anchors and a bounded obstacle template. Technique range, movement
   speed, unit collision radius, projectile radius, and area size do not scale with the map.
9. Battlefield dimensions are stored in `battle_started`, the result snapshot, and the rules
   snapshot. Old events without dimensions render as Standard 12×9.
10. Direct domain callers that omit a battlefield retain Standard as a compatibility fallback. Game
    reducers explicitly select the adaptive battlefield for newly created battles.

## Consequences

- Support creatures prioritize meaningful healing, cleansing, protection, and buffs but attack when
  support actions are unnecessary.
- Offensive and control profiles may choose a different technique from the same loadout under the
  same health state.
- Large PvE encounters gain space for movement, flanking, terrain, and projectile interception
  without silently changing technique balance.
- The immutable event stream exposes enough evidence to reproduce and audit the AI decision.
- Content authors assign a behavior identity alongside combat mass and capabilities.

## Versioning

- Team combat ruleset advances to `combat-team-2-utility-ai-adaptive-battlefields`.
- SpaceTimeDB table schema remains version 49.
- Module identity remains `0.70.0-combat-mass-reciprocal-terrain-impact`; the authoritative behavior
  change is versioned inside every new battle snapshot and event stream.
