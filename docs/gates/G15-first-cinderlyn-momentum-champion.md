# G15 — First Cinderlyn momentum Champion

## Status

PASSED

## Purpose

Prove that Cinderlyn can reach Gravemaw through explicit abundance and controlled-force evidence,
while Rampartusk remains the higher-priority specialist and Patchmire remains a strict fallback.

## Acceptance criteria

- the canonical Gravemaw requirement set validates and uses priority `95`;
- Cinderlyn selection is Rampartusk → Gravemaw → Veilwing → Kilnkin → Patchmire;
- readiness exposes Controlled Impact, Dense Training Rations, satiety, and power expression without
  exposing private resonance scores;
- Gravemaw wins over a ready Patchmire fallback;
- Rampartusk wins when both specialist routes are ready;
- evolution preserves partner ID and writes one immutable Cinderlyn decision snapshot;
- Gravemaw receives Quarry Windup and Mass Driver and can complete Champion practice;
- Journal, form history, loadout, progression, and library remain consistent;
- schema 24→25 preserves historical state and creates no retrospective Gravemaw rows;
- desktop and Pixel 7 isolated-Maincloud flows pass;
- the temporary verification database is deleted.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm test:e2e
corepack pnpm smoke:migration:gravemaw-champion
corepack pnpm smoke:shared-fast:g15
```

## Evidence

- full repository verification passed with 125/125 unit tests and production builds;
- baseline Playwright passed 18/18;
- schema 24→25 preserved historical Cinderlyn and Mirebit state with zero retrospective Gravemaw rows;
- local cross-stack passed Gravemaw-over-Patchmire and Rampartusk-over-Gravemaw;
- isolated Maincloud passed both priority scenarios on Desktop Chrome and Pixel 7;
- two open canonical Gravemaw forms and two open canonical Rampartusk forms were recorded;
- two immutable Gravemaw decisions preserve Controlled Impact, dense-ration, satiety, and power evidence;
- two immutable Rampartusk decisions prove the `100 > 95` specialist boundary;
- zero competing Champion decisions occurred in the fixture;
- all four Champion loadouts contain their canonical techniques;
- 20 technique-knowledge rows and six practice battles were verified;
- the temporary Maincloud database was deleted and its absence confirmed.
- permanent Vercel staging serves the schema-25 client and Gravemaw Habitat surface;
- permanent `digital-realms-staging-talorvi` runs module
  `0.25.0-cinderlyn-momentum-champion`, schema `25`;
- permanent migration preserved all historical counters and created zero retrospective Gravemaw
  partner, form, or decision rows;
- remote Vercel-to-Maincloud diagnostic passed and recorded an explicit schema-25 reducer ping.

