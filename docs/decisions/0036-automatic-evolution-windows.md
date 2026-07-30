# ADR 0036 — Automatic evolution windows

## Status

Accepted for Phase 22 foundation implementation.

## Context

The current growth flow is server-authoritative when evaluating requirements, but the browser still
chooses when to execute the transition and sends a `routeKey` through `evolve_partner`. That makes
evolution behave like a claimable reward instead of a consequence of raising a partner through one
complete form window.

Digital Realms already persists the pieces required for automatic resolution:

- immutable form history;
- deterministic route evaluation and tie-breaking;
- versioned requirement content;
- partner-specific frozen-time accounting;
- immutable evolution decisions;
- idempotent command handling.

## Decision

Evolution is resolved automatically by the authoritative SpaceTimeDB module when the current form's
versioned evolution window becomes due.

The browser does not choose a route and does not confirm a ready transition.

Each raised partner owns an independent evolution clock. `activePartner` remains a focus and UI
selection only; it does not control whether a partner ages or evolves.

Sleeping does not pause the evolution clock. Moving a partner into the resting library pauses the
clock and removes its scheduled job. Returning the partner to a raising slot restores exactly the
remaining time.

The scheduled resolver records the planned transition time separately from the actual execution time.
Form history uses the planned time so infrastructure delay does not extend a form.

The first implementation slice activates only `Blinkseed → Pollen`. The same clock and resolver are
designed for later automatic Rookie, Champion, Ultimate, and Mega resolution.

## Persistence

The module adds:

- `partner_evolution_clock` — mutable state of the current form window;
- `partner_evolution_schedule` — private SpaceTimeDB scheduled rows;
- `partner_evolution_window_result` — immutable outcome ledger for every resolved window.

Scheduled rows are guarded by their private persisted schedule key and ID, partner ID, player ID,
form sequence, clock revision, and planned timestamp. A forged, early, duplicated, or stale call is a
safe no-op because it cannot satisfy the persisted schedule comparison.

## Compatibility

`evolve_partner` remains temporarily available as a compatibility adapter. It no longer grants the
browser route authority for the automatic Blinkseed slice. The new web client does not call it for
that transition.

## Consequences

- evolution can occur while the player is offline;
- all raised terrariums continue developing independently;
- the client can display an estimated window without loading hidden route logic;
- migrations must backfill clocks without causing immediate surprise transitions;
- future failed evolution windows need an explicit persisted outcome rather than indefinite waiting.

## Implemented foundation

Schema 39 activates automatic `Blinkseed → Pollen`, including offline execution, immutable window
results, migration grace, Habitat countdown, compatibility with the former reducer, and exact
pause/resume behavior for resting partners. Later forms remain on the previous manual execution path
until their complete result matrices are approved.
