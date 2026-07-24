# ADR 0014 — Immutable practice-battle snapshots and caller-scoped replay

## Status

Accepted — 2026-07-24

## Context

A deterministic function is not sufficient for a trustworthy historical replay. Partner statistics,
technique balance, status definitions, strategies, and content releases will change over time. A
historical practice battle must retain the exact authoritative inputs and ordered outputs used when
it was resolved.

At the same time, full combat profiles, technique internals, server seed, and future strategy data
must not be shipped as unrestricted browser content.

## Decision

Schema 13 stores every completed practice battle in two private tables:

- `practice_battle` stores command, player/partner, encounter, server seed, versions, final summary,
  and immutable JSON snapshots of the ruleset, statuses, techniques, combatants, and result;
- `practice_battle_event` stores every ordered public replay event separately by sequence.

`start_practice_battle`:

- accepts only `command_id` and a legal caller-scoped encounter key;
- validates ownership and active Rookie eligibility;
- derives the random seed server-side;
- invokes the shared pure combat engine exactly once;
- writes one battle and one ordered event set;
- records the command through the shared idempotency ledger;
- grants no reward and mutates no lifecycle health or care state.

The browser subscribes only to:

- `my_practice_encounters` — legal safe encounter copy for the caller's current partner;
- `my_practice_battles` — safe result summaries;
- `my_practice_battle_events` — ordered replay events.

Seed, raw profiles, full technique/status definitions, and snapshot JSON remain private.

## Consequences

- later balance or partner changes cannot rewrite a completed replay;
- retries cannot reroll or duplicate a practice battle;
- migration to schema 13 creates no historical battles retroactively;
- the Battle screen can restore the same result after reload;
- partner-owned technique knowledge, four-slot loadout, and persistent strategy remain separate
  DR-0430/DR-0431 work and are not inferred from the current species profile.

