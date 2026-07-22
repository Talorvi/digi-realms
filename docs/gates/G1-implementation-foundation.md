# G1 — Implementation Foundation Gate

STATUS: PASSED

IMPLEMENTATION STATUS: COMPLETE

- Evaluation date: 2026-07-22
- Scope: DR-0101 through DR-0120
- Project root: `/home/talorvi/private/devspace/digital-realms`

## Decision

The implementation foundation and both required external deployment checks are complete.

1. The Vue application is deployed on Vercel and its SPA deep links are reachable.
2. The SpaceTimeDB module is published to the approved Maincloud staging database.
3. A remote browser connected through the generated bindings, subscribed to `module_info`, called `development_ping`, and observed the resulting update.
4. A direct Maincloud SQL query confirmed the module version, schema version, incremented ping count, and browser-generated request ID.

## Completed implementation

### Workspace and quality tooling

- pnpm 11 workspace with frozen lockfile;
- Node.js 24 contract;
- strict TypeScript profiles;
- ESLint flat configuration;
- Prettier configuration that excludes canonical content documents;
- architecture boundary enforcement and intentional violation fixture.

### Web application

- Vue 3, Vite, Vue Router, Pinia, Tailwind CSS, and PWA shell;
- responsive desktop and mobile navigation;
- Habitat, Partners, Expeditions, Battle, and Journal placeholder routes;
- explicit initializing, unauthenticated, connecting, connected, reconnecting, offline-readonly, and fatal-error states;
- typed environment parsing with no production localhost fallback;
- development-only SpaceTimeDB diagnostic route outside normal navigation.

### SpaceTimeDB module

- SpaceTimeDB TypeScript module on CLI/runtime 2.6.1;
- public technical `module_info` table only;
- explicit `development_ping` reducer;
- local publish and SQL verification;
- repeatable local module smoke test;
- staging publish script using `--delete-data=never`;
- published-schema validation through `describe --json`.

### Shared packages

- framework-free serializable contracts;
- pure domain primitives with explicit clock and randomness interfaces;
- typed read-only content parsers and registry;
- generated TypeScript bindings committed with deterministic drift checks;
- hand-written adapter separating generated code from application code.

### Tests

- Python content validator and six negative fixtures;
- Vitest projects for web, contracts, domain, content, and test support;
- Playwright desktop and mobile application-shell tests;
- Playwright cross-stack test for generated bindings, subscription, reducer call, and SQL confirmation;
- backend-unavailable browser test;
- schema-mismatch unit test;
- Vercel-compatible static deep-link smoke test;
- staging deployment-script smoke test on an isolated local server.

### Development and CI

- `corepack pnpm dev` starts and cleans web plus local SpaceTimeDB;
- `corepack pnpm verify` runs the non-process quality gate;
- GitHub Actions workflow covers formatting, lint, types, architecture, content, bindings, unit tests, builds, local database smoke tests, Vercel static preview, cross-stack browser smoke, and regular E2E;
- runbooks exist for development, environments, bindings, Playwright WSL, CI, Vercel, staging, and cross-stack testing.

## External verification

### Vercel staging deployment

Verified target:

- URL: `https://digi-realms-web-2j65.vercel.app/`;
- source branch: `main`;
- verified application commit: `07c32b9`;
- configured application environment: `staging`.

Verification evidence:

- `GET /habitat` returned HTTP 200 and the Vite application shell;
- `GET /journal` returned HTTP 200 and the Vite application shell;
- `GET /__diagnostics/spacetime` returned HTTP 200 and the Vite application shell;
- remote Playwright reached diagnostic state `ready`;
- the diagnostic view reported module `digital-realms-game` and schema version `1`;
- the browser successfully called `development_ping` and observed the updated subscription row.

### SpaceTimeDB staging

Verified target:

- server: `maincloud` (`https://maincloud.spacetimedb.com`);
- database: `digital-realms-staging-talorvi`;
- database identity: `c20075f64d80ad58369374392332c0dc3b96872b389deee365ef4873927f8132`;
- module: `digital-realms-game`;
- module version: `0.1.0-foundation`;
- schema version: `1`.

The authenticated staging publish completed with `--delete-data=never`. After the remote browser smoke test, Maincloud SQL returned `ping_count = 3` and `last_ping_request_id = web-diagnostic-c4965190-1b7c-4d00-8ad1-90de3014c726`.

## Commands already passing locally

```bash
corepack pnpm verify
corepack pnpm smoke:db:local
corepack pnpm staging:smoke
corepack pnpm vercel:smoke
corepack pnpm smoke:web:spacetime
corepack pnpm test:e2e
```

## Remote verification commands

```bash
corepack pnpm deploy:db:staging

PLAYWRIGHT_BASE_URL=https://digi-realms-web-2j65.vercel.app \
  corepack pnpm exec playwright test \
  --config=playwright.cross-stack.config.ts \
  apps/web/e2e-cross-stack/spacetime-diagnostic.spec.ts

~/.local/bin/spacetime sql --no-config --server maincloud \
  digital-realms-staging-talorvi \
  "SELECT module_name, module_version, schema_version, ping_count, last_ping_request_id FROM module_info"
```

## Gate result

All twelve G1 acceptance checks are complete. Step 1 is closed and the project may proceed to the first gameplay vertical slice.

## Deferred gameplay

G1 does not include player identity mapping, eggs, partner state, care, evolution evaluation, combat, expeditions, or collection gameplay. Those begin with the first vertical-slice tasks after the foundation gate is unblocked or explicitly accepted as locally complete.
