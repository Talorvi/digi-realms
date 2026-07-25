# G10 — First Champion evolution

STATUS: PASSED

- Evaluation date: 2026-07-25
- Scope: DR-1000 through DR-1041
- Previous gate: G9 `PASSED`

## Required player path

1. A focused, raised Cinderlyn begins below Champion readiness.
2. Habitat shows safe progress for level, practice, Guardian Intercept, health, and active maturity.
3. Practice progression and Guardian Intercept satisfy the shortened test-only requirements.
4. The server confirms health, focus, active time, hard gates, and resonance.
5. One `evolve_partner` command transforms the same partner into Rampartusk.
6. Cinderlyn form history closes and one Champion form opens.
7. One private decision snapshot records the exact authoritative inputs and matched signals.
8. Rampartusk keeps progression, health, bond, provenance, and library clock.
9. The combat loadout becomes Citadel Charge and Warning Bulwark while Cinderlyn techniques remain
   known in the Journal.
10. Rampartusk can be focused, frozen in the library, resumed, and restored after reload.

## Pass criteria

- route and requirements use canonical stable keys and versioned server-only content;
- production hard gates are 3600 active seconds, level 5, five practices, three Guardian Intercepts,
  focused/raised state, and healthy persistent health;
- production resonance threshold is 60 and private weights never enter the browser bundle;
- fast tests shorten only test-module thresholds and do not alter production content;
- browser input cannot submit score, metrics, result species, stage, health, level, or elapsed time;
- resting time does not advance Champion maturity;
- failed hard gates or resonance produce no form transition or decision row;
- successful command creates exactly one decision and one Champion form;
- retrying the command creates no duplicate decision, form, techniques, or loadout transition;
- decision row preserves full private metrics and matched signals;
- caller view exposes safe counts and public history without score, weights, or private metrics;
- stable partner ID, progression, health, bond, personality, environment, provenance, and clock survive;
- Rampartusk combat profile and practice eligibility are valid;
- Cinderlyn techniques remain known but are not automatically equipped after evolution;
- schema 19→20 creates no retrospective Rampartusk or decision;
- Cinderlyn/Rampartusk passes desktop and mobile while Mirebit and G3–G9 remain valid;
- local, migration, isolated Maincloud, production schema, privacy, and cleanup checks pass.

## Current evidence

- content parser, JSON schema, generator, registry tests, and validator accept the canonical
  Rampartusk route and new training/combat content;
- local fast cross-stack completes two Cinderlyn-to-Rampartusk paths on Desktop Chrome and Pixel 7;
- local SQL records exactly two Rampartusk Champion forms and two immutable decision snapshots with
  level 3, one practice, one Guardian Intercept, healthy state, threshold 30, and matched Guardian
  mastery in the test-only module;
- both Rampartusks retain Relay Pounce knowledge, learn two Champion techniques, use revision-three
  loadouts, appear in Journal, and complete frozen-library rest/resume;
- local regression still preserves two Mirebits, the CLI Cinderlyn, progression, health, combat,
  replay, Collection Journal, and partner-library behavior;
- schema-19-to-20 migration completes in about 6 seconds, preserves historical Cinderlyn form,
  progression, health, loadout, focus, and library clock, and creates zero retrospective decisions or
  Rampartusk forms.
- full repository verification passes 25 files and 124 tests, 171 modules, 299 dependencies, zero
  architecture violations, successful SpaceTimeDB/PWA builds, and server-private bundle checks;
- 18/18 standard responsive E2E pass;
- isolated Maincloud completes two Cinderlyn-to-Rampartusk paths on Desktop Chrome and Pixel 7,
  persists two active Rampartusks, two canonical open Champion forms, two closed Cinderlyn forms, two
  private decision rows, two Guardian Intercept evidence rows, and two revision-three Rampartusk
  loadouts;
- both isolated decision rows preserve the canonical route and requirement set, Rookie-to-Champion
  provenance, score 70 against the fast threshold 30, Guardian mastery, level 3, one practice, one
  Guardian Intercept, healthy state, matching content/ruleset versions, and exactly one corresponding
  processed `evolve_partner` command;
- shared verification preserves two Mirebits, two companion Blinkseeds, four practice battles, 288
  replay events, four level-three progression states, four level technique unlocks, six active
  partner clocks, and all earlier health/library flows;
- isolated verification completes in about 180 seconds and cleanup is independently confirmed by
  `404 No such database`.

## Gate decision

G10 passed.

Production deployment evidence:

- Vercel activated the schema-20 client from commit `18094f3` before backend publication;
- Maincloud migrated `digital-realms-staging-talorvi` with `--delete-data=never`;
- published module is `0.20.0-first-champion-evolution`, schema `20`;
- private decision table, caller-scoped readiness/history views, extended active-partner projection,
  and generated bindings match the committed client;
- Vercel → Maincloud diagnostic passed in 3.4 seconds;
- historical production counts remained identical before and after migration: 14 partners, 24 form
  records, 15 Eggs, 14 focus rows, one progression state, zero learned-technique rows, zero battles,
  zero loadouts, one health state, and zero library grant/reward/clock rows;
- `partner_evolution_decision` contained zero rows and form history contained zero Rampartusk rows
  immediately after publication, proving there was no retrospective Champion evolution;
- the dedicated schema-19-to-20 migration independently preserves historical Cinderlyn progression,
  health, loadout, focus, form history, and library clock while producing zero decision rows;
- local and isolated tests verify actual Cinderlyn-to-Rampartusk evolution, full private metrics,
  stable identity, Champion techniques/loadout, Journal/history integration, freeze/resume,
  desktop/mobile persistence, privacy, and temporary-database cleanup.
