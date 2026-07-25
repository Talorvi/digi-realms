# ADR 0017 — Partner experience and level foundation

## Status

Accepted — 2026-07-25

## Context

Digital Realms needs visible long-term partner growth after the first care, evolution, health, and
practice-battle loops. Experience must be auditable, server-authoritative, and safe to rebalance
without rewriting historical battles. The first progression slice must not silently introduce power
scaling, economy, unlocks, or new evolution requirements.

Practice battles are already immutable and idempotent by `command_id`, making them a suitable first
reward source. Historical practice battles created before progression exists must not receive rewards
retroactively.

## Decision

The foundation progression ruleset defines five visible levels:

| Level | Name | Minimum XP |
| --- | --- | ---: |
| 1 | Awakening | 0 |
| 2 | Practiced | 100 |
| 3 | Steady | 300 |
| 4 | Seasoned | 600 |
| 5 | Foundation Mastery | 1000 |

Signal Calibration grants exactly 100 XP on completion, independently of victory, loss, or round
limit.

Schema 16 stores:

- one private revisioned `partner_progression_state` per partner;
- immutable `partner_progression_event` rows linked to the source battle ID and reward stable key;
- caller-scoped safe projections for current progress and event history.

The reward is written in the same transaction as the completed practice battle. Its event ID combines
the immutable battle ID and reward key. Existing `start_practice_battle` command idempotency prevents
rerolls and duplicate rewards.

Existing partners receive level 1, 0 XP, revision 0 on first post-migration connection. Existing
battles never generate retrospective progression events.

## Consequences

- XP records history and participation, not current combat power;
- levels do not modify statistics, health, care, technique eligibility, evolution, or rewards;
- the browser receives thresholds and progress copy only through caller-scoped views;
- full reward definitions remain server-only;
- later stat growth, technique unlocks, achievements, and additional reward sources can build on the
  immutable event ledger without changing historical entries.

