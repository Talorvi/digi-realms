# Phase 58 — Minimal battle sprite clips

## Goal

Reduce the current battle-art requirement to one required idle clip and one optional action clip
while preserving semantic replay poses, camera direction, effects, and deterministic presentation.

## Delivered scope

1. Added the explicit `BattleSpriteClip` contract with `idle` and `action`.
2. Made idle the only required atlas animation.
3. Made action optional with deterministic fallback to idle.
4. Mapped acting to action and every other semantic battle pose to idle.
5. Preserved movement, defence, hit, dodge, victory, and defeat through existing CSS choreography.
6. Added `data-sprite-clip` diagnostics without removing semantic `data-sprite-pose` output.
7. Adapted existing seven-row fungal previews through rows 0 and 4 without modifying binary assets.
8. Updated sprite-production documentation to prohibit unnecessary battle-only pose sheets.
9. Explicitly deferred collision poses, debris atlases, material audio samples, repair resources,
   repair costs, and temporary mass-changing statuses.
10. Preserved module `0.70.0-combat-mass-reciprocal-terrain-impact` and schema 49.

## Follow-up implementation sequence

1. Produce final species-specific idle strips as canonical creature art becomes approved.
2. Add the optional fighting/action strip only where the idle-plus-CSS presentation is insufficient.
3. Replace temporary fungal profile mappings one species at a time without changing replay logic.

## Verification path

- every semantic battle pose resolves to no more than two atlas clips;
- idle-only profiles resolve acting safely through idle fallback;
- existing preview atlas rows remain stable;
- semantic pose diagnostics remain available for E2E and accessibility checks;
- action clip selection is visible in cross-stack replay smoke;
- web typecheck, tests, build, server-private check, and full repository verification pass.
