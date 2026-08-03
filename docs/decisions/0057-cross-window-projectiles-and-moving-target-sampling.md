# ADR 0057 — Cross-window projectiles and moving-target sampling

## Status

Accepted — 2026-08-02.

## Context

ADR 0056 gave ranged techniques an authoritative launch, travel, collision, and impact lifecycle. The
projectile path was still resolved against positions captured when the cast started, and every round
drained all pending actions before another movement window could open. That made the event model
accurate for stationary targets but prevented a combatant from entering or leaving a projectile path
after launch.

The auto-battler needs one shared simulation clock where some combatants can recover and move again
while slower casts or projectiles remain pending.

## Decision

### Per-combatant readiness

Every mutable combatant owns `readyAtTick`.

- A cast reserves the actor until its authoritative recovery tick.
- A combatant without a legal action advances to the next tick rather than repeating indefinitely in
  the same instant.
- A recovering combatant does not enter the next movement planner and emits a bounded
  `combatant_waited` event with reason `recovering`.
- Other ready combatants may begin a later movement window while that actor is still casting, flying a
  projectile, or recovering.

### Projectile travel steps

A projectile keeps its full deterministic launch-time line, but collision is no longer decided at
cast creation. Each path step becomes an independently scheduled lifecycle phase.

At every projectile tick the resolver:

1. restores each combatant's authoritative position for that tick from movement reservations;
2. evaluates living eligible collision candidates in stable ID order;
3. applies the configured collision radius;
4. resolves immediately on the first collision or at the final path step.

This allows a combatant that was outside the line at launch to intercept later, and allows an intended
target to leave the destination before impact.

### Shared tick ordering

Within a tick, pending lifecycle work uses:

1. instant impact;
2. projectile launch;
3. projectile travel step and collision sampling;
4. recovery completion;
5. stable action ID.

Movement windows are planned before pending lifecycle events are drained through their completion
tick, so projectile sampling can read every reserved movement position in the interval.

### Scheduled versus actual impact

`cast_started` retains the maximum launch-time impact estimate. A moving interceptor may cause the
actual `projectile_collided`, `projectile_impacted`, and `technique_used` tick to occur earlier. Recovery
continues to use the original bounded reservation, avoiding action-time rewrites after an early
interception.

### Replay

The replay finds movement events overlapping the projectile interval and reconstructs combatant
positions at launch and impact ticks. The projectile beat therefore shows the moving interceptor at
the collision position and marks all overlapping movers as active.

## Deferred work

- movement path truncation after a combatant is defeated mid-window;
- dynamic replanning around newly defeated or displaced units;
- terrain, walls, and authoritative line of sight;
- homing or continuously retargeting projectiles;
- projectile destruction, reflection, and projectile-versus-projectile collision;
- one fully continuous initiative queue without round labels.

## Consequences

- Pending projectiles can cross later movement windows.
- Different combatants can act at different recovery ticks.
- Moving units can enter or leave a projectile line after launch.
- Event JSON remains compatible with schema 49.
- Module identity advances to `0.58.0-moving-projectile-sampling`.
