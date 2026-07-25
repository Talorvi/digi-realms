# G11 — First shared recovery Champion

STATUS: PASSED

- Evaluation date: 2026-07-25
- Scope: DR-1100 through DR-1141
- Previous gate: G10 `PASSED`

## Required player paths

### Cinderlyn fallback and priority

1. A mature, healthy Cinderlyn recovers from unsuitable pressure.
2. Habitat shows safe Patchmire fallback, instability, and recovery-identity readiness.
3. Before Guardian Intercept readiness, Patchmire is the selected Champion route.
4. In the priority regression path, Guardian Intercept makes Rampartusk ready and immediately blocks
   the Patchmire fallback.
5. In the recovery path, one `evolve_partner` command transforms the same Cinderlyn into Patchmire.

### Mirebit shared target

1. A mature, healthy Mirebit recovers from Signal Strain caused by unsuitable Overclock Sprint.
2. The server verifies at least two instability signals and one genuine recovery identity signal.
3. One `evolve_partner` command transforms the same Mirebit into Patchmire.

### Shared post-evolution behavior

1. Source Rookie form history closes and one Patchmire Champion form opens.
2. One immutable private decision records source-specific provenance and exact authoritative inputs.
3. Patchmire keeps partner identity, progression, health, bond, provenance, and library clock.
4. The active loadout becomes revision three with Scrap Bloom while Rookie techniques remain known.
5. Patchmire exposes Champion practice eligibility, enters the library, resumes, and restores after
   reload while preserving the Rookie-stage progression snapshot.

## Pass criteria

- both routes use canonical stable keys and versioned server-only content;
- production maturity is 3600 active Rookie seconds and resting time does not advance it;
- both routes require active/focused state, persistent health, no higher-priority ready route, and a
  genuine recovery identity signal;
- low level, limited practice, and limited training cannot satisfy Patchmire without recovery,
  repeated unsuitable pressure, or resilience;
- production resonance threshold is 40 with at least two matched instability signals;
- browser input cannot submit target state, score, metrics, priority, health, level, or elapsed time;
- Cinderlyn evaluates Rampartusk and Patchmire from one snapshot and Rampartusk always wins when ready;
- direct fallback requests fail with `evolution.route.higher_priority_ready` when appropriate;
- Mirebit and Cinderlyn can each create exactly one Patchmire form and one decision;
- retrying commands creates no duplicate decision, form, technique, loadout, battle, or progression
  reward;
- decision rows preserve source species, target species, requirement version, score, threshold,
  matched signals, recovery flag, and complete private metrics;
- caller views expose only safe counts, categories, hints, and public history;
- stable partner ID, progression, health, bond, personality, environment, provenance, and clock survive;
- Patchmire combat profile, revision-three loadout, practice eligibility, and progression are valid;
- historical Cinderlyn and Mirebit techniques remain known but are not equipped after evolution;
- schema 20→21 creates no retrospective Patchmire, Champion form, or decision;
- Rampartusk and all G3–G10 paths remain valid on desktop and mobile;
- local, migration, isolated Maincloud, privacy, generated-content, and cleanup checks pass.

## Current evidence

- content validation, runtime generation, server-private bundle checks, bindings, domain tests, and
  typecheck accept the two Patchmire requirement sets and schema-21 readiness shape;
- domain tests prove strict priority and prove that underdevelopment alone cannot pass the recovery
  hard gate;
- local desktop and Pixel 7 flows pass Cinderlyn-to-Patchmire, Mirebit-to-Patchmire, and
  Cinderlyn-to-Rampartusk priority regression;
- local SQL records source-specific decisions with score 80, threshold 40, level 3, one source-form
  practice, two Overclock Sprints, recovered Signal Strain, healthy state, no higher-priority route,
  and recovery identity `true`;
- Battle exposes Signal Calibration for Patchmire while the deterministic G11 smoke keeps progression
  proof on the single source-form practice, avoiding a gate dependency on a seeded win/loss result;
- schema-20-to-21 migration preserves historical Cinderlyn and Mirebit forms, progression, health,
  loadouts, focus, and library clocks while creating zero Patchmire pets, forms, or decisions;
- local cross-stack smoke passes five desktop tests, three mobile tests, all SQL aggregates, and the
  unavailable-backend path;
- isolated Maincloud passes three desktop and three Pixel 7 flows with 2 Rampartusks, 4 Patchmire,
  6 immutable Champion decisions, 6 revision-three loadouts, 26 known techniques, 6 practices,
  18 health events, and automatic temporary-database cleanup;
- `corepack pnpm verify` passes formatting, lint, typecheck, architecture checks over 171 modules and
  299 dependencies, 25 test files and 125 tests, builds, generated-content reproducibility, bindings,
  privacy checks, and content validation with 0 errors and 59 pre-existing warnings;
- `corepack pnpm test:e2e` passes 18 baseline browser tests;
- schema-20-to-21 migration smoke passes without retrospective Patchmire pets, forms, or decisions.

Production deployment evidence:

- Vercel activated the schema-21 client from commit `9e89da3` before backend publication; the active
  bundle exposes the new recovery-readiness projection;
- Maincloud migrated `digital-realms-staging-talorvi` with `--delete-data=never`;
- published module is `0.21.0-shared-recovery-champion`, schema `21`, and the generated remote
  bindings match the committed client;
- Vercel → Maincloud diagnostic passed in 2.1 seconds and persisted its explicit diagnostic ping;
- production counts remained identical before and after migration: 15 Eggs, 14 partners, 24 form
  records, 14 focus rows, one progression state, zero learned-technique rows, zero battles, zero
  loadouts, one health state, and zero library grants, rewards, clocks, or evolution decisions;
- production contained zero Patchmire partners, Patchmire form-history rows, and Patchmire decisions
  immediately after publication, proving that schema 21 created no retrospective recovery evolution.

## Gate decision

G11 passes. Schema 21 establishes Patchmire as a dignified shared recovery Champion, proves strict
Rampartusk-over-fallback priority for Cinderlyn, preserves source-specific private decision evidence,
and keeps all G3–G10 paths valid across local, migration, desktop/mobile, and isolated-Maincloud
verification. Vercel and Maincloud now run matching schema-21 contracts without changing historical
production state.
