# ADR 0016 — Persistent partner health is separate from battle HP

## Status

Accepted — 2026-07-25

## Context

The practice-battle engine uses health points as a bounded per-battle resource. Those points are part
of an immutable combat snapshot and have no meaning after the battle result is written. Persistent
partner health instead describes longer-lived conditions, symptoms, treatments, restrictions, and
recovery.

Conflating the two would allow a replay or balance update to mutate the living partner, make practice
battles unexpectedly dangerous, and force background mutation jobs for recovery timers.

## Decision

- Battle HP remains isolated inside each battle snapshot and replay.
- Persistent health uses a separate partner-owned aggregate with statuses `healthy`, `condition`, and
  `recovering`.
- Conditions and treatments are versioned server-only content.
- Recovery is derived from a saved `recoveryReadyAt` and reconciled on reconnect or an authoritative
  command; no minute-by-minute job scans partners.
- The first G5 slice supports only mild, reversible Signal Strain.
- Signal Strain is triggered by two consecutive Overclock Sprint actions for a Rookie and blocks
  further training until recovery.
- Guided Recovery resolves the health call and changes the partner to `recovering`; production
  recovery lasts fifteen minutes.
- Health calls in this slice never generate care mistakes.
- Practice battles grant no persistent injury and remain available during mild Signal Strain.
- Death, revival, permanent injury, treatment inventory, and worsening severity are excluded from G5.

## Consequences

- historical combat remains reproducible without affecting the current partner;
- safe care actions can continue during a mild condition;
- existing partners receive one healthy revision-zero state on their first connection after schema
  migration, without synthetic illness, event, or call history;
- fast tests may override recovery to one second in an isolated module while canonical content remains
  fifteen minutes;
- later severe conditions may restrict battle or require items without changing the separation
  between combat HP and persistent health.

