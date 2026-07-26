# ADR 0027 — Mirebit current Champion and explicit controlled feeding

## Status

Accepted.

## Decision

Skyribbon is the second Mirebit specialist Champion and uses route priority `100`, below Tidecoil
(`110`) and above Veilwing (`90`), Kilnkin (`80`), and Patchmire (`0`).

The route does not introduce a hidden weight or aerodynamics simulation. Controlled weight is
represented by explicit Light Explorer Meal history, a current satiety ceiling, total current-form
training, Crosswind Balance practice, and repeated open-air current exposure. Calm curiosity is
derived from existing curiosity, patience, and discipline axes.

The existing generic Champion readiness fields are reused. Environment progress carries an exact
exposure count for Skyribbon, care-action progress carries Light Explorer Meal history, and
care-state progress exposes the current satiety value against a maximum threshold. The private
resonance score remains server-only.

## Consequences

- evolution remains server-authoritative and deterministic;
- feeding history and current satiety remain separate evidence;
- Tidecoil wins whenever both Mirebit specialist routes are ready;
- Skyribbon wins over shared positive routes and Patchmire;
- ordinary future routes may reuse count-based environment readiness without changing the view;
- combat expresses route control through reusable bounded speed and mark statuses rather than a
  Skyribbon-specific engine branch.
