import { DomainInvariantError } from '../common/errors.js';

export const vpetDefaultMaximumConditionHearts = 4;
export const vpetMaximumEffortHearts = 4;
export const vpetTrainingsPerEffortHeart = 4;

export const careMistakeKinds = ['hunger', 'exhaustion', 'sleep_preparation'] as const;
export type CareMistakeKind = (typeof careMistakeKinds)[number];

export interface FormVPetSnapshot {
  readonly formSequence: number;
  readonly maximumConditionHearts: number;
  readonly conditionHearts: number;
  readonly careMistakes: number;
  readonly hungerMistakes: number;
  readonly exhaustionMistakes: number;
  readonly sleepPreparationMistakes: number;
  readonly consecutiveMistakes: number;
  readonly longestMistakeStreak: number;
  readonly successfulResponsesSinceLastMistake: number;
  readonly recoveryAfterMistakeCount: number;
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
  assertCounter(snapshot.maximumConditionHearts, 'Maximum condition hearts');
  assertCounter(snapshot.conditionHearts, 'Condition hearts');
  assertCounter(snapshot.careMistakes, 'Care mistakes');
  assertCounter(snapshot.hungerMistakes, 'Hunger mistakes');
  assertCounter(snapshot.exhaustionMistakes, 'Exhaustion mistakes');
  assertCounter(snapshot.sleepPreparationMistakes, 'Sleep-preparation mistakes');
  assertCounter(snapshot.consecutiveMistakes, 'Consecutive mistakes');
  assertCounter(snapshot.longestMistakeStreak, 'Longest mistake streak');
  assertCounter(
    snapshot.successfulResponsesSinceLastMistake,
    'Successful responses since last mistake',
  );
  assertCounter(snapshot.recoveryAfterMistakeCount, 'Recovery-after-mistake count');
  assertCounter(snapshot.completedTrainings, 'Completed trainings');
  assertCounter(snapshot.effortHearts, 'Effort hearts');
  if (snapshot.formSequence > 65_535) {
    throw new DomainInvariantError('vpet.invalid_form_sequence', 'Form sequence is out of range');
  }
  if (snapshot.maximumConditionHearts < 1 || snapshot.maximumConditionHearts > 255) {
    throw new DomainInvariantError(
      'vpet.invalid_maximum_condition_hearts',
      'Maximum condition hearts are out of range',
    );
  }
  if (snapshot.conditionHearts > snapshot.maximumConditionHearts) {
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
    readonly maximumConditionHearts?: number;
    readonly careMistakes?: number;
    readonly hungerMistakes?: number;
    readonly exhaustionMistakes?: number;
    readonly sleepPreparationMistakes?: number;
    readonly consecutiveMistakes?: number;
    readonly longestMistakeStreak?: number;
    readonly successfulResponsesSinceLastMistake?: number;
    readonly recoveryAfterMistakeCount?: number;
    readonly completedTrainings?: number;
  } = {},
): FormVPetSnapshot {
  assertCounter(formSequence, 'Form sequence');
  const maximumConditionHearts = input.maximumConditionHearts ?? vpetDefaultMaximumConditionHearts;
  const careMistakes = input.careMistakes ?? 0;
  const hungerMistakes = input.hungerMistakes ?? 0;
  const exhaustionMistakes = input.exhaustionMistakes ?? 0;
  const sleepPreparationMistakes = input.sleepPreparationMistakes ?? 0;
  const consecutiveMistakes = input.consecutiveMistakes ?? 0;
  const longestMistakeStreak = input.longestMistakeStreak ?? consecutiveMistakes;
  const successfulResponsesSinceLastMistake = input.successfulResponsesSinceLastMistake ?? 0;
  const recoveryAfterMistakeCount = input.recoveryAfterMistakeCount ?? 0;
  const completedTrainings = input.completedTrainings ?? 0;
  assertCounter(maximumConditionHearts, 'Maximum condition hearts');
  assertCounter(careMistakes, 'Care mistakes');
  assertCounter(hungerMistakes, 'Hunger mistakes');
  assertCounter(exhaustionMistakes, 'Exhaustion mistakes');
  assertCounter(sleepPreparationMistakes, 'Sleep-preparation mistakes');
  assertCounter(consecutiveMistakes, 'Consecutive mistakes');
  assertCounter(longestMistakeStreak, 'Longest mistake streak');
  assertCounter(successfulResponsesSinceLastMistake, 'Successful responses since last mistake');
  assertCounter(recoveryAfterMistakeCount, 'Recovery-after-mistake count');
  assertCounter(completedTrainings, 'Completed trainings');
  const snapshot = Object.freeze({
    formSequence,
    maximumConditionHearts,
    conditionHearts: Math.max(0, maximumConditionHearts - careMistakes),
    careMistakes,
    hungerMistakes,
    exhaustionMistakes,
    sleepPreparationMistakes,
    consecutiveMistakes,
    longestMistakeStreak,
    successfulResponsesSinceLastMistake,
    recoveryAfterMistakeCount,
    completedTrainings,
    effortHearts: Math.min(
      vpetMaximumEffortHearts,
      Math.floor(completedTrainings / vpetTrainingsPerEffortHeart),
    ),
  });
  assertSnapshot(snapshot);
  return snapshot;
}

export function applyVPetCareMistake(
  snapshot: FormVPetSnapshot,
  kind: CareMistakeKind,
): FormVPetSnapshot {
  assertSnapshot(snapshot);
  if (!careMistakeKinds.includes(kind)) {
    throw new DomainInvariantError('vpet.invalid_mistake_kind', 'Care-mistake kind is invalid');
  }
  const consecutiveMistakes = snapshot.consecutiveMistakes + 1;
  return Object.freeze({
    ...snapshot,
    conditionHearts: Math.max(0, snapshot.conditionHearts - 1),
    careMistakes: snapshot.careMistakes + 1,
    hungerMistakes: snapshot.hungerMistakes + Number(kind === 'hunger'),
    exhaustionMistakes: snapshot.exhaustionMistakes + Number(kind === 'exhaustion'),
    sleepPreparationMistakes:
      snapshot.sleepPreparationMistakes + Number(kind === 'sleep_preparation'),
    consecutiveMistakes,
    longestMistakeStreak: Math.max(snapshot.longestMistakeStreak, consecutiveMistakes),
    successfulResponsesSinceLastMistake: 0,
  });
}

export function recordVPetCareResponse(snapshot: FormVPetSnapshot): FormVPetSnapshot {
  assertSnapshot(snapshot);
  return Object.freeze({
    ...snapshot,
    consecutiveMistakes: 0,
    successfulResponsesSinceLastMistake: snapshot.successfulResponsesSinceLastMistake + 1,
    recoveryAfterMistakeCount:
      snapshot.recoveryAfterMistakeCount + Number(snapshot.consecutiveMistakes > 0),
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
