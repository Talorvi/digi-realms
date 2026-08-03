# G48 — Concurrent movement windows

## Gate statement

All eligible team-combat actors move within one shared, deterministic round window, with tick-level
collision reservations and grouped 2.5D replay presentation.

## Acceptance criteria

- every movement event in a round shares the same start tick and movement-window ID;
- reservation priority follows stable initiative order;
- every same-tick living-unit pair remains at least 700 milli-tiles apart;
- direct swaps are rejected;
- blocked actors never use an unvalidated stationary fallback;
- casts begin no earlier than the final movement completion tick;
- post-movement technique selection uses current usefulness and geometry;
- target caps remain maxima after spatial movement;
- replay groups one movement window into one beat;
- older movement streams remain replayable;
- module version is `0.56.0-concurrent-movement-windows`;
- schema remains 49.

## Explicit non-goals

- projectiles;
- moving while casting;
- mid-path interruption;
- terrain-aware navigation;
- knockback, pull, or dash.

## Verification

- content, domain, test-support, and web unit tests;
- complete workspace format, lint, type, architecture, and build verification;
- local module migration smoke;
- Maincloud team-combat E2E smoke.
