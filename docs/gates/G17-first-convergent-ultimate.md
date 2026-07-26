# G17 — First convergent Ultimate

## Status

PASSED

## Purpose

Prove that three distinct Champion routes can converge on Bastiora without losing partner identity,
source evidence, or route-specific combat history.

## Acceptance criteria

- all three canonical Bastiora requirement sets validate;
- Rampartusk, Veilwing, and Skyribbon can each reach Bastiora transactionally;
- readiness exposes maturity, level, Champion practice, Perimeter Coordination, route-technique use,
  settlement corridors, bond, health, and the inherited route technique;
- evolution preserves the same partner ID and writes one immutable Ultimate decision snapshot;
- every Bastiora receives Interception Lattice and Route Counterpulse;
- Rampartusk-route Bastiora receives only Guardian Bulwark;
- Veilwing-route Bastiora receives only Silent Perimeter;
- Skyribbon-route Bastiora receives only Tailwind Corridor;
- Bastiora can complete deterministic Ultimate practice;
- Journal, form history, loadout, progression, and library remain consistent;
- schema 26→27 preserves historical state and creates no retrospective Bastiora rows;
- all three routes pass on Desktop Chrome and Pixel 7 against isolated Maincloud;
- the temporary verification database is deleted.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm test:e2e
corepack pnpm smoke:migration:bastiora-ultimate
corepack pnpm smoke:shared-fast:g17
```

## Evidence

- content generation and validation pass with zero errors;
- 125/125 repository tests pass;
- local cross-stack passes Rampartusk, Veilwing, and Skyribbon convergence with distinct loadouts;
- schema 26→27 preserves historical Cinderlyn and Mirebit state with zero retrospective Bastiora
  partners, forms, or decisions;
- full repository verification passes with 125/125 unit tests, production builds, architecture
  checks, binding drift checks, and server-private bundle protection;
- baseline Playwright passes 18/18;
- isolated Maincloud passes all three routes on Desktop Chrome and Pixel 7;
- six open canonical Bastiora forms and six immutable Ultimate decisions are recorded;
- each route occurs exactly twice and preserves perimeter, route-technique, settlement-corridor,
  bond, health, maturity, level, and practice evidence;
- every Bastiora loadout contains Interception Lattice and Route Counterpulse;
- exactly two loadouts contain Guardian Bulwark, two Silent Perimeter, and two Tailwind Corridor;
- 48 technique-knowledge rows and 18 practice battles are verified;
- zero competing Ultimate decisions occur in the fixture;
- the temporary Maincloud database is deleted and its absence is confirmed;
- permanent deployment evidence is pending.
