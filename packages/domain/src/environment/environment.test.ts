import { describe, expect, it } from 'vitest';

import { applyEnvironmentExposure, deriveEnvironmentAffinities } from './index.js';

const zero = { warmth: 0, moisture: 0, exploration: 0 } as const;
const multipliers = [1000, 750, 500, 250, 100] as const;
const definitions = [
  { affinity: 'warmth', key: 'environment.affinity.warm', displayName: 'Warm-attuned' },
  {
    affinity: 'moisture',
    key: 'environment.affinity.moisture',
    displayName: 'Moisture-attuned',
  },
  {
    affinity: 'exploration',
    key: 'environment.affinity.exploration',
    displayName: 'Exploratory',
  },
] as const;

describe('environment affinity', () => {
  it('applies deterministic diminishing returns', () => {
    const first = applyEnvironmentExposure({
      current: zero,
      baseDeltas: { warmth: 120, moisture: 0, exploration: 0 },
      priorConsecutiveIdenticalExposures: 0,
      affinityScale: 1000,
      repetitionMultipliers: multipliers,
    });
    const second = applyEnvironmentExposure({
      current: first.next,
      baseDeltas: { warmth: 120, moisture: 0, exploration: 0 },
      priorConsecutiveIdenticalExposures: 1,
      affinityScale: 1000,
      repetitionMultipliers: multipliers,
    });

    expect(first).toMatchObject({ multiplier: 1000, deltas: { warmth: 120 } });
    expect(second).toMatchObject({ multiplier: 750, deltas: { warmth: 90 } });
    expect(second.next.warmth).toBe(210);
  });

  it('caps affinities at the configured scale', () => {
    const result = applyEnvironmentExposure({
      current: { warmth: 980, moisture: 0, exploration: 0 },
      baseDeltas: { warmth: 120, moisture: 0, exploration: 0 },
      priorConsecutiveIdenticalExposures: 0,
      affinityScale: 1000,
      repetitionMultipliers: multipliers,
    });

    expect(result.next.warmth).toBe(1000);
  });

  it('derives stable primary and secondary affinities deterministically', () => {
    expect(
      deriveEnvironmentAffinities({
        values: { warmth: 210, moisture: 210, exploration: 50 },
        affinityScale: 1000,
        stableLabelThreshold: 200,
        definitions,
      }),
    ).toMatchObject({
      developmentState: 'stable',
      primary: { affinity: 'warmth', displayName: 'Warm-attuned' },
      secondary: { affinity: 'moisture', displayName: 'Moisture-attuned' },
    });
  });

  it('keeps sub-threshold evidence emerging without exposing a stable label', () => {
    expect(
      deriveEnvironmentAffinities({
        values: { warmth: 120, moisture: 0, exploration: 0 },
        affinityScale: 1000,
        stableLabelThreshold: 200,
        definitions,
      }),
    ).toEqual({ developmentState: 'emerging', primary: null, secondary: null });
  });
});
