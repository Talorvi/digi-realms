import { describe, expect, it } from 'vitest';

import {
  DEFAULT_BATTLE_REPLAY_PREFERENCES,
  effectiveBattleReplayVolume,
  normalizeBattleReplayPreferences,
  parseBattleReplayPreferences,
  shouldReduceBattleReplayMotion,
} from './replay-preferences';

describe('battle replay preferences', () => {
  it('normalizes persisted values and clamps volume channels', () => {
    expect(
      normalizeBattleReplayPreferences({
        masterVolume: 2,
        musicVolume: -1,
        effectsVolume: 0.45,
        muted: true,
        captions: false,
        motion: 'reduced',
        highContrast: true,
        announceActions: false,
      }),
    ).toEqual({
      masterVolume: 1,
      musicVolume: 0,
      effectsVolume: 0.45,
      muted: true,
      captions: false,
      motion: 'reduced',
      highContrast: true,
      announceActions: false,
    });
  });

  it('falls back safely when persisted JSON is invalid', () => {
    expect(parseBattleReplayPreferences('{not-json')).toEqual(DEFAULT_BATTLE_REPLAY_PREFERENCES);
  });

  it('resolves system, forced reduced and forced full motion', () => {
    expect(shouldReduceBattleReplayMotion('system', true)).toBe(true);
    expect(shouldReduceBattleReplayMotion('reduced', false)).toBe(true);
    expect(shouldReduceBattleReplayMotion('full', true)).toBe(false);
  });

  it('combines master and channel volume while respecting mute', () => {
    const preferences = normalizeBattleReplayPreferences({
      masterVolume: 0.5,
      musicVolume: 0.4,
      effectsVolume: 0.8,
    });
    expect(effectiveBattleReplayVolume(preferences, 'music')).toBeCloseTo(0.2);
    expect(effectiveBattleReplayVolume(preferences, 'effects')).toBeCloseTo(0.4);
    expect(effectiveBattleReplayVolume({ ...preferences, muted: true }, 'effects')).toBe(0);
  });
});
