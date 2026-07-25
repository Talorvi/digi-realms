# ADR 0022 — Shared recovery Champion and route priority

## Status

Accepted — 2026-07-25

## Context

G10 introduced the first Rookie-to-Champion transition through the dedicated
Cinderlyn-to-Rampartusk route. The next Champion slice must prove that the evolution system can
evaluate more than one route for a Rookie, select a shared target from different source species, and
preserve private decision evidence without turning an underdeveloped partner into an automatic
failure evolution.

Patchmire is the shared recovery Champion for Cinderlyn and Mirebit. It represents rebuilding an
identity from unsuitable pressure, recovered damage, and adaptive resilience. It is not a punishment
for low activity and must never override a ready higher-priority specialist route.

## Decision

The shared target uses the stable keys:

- `species.patchmire`;
- `route.cinderlyn.patchmire` with `requirements.cinderlyn.patchmire`;
- `route.mirebit.patchmire` with `requirements.mirebit.patchmire`.

Both production routes require:

- 3600 active seconds in the current Rookie form;
- an active, raised, focused partner;
- a healthy persistent-health state;
- no ready Champion route with a higher explicit priority;
- a genuine recovery identity signal.

The recovery identity signal is satisfied by at least one of:

- a recovered Signal Strain history;
- at least two Overclock Sprint actions in the current form;
- normalized resilience of at least `0.15`.

Patchmire resonance requires 40 points and at least two matched instability signals. Weighted signals
may include low level, limited practice, limited training, recovered Signal Strain, repeated Overclock
Sprint, and resilience. Low development alone cannot pass because the recovery identity is a hard
gate.

Champion route selection evaluates all candidates for the current source species against one
authoritative metric snapshot. Ready candidates are ordered by explicit route priority. For
Cinderlyn, Rampartusk has higher priority than Patchmire. Patchmire is therefore a strict fallback:
once Rampartusk is ready, requesting Patchmire fails with
`evolution.route.higher_priority_ready`. Mirebit currently exposes Patchmire as its only implemented
Champion candidate.

Successful transitions reuse the schema-20 immutable `partner_evolution_decision` ledger. The row
records the selected source species, target species, requirement set, score, threshold, matched
signals, and complete private metric snapshot. Retries remain idempotent and cannot create duplicate
forms, decisions, techniques, loadouts, or progression rewards.

Schema 21 extends the caller-scoped Champion-readiness projection with:

- whether the displayed route is a fallback;
- the safe instability-signal count and required count;
- whether a higher-priority route is ready;
- whether the recovery identity signal is established.

Exact private weights and the metric snapshot remain server-only.

Patchmire receives the Champion combat profile and the initial technique Scrap Bloom. Historical
Cinderlyn or Mirebit techniques remain known, while the active loadout is replaced with revision
three. Champion partners are eligible for Signal Calibration practice and continue normal persistent
progression.

## Consequences

- the evolution reducer supports deterministic multi-route Champion selection without client-owned
  scoring;
- one Champion species can be reached from different Rookie sources while preserving provenance;
- Patchmire requires an affirmative recovery or resilience history rather than inactivity alone;
- higher-priority specialist routes cannot be bypassed by directly requesting the fallback;
- schema 20→21 changes only projections and runtime capability and creates no retrospective forms or
  decisions;
- later Champion routes can join the candidate registry by supplying a versioned requirement set,
  policy, and explicit priority;
- other Pulseglass Champions, Ultimate evolution, Mega evolution, and general campaign systems remain
  outside this decision.
