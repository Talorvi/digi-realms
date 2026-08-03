# ADR 0054 — Overlapping casts and authoritative interruptions

## Status

Accepted — 2026-08-02.

## Context

ADR 0053 introduced a ten-ticks-per-second timeline, but each unit still completed movement, cast,
impact, and recovery before the next unit began its action. Cast ticks were descriptive rather than
an opportunity for another combatant to react.

The battlefield needs visible and mechanically meaningful preparation windows before projectiles,
terrain blockers, and fully concurrent movement can be introduced.

## Decision

### Explicit cast lifecycle

Team combat now records four separate lifecycle stages:

- `cast_started` — energy and cooldown are committed;
- `technique_used` — the authoritative impact is resolved;
- `cast_interrupted` — the pending impact is cancelled;
- `recovery_completed` — the actor becomes available after the declared recovery window.

Every cast owns a stable `actionId`. The cast-start event records the intended targets, primary
target, aim point, canonical spatial profile, start tick, impact tick, and recovery-completion tick.

### Overlapping cast windows

Movement remains serialized in initiative order, but an actor no longer blocks the entire timeline
until impact and recovery. After movement finishes, the cast is scheduled and the next actor may
begin its own movement and cast one tick later.

Pending impacts are resolved in this deterministic order:

1. lower impact tick;
2. impact before recovery at the same tick;
3. stable `actionId` ordering.

This allows a later, shorter cast to resolve before an earlier, longer cast.

### Interruptions

Status definitions may declare `interruptsCasting: true`. The first production status with this
property is `status.staggered`.

An active cast is interrupted when:

- its actor is defeated before impact;
- an interrupting status is applied before or at its impact tick;
- its locked spatial target no longer exists at impact.

An interruption cancels the impact and all technique effects. Energy is not refunded and cooldown is
not reverted. Recovery still completes at the originally scheduled tick, with the recovery event
marked as interrupted.

### Impact-time authority

Target geometry is evaluated again at impact. Ground and directional techniques preserve their
locked aim point. Unit-targeted techniques continue to follow their selected living target through
the existing spatial finalization rules.

### Replay behavior

The 2.5D replay displays cast preparation as a separate telegraph beat, interruption as a separate
beat, impact as the existing action beat, and recovery as a short readiness beat. Older event streams
without lifecycle events remain supported.

## Consequences

- Cast time becomes a real balance lever rather than presentation metadata.
- Fast control techniques can counter slow high-impact techniques.
- Energy commitment is visible before impact.
- Immutable events explain why a technique never produced an impact.
- The event count of newly resolved battles increases.
- Existing schema-49 rows require no migration because the lifecycle is persisted in event JSON.
- Movement is still serialized and cannot yet be interrupted mid-path.
- Module identity advances to `0.55.0-cast-interruptions`; schema remains 49.

## Deferred work

- fully concurrent movement and cast starts;
- interruption during an in-progress movement path;
- projectiles and travel time;
- terrain blockers and line of sight;
- knockback, pull, dash, and forced displacement;
- immunity, concentration, and uninterruptible cast tags;
- partial energy refunds or cooldown rules for specific techniques.
