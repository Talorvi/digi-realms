# ADR 0081 — Google and Discord social authentication through SpacetimeAuth

## Status

Accepted for implementation. Provider configuration remains an external release prerequisite.

## Context

Digital Realms previously connected every browser directly to SpaceTimeDB with an anonymous,
browser-persisted identity token. That was useful for local development, but it does not provide a
recognizable account recovery or cross-device sign-in flow.

The game needs Google and Discord registration/sign-in without coupling public player names to an
external provider profile. Provider passwords and OAuth client secrets must never enter the Vite
bundle.

## Decision

- SpacetimeAuth is the single OIDC issuer used by the web application.
- Google and Discord are configured as upstream identity providers in the SpacetimeAuth project.
- The browser uses Authorization Code with PKCE through `oidc-client-ts`.
- The OIDC `id_token` is passed to the SpaceTimeDB client through `withToken`.
- Provider claims may prefill onboarding fields, but the player confirms an independent username and
  display name before creating the game profile.
- The stable username is selected during registration. The public display name remains editable
  through the existing `update_player_profile` reducer and the new Profile screen.
- Provider email and avatar are not persisted in public game tables.
- Local development may omit OIDC configuration and retain the isolated anonymous identity flow used
  by automated cross-stack tests.
- Environments with `VITE_OIDC_ISSUER` and `VITE_OIDC_CLIENT_ID` configured require authentication for
  every application screen, including the world calendar.

## Security boundary

- Only the public issuer and client ID use the `VITE_` prefix.
- Google, Discord, or SpacetimeAuth client secrets remain in their provider dashboards.
- Login return paths are restricted to same-origin relative paths.
- Avatar claims are accepted only as HTTPS URLs and are not written to player records.
- OIDC state and PKCE transaction data use session storage. The signed-in user session uses local
  storage so a normal reload restores the account.
- Direct backend enforcement of a required issuer and audience is deferred until the final production
  OIDC client ID is known. Frontend activation must not be described as a hardened public launch until
  that policy is enabled and tested.

## Provider callbacks

Upstream provider callbacks registered in Google and Discord:

```text
https://auth.spacetimedb.com/interactions/federated/callback/google
https://auth.spacetimedb.com/interactions/federated/callback/discord
```

Digital Realms callbacks registered in the SpacetimeAuth OIDC client:

```text
http://localhost:5173/auth/callback
https://digi-realms-web-2j65.vercel.app/auth/callback
```

Post-logout destinations:

```text
http://localhost:5173/login
https://digi-realms-web-2j65.vercel.app/login
```

## Consequences

- A Google or Discord account receives a stable SpaceTimeDB identity from one issuer.
- Social profile changes do not silently rename the player in Digital Realms.
- Existing local E2E remains independent from third-party availability.
- Actual provider login cannot be end-to-end verified until the external applications and
  SpacetimeAuth client are created.
