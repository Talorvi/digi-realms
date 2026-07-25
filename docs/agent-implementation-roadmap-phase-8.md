# Digital Realms — agent implementation roadmap: Phase 8 partner library

## Objective

Deliver the first limited multi-partner library: tutorial-complete players can raise two partners,
focus either partner, and safely freeze one in the library without care, health, event, or evolution
time advancing.

## Gate

Phase 8 closes through [G9 — First limited partner library](gates/G9-first-limited-partner-library.md).

## Scope boundaries

Included in G9:

- versioned `1/4 → 2/8 → 3/12 → 4/16` capacity rules;
- tutorial, first-Mega, and future campaign milestone grant records;
- one idempotent tutorial companion Egg claim;
- multiple simultaneously raised partners;
- one focused partner selected by server-authoritative command;
- moving partners between raising and frozen library rest;
- elapsed-time freeze accounting and deadline shifting;
- caller-scoped capacity and partner-library views;
- responsive Partners UI;
- schema-18-to-19 migration and desktop/mobile verification.

Excluded from G9:

- campaign implementation or an invented campaign milestone identifier;
- creating a Mega evolution route;
- releasing, retiring, trading, deleting, or memorializing partners;
- paid capacity, currencies, items, shops, or premium slots;
- expeditions, habitat assignment, teams, breeding, or inheritance;
- background cron mutation for any partner.

## Dependency graph

```text
DR-0900 Phase 8 contracts and G9 gate
├── DR-0910 Versioned capacity and freeze domain rules
├── DR-0920 Schema-19 grants, claims, and partner clocks
│   ├── DR-0921 Tutorial companion Egg
│   └── DR-0922 Focus, rest, and resume commands
├── DR-0930 Partner library UX
└── DR-0940 Local, migration, desktop/mobile, and shared Maincloud verification
    └── DR-0941 G9 closure
```

## Current status

- DR-0900: completed locally — user-approved capacity path, frozen-time semantics, ADR, roadmap, and
  G9 criteria recorded.
- DR-0910: completed locally — versioned library ruleset, parser, validator, generator, pure capacity,
  limit, freeze, and resume functions, and focused tests added.
- DR-0920: completed locally — schema 19 adds private milestone grants, reward claims, and partner
  freeze clocks plus caller-scoped capacity/library projections.
- DR-0921: completed locally — tutorial step 5 permits one normal-flow companion Pulseglass Egg with
  strict reward-linked provenance and no automatic migration claim.
- DR-0922: completed locally — raised/resting state and focused-partner commands are idempotent,
  capacity-bound, and freeze-aware.
- DR-0930: completed locally — Partners shows capacity, tutorial reward, focused/raised partners,
  frozen partners, and state-changing controls.
- DR-0940: completed and deployed — 124/124 tests, 18/18 standard E2E, local
  desktop/mobile Cinderlyn/Mirebit flows, real companion-Egg hatches, focus/rest/resume controls,
  schema-18-to-19 migration, six shared partner clocks, and automatic temporary-database cleanup
  pass. Vercel and Maincloud use matching schema-19 bindings, remote diagnostic passes in 2.4
  seconds, and all historical production counts remain unchanged after migration.
- DR-0941: completed — G9 passed with the versioned `1/4 → 2/8 → 3/12 → 4/16` capacity path,
  strict tutorial companion provenance, simultaneous raising, server-authoritative focus,
  frozen-library rest, non-destructive migration, desktop/mobile persistence, isolated-Maincloud
  cleanup, and production schema compatibility.
