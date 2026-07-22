import { describe, expect, it } from 'vitest';

import {
  applyPersonalityImpulse,
  derivePersonalityTendencies,
  personalityAxisKeys,
  type PersonalityAxes,
} from './index.js';

const zero = Object.freeze(
  Object.fromEntries(personalityAxisKeys.map((key) => [key, 0])) as Record<
    (typeof personalityAxisKeys)[number],
    number
  >,
);
const focus = Object.freeze({ ...zero, discipline: 120, patience: 100 });
const multipliers = Object.freeze([1000, 750, 500, 250, 100]);
const definitions = Object.freeze(
  personalityAxisKeys.map((axis) => ({
    axis,
    positiveLabelKey: `personality.label.${axis}`,
    positiveDisplayName: axis,
    negativeLabelKey: axis === 'courage' ? 'personality.label.cautious' : null,
    negativeDisplayName: axis === 'courage' ? 'Cautious' : null,
  })),
);

describe('personality impulses', () => {
  it('applies the first safe-training impulse at full strength', () => {
    const result = applyPersonalityImpulse({
      current: zero,
      baseDeltas: focus,
      priorConsecutiveIdenticalActions: 0,
      axisScale: 1000,
      repetitionMultipliers: multipliers,
    });

    expect(result).toMatchObject({
      repetitionIndex: 0,
      multiplier: 1000,
      deltas: { discipline: 120, patience: 100 },
      next: { discipline: 120, patience: 100 },
    });
  });

  it('uses diminishing returns for consecutive identical actions', () => {
    const first = applyPersonalityImpulse({
      current: zero,
      baseDeltas: focus,
      priorConsecutiveIdenticalActions: 0,
      axisScale: 1000,
      repetitionMultipliers: multipliers,
    });
    const second = applyPersonalityImpulse({
      current: first.next,
      baseDeltas: focus,
      priorConsecutiveIdenticalActions: 1,
      axisScale: 1000,
      repetitionMultipliers: multipliers,
    });

    expect(second.multiplier).toBe(750);
    expect(second.deltas).toMatchObject({ discipline: 90, patience: 75 });
    expect(second.next).toMatchObject({ discipline: 210, patience: 175 });
  });

  it('clamps every axis to the configured signed range', () => {
    const current = Object.freeze({ ...zero, discipline: 990 }) satisfies PersonalityAxes;
    const result = applyPersonalityImpulse({
      current,
      baseDeltas: focus,
      priorConsecutiveIdenticalActions: 0,
      axisScale: 1000,
      repetitionMultipliers: multipliers,
    });

    expect(result.next.discipline).toBe(1000);
  });

  it('derives stable labels only after the configured threshold', () => {
    const emerging = derivePersonalityTendencies({
      axes: Object.freeze({ ...zero, discipline: 120, patience: 100 }),
      axisScale: 1000,
      stableLabelThreshold: 200,
      definitions,
    });
    const stable = derivePersonalityTendencies({
      axes: Object.freeze({ ...zero, discipline: 210, patience: 175 }),
      axisScale: 1000,
      stableLabelThreshold: 200,
      definitions,
    });

    expect(emerging).toMatchObject({ developmentState: 'emerging', primary: null });
    expect(stable).toMatchObject({
      developmentState: 'stable',
      primary: { axis: 'discipline', key: 'personality.label.discipline' },
      secondary: null,
    });
  });
});
