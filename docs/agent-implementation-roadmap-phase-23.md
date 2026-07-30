# Digital Realms — Phase 23 complete partner lifecycle

## Objective

Consume the existing biological-age projection and complete one partner lifecycle from hatching through
natural aging, critical rescue, final death, Memorial preservation, and a bounded Legacy Egg.

## Gate

Phase 23 closes through [G28 — First complete partner lifecycle](gates/G28-first-complete-partner-lifecycle.md).

## Dependency graph

```text
DR-2400 ADR, lifecycle content, and G28
├── DR-2410 pure biological-age and mortality domain
├── DR-2420 schema-44 lifecycle, event, schedule, rescue, and legacy tables
├── DR-2430 authoritative trigger, rescue, and death transactions
├── DR-2440 care, health, terrarium, library, evolution, and capacity integration
├── DR-2450 Habitat rescue and Partners Memorial UX
└── DR-2460 migration, desktop/mobile, SQL audit, and staging verification
```

## Included scope

- exact biological-age accumulation from the authoritative terrarium rate;
- young, mature, senior, and frail stages;
- natural age, care mistakes, condition episodes, injury episodes, and untreated serious illness triggers;
- pending notice and active rescue states with immutable deadlines;
- 100-point accessible tap-or-hold rescue;
- final non-destructive partner death and capacity release;
- Memorial presentation and immutable lifecycle history;
- one bounded Legacy Egg with generation, bond, and XP inheritance;
- schema-43-to-44 migration with no retroactive death;
- desktop and mobile reconnect persistence.

## Excluded scope

- revival or paid death prevention;
- lethal ordinary practice battles;
- breeding two partners or copying a deceased partner;
- inherited species, combat stats, loadouts, or learned techniques;
- push-notification delivery guarantees;
- active injury-producing expedition or high-risk battle content;
- random instant death from client-side or unversioned rolls.

## Current status

- ADR 0041 and the versioned lifecycle JSON Schema/ruleset are implemented.
- Pure domain tests cover exact age-rate accumulation, life stages, every threshold family, reconnect-safe
  critical state, successful rescue, deadline death, and legacy eligibility.
- Schema 44 persists private lifecycle state, immutable events, scheduled mortality rows, rescue input,
  and Legacy Egg records.
- The module integrates care mistakes, persistent health, terrarium rates, library freeze, evolution,
  active selection, capacity, and partner provenance.
- Habitat exposes life stage and biological age and provides a server-authoritative rescue screen.
- Partners exposes a read-only Memorial and Legacy Egg history.
- Existing schema 43 partners migrate to stable, grace-protected lifecycle rows with no retroactive death.
- Isolated Maincloud desktop and mobile tests prove rescue, reconnect, death, capacity release, Memorial,
  Legacy Egg, and the immutable SQL audit.
- Permanent Maincloud staging runs `0.44.0-partner-mortality` / schema 44 after a
  `--delete-data=never` migration that preserved 17 players, 15 active partners, and 26 form-history
  rows.
- The public Vercel client built from commit `21a57b1` connects to schema 44 and completes the live
  diagnostic reducer ping.

## Verification commands

```bash
corepack pnpm content:validate
corepack pnpm content:test
corepack pnpm content:runtime:check
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build:db
corepack pnpm bindings:check
corepack pnpm build:web
corepack pnpm smoke:migration:partner-mortality
corepack pnpm smoke:shared-fast:g28
```

