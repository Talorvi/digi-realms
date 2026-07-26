import { DomainInvariantError } from '../common/index.js';

export type TrainingResultGrade = 'basic' | 'good' | 'excellent';
export type TrainingMotionPattern = 'drift' | 'crossing' | 'pulse' | 'orbit';

export interface TrainingMotionKeyframe {
  readonly atMilliseconds: number;
  readonly valueMilli: number;
}

export interface TrainingMotionPlan {
  readonly version: 1;
  readonly pattern: TrainingMotionPattern;
  readonly cycleDurationMilliseconds: number;
  readonly markerPosition: readonly TrainingMotionKeyframe[];
  readonly goodCenter: readonly TrainingMotionKeyframe[];
  readonly excellentOffset: readonly TrainingMotionKeyframe[];
  readonly goodRadius: readonly TrainingMotionKeyframe[];
  readonly excellentRadius: readonly TrainingMotionKeyframe[];
}

export interface CreateTrainingMotionPlanInput {
  readonly pattern: TrainingMotionPattern;
  readonly cycleDurationMilliseconds: number;
  readonly goodRadiusMilli: number;
  readonly excellentRadiusMilli: number;
  readonly seed: number;
}

export interface TrainingMotionFrame {
  readonly markerPositionMilli: number;
  readonly goodCenterPositionMilli: number;
  readonly excellentCenterPositionMilli: number;
  readonly goodRadiusMilli: number;
  readonly excellentRadiusMilli: number;
}

export interface TrainingStopTimingInput {
  readonly stopElapsedMilliseconds: number;
  readonly receivedElapsedMilliseconds: number;
  readonly sessionDurationMilliseconds: number;
  readonly minimumInteractionMilliseconds: number;
  readonly futureToleranceMilliseconds: number;
  readonly maximumTransportDelayMilliseconds: number;
}

export interface TrainingStopTimingValidation {
  readonly timingSkewMilliseconds: number;
}

export interface TrainingMinigameRules {
  readonly excellentRadiusMilli: number;
  readonly goodRadiusMilli: number;
}

export interface TrainingMinigameResult {
  readonly stopElapsedMilliseconds: number | null;
  readonly stopPositionMilli: number;
  readonly targetPositionMilli: number;
  readonly goodCenterPositionMilli: number;
  readonly excellentCenterPositionMilli: number;
  readonly goodRadiusMilli: number;
  readonly excellentRadiusMilli: number;
  readonly distanceMilli: number;
  readonly scoreMilli: number;
  readonly grade: TrainingResultGrade;
}

export interface TrainingCareDeltas {
  readonly satiety: number;
  readonly energy: number;
  readonly hygiene: number;
  readonly mood: number;
}

export interface TrainingDrillPoolRule {
  readonly speciesKeys: readonly string[];
  readonly programKey: string;
  readonly drillKeys: readonly string[];
  readonly requiredEnvironmentExposureKeys: readonly string[];
  readonly requiredConditionHistoryKeys: readonly string[];
}

export interface TrainingDrillSelectionInput {
  readonly speciesKey: string;
  readonly programKey: string;
  readonly defaultDrillKey: string;
  readonly environmentExposureKeys: ReadonlySet<string>;
  readonly conditionHistoryKeys: ReadonlySet<string>;
  readonly pools: readonly TrainingDrillPoolRule[];
}

export function selectTrainingDrill(input: TrainingDrillSelectionInput): string {
  if (!input.speciesKey || !input.programKey || !input.defaultDrillKey) {
    throw new DomainInvariantError(
      'training.drill_selection_invalid',
      'Training drill selection requires species, program, and fallback drill keys',
    );
  }

  const matchingPool = input.pools.find(
    (pool) =>
      pool.programKey === input.programKey &&
      pool.speciesKeys.includes(input.speciesKey) &&
      pool.requiredEnvironmentExposureKeys.every((key) => input.environmentExposureKeys.has(key)) &&
      pool.requiredConditionHistoryKeys.every((key) => input.conditionHistoryKeys.has(key)),
  );

  return matchingPool?.drillKeys[0] ?? input.defaultDrillKey;
}

const trainingMotionPatterns: readonly TrainingMotionPattern[] = [
  'drift',
  'crossing',
  'pulse',
  'orbit',
];

function assertIntegerInRange(
  value: number,
  minimum: number,
  maximum: number,
  code: string,
  message: string,
): void {
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new DomainInvariantError(code, message);
  }
}

