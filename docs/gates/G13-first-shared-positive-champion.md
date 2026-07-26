# G13 — First shared positive Champion

## Status

Passed.

## Purpose

Prove that Cinderlyn and Mirebit can converge on one positive Champion without losing source-specific
requirements, decision provenance, deterministic priority, combat continuity, or migration safety.

## Acceptance criteria

- both canonical Veilwing routes and requirement sets are versioned and server-private;
- Rampartusk priority `100` and Tidecoil priority `110` outrank Veilwing priority `90`;
- Veilwing priority `90` blocks Patchmire priority `0` when ready;
- production requirements include maturity, active state, level 5, five practices, three Threat
  Identification drills, 20% protective restraint, healthy state, and resonance 60;
- Cinderlyn and Mirebit decisions preserve distinct source route, requirement set, source species,
  matched signals, and metric snapshots;
- Veilwing receives Quiet Eclipse and Crescent Intercept and remains eligible for Champion practice;
- Habitat exposes safe training and restraint progress without candidate scores;
- schema 22 to 23 preserves historical Cinderlyn and Mirebit state and creates no retrospective
  Veilwing partner, form, or decision;
- desktop and mobile cross-stack tests pass on an isolated Maincloud database;
- the temporary Maincloud database is deleted and confirmed absent.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm test:e2e
corepack pnpm smoke:migration:veilwing-champion
corepack pnpm smoke:shared-fast:g13
```

## Verification evidence

- 125 unit/content/client tests pass;
- workspace typecheck and generated schema-23 bindings pass;
- local Cinderlyn → Veilwing and Mirebit → Veilwing cross-stack flows pass with Patchmire already
  qualified as a recovery fallback;
- schema-22-to-23 migration preserves both historical Rookie sources and creates zero retrospective
  Veilwing rows;
- isolated Maincloud Desktop Chrome and Pixel 7 each complete both source routes;
- four open Veilwing Champion forms preserve two Cinderlyn and two Mirebit route/requirement pairs;
- four immutable decisions preserve Threat Identification and protective-restraint metrics;
- zero Patchmire, Rampartusk, or Tidecoil decisions are created in the Veilwing fixtures;
- four Veilwing loadouts contain Quiet Eclipse and Crescent Intercept, with the expected source-linked
  revisions `3/2/3/2`;
- 20 technique-knowledge rows and eight practice battles prove Rookie knowledge continuity and
  Champion practice;
- module `0.23.0-shared-restraint-champion`, schema `23`, is verified;
- deletion of the isolated database is followed by the expected `404`/`No such database` response.

Permanent staging deployment evidence:

- Vercel automatically activated the schema-23 client bundle from commit `f082490` before backend
  publication;
- Maincloud migrated `digital-realms-staging-talorvi` with `--delete-data=never`;
- published module is `0.23.0-shared-restraint-champion`, schema `23`, and remote bindings match the
  committed client;
- Vercel → Maincloud diagnostic passed in 2.2 seconds and persisted an explicit schema-23 ping;
- production counts remained identical before and after migration: 15 Eggs, 14 partners, 24 forms,
  14 active-partner rows, one progression state, zero technique-knowledge rows, zero battles, zero
  loadouts, one health state, and zero evolution decisions;
- permanent staging contained zero Veilwing partners, form-history rows, and decisions immediately
  after publication, proving that schema 23 created no retrospective shared evolution.

## Result

G13 passes. Veilwing is the first positive shared Champion, both Rookie sources retain distinct
requirements and immutable provenance, source specialists remain higher priority, Patchmire remains
strictly lower priority, and schema 23 preserves historical partners without retrospective evolution.
Vercel and Maincloud now run matching schema-23 contracts.
