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
- permanent Vercel staging serves the schema-27 client, subscribes to `my_ultimate_readiness`, and
  contains the Bastiora, Perimeter Coordination, and inherited-route Habitat surface;
- permanent `digital-realms-staging-talorvi` runs module
  `0.27.0-first-convergent-ultimate`, schema `27`;
- permanent migration preserved 15 Eggs, 14 partners, 24 form rows, 14 active partners, one
  progression row, one health row, and all zero-valued battle, loadout, knowledge, and decision
  counters;
- permanent migration created zero retrospective Bastiora partners, forms, or decisions;
- remote Vercel-to-Maincloud diagnostic passed in 2.3 seconds and recorded reducer ping
  `web-diagnostic-1072f8de-8d4e-4c7d-b87f-13f449cc4a1d`.
