# ADR 0007 — First random-event trigger and audit boundary

## Status

Accepted for DR-0334.

## Context

The first random-event catalog needs an authoritative trigger that cannot be farmed by refreshing,
reconnecting, or repeatedly opening Habitat. DR-0334 owns catalog eligibility, weighted selection,
provenance, and selection evidence. DR-0335 will own offered event instances, legal choices,
deadlines, defaults, and player-facing restoration.

## Decision

The first executable selection boundary is a successful partner form transition. For the G3 slice,
the selection runs transactionally after Blinkseed enters Pollen through `evolve_partner`.

The browser does not call a roll reducer and never submits an event key. The reducer injects its
server random source into the pure selection engine, then persists:

- the trigger reason and idempotent trigger reference;
- the selected catalog and definition versions;
- the complete eligible definition set;
- the origin line and active form sequence;
- the scope roll and event roll with their total weights;
- the selected primary scope and event key.

Selection evidence is private. DR-0334 does not expose or resolve the selected event. DR-0335 will
materialize an offered or automatic event instance from the persisted selection without rerolling.

Reconnect performs migration-safe provenance backfill only. It never selects an event.

## Consequences

- refreshing or reconnecting cannot create a new roll;
- retrying the evolution command cannot duplicate selection evidence;
- one durable selection can be audited before choices and outcomes are implemented;
- future authoritative triggers can reuse the same engine and ledger contract;
- G3 can prove universal, origin-line, and species definitions coexist without prematurely adding
  pending-event UX or outcome mutation.
