# ADR 0044 — Organic waste and integrated cleaning

## Status

Accepted — 2026-07-31.

## Context

Hygiene was previously only a decaying numeric care stat. Feeding had no persistent digestive outcome,
the terrarium could not become visibly dirty, and returning after an offline period never revealed a
changed sanitation state. A separate waste-cleaning action would duplicate the existing pet-cleaning
interaction and make routine care unnecessarily fragmented.

Waste must remain its own environmental system. It is not a disease, injury, failed battle, or Care
Mistake. It may affect hygiene and mood, while later biological content may use prolonged sanitation
exposure as one input among several.

## Decision

- Foods add content-driven digestion units. Every 250 units create one pending waste cycle.
- A cycle is scheduled once, with a persisted server-authoritative delay between one and three hours.
- Each terrarium stores at most three visible waste objects. Additional cycles increase bounded
  sanitation pressure instead of creating an unbounded number of sprites.
- Waste objects store their position, visual variant, spawn time, stale threshold, decomposition
  threshold, and removal metadata.
- Waste is fresh for four hours, stale until twelve hours, and decomposing afterwards.
- Sanitation is derived as `clean`, `watch`, `dirty`, or `hazardous` from active objects, their age, and
  overflow pressure.
- Dirty sanitation raises hygiene decay to 125%; hazardous sanitation raises it to 150% and applies a
  small mood penalty.
- Care advancement is split at waste-age boundaries. Offline results therefore match connected results
  without a minute-by-minute cron.
- One existing `cleanPartner` command washes the creature, removes every active waste object, resets
  sanitation pressure, and resolves the sanitation call in the same transaction.
- There is no separate waste-cleaning reducer, button, inventory item, or economy cost in this slice.
- Sanitation calls are informational and always use `canGenerateCareMistake = false`.
- Resting-library partners freeze digestive timers and waste ageing together with their other personal
  timers.

## Migration

- Schema 47 adds digestive state, waste objects, immutable waste events, one scheduled waste row per
  partner, and sanitation calls.
- Existing partners receive zero digestion units, no pending waste, no overflow pressure, sequence one,
  and no retroactive waste objects.
- Existing care, hygiene, terrarium appearance, and lifecycle state are preserved.

## Consequences

- Feeding now has a delayed, visible biological consequence.
- The terrarium can communicate neglect without converting environment state into a Care Mistake.
- Cleaning remains one clear player action rather than two adjacent buttons with overlapping meaning.
- Later diseases may consume sanitation exposure without changing this aggregate.
