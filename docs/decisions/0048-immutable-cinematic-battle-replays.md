# ADR 0048 — Immutable cinematic battle replays

## Status

Accepted — 2026-08-01.

## Context

Digital Realms resolves battles authoritatively on the server. Players prepare partners, techniques,
and strategy order before combat, but they do not submit commands during the battle itself. The first
Battle screen exposed the immutable result as final statistics and a chronological technical event
log. That was useful for verification but did not make an automatic battle interesting to watch.

The battle engines already persist enough ordered information to reconstruct presentation state:
round boundaries, actors, targets, technique keys, hit results, health, energy, barriers, statuses,
reactions, and the final result. Re-running combat in the browser would risk diverging from the
authoritative outcome and is therefore not acceptable.

## Decision

- The browser presents combat as a replay of persisted immutable events. It never resolves damage,
  chooses techniques, changes targets, or rolls randomness.
- A client-only Battle Director groups low-level events into cinematic beats such as intro, round,
  action, wait, and finish.
- One action beat may contain the technique event plus damage, barrier, healing, status, energy, and
  reaction events that belong to that action.
- Replay state is reconstructed incrementally from the exact stored before/after values.
- The default view is cinematic. The original event payload remains available in an optional tactical
  log for debugging and advanced players.
- Players may pause, resume, step between beats, change playback speed, skip to the result, and replay
  the battle. These controls affect presentation only.
- Practice and rich 1v1 battles share the same replay route and presentation components.
- The first stage uses reusable animation archetypes and school-themed effects rather than a unique
  animation implementation for every technique.
- Battle Pressure is represented visually from round 11 onward, matching Combat Balance V2 without
  creating a second gameplay rule.
- The replay respects `prefers-reduced-motion` and remains usable without continuous motion.
- Presentation metadata and sprite selection stay outside authoritative combat content.

## Temporary sprite policy

The first vertical slice temporarily maps current Pulseglass combatants and practice opponents to the
existing Underbloom Covenant `512x448` draft atlas previews. Each atlas is interpreted as eight
`64x64` columns and seven animation rows.

This mapping:

- is explicitly non-canonical;
- does not rename species or alter battle snapshots;
- exists only in the client presentation catalog;
- may be replaced by approved per-species runtime strips without changing replay events or the Battle
  Director API.

## Consequences

- Automatic battles become a watchable game experience while remaining server-authoritative.
- Replays remain deterministic even after presentation art, timing, and effects change.
- Technical combat events are no longer the primary UI, but they remain inspectable.
- The first release covers 1v1 practice and rich combat. Team formation choreography, sound, music,
  camera moment scoring, and final species-specific sprites remain follow-up work.
- No database or SpaceTimeDB schema migration is required.
