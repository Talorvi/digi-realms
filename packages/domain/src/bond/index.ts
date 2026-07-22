import { DomainInvariantError } from '../common/errors.js';

export interface BondLevelRule {
  readonly key: string;
  readonly displayName: string;
  readonly minimumExperience: number;
  readonly normalizedLevel: number;
}

export interface BondProgress {
  readonly experience: number;
  readonly levelKey: string;
  readonly levelDisplayName: string;
  readonly normalizedLevel: number;
  readonly currentLevelMinimumExperience: number;
  readonly nextLevelKey: string | null;
  readonly nextLevelDisplayName: string | null;
  readonly nextLevelMinimumExperience: number | null;
  readonly experienceIntoLevel: number;
  readonly experienceForNextLevel: number | null;
}

export interface ApplyBondEventInput {
  readonly currentExperience: number;
  readonly experienceDelta: number;
  readonly levels: readonly BondLevelRule[];
}

function assertBondLevels(levels: readonly BondLevelRule[]): void {
  if (levels.length === 0 || levels[0]?.minimumExperience !== 0) {
    throw new DomainInvariantError(
      'bond.invalid_levels',
      'Bond levels must contain a zero-experience starting level',
    );
  }
  for (let index = 1; index < levels.length; index += 1) {
    const previous = levels[index - 1];
    const current = levels[index];
    if (!previous || !current || current.minimumExperience <= previous.minimumExperience) {
      throw new DomainInvariantError(
        'bond.invalid_levels',
        'Bond level thresholds must be strictly increasing',
      );
    }
  }
}

export function resolveBondProgress(
  experience: number,
  levels: readonly BondLevelRule[],
): BondProgress {
  assertBondLevels(levels);
  if (!Number.isInteger(experience) || experience < 0) {
    throw new DomainInvariantError(
      'bond.invalid_experience',
      'Bond experience must be a non-negative integer',
    );
  }

  let currentIndex = 0;
  for (let index = 1; index < levels.length; index += 1) {
    const level = levels[index];
    if (level && experience >= level.minimumExperience) currentIndex = index;
  }
  const current = levels[currentIndex];
  if (!current) {
    throw new DomainInvariantError(
      'bond.invalid_levels',
      'Unable to resolve the current bond level',
    );
  }
  const next = levels[currentIndex + 1] ?? null;

  return Object.freeze({
    experience,
    levelKey: current.key,
    levelDisplayName: current.displayName,
    normalizedLevel: current.normalizedLevel,
    currentLevelMinimumExperience: current.minimumExperience,
    nextLevelKey: next?.key ?? null,
    nextLevelDisplayName: next?.displayName ?? null,
    nextLevelMinimumExperience: next?.minimumExperience ?? null,
    experienceIntoLevel: experience - current.minimumExperience,
    experienceForNextLevel: next ? next.minimumExperience - current.minimumExperience : null,
  });
}

export function applyBondEvent(input: ApplyBondEventInput): BondProgress {
  if (!Number.isInteger(input.experienceDelta) || input.experienceDelta <= 0) {
    throw new DomainInvariantError(
      'bond.invalid_event_delta',
      'Bond event experience must be a positive integer',
    );
  }
  const nextExperience = input.currentExperience + input.experienceDelta;
  if (!Number.isSafeInteger(nextExperience)) {
    throw new DomainInvariantError(
      'bond.experience_overflow',
      'Bond experience exceeds safe limits',
    );
  }
  return resolveBondProgress(nextExperience, input.levels);
}
