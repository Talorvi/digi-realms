# ADR 0056 — Authoritative projectile lifecycle

## Status

Accepted — 2026-08-02.

## Context

ADR 0055 introduced one collision-safe movement window shared by the whole battlefield. Ranged
single-target techniques still resolved directly at their impact tick, so cast time and projectile
travel were indistinguishable. The replay could display a ranged effect, but the immutable event
stream could not explain when the projectile launched, how long it travelled, or whether another
combatant intercepted it.

This also meant that defeating the caster and hitting the projectile were the same conceptual event.
A server-authoritative auto-battler needs a clear boundary between an interruptible cast and an
independent object already travelling through the battlefield.

## Decision

### Optional projectile profile

Canonical spatial profiles may define all three projectile fields together:

- speed in milli-tiles per tick;
- collision radius in milli-tiles;
- collision mode: `target_only` or `first_enemy`.

Profiles without those fields remain instant delivery. The first live projectile profiles are
`spatial.ranged_fast` and `spatial.ranged_heavy`. Projectile profiles are currently restricted to one
unit target and a single-target shape.

### Lifecycle boundary

Projectile actions use four distinct times:

1. cast start;
2. launch after cast ticks;
3. impact after travel ticks;
4. recovery completion after impact.

The event stream records:

- `projectile_launched`;
- `projectile_travelled`;
- `projectile_collided`;
- `projectile_impacted`;
- the existing `technique_used` impact and effect event.

`cast_started` and `technique_used` retain the actual impact tick and add an explicit `launchTick`.

### Independent projectile ownership

Before launch, defeat or an interrupting status may cancel the cast. At launch the projectile becomes
independent and the actor is removed from the active-cast interruption map. Defeating the actor after
launch does not remove the projectile or prevent its impact.

### Travel and collision

The domain builds a deterministic straight-line path from the authoritative actor position to the
planned target position. Every travel step has a tick and position. For `first_enemy`, the earliest
living opposing combatant inside projectile radius plus the standard combatant body radius receives
the collision. Stable combatant ID resolves a same-step collision tie.

An intercepted projectile applies its single-target effects to the intercepting combatant rather than
the originally intended target. If the collision target is no longer alive at impact, the projectile
still emits its impact lifecycle but applies no technique effects.

### Live activation

The bounded-team activation slice expands from ten to eleven techniques by adding Cinder Spit.
Cinderlyn receives the compatible live projectile technique in its server-generated team strategy
before the previous area fallback. This does not equip the technique into the ordinary V1 partner
loadout.

### Replay

The 2.5D replay renders launch and travel as separate projectile beats. The travel beat carries the
authoritative origin, destination, impact point, target, and interception result. Older battles without
projectile events continue to render through the existing cast and impact path.

## Deferred work

This version does not yet provide:

- targets moving while a projectile is in flight;
- projectile resolution during a later movement window;
- terrain, walls, or line-of-sight blockers;
- projectile-versus-projectile collision;
- homing, arcing, piercing, returning, or bouncing projectiles;
- projectile destruction or reflection;
- splash damage at a projectile impact point.

## Consequences

- Ranged attacks have server-owned travel time rather than replay-only animation time.
- Interception can change the authoritative target and damage recipient.
- A launched projectile survives its caster's defeat.
- Instant, melee, line, cone, circle, ring, and battlefield techniques retain their previous delivery.
- Existing schema-49 tables do not change because lifecycle data remains inside immutable event JSON.
- Module identity advances to `0.57.0-authoritative-projectiles`; schema remains 49.
