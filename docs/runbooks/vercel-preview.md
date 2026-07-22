# Vercel preview deployment

Digital Realms deploys the Vue application from the monorepo root. `vercel.json` selects the Vite framework, uses the frozen pnpm lockfile, builds only `@digital-realms/web`, publishes `apps/web/dist`, and rewrites SPA deep links to `index.html`.

## Link the project

From the repository root:

```bash
corepack pnpm vercel:link
```

Select or create the web project. The linked `.vercel/` directory remains local and ignored.

## Required Preview variables

Configure these in the Vercel Preview environment:

- `VITE_DIGITAL_REALMS_ENV=preview`;
- `VITE_LOG_LEVEL=info`;
- `VITE_SPACETIME_SERVER_URL=<HTTPS staging endpoint>`;
- `VITE_SPACETIME_DATABASE=<staging database>`;
- `VITE_CONTENT_RELEASE=<preview release>`;
- `VITE_RULESET_VERSION=<staging ruleset>`;
- `VITE_OIDC_ISSUER` and `VITE_OIDC_CLIENT_ID`, either both set or both absent.

Never add an OIDC client secret with a `VITE_` prefix.

## Commands

```bash
corepack pnpm vercel:check
corepack pnpm vercel:smoke
corepack pnpm deploy:web:preview
```

The deploy command requires a linked project and Vercel credentials. It intentionally does not deploy production.

Preview and Production variables are independent. A variable change affects only new deployments, so redeploy after changing configuration.
