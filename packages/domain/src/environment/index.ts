import { DomainInvariantError } from '../common/errors.js';

export const environmentAffinityKeys = ['warmth', 'moisture', 'exploration'] as const;

export type EnvironmentAffinityKey = (typeof environmentAffinityKeys)[number];
export type EnvironmentAffinityValues = Readonly<Record<EnvironmentAffinityKey, number>>;

export interface EnvironmentExposureApplication {
  readonly repetitionIndex: number;
  readonly multiplier: number;
  readonly deltas: EnvironmentAffinityValues;
  readonly next: EnvironmentAffinityValues;
}

export interface EnvironmentAffinityLabelDefinition {
  readonly affinity: EnvironmentAffinityKey;
  readonly key: string;
  readonly displayName: string;
}

export interface DerivedEnvironmentAffinity {
  readonly affinity: EnvironmentAffinityKey;
  readonly key: string;
  readonly displayName: string;
  readonly strength: number;
}

export interface EnvironmentAffinitySummary {
  readonly developmentState: 'forming' | 'emerging' | 'stable';
  readonly primary: DerivedEnvironmentAffinity | null;
  readonly secondary: DerivedEnvironmentAffinity | null;
}

function validateAffinityValues(values: EnvironmentAffinityValues, scale: number): void {
  if (!Number.isSafeInteger(scale) || scale <= 0) {
    throw new DomainInvariantError('environment.invalid_scale', 'Affinity scale must be positive');
  }
  for (const key of environmentAffinityKeys) {
    const value = values[key];
    if (!Number.isSafeInteger(value) || value < 0 || value > scale) {
      throw new DomainInvariantError(
        'environment.invalid_affinity',
        `Environment affinity ${key} must be an integer between 0 and ${scale}`,
      );
    }
  }
}

function validateMultipliers(multipliers: readonly number[], scale: number): void {
  if (multipliers.length === 0 || multipliers[0] !== scale) {
    throw new DomainInvariantError(
      'environment.invalid_multipliers',
      'Repetition multipliers must start at the full affinity scale',
    );
  }
  multipliers.forEach((multiplier, index) => {
    if (!Number.isSafeInteger(multiplier) || multiplier <= 0 || multiplier > scale) {
      throw new DomainInvariantError(
        'environment.invalid_multipliers',
        'Repetition multipliers must be positive integers within the affinity scale',
      );
    }
    const previous = multipliers[index - 1];
    if (previous !== undefined && multiplier > previous) {
      throw new DomainInvariantError(
        'environment.invalid_multipliers',
        'Repetition multipliers must be non-increasing',
      );
    }
  });
}

export function applyEnvironmentExposure(input: {
  readonly current: EnvironmentAffinityValues;
  readonly baseDeltas: EnvironmentAffinityValues;
  readonly priorConsecutiveIdenticalExposures: number;
  readonly affinityScale: number;
  readonly repetitionMultipliers: readonly number[];
}): EnvironmentExposureApplication {
  validateAffinityValues(input.current, input.affinityScale);
  validateAffinityValues(input.baseDeltas, input.affinityScale);
  validateMultipliers(input.repetitionMultipliers, input.affinityScale);
  if (
    !Number.isSafeInteger(input.priorConsecutiveIdenticalExposures) ||
    input.priorConsecutiveIdenticalExposures < 0
  ) {
    throw new DomainInvariantError(
      'environment.invalid_repetition',
      'Prior identical exposure count must be a non-negative integer',
    );
  }

  const repetitionIndex = Math.min(
    input.priorConsecutiveIdenticalExposures,
    input.repetitionMultipliers.length - 1,
  );
  const multiplier = input.repetitionMultipliers[repetitionIndex];
  if (multiplier === undefined) {
    throw new DomainInvariantError(
      'environment.invalid_multipliers',
      'Unable to resolve the repetition multiplier',
    );
  }

  const deltas = Object.freeze(
    Object.fromEntries(
      environmentAffinityKeys.map((key) => [
        key,
        Math.trunc((input.baseDeltas[key] * multiplier) / input.affinityScale),
      ]),
    ) as Record<EnvironmentAffinityKey, number>,
  );
  const next = Object.freeze(
    Object.fromEntries(
      environmentAffinityKeys.map((key) => [
        key,
        Math.min(input.affinityScale, input.current[key] + deltas[key]),
      ]),
    ) as Record<EnvironmentAffinityKey, number>,
  );

  return Object.freeze({ repetitionIndex, multiplier, deltas, next });
}

export function deriveEnvironmentAffinities(input: {
  readonly values: EnvironmentAffinityValues;
  readonly affinityScale: number;
  readonly stableLabelThreshold: number;
  readonly definitions: readonly EnvironmentAffinityLabelDefinition[];
}): EnvironmentAffinitySummary {
  validateAffinityValues(input.values, input.affinityScale);
  if (
    !Number.isSafeInteger(input.stableLabelThreshold) ||
    input.stableLabelThreshold <= 0 ||
    input.stableLabelThreshold > input.affinityScale
  ) {
    throw new DomainInvariantError(
      'environment.invalid_threshold',
      'Stable label threshold must be inside the affinity scale',
    );
  }
  if (input.definitions.length !== environmentAffinityKeys.length) {
    throw new DomainInvariantError(
      'environment.invalid_definitions',
      'Every environment affinity must have one label definition',
    );
  }

  const candidates = input.definitions
    .filter((definition) => input.values[definition.affinity] >= input.stableLabelThreshold)
    .map((definition) =>
      Object.freeze({
        affinity: definition.affinity,
        key: definition.key,
        displayName: definition.displayName,
        strength: input.values[definition.affinity],
      }),
    )
    .sort((left, right) => {
      const strength = right.strength - left.strength;
      if (strength !== 0) return strength;
      return (
        environmentAffinityKeys.indexOf(left.affinity) -
        environmentAffinityKeys.indexOf(right.affinity)
      );
    });
  const hasSignal = environmentAffinityKeys.some((key) => input.values[key] !== 0);

  return Object.freeze({
    developmentState: candidates.length > 0 ? 'stable' : hasSignal ? 'emerging' : 'forming',
    primary: candidates[0] ?? null,
    secondary: candidates[1] ?? null,
  });
}
