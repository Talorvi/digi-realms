import { describe, expect, it } from 'vitest';

import {
  applyEnvironmentExposure,
  deriveEnvironmentAffinities,
  deriveTerrariumComfort,
  deriveTerrariumConditions,
  deriveTerrariumMoodDelta,
} from './index.js';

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

describe('terrarium conditions', () => {
  const baseConditions = Object.freeze({
    temperature: 500,
    humidity: 500,
    light: 500,
    water: 100,
  });
  const preferredRanges = Object.freeze({
    temperature: Object.freeze({ minimum: 300, maximum: 650 }),
    humidity: Object.freeze({ minimum: 650, maximum: 950 }),
    light: Object.freeze({ minimum: 100, maximum: 550 }),
    water: Object.freeze({ minimum: 450, maximum: 950 }),
  });
  const thresholds = Object.freeze({ thriving: 850, comfortable: 650, unsettled: 400 });
  const biologicalAgeRates = Object.freeze({
    thriving: 900,
    comfortable: 1000,
    unsettled: 1100,
    distressed: 1250,
  });

  it('combines one functional decoration per slot and clamps conditions', () => {
    expect(
      deriveTerrariumConditions({
        baseConditions,
        conditionScale: 1000,
        installedDecorations: [
          {
            key: 'terrarium.humidifier',
            slot: 'humidity',
            effects: { temperature: -20, humidity: 280, light: 0, water: 40 },
          },
          {
            key: 'terrarium.shallow_water_basin',
            slot: 'water',
            effects: { temperature: -20, humidity: 120, light: 0, water: 520 },
          },
        ],
      }),
    ).toEqual({ temperature: 460, humidity: 900, light: 500, water: 660 });
  });

  it('derives comfort and a slower biological-age rate for a thriving fit', () => {
    const comfort = deriveTerrariumComfort({
      conditions: { temperature: 460, humidity: 900, light: 500, water: 660 },
      preferredRanges,
      conditionScale: 1000,
      thresholds,
      biologicalAgeRates,
    });

    expect(comfort).toMatchObject({
      state: 'thriving',
      comfortMilli: 1000,
      biologicalAgeRateMilli: 900,
    });
  });

  it('turns a comfort improvement into a bounded mood delta', () => {
    expect(
      deriveTerrariumMoodDelta({
        comfortBefore: 500,
        comfortAfter: 900,
        moodDeltaPerComfortPoint: 5,
        maximumMoodDelta: 1000,
      }),
    ).toBe(1000);
    expect(
      deriveTerrariumMoodDelta({
        comfortBefore: 900,
        comfortAfter: 500,
        moodDeltaPerComfortPoint: 5,
        maximumMoodDelta: 1000,
      }),
    ).toBe(-1000);
  });

  it('rejects two functional objects in the same slot', () => {
    expect(() =>
      deriveTerrariumConditions({
        baseConditions,
        conditionScale: 1000,
        installedDecorations: [
          {
            key: 'terrarium.heat_lamp',
            slot: 'temperature',
            effects: { temperature: 250, humidity: 0, light: 80, water: 0 },
          },
          {
            key: 'terrarium.cooling_fan',
            slot: 'temperature',
            effects: { temperature: -250, humidity: 0, light: 0, water: 0 },
          },
        ],
      }),
    ).toThrowError(/one functional decoration/i);
  });
});
