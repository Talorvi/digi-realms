# ADR 0023 — Mirebit specialist Champion priority

## Status

Accepted.

## Context

Schema 21 introduced Patchmire as a shared recovery Champion for Cinderlyn and Mirebit. Cinderlyn
already had a specialist Champion, Rampartusk, so its recovery route could be proven as a strict
fallback. Mirebit still had no higher-priority specialist route even though the canonical Pulseglass
manifest defines Mirebit → Tidecoil through aquatic affinity, endurance, stored mass, and patience.

Adding Tidecoil must not make Patchmire ambiguous, player-selected, or score-leaking. The server must
evaluate both routes from one authoritative snapshot and preserve one immutable selected decision.

## Decision

1. `route.mirebit.tidecoil` is the specialist Mirebit Champion route with priority `110`.
2. `route.mirebit.patchmire` remains a priority-`0` recovery fallback.
3. Tidecoil and Patchmire are evaluated from the same current Mirebit state.
4. A ready Tidecoil sets `evolution.higher_priority_route_ready=true` for Patchmire, which fails its
   strict fallback gate.
5. The client receives only the selected or primary displayed readiness projection. It does not
   receive hidden candidate scores or the complete private requirement set.
6. Tidecoil requires active maturity, level, practice, Pressure Endurance training, moisture affinity,
   health, and weighted resonance. Environment affinity is persistent partner state rather than a
   one-off route flag.
7. Evolution remains transactional and idempotent. The decision ledger records Mirebit as the source,
   Tidecoil as the target, the matched signals, metric snapshot, route, requirement set, content
   release, and ruleset version.
8. Existing schema-21 partners are not re-evaluated during migration. Evolution happens only after an
   explicit future command.

## Consequences

- Mirebit now has the same specialist-over-recovery structure already proven for Cinderlyn.
- Patchmire keeps its identity as dignified recovery rather than becoming a competing general build.
- Future specialist Champions can reuse the candidate-selection contract without introducing a
  player-facing universal route planner.
- Schema 22 extends the readiness projection with generic specialist-training and environment fields;
  generated bindings must be updated together with the module.

## Rejected alternatives

- **Select the highest raw score regardless of route role.** This could allow recovery signals to beat
  a complete specialist identity and would weaken Patchmire's fallback contract.
- **Let the player choose Tidecoil or Patchmire when both are ready.** This exposes hidden strategy and
  moves authority from deterministic state to a final menu choice.
- **Store a dedicated Tidecoil-ready boolean.** This duplicates derivable state and makes content
  thresholds harder to version and audit.
