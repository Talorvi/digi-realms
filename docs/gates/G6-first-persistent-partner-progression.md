# G6 — First persistent partner progression

STATUS: PASSED

- Evaluation date: 2026-07-25
- Scope: DR-0600 through DR-0641
- Previous gate: G5 `PASSED`

## Required player path

1. An active Cinderlyn or Mirebit begins at level 1 with 0 XP.
2. The player completes Signal Calibration.
3. The server persists the immutable battle and ordered replay.
4. The same transaction awards exactly 100 XP once.
5. The partner reaches level 2, `Practiced`.
6. Battle result and Habitat show the source-linked reward and current progress.
7. Reload restores identical XP, level, revision, and event history.

## Pass criteria

- level thresholds and rewards are validated versioned content;
- pure domain rules reject invalid thresholds, rewards, and overflow;
- the browser cannot submit XP, level, reward delta, result, or reward source;
- one completed Signal Calibration creates one immutable progression event;
- retrying the same practice `command_id` creates no second battle or reward;
- victory, loss, and round limit use the same completion reward;
- progression does not modify combat statistics, health, care, loadout, or evolution;
- historical battles receive no retroactive XP during schema migration;
- caller-scoped projections expose no other player's progression;
- Cinderlyn and Mirebit pass on desktop and mobile with reload persistence;
- local, migration, isolated Maincloud, production schema, and cleanup checks pass.

## Current evidence

- `content/progression/pulseglass-foundation-1.json` defines five levels and one 100-XP completion
  reward for Signal Calibration;
- pure domain tests cover level resolution, threshold crossing, cap behavior, malformed levels, and
  invalid reward deltas;
- schema 16 adds private state/event tables and caller-scoped current/history views;
- reward persistence shares the practice-battle transaction and source battle ID;
- full repository verification passes 23 files and 116 tests, 156 modules, 270 dependencies, zero
  architecture violations, SpaceTimeDB/PWA builds, and server-private bundle checks;
- local fast cross-stack passes Cinderlyn and Mirebit on Desktop Chrome and Pixel 7, with five
  rewarded level-two partners, two untouched level-one partners, five immutable reward events, and
  one event for a duplicated CLI battle command;
- schema-15-to-16 migration preserves one historical battle, 49 replay events, health, and loadout,
  then initializes level 1, 0 XP, revision 0 with zero retrospective reward events.
- isolated Maincloud completes Cinderlyn and Mirebit on Desktop Chrome and Pixel 7, persists four
  battles, 309 replay events, four revision-one level-two/100-XP states, and four immutable reward
  events while preserving four loadouts, eight known techniques, and the existing health checks;
- the shared publish, four browser flows, SQL assertions, and cleanup finish in about 140 seconds;
- cleanup is confirmed independently by `404 No such database`.

## Gate decision

G6 passed.

Production deployment evidence:

- Vercel activated the schema-16 client from commit `b476a34`;
- Maincloud migrated `digital-realms-staging-talorvi` with `--delete-data=never`;
- published module is `0.16.0-partner-progression-foundation`, schema `16`;
- private state/event tables, caller-scoped views, and generated bindings match the committed client;
- Vercel → Maincloud diagnostic passed in 2.0 seconds;
- post-migration SQL reported exactly zero retrospective progression state and event rows;
- schema-15-to-16 migration independently proves existing partners initialize at level 1, 0 XP,
  revision 0 while historical battles remain unrewarded;
- Cinderlyn and Mirebit progression, duplicate-command protection, reload persistence,
  desktop/mobile rendering, privacy, and temporary-database cleanup are verified.

