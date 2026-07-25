# Digital Realms — agent implementation roadmap: Phase 7 private Collection Journal

## Objective

Deliver the first useful private collection archive from authoritative player history: discovered
species, learned techniques, and individual partner summaries, with no hidden-content leakage and no
duplicated collection persistence.

## Gate

Phase 7 closes through [G8 — First private Collection Journal](gates/G8-first-private-collection-journal.md).

## Scope boundaries

Included in G8:

- caller-scoped discovered-species projection;
- caller-scoped learned-technique projection;
- caller-scoped partner archive summary;
- pure deterministic aggregation rules;
- responsive Journal tabs and empty states;
- persistence through existing authoritative histories;
- schema-17-to-18 projection-only migration;
- desktop/mobile, local, isolated-Maincloud, production, and cleanup evidence.

Excluded from G8:

- unknown silhouettes, unreleased species, hidden evolution routes, or requirement hints;
- research levels beyond owned `hatched` and `evolved` forms;
- mastery objectives, achievements, pins, claims, currencies, or rewards;
- public profiles or shareable collection summaries;
- editing partner names, releasing partners, death, memorials, or legacy;
- private strategy ordering or opponent combat information.

## Dependency graph

```text
DR-0800 Phase 7 contracts and G8 gate
├── DR-0810 Pure species, technique, and partner aggregators
├── DR-0820 Caller-scoped Journal projections
├── DR-0830 Responsive Journal UX
└── DR-0840 Local, migration, desktop/mobile, and shared Maincloud verification
    └── DR-0841 G8 closure
```

## Current status

- DR-0800: completed locally — scope, ADR, roadmap, and G8 criteria recorded.
- DR-0810: completed locally — pure species, technique, and partner aggregators with focused tests.
- DR-0820: completed locally — schema 18 adds three caller-scoped views and no tables.
- DR-0830: completed locally — Journal provides responsive Species, Techniques, and Partners tabs.
- DR-0840: completed and deployed — 120/120 tests, 18/18 standard E2E, local
  fast Cinderlyn/Mirebit Journal flows, projection-only schema migration, four shared desktop/mobile
  Journal flows, and automatic temporary-database cleanup pass. Production Vercel and Maincloud use
  matching schema-18 bindings, remote diagnostic passes in 2.0 seconds, and all pre/post-migration
  private counts remain identical.
- DR-0841: completed — G8 passed with projection-only persistence, caller-scoped species, technique,
  and partner views, no-hidden-content rules, desktop/mobile reload persistence, safe migration,
  production schema compatibility, and verified cleanup.

