# SpaceTimeDB staging deployment

`spacetime.staging.json` declares the shared staging target. The deployment script uses explicit environment overrides so CI and operators can target Maincloud or an approved self-hosted server without editing repository files.

## Prerequisites

1. Install SpaceTimeDB CLI 2.6.x.
2. Authenticate with `spacetime login`, or configure the authenticated CLI root used by CI.
3. Confirm ownership of the staging database.
4. Set optional overrides:
   - `SPACETIME_STAGING_SERVER`;
   - `SPACETIME_STAGING_DATABASE`.

## Publish

```bash
corepack pnpm deploy:db:staging
```

The script:

- rejects invalid database names;
- rejects localhost unless explicitly running the script's isolated test;
- publishes with `--delete-data=never`;
- regenerates bindings from the exact local module source being published and compares them with committed bindings;
- reads the published staging schema through `spacetime describe --json` and verifies the required public table and reducers;
- calls `development_ping`;
- verifies module and schema information through SQL.

It never edits committed bindings and never clears staging data automatically.

## Local script verification

```bash
corepack pnpm staging:smoke
```

This starts an isolated in-memory server on port 3102 and exercises the exact staging script without using cloud credentials.


## CLI 2.6 code-generation boundary

`spacetime generate` 2.6 generates from a module source, bundle, or project target. It does not regenerate TypeScript bindings by downloading an arbitrary remote database schema. The staging gate therefore combines two checks: deterministic local binding generation from the exact module source, and independent inspection of the schema actually published to staging.
