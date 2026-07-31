import type { EpochMilliseconds } from '../common/clock.js';
import { DomainInvariantError } from '../common/errors.js';

export type DailyRoutineState = 'awake' | 'scheduled_rest';

export interface DailyRoutineConfig {
  readonly timezone: string;
  readonly wakeLocalMinute: number;
  readonly activeDurationMinutes: number;
  readonly restDurationMinutes: number;
}

export interface DailyRoutineWindow {
  readonly state: DailyRoutineState;
  readonly startedAt: EpochMilliseconds;
  readonly endsAt: EpochMilliseconds;
  readonly nextWakeAt: EpochMilliseconds;
  readonly nextRestAt: EpochMilliseconds;
}

export interface DailyRoutineSegment {
  readonly state: DailyRoutineState;
  readonly from: EpochMilliseconds;
  readonly to: EpochMilliseconds;
}

export interface ForcedRestInterval {
  readonly from: EpochMilliseconds;
  readonly to: EpochMilliseconds;
}

interface LocalDateTime {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function assertEpoch(value: number, name: string): asserts value is EpochMilliseconds {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new DomainInvariantError('routine.invalid_timestamp', `${name} must be a valid epoch`);
  }
}

export function assertDailyRoutineConfig(config: DailyRoutineConfig): void {
  if (!config.timezone.trim()) {
    throw new DomainInvariantError('routine.timezone_required', 'Routine timezone is required');
  }
  try {
    getFormatter(config.timezone).format(0);
  } catch (error) {
    throw new DomainInvariantError(
      'routine.timezone_invalid',
      'Routine timezone must be a valid IANA zone',
      {
        cause: error,
      },
    );
  }
  if (
    !Number.isInteger(config.wakeLocalMinute) ||
    config.wakeLocalMinute < 0 ||
    config.wakeLocalMinute >= 1_440
  ) {
    throw new DomainInvariantError(
      'routine.wake_minute_invalid',
      'Wake time must be a minute within a local day',
    );
  }
  if (
    !Number.isInteger(config.activeDurationMinutes) ||
    !Number.isInteger(config.restDurationMinutes) ||
    config.activeDurationMinutes <= 0 ||
    config.restDurationMinutes <= 0 ||
    config.activeDurationMinutes + config.restDurationMinutes !== 1_440
  ) {
    throw new DomainInvariantError(
      'routine.duration_invalid',
      'Active and rest durations must be positive and total one local day',
    );
  }
}

function getFormatter(timezone: string): Intl.DateTimeFormat {
  const cached = formatterCache.get(timezone);
  if (cached) return cached;
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  formatterCache.set(timezone, formatter);
  return formatter;
}

function localPartsAt(epoch: EpochMilliseconds, timezone: string): LocalDateTime {
  const parts = getFormatter(timezone).formatToParts(new Date(epoch));
  const values = new Map(parts.map((part) => [part.type, Number(part.value)]));
  const year = values.get('year');
  const month = values.get('month');
  const day = values.get('day');
  const hour = values.get('hour');
  const minute = values.get('minute');
  if (
    year === undefined ||
    month === undefined ||
    day === undefined ||
    hour === undefined ||
    minute === undefined
  ) {
    throw new DomainInvariantError(
      'routine.timezone_unavailable',
      'Could not resolve local routine time',
    );
  }
  return Object.freeze({ year, month, day, hour, minute });
}

function localSerial(value: LocalDateTime): number {
  return Date.UTC(value.year, value.month - 1, value.day, value.hour, value.minute);
}

function localDateTimeFromSerial(value: number): LocalDateTime {
  const date = new Date(value);
  return Object.freeze({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    hour: date.getUTCHours(),
    minute: date.getUTCMinutes(),
  });
}

function shiftLocalMinutes(value: LocalDateTime, minutes: number): LocalDateTime {
  return localDateTimeFromSerial(localSerial(value) + minutes * 60_000);
}

function epochForLocalMinute(value: LocalDateTime, timezone: string): EpochMilliseconds {
  const target = localSerial(value);
  let guess = target;
  for (let iteration = 0; iteration < 6; iteration += 1) {
    const actual = localSerial(localPartsAt(guess, timezone));
    const difference = target - actual;
    if (difference === 0) return guess;
    guess += difference;
  }

  const exact: number[] = [];
  let firstAfter: { readonly epoch: number; readonly local: number } | null = null;
  for (let offsetMinutes = -240; offsetMinutes <= 240; offsetMinutes += 1) {
    const epoch = guess + offsetMinutes * 60_000;
    const local = localSerial(localPartsAt(epoch, timezone));
    if (local === target) exact.push(epoch);
    if (
      local > target &&
      (!firstAfter ||
        local < firstAfter.local ||
        (local === firstAfter.local && epoch < firstAfter.epoch))
    ) {
      firstAfter = Object.freeze({ epoch, local });
    }
  }
  if (exact.length > 0) return Math.min(...exact);
  if (firstAfter) return firstAfter.epoch;
  throw new DomainInvariantError(
    'routine.local_time_unresolvable',
    'Could not resolve a routine boundary',
  );
}

