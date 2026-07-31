# ADR 0046 — Universal healthy partner storage and complete clock freeze

## Status

Accepted — 2026-07-31.

## Context

The original partner Library required at least one partner to remain in a raising slot. It also
listed only the clocks that existed when schema 19 was introduced. Later systems added biological
aging, scheduled rest, recurring Care Mistakes, active training sessions, digestion, sanitation,
injuries, and additional recovery deadlines.

Players need a clear storage rule rather than a special case based on collection size: any creature
that is safe to leave unattended should be storable, and storage must never allow hidden progress or
decay.

## Decision

- Every owned living partner from Fresh onward may enter the Library when it occupies a raising slot.
- Eggs remain in the incubation flow and cannot enter partner storage.
- Storage is blocked while the partner has an active illness, health recovery, untreated injury,
  injury recovery, or non-stable mortality state.
- A permanent healed wound is historical anatomy, not an active negative status, and does not block
  storage.
- The final raised partner may enter the Library. In that case `active_partner` is removed and the
  player temporarily has zero raising partners and no focused Habitat partner.
- Returning any stored partner to raising restores focus when no focused partner exists.
- Library entry materializes authoritative state first, removes scheduled jobs, pauses evolution,
  sets biological aging to zero, and starts one auditable freeze interval.
- Library exit shifts every partner-local timestamp by the frozen duration and recreates only the
  schedules valid for the resumed state.
- The partner's daily routine uses a per-partner virtual-time offset. Storage therefore preserves the
  exact sleep/awake phase and remaining time rather than resynchronizing to wall-clock time.
- Active training expiry, Care Mistake active-window anchors, stable-care duration, health and injury
  recovery, digestion, waste aging, sanitation calls, care calls, random-event deadlines, evolution,
  mortality, biological age, and daily-rest transitions are all frozen.
- Player-global clocks and external multiplayer objects are not partner-development clocks. Account
  cooldowns and another player's challenge expiry continue normally.
- The server exposes storage eligibility and a typed block reason in the caller-scoped Library view so
  the UI can explain a rejection before submitting the command.

## Migration

- Schema 49 adds the virtual daily-routine offset and richer Library projection.
- Existing partners receive an offset of zero.
- No partner is moved automatically and no existing focus row is removed during migration.
- Existing accumulated frozen duration remains unchanged.

## Consequences

- A player may safely store the entire collection without maintaining a sacrificial active partner.
- Time in storage cannot satisfy evolution, recovery, aging, training, care, or sanitation timers.
- The Habitat can legitimately have no active partner and directs the player to the Library.
- New partner-local timed systems must integrate with the central freeze/resume path before release.
