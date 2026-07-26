# ADR 0024 — Shared restraint Champion and source provenance

## Status

Accepted.

## Context

Schema 22 established one specialist Champion for each Rookie source and one shared recovery fallback.
The canonical Pulseglass manifest also defines Veilwing as a positive Champion reachable from both
Cinderlyn and Mirebit through sensory training, concealment, protection, and restraint.

A shared positive route must not erase its source, override a completed source-specialist route, or
turn Champion evolution into a final player menu. Cinderlyn and Mirebit need separate requirement
sets and immutable source snapshots even though both transitions converge on one species.

## Decision

1. `route.cinderlyn.veilwing` and `route.mirebit.veilwing` use separate requirement sets and converge
   on `species.veilwing`.
2. Both Veilwing routes use priority `90`. Rampartusk remains `100`, Tidecoil remains `110`, and
   Patchmire remains the priority-`0` recovery fallback.
3. Veilwing requires active maturity, level, practice, Threat Identification training, protective
   restraint, health, and source-specific weighted resonance.
4. Protective restraint is derived from persistent discipline, patience, and resilience. It is not a
   dedicated mutable route flag.
5. The server evaluates all candidates for the current Rookie from one authoritative snapshot and
   exposes only the selected or primary readiness projection.
6. The immutable decision ledger preserves the exact source species, route, requirement set, matched
   signals, and metric snapshot even though both routes share one target species.
7. Existing schema-22 partners are not retrospectively evolved or assigned Veilwing decisions.

## Consequences

- Champion breadth now includes a shared positive route in addition to source specialists and shared
  recovery.
- Veilwing demonstrates convergence without losing source provenance.
- Schema 23 extends Champion readiness with generic identity-signal fields used for protective
  restraint without exposing hidden resonance scores.
- Future shared routes can reuse the source-specific requirement and decision pattern.

## Rejected alternatives

- **One shared requirement set for both sources.** This would obscure source-specific care and
  environment evidence and weaken decision provenance.
- **Veilwing above Rampartusk or Tidecoil.** This would let a broad shared identity override a complete
  source-specialist build.
- **A player-facing Champion chooser.** This would expose private candidate availability and move the
  final decision away from authoritative state.
