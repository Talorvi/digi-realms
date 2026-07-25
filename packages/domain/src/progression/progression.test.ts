import { describe, expect, it } from 'vitest';

import { applyPartnerExperience, resolvePartnerProgression } from './index.js';

const levels = [
  { level: 1, displayName: 'Awakening', minimumExperience: 0 },
  { level: 2, displayName: 'Practiced', minimumExperience: 100 },
  { level: 3, displayName: 'Steady', minimumExperience: 300 },
  { level: 4, displayName: 'Seasoned', minimumExperience: 600 },
  { level: 5, displayName: 'Foundation Mastery', minimumExperience: 1000 },
] as const;

describe('partner progression', () => {
  it('resolves level progress and the next threshold', () => {
    expect(resolvePartnerProgression(250, levels)).toEqual({
      experience: 250,
      level: 2,
      levelDisplayName: 'Practiced',
      currentLevelMinimumExperience: 100,
      nextLevel: 3,
      nextLevelDisplayName: 'Steady',
      nextLevelMinimumExperience: 300,
      experienceIntoLevel: 150,
      experienceForNextLevel: 200,
    });
  });

  it('applies a reward and can cross a level threshold', () => {
    expect(
      applyPartnerExperience({ currentExperience: 0, experienceDelta: 100, levels }),
    ).toMatchObject({ experience: 100, level: 2, levelDisplayName: 'Practiced' });
  });

  it('keeps maximum-level progress deterministic', () => {
    expect(resolvePartnerProgression(1500, levels)).toMatchObject({
      level: 5,
      nextLevel: null,
      nextLevelMinimumExperience: null,
      experienceIntoLevel: 500,
      experienceForNextLevel: null,
    });
  });

  it('rejects malformed levels and invalid rewards', () => {
    expect(() => resolvePartnerProgression(0, levels.slice(1))).toThrowError(/start at level 1/);
    expect(() =>
      applyPartnerExperience({ currentExperience: 0, experienceDelta: 0, levels }),
    ).toThrowError(/positive integers/);
  });
});
