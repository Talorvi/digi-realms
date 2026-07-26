# Local development

## Prerequisites

- Node.js 24;
- Corepack;
- SpaceTimeDB CLI 2.6.x at `~/.local/bin/spacetime`;
- Python 3 with PyYAML for the Step 0 content validator;
- Playwright browser and user-local WSL libraries for E2E tests.

## First setup

```bash
corepack pnpm install
corepack pnpm playwright:install
corepack pnpm playwright:install:local-deps
corepack pnpm bindings:generate
```

## Run the application

```bash
corepack pnpm dev
```

This command:

1. starts a persistent local SpaceTimeDB instance at `http://127.0.0.1:3100`;
2. stores local data under the ignored `.spacetime/development/` directory;
3. builds and publishes `digital-realms-development`;
4. regenerates committed TypeScript bindings;
5. starts Vite at `http://127.0.0.1:5173`;
6. stops both child processes on `Ctrl+C`.

Backend-only mode:

```bash
corepack pnpm dev:db
```

Frontend-only mode, when a backend is already available:

```bash
corepack pnpm dev:web
```

Ports and local paths can be overridden with:

- `SPACETIME_DEV_HOST`;
- `SPACETIME_DEV_PORT`;
- `SPACETIME_DEV_DATABASE`;
- `SPACETIME_DEV_DATA_DIR`;
- `WEB_DEV_PORT`;
- `DIGITAL_REALMS_LOG_DIR`.

## Verification

```bash
corepack pnpm verify
corepack pnpm test:e2e
corepack pnpm smoke:db:local
```

`verify` checks formatting, linting, TypeScript, architecture boundaries, content, generated-binding drift, unit tests, and builds. E2E and local database smoke tests remain separate because they start external processes.

## Player identity during Phase 1

The first vertical slice maps a SpaceTimeDB `Identity` to a stable UUID v7 player ID. A newly connected identity is redirected to `/onboarding`; after `register_player` succeeds and the `my_player` subscription updates, the browser enters Habitat.

During the pre-OIDC phase, the SpaceTimeDB session token is stored in browser local storage under a key scoped by server origin and database. This preserves the same identity across reloads and later visits to the same deployment. Clearing site data intentionally creates a new anonymous identity.

The token is a credential:

- never log it;
- never put it in `.env` files;
- never copy it into support reports;
- never use it as a domain player ID;
- replace this temporary persistence boundary with OIDC account linking before production account recovery is promised.

The complete first-loop smoke test is included in:

```bash
corepack pnpm smoke:web:spacetime
```

For iterative growth work, use the equivalent fast alias:

```bash
corepack pnpm test:growth:fast
```

The fast test module preserves the real state transitions but replaces the 600-second gameplay
windows and delayed Pollen follow-up with one-second test-only values. Production and shared-staging
content keep their canonical timings. The long production-timing canonical loop is a release audit,
not a normal per-task verification command.

It verifies registration, private projection isolation, username uniqueness, profile update, identity
persistence, starter selection, acknowledgement, hatch, Blinkseed → Pollen evolution, private form
history, every care action, command idempotency, reconnect reconciliation, and backend-unavailable
behavior. It also verifies Familiar bond initialization, one idempotent evolution-memory award, and
bond-summary persistence after reload. The current smoke materializes immutable random-event outcome
snapshots, verifies automatic, ordinary-choice, and timed-safe-default resolution across universal,
Pulseglass origin-line, and Pollen event layers, retries resolve/dismiss commands, checks owner-domain
state revisions, and confirms that reload restores only caller-scoped public summaries. It also
creates two deterministic Pollen care calls, resolves each once through authoritative actions,
verifies bounded bond rewards and no care-mistake capability, then completes both deterministic
Pollen → Cinderlyn and Pollen → Mirebit branches with stable identity and reload persistence. Exact
route scores remain server-private. The two complete Rookie branches run on both Desktop Chrome and
the Pixel 7 mobile profile. The Cinderlyn branch also performs two Overclock Sprints, receives Signal
Strain, resolves Guided Recovery, reconciles the one-second test deadline, and restores healthy state
plus immutable health history after reload. A CLI fixture retries the same treatment command to prove
idempotency.

The cross-stack smoke publishes a temporary copy of the module with one-second overrides for Egg
incubation, stage maturity, care-call delay, and timed events so the full growth loop finishes quickly. It never modifies
the tracked module or generated runtime content. Local development, staging, and production retain
both canonical 600-second windows.

Persistent-health production content keeps Guided Recovery at 900 seconds. The temporary fast module
changes only that recovery duration to one second for test execution.

Run the non-destructive schema-10-to-11 migration proof with:

