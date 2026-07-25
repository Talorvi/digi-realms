# G9 — First limited partner library

STATUS: PASSED

- Evaluation date: 2026-07-25
- Scope: DR-0900 through DR-0941
- Previous gate: G8 `PASSED`

## Required player path

1. A player begins with one raising slot and four total library slots.
2. The first partner reaches Rookie and tutorial step 5.
3. Capacity becomes two raising slots and eight total library slots.
4. The player claims the tutorial companion Pulseglass Egg exactly once.
5. The Egg completes normal acknowledgement, incubation, provenance, and hatch rules.
6. The player focuses the second Blinkseed while the first Cinderlyn continues being raised.
7. The player moves Cinderlyn into the library; focus remains on Blinkseed.
8. Cinderlyn's elapsed-time systems remain unchanged while resting.
9. Cinderlyn returns to raising, accumulated frozen time is recorded, and the player focuses it again.
10. Reload restores two raised partners, one focused partner, `2/8` capacity, and no running freeze.

## Pass criteria

- capacity follows exactly `1→2→3→4` raising and `4→8→12→16` total;
- capacity and milestone definitions are validated server-only content;
- tutorial completion grants `2/8` once and never creates an Egg automatically;
- tutorial Egg claim is idempotent and creates one ordinary incubating Egg;
- companion hatch provenance requires the exact reward claim result reference;
- hatching cannot exceed raising or total library capacity;
- multiple `active` partners may run simultaneously while one focus pointer remains;
- focus can target only an owned raised partner;
- at least one partner always remains raised;
- rest/resume commands are idempotent and enforce raising capacity;
- rest materializes care before freezing;
- care decay, health recovery, lifecycle calls, random-event deadlines, and evolution maturity do not
  advance during rest;
- resume shifts affected deadlines and records cumulative frozen duration;
- caller-scoped views expose no other player's library or clocks;
- schema 18→19 creates no Egg, partner, reward claim, or destructive state change;
- Cinderlyn path passes desktop/mobile with a real second partner and freeze/resume cycle;
- Mirebit and all previous G3–G8 paths remain valid;
- local, migration, isolated Maincloud, production schema, privacy, and cleanup checks pass.

## Current evidence

- domain tests verify the full capacity path, raising-limit rejection, and deterministic freeze/resume;
- content parser, JSON schema, runtime generator, and validator accept `1/4 → 2/8 → 3/12 → 4/16`;
- local fast cross-stack completes two Cinderlyn companion-Egg flows and two Mirebit regression flows
  on Desktop Chrome and Pixel 7;
- local SQL records nine partners, five tutorial capacity grants, two reward claims, two strict
  `tutorial_companion_hatch` provenance rows, and two resumed Cinderlyn clocks with at least one
  second of accumulated frozen time;
- schema-18-to-19 migration completes in about 6 seconds, preserves one historical Cinderlyn, Egg,
  three forms, focus, and status, then adds one neutral clock and one tutorial grant with zero reward
  claims and zero new partners.
- full repository verification passes 25 files and 124 tests, 169 modules, 297 dependencies, zero
  architecture violations, successful SpaceTimeDB/PWA builds, and server-private bundle checks;
- 18/18 standard responsive E2E pass;
- isolated Maincloud completes two Cinderlyn, two Mirebit, and two companion Blinkseed partners on
  Desktop Chrome and Pixel 7, with six active partner clocks, four tutorial grants, two reward claims,
  two strict companion provenance rows, and two accumulated freeze/resume records;
- shared verification preserves four battles, 302 replay events, four level-three progression states,
  four technique unlocks, four revision-two loadouts, and the earlier health flows;
- isolated verification completes in about 188 seconds and cleanup is independently confirmed by
  `404 No such database`.

## Gate decision

G9 passed.

Production deployment evidence:

- Vercel activated the schema-19 client from commit `cf21ff1` before the backend migration;
- Maincloud migrated `digital-realms-staging-talorvi` with `--delete-data=never`;
- published module is `0.19.0-partner-library-foundation`, schema `19`;
- all private tables, reducers, caller-scoped views, and generated bindings match the committed client;
- Vercel → Maincloud diagnostic passed in 2.4 seconds;
- historical production counts remained identical before and after migration: 14 partners, 24 form
  records, 15 Eggs, 14 focus rows, one progression state, zero learned-technique rows, zero battles,
  zero loadouts, and one health state;
- the three new reconnect-driven tables contained zero rows immediately after publication, proving
  the migration created no automatic capacity reward, companion Egg, or partner clock for users who
  had not reconnected;
- the dedicated schema-18-to-19 migration independently proves that an eligible reconnect creates
  only one neutral clock and the earned `2/8` tutorial grant, with no reward claim or new partner;
- local and isolated tests verify the actual reward claim, normal second hatch, strict provenance,
  focus changes, simultaneous raising, freeze/resume behavior, desktop/mobile persistence, privacy,
  and temporary-database cleanup.
