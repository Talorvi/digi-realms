# ADR 0039: Automatic Champion-to-Ultimate evolution

## Status

Accepted.

## Context

Champion-to-Ultimate routes already had server-private mastery requirements, but players still completed
the transition by clicking a route-specific evolve button. G23 introduced authoritative evolution clocks,
and G25 introduced one battle record shared by practice, rich, team PvE, and team PvP combat. The two
foundations now need one terminal higher-stage resolution.

## Decision

Every supported Champion form receives one automatic evolution window:

- Rampartusk, Veilwing, and Skyribbon evaluate their Bastiora route;
- Gravemaw, Kilnkin, and Tidecoil evaluate their Kernox route;
- Patchmire evaluates its Hearthloom route.

The production deadline is 115,200 active seconds after entering Champion. Library rest pauses the clock.
At the deadline, the server performs these checks in order:

1. evaluate the existing route-specific mastery and health requirements;
2. require at least 15 completed battles in the current Champion form;
3. derive the battle tier from lifetime win ratio;
4. resolve the final chance once.

The battle tiers are:

- below 40% lifetime wins: blocked;
- 40% through 69.9%: 40% chance;
- 70% through 79.9%: 70% chance;
- 80% or more: guaranteed.

Blocked and guaranteed tiers do not consume random state. Probabilistic tiers consume exactly one roll in
the inclusive range 0–999, succeeding when the roll is lower than the chance in permille.

Every window writes one immutable `partner_evolution_window_result`. A successful attempt also writes the
existing route decision and enters the Ultimate form. A failed requirement check, blocked battle tier, or
failed roll leaves the partner in Champion, marks the clock as failed, and permanently closes natural
evolution for that form. Additional care, battles, reloads, or reducer retries cannot reopen the window.

The legacy `evolve_partner` reducer rejects all forms whose growth rules are automatic. It remains present
only for compatibility with non-automatic stages.

Schema 42 activates newly enabled Champion clocks during migration. Existing schema-41 Champions receive
the standard 24-hour migration grace instead of resolving immediately from historical elapsed time.

## Consequences

- Higher evolution is server-authoritative and does not depend on an open browser.
- All combat modes contribute to the 15-battle requirement.
- The final random decision is bounded, single-use, and auditable.
- Failure is meaningful and permanent for the current form.
- Habitat communicates the window and its terminal result without exposing the target species beforehand.
- Ultimate-to-Mega clocks remain disabled until complete Mega route and failure policies are available.
