# ADR 0009: Random-event outcome application

- Status: Accepted
- Date: 2026-07-24

## Context

ADR 0008 freezes a random-event definition into a durable instance and legal-choice snapshot, but
intentionally stops before mutating gameplay state. DR-0336 needs to execute bounded effects without
letting event reducers bypass the invariants, revisions, diminishing returns, ownership checks, or
idempotency rules of the affected gameplay domain.

Event content can also change after an interaction is offered. Reading outcomes from the current
catalog at resolution time would make an already offered choice mutable and would prevent reliable
historical audit. Conversely, materializing new outcomes for schema-9 pending events during migration
would silently attach effects that did not exist when those interactions were offered.

## Decision

Each schema-10 event instance snapshots every outcome for its automatic result or legal choices into
private `random_event_instance_outcome` rows. Resolution reads only that immutable snapshot. The
current catalog is never consulted to reconstruct an offered event's effects.

Supported G3 operators are:

- journal observation and research clue;
- bounded care delta;
- versioned personality impulse;
- versioned bond event;
- versioned environment exposure;
- bounded form-scoped evolution evidence;
- bounded form-scoped growth-timing delta.

Item grants, health conditions, injuries, and lifespan changes remain typed but inactive. Content
validation and runtime validation both reject them until their owning domains define the required
invariants.

An event outcome is applied by an adapter that delegates calculation to the owning domain. Care uses
the care snapshot rules, personality and environment retain deterministic diminishing returns, bond
uses its versioned event table, and evolution/growth use explicit bounded-delta functions. The random
event layer coordinates the transaction but does not become the owner of those rules.

Every applied snapshot creates one private `random_event_outcome_evidence` row keyed uniquely by the
snapshot outcome ID. It records the instance, event and definition version, selected choice,
resolution source, owning state domain, revision before and after, timestamp, and pinned release and
ruleset. Owner-domain event rows remain the detailed source of truth. Replaying a resolution or
reconnecting cannot apply an outcome twice.

Growth timing stores a signed adjustment to elapsed time for the current form. A positive delta moves
the form closer to its future maturity threshold; a negative delta lengthens the phase. One outcome
is limited to 3,600 seconds and the current-form cumulative adjustment is limited to 86,400 seconds.
Evolution evidence is form-scoped, limited to 100 points per event and clamped to -1,000 through
1,000 per evidence key. DR-0340 and later route evaluation may consume these private states.

The public `my_random_event_outcomes` view exposes only safe summaries, operator category, owning
domain, resulting revision, and timestamp for the active partner's latest event. It does not expose
hidden evidence keys, raw deltas, route interpretation, or private state.

Schema-9 instances are preserved during migration with their choices but receive no retroactive
outcome snapshots. They can be resolved or dismissed as legacy no-op interactions. New effects begin
only with instances materialized by schema 10.

## Consequences

- Offered interactions remain deterministic even after content releases change.
- Outcome retries are transactionally idempotent across both generic and owner-domain ledgers.
- Domain-specific balance rules remain outside the event lifecycle reducer.
- Public reload restoration can explain lasting effects without exposing route strategy.
- Schema 10 adds private tables for outcome snapshots, generic evidence, journal/research records,
  growth timing, and evolution evidence plus one caller-scoped public view.
- Future capabilities must explicitly activate their operator and provide an owner-domain adapter;
  adding an operator to JSON alone cannot enable it.
