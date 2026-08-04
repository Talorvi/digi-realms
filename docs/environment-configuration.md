# Environment configuration

Digital Realms separates private tooling/server configuration from public browser configuration.

## Public boundary

Only variables prefixed with `VITE_` may be compiled into the browser bundle. Never introduce a browser-visible client secret.

Required browser variables:

- `VITE_DIGITAL_REALMS_ENV`;
- `VITE_LOG_LEVEL`;
- `VITE_SPACETIME_SERVER_URL`;
- `VITE_SPACETIME_DATABASE`;
- `VITE_CONTENT_RELEASE`;
- `VITE_RULESET_VERSION`.

OIDC issuer and public client ID activate Google/Discord social authentication. They must be supplied
together. Local development may leave both empty to preserve isolated anonymous tests. Preview and
production should use:

```text
VITE_OIDC_ISSUER=https://auth.spacetimedb.com/oidc
VITE_OIDC_CLIENT_ID=<SpacetimeAuth public client ID>
```

See `docs/runbooks/social-authentication.md` for provider callbacks and release verification.

## Private variables

The root environment contract includes private SpaceTimeDB tooling values and OIDC server placeholders. These values are never imported by the Vue application.

## Local mode

`apps/web/.env.local-development` contains only non-secret local browser values and is intentionally committed. Local web commands use the `local-development` Vite mode explicitly.

Production uses Vite's `production` mode and has no committed fallback. Missing or unsafe variables cause the application build/startup to fail.

## Validation

```bash
corepack pnpm env:check:example
corepack pnpm env:check
```

The first validates the documented template while allowing placeholder secrets. The second validates a real ignored `.env` and rejects placeholder secrets.
