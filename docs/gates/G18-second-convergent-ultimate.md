# G18 — Second convergent Ultimate

## Status

PASSED

## Purpose

Prove that Gravemaw, Kilnkin, and Tidecoil can converge on Kernox while preserving distinct force
release history and demonstrating controlled use of both source techniques.

## Acceptance criteria

- all three canonical Kernox requirement sets validate;
- Gravemaw, Kilnkin, and Tidecoil can each reach Kernox transactionally;
- readiness exposes maturity, level, Champion practice, Precision Release, dual-technique battles,
  route-technique use, three-core calibration, bond, health, and inherited release;
- dual-technique evidence is derived from immutable practice-battle events;
- evolution preserves the same partner ID and writes one immutable Ultimate decision snapshot;
- every Kernox receives Core Compression and Judgment Release;
- Gravemaw-route Kernox receives only Mass Vector Release;
- Kilnkin-route Kernox receives only Furnace Cadence Release;
- Tidecoil-route Kernox receives only Depth Pressure Levy;
- Kernox can complete deterministic Ultimate practice;
- Journal, form history, loadout, progression, and library remain consistent;
- schema 27→28 preserves historical state and creates no retrospective Kernox rows;
- all three routes pass on Desktop Chrome and Pixel 7 against isolated Maincloud;
- the temporary verification database is deleted.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm test:e2e
corepack pnpm smoke:migration:kernox-ultimate
corepack pnpm smoke:shared-fast:g18
```

## Evidence

- content generation and validation pass with zero errors;
- content tests pass 14/14;
- local cross-stack passes Gravemaw, Kilnkin, and Tidecoil convergence with distinct releases;
- schema 27→28 preserves historical Cinderlyn and Mirebit state with zero retrospective Kernox
  partners, forms, or decisions;
- isolated Maincloud passes all three routes on Desktop Chrome and Pixel 7;
- six open canonical Kernox forms and six immutable Ultimate decisions are recorded;
- each route occurs exactly twice and preserves Precision Release, dual-technique battle,
  route-technique use, three-core calibration, bond, health, maturity, level, and practice evidence;
- every Kernox loadout contains Core Compression and Judgment Release;
- exactly two loadouts contain Mass Vector Release, two Furnace Cadence Release, and two Depth
  Pressure Levy;
- 48 technique-knowledge rows and 18 practice battles are verified;
- zero competing Ultimate decisions occur in the fixture;
- the temporary Maincloud database is deleted and its absence is confirmed;
- permanent Vercel staging serves the schema-28 client, subscribes to `my_kernox_readiness`, and
  contains the Kernox, Precision Release, and inherited-release Habitat surface;
- permanent `digital-realms-staging-talorvi` runs module `0.28.0-compression-ultimate`, schema `28`;
- permanent migration preserved 15 Eggs, 14 partners, 24 form rows, 14 active partners, one
  progression row, one health row, and all zero-valued battle, loadout, knowledge, and decision
  counters;
- permanent migration created zero retrospective Kernox partners, forms, or decisions and preserved
  the zero Bastiora partner counter;
- remote Vercel-to-Maincloud diagnostic passed in 4.4 seconds and recorded reducer ping
  `web-diagnostic-42b6e89f-9616-429b-98a4-272d2e8b3425`.
