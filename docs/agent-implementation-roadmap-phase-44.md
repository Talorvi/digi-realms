# Phase 44 — Authoritative projectile lifecycle

## Goal

Separate ranged cast completion from projectile travel and impact, then expose the complete lifecycle
through immutable events and the 2.5D replay.

## Delivered scope

1. Spatial profiles support optional projectile speed, radius, and collision mode.
2. Partial projectile configuration is rejected by content and domain validation.
3. Projectile profiles are restricted to one unit target in this version.
4. `spatial.ranged_fast` uses 1400 milli-tiles per tick and radius 250.
5. `spatial.ranged_heavy` uses 900 milli-tiles per tick and radius 320.
6. Both canonical ranged profiles use `first_enemy` interception.
7. Cast lifecycle distinguishes cast start, launch, impact, and recovery.
8. Projectile paths contain one authoritative position per travel tick.
9. The first enemy intersecting the path may replace the intended target.
10. Launch, travel, collision, and impact receive dedicated immutable events.
11. `technique_used` remains the authoritative effect-resolution event.
12. A projectile remains active after its caster is defeated post-launch.
13. A defeated or interrupted caster still loses the action before launch.
14. Cinder Spit joins the live bounded-team activation slice.
15. Cinderlyn's server-generated team strategy prefers the compatible projectile before its area
    fallback.
16. The ordinary partner loadout remains unchanged.
17. Replay renders launch and projectile flight as separate beats.
18. Interception is visible in narration and projectile presentation.

## Deterministic ordering

Pending lifecycle phases are ordered by:

1. tick;
2. technique impact;
3. projectile launch;
4. recovery;
5. stable action ID.

This allows an impact occurring at the same tick to interrupt a cast before its launch when the impact
phase resolves first.

## Compatibility

- Instant profiles have `launchTick === impactTick`.
- Projectile profiles have `impactTick > launchTick`.
- Older event streams without `launchTick` use their impact tick as the replay cast boundary.
- Older battles are never recalculated.
- Event persistence uses the existing JSON envelope.
- Schema remains 49.

## Follow-up implementation sequence

1. Cross-window projectile travel and moving-target sampling are delivered in Phase 45.
2. Interrupt and replan movement after defeat or forced displacement.
3. Add terrain blockers and authoritative line-of-sight.
4. Add piercing, splash, homing, and arcing projectile variants.
5. Add projectile destruction, reflection, and deflection.
6. Replace target-preference compatibility with tactic utility scoring.

## Verification path

- content validation for complete projectile profile triples;
- first-enemy interception domain test;
- launched-projectile-survives-caster-defeat test;
- canonical Cinder Spit lifecycle test;
- projectile replay launch and intercepted-travel test;
- full repository verification;
- schema-49 migration smoke from `0.56.0-concurrent-movement-windows` to
  `0.57.0-authoritative-projectiles`;
- Maincloud persisted PvE and consent-gated PvP smoke with projectile event assertions.
