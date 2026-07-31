# ADR 0020 — Limited partner library and frozen rest

## Status

Accepted — 2026-07-25

## Context

Digital Realms now stores durable partner identities, progression, health, techniques, combat
history, and a private Collection Journal. The next foundation must allow multiple partners without
turning care into an unbounded obligation or allowing inactive partners to decay while the player
cannot reasonably attend to them.

The player requires two distinct limits:

- how many partners may be raised simultaneously;
- how many partner identities may be owned in total.

The currently focused partner is also distinct from all partners whose time is running. Existing
`active_partner` data therefore remains a focus pointer, while partner lifecycle status determines
whether the partner is being raised or is resting in the library.

## Decision

The versioned library capacity path is:

| Milestone | Simultaneously raised | Total library capacity |
| --- | ---: | ---: |
| Initial | 1 | 4 |
| Tutorial complete | 2 | 8 |
| First Mega raised | 3 | 12 |
| Campaign expansion | 4 | 16 |

Every milestone adds one raising slot and four total library slots. The values are server-only
versioned content rather than reducer constants.

The tutorial milestone is currently bound to authoritative `tutorialStep >= 5`. It also permits one
idempotent claim of a second Pulseglass Egg. That Egg retains the normal acknowledgement,
incubation, hatch, provenance, and capacity checks.

The first-Mega milestone is stage-based and grants once after any owned form history first contains
stage `Mega`.

The campaign milestone is represented by the stable key
`library_milestone.campaign_expansion`, but its trigger is an explicit external grant until a
canonical campaign milestone key exists. No placeholder campaign chapter or mission identifier is
invented.

Partner status semantics are:

- `active` — occupies a raising slot and all authoritative elapsed-time systems run;
- `resting` — occupies only total library capacity and all authoritative partner time is frozen;
- `active_partner` — one focused raising partner used by Habitat, Battle, and care commands.

A resting partner cannot be focused. The original foundation required at least one partner to remain
in raising. ADR 0046 removes that restriction: the final eligible partner may also enter storage,
leaving no focused partner until one returns to raising.

While resting, no elapsed time advances for:

- care decay and sleep;
- evolution maturity;
- health recovery;
- health and lifecycle care-call deadlines;
- random-event response deadlines.

ADR 0046 expands this list to every partner-owned clock added after the original foundation,
including biological age, daily-rest phase, active training expiry, digestion, sanitation aging,
injury timing, recurring Care Mistake windows, and all future partner-local elapsed-time systems.

On entering rest, current elapsed state is materialized and the freeze starts. On returning to
raising, deadlines are shifted by the frozen duration, the care snapshot restarts at the resume
timestamp, and cumulative frozen time remains auditable.

## Consequences

- players can own multiple partners without hidden offline punishment;
- two raised partners can develop simultaneously even though only one is focused for commands;
- partner switching is server-authoritative and does not duplicate state;
- the library can later support expeditions, habitat assignment, retirement, and memorial states;
- total owned Egg and partner creation remains bounded by hatch-time capacity checks;
- release, death, retirement, trading, and paid capacity expansion remain outside this foundation.
