# G12 — First Mirebit specialist Champion

STATUS: PASSED

## Purpose

Prove that Mirebit can reach Tidecoil through a mature aquatic endurance identity, that Tidecoil
strictly outranks the Patchmire recovery fallback when both are otherwise available, and that schema
22 preserves all historical partner state.

## Preconditions

- G11 is `PASSED`.
- `route.mirebit.tidecoil` and `requirements.mirebit.tidecoil` use stable canonical keys.
- ADR 0023 is accepted.
- Underbloom Covenant changes remain outside this gate.

## Acceptance criteria

Content and route identity:

- production maturity is 3600 active Mirebit seconds and frozen/library time does not advance it;
- production hard gates require level 5, five practices, three Pressure Endurance drills, 50% moisture
  affinity, active focus, and healthy state;
- resonance threshold is 60 through pressure mastery, patient adaptation, deeper aquatic affinity,
  measured meals, and bond;
- route priority is 110 and Patchmire remains fallback priority 0.

Authoritative selection:

- Tidecoil and Patchmire are evaluated from one authoritative Mirebit snapshot;
- a ready Tidecoil blocks Patchmire with `evolution.higher_priority_route_ready`;
- no-ready-route state creates no form or decision;
- retrying or replaying the selected command creates no duplicate form, decision, or loadout;
- the client does not receive hidden candidate scores or complete requirement definitions.

Persistence and gameplay:

- Mirebit closes and Tidecoil opens while preserving one partner ID;
- the decision ledger records Mirebit source, Tidecoil target, route, requirement set, score, matched
  signals, metric snapshot, content release, and ruleset version;
- Tidecoil receives Pressure Lock and Deep Current Guard in a new loadout revision;
- inherited Mirebit techniques remain known but are not silently equipped over the Champion loadout;
- Tidecoil can complete deterministic practice and persist progression, Battle replay, Journal, and
  partner-library state;
- freeze/resume remains valid after Champion evolution.

Migration and verification:

- schema 21→22 preserves historical Mirebit species, form history, progression, health, loadout, and
  partner clock;
- migration creates zero retrospective Tidecoil partners, forms, or decisions;
- formatter, lint, typecheck, architecture, content, binding, unit, build, and baseline browser checks
  pass;
- local Tidecoil cross-stack passes;
- isolated Maincloud Tidecoil desktop and Pixel 7 flows pass and the temporary database is deleted.

## Evidence

Completed locally:

- canonical requirement set, Pressure Endurance, deep-water exposure, combat profile, generated
  runtime, and validator metric support are present;
- 125 unit/content/domain tests pass;
- TypeScript workspace and generated-binding drift checks pass;
- local desktop cross-stack proves Tidecoil selection over a ready recovery history, immutable form
  continuity, two Champion techniques, Champion practice, Journal integration, and persistent XP;
- schema-21-to-22 migration preserves historical Mirebit state and reports zero Tidecoil decisions,
  forms, and partners.

Completed external verification:

- isolated Maincloud Desktop Chrome and Pixel 7 Tidecoil flows pass;
- the temporary schema-22 module reports `0.22.0-mirebit-specialist-champion`;
- SQL confirms two active Tidecoil Champion partners and two open canonical Tidecoil form rows;
- SQL confirms two immutable `route.mirebit.tidecoil` decisions sourced from Mirebit and zero
  Patchmire decisions in the specialist fixture;
- both Tidecoil loadouts contain Pressure Lock and Deep Current Guard;
- ten Tidecoil-owned technique-knowledge rows preserve three Mirebit techniques plus two Champion
  techniques per partner;
- four practice battles prove one Rookie and one Champion snapshot for each desktop/mobile flow;
- deleting the isolated database is followed by the expected 404/`No such database` response.

Production staging deployment evidence:

- the Vercel deployment from commit `5930b2b` activated a client bundle that expects schema 22 before
  backend publication;
- Maincloud migrated `digital-realms-staging-talorvi` with `--delete-data=never`;
- published module is `0.22.0-mirebit-specialist-champion`, schema `22`, and the generated remote
  bindings match the committed client;
- Vercel → Maincloud diagnostic passed in 3.1 seconds and persisted an explicit schema-22 diagnostic
  ping;
- production counts remained identical before and after migration: 15 Eggs, 14 partners, 24 form
  records, 14 active-partner rows, one progression state, zero learned-technique rows, zero battles,
  zero loadouts, one health state, and zero library grants, rewards, clocks, or evolution decisions;
- production contained zero Tidecoil partners, Tidecoil form-history rows, and Tidecoil decisions
  immediately after publication, proving that schema 22 created no retrospective specialist
  evolution.

## Gate decision

G12 passes. Schema 22 establishes Tidecoil as Mirebit's first specialist Champion, proves strict
specialist-over-recovery selection, preserves immutable source-specific evolution evidence, and keeps
historical schema-21 Mirebits unchanged. Desktop, mobile, migration, combat, Journal, progression, and
cleanup checks all pass. Vercel and Maincloud now run matching schema-22 contracts without changing
historical production state.
