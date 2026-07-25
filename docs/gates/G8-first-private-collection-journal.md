# G8 — First private Collection Journal

STATUS: PASSED

- Evaluation date: 2026-07-25
- Scope: DR-0800 through DR-0841
- Previous gate: G7 `PASSED`

## Required player path

1. A player hatches Blinkseed and evolves through Pollen into Cinderlyn or Mirebit.
2. The partner reaches level 3 and learns the species-specific third technique.
3. The player equips that technique and completes Signal Calibration.
4. Journal Species shows exactly Blinkseed, Pollen, and the chosen Rookie.
5. Journal Techniques shows exactly the three learned techniques.
6. Journal Partners shows one archive with three forms, two routes, three techniques, one practice,
   level 3, and 300 test XP.
7. Reload restores the same caller-scoped Journal.

## Pass criteria

- Journal derives from authoritative form, technique, progression, and battle records;
- schema 18 adds no duplicate collection persistence;
- no undiscovered species, technique, route, requirement, or silhouette appears;
- species state is limited to owned `hatched` or `evolved` history;
- technique entries exist only after the caller's partner learns them;
- partner archive excludes strategy order and opponent-private data;
- caller projections cannot expose another player's collection;
- Cinderlyn and Mirebit pass desktop/mobile reload persistence;
- schema 17→18 changes no private gameplay state;
- local, migration, isolated Maincloud, production schema, privacy, and cleanup checks pass.

## Current evidence

- pure collection tests cover discovered species, learned-technique source aggregation, and partner
  archive counts;
- schema 18 defines `my_species_journal`, `my_technique_journal`, and `my_partner_archive` only;
- the web client subscribes to those narrow views and no private tables;
- Journal UI contains separate responsive tabs and empty states;
- local fast cross-stack passes Cinderlyn and Mirebit on Desktop Chrome and Pixel 7 with three species,
  three techniques, one partner archive, equipped level-three technique, and reload persistence;
- schema-17-to-18 migration completes in about 5 seconds and preserves identical private counts and
  values for three forms, three techniques, level 3/300 XP, three progression events, three battles,
  and the unchanged loadout.
- full repository verification passes 24 files and 120 tests, 161 modules, 278 dependencies, zero
  architecture violations, successful SpaceTimeDB/PWA builds, and server-private bundle checks;
- 18/18 standard responsive E2E pass;
- isolated Maincloud completes Cinderlyn and Mirebit on Desktop Chrome and Pixel 7, preserving four
  level-three states, four technique unlocks, four loadouts, four battles, 310 replay events, and the
  earlier health flows while rendering the private Journal in every browser flow;
- shared verification completes in about 172 seconds and cleanup is independently confirmed by
  `404 No such database`.

## Gate decision

G8 passed.

Production deployment evidence:

- Vercel activated the schema-18 client from commit `e333472`;
- Maincloud migrated `digital-realms-staging-talorvi` with `--delete-data=never`;
- published module is `0.18.0-collection-journal-foundation`, schema `18`;
- the migration plan created only `my_species_journal`, `my_technique_journal`, and
  `my_partner_archive` views;
- generated bindings and the production client match those caller-scoped projections;
- Vercel → Maincloud diagnostic passed in 2.0 seconds;
- private counts before and after publication remained identical: 14 pets, 24 form-history rows,
  zero technique-knowledge rows, one progression state, zero practice battles, and zero loadouts;
- local, migration, isolated-Maincloud, privacy, responsive, and cleanup evidence all pass.

