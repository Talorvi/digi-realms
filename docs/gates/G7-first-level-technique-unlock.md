# G7 — First level-based technique unlock

STATUS: OPEN — SCHEMA 17 LOCALLY AND ISOLATED-MAINCLOUD VERIFIED

- Evaluation date: 2026-07-25
- Scope: DR-0700 through DR-0751
- Previous gate: G6 `PASSED`

## Required player path

1. An active Cinderlyn or Mirebit knows its two initial techniques.
2. The partner reaches level 3 through authoritative practice experience.
3. The same transaction records one species-specific technique unlock.
4. Battle shows the exact newly learned technique.
5. The technique appears in the partner-owned known-technique list but not in the active loadout.
6. The player manually equips it into the third slot.
7. Reload restores level, source-linked technique knowledge, loadout revision, slot, and strategy.

## Pass criteria

- Cinderlyn unlocks Relay Pounce and Mirebit unlocks Silt Echo at level 3;
- production remains 100 XP per Signal Calibration and requires three practices from level 1;
- accelerated tests may override the reward only inside an isolated generated module;
- technique unlock rules are server-only validated content;
- initial techniques remain distinct from the full species-eligible technique pool;
- the browser cannot submit the learned technique, source, level, or unlock result;
- one progression transition creates at most one partner/technique row;
- duplicate practice command creates no duplicate XP or technique knowledge;
- the technique is never equipped automatically;
- already-qualified partners receive one migration backfill without XP, battle, or loadout changes;
- level and technique unlocks do not change combat statistics, health, care, or evolution;
- Cinderlyn and Mirebit pass desktop/mobile reload persistence;
- local, migration, isolated Maincloud, production, privacy, and cleanup checks pass.

## Current evidence

- combat content defines Relay Pounce, Silt Echo, and bounded Signal Drag;
- progression content defines two level-three species unlocks;
- pure domain tests resolve crossed and already-available unlocks deterministically;
- schema 17 adds optional source reference and unlock level to private technique knowledge with safe
  migration defaults;
- full repository verification passes 23 files and 117 tests, 156 modules, 270 dependencies, zero
  architecture violations, successful SpaceTimeDB/PWA builds, and server-private bundle checks;
- 18/18 standard responsive E2E pass;
- local fast cross-stack completes in about 73 seconds with five level-three states, five immutable
  progression events, five exactly-once unlocks, fifteen knowledge rows, and four revision-two
  browser loadouts;
- schema-16-to-17 migration completes in about 5 seconds, preserving level 3, 300 XP, three
  progression events, three battles, 147 replay events, health, and a revision-zero two-slot loadout;
- that migration creates exactly one Relay Pounce `migration_backfill` with source
  `progression-state:3` and does not equip it;
- isolated Maincloud completes Cinderlyn and Mirebit on Desktop Chrome and Pixel 7, persists four
  level-three/300-XP states, four unlocks, twelve knowledge rows, four revision-two loadouts, four
  battles, and 308 replay events in about 137 seconds;
- cleanup is confirmed independently by `404 No such database`.

## Gate decision

G7 remains open only for coordinated production Vercel/Maincloud schema-17 deployment, remote
diagnostic, post-migration SQL evidence, and final gate closure.

