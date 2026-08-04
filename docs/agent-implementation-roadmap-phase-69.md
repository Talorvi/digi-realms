# Phase 69 — Canonical pre-production database reset

## Goal

Remove accumulated legacy and test data from the shared database while retaining only the current
schema and canonical global world state.

## Status

Delivered on 2026-08-04. Maincloud was reset and G74 passed.

## Scope

- audit current Maincloud player, partner, technique, battle, and expedition rows;
- add a guarded destructive reset command;
- verify every persisted table after reset;
- retain only module metadata, one world calendar state and schedule, and three regional weather
  states and schedules;
- document the pre-production reset policy;
- run a local destructive-reset smoke before touching Maincloud;
- reset and verify `digital-realms-staging-talorvi`.

## Acceptance

1. The command refuses to run without explicit destructive authorization.
2. The exact database name must be supplied as a confirmation token.
3. Local smoke proves that seeded player and Egg rows are deleted.
4. Every player-owned or historical table is empty after reset.
5. `module_info` contains one row.
6. The world calendar contains one state and one schedule.
7. Regional weather contains three states and three schedules.
8. The current module version and schema remain deployable.
9. The shared Maincloud database passes the same verification.

## Explicitly deferred

- removing compatibility reducers or old table definitions from source code;
- deleting historical migration documentation;
- defining production save migrations;
- preserving any current staging profile.
