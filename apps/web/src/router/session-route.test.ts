import { describe, expect, it } from 'vitest';

import { resolveSessionRouteRedirect } from './session-route';

describe('session route resolution', () => {
  it('waits for a ready connection', () => {
    expect(
      resolveSessionRouteRedirect({
        connectionState: 'connecting',
        hasPlayer: false,
        hasEgg: false,
        routeName: 'habitat',
      }),
    ).toBeNull();
  });

  it('routes an unregistered identity to onboarding', () => {
    expect(
      resolveSessionRouteRedirect({
        connectionState: 'ready',
        hasPlayer: false,
        hasEgg: false,
        routeName: 'habitat',
      }),
    ).toBe('/onboarding');
  });

  it.each(['spacetime-diagnostic', 'replay-test-lab', 'calendar'])(
    'keeps the %s route independent from player registration',
    (routeName) => {
      expect(
        resolveSessionRouteRedirect({
          connectionState: 'ready',
          hasPlayer: false,
          hasEgg: false,
          routeName,
        }),
      ).toBeNull();
    },
  );

  it('routes a registered player without an Egg to starter selection', () => {
    expect(
      resolveSessionRouteRedirect({
        connectionState: 'ready',
        hasPlayer: true,
        hasEgg: false,
        routeName: 'habitat',
      }),
    ).toBe('/starter');
  });

  it('allows a registered player to edit the profile before choosing an Egg', () => {
    expect(
      resolveSessionRouteRedirect({
        connectionState: 'ready',
        hasPlayer: true,
        hasEgg: false,
        routeName: 'profile',
      }),
    ).toBeNull();
  });

  it('routes a player with an Egg away from onboarding surfaces', () => {
    expect(
      resolveSessionRouteRedirect({
        connectionState: 'ready',
        hasPlayer: true,
        hasEgg: true,
        routeName: 'starter-selection',
      }),
    ).toBe('/habitat');
  });
});
