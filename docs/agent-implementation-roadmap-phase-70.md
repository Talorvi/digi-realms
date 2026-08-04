# Phase 70 — Google and Discord social authentication

## Goal

Replace the production-facing anonymous entry flow with SpacetimeAuth OIDC, expose Google and Discord
through the hosted provider screen, and preserve an independently editable Digital Realms display
name.

## Delivered code scope

- Authorization Code with PKCE client;
- callback and logout routes;
- authenticated SpaceTimeDB connection using the OIDC ID token;
- protected application routing when OIDC is configured;
- provider-claim onboarding defaults;
- independent username and display-name registration;
- editable Profile screen;
- sign-out action;
- anonymous local-development fallback;
- unit coverage for claim normalization and route safety;
- environment and provider configuration runbook.

The code scope is complete and verified. Phase 70 remains release-pending until the external provider
configuration and backend issuer/audience policy listed below are available.

## External release prerequisites

1. Create Google OAuth credentials.
2. Create Discord OAuth credentials.
3. Create or configure the SpacetimeAuth project and OIDC client.
4. Register provider and application callback URLs.
5. Add `VITE_OIDC_ISSUER` and `VITE_OIDC_CLIENT_ID` to the correct Vercel project.
6. Add final issuer/audience enforcement to the SpaceTimeDB mutation boundary.
7. Run real Google, Discord, reload, logout, and cross-device tests.

## Acceptance

1. Missing OIDC config keeps local development and existing cross-stack tests anonymous.
2. Configured OIDC redirects unauthenticated protected routes to `/login`.
3. Login uses Authorization Code with PKCE and requests only `openid profile email`.
4. Callback rejects unsafe return paths.
5. A valid ID token becomes the SpaceTimeDB connection token.
6. Google or Discord claims only prefill editable onboarding fields.
7. Display name can be changed after registration without changing the external identity.
8. Sign-out disconnects SpaceTimeDB before ending the OIDC session.
9. No client secret is present in browser configuration or committed files.
10. Type, lint, unit, build, and existing anonymous cross-stack tests pass.
