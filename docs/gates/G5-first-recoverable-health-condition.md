# G5 — First recoverable health condition

STATUS: PASSED

- Evaluation date: 2026-07-25
- Scope: DR-0500 through DR-0541
- Previous gate: G4 `PASSED`

## Required player path

1. A player has an active healthy Rookie Cinderlyn.
2. The player performs Overclock Sprint twice consecutively.
3. The server creates mild Signal Strain and one non-punitive health call.
4. Further training is rejected while safe care and practice remain available.
5. The player starts Guided Recovery exactly once.
6. The server resolves the call and stores the recovery deadline.
7. After elapsed recovery, reconnect or another authoritative action materializes `healthy`.
8. Reload restores healthy state and the three-event revision history.

## Pass criteria

- battle HP and persistent health are separate aggregates;
- normal practice battles never mutate persistent health in this slice;
- conditions, treatments, triggers, and safe copy are validated versioned content;
- browser sends care/training/treatment intent, never condition or recovery result;
- Signal Strain requires exactly the configured deterministic trigger;
- a condition cannot be applied over an active condition or recovery;
- treatment validates condition eligibility and is idempotent by `command_id`;
- recovery uses stored authoritative time and no periodic global scanner;
- state revisions are `0 healthy → 1 condition → 2 recovering → 3 healthy`;
- event history is immutable and health call resolution is auditable;
- missing/late health call creates no care mistake;
- existing partners migrate to healthy revision zero without synthetic history;
- caller-scoped views expose no hidden trigger threshold or unreleased condition data;
- desktop and mobile complete the fast isolated flow;
- canonical production recovery remains fifteen minutes;
- local, migration, shared Maincloud, production schema diagnostic, and cleanup checks pass.

## Current local evidence

- health domain tests cover condition application, treatment, deadline reconciliation, action
  restrictions, and invalid treatment;
- content defines one mild Signal Strain condition, Guided Recovery, a non-punitive health call, and
  Overclock Sprint as the explicit trigger action;
- health content is generated server-only and included in browser-bundle privacy checks;
- schema 15 adds private state/event/call tables, safe caller views, and `start_health_treatment`;
- Desktop Chrome and Pixel 7 complete `healthy → condition → recovering → healthy` with one-second
  test-only recovery while production content remains 900 seconds;
- schema-14-to-15 migration preserves a Cinderlyn, loadout, one battle, and 73 replay events, then
  creates one healthy revision-zero snapshot on first post-migration connection with zero events and
  calls;
- full repository verification passes 22 files and 111 tests, 151 modules, 259 dependencies, zero
  architecture violations, successful SpaceTimeDB/PWA builds, and no server-only health content in
  the browser bundle;
- 18/18 standard responsive E2E pass;
- final local fast cross-stack finishes in about 69 seconds and confirms seven healthy states, three
  complete revision-three flows, nine immutable health events, three resolved calls, zero health care
  mistakes, and three treatment commands;
- duplicate CLI treatment with the same `command_id` creates one ledger command and one event;
- isolated Maincloud completes Cinderlyn and Mirebit on Desktop Chrome and Pixel 7, retaining four
  healthy states, two revision-three flows, six events, two resolved calls, four battles, and 294
  replay events in about 131 seconds;
- temporary Maincloud cleanup is confirmed by `404 No such database`;
- production deployment and final closure evidence remain pending.

## Gate decision

G5 passed.

Production deployment evidence:

- Vercel activated the schema-15 client from commit `04c2d71`;
- Maincloud migrated `digital-realms-staging-talorvi` with `--delete-data=never`;
- published module is `0.15.0-persistent-health-foundation`, schema `15`;
- required private tables, treatment reducer, caller-scoped views, and generated bindings match the
  committed client;
- Vercel → Maincloud diagnostic passed in 2.1 seconds;
- immediate post-migration SQL reported zero health states, health events, and health calls, proving
  no synthetic illness or history was created;
- reconnect-driven healthy backfill remains covered by the schema-14-to-15 migration test;
- canonical Guided Recovery remains 900 seconds in production while isolated tests use one second;
- local/private SQL, desktop/mobile, migration, isolated Maincloud, idempotency, privacy, and cleanup
  evidence all pass.