```bash
corepack pnpm smoke:migration:cinderlyn
```

The migration fixture starts from commit `ec45746`, preserves an existing Pollen and its snapshotted
event, then verifies that care calls begin from the first schema-11 reconnect rather than expiring
against the historical Pollen form-entry timestamp.

Run the non-destructive schema-11-to-12 route-selection migration proof with:

```bash
corepack pnpm smoke:migration:rookie-routes
```

It preserves an existing Pollen, form history, care calls, and random-event records and verifies that
publishing the new route views never performs an automatic Rookie transition.

Run the non-destructive schema-12-to-13 practice-battle migration proof with:

```bash
corepack pnpm smoke:migration:practice-battles
```

It preserves existing growth data and proves that adding immutable battle snapshots and event tables
does not create any retroactive practice battle.

Run the non-destructive schema-13-to-14 combat-loadout migration proof with:

```bash
corepack pnpm smoke:migration:combat-loadouts
```

It preserves a historical Rookie battle and its ordered events, then verifies that reconnect creates
exactly one revision-zero default loadout and canonical `migration_backfill` technique knowledge.

Run the non-destructive schema-14-to-15 persistent-health migration proof with:

```bash
corepack pnpm smoke:migration:health
```

It preserves an existing Cinderlyn, loadout, technique knowledge, battle, and replay, then verifies
that the first post-migration connection creates one healthy revision-zero state without synthetic
condition, treatment, recovery, or health-call history.

Run the non-destructive schema-15-to-16 partner-progression migration proof with:

```bash
corepack pnpm smoke:migration:progression
```

It preserves a historical Rookie battle, replay, health state, and loadout, then initializes level 1,
0 XP, revision zero without granting experience for the historical battle.

Run the non-destructive schema-16-to-17 technique-unlock migration proof with:

```bash
corepack pnpm smoke:migration:technique-unlocks
```

It preserves a level-three partner, three progression events, three historical battles, replay,
health, and loadout state, then backfills exactly one source-linked technique without equipping it.

Run the projection-only schema-17-to-18 Collection Journal migration proof with:

```bash
corepack pnpm smoke:migration:collection-journal
```

It preserves identical private form, technique, progression, battle, and loadout state while adding
only caller-scoped Journal views.

Run the non-destructive schema-18-to-19 partner-library migration proof with:

```bash
corepack pnpm smoke:migration:partner-library
```

It preserves the historical partner, Egg, form history, focus, and lifecycle status, then creates one
neutral freeze clock and the earned tutorial `2/8` capacity grant without creating a reward claim,
new Egg, or new partner.

Run the non-destructive schema-19-to-20 first-Champion migration proof with:

```bash
corepack pnpm smoke:migration:champion
```

It preserves a historical Cinderlyn's form, progression, health, loadout, focus, and library clock,
then verifies that schema 20 creates no retrospective Rampartusk form or evolution-decision row.

Run the non-destructive schema-20-to-21 shared recovery-Champion migration proof with:

```bash
corepack pnpm smoke:migration:shared-recovery-champion
```

It preserves historical Cinderlyn and Mirebit forms, progression, health, combat loadouts, focus, and
library clocks, then verifies that schema 21 creates no retrospective Patchmire partner, form, or
evolution-decision row.

Run the non-destructive schema-21-to-22 Mirebit specialist-Champion migration proof with:

```bash
corepack pnpm smoke:migration:tidecoil-champion
```

It preserves historical Mirebit form, progression, health, combat loadout, focus, and library clock,
then verifies that schema 22 creates no retrospective Tidecoil partner, form, or evolution-decision
row.

Run the non-destructive schema-22-to-23 shared Veilwing migration proof with:

```bash
corepack pnpm smoke:migration:veilwing-champion
```

It preserves historical Cinderlyn and Mirebit forms, progression, health, combat loadouts, focus, and
library clocks, then verifies that schema 23 creates no retrospective Veilwing partner, form, or
evolution-decision row.

Run the non-destructive schema-23-to-24 shared Kilnkin migration proof with:

```bash
corepack pnpm smoke:migration:kilnkin-champion
```

It preserves the same historical Rookie state and verifies that schema 24 creates no retrospective
Kilnkin partner, form, or evolution-decision row.

Run the non-destructive schema-24-to-25 Gravemaw migration proof with:

```bash
corepack pnpm smoke:migration:gravemaw-champion
```

It preserves historical Cinderlyn and Mirebit state and verifies that schema 25 creates no
retrospective Gravemaw partner, form, or evolution-decision row.

Run the non-destructive schema-25-to-26 Skyribbon migration proof with:

