# ADR 0012 — Deterministic Rookie route selection

- Status: Accepted
- Date: 2026-07-24
- Scope: DR-0342

## Context

Pollen can now satisfy complete Cinderlyn and Mirebit requirement sets. Both routes may become ready
from the same history, so selecting a Rookie form must be deterministic, server-authoritative, and
stable across reconnects and command retries. The browser must not receive exact scores, thresholds,
weights, or enough raw evidence to reproduce the decision.

## Decision

The server evaluates every candidate route from one immutable metric snapshot. It considers only
routes whose hard gates and resonance thresholds pass, then orders them by:

1. higher resonance score;
2. higher content-declared route priority;
3. lexicographically smaller stable route key.

The selector records no random roll and has no client-provided preference. `evolve_partner` accepts a
route key only when it still matches the route selected from the current transaction snapshot. A
stale or forged route is rejected.

The caller-scoped route view exposes only target copy, safe resonance state, maturity timestamp, and
which route is currently selected. `my_active_partner` exposes the selected target only after a route
has reached resonance. Exact evaluation details remain server-only.

The same `pet_id`, ownership, care state, release, and ruleset continue into the Rookie form. Form
history closes Pollen and appends either Cinderlyn or Mirebit with the selected route and requirement
set. Repeating the same command remains idempotent.

## Time handling

Views do not authorize evolution. They expose the server-derived maturity timestamp for display.
The reducer re-evaluates maturity using the actual SpaceTimeDB transaction timestamp before applying
the transition.

## Consequences

- Cinderlyn and Mirebit can coexist without a random or client-selected branch.
- Additional legitimate actions may change the selected route until evolution is committed.
- The same evidence snapshot always produces the same result.
- Future multi-route families can reuse the pure selector and stable tie-break chain.

