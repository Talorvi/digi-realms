import { describe, expect, it } from 'vitest';

import {
  applyTrainingQuality,
  createTrainingMotionPlan,
  evaluateTrainingMotionPlan,
  resolveTrainingMinigame,
  resolveTrainingMinigameAtElapsed,
  selectTrainingDrill,
  trainingConditionTriggered,
  validateTrainingStopTiming,
} from './index.js';

describe('training minigame', () => {
  it('grades a stop against server-owned target radii', () => {
    expect(
      resolveTrainingMinigame(530, 500, { excellentRadiusMilli: 50, goodRadiusMilli: 140 }),
    ).toMatchObject({ distanceMilli: 30, scoreMilli: 970, grade: 'excellent' });
    expect(
      resolveTrainingMinigame(620, 500, { excellentRadiusMilli: 50, goodRadiusMilli: 140 }),
    ).toMatchObject({ grade: 'good' });
    expect(
      resolveTrainingMinigame(800, 500, { excellentRadiusMilli: 50, goodRadiusMilli: 140 }),
    ).toMatchObject({ grade: 'basic' });
  });

  it('builds a deterministic seamless motion plan with independently moving zones', () => {
    const input = {
      pattern: 'pulse' as const,
      cycleDurationMilliseconds: 1800,
      goodRadiusMilli: 130,
      excellentRadiusMilli: 50,
      seed: 741_852,
    };
    const first = createTrainingMotionPlan(input);
    const second = createTrainingMotionPlan(input);
    expect(first).toEqual(second);

    const start = evaluateTrainingMotionPlan(first, 0);
    const quarter = evaluateTrainingMotionPlan(first, 450);
    const nextCycle = evaluateTrainingMotionPlan(first, 1800);
    expect(nextCycle).toEqual(start);
    expect(quarter.markerPositionMilli).not.toBe(start.markerPositionMilli);
    expect(quarter.goodCenterPositionMilli).not.toBe(start.goodCenterPositionMilli);
    expect(quarter.excellentCenterPositionMilli).not.toBe(quarter.goodCenterPositionMilli);
    expect(
      Math.abs(quarter.excellentCenterPositionMilli - quarter.goodCenterPositionMilli) +
        quarter.excellentRadiusMilli,
    ).toBeLessThanOrEqual(quarter.goodRadiusMilli);
  });

  it('grades the marker against moving good and excellent zones at the submitted time', () => {
    const plan = createTrainingMotionPlan({
      pattern: 'crossing',
      cycleDurationMilliseconds: 2400,
      goodRadiusMilli: 170,
      excellentRadiusMilli: 70,
      seed: 123_456,
    });
    const result = resolveTrainingMinigameAtElapsed(600, plan);
    const frame = evaluateTrainingMotionPlan(plan, 600);
    expect(result).toMatchObject({
      stopElapsedMilliseconds: 600,
      stopPositionMilli: frame.markerPositionMilli,
      goodCenterPositionMilli: frame.goodCenterPositionMilli,
      excellentCenterPositionMilli: frame.excellentCenterPositionMilli,
    });
    expect(['basic', 'good', 'excellent']).toContain(result.grade);
  });

  it('accepts human transport delay and rejects forged or impossible stop times', () => {
    expect(
      validateTrainingStopTiming({
        stopElapsedMilliseconds: 1250,
        receivedElapsedMilliseconds: 1430,
        sessionDurationMilliseconds: 45_000,
        minimumInteractionMilliseconds: 250,
        futureToleranceMilliseconds: 150,
        maximumTransportDelayMilliseconds: 1000,
      }),
    ).toEqual({ timingSkewMilliseconds: 180 });
    expect(() =>
      validateTrainingStopTiming({
        stopElapsedMilliseconds: 2200,
        receivedElapsedMilliseconds: 1400,
        sessionDurationMilliseconds: 45_000,
        minimumInteractionMilliseconds: 250,
        futureToleranceMilliseconds: 150,
        maximumTransportDelayMilliseconds: 1000,
      }),
    ).toThrowError('The submitted training stop time does not match the server session clock');
    expect(() =>
      validateTrainingStopTiming({
        stopElapsedMilliseconds: 100,
        receivedElapsedMilliseconds: 120,
        sessionDurationMilliseconds: 45_000,
        minimumInteractionMilliseconds: 250,
        futureToleranceMilliseconds: 150,
        maximumTransportDelayMilliseconds: 1000,
      }),
    ).toThrowError('The training stop time is outside the active session window');
  });

  it('scales rewards without discounting training costs', () => {
    expect(
      applyTrainingQuality({ satiety: -5000, energy: -14000, hygiene: -2500, mood: 4000 }, 1500),
    ).toEqual({ satiety: -5000, energy: -14000, hygiene: -2500, mood: 6000 });
  });

  it('uses an explicit permille roll for extreme-training risk', () => {
    expect(trainingConditionTriggered(149, 150)).toBe(true);
    expect(trainingConditionTriggered(150, 150)).toBe(false);
  });

  it('selects the first context-matching hidden drill and otherwise uses the fallback', () => {
    const pools = [
      {
        speciesKeys: ['species.cinderlyn'],
        programKey: 'training_program.extreme',
        drillKeys: ['training.controlled_impact'],
        requiredEnvironmentExposureKeys: [],
        requiredConditionHistoryKeys: ['health_condition.signal_strain'],
      },
      {
        speciesKeys: ['species.cinderlyn'],
        programKey: 'training_program.extreme',
        drillKeys: ['training.overclock_sprint'],
        requiredEnvironmentExposureKeys: [],
        requiredConditionHistoryKeys: [],
      },
    ] as const;

    expect(
      selectTrainingDrill({
        speciesKey: 'species.cinderlyn',
        programKey: 'training_program.extreme',
        defaultDrillKey: 'training.overclock_sprint',
        environmentExposureKeys: new Set(),
        conditionHistoryKeys: new Set(['health_condition.signal_strain']),
        pools,
      }),
    ).toBe('training.controlled_impact');

    expect(
      selectTrainingDrill({
        speciesKey: 'species.mirebit',
        programKey: 'training_program.extreme',
        defaultDrillKey: 'training.overclock_sprint',
        environmentExposureKeys: new Set(),
        conditionHistoryKeys: new Set(),
        pools,
      }),
    ).toBe('training.overclock_sprint');
  });
});
