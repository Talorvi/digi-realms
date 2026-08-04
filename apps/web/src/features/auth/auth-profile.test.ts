import { describe, expect, it } from 'vitest';

import {
  authenticatedUserProfile,
  playerRegistrationDefaults,
  safeAuthReturnPath,
} from './auth-profile';

describe('OIDC player profile defaults', () => {
  it('creates editable player defaults from social identity claims', () => {
    const profile = authenticatedUserProfile({
      sub: 'social-user-1',
      name: 'Mateusz Ś.',
      preferred_username: 'Talorvi#1234',
      email: 'mateusz@example.com',
      locale: 'pl_PL',
      picture: 'https://cdn.example.com/avatar.png',
    });

    expect(profile?.pictureUrl).toBe('https://cdn.example.com/avatar.png');
    expect(playerRegistrationDefaults(profile, 'en-US')).toEqual({
      username: 'talorvi_1234',
      displayName: 'Mateusz Ś.',
      locale: 'pl-PL',
    });
  });

  it('does not accept unsafe avatar or post-login redirect URLs', () => {
    const profile = authenticatedUserProfile({ sub: 'user', picture: 'javascript:alert(1)' });
    expect(profile?.pictureUrl).toBeNull();
    expect(safeAuthReturnPath('https://example.com')).toBe('/habitat');
    expect(safeAuthReturnPath('//example.com')).toBe('/habitat');
    expect(safeAuthReturnPath('/profile?section=name')).toBe('/profile?section=name');
  });
});
