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
