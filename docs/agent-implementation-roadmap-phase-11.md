# Digital Realms — agent implementation roadmap: Phase 11 Mirebit specialist Champion

## Objective

Deliver Tidecoil as Mirebit's first specialist Champion and prove that a mature aquatic endurance
route deterministically outranks the already-ready Patchmire recovery fallback without changing
historical partners or exposing private route scoring.

## Gate

Phase 11 closes through [G12 — First Mirebit specialist Champion](gates/G12-first-mirebit-specialist-champion.md).

## Scope boundaries

Included in G12:

- versioned `requirements.mirebit.tidecoil` and the existing canonical manifest route;
- Pressure Endurance training and deep-water Habitat exposure;
- schema-22 Tidecoil and Patchmire candidate evaluation from one Mirebit snapshot;
- strict Tidecoil-over-Patchmire priority;
- safe specialist training and environment readiness fields;
- transactional Mirebit-to-Tidecoil evolution and immutable decision provenance;
- Tidecoil combat profile, Pressure Lock, Deep Current Guard, Champion practice, Journal, and library;
- schema-21-to-22 migration, local cross-stack, desktop/mobile, and isolated-Maincloud verification.

Excluded from G12:

- other Pulseglass Champions;
- Tidecoil-to-Kernox or any Ultimate/Mega implementation;
- universal route planning, manual route selection, or private score disclosure;
- expeditions, items, economy, PvP, campaign, breeding, death, or revival;
- unrelated Underbloom Covenant implementation.

## Dependency graph

```text
DR-1200 Phase 11 contracts, ADR, and G12 gate
├── DR-1210 Versioned Tidecoil requirements and specialist activities
├── DR-1220 Schema-22 Mirebit candidate priority and readiness
│   ├── DR-1221 Transactional Mirebit-to-Tidecoil transition
│   └── DR-1222 Tidecoil combat, practice, and loadout migration
├── DR-1230 Habitat, Battle, Journal, and library UX
└── DR-1240 Migration, local, desktop/mobile, and isolated-Maincloud verification
    └── DR-1241 G12 closure
```

## Current status

- DR-1200: completed locally — Phase 11 scope, ADR 0023, and G12 criteria recorded.
- DR-1210: completed locally — production requirements use 3600 active seconds, level 5, five
  practices, three Pressure Endurance drills, 50% moisture affinity, healthy state, resonance 60, and
  priority 110.
- DR-1220: completed locally — schema 22 evaluates Tidecoil before the Mirebit Patchmire fallback and
  exposes generic specialist-training and environment readiness without candidate scores.
- DR-1221: completed locally — evolution preserves partner ID, closes Mirebit, opens Tidecoil, writes
  one immutable source-specific decision, and rejects stale or lower-priority route requests.
- DR-1222: completed locally — Tidecoil receives Pressure Lock and Deep Current Guard, preserves all
  Mirebit knowledge, practices as Champion, and continues persistent XP progression.
- DR-1230: completed locally — Habitat exposes pressure and aquatic progress, while Battle and Journal
  recognize Tidecoil through authoritative content.
- DR-1240: completed — schema-21-to-22 migration, full repository verification, baseline E2E, local
  cross-stack, isolated-Maincloud Desktop Chrome and Pixel 7 flows, and the permanent Vercel/Maincloud
  staging deployment all pass without historical-state drift.
- DR-1241: completed — G12 closes with two canonical Tidecoil forms, two immutable Mirebit-source
  decisions, zero Patchmire decisions in the specialist fixture, complete combat state, and verified
  temporary-database cleanup. Permanent staging runs module `0.22.0-mirebit-specialist-champion`,
  schema 22, with zero retrospective Tidecoil rows.
