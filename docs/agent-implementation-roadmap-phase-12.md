# Digital Realms — agent implementation roadmap: Phase 12 shared restraint Champion

## Objective

Deliver Veilwing as the first positive Champion shared by Cinderlyn and Mirebit, preserving separate
source requirements and immutable provenance while keeping source-specialist routes above it and
Patchmire below it.

## Gate

Phase 12 closes through [G13 — First shared positive Champion](gates/G13-first-shared-positive-champion.md).

## Scope boundaries

Included in G13:

- versioned Cinderlyn and Mirebit Veilwing requirement sets;
- Threat Identification training and low-light listening exposure;
- schema-23 multi-candidate priority for both Rookie sources;
- protective-restraint readiness without private score disclosure;
- transactional shared-target evolution with source-specific immutable decisions;
- Veilwing combat profile, Quiet Eclipse, Crescent Intercept, Champion practice, Journal, and library;
- schema-22-to-23 migration and desktop/mobile isolated-Maincloud verification.

Excluded from G13:

- Gravemaw, Kilnkin, Skyribbon, or further Champion breadth;
- Ultimate or Mega implementation;
- player-selected route menus or client-side candidate evaluation;
- unrelated Underbloom Covenant content.

## Dependency graph

```text
DR-1300 Phase 12 contracts, ADR, and G13 gate
├── DR-1310 Versioned shared Veilwing requirements and sensory activities
├── DR-1320 Schema-23 priority and identity readiness
│   ├── DR-1321 Transactional source-specific Veilwing transitions
│   └── DR-1322 Veilwing combat and Champion practice
├── DR-1330 Habitat, Battle, Journal, and library UX
└── DR-1340 Migration, local, desktop/mobile, and isolated-Maincloud verification
    └── DR-1341 G13 closure
```

## Current status

- DR-1300: completed locally — Phase 12 scope, ADR 0024, and G13 criteria recorded.
- DR-1310: completed locally — both source requirement sets use 3600 active seconds, level 5, five
  practices, three Threat Identification drills, 20% protective restraint, healthy state, resonance
  60, and priority 90.
- DR-1320: completed locally — schema 23 evaluates Rampartusk/Tidecoil before Veilwing and Veilwing
  before Patchmire, exposing generic training and identity progress only.
- DR-1321: completed locally — both source transitions preserve partner ID and write distinct
  immutable source-specific decision snapshots.
- DR-1322: completed locally — Veilwing receives Quiet Eclipse and Crescent Intercept and practices as
  a Champion while preserving Rookie knowledge and progression.
- DR-1330: completed locally — Habitat, Battle, and Journal recognize the shared Champion.
- DR-1340: completed — full repository verification, baseline E2E, local cross-stack,
  schema-22-to-23 migration, and isolated-Maincloud Desktop Chrome and Pixel 7 flows pass.
- DR-1341: completed — G13 closes with four canonical Veilwing forms, four source-specific immutable
  decisions, zero competing Champion decisions, complete combat state, and verified database cleanup.
  Permanent Vercel/Maincloud staging runs module `0.23.0-shared-restraint-champion`, schema 23, with no
  historical-state drift and zero retrospective Veilwing rows.
