# Continuous integration

The GitHub Actions workflow at `.github/workflows/ci.yml` runs the Step 1 quality gate on every push and pull request.

## Pipeline

1. frozen pnpm install;
2. formatting;
3. ESLint;
4. TypeScript;
5. architecture rules and intentional violation fixture;
6. content validation and negative fixtures;
7. generated-binding drift check;
8. Vitest;
9. production-mode Vue build with explicit non-secret CI configuration;
10. SpaceTimeDB module build;
11. isolated local SpaceTimeDB smoke test;
12. Playwright desktop and mobile E2E tests;
13. Playwright report upload.

The workflow uses no production secrets and never deploys. Preview and staging deployment remain separate explicit workflows after credentials are configured.

GitHub-hosted Linux runners install Chromium with its operating-system dependencies through Playwright. The WSL user-local library workaround is not used in CI.
