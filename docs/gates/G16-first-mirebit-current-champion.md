# G16 — First Mirebit current Champion

## Status

PASSED

## Purpose

Prove that Mirebit can reach Skyribbon through explicit agility, wind, controlled-feeding, and
curious-calm evidence, while Tidecoil remains the higher-priority specialist and Patchmire remains a
strict fallback.

## Acceptance criteria

- the canonical Skyribbon requirement set validates and uses priority `100`;
- Mirebit selection is Tidecoil → Skyribbon → Veilwing → Kilnkin → Patchmire;
- readiness exposes Crosswind Balance, open-air current count, Light Explorer Meals, satiety ceiling,
  and calm curiosity without exposing private resonance scores;
- Skyribbon wins over a ready Patchmire fallback;
- Tidecoil wins when both specialist routes are ready;
- evolution preserves partner ID and writes one immutable Mirebit decision snapshot;
- Skyribbon receives Crosswind Spiral and Weather Glyph and can complete Champion practice;
- Journal, form history, loadout, progression, and library remain consistent;
- schema 25→26 preserves historical state and creates no retrospective Skyribbon rows;
- desktop and Pixel 7 isolated-Maincloud flows pass;
- the temporary verification database is deleted.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm test:e2e
corepack pnpm smoke:migration:skyribbon-champion
corepack pnpm smoke:shared-fast:g16
```

## Evidence

- local cross-stack passed Skyribbon-over-Patchmire and Tidecoil-over-Skyribbon;
- content validation completed with zero errors and 59 pre-existing brief warnings;
- 125/125 unit tests and both production builds passed;
- baseline Playwright passed 18/18;
- schema 25→26 preserved historical Cinderlyn and Mirebit state with zero retrospective Skyribbon
  partner, form, or decision rows;
- isolated Maincloud passed both priority scenarios on Desktop Chrome and Pixel 7;
- two open canonical Skyribbon forms and two open canonical Tidecoil forms were recorded;
- two immutable Skyribbon decisions preserve Crosswind Balance, open-current, light-meal, satiety,
  curious-calm, health, and bond evidence;
- two immutable Tidecoil decisions prove the `110 > 100` specialist boundary;
- zero competing Champion decisions occurred in the fixture;
- all four Champion loadouts contain their canonical techniques;
- 20 technique-knowledge rows and six practice battles were verified;
- the temporary Maincloud database was deleted and its absence confirmed;
- full verification on the actual main checkout passed with no dependency violations, 125/125 unit
  tests, reproducible generated content and bindings, both production builds, and private-content
  bundle isolation;
- baseline Playwright on the actual main checkout passed 18/18;
- permanent Vercel staging serves the schema-26 client, Skyribbon Habitat copy, Light Explorer Meal,
  and Crosswind Balance content;
- permanent `digital-realms-staging-talorvi` runs module `0.26.0-mirebit-current-champion`, schema
  `26`;
- permanent migration preserved all historical counters and created zero retrospective Skyribbon
  partner, form, or decision rows;
- remote Vercel-to-Maincloud diagnostic passed in 2.1 seconds and recorded
  `web-diagnostic-6ae47eed-55bc-4a4b-a104-bebcec56ecfc`.