```bash
corepack pnpm smoke:migration:skyribbon-champion
```

It preserves historical Cinderlyn and Mirebit state and verifies that schema 26 creates no
retrospective Skyribbon partner, form, or evolution-decision row.

Run the non-destructive schema-26-to-27 Bastiora migration proof with:

```bash
corepack pnpm smoke:migration:bastiora-ultimate
```

It preserves historical Cinderlyn and Mirebit state, creates only the scoped
`my_ultimate_readiness` public view, and verifies that schema 27 creates no retrospective Bastiora
partner, form, or evolution-decision row.

Run the non-destructive schema-27-to-28 Kernox migration proof with:

```bash
corepack pnpm smoke:migration:kernox-ultimate
```

It preserves historical Cinderlyn and Mirebit state, creates only the scoped
`my_kernox_readiness` public view, and verifies that schema 28 creates no retrospective Kernox
partner, form, or evolution-decision row.

Run the final fast shared-Maincloud G3 branch verification with:

```bash
corepack pnpm smoke:shared-fast:g3
```

The command creates an isolated Maincloud database, publishes the schema-12 module with the same
one-second test-only timing profile, runs Cinderlyn and Mirebit on Desktop Chrome and Pixel 7, checks
the resulting private form/care rows through SQL, and deletes the temporary database automatically.

The same isolated shared-Maincloud workflow now includes deterministic practice battles and can be
invoked through the G4 alias:

```bash
corepack pnpm smoke:shared-fast:g4
```

It verifies Cinderlyn and Mirebit practice results, replay persistence, private battle/event counts,
partner loadout revisions and knowledge counts, desktop/mobile behavior, and automatic
temporary-database cleanup without production-time waits.

The G5 alias includes the recoverable Signal Strain flow and private health counts:

```bash
corepack pnpm smoke:shared-fast:g5
```

It verifies two complete health flows on desktop/mobile, no health care mistakes, unaffected Mirebit
and practice-battle behavior, and automatic temporary-database cleanup.

The G6 alias remains available for the shared progression flow:

```bash
corepack pnpm smoke:shared-fast:g6
```

It uses the current test-only fast module and therefore follows the latest accelerated progression
fixture. Production reward values are never read from these generated test overrides.

The G7 alias accelerates only the isolated reward to 300 XP so the level-three technique milestone
can be verified after one practice:

```bash
corepack pnpm smoke:shared-fast:g7
```

Production content remains at 100 XP. The smoke verifies source-linked Relay Pounce and Silt Echo
learning, manual third-slot equipment, revision-two loadouts, desktop/mobile reload persistence, and
automatic temporary-database cleanup.

The G8 alias verifies the responsive private Collection Journal together with all earlier fast flows:

```bash
corepack pnpm smoke:shared-fast:g8
```

The G9 alias adds the real tutorial companion-Egg and frozen-library flow:

```bash
corepack pnpm smoke:shared-fast:g9
```

It verifies two simultaneous raising slots, eight total library slots, a second normally hatched
Blinkseed for each Cinderlyn browser flow, strict reward-linked provenance, focused-partner changes,
rest/resume clock accounting, desktop/mobile persistence, and temporary-database cleanup.

The G10 alias adds the first full Champion evolution:

```bash
corepack pnpm smoke:shared-fast:g10
```

It verifies two Cinderlyn-to-Rampartusk transitions, private decision snapshots, Rampartusk combat
loadouts, preserved Cinderlyn technique knowledge, Journal/library integration, desktop/mobile
persistence, and automatic temporary-database cleanup.

The G11 alias adds both shared Patchmire routes and Champion practice eligibility:

```bash
corepack pnpm smoke:shared-fast:g11
```

It verifies Cinderlyn-to-Patchmire and Mirebit-to-Patchmire recovery paths, strict
Rampartusk-over-Patchmire priority, immutable recovery metric snapshots, revision-three Patchmire
loadouts, preserved Rookie progression and technique history, Champion-stage practice availability,
Journal/library integration, desktop/mobile persistence, and automatic temporary-database cleanup.

The G12 alias verifies Mirebit's specialist route independently from the larger accumulated smoke:

```bash
corepack pnpm smoke:shared-fast:g12
```

It runs Mirebit-to-Tidecoil on Desktop Chrome and Pixel 7, proves Tidecoil selection over an otherwise
ready Patchmire recovery history, checks immutable source-specific decisions and both Tidecoil combat
techniques, verifies Champion practice and Journal persistence, and deletes the isolated Maincloud
database automatically.

The G13 alias verifies the first positive Champion shared by both Rookie sources:

```bash
corepack pnpm smoke:shared-fast:g13
```

