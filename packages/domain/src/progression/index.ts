import { DomainInvariantError } from '../common/errors.js';

export interface PartnerLevelRule {
  readonly level: number;
  readonly displayName: string;
  readonly minimumExperience: number;
}

export interface PartnerProgression {
  readonly experience: number;
  readonly level: number;
  readonly levelDisplayName: string;
  readonly currentLevelMinimumExperience: number;
  readonly nextLevel: number | null;
  readonly nextLevelDisplayName: string | null;
  readonly nextLevelMinimumExperience: number | null;
  readonly experienceIntoLevel: number;
  readonly experienceForNextLevel: number | null;
}

export interface ApplyPartnerExperienceInput {
  readonly currentExperience: number;
  readonly experienceDelta: number;
  readonly levels: readonly PartnerLevelRule[];
}

export interface TechniqueUnlockRule {
  readonly key: string;
  readonly speciesKey: string;
  readonly requiredLevel: number;
  readonly techniqueKey: string;
}

function assertLevels(levels: readonly PartnerLevelRule[]): void {
  if (levels.length === 0 || levels[0]?.level !== 1 || levels[0].minimumExperience !== 0) {
    throw new DomainInvariantError(
      'progression.invalid_levels',
      'Partner levels must start at level 1 with zero experience',
    );
  }
  for (let index = 1; index < levels.length; index += 1) {
    const previous = levels[index - 1];
    const current = levels[index];
    if (
      !previous ||
      !current ||
      current.level !== previous.level + 1 ||
      current.minimumExperience <= previous.minimumExperience
    ) {
      throw new DomainInvariantError(
        'progression.invalid_levels',
        'Partner levels and experience thresholds must increase strictly and consecutively',
      );
    }
  }
}

export function resolvePartnerProgression(
  experience: number,
  levels: readonly PartnerLevelRule[],
): PartnerProgression {
  assertLevels(levels);
  if (!Number.isInteger(experience) || experience < 0) {
    throw new DomainInvariantError(
      'progression.invalid_experience',
      'Partner experience must be a non-negative integer',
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
      'progression.invalid_levels',
      'Unable to resolve the current partner level',
    );
  }
  const next = levels[currentIndex + 1] ?? null;
  return Object.freeze({
    experience,
    level: current.level,
    levelDisplayName: current.displayName,
    currentLevelMinimumExperience: current.minimumExperience,
    nextLevel: next?.level ?? null,
    nextLevelDisplayName: next?.displayName ?? null,
    nextLevelMinimumExperience: next?.minimumExperience ?? null,
    experienceIntoLevel: experience - current.minimumExperience,
    experienceForNextLevel: next ? next.minimumExperience - current.minimumExperience : null,
  });
}

export function applyPartnerExperience(input: ApplyPartnerExperienceInput): PartnerProgression {
  if (!Number.isInteger(input.experienceDelta) || input.experienceDelta <= 0) {
    throw new DomainInvariantError(
      'progression.invalid_reward_delta',
      'Partner experience rewards must be positive integers',
    );
  }
  const nextExperience = input.currentExperience + input.experienceDelta;
  if (!Number.isSafeInteger(nextExperience) || nextExperience > 0xffff_ffff) {
    throw new DomainInvariantError(
      'progression.experience_overflow',
      'Partner experience exceeds the supported limit',
    );
  }
  return resolvePartnerProgression(nextExperience, input.levels);
}

export function resolveNewTechniqueUnlocks<T extends TechniqueUnlockRule>(
  speciesKey: string,
  previousLevel: number,
  currentLevel: number,
  rules: readonly T[],
): readonly T[] {
  if (!Number.isInteger(previousLevel) || previousLevel < 1) {
    throw new DomainInvariantError(
      'progression.invalid_previous_level',
      'Previous partner level must be a positive integer',
    );
  }
  if (!Number.isInteger(currentLevel) || currentLevel < previousLevel) {
    throw new DomainInvariantError(
      'progression.invalid_current_level',
      'Current partner level cannot be lower than the previous level',
    );
  }
  return Object.freeze(
    rules
      .filter(
        (rule) =>
          rule.speciesKey === speciesKey &&
          rule.requiredLevel > previousLevel &&
          rule.requiredLevel <= currentLevel,
      )
      .sort(
        (left, right) =>
          left.requiredLevel - right.requiredLevel || left.key.localeCompare(right.key),
      ),
  );
}

export function resolveAvailableTechniqueUnlocks<T extends TechniqueUnlockRule>(
  speciesKey: string,
  currentLevel: number,
  rules: readonly T[],
): readonly T[] {
  if (!Number.isInteger(currentLevel) || currentLevel < 1) {
    throw new DomainInvariantError(
      'progression.invalid_current_level',
      'Current partner level must be a positive integer',
    );
  }
  return Object.freeze(
    rules
      .filter((rule) => rule.speciesKey === speciesKey && rule.requiredLevel <= currentLevel)
      .sort(
        (left, right) =>
          left.requiredLevel - right.requiredLevel || left.key.localeCompare(right.key),
      ),
  );
}
