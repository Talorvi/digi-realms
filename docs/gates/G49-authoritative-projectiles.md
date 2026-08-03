# G49 — Authoritative projectiles

## Gate statement

At least one live bounded-team technique launches a server-owned projectile whose travel, collision,
interception, impact, and recovery are reproducible from immutable events.

## Acceptance criteria

- canonical content validates projectile speed, radius, and collision as one complete configuration;
- instant profiles remain backward compatible;
- ranged fast and ranged heavy profiles compile projectile metadata;
- cast start records a distinct launch and impact tick;
- projectile path positions are deterministic and tick-addressable;
- first-enemy interception can replace the intended target;
- the intercepting combatant receives the authoritative effect;
- defeat after launch does not delete the projectile;
- defeat before launch still interrupts the cast;
- Cinder Spit is active in the live team slice;
- Cinderlyn receives Cinder Spit in its server-owned team strategy without mutating the V1 loadout;
- replay shows separate launch and travel beats;
- old replay payloads remain readable;
- schema remains 49 and private content stays outside the browser bundle.

## Explicit non-goals

- moving-target collision during flight;
- terrain and line-of-sight blockers;
- homing, piercing, bouncing, or reflected projectiles;
- projectile splash damage;
- manual aiming or player-controlled projectile steering.

## Verification

- content, domain, test-support, and replay unit suites;
- full workspace verification and server-private bundle check;
- local module migration from `0.56.0-concurrent-movement-windows`;
- two-pass Maincloud team-combat smoke with persisted projectile lifecycle events.
