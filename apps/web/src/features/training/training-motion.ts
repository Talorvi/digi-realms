import type {
  TrainingMotionKeyframe,
  TrainingMotionPattern,
  TrainingMotionPlan,
} from '@digital-realms/contracts';

export interface TrainingMotionFrame {
  readonly markerPositionMilli: number;
  readonly goodCenterPositionMilli: number;
  readonly excellentCenterPositionMilli: number;
  readonly goodRadiusMilli: number;
  readonly excellentRadiusMilli: number;
}

const supportedPatterns: readonly TrainingMotionPattern[] = ['drift', 'crossing', 'pulse', 'orbit'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function integerInRange(value: unknown, minimum: number, maximum: number): value is number {
  return Number.isInteger(value) && Number(value) >= minimum && Number(value) <= maximum;
}

function parseTrack(
  value: unknown,
  cycleDurationMilliseconds: number,
  minimumValue: number,
  maximumValue: number,
  trackName: string,
): readonly TrainingMotionKeyframe[] {
  if (!Array.isArray(value) || value.length < 2) {
    throw new Error(`Training motion ${trackName} must contain at least two keyframes`);
  }
  const track = value.map((entry) => {
    if (
      !isRecord(entry) ||
      !integerInRange(entry.atMilliseconds, 0, cycleDurationMilliseconds) ||
      !integerInRange(entry.valueMilli, minimumValue, maximumValue)
    ) {
      throw new Error(`Training motion ${trackName} contains an invalid keyframe`);
    }
    return Object.freeze({
      atMilliseconds: entry.atMilliseconds,
      valueMilli: entry.valueMilli,
    });
  });
  track.forEach((keyframe, index) => {
    if (index > 0 && keyframe.atMilliseconds <= (track[index - 1]?.atMilliseconds ?? -1)) {
      throw new Error(`Training motion ${trackName} keyframes are not ordered`);
    }
  });
  if (
    track[0]?.atMilliseconds !== 0 ||
    track.at(-1)?.atMilliseconds !== cycleDurationMilliseconds ||
    track[0]?.valueMilli !== track.at(-1)?.valueMilli
  ) {
    throw new Error(`Training motion ${trackName} does not form a seamless cycle`);
  }
  return Object.freeze(track);
}

export function parseTrainingMotionPlanJson(value: string): TrainingMotionPlan {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error('Training motion plan is not valid JSON');
  }
  if (
    !isRecord(parsed) ||
    parsed.version !== 1 ||
    !supportedPatterns.includes(parsed.pattern as TrainingMotionPattern) ||
    !integerInRange(parsed.cycleDurationMilliseconds, 800, 10_000)
  ) {
    throw new Error('Training motion plan header is invalid');
  }
  const cycleDurationMilliseconds = parsed.cycleDurationMilliseconds;
  return Object.freeze({
    version: 1,
    pattern: parsed.pattern as TrainingMotionPattern,
    cycleDurationMilliseconds,
    markerPosition: parseTrack(
      parsed.markerPosition,
      cycleDurationMilliseconds,
      0,
      1000,
      'markerPosition',
    ),
    goodCenter: parseTrack(parsed.goodCenter, cycleDurationMilliseconds, 0, 1000, 'goodCenter'),
    excellentOffset: parseTrack(
      parsed.excellentOffset,
      cycleDurationMilliseconds,
      -500,
      500,
      'excellentOffset',
    ),
    goodRadius: parseTrack(parsed.goodRadius, cycleDurationMilliseconds, 1, 500, 'goodRadius'),
    excellentRadius: parseTrack(
      parsed.excellentRadius,
      cycleDurationMilliseconds,
      1,
      499,
      'excellentRadius',
    ),
  });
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

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export function evaluateTrainingMotionPlan(
  plan: TrainingMotionPlan,
  elapsedMilliseconds: number,
): TrainingMotionFrame {
  if (!Number.isFinite(elapsedMilliseconds) || elapsedMilliseconds < 0) {
    throw new Error('Training elapsed time is invalid');
  }
  const phaseMilliseconds = Math.floor(elapsedMilliseconds) % plan.cycleDurationMilliseconds;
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
  return Object.freeze({
    markerPositionMilli: clamp(interpolateTrack(plan.markerPosition, phaseMilliseconds), 0, 1000),
    goodCenterPositionMilli,
    excellentCenterPositionMilli: clamp(
      goodCenterPositionMilli + interpolateTrack(plan.excellentOffset, phaseMilliseconds),
      excellentMinimum,
      excellentMaximum,
    ),
    goodRadiusMilli,
    excellentRadiusMilli,
  });
}
