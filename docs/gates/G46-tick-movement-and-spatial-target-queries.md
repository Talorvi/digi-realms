# G46 — Tick movement and spatial target queries

## Gate statement

Authoritative team combat resolves movement as a deterministic tick path and derives final targets
from canonical battlefield geometry after movement.

## Acceptance criteria

- the battle owns a monotonic tick timeline;
- movement path steps are ordered and speed bounded;
- occupied points cannot be crossed through exact overlap;
- movement events expose their complete path and tick range;
- line, cone, circle, ring, single, and battlefield queries execute in the domain;
- target caps apply after geometric eligibility;
- aim selection and tie-breaking are deterministic under input reordering;
- cast and recovery ticks advance the timeline;
- replay uses authoritative aim and timing metadata;
- old event streams retain deterministic presentation fallback;
- schema remains 49 and server-private content remains excluded from the web bundle.

## Explicit non-goals

- concurrent movement;
- full navigation meshes;
- line-of-sight terrain;
- interruption and projectile event kinds;
- manual control during battle.

## Verification

- domain and canonical-content suites;
- team replay director and battlefield presentation suites;
- complete workspace verification;
- local module migration smoke from 0.53 to 0.54.
