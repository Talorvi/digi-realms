# G14 — First shared energy Champion

## Status

PASSED

## Purpose

Prove that Cinderlyn and Mirebit can independently reach Kilnkin through source-specific energy routes,
that higher-priority identities remain authoritative, and that Patchmire stays a strict fallback.

## Acceptance criteria

- both canonical Kilnkin requirement sets validate and use priority `80`;
- one authoritative snapshot evaluates every available route for the active Rookie;
- Rampartusk/Tidecoil and Veilwing outrank Kilnkin; Kilnkin outranks Patchmire;
- readiness exposes Rhythm Vent, warmth, and energetic expression without private scores;
- evolution preserves partner ID and writes one immutable source-specific decision;
- Kilnkin receives Furnace Step and Core Flash and can complete Champion practice;
- Journal, form history, loadout, progression, and library remain consistent;
- schema 23→24 preserves historical state and creates no retrospective Kilnkin rows;
- desktop and Pixel 7 isolated-Maincloud flows pass for both sources;
- temporary verification databases are deleted.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm test:e2e
corepack pnpm smoke:migration:kilnkin-champion
corepack pnpm smoke:shared-fast:g14
```

## Evidence

- full repository verification passed with 125/125 unit tests and production builds;
- baseline Playwright passed 18/18;
- schema 23→24 preserved historical Cinderlyn and Mirebit state with zero retrospective Kilnkin rows;
- local cross-stack passed both source routes;
- isolated Maincloud passed both routes on Desktop Chrome and Pixel 7;
- four open canonical Kilnkin forms and four immutable source-specific decisions were recorded;
- zero non-Kilnkin Champion decisions occurred in the fixture;
- all four loadouts contain Furnace Step and Core Flash;
- 20 technique-knowledge rows and eight practice battles were verified;
- the temporary Maincloud database was deleted and its absence confirmed;
- permanent Vercel serves the schema-24 client and Kilnkin Habitat chunk;
- permanent `digital-realms-staging-talorvi` runs module `0.24.0-shared-energy-champion`, schema `24`;
- all 15 Egg, 14 partner, 24 form, 14 focus, progression, health, combat, and decision counters were
  identical before and after permanent migration;
- permanent staging contains zero retrospective Kilnkin partners, forms, or decisions;
- remote Vercel-to-Maincloud diagnostic passed and recorded ping count `57`;
- an accidentally created empty `digital-realms-staging` database was deleted immediately and its
  absence was confirmed before the canonical target was migrated.
