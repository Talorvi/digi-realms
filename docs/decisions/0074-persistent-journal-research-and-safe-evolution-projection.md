# ADR 0074 — Persistent journal research and safe evolution projection

## Status

Accepted.

## Context

The first Collection Journal projected discovered species, learned techniques, and partner history,
but research tiers, account rank, achievements, and research missions were calculated only in the
browser. The browser also lacked a server-owned evolution-tree projection, so a complete tree could
not be rendered without risking the disclosure of hidden species and route keys.

## Decision

SpaceTimeDB owns persistent journal and account progression through idempotent event ledgers and
player-scoped aggregates.

- Species research stores points and the exact `recognized`, `observed`, `researched`, or `mastered`
  state. Evidence is awarded for hatching, evolution, revisiting a form, observations, clues,
  authoritative battles, technique unlocks, and mission unlocks.
- Account progression stores experience, level, and title. Experience is derived from immutable
  gameplay records rather than browser actions.
- Mission unlocks and achievements are persistent player records reconciled from authoritative
  milestones.
- Existing `partner_journal_observation` and `partner_research_clue` rows remain the detailed source
  records. New aggregates do not replace or rewrite them.
- The migration reconciler scans existing histories and writes deterministic source IDs. Repeating
  the reconciliation cannot duplicate points, experience, unlocks, or achievements.
- The public evolution tree is generated server-side from every canonical evolution-line manifest
  and exposed only through caller-scoped views. Discovered nodes may expose their stable keys.
  Undiscovered and future nodes receive anonymous line-and-stage-scoped IDs, generic labels, and no
  species key. Undiscovered edges expose no route key and only generic hints.

## Research thresholds

| State | Minimum points |
| --- | ---: |
| Recognized | 1 |
| Observed | 5 |
| Researched | 12 |
| Mastered | 25 |

The thresholds and evidence values live in `@digital-realms/domain/journal`; Vue components only
render the projected result.

## Consequences

- Journal progression is stable across devices and reconnects.
- Existing accounts receive a deterministic backfill after schema 49 is upgraded to schema 50.
- The client can render the complete canonical graph shape for Pulseglass and Underbloom without
  importing private manifests or hidden route definitions.
- Adding future research evidence, achievements, or mission conditions requires an explicit domain
  and migration decision rather than a UI-only formula.
