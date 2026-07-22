import { describe, expect, it } from 'vitest';

import {
  normalizePlayerProfileUpdate,
  normalizePlayerRegistration,
  PlayerProfileValidationError,
} from './index.js';

describe('player profile rules', () => {
  it('normalizes registration values deterministically', () => {
    expect(
      normalizePlayerRegistration({
        username: '  Talorvi_7  ',
        displayName: '  Mateusz   S.  ',
        timezone: ' Europe/Warsaw ',
        locale: 'pl_pl',
      }),
    ).toEqual({
      username: 'talorvi_7',
      displayName: 'Mateusz S.',
      timezone: 'Europe/Warsaw',
      locale: 'pl-PL',
    });
  });

  it.each([
    ['', 'player.username_required'],
    ['ab', 'player.username_length'],
    ['7player', 'player.username_format'],
    ['player-name', 'player.username_format'],
  ])('rejects invalid username %j', (username, code) => {
    expect(() =>
      normalizePlayerRegistration({
        username,
        displayName: 'Player',
        timezone: 'UTC',
        locale: 'en',
      }),
    ).toThrow(expect.objectContaining({ code }));
  });

  it('rejects invalid presentation values with stable codes', () => {
    expect(() =>
      normalizePlayerProfileUpdate({ displayName: 'A', timezone: 'UTC', locale: 'en' }),
    ).toThrow(expect.objectContaining({ code: 'player.display_name_length' }));

    expect(() =>
      normalizePlayerProfileUpdate({
        displayName: 'Player',
        timezone: 'Warsaw',
        locale: 'en',
      }),
    ).toThrow(expect.objectContaining({ code: 'player.timezone_format' }));

    expect(() =>
      normalizePlayerProfileUpdate({
        displayName: 'Player',
        timezone: 'UTC',
        locale: 'english',
      }),
    ).toThrow(expect.objectContaining({ code: 'player.locale_format' }));
  });

  it('returns the domain-specific error class', () => {
    expect(() =>
      normalizePlayerRegistration({
        username: '',
        displayName: 'Player',
        timezone: 'UTC',
        locale: 'en',
      }),
    ).toThrow(PlayerProfileValidationError);
  });
});
