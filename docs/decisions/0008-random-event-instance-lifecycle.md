# ADR 0008 — Random-event instance lifecycle and expiry authority

## Status

Accepted for DR-0335.

## Context

DR-0334 persists the authoritative event selection and complete eligible candidate audit, but it
does not expose or resolve the selected definition. DR-0335 must turn one selection into a durable
player-facing interaction without revealing hidden catalog weights, eligibility rules, or outcome
operators. The interaction must survive reloads, reject illegal choices, apply a safe default after a
deadline, and remain safe when a command is retried.

## Decision

Each new selection materializes exactly one private `random_event_instance`. The instance snapshots
the selected definition version and the player-facing event copy. Its legal choices are snapshotted
into private `random_event_instance_choice` rows, so later content edits cannot change an already
offered interaction.

The lifecycle is:

```text
automatic:   resolved → dismissed
choice:      offered → resolved → dismissed
timed choice: offered → resolved | expired → dismissed
```

Only the latest non-dismissed instance is projected to its owning player. A non-dismissed instance
blocks materialization of another event for the same partner. The browser receives the event copy and
legal choices only; it never receives the eligible pool, weights, rolls, hidden conditions, or outcome
definitions.

`resolve_random_event` and `dismiss_random_event` use the shared processed-command ledger. Repeating
the same command ID is a no-op, while reusing it for another reducer is rejected.

For a timed choice, the server compares its own transaction timestamp with the stored deadline. A
late request cannot choose an alternative: the server records the content-declared safe default with
resolution source `expiry_default`. Expiry is reconciled on authenticated reconnect and on every
event command. While Habitat remains connected, its countdown submits a reconciliation request at
the deadline, but the browser does not decide which late choice wins.

DR-0335 records decision resolution only. It does not apply event outcomes to care, bond,
personality, environment, growth, or evolution evidence. Those owning-domain mutations and immutable
outcome evidence belong to DR-0336.

Historical schema-8 selections are preserved during migration but are not retroactively materialized
as interactive schema-9 instances. Creating a new pending interaction from an old roll would surprise
returning players and could apply content under a lifecycle contract that did not exist when the roll
was made.

## Consequences

- reload and reconnect restore the same pending or resolved interaction without rerolling;
- illegal, cross-player, stale, and duplicate commands are rejected or idempotently ignored;
- content changes cannot mutate the legal choices of an existing instance;
- deadline authority remains server-side even when the browser initiates reconciliation;
- only one unresolved presentation competes for the partner at a time;
- DR-0336 can consume a stable resolved choice without changing selection or lifecycle semantics.
