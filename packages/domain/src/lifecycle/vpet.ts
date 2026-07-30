import { DomainInvariantError } from '../common/errors.js';

export const vpetMaximumConditionHearts = 4;
export const vpetMaximumEffortHearts = 4;
export const vpetTrainingsPerEffortHeart = 4;

export interface FormVPetSnapshot {
  readonly formSequence: number;
  readonly conditionHearts: number;
  readonly careMistakes: number;
  readonly completedTrainings: number;
  readonly effortHearts: number;
}

function assertCounter(value: number, name: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new DomainInvariantError(
      'vpet.invalid_counter',
      `${name} must be a non-negative integer`,
    );
  }
}

function assertSnapshot(snapshot: FormVPetSnapshot): void {
  assertCounter(snapshot.formSequence, 'Form sequence');
  assertCounter(snapshot.conditionHearts, 'Condition hearts');
  assertCounter(snapshot.careMistakes, 'Care mistakes');
  assertCounter(snapshot.completedTrainings, 'Completed trainings');
  assertCounter(snapshot.effortHearts, 'Effort hearts');
  if (snapshot.formSequence > 65_535) {
    throw new DomainInvariantError('vpet.invalid_form_sequence', 'Form sequence is out of range');
  }
  if (snapshot.conditionHearts > vpetMaximumConditionHearts) {
    throw new DomainInvariantError(
      'vpet.invalid_condition_hearts',
      'Condition hearts are out of range',
    );
  }
  if (snapshot.effortHearts > vpetMaximumEffortHearts) {
    throw new DomainInvariantError('vpet.invalid_effort_hearts', 'Effort hearts are out of range');
  }
}

export function deriveFormVPetSnapshot(
  formSequence: number,
  input: {
    readonly careMistakes?: number;
    readonly completedTrainings?: number;
  } = {},
): FormVPetSnapshot {
  assertCounter(formSequence, 'Form sequence');
  const careMistakes = input.careMistakes ?? 0;
  const completedTrainings = input.completedTrainings ?? 0;
  assertCounter(careMistakes, 'Care mistakes');
  assertCounter(completedTrainings, 'Completed trainings');
  const snapshot = Object.freeze({
    formSequence,
    conditionHearts: Math.max(0, vpetMaximumConditionHearts - careMistakes),
    careMistakes,
    completedTrainings,
    effortHearts: Math.min(
      vpetMaximumEffortHearts,
      Math.floor(completedTrainings / vpetTrainingsPerEffortHeart),
    ),
  });
  assertSnapshot(snapshot);
  return snapshot;
}

export function applyVPetCareMistake(snapshot: FormVPetSnapshot): FormVPetSnapshot {
  assertSnapshot(snapshot);
  return Object.freeze({
    ...snapshot,
    conditionHearts: Math.max(0, snapshot.conditionHearts - 1),
    careMistakes: snapshot.careMistakes + 1,
  });
}

export function recordVPetTrainingCompletion(snapshot: FormVPetSnapshot): FormVPetSnapshot {
  assertSnapshot(snapshot);
  const completedTrainings = snapshot.completedTrainings + 1;
  return Object.freeze({
    ...snapshot,
    completedTrainings,
    effortHearts: Math.min(
      vpetMaximumEffortHearts,
      Math.floor(completedTrainings / vpetTrainingsPerEffortHeart),
    ),
  });
}
