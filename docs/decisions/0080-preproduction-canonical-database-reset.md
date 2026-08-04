# ADR 0080 — Pre-production canonical database reset

## Status

Accepted.

## Context

The shared Maincloud database has been used by many implementation phases, migration smokes, release
checks, and manual experiments. It contains test accounts, old partner histories, historical
technique backfills, superseded battle snapshots, and other data that does not represent a supported
production save.

Digital Realms is still pre-production. No player-data compatibility guarantee has been announced,
and preserving every historical row makes current behaviour harder to inspect.

## Decision

The current shared staging database may be reset completely when an explicit destructive reset is
approved.

- The reset republishes the current module with `--delete-data=always`.
- Player accounts and all player-owned state are deleted together. Partial manual deletion is not
  used because it can leave orphaned rows across the partner, battle, journal, health, expedition,
  and technique domains.
- Module initialization recreates only canonical global state: module metadata, the world calendar,
  and the three current regional weather fronts with one schedule each.
- A reset requires both an explicit enable flag and the exact database name as a confirmation token.
- The reset script verifies every persisted table. All tables except the documented global-state
  allowlist must be empty.

## Consequences

- Existing staging profiles must register and choose a starter again.
- Historical replay, migration, and old technique rows are removed instead of translated.
- Current schema and content remain unchanged; this is a data reset rather than a schema rollback.
- A production launch will require a separate retention and migration policy before real saves are
  accepted.
