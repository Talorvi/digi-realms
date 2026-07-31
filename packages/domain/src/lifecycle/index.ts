import type { EpochMilliseconds } from '../common/clock.js';
import { DomainInvariantError } from '../common/errors.js';
import {
  resolveDailyRoutineWindow,
  splitDailyRoutineSegments,
  type DailyRoutineConfig,
  type ForcedRestInterval,
} from './daily-rhythm.js';

export * from './care-evidence.js';
export * from './care-calls.js';
export * from './vpet.js';
export * from './mortality.js';
export * from './daily-rhythm.js';

export type EggLifecycleStatus = 'incubating' | 'hatched';
export type HatchBlocker = 'egg.already_hatched' | 'egg.not_mature' | 'egg.acknowledgement_missing';

export interface HatchReadinessInput {
  readonly status: EggLifecycleStatus;
  readonly now: EpochMilliseconds;
  readonly readyAt: EpochMilliseconds;
  readonly acknowledgementCompletedAt: EpochMilliseconds | null;
  readonly acknowledgementRequired: boolean;
}

export interface HatchReadiness {
  readonly ready: boolean;
  readonly blockers: readonly HatchBlocker[];
}

export const careStatMaximum = 100_000;
const millisecondsPerHour = 3_600_000n;

export interface CareStatValues {
  readonly satiety: number;
  readonly energy: number;
  readonly hygiene: number;
  readonly mood: number;
}

export interface CareStatRemainders {
  readonly satiety: bigint;
  readonly energy: bigint;
  readonly hygiene: bigint;
  readonly mood: bigint;
}

export interface PartnerCareSnapshot extends CareStatValues {
  readonly asleep: boolean;
}

export interface CareElapsedRates {
  readonly awake: CareStatValues;
  readonly asleep: CareStatValues;
}

export interface AdvancePartnerCareInput {
  readonly snapshot: PartnerCareSnapshot;
  readonly remainders: CareStatRemainders;
  readonly from: EpochMilliseconds;
  readonly to: EpochMilliseconds;
  readonly rates: CareElapsedRates;
}

export interface AdvancePartnerCareResult {
  readonly snapshot: PartnerCareSnapshot;
  readonly remainders: CareStatRemainders;
}

export interface AdvancePartnerCareAcrossRoutineInput {
  readonly snapshot: PartnerCareSnapshot;
  readonly remainders: CareStatRemainders;
  readonly from: EpochMilliseconds;
  readonly to: EpochMilliseconds;
  readonly rates: CareElapsedRates;
  readonly routine: DailyRoutineConfig;
  readonly forcedRest?: ForcedRestInterval | null;
}

export type CareActionDelta = CareStatValues;

export class CareActionError extends DomainInvariantError {}

function clampCareStat(value: number): number {
  return Math.min(careStatMaximum, Math.max(0, value));
}

function advanceCareStat(
  current: number,
  remainder: bigint,
  elapsedMilliseconds: bigint,
  ratePerHour: number,
): { readonly value: number; readonly remainder: bigint } {
  const numerator = remainder + elapsedMilliseconds * BigInt(ratePerHour);
  const delta = numerator / millisecondsPerHour;
  const next = current + Number(delta);
  const value = clampCareStat(next);
  if (value !== next || value === 0 || value === careStatMaximum) {
    return Object.freeze({ value, remainder: 0n });
  }
  return Object.freeze({ value, remainder: numerator % millisecondsPerHour });
}

export function advancePartnerCareState(input: AdvancePartnerCareInput): AdvancePartnerCareResult {
  if (!Number.isFinite(input.from) || !Number.isFinite(input.to) || input.to < input.from) {
    throw new DomainInvariantError(
      'partner.invalid_elapsed_window',
      'Care state requires a non-negative elapsed-time window',
    );
  }
  const elapsed = BigInt(Math.trunc(input.to - input.from));
  const rates = input.snapshot.asleep ? input.rates.asleep : input.rates.awake;
  const satiety = advanceCareStat(
    input.snapshot.satiety,
    input.remainders.satiety,
    elapsed,
    rates.satiety,
  );
  const energy = advanceCareStat(
    input.snapshot.energy,
    input.remainders.energy,
    elapsed,
    rates.energy,
  );
  const hygiene = advanceCareStat(
    input.snapshot.hygiene,
    input.remainders.hygiene,
    elapsed,
    rates.hygiene,
  );
  const mood = advanceCareStat(input.snapshot.mood, input.remainders.mood, elapsed, rates.mood);

  return Object.freeze({
    snapshot: Object.freeze({
      satiety: satiety.value,
      energy: energy.value,
      hygiene: hygiene.value,
      mood: mood.value,
      asleep: input.snapshot.asleep,
    }),
    remainders: Object.freeze({
      satiety: satiety.remainder,
      energy: energy.remainder,
      hygiene: hygiene.remainder,
      mood: mood.remainder,
    }),
  });
}