function freezeTrack(
  cycleDurationMilliseconds: number,
  values: readonly number[],
): readonly TrainingMotionKeyframe[] {
  const quarter = Math.round(cycleDurationMilliseconds / 4);
  const half = Math.round(cycleDurationMilliseconds / 2);
  const threeQuarters = Math.round((cycleDurationMilliseconds * 3) / 4);
  const times = [0, quarter, half, threeQuarters, cycleDurationMilliseconds] as const;
  return Object.freeze(
    values.map((valueMilli, index) =>
      Object.freeze({ atMilliseconds: times[index] ?? cycleDurationMilliseconds, valueMilli }),
    ),
  );
}

function createSeededRandom(seed: number): {
  readonly integer: (minimum: number, maximum: number) => number;
} {
  assertIntegerInRange(
    seed,
    1,
    0x7fffffff,
    'training.motion_seed_invalid',
    'Training motion seed must be a positive 31-bit integer',
  );
  let state = seed >>> 0;
  return Object.freeze({
    integer(minimum: number, maximum: number): number {
      assertIntegerInRange(
        minimum,
        -2000,
        2000,
        'training.motion_random_range_invalid',
        'Training motion random range is invalid',
      );
      assertIntegerInRange(
        maximum,
        minimum,
        2000,
        'training.motion_random_range_invalid',
        'Training motion random range is invalid',
      );
      state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
      return minimum + (state % (maximum - minimum + 1));
    },
  });
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function randomizedRadiusTrack(
  random: ReturnType<typeof createSeededRandom>,
  baseRadius: number,
  minimumMultiplier: number,
  maximumMultiplier: number,
): readonly number[] {
  const radius = (): number =>
    clamp(
      Math.round((baseRadius * random.integer(minimumMultiplier, maximumMultiplier)) / 1000),
      1,
      500,
    );
  const start = radius();
  return [start, radius(), radius(), radius(), start];
}

export function createTrainingMotionPlan(input: CreateTrainingMotionPlanInput): TrainingMotionPlan {
  if (!trainingMotionPatterns.includes(input.pattern)) {
    throw new DomainInvariantError(
      'training.motion_pattern_invalid',
      'Training motion pattern is not supported',
    );
  }
  assertIntegerInRange(
    input.cycleDurationMilliseconds,
    800,
    10_000,
    'training.motion_cycle_invalid',
    'Training motion cycle must be from 800 to 10000 milliseconds',
  );
  assertIntegerInRange(
    input.excellentRadiusMilli,
    1,
    499,
    'training.rules_invalid',
    'Training excellent radius is invalid',
  );
  assertIntegerInRange(
    input.goodRadiusMilli,
    input.excellentRadiusMilli + 1,
    500,
    'training.rules_invalid',
    'Training good radius is invalid',
  );

  const random = createSeededRandom(input.seed);
  const reverse = random.integer(0, 1) === 1;
  const mirror = (values: readonly number[]): readonly number[] =>
    reverse ? values.map((value) => 1000 - value) : values;

  let markerValues: readonly number[];
  let goodCenterValues: readonly number[];
  let goodRadiusMultipliers: readonly [number, number];
  let excellentRadiusMultipliers: readonly [number, number];

  switch (input.pattern) {
    case 'drift': {
      markerValues = mirror([0, 500, 1000, 500, 0]);
      const start = random.integer(260, 740);
      goodCenterValues = [
        start,
        random.integer(180, 820),
        random.integer(260, 740),
        random.integer(180, 820),
        start,
      ];
      goodRadiusMultipliers = [900, 1100];
      excellentRadiusMultipliers = [850, 1100];
      break;
    }
    case 'crossing': {
      markerValues = mirror([0, 1000, 0, 1000, 0]);
      const low = random.integer(180, 320);
      const high = random.integer(680, 820);
      goodCenterValues = mirror([low, 500, high, 500, low]);
      goodRadiusMultipliers = [820, 1080];
      excellentRadiusMultipliers = [780, 1120];
      break;
    }
    case 'pulse': {
      markerValues = mirror([0, random.integer(720, 900), random.integer(120, 360), 1000, 0]);
      const start = random.integer(360, 640);
      goodCenterValues = [
        start,
        random.integer(160, 840),
        random.integer(360, 640),
        random.integer(160, 840),
        start,
      ];
      goodRadiusMultipliers = [700, 1150];
      excellentRadiusMultipliers = [650, 1180];
      break;
    }
    case 'orbit': {
      const start = random.integer(120, 300);
      markerValues = mirror([start, 900, 520, 80, start]);
      goodCenterValues = mirror([250, 500, 750, 500, 250]);
      goodRadiusMultipliers = [780, 1100];
      excellentRadiusMultipliers = [720, 1150];
      break;
    }
  }

  const goodRadiusValues = randomizedRadiusTrack(
    random,
    input.goodRadiusMilli,
    goodRadiusMultipliers[0],
    goodRadiusMultipliers[1],
  );
  const excellentRadiusValues = randomizedRadiusTrack(
    random,
    input.excellentRadiusMilli,
    excellentRadiusMultipliers[0],
    excellentRadiusMultipliers[1],
  );
  const maximumOffset = Math.max(
    0,
    Math.min(...goodRadiusValues) - Math.max(...excellentRadiusValues) - 12,
  );
  const startOffset = random.integer(-maximumOffset, maximumOffset);
  const excellentOffsetValues = [
    startOffset,
    random.integer(-maximumOffset, maximumOffset),
    random.integer(-maximumOffset, maximumOffset),
    random.integer(-maximumOffset, maximumOffset),
    startOffset,
  ];

  const plan: TrainingMotionPlan = Object.freeze({
    version: 1,
    pattern: input.pattern,
    cycleDurationMilliseconds: input.cycleDurationMilliseconds,
    markerPosition: freezeTrack(input.cycleDurationMilliseconds, markerValues),
    goodCenter: freezeTrack(input.cycleDurationMilliseconds, goodCenterValues),
    excellentOffset: freezeTrack(input.cycleDurationMilliseconds, excellentOffsetValues),
    goodRadius: freezeTrack(input.cycleDurationMilliseconds, goodRadiusValues),
    excellentRadius: freezeTrack(input.cycleDurationMilliseconds, excellentRadiusValues),
  });
  validateTrainingMotionPlan(plan);
  return plan;
}

function validateTrack(
  track: readonly TrainingMotionKeyframe[],
  cycleDurationMilliseconds: number,
  minimumValue: number,
  maximumValue: number,
  trackName: string,
): void {
  if (track.length < 2) {
    throw new DomainInvariantError(
      'training.motion_plan_invalid',
      `${trackName} must contain at least two keyframes`,
    );
  }
  track.forEach((keyframe, index) => {
    assertIntegerInRange(
      keyframe.atMilliseconds,
      0,
      cycleDurationMilliseconds,
      'training.motion_plan_invalid',
      `${trackName} contains an invalid keyframe time`,
    );
    assertIntegerInRange(
      keyframe.valueMilli,
      minimumValue,
      maximumValue,
      'training.motion_plan_invalid',
      `${trackName} contains an invalid keyframe value`,
    );
    if (index > 0 && keyframe.atMilliseconds <= (track[index - 1]?.atMilliseconds ?? -1)) {
      throw new DomainInvariantError(
        'training.motion_plan_invalid',
        `${trackName} keyframes must be strictly ordered`,
      );
    }
  });
  if (
    track[0]?.atMilliseconds !== 0 ||
    track.at(-1)?.atMilliseconds !== cycleDurationMilliseconds ||
    track[0]?.valueMilli !== track.at(-1)?.valueMilli
  ) {
    throw new DomainInvariantError(
      'training.motion_plan_invalid',
      `${trackName} must form a seamless cycle`,
    );
  }
}

export function validateTrainingMotionPlan(plan: TrainingMotionPlan): void {
  if (plan.version !== 1 || !trainingMotionPatterns.includes(plan.pattern)) {
    throw new DomainInvariantError(
      'training.motion_plan_invalid',
      'Training motion plan version or pattern is invalid',
    );
  }
  assertIntegerInRange(
    plan.cycleDurationMilliseconds,
    800,
    10_000,
    'training.motion_plan_invalid',
    'Training motion cycle is invalid',
  );
  validateTrack(plan.markerPosition, plan.cycleDurationMilliseconds, 0, 1000, 'markerPosition');
  validateTrack(plan.goodCenter, plan.cycleDurationMilliseconds, 0, 1000, 'goodCenter');
  validateTrack(plan.excellentOffset, plan.cycleDurationMilliseconds, -500, 500, 'excellentOffset');
  validateTrack(plan.goodRadius, plan.cycleDurationMilliseconds, 1, 500, 'goodRadius');
  validateTrack(plan.excellentRadius, plan.cycleDurationMilliseconds, 1, 499, 'excellentRadius');
}

function interpolateTrack(
  track: readonly TrainingMotionKeyframe[],
  elapsedMilliseconds: number,
): number {
  const nextIndex = track.findIndex((keyframe) => keyframe.atMilliseconds >= elapsedMilliseconds);
  if (nextIndex <= 0) return track[0]?.valueMilli ?? 0;
  const previous = track[nextIndex - 1];
  const next = track[nextIndex];
  if (!previous || !next) return track.at(-1)?.valueMilli ?? 0;
  const segmentDuration = next.atMilliseconds - previous.atMilliseconds;
  const segmentElapsed = elapsedMilliseconds - previous.atMilliseconds;
  return Math.round(
    previous.valueMilli +
      ((next.valueMilli - previous.valueMilli) * segmentElapsed) / segmentDuration,
  );
}

export function evaluateTrainingMotionPlan(
  plan: TrainingMotionPlan,
  elapsedMilliseconds: number,
): TrainingMotionFrame {
  validateTrainingMotionPlan(plan);
  if (!Number.isInteger(elapsedMilliseconds) || elapsedMilliseconds < 0) {
    throw new DomainInvariantError(
      'training.elapsed_invalid',
      'Training elapsed time must be a non-negative integer',
    );
  }
  const phaseMilliseconds = elapsedMilliseconds % plan.cycleDurationMilliseconds;
  const goodRadiusMilli = interpolateTrack(plan.goodRadius, phaseMilliseconds);
  const excellentRadiusMilli = Math.min(
    interpolateTrack(plan.excellentRadius, phaseMilliseconds),
    Math.max(1, goodRadiusMilli - 1),
  );
  const goodCenterPositionMilli = clamp(
    interpolateTrack(plan.goodCenter, phaseMilliseconds),
    goodRadiusMilli,
    1000 - goodRadiusMilli,
  );
  const excellentMinimum = Math.max(
    excellentRadiusMilli,
    goodCenterPositionMilli - goodRadiusMilli + excellentRadiusMilli,
  );
  const excellentMaximum = Math.min(
    1000 - excellentRadiusMilli,
    goodCenterPositionMilli + goodRadiusMilli - excellentRadiusMilli,
  );
  const excellentCenterPositionMilli = clamp(
    goodCenterPositionMilli + interpolateTrack(plan.excellentOffset, phaseMilliseconds),
    excellentMinimum,
    excellentMaximum,
  );
  return Object.freeze({
    markerPositionMilli: clamp(interpolateTrack(plan.markerPosition, phaseMilliseconds), 0, 1000),
    goodCenterPositionMilli,
    excellentCenterPositionMilli,
    goodRadiusMilli,
    excellentRadiusMilli,
  });
}

export function resolveTrainingMinigameAtElapsed(
  stopElapsedMilliseconds: number,
  plan: TrainingMotionPlan,
): TrainingMinigameResult {
  const frame = evaluateTrainingMotionPlan(plan, stopElapsedMilliseconds);
  const excellentDistanceMilli = Math.abs(
    frame.markerPositionMilli - frame.excellentCenterPositionMilli,
  );
  const goodDistanceMilli = Math.abs(frame.markerPositionMilli - frame.goodCenterPositionMilli);
  const grade: TrainingResultGrade =
    excellentDistanceMilli <= frame.excellentRadiusMilli
      ? 'excellent'
      : goodDistanceMilli <= frame.goodRadiusMilli
        ? 'good'
        : 'basic';
  return Object.freeze({
    stopElapsedMilliseconds,
    stopPositionMilli: frame.markerPositionMilli,
    targetPositionMilli: frame.excellentCenterPositionMilli,
    goodCenterPositionMilli: frame.goodCenterPositionMilli,
    excellentCenterPositionMilli: frame.excellentCenterPositionMilli,
    goodRadiusMilli: frame.goodRadiusMilli,
    excellentRadiusMilli: frame.excellentRadiusMilli,
    distanceMilli: excellentDistanceMilli,
    scoreMilli: Math.max(0, 1000 - excellentDistanceMilli),
    grade,
  });
}

export function validateTrainingStopTiming(
  input: TrainingStopTimingInput,
): TrainingStopTimingValidation {
  for (const [key, value] of Object.entries(input)) {
    if (!Number.isInteger(value) || value < 0) {
      throw new DomainInvariantError(
        'training.stop_time_configuration_invalid',
        `${key} must be a non-negative integer`,
      );
    }
  }
  if (
    input.stopElapsedMilliseconds < input.minimumInteractionMilliseconds ||
    input.stopElapsedMilliseconds > input.sessionDurationMilliseconds
  ) {
    throw new DomainInvariantError(
      'training.stop_time_invalid',
      'The training stop time is outside the active session window',
    );
  }
  const timingSkewMilliseconds = Math.abs(
    input.receivedElapsedMilliseconds - input.stopElapsedMilliseconds,
  );
  if (
    input.stopElapsedMilliseconds >
      input.receivedElapsedMilliseconds + input.futureToleranceMilliseconds ||
    input.receivedElapsedMilliseconds - input.stopElapsedMilliseconds >
      input.maximumTransportDelayMilliseconds
  ) {
    throw new DomainInvariantError(
      'training.stop_time_untrusted',
      'The submitted training stop time does not match the server session clock',
    );
  }
  return Object.freeze({ timingSkewMilliseconds });
}

export function resolveTrainingMinigame(
  stopPositionMilli: number,
  targetPositionMilli: number,
  rules: TrainingMinigameRules,
): TrainingMinigameResult {
  for (const [key, value] of [
    ['stopPositionMilli', stopPositionMilli],
    ['targetPositionMilli', targetPositionMilli],
  ] as const) {
    if (!Number.isInteger(value) || value < 0 || value > 1000) {
      throw new DomainInvariantError('training.position_invalid', `${key} must be from 0 to 1000`);
    }
  }
  if (
    !Number.isInteger(rules.excellentRadiusMilli) ||
    !Number.isInteger(rules.goodRadiusMilli) ||
    rules.excellentRadiusMilli <= 0 ||
    rules.excellentRadiusMilli >= rules.goodRadiusMilli ||
    rules.goodRadiusMilli > 500
  ) {
    throw new DomainInvariantError('training.rules_invalid', 'Training result radii are invalid');
  }
  const distanceMilli = Math.abs(stopPositionMilli - targetPositionMilli);
  const grade: TrainingResultGrade =
    distanceMilli <= rules.excellentRadiusMilli
      ? 'excellent'
      : distanceMilli <= rules.goodRadiusMilli
        ? 'good'
        : 'basic';
  return Object.freeze({
    stopElapsedMilliseconds: null,
    stopPositionMilli,
    targetPositionMilli,
    goodCenterPositionMilli: targetPositionMilli,
    excellentCenterPositionMilli: targetPositionMilli,
    goodRadiusMilli: rules.goodRadiusMilli,
    excellentRadiusMilli: rules.excellentRadiusMilli,
    distanceMilli,
    scoreMilli: Math.max(0, 1000 - distanceMilli),
    grade,
  });
}

function scalePositive(value: number, multiplierMilli: number): number {
  return value > 0 ? Math.round((value * multiplierMilli) / 1000) : value;
}

export function applyTrainingQuality(
  deltas: TrainingCareDeltas,
  positiveEffectMultiplierMilli: number,
): TrainingCareDeltas {
  if (!Number.isInteger(positiveEffectMultiplierMilli) || positiveEffectMultiplierMilli < 0) {
    throw new DomainInvariantError(
      'training.multiplier_invalid',
      'Training quality multiplier must be a non-negative integer',
    );
  }
  return Object.freeze({
    satiety: scalePositive(deltas.satiety, positiveEffectMultiplierMilli),
    energy: scalePositive(deltas.energy, positiveEffectMultiplierMilli),
    hygiene: scalePositive(deltas.hygiene, positiveEffectMultiplierMilli),
    mood: scalePositive(deltas.mood, positiveEffectMultiplierMilli),
  });
}

export function trainingConditionTriggered(rollPermille: number, chancePermille: number): boolean {
  if (
    !Number.isInteger(rollPermille) ||
    !Number.isInteger(chancePermille) ||
    rollPermille < 0 ||
    rollPermille > 999 ||
    chancePermille < 0 ||
    chancePermille > 1000
  ) {
    throw new DomainInvariantError(
      'training.risk_invalid',
      'Training risk roll and chance must be valid permille integers',
    );
  }
  return rollPermille < chancePermille;
}
