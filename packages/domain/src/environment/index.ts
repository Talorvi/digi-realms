import { DomainInvariantError } from '../common/errors.js';

export const environmentAffinityKeys = ['warmth', 'moisture', 'exploration'] as const;
export const terrariumConditionKeys = ['temperature', 'humidity', 'light', 'water'] as const;
export const terrariumSlotKeys = ['temperature', 'humidity', 'lighting', 'water'] as const;

export type EnvironmentAffinityKey = (typeof environmentAffinityKeys)[number];
export type EnvironmentAffinityValues = Readonly<Record<EnvironmentAffinityKey, number>>;
export type TerrariumConditionKey = (typeof terrariumConditionKeys)[number];
export type TerrariumConditionValues = Readonly<Record<TerrariumConditionKey, number>>;
export type TerrariumSlotKey = (typeof terrariumSlotKeys)[number];
export type TerrariumComfortState = 'thriving' | 'comfortable' | 'unsettled' | 'distressed';

export interface TerrariumPreferredRange {
  readonly minimum: number;
  readonly maximum: number;
}

export type TerrariumPreferredRanges = Readonly<
  Record<TerrariumConditionKey, TerrariumPreferredRange>
>;

export interface TerrariumDecorationEffect {
  readonly key: string;
  readonly slot: TerrariumSlotKey;
  readonly effects: TerrariumConditionValues;
}

export interface TerrariumComfortSummary {
  readonly state: TerrariumComfortState;
  readonly comfortMilli: number;
  readonly biologicalAgeRateMilli: number;
  readonly conditionDistances: TerrariumConditionValues;
}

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

function validateTerrariumConditions(values: TerrariumConditionValues, scale: number): void {
  if (!Number.isSafeInteger(scale) || scale <= 0) {
    throw new DomainInvariantError('terrarium.invalid_scale', 'Terrarium scale must be positive');
  }
  for (const key of terrariumConditionKeys) {
    const value = values[key];
    if (!Number.isSafeInteger(value) || value < 0 || value > scale) {
      throw new DomainInvariantError(
        'terrarium.invalid_condition',
        `Terrarium condition ${key} must be an integer between 0 and ${scale}`,
      );
    }
  }
}

function validateTerrariumEffects(values: TerrariumConditionValues, scale: number): void {
  for (const key of terrariumConditionKeys) {
    const value = values[key];
    if (!Number.isSafeInteger(value) || value < -scale || value > scale) {
      throw new DomainInvariantError(
        'terrarium.invalid_effect',
        `Terrarium effect ${key} must be an integer between ${-scale} and ${scale}`,
      );
    }
  }
}

function validateTerrariumRanges(ranges: TerrariumPreferredRanges, scale: number): void {
  for (const key of terrariumConditionKeys) {
    const range = ranges[key];
    if (
      !Number.isSafeInteger(range.minimum) ||
      !Number.isSafeInteger(range.maximum) ||
      range.minimum < 0 ||
      range.maximum > scale ||
      range.minimum > range.maximum
    ) {
      throw new DomainInvariantError(
        'terrarium.invalid_preference',
        `Terrarium preference ${key} must satisfy 0 <= minimum <= maximum <= ${scale}`,
      );
    }
  }
}

