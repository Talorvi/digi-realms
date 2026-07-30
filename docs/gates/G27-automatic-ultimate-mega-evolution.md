# G27 — Automatic Ultimate-to-Mega evolution

## Goal

Prove that launch Ultimate forms resolve one server-owned Mega attempt without client confirmation,
including offline scheduling, immutable evidence, migration safety, and playable Mega combat state.

## Included routes

- Bastiora → Auralith Sovereign
- Kernox → Kinetarch

Hearthloom → Havenwake is explicitly excluded because the canonical route is still `future`.

## Acceptance evidence

- schema 43 and module `0.43.0-automatic-mega-evolution` publish without destructive migration;
- existing schema-42 Ultimate partners receive a grace-protected automatic clock;
- each included route succeeds in focused desktop and mobile tests;
- a failed Ultimate attempt remains terminal and cannot be rerolled;
- the immutable window result contains battle count, lifetime ratio, chance band, and optional roll;
- the immutable decision records the Ultimate source, Mega target, requirement set, and metric snapshot;
- Auralith Sovereign and Kinetarch receive valid loadouts, strategy, shared-technique knowledge, Journal
  entries, progression state, and deterministic practice battles;
- manual evolution is absent for covered Ultimate forms;
- the general cross-stack, unavailable-backend, content, binding, architecture, and migration checks
  remain green.

## Verification commands

```bash
corepack pnpm content:validate
corepack pnpm content:test
corepack pnpm content:runtime:check
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build:db
corepack pnpm bindings:check
corepack pnpm smoke:shared-fast:g27
corepack pnpm smoke:migration:automatic-mega-evolution
corepack pnpm smoke:web:spacetime
```

## Verified result

- `corepack pnpm verify` passed completely:
  - format, lint, typecheck, architecture, environment, and Vercel checks;
  - content validation with `0` errors and `59` pre-existing template warnings;
  - generated runtime drift and binding checks;
  - `35` test files and `209` tests;
  - SpaceTimeDB and web builds;
  - server-private evolution content absent from the web bundle.
- `corepack pnpm smoke:shared-fast:g27` passed on an isolated Maincloud database:
  - Auralith Sovereign on desktop and mobile;
  - Kinetarch on desktop and mobile;
  - one terminal failed Bastiora attempt with no retry after reload;
  - four evolved and one failed immutable Mega window results;
  - Mega loadouts, battle state, decisions, and schema-43 module audit.
- `corepack pnpm smoke:migration:automatic-ultimate-evolution` passed against the schema-41
  baseline and activated a grace-protected Champion window on schema 43.
- `corepack pnpm smoke:migration:automatic-mega-evolution` passed against the schema-42
  baseline, preserving the same Bastiora and activating one unresolved Mega window.
- `corepack pnpm smoke:web:spacetime` passed locally with `6/6` desktop tests, `4/4` mobile
  tests, the CLI persistence audit, and the unavailable-backend scenario.
- The G17 Bastiora regression matrix passed `3/3` desktop and `3/3` mobile scenarios on
  Maincloud. Its post-test SQL audit was unavailable because Maincloud removed the temporary
  database early with HTTP 404; the equivalent local cross-stack and schema-43 persistence
  audits passed.
- Permanent Maincloud staging `digital-realms-staging-talorvi` was migrated non-destructively from
  schema 38 to schema 43 with `--delete-data=never`:
  - module `0.43.0-automatic-mega-evolution` and schema `43` were confirmed remotely;
  - the existing `17` players, `15` pets, `26` form-history rows, and `256` processed commands were
    preserved;
  - the committed generated bindings matched the published schema;
  - the production Vercel deployment passed the live generated-binding diagnostic and reducer ping.
