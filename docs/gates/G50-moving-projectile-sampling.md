# G50 — Moving projectile sampling

## Gate statement

A launched projectile can remain active across a later movement window and resolve collision against
the authoritative position of a moving combatant at the projectile tick.

## Acceptance criteria

- combatant readiness is tracked independently;
- recovering actors do not move or begin another cast;
- other ready actors can open a later movement window;
- projectiles advance through scheduled path steps;
- collision uses movement reservations from the same tick;
- a combatant outside the launch path can enter and intercept later;
- actual impact and effect target reflect the moving interceptor;
- pending lifecycle work completes before final scoring;
- replay shows overlapping movers and impact-time positions;
- old replay payloads remain readable;
- schema remains 49.

## Explicit non-goals

- stopping or replanning a movement path after mid-window defeat;
- terrain and line-of-sight collision;
- homing, piercing, splash, reflection, and projectile destruction;
- client-owned movement or collision decisions.

## Verification

- domain tests for cross-window interception and recovering waits;
- replay test for impact-time moving position reconstruction;
- full workspace verification and private-bundle check;
- local migration from module `0.57`;
- two-pass Maincloud team-combat smoke.
