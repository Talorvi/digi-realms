# ADR 0043 — Typed recurring offline Care Mistakes

## Status

Accepted — 2026-07-31.

## Context

The first V-Pet care slice counted only one hunger or strength mistake per depletion episode and required
the player to replenish the stat before another episode could exist. The count carried no cause, response
streak, or recovery history. This made long offline neglect too forgiving and limited evolution content to
a single aggregate number.

Care mistakes must remain understandable: a bad environment, illness, injury, or failed battle is not by
itself a care mistake. A mistake exists only after the partner communicates a concrete need and its
authoritative response window expires.

## Decision

- Care Mistakes are generated only by expired calls with `canGenerateCareMistake = true`.
- The production mistake kinds are `hunger`, `exhaustion`, and `sleep_preparation`.
- Environment state never generates Care Mistakes. It continues to affect comfort, biological ageing,
  affinities, evolution evidence, and other environment-owned systems.
- Hunger and exhaustion calls use ten-minute production grace windows.
- An unresolved hunger or exhaustion need repeats after one active hour, up to three mistakes in one
  sixteen-hour active window.
- Calls are scheduled and reconciled by the server. Expiry and recurrence continue while no client is
  connected.
- Daily rest pauses hunger and exhaustion. It does not erase them or retroactively forgive an expired
  daytime call.
- Prepare for sleep opens during the final two active hours, resolves only through the explicit
  `routine.prepare_for_sleep` action, and expires at the scheduled rest boundary.
- Exhaustion is distinct from hunger. It can be resolved by a restorative configured meal or Prepare for
  sleep; arbitrary food does not satisfy it.
- Every mistake creates an immutable event containing its kind, severity, source call, need value at
  expiry, Condition Hearts before/after, total count, streak, and timestamp.
- Every form stores typed counts, current and longest mistake streaks, timely responses since the last
  mistake, recovered-care-pattern count, and the start of the current stable-care window.
- Resolving a care-critical call breaks the current mistake streak and records one recovery when a
  non-zero streak is corrected.
- Maximum Condition Hearts are content-driven by stage with optional species overrides.
- Evolution metrics expose aggregate and typed mistake counts, streaks, responses, and recovered care
  patterns. Recovery may contribute to adaptive routes, but it does not erase the original mistake.

## Migration

- Schema 46 appends defaulted columns to the schema-44 care-call and V-Pet tables without reordering old
  columns.
- Existing calls are normalized from their stable definition keys before resolution or expiry.
- Existing Condition Hearts and total mistakes are preserved; typed counts are derived where old event
  evidence permits.
- Daily routine and rest rows are backfilled by the schema-45 reconciliation path.
- No immutable Care Mistake event is invented retroactively.

## Consequences

- Closing the browser is not a way to avoid care consequences.
- One prolonged neglect episode can matter, but the active-window cap prevents unbounded punishment.
- The UI can explain exactly why a heart was lost and whether the care pattern later improved.
- Species and evolution routes can react to biological care history rather than only a generic total.
- Notifications can be added later without changing the authoritative timing model.
