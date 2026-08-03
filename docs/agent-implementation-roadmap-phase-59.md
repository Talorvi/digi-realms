# Phase 59 — Utility AI and adaptive battlefields

## Goal

Replace first-match technique selection with deterministic role-aware utility scoring and give every
new team battle a roster-sized authoritative battlefield without scaling technique parameters.

## Delivered scope

1. Added ten behavior profiles and profile-specific action weights to the pure team-combat resolver.
2. Evaluated every legal and useful loadout plan instead of selecting the first available entry.
3. Added predicted damage, defeat, healing urgency, barrier, cleanse, buff, disruption, terrain,
   mobility, area, resource, cast, and recovery scoring.
4. Preserved team tactics as target preferences and strategy order as a deterministic tie-breaker.
5. Added canonical behavior profiles to all fourteen Pulseglass capability records.
6. Added behavior profile and utility score evidence to immutable cast and technique events.
7. Added Compact 9×7, Standard 12×9, Large 14×11, and Horde 16×13 battlefield profiles.
8. Added roster-based battlefield selection, profile-specific deployments, and obstacle templates.
9. Snapshot battlefield dimensions in the opening event, rules snapshot, and result snapshot.
10. Made team replay scale units, obstacles, fields, movement, and projectiles from the stored map.
11. Preserved Standard fallback for old replays and direct resolver callers.
12. Advanced team combat content rules to
    `combat-team-2-utility-ai-adaptive-battlefields` without changing schema 49.

## Follow-up implementation sequence

1. Tune utility weights through the complete species combat matrix and real player loadouts.
2. Add richer threat evidence such as incoming casts and focus pressure when guardian interception
   techniques can consume it authoritatively.
3. Introduce behavior profiles for non-Pulseglass families only when they enter team combat.
4. Keep combatant-to-combatant impact damage as a separate future phase.

## Verification path

- a support profile heals an injured ally even when an attack appears first in loadout order;
- the same loadout under a striker profile selects the offensive action;
- healthy support falls back to an attack;
- utility score and profile are stored in immutable action events;
- 1v1, 4v4, 4v8, and 4v16 select Compact, Standard, Large, and Horde respectively;
- old snapshots without battlefield metadata remain Standard;
- ranges and movement parameters remain unchanged across map profiles;
- content validation, domain tests, web replay tests, module build, full verification, and team-combat
  cross-stack smoke pass.
