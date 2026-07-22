# G1 — Implementation Foundation Gate

STATUS: BLOCKED

IMPLEMENTATION STATUS: READY FOR CLOUD VERIFICATION

- Evaluation date: 2026-07-22
- Scope: DR-0101 through DR-0120
- Project root: `/home/talorvi/private/devspace/digital-realms`

## Decision

The local and CI-testable implementation foundation is complete. The formal G1 gate remains blocked only because the roadmap requires successful deployment to two external targets:

1. a linked Vercel Preview project;
2. an authenticated SpaceTimeDB staging database.

Neither external deployment was performed during this implementation session. No production or shared-cloud resource was created or modified without explicit target approval and credentials.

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

## External blockers

### Vercel Preview

The repository contains a validated `vercel.json`, a production-mode build, SPA rewrites, a static-preview smoke test, and a fail-fast deployment wrapper.

G1 still requires:

- linking the repository to the intended Vercel project;
- configuring Preview environment variables;
- running an authenticated Preview deployment;
- verifying all nested routes on the returned Preview URL.

### SpaceTimeDB staging

The repository contains `spacetime.staging.json`, an authenticated fail-fast publish script, non-destructive update policy, schema inspection, binding drift check, reducer smoke, and SQL confirmation.

G1 still requires:

- confirmation of the intended shared staging server and database ownership;
- an authenticated publish to that target;
- successful staging schema, ping, and SQL verification against the shared service.

## Commands already passing locally

```bash
corepack pnpm verify
corepack pnpm smoke:db:local
corepack pnpm staging:smoke
corepack pnpm vercel:smoke
corepack pnpm smoke:web:spacetime
corepack pnpm test:e2e
```

## Commands required to unblock G1

After the external projects and credentials are explicitly available:

```bash
corepack pnpm deploy:web:preview
corepack pnpm deploy:db:staging
```

Record the resulting Preview URL, staging server/database, deployment identifiers, and smoke-test evidence in this document. Change `STATUS` to `PASSED` only after both remote checks succeed.

## Deferred gameplay

G1 does not include player identity mapping, eggs, partner state, care, evolution evaluation, combat, expeditions, or collection gameplay. Those begin with the first vertical-slice tasks after the foundation gate is unblocked or explicitly accepted as locally complete.