It runs Cinderlyn-to-Veilwing and Mirebit-to-Veilwing on Desktop Chrome and Pixel 7, proves
source-specialist-over-shared and shared-over-recovery priority, checks source-specific immutable
decisions and both Veilwing combat techniques, verifies Champion practice and Journal persistence,
and deletes the isolated Maincloud database automatically.

The G14 alias verifies the shared energy Champion:

```bash
corepack pnpm smoke:shared-fast:g14
```

It runs Cinderlyn-to-Kilnkin and Mirebit-to-Kilnkin on Desktop Chrome and Pixel 7, checks ordered
priority over Patchmire, immutable energy snapshots, Furnace Step and Core Flash, Champion practice,
Journal persistence, and automatic isolated-database cleanup.

The G15 alias verifies the second Cinderlyn specialist Champion and its priority boundary:

```bash
corepack pnpm smoke:shared-fast:g15
```

It runs Gravemaw-over-Patchmire and Rampartusk-over-Gravemaw on Desktop Chrome and Pixel 7, checks
immutable feeding, satiety, force, and priority evidence, validates both Champion loadouts, and
deletes the isolated Maincloud database automatically.

The G16 alias verifies the second Mirebit specialist Champion and its priority boundary:

```bash
corepack pnpm smoke:shared-fast:g16
```

It runs Skyribbon-over-Patchmire and Tidecoil-over-Skyribbon on Desktop Chrome and Pixel 7, checks
immutable wind, controlled-feeding, satiety, personality, and priority evidence, validates both
Champion loadouts, and deletes the isolated Maincloud database automatically.

The G17 alias verifies the first convergent Ultimate and route-history packages:

```bash
corepack pnpm smoke:shared-fast:g17
```

It runs Rampartusk, Veilwing, and Skyribbon into Bastiora on Desktop Chrome and Pixel 7, checks
immutable Champion-source evidence, verifies the common Interception Lattice and Route Counterpulse
loadout, confirms exactly one inherited Guardian Bulwark, Silent Perimeter, or Tailwind Corridor per
route, completes Ultimate practice, and deletes the isolated Maincloud database automatically.

The G18 alias verifies the second convergent Ultimate and compression-release packages:

```bash
corepack pnpm smoke:shared-fast:g18
```

It runs Gravemaw, Kilnkin, and Tidecoil into Kernox on Desktop Chrome and Pixel 7, verifies immutable
dual-technique sequence evidence, checks Core Compression and Judgment Release, confirms exactly one
Mass Vector Release, Furnace Cadence Release, or Depth Pressure Levy per route, completes Ultimate
practice, and deletes the isolated Maincloud database automatically.

The G19 alias verifies the recovery sanctuary Ultimate:

```bash
corepack pnpm smoke:shared-fast:g19
```

It runs recovered Patchmire into Hearthloom on Desktop Chrome and Pixel 7, verifies immutable
recovery-memory and balanced-care evidence, checks Sanctuary Weave healing and harmful-status
conversion, completes Recovery Conversion practice, and deletes the isolated Maincloud database
automatically.

## Verified shared staging targets

G1 was verified against:

- Vercel: `https://digi-realms-web-2j65.vercel.app/`;
- SpaceTimeDB server: `maincloud`;
- SpaceTimeDB database: `digital-realms-staging-talorvi`;
- module: `digital-realms-game`;
- module version: `0.29.0-recovery-sanctuary-ultimate`;
- schema version: `29`.

Run the remote browser smoke test with:

```bash
PLAYWRIGHT_BASE_URL=https://digi-realms-web-2j65.vercel.app \
  corepack pnpm exec playwright test \
  --config=playwright.cross-stack.config.ts \
  apps/web/e2e-cross-stack/spacetime-diagnostic.spec.ts
```

Run the explicit canonical growth loop only against shared staging:

```bash
PATH="$PWD/node_modules/.bin:$PATH" \
PLAYWRIGHT_BASE_URL=https://digi-realms-web-2j65.vercel.app \
DIGITAL_REALMS_REMOTE_CANONICAL_LOOP=true \
  bash tools/playwright/run-e2e.sh \
  --config=playwright.cross-stack.config.ts \
  apps/web/e2e-cross-stack/remote-canonical-loop.spec.ts
```

The test is skipped by default because it creates staging data and waits for two real 600-second
windows: Egg incubation and Blinkseed stage maturity.

Inspect the shared staging projection with:

```bash
~/.local/bin/spacetime sql --no-config --server maincloud \
  digital-realms-staging-talorvi \
  "SELECT module_name, module_version, schema_version, ping_count, last_ping_request_id FROM module_info"
```
