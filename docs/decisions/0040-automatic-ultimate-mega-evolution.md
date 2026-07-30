# ADR 0040 — Automatic Ultimate-to-Mega evolution

## Status

Accepted for G27.

## Context

G26 established one automatic, immutable higher-evolution attempt for every launch Champion route.
The same server-authoritative model is required for launch-ready Ultimate routes. The canonical
Pulseglass manifest currently marks only these Mega routes as launch content:

- `route.bastiora.auralith_sovereign`;
- `route.kernox.kinetarch`.

`route.hearthloom.havenwake` remains `future` and must not be activated or projected.

## Decision

- Bastiora and Kernox receive one scheduled automatic Mega attempt after 144000 active form seconds.
- Hearthloom remains without an automatic Mega clock until Havenwake becomes launch content.
- The attempt evaluates the route-specific requirement set, at least fifteen battles in the current
  form, and the existing lifetime win-ratio bands.
- The partial 40% and 70% bands perform exactly one server-owned roll. Blocked and guaranteed bands
  do not consume randomness.
- Success preserves the same pet identity, closes the Ultimate form, enters Mega, records an
  immutable evolution decision and window result, resets current-form V-Pet and battle counters, and
  initializes Mega progression, combat, care calls, and random-event state.
- Failure records one immutable terminal result and locks natural evolution for that Ultimate form.
- Existing Ultimate partners receive the standard migration grace window instead of an immediate
  retroactive resolution.
- The manual evolution reducer rejects launch Ultimate forms covered by the automatic clock.

## Consequences

- Auralith Sovereign and Kinetarch require complete runtime combat and shared-technique capability
  profiles.
- Perimeter Coordination and settlement-corridor evidence remain usable by Bastiora; Precision
  Release and tri-core calibration remain usable by Kernox.
- The public client receives only clock state and a coarse terminal reason. Hidden scores, blockers,
  route candidates, and rolls remain private server data.
- Enabling Havenwake requires a separate accepted content and implementation gate.
