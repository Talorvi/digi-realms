# G75 — Google and Discord social authentication

## Result

Code complete; external provider configuration pending.

The implementation passed the repository gate on August 4, 2026. It is intentionally not marked
Passed because live Google and Discord credentials, the final SpacetimeAuth client ID, and backend
issuer/audience enforcement are still external prerequisites.

## Implemented evidence

- SpacetimeAuth OIDC client integration with Authorization Code and PKCE;
- protected routes and safe same-origin post-login return path;
- Google and Discord provider presentation through the hosted identity chooser;
- OIDC ID token passed to SpaceTimeDB instead of the anonymous token store;
- editable onboarding username and display name;
- post-registration Profile screen with editable display name;
- explicit sign-out flow;
- local anonymous compatibility for isolated automated tests;
- auth profile and route unit tests;
- dedicated configured-OIDC login-screen smoke;
- cross-stack display-name update and reload persistence;
- `corepack pnpm verify`: 63 test files and 451 tests passed;
- configured-OIDC login UI smoke: desktop 1/1 and mobile 1/1;
- anonymous local cross-stack regression: desktop 10/10, mobile 7/7, unavailable backend 1/1;
- authoritative SQL evidence that both browser registration flows persisted `Renamed Signal` after
  reload;
- SpaceTimeDB module build, PWA build, bindings, architecture, and private-content checks passed.
- configuration runbook without committed secrets.

## Pending release evidence

- Google OAuth application ID and secret;
- Discord OAuth application ID and secret;
- SpacetimeAuth project/client ID;
- Vercel public issuer and client ID;
- backend required issuer/audience policy;
- real-provider desktop and mobile smoke.

G75 must not be marked Passed until those external items are configured and the live-provider smoke is
recorded.
