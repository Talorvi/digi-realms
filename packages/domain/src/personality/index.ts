import { DomainInvariantError } from '../common/errors.js';

export const personalityAxisKeys = [
  'courage',
  'discipline',
  'curiosity',
  'sociability',
  'patience',
  'aggression',
  'playfulness',
  'resilience',
] as const;

export type PersonalityAxisKey = (typeof personalityAxisKeys)[number];
export type PersonalityAxes = Readonly<Record<PersonalityAxisKey, number>>;

export interface PersonalityImpulseApplication {
  readonly repetitionIndex: number;
  readonly multiplier: number;
  readonly deltas: PersonalityAxes;
  readonly next: PersonalityAxes;
}
export interface PersonalityLabelDefinition {
  readonly axis: PersonalityAxisKey;
  readonly positiveLabelKey: string;
  readonly positiveDisplayName: string;
  readonly negativeLabelKey: string | null;
  readonly negativeDisplayName: string | null;
}
export interface DerivedPersonalityLabel {
  readonly axis: PersonalityAxisKey;
  readonly key: string;
  readonly displayName: string;
  readonly direction: 'positive' | 'negative';
  readonly strength: number;
}

export interface PersonalityTendencies {
  readonly developmentState: 'forming' | 'emerging' | 'stable';
  readonly primary: DerivedPersonalityLabel | null;
  readonly secondary: DerivedPersonalityLabel | null;
}

function validateAxes(axes: PersonalityAxes, scale: number): void {
  if (!Number.isSafeInteger(scale) || scale <= 0) {
    throw new DomainInvariantError('personality.invalid_scale', 'Axis scale must be positive');
  }
  for (const key of personalityAxisKeys) {
    const value = axes[key];
    if (!Number.isSafeInteger(value) || value < -scale || value > scale) {
      throw new DomainInvariantError(
        'personality.invalid_axis',
        `Personality axis ${key} must be an integer between -${scale} and ${scale}`,
      );
    }
  }
}

function validateMultipliers(multipliers: readonly number[], scale: number): void {
  if (multipliers.length === 0 || multipliers[0] !== scale) {
    throw new DomainInvariantError(
      'personality.invalid_multipliers',
      'Repetition multipliers must start at the full axis scale',
    );
  }
  multipliers.forEach((multiplier, index) => {
    if (!Number.isSafeInteger(multiplier) || multiplier <= 0 || multiplier > scale) {
      throw new DomainInvariantError(
        'personality.invalid_multipliers',
        'Repetition multipliers must be positive integers within the axis scale',
      );
    }
    const previous = multipliers[index - 1];
    if (previous !== undefined && multiplier > previous) {
      throw new DomainInvariantError(
        'personality.invalid_multipliers',
        'Repetition multipliers must be non-increasing',
      );
    }
  });
}

export function applyPersonalityImpulse(input: {
  readonly current: PersonalityAxes;
  readonly baseDeltas: PersonalityAxes;
  readonly priorConsecutiveIdenticalActions: number;
  readonly axisScale: number;
  readonly repetitionMultipliers: readonly number[];
}): PersonalityImpulseApplication {
  validateAxes(input.current, input.axisScale);
  validateAxes(input.baseDeltas, input.axisScale);
  validateMultipliers(input.repetitionMultipliers, input.axisScale);
  if (
    !Number.isSafeInteger(input.priorConsecutiveIdenticalActions) ||
    input.priorConsecutiveIdenticalActions < 0
  ) {
    throw new DomainInvariantError(
      'personality.invalid_repetition',
      'Prior identical action count must be a non-negative integer',
    );
  }

  const repetitionIndex = Math.min(
    input.priorConsecutiveIdenticalActions,
    input.repetitionMultipliers.length - 1,
  );
  const multiplier = input.repetitionMultipliers[repetitionIndex];
  if (multiplier === undefined) {
    throw new DomainInvariantError(
      'personality.invalid_multipliers',
      'Unable to resolve the repetition multiplier',
    );
  }

  const deltas = Object.freeze(
    Object.fromEntries(
      personalityAxisKeys.map((key) => [
        key,
        Math.trunc((input.baseDeltas[key] * multiplier) / input.axisScale),
      ]),
    ) as Record<PersonalityAxisKey, number>,
  );
  const next = Object.freeze(
    Object.fromEntries(
      personalityAxisKeys.map((key) => [
        key,
        Math.max(-input.axisScale, Math.min(input.axisScale, input.current[key] + deltas[key])),
      ]),
    ) as Record<PersonalityAxisKey, number>,
  );

  return Object.freeze({ repetitionIndex, multiplier, deltas, next });
}

export function derivePersonalityTendencies(input: {
  readonly axes: PersonalityAxes;
  readonly axisScale: number;
  readonly stableLabelThreshold: number;
  readonly definitions: readonly PersonalityLabelDefinition[];
}): PersonalityTendencies {
  validateAxes(input.axes, input.axisScale);
  if (
    !Number.isSafeInteger(input.stableLabelThreshold) ||
    input.stableLabelThreshold <= 0 ||
    input.stableLabelThreshold > input.axisScale
  ) {
    throw new DomainInvariantError(
      'personality.invalid_threshold',
      'Stable label threshold must be inside the axis scale',
    );
  }
  if (input.definitions.length !== personalityAxisKeys.length) {
    throw new DomainInvariantError(
      'personality.invalid_definitions',
      'Every personality axis must have one label definition',
    );
  }

  const candidates: DerivedPersonalityLabel[] = [];
  for (const definition of input.definitions) {
    const value = input.axes[definition.axis];
    if (value >= input.stableLabelThreshold) {
      candidates.push(
        Object.freeze({
          axis: definition.axis,
          key: definition.positiveLabelKey,
          displayName: definition.positiveDisplayName,
          direction: 'positive',
          strength: value,
        }),
      );
    } else if (
      value <= -input.stableLabelThreshold &&
      definition.negativeLabelKey &&
      definition.negativeDisplayName
    ) {
      candidates.push(
        Object.freeze({
          axis: definition.axis,
          key: definition.negativeLabelKey,
          displayName: definition.negativeDisplayName,
          direction: 'negative',
          strength: Math.abs(value),
        }),
      );
    }
  }
  candidates.sort((left, right) => {
    const strength = right.strength - left.strength;
    if (strength !== 0) return strength;
    return personalityAxisKeys.indexOf(left.axis) - personalityAxisKeys.indexOf(right.axis);
  });

  const hasSignal = personalityAxisKeys.some((key) => input.axes[key] !== 0);
  return Object.freeze({
    developmentState: candidates.length > 0 ? 'stable' : hasSignal ? 'emerging' : 'forming',
    primary: candidates[0] ?? null,
    secondary: candidates[1] ?? null,
  });
}
