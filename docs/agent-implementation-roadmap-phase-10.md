# Digital Realms — agent implementation roadmap: Phase 10 shared recovery Champion

## Objective

Deliver Patchmire as the first shared recovery Champion: both Cinderlyn and Mirebit can rebuild into
the same Champion through versioned server-private requirements, while a ready higher-priority route
always wins, low development alone is insufficient, and identity, progression, health, combat,
Journal, and library state remain persistent.

## Gate

Phase 10 closes through [G11 — First shared recovery Champion](gates/G11-first-shared-recovery-champion.md).

## Scope boundaries

Included in G11:

- versioned Cinderlyn-to-Patchmire and Mirebit-to-Patchmire requirements;
- a mandatory recovery, unsuitable-pressure, or resilience identity signal;
- deterministic multi-route Champion candidate evaluation and explicit route priority;
- strict Rampartusk-over-Patchmire selection for Cinderlyn;
- schema-21 safe fallback-readiness projection and unchanged private decision ledger;
- transactional shared-target evolution from both Rookie sources;
- Patchmire combat profile, Scrap Bloom, revision-three loadout, practice progression, Journal, and
  library support;
- schema-20-to-21 migration, local cross-stack, desktop/mobile, and isolated-Maincloud verification.

Excluded from G11:

- Gravemaw, Veilwing, Kilnkin, Skyribbon, or Tidecoil implementation;
- Ultimate or Mega evolution;
- universal route-planning UI or player-selected private scoring;
- items, campaign, expeditions, PvP, economy, breeding, inheritance, death, or revival;
- stat progression derived directly from level.

## Dependency graph

```text
DR-1100 Phase 10 contracts, ADR, and G11 gate
├── DR-1110 Versioned shared Patchmire requirements
├── DR-1120 Schema-21 Champion candidate selection and safe readiness
│   ├── DR-1121 Transactional Cinderlyn/Mirebit-to-Patchmire transitions
│   └── DR-1122 Patchmire combat, practice, and loadout migration
├── DR-1130 Habitat, Battle, Journal, and library UX
└── DR-1140 Local, migration, desktop/mobile, and isolated-Maincloud verification
    └── DR-1141 G11 closure
```

## Current status

- DR-1100: completed locally — Phase 10 scope, G11 criteria, and ADR 0022 recorded.
- DR-1110: completed locally — both server-private requirement sets require maturity, active healthy
  state, strict fallback priority, genuine recovery identity, two instability signals, and threshold
  40.
- DR-1120: completed locally — schema 21 evaluates all Champion candidates for the current Rookie,
  orders ready routes by explicit priority, and exposes only safe fallback/recovery readiness.
- DR-1121: completed locally — Cinderlyn and Mirebit evolve transactionally into the same Patchmire
  target with stable partner ID, source-specific form history, immutable decision provenance, and
  idempotent retries.
- DR-1122: completed locally — Patchmire receives Scrap Bloom, a revision-three loadout, persistent
  historical Rookie knowledge, Champion practice eligibility, and continued XP progression.
- DR-1130: completed locally — Habitat explains safe recovery readiness, while Battle, Journal, and
  Partners recognize Patchmire and preserve freeze/resume behavior.
- DR-1140: completed — schema-20-to-21 migration, local desktop/mobile cross-stack, repository verify,
  baseline E2E, isolated-Maincloud desktop/mobile smoke, matching Vercel schema-21 client, and
  non-destructive Maincloud publication all pass.
- DR-1141: completed — G11 is closed with deterministic recovery identity, strict route priority,
  shared-target provenance, migration safety, privacy evidence, and a 2.1-second remote diagnostic.
