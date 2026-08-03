# G39 — Runtime battle sprite pipeline

STATUS: VERIFIED LOCALLY AND ON ISOLATED MAINCLOUD DESKTOP AND MOBILE

## Required player path

1. The player opens an immutable replay.
2. The replay immediately resolves stable player and opponent sprite profiles.
3. The replay lazy-loads only the atlas profiles selected for its combatants.
4. The sprite uses pose-specific frame count, timing, and loop behaviour.
5. Camera and impact presentation can read stable hit and projectile anchors.
6. A failed or delayed atlas load leaves a readable silhouette instead of a broken image.
7. Reloading selects the same profile and anchors.

## Pass criteria

- no eager static imports of all temporary battle atlases remain in the sprite catalog;
- each profile declares frame geometry, pose animation metadata, scale, shadow, and three anchors;
- loaded atlas promises are cached by stable profile key;
- unknown opponents resolve deterministically;
- reduced motion still bounds sprite animation to one iteration;
- production build emits separate dynamic modules for each temporary atlas;
- desktop and mobile smoke verify Cinderlyn's temporary `mosscap` profile is loaded;
- cross-stack replay verifies `acting`, hit anchor `0.5,0.46`, and projectile anchor `0.7,0.38`;
- replay smoke is independent of current local sleep time and early evolution scheduler timing;
- full repository verification passes on the isolated commit.

## Asset boundary

G39 delivers the runtime pipeline, not canonical Pulseglass sprite art. The fungal atlases remain
explicit temporary previews. Canonical species atlases are the next asset-production dependency and
can be installed profile by profile through this contract.
