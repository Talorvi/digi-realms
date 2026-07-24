# ADR 0013 — Combat phase numbering and first deterministic slice

## Status

Accepted — 2026-07-24

## Context

Two historical planning documents use different phase numbers:

- `docs/architecture-plan.md` labels battle MVP as product Phase 4, after progression and health;
- `docs/core-gameplay-systems.md` labels combat and PvE foundation as delivery Phase 3.

The agent implementation roadmaps have already completed Phase 1 as the playable care loop and Phase
2 as deterministic growth and evolution. The next approved implementation work is combat and PvE.
Leaving the numbering ambiguous would make task IDs, gates, and release evidence difficult to follow.

## Decision

The next agent implementation roadmap is named **Phase 3 — deterministic combat and practice PvE**.

This naming applies to implementation tasks and gates only. The older product roadmap remains useful
historical planning context; its former “Phase 4 — Battle MVP” describes the same broad capability.

The first slice is deliberately bounded to:

- immutable combatant inputs;
- versioned technique and practice-encounter content;
- explicit unsigned 32-bit seeds;
- integer-only damage, energy, barrier, initiative, accuracy, cooldown, and round-limit rules;
- automatic strategy order for a safe practice opponent;
- a complete immutable event log;
- no rewards, health injuries, death, inventory, PvP, matchmaking, or permanent care mutation.

## Consequences

- deterministic combat can be tested before persistence and UI are introduced;
- Cinderlyn and Mirebit use canonical technique names from their creature records;
- normal techniques remain data, not species-specific classes;
- server persistence must snapshot all inputs needed for replay before G4 can pass;
- statuses, loadouts, reducers, replay projections, and the Battle screen remain separate focused tasks;
- health/progression work is not silently implemented inside combat reducers.