export function deriveTerrariumConditions(input: {
  readonly baseConditions: TerrariumConditionValues;
  readonly installedDecorations: readonly TerrariumDecorationEffect[];
  readonly conditionScale: number;
}): TerrariumConditionValues {
  validateTerrariumConditions(input.baseConditions, input.conditionScale);
  const occupiedSlots = new Set<TerrariumSlotKey>();
  for (const decoration of input.installedDecorations) {
    if (!terrariumSlotKeys.includes(decoration.slot)) {
      throw new DomainInvariantError(
        'terrarium.invalid_slot',
        `Terrarium decoration ${decoration.key} uses an unknown slot`,
      );
    }
    if (occupiedSlots.has(decoration.slot)) {
      throw new DomainInvariantError(
        'terrarium.slot_conflict',
        `Terrarium slot ${decoration.slot} may contain only one functional decoration`,
      );
    }
    occupiedSlots.add(decoration.slot);
    validateTerrariumEffects(decoration.effects, input.conditionScale);
  }

  return Object.freeze(
    Object.fromEntries(
      terrariumConditionKeys.map((key) => {
        const delta = input.installedDecorations.reduce(
          (total, decoration) => total + decoration.effects[key],
          0,
        );
        return [
          key,
          Math.min(input.conditionScale, Math.max(0, input.baseConditions[key] + delta)),
        ];
      }),
    ) as Record<TerrariumConditionKey, number>,
  );
}

export function deriveTerrariumComfort(input: {
  readonly conditions: TerrariumConditionValues;
  readonly preferredRanges: TerrariumPreferredRanges;
  readonly conditionScale: number;
  readonly thresholds: {
    readonly thriving: number;
    readonly comfortable: number;
    readonly unsettled: number;
  };
  readonly biologicalAgeRates: Readonly<Record<TerrariumComfortState, number>>;
}): TerrariumComfortSummary {
  validateTerrariumConditions(input.conditions, input.conditionScale);
  validateTerrariumRanges(input.preferredRanges, input.conditionScale);
  const { thriving, comfortable, unsettled } = input.thresholds;
  if (
    !Number.isSafeInteger(thriving) ||
    !Number.isSafeInteger(comfortable) ||
    !Number.isSafeInteger(unsettled) ||
    thriving > input.conditionScale ||
    thriving <= comfortable ||
    comfortable <= unsettled ||
    unsettled < 0
  ) {
    throw new DomainInvariantError(
      'terrarium.invalid_thresholds',
      'Terrarium comfort thresholds must be strictly descending within the condition scale',
    );
  }

  const conditionDistances = Object.freeze(
    Object.fromEntries(
      terrariumConditionKeys.map((key) => {
        const value = input.conditions[key];
        const range = input.preferredRanges[key];
        const distance =
          value < range.minimum ? range.minimum - value : Math.max(0, value - range.maximum);
        return [key, distance];
      }),
    ) as Record<TerrariumConditionKey, number>,
  );
  const averageDistance = Math.trunc(
    terrariumConditionKeys.reduce((total, key) => total + conditionDistances[key], 0) /
      terrariumConditionKeys.length,
  );
  const comfortMilli = Math.max(
    0,
    input.conditionScale - Math.min(input.conditionScale, averageDistance * 2),
  );
  const state: TerrariumComfortState =
    comfortMilli >= thriving
      ? 'thriving'
      : comfortMilli >= comfortable
        ? 'comfortable'
        : comfortMilli >= unsettled
          ? 'unsettled'
          : 'distressed';
  const biologicalAgeRateMilli = input.biologicalAgeRates[state];
  if (!Number.isSafeInteger(biologicalAgeRateMilli) || biologicalAgeRateMilli <= 0) {
    throw new DomainInvariantError(
      'terrarium.invalid_age_rate',
      `Terrarium biological age rate for ${state} must be a positive integer`,
    );
  }
  return Object.freeze({ state, comfortMilli, biologicalAgeRateMilli, conditionDistances });
}

export function deriveTerrariumMoodDelta(input: {
  readonly comfortBefore: number;
  readonly comfortAfter: number;
  readonly moodDeltaPerComfortPoint: number;
  readonly maximumMoodDelta: number;
}): number {
  for (const [key, value] of Object.entries(input)) {
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new DomainInvariantError(
        'terrarium.invalid_mood_delta_input',
        `${key} must be a non-negative safe integer`,
      );
    }
  }
  const raw = (input.comfortAfter - input.comfortBefore) * input.moodDeltaPerComfortPoint;
  return Math.max(-input.maximumMoodDelta, Math.min(input.maximumMoodDelta, raw));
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
