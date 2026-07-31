import { describe, expect, it } from 'vitest';

import {
  applyVPetCareMistake,
  deriveFormVPetSnapshot,
  recordVPetCareResponse,
  recordVPetTrainingCompletion,
} from './vpet.js';

describe('form V-Pet counters', () => {
  it('starts every form with four condition hearts and no effort', () => {
    expect(deriveFormVPetSnapshot(3)).toEqual({
      formSequence: 3,
      maximumConditionHearts: 4,
      conditionHearts: 4,
      careMistakes: 0,
      hungerMistakes: 0,
      exhaustionMistakes: 0,
      sleepPreparationMistakes: 0,
      consecutiveMistakes: 0,
      longestMistakeStreak: 0,
      successfulResponsesSinceLastMistake: 0,
      recoveryAfterMistakeCount: 0,
      completedTrainings: 0,
      effortHearts: 0,
    });
  });

  it('removes condition hearts without allowing them below zero', () => {
    let snapshot = deriveFormVPetSnapshot(2);
    for (let index = 0; index < 6; index += 1) {
      snapshot = applyVPetCareMistake(snapshot, index % 2 === 0 ? 'hunger' : 'exhaustion');
    }
    expect(snapshot.conditionHearts).toBe(0);
    expect(snapshot.careMistakes).toBe(6);
    expect(snapshot.hungerMistakes).toBe(3);
    expect(snapshot.exhaustionMistakes).toBe(3);
    expect(snapshot.longestMistakeStreak).toBe(6);
  });

  it('uses content-provided condition hearts and records recovery after a mistake streak', () => {
    let snapshot = deriveFormVPetSnapshot(2, { maximumConditionHearts: 5 });
    snapshot = applyVPetCareMistake(snapshot, 'sleep_preparation');
    snapshot = applyVPetCareMistake(snapshot, 'hunger');
    snapshot = recordVPetCareResponse(snapshot);
    snapshot = recordVPetCareResponse(snapshot);

    expect(snapshot).toMatchObject({
      maximumConditionHearts: 5,
      conditionHearts: 3,
      careMistakes: 2,
      hungerMistakes: 1,
      sleepPreparationMistakes: 1,
      consecutiveMistakes: 0,
      longestMistakeStreak: 2,
      successfulResponsesSinceLastMistake: 2,
      recoveryAfterMistakeCount: 1,
    });
  });

  it('awards one effort heart for every four completed trainings', () => {
    let snapshot = deriveFormVPetSnapshot(1);
    for (let index = 0; index < 15; index += 1) {
      snapshot = recordVPetTrainingCompletion(snapshot);
    }
    expect(snapshot.completedTrainings).toBe(15);
    expect(snapshot.effortHearts).toBe(3);
    snapshot = recordVPetTrainingCompletion(snapshot);
    expect(snapshot.effortHearts).toBe(4);
  });

  it('caps effort hearts while retaining the full training count', () => {
    let snapshot = deriveFormVPetSnapshot(4);
    for (let index = 0; index < 24; index += 1) {
      snapshot = recordVPetTrainingCompletion(snapshot);
    }
    expect(snapshot.completedTrainings).toBe(24);
    expect(snapshot.effortHearts).toBe(4);
  });

  it('derives migration-safe counters from existing form history', () => {
    expect(
      deriveFormVPetSnapshot(5, {
        careMistakes: 2,
        completedTrainings: 9,
      }),
    ).toEqual({
      formSequence: 5,
      maximumConditionHearts: 4,
      conditionHearts: 2,
      careMistakes: 2,
      hungerMistakes: 0,
      exhaustionMistakes: 0,
      sleepPreparationMistakes: 0,
      consecutiveMistakes: 0,
      longestMistakeStreak: 0,
      successfulResponsesSinceLastMistake: 0,
      recoveryAfterMistakeCount: 0,
      completedTrainings: 9,
      effortHearts: 2,
    });
  });
});
