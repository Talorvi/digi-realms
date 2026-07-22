import { describe, expect, it } from 'vitest';

import { applyBondEvent, resolveBondProgress } from './index.js';

const levels = [
  { key: 'bond.familiar', displayName: 'Familiar', minimumExperience: 0, normalizedLevel: 0 },
  { key: 'bond.trusted', displayName: 'Trusted', minimumExperience: 250, normalizedLevel: 250 },
  { key: 'bond.close', displayName: 'Close', minimumExperience: 600, normalizedLevel: 500 },
  { key: 'bond.devoted', displayName: 'Devoted', minimumExperience: 1200, normalizedLevel: 750 },
  {
    key: 'bond.unbreakable',
    displayName: 'Unbreakable',
    minimumExperience: 2000,
    normalizedLevel: 1000,
  },
] as const;

describe('bond progression', () => {
  it('starts at Familiar and exposes the next threshold', () => {
    expect(resolveBondProgress(0, levels)).toEqual({
      experience: 0,
      levelKey: 'bond.familiar',
      levelDisplayName: 'Familiar',
      normalizedLevel: 0,
      currentLevelMinimumExperience: 0,
      nextLevelKey: 'bond.trusted',
      nextLevelDisplayName: 'Trusted',
      nextLevelMinimumExperience: 250,
      experienceIntoLevel: 0,
      experienceForNextLevel: 250,
    });
  });

  it('applies an evolution memory without skipping directly to Trusted', () => {
    expect(applyBondEvent({ currentExperience: 0, experienceDelta: 100, levels })).toMatchObject({
      experience: 100,
      levelKey: 'bond.familiar',
      normalizedLevel: 0,
      experienceIntoLevel: 100,
      experienceForNextLevel: 250,
    });
  });

  it('crosses thresholds deterministically and caps at the final level', () => {
    expect(resolveBondProgress(600, levels)).toMatchObject({
      levelKey: 'bond.close',
      normalizedLevel: 500,
      nextLevelMinimumExperience: 1200,
    });
    expect(resolveBondProgress(10_000, levels)).toMatchObject({
      levelKey: 'bond.unbreakable',
      normalizedLevel: 1000,
      nextLevelKey: null,
      experienceForNextLevel: null,
    });
  });

  it('rejects invalid experience and invalid event deltas', () => {
    expect(() => resolveBondProgress(-1, levels)).toThrow(/non-negative integer/);
    expect(() => applyBondEvent({ currentExperience: 0, experienceDelta: 0, levels })).toThrow(
      /positive integer/,
    );
  });
});
