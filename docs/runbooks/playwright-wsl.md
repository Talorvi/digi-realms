# Playwright on WSL without system-wide packages

The WSL environment used by this project may not allow passwordless `sudo`. Playwright's normal `install-deps` command therefore cannot install browser libraries globally.

Use the repository's user-local setup instead:

```bash
corepack pnpm playwright:install
corepack pnpm playwright:install:local-deps
corepack pnpm test:e2e
```

The local-deps script refreshes APT indexes into `~/.cache/playwright-local-apt`, downloads the required Ubuntu packages without installing them, and extracts their shared libraries into `~/.cache/playwright-local-deps`.

The E2E wrapper exposes those libraries only to the Playwright process through `LD_LIBRARY_PATH`. It does not modify `/usr`, `/var/lib/apt`, or the project's dependency graph.