function wakeLocalDateTime(localNow: LocalDateTime, wakeLocalMinute: number): LocalDateTime {
  return Object.freeze({
    year: localNow.year,
    month: localNow.month,
    day: localNow.day,
    hour: Math.floor(wakeLocalMinute / 60),
    minute: wakeLocalMinute % 60,
  });
}

export function resolveDailyRoutineWindow(
  now: EpochMilliseconds,
  config: DailyRoutineConfig,
): DailyRoutineWindow {
  assertEpoch(now, 'Current time');
  assertDailyRoutineConfig(config);
  const localNow = localPartsAt(now, config.timezone);
  let wakeLocal = wakeLocalDateTime(localNow, config.wakeLocalMinute);
  let wakeAt = epochForLocalMinute(wakeLocal, config.timezone);
  if (wakeAt > now) {
    wakeLocal = shiftLocalMinutes(wakeLocal, -1_440);
    wakeAt = epochForLocalMinute(wakeLocal, config.timezone);
  }
  const restLocal = shiftLocalMinutes(wakeLocal, config.activeDurationMinutes);
  const restAt = epochForLocalMinute(restLocal, config.timezone);
  const nextWakeAt = epochForLocalMinute(shiftLocalMinutes(wakeLocal, 1_440), config.timezone);
  const nextRestAt = epochForLocalMinute(
    shiftLocalMinutes(wakeLocal, 1_440 + config.activeDurationMinutes),
    config.timezone,
  );
  if (now < restAt) {
    return Object.freeze({
      state: 'awake',
      startedAt: wakeAt,
      endsAt: restAt,
      nextWakeAt,
      nextRestAt: restAt,
    });
  }
  return Object.freeze({
    state: 'scheduled_rest',
    startedAt: restAt,
    endsAt: nextWakeAt,
    nextWakeAt,
    nextRestAt,
  });
}

export function splitDailyRoutineSegments(input: {
  readonly from: EpochMilliseconds;
  readonly to: EpochMilliseconds;
  readonly config: DailyRoutineConfig;
  readonly forcedRest?: ForcedRestInterval | null;
}): readonly DailyRoutineSegment[] {
  assertEpoch(input.from, 'Routine segment start');
  assertEpoch(input.to, 'Routine segment end');
  if (input.to < input.from) {
    throw new DomainInvariantError(
      'routine.invalid_window',
      'Routine segment end precedes its start',
    );
  }
  assertDailyRoutineConfig(input.config);
  if (input.from === input.to) return Object.freeze([]);
  if (input.forcedRest) {
    assertEpoch(input.forcedRest.from, 'Forced rest start');
    assertEpoch(input.forcedRest.to, 'Forced rest end');
    if (input.forcedRest.to < input.forcedRest.from) {
      throw new DomainInvariantError(
        'routine.invalid_forced_rest',
        'Forced rest end precedes its start',
      );
    }
  }

  const boundaries = new Set<number>([input.from, input.to]);
  let cursor = input.from;
  let safety = 0;
  while (cursor < input.to) {
    const window = resolveDailyRoutineWindow(cursor, input.config);
    const boundary = Math.min(input.to, window.endsAt);
    if (boundary <= cursor) {
      throw new DomainInvariantError(
        'routine.non_advancing_window',
        'Routine boundary did not advance',
      );
    }
    boundaries.add(boundary);
    cursor = boundary;
    safety += 1;
    if (safety > 4_000) {
      throw new DomainInvariantError(
        'routine.too_many_segments',
        'Routine window is unexpectedly large',
      );
    }
  }
  if (input.forcedRest) {
    if (input.forcedRest.from > input.from && input.forcedRest.from < input.to) {
      boundaries.add(input.forcedRest.from);
    }
    if (input.forcedRest.to > input.from && input.forcedRest.to < input.to) {
      boundaries.add(input.forcedRest.to);
    }
  }

  const ordered = [...boundaries].sort((left, right) => left - right);
  const segments: DailyRoutineSegment[] = [];
  for (let index = 0; index < ordered.length - 1; index += 1) {
    const from = ordered[index];
    const to = ordered[index + 1];
    if (from === undefined || to === undefined || from === to) continue;
    const forced = Boolean(
      input.forcedRest && from >= input.forcedRest.from && from < input.forcedRest.to,
    );
    const state: DailyRoutineState = forced
      ? 'scheduled_rest'
      : resolveDailyRoutineWindow(from, input.config).state;
    const previous = segments.at(-1);
    if (previous?.state === state && previous.to === from) {
      segments[segments.length - 1] = Object.freeze({ ...previous, to });
    } else {
      segments.push(Object.freeze({ state, from, to }));
    }
  }
  return Object.freeze(segments);
}
export function formatLocalMinute(minute: number): string {
  if (!Number.isInteger(minute) || minute < 0 || minute >= 1_440) {
    throw new DomainInvariantError('routine.wake_minute_invalid', 'Local minute is outside a day');
  }
  return `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
}
