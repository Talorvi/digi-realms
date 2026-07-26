import { describe, expect, it } from 'vitest';

import { evaluateTrainingMotionPlan, parseTrainingMotionPlanJson } from './training-motion';

const planJson = JSON.stringify({
  version: 1,
  pattern: 'crossing',
  cycleDurationMilliseconds: 1000,
  markerPosition: [
    { atMilliseconds: 0, valueMilli: 0 },
    { atMilliseconds: 500, valueMilli: 1000 },
    { atMilliseconds: 1000, valueMilli: 0 },
  ],
  goodCenter: [
    { atMilliseconds: 0, valueMilli: 250 },
    { atMilliseconds: 500, valueMilli: 750 },
    { atMilliseconds: 1000, valueMilli: 250 },
  ],
  excellentOffset: [
    { atMilliseconds: 0, valueMilli: -30 },
    { atMilliseconds: 500, valueMilli: 30 },
    { atMilliseconds: 1000, valueMilli: -30 },
  ],
  goodRadius: [
    { atMilliseconds: 0, valueMilli: 150 },
    { atMilliseconds: 500, valueMilli: 120 },
    { atMilliseconds: 1000, valueMilli: 150 },
  ],
  excellentRadius: [
    { atMilliseconds: 0, valueMilli: 60 },
    { atMilliseconds: 500, valueMilli: 45 },
    { atMilliseconds: 1000, valueMilli: 60 },
  ],
});

describe('training motion rendering', () => {
  it('parses and interpolates the server-owned motion plan', () => {
    const plan = parseTrainingMotionPlanJson(planJson);
    expect(evaluateTrainingMotionPlan(plan, 0)).toMatchObject({
      markerPositionMilli: 0,
      goodCenterPositionMilli: 250,
      excellentCenterPositionMilli: 220,
      goodRadiusMilli: 150,
      excellentRadiusMilli: 60,
    });
    expect(evaluateTrainingMotionPlan(plan, 250)).toMatchObject({
      markerPositionMilli: 500,
      goodCenterPositionMilli: 500,
      excellentCenterPositionMilli: 500,
      goodRadiusMilli: 135,
      excellentRadiusMilli: 53,
    });
    expect(evaluateTrainingMotionPlan(plan, 1000)).toEqual(evaluateTrainingMotionPlan(plan, 0));
  });

  it('rejects malformed plans instead of animating untrusted values', () => {
    expect(() => parseTrainingMotionPlanJson('{"version":2}')).toThrow(
      'Training motion plan header is invalid',
    );
  });
});
