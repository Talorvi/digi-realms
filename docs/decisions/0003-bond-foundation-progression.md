# ADR 0003 — Bond foundation progression

## Status

Accepted for the Phase 2 foundation slice.

## Context

The canonical gameplay plan defines five bond levels and names evolution and major memories as
valid sources of bond growth. It does not define numeric thresholds or event values. Phase 2 needs a
deterministic `bond.normalized_level` metric before Rookie route evaluation can be implemented.

Current gameplay does not yet have legitimate care calls, grace periods, sickness recovery,
expeditions, battles, favourite activities, or difficult challenges. Awarding bond for ordinary
feed, clean, sleep, or wake button presses would therefore invent semantics that the canonical
systems explicitly attach to richer events.

## Decision

Bond uses versioned integer experience and five stable levels:

| Level | Minimum experience | Normalized level |
| --- | ---: | ---: |
| Familiar | 0 | 0.00 |
| Trusted | 250 | 0.25 |
| Close | 600 | 0.50 |
| Devoted | 1200 | 0.75 |
| Unbreakable | 2000 | 1.00 |

The foundation ruleset initially defines one automatic event:

| Event | Experience |
| --- | ---: |
| Shared evolution memory | 100 |

One evolution creates visible progress but does not automatically satisfy the existing
`bond.normalized_level >= 0.25` Cinderlyn signal. Future legitimate care-call responses, favourite
activities, recovery, expeditions, battles, and major memories may add further versioned events.

Bond never decays from ordinary absence. Reduction remains deferred until severe neglect or release
semantics exist.

## Consequences

- Bond state and events remain server-authoritative and private.
- Levels are derived deterministically from experience and the pinned ruleset.
- Existing partners migrate safely to Familiar with zero experience.
- Current care evidence remains neutral and does not silently grant bond.
- Numeric values are replaceable only through a new ruleset version; existing partner state keeps
  its pinned ruleset.
