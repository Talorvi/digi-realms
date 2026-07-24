# ADR 0010 — Pollen care calls and Cinderlyn readiness

- Status: Accepted
- Date: 2026-07-24
- Scope: DR-0340

## Context

The Cinderlyn branch is defined by outward response, reliable communication, warmth, movement, and
an increasingly open personality. Earlier requirement content referred to response consistency and
unresolved calls, but the game had no legitimate care-call lifecycle capable of producing that
evidence. Treating ordinary care buttons as implicit calls would make the route farmable and would
not distinguish timely response from unrelated activity.

The first implementation also needs a migration rule for Pollen partners created before care calls
existed. Applying historical form-entry timestamps to new deadlines would immediately expire calls
the player never had an opportunity to see.

## Decision

### Deterministic form-entry schedule

Care calls are versioned content. The G3 Pollen schedule contains two gentle calls:

1. the first is available when Pollen is entered;
2. the follow-up is available 300 seconds later;
3. each has a 300-second grace window.

Calls are persisted privately with their copy, availability, deadline, compatible resolution kinds,
resolution command, source, and pinned content versions. They are not regenerated on reload.

### Resolution boundary

One successful care or habitat command may resolve at most the oldest offered compatible call. The
same client-generated command ID is used for the care action, the care-call resolution, and its
bounded bond event. Existing processed-command protection therefore makes the complete transaction
idempotent.

Expired calls remain evidence but do not create a care mistake, stat penalty, injury, sickness, or
silent relationship loss. This foundation records response consistency without introducing punitive
absence mechanics before their dedicated design phase.

### Migration boundary

Existing Pollen partners receive their schedule lazily on the first authenticated schema-11
reconnect. The schedule anchor is that reconnect transaction, not the historical Pollen form-entry
timestamp. New Pollen partners use the real form-entry timestamp. This prevents retroactive missed
calls while keeping subsequent reloads deterministic.

### Cinderlyn requirement evaluation

`requirements.pollen.cinderlyn` is executable server content with:

- a 600-second Pollen maturity hard gate;
- an active-partner hard gate;
- a server-private resonance threshold;
- weighted evidence from response consistency, unresolved calls, bond, warmth, open expression,
  balanced food, mood, and event-derived comparison memory.

The generic evaluator owns hard-gate and threshold semantics. Content owns metrics, weights, caps,
and hints. The browser receives only:

- `forming`, `responding`, or `ready` resonance state;
- the maturity timestamp;
- answered-call progress;
- a safe recognized hint.

Raw scores, threshold values, weighted signals, private metrics, and evidence keys remain
server-only.

### Evolution remains disabled

DR-0340 recognizes Cinderlyn readiness but does not execute Pollen → Cinderlyn. The transition stays
disabled until Mirebit requirements and deterministic multi-route tie-breaking are implemented by
DR-0341 and DR-0342.

## Consequences

- Response consistency now has a legitimate, auditable source.
- Timely responses can grant bounded bond experience without turning ordinary care into a passive
  bond farm.
- Reconnect and retries cannot duplicate calls or rewards.
- Existing players are not punished by a schema migration.
- The route can be balanced through content without exposing hidden strategy data to the client.
- A later scheduler may create contextual calls, but it must preserve the same persisted lifecycle,
  idempotency, migration, and no-silent-penalty boundaries.
