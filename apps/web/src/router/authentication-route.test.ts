import { describe, expect, it } from 'vitest';

import { resolveAuthenticationRouteRedirect } from './authentication-route';

describe('authentication route redirects', () => {
  it('redirects protected routes to login and preserves an internal return path', () => {
    expect(
      resolveAuthenticationRouteRedirect({
        configured: true,
        authenticated: false,
        loading: false,
        routeName: 'habitat',
        fullPath: '/habitat?tab=care',
      }),
    ).toBe('/login?returnTo=%2Fhabitat%3Ftab%3Dcare');
  });

  it('protects the calendar when OIDC is active and leaves anonymous development unchanged', () => {
    expect(
      resolveAuthenticationRouteRedirect({
        configured: true,
        authenticated: false,
        loading: false,
        routeName: 'calendar',
        fullPath: '/calendar',
      }),
    ).toBe('/login?returnTo=%2Fcalendar');
    expect(
      resolveAuthenticationRouteRedirect({
        configured: false,
        authenticated: false,
        loading: false,
        routeName: 'habitat',
        fullPath: '/habitat',
      }),
    ).toBeNull();
  });

  it('returns a failed or cancelled callback to the login screen', () => {
    expect(
      resolveAuthenticationRouteRedirect({
        configured: true,
        authenticated: false,
        loading: false,
        routeName: 'auth-callback',
        fullPath: '/auth/callback?error=access_denied',
      }),
    ).toBe('/login');
  });
});
