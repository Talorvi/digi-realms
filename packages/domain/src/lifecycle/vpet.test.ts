import { describe, expect, it } from 'vitest';

import {
  applyVPetCareMistake,
  deriveFormVPetSnapshot,
  recordVPetTrainingCompletion,
} from './vpet.js';

describe('form V-Pet counters', () => {
  it('starts every form with four condition hearts and no effort', () => {
    expect(deriveFormVPetSnapshot(3)).toEqual({
      formSequence: 3,
      conditionHearts: 4,
      careMistakes: 0,
      completedTrainings: 0,
      effortHearts: 0,
    });
  });

  it('removes condition hearts without allowing them below zero', () => {
    let snapshot = deriveFormVPetSnapshot(2);
    for (let index = 0; index < 6; index += 1) snapshot = applyVPetCareMistake(snapshot);
    expect(snapshot.conditionHearts).toBe(0);
    expect(snapshot.careMistakes).toBe(6);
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
      conditionHearts: 2,
      careMistakes: 2,
      completedTrainings: 9,
      effortHearts: 2,
    });
  });
});