export function advancePartnerCareAcrossRoutine(
  input: AdvancePartnerCareAcrossRoutineInput,
): AdvancePartnerCareResult {
  const segments = splitDailyRoutineSegments({
    from: input.from,
    to: input.to,
    config: input.routine,
    ...(input.forcedRest === undefined ? {} : { forcedRest: input.forcedRest }),
  });
  let current: AdvancePartnerCareResult = Object.freeze({
    snapshot: input.snapshot,
    remainders: input.remainders,
  });
  for (const segment of segments) {
    current = advancePartnerCareState({
      snapshot: Object.freeze({
        ...current.snapshot,
        asleep: segment.state === 'scheduled_rest',
      }),
      remainders: current.remainders,
      from: segment.from,
      to: segment.to,
      rates: input.rates,
    });
  }
  const stateAtEnd =
    input.to === input.from
      ? input.snapshot.asleep
      : Boolean(
          input.forcedRest && input.to > input.forcedRest.from && input.to <= input.forcedRest.to,
        ) ||
        resolveDailyRoutineWindow(Math.max(input.from, input.to - 1), input.routine).state ===
          'scheduled_rest';
  return Object.freeze({
    snapshot: Object.freeze({ ...current.snapshot, asleep: stateAtEnd }),
    remainders: current.remainders,
  });
}

export function applyCareAction(
  snapshot: PartnerCareSnapshot,
  delta: CareActionDelta,
): PartnerCareSnapshot {
  if (snapshot.asleep) {
    throw new CareActionError('partner.asleep', 'Wake the partner before performing this action');
  }
  if (delta.energy < 0 && snapshot.energy + delta.energy < 0) {
    throw new CareActionError(
      'partner.insufficient_energy',
      'The partner does not have enough energy for this action',
    );
  }
  return Object.freeze({
    satiety: clampCareStat(snapshot.satiety + delta.satiety),
    energy: clampCareStat(snapshot.energy + delta.energy),
    hygiene: clampCareStat(snapshot.hygiene + delta.hygiene),
    mood: clampCareStat(snapshot.mood + delta.mood),
    asleep: false,
  });
}

export function applyCareEffect(
  snapshot: PartnerCareSnapshot,
  delta: CareActionDelta,
): PartnerCareSnapshot {
  for (const [key, value] of Object.entries(delta)) {
    if (!Number.isSafeInteger(value)) {
      throw new DomainInvariantError(
        'partner.invalid_care_effect',
        `Care effect ${key} must be a safe integer`,
      );
    }
  }
  return Object.freeze({
    satiety: clampCareStat(snapshot.satiety + delta.satiety),
    energy: clampCareStat(snapshot.energy + delta.energy),
    hygiene: clampCareStat(snapshot.hygiene + delta.hygiene),
    mood: clampCareStat(snapshot.mood + delta.mood),
    asleep: snapshot.asleep,
  });
}

export function applyCleaning(
  snapshot: PartnerCareSnapshot,
  hygieneTarget: number,
  moodDelta: number,
): PartnerCareSnapshot {
  if (snapshot.asleep) {
    throw new CareActionError('partner.asleep', 'Wake the partner before cleaning it');
  }
  return Object.freeze({
    ...snapshot,
    hygiene: clampCareStat(Math.max(snapshot.hygiene, hygieneTarget)),
    mood: clampCareStat(snapshot.mood + moodDelta),
  });
}

export function setPartnerSleepState(
  snapshot: PartnerCareSnapshot,
  asleep: boolean,
): PartnerCareSnapshot {
  if (snapshot.asleep === asleep) {
    throw new CareActionError(
      asleep ? 'partner.already_asleep' : 'partner.already_awake',
      asleep ? 'The partner is already asleep' : 'The partner is already awake',
    );
  }
  return Object.freeze({ ...snapshot, asleep });
}

export function calculateIncubationReadyAt(
  startedAt: EpochMilliseconds,
  minimumElapsedSeconds: number,
): EpochMilliseconds {
  if (!Number.isFinite(startedAt) || startedAt < 0) {
    throw new DomainInvariantError(
      'egg.invalid_started_at',
      'Incubation start must be a valid epoch',
    );
  }
  if (!Number.isInteger(minimumElapsedSeconds) || minimumElapsedSeconds < 0) {
    throw new DomainInvariantError(
      'egg.invalid_incubation_duration',
      'Incubation duration must be a non-negative integer number of seconds',
    );
  }
  return startedAt + minimumElapsedSeconds * 1000;
}

export function evaluateHatchReadiness(input: HatchReadinessInput): HatchReadiness {
  const blockers: HatchBlocker[] = [];

  if (input.status === 'hatched') blockers.push('egg.already_hatched');
  if (input.now < input.readyAt) blockers.push('egg.not_mature');
  if (input.acknowledgementRequired && input.acknowledgementCompletedAt === null) {
    blockers.push('egg.acknowledgement_missing');
  }

  return Object.freeze({
    ready: blockers.length === 0,
    blockers: Object.freeze(blockers),
  });
}
