# Google and Discord social authentication

## Architecture

The browser talks to one OIDC issuer:

```text
https://auth.spacetimedb.com/oidc
```

SpacetimeAuth presents the configured Google and Discord providers. After authentication, Digital
Realms receives an OIDC ID token and passes it to SpaceTimeDB.

## 1. Google provider

Create a Google OAuth web application and register:

```text
https://auth.spacetimedb.com/interactions/federated/callback/google
```

Copy the Google client ID and secret into the Google provider configuration in the SpacetimeAuth
project. Do not put the Google secret in Vercel browser variables.

## 2. Discord provider

Create a Discord OAuth application and register:

```text
https://auth.spacetimedb.com/interactions/federated/callback/discord
```

Copy the Discord client ID and secret into the Discord provider configuration in the SpacetimeAuth
project. Do not put the Discord secret in Vercel browser variables.

## 3. Digital Realms OIDC client

Register these redirect URLs:

```text
http://localhost:5173/auth/callback
https://digi-realms-web-2j65.vercel.app/auth/callback
```

Register these post-logout URLs:

```text
http://localhost:5173/login
https://digi-realms-web-2j65.vercel.app/login
```

Use Authorization Code with PKCE. The public web client has no client secret.

## 4. Local browser configuration

Add to an ignored local Vite environment file:

```text
VITE_OIDC_ISSUER=https://auth.spacetimedb.com/oidc
VITE_OIDC_CLIENT_ID=<spacetimeauth-public-client-id>
```

Leaving both values empty preserves anonymous local-development mode.

## 5. Vercel configuration

Set the following in the `digi-realms-web-2j65` project for Preview and Production:

```text
VITE_OIDC_ISSUER=https://auth.spacetimedb.com/oidc
VITE_OIDC_CLIENT_ID=<spacetimeauth-public-client-id>
```

Never create `VITE_OIDC_CLIENT_SECRET`, `VITE_GOOGLE_CLIENT_SECRET`, or
`VITE_DISCORD_CLIENT_SECRET`.

## 6. Required live verification

- Google registration into a new Digital Realms profile;
- Discord registration into a different profile;
- reload restores the same player ID;
- a second browser restores the same player ID after provider sign-in;
- user can replace the suggested username before registration;
- user can change display name from `/profile`;
- logout disconnects the game and returns to `/login`;
- rejected or cancelled provider flow displays an authentication error;
- anonymous clients cannot execute player mutations after backend issuer/audience enforcement is
  enabled.
