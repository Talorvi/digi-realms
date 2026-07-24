# ADR 0015 — Partner-owned combat knowledge, loadout, and strategy

## Status

Accepted — 2026-07-24

## Context

Schema 13 resolved practice battles from default species profiles. That was sufficient to prove
deterministic persistence and replay, but not sufficient for a lasting monster-partner system:
individual partners must own learned techniques and a chosen active set. Historical battles must
snapshot that actual partner configuration rather than silently reading whatever a species profile
contains later.

The browser must not receive technique powers, effect definitions, status internals, or hidden
eligibility rules merely to edit a loadout.

## Decision

Schema 14 introduces two private partner-owned records:

- `partner_technique_knowledge` stores one immutable learned-technique row per partner and stable key;
- `partner_combat_loadout` stores four optional ordered slots, a complete ordered strategy over the
  equipped set, an optimistic revision, versions, and update time.

Rules:

- an active loadout contains one to four unique known and eligible techniques;
- strategy contains every equipped technique exactly once;
- strategy order is the deterministic automatic fallback order;
- updates require the current revision and are idempotent by `command_id`;
- normal loadout validation is a pure combat-domain function, not reducer logic;
- Rookie evolution learns the canonical foundation techniques and creates the default loadout;
- an existing Rookie receives the same state once on reconnect with source `migration_backfill`;
- reconnect and retry never duplicate knowledge or increment revision;
- practice battles snapshot the partner's actual equipped techniques and strategy;
- public views expose only safe technique copy, slot keys, order, and revision.

## Consequences

- different partners can eventually know and equip different technique sets;
- species profiles remain defaults and eligibility sources rather than mutable player state;
- a historical replay remains attached to the loadout used for that battle;
- four slots are supported now even though each foundation Rookie currently knows two techniques;
- conditional strategy rules, technique acquisition progression, and additional content remain later
  work and do not require changing the persistence boundary.

