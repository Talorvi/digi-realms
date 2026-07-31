import type { EpochMilliseconds } from '../common/clock.js';
import { DomainInvariantError } from '../common/errors.js';
import type { CareMistakeKind } from './vpet.js';

export type CareCallStatus = 'scheduled' | 'offered' | 'resolved' | 'expired';
export type CareCallResolutionKind = 'feed' | 'train' | 'clean' | 'sleep' | 'wake' | 'environment';
export type CareCallRepeatPolicy = 'none' | 'while_need_unresolved' | 'daily';

export interface CareCallScheduleDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly availableAfterSeconds: number;
  readonly graceSeconds: number;
  readonly resolutionKinds: readonly CareCallResolutionKind[];
  readonly resolutionActionKeys?: readonly string[];
  readonly bondEventKey: string;
  readonly canGenerateCareMistake: boolean;
  readonly mistakeKind?: CareMistakeKind | null;
  readonly severity?: 'gentle' | 'normal' | 'urgent';
  readonly repeatPolicy?: CareCallRepeatPolicy;
  readonly repeatAfterSeconds?: number;
  readonly maximumMistakesPerActiveWindow?: number;
}

export interface CareCallInstanceLifecycle {
  readonly callKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly formSequence: number;
  readonly status: CareCallStatus;
  readonly availableAt: EpochMilliseconds;
  readonly graceDeadline: EpochMilliseconds;
  readonly resolutionKinds: readonly CareCallResolutionKind[];
  readonly resolutionActionKeys: readonly string[];
  readonly bondEventKey: string;
  readonly canGenerateCareMistake: boolean;
  readonly mistakeKind: CareMistakeKind | null;
  readonly severity: 'gentle' | 'normal' | 'urgent';
  readonly repeatPolicy: CareCallRepeatPolicy;
  readonly repeatAfterSeconds: number;
  readonly maximumMistakesPerActiveWindow: number;
  readonly resolvedAt: EpochMilliseconds | null;
  readonly resolutionCommandId: string | null;
  readonly resolutionKind: CareCallResolutionKind | null;
  readonly resolutionActionKey: string | null;
}

export interface CareCallResolutionResult {
  readonly calls: readonly CareCallInstanceLifecycle[];
  readonly resolvedCall: CareCallInstanceLifecycle | null;
}

export interface CareCallSummary {
  readonly totalCount: number;
  readonly scheduledCount: number;
  readonly offeredCount: number;
  readonly resolvedCount: number;
  readonly expiredCount: number;
  readonly unresolvedCount: number;
  readonly responseConsistency: number;
}

function assertEpoch(value: number, name: string): asserts value is EpochMilliseconds {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new DomainInvariantError('care_call.invalid_timestamp', `${name} must be a valid epoch`);
  }
}

function validateDefinition(definition: CareCallScheduleDefinition): void {
  if (!/^care_call\.[a-z0-9_.-]+$/.test(definition.key)) {
    throw new DomainInvariantError('care_call.invalid_key', 'Care-call key is invalid');
  }
  if (!definition.displayName.trim() || !definition.summary.trim()) {
    throw new DomainInvariantError('care_call.invalid_copy', 'Care-call copy cannot be empty');
  }
  if (
    !Number.isSafeInteger(definition.availableAfterSeconds) ||
    definition.availableAfterSeconds < 0
  ) {
    throw new DomainInvariantError(
      'care_call.invalid_schedule',
      'Care-call availability must be a non-negative number of seconds',
    );
  }
  if (!Number.isSafeInteger(definition.graceSeconds) || definition.graceSeconds < 1) {
    throw new DomainInvariantError(
      'care_call.invalid_grace',
      'Care-call grace must be at least one second',
    );
  }
  if (
    definition.resolutionKinds.length === 0 ||
    new Set(definition.resolutionKinds).size !== definition.resolutionKinds.length
  ) {
    throw new DomainInvariantError(
      'care_call.invalid_resolution_kinds',
      'Care calls require unique resolution kinds',
    );
  }
  if (
    definition.resolutionActionKeys &&
    new Set(definition.resolutionActionKeys).size !== definition.resolutionActionKeys.length
  ) {
    throw new DomainInvariantError(
      'care_call.invalid_resolution_action_keys',
      'Care-call action keys must be unique',
    );
  }
  if (definition.canGenerateCareMistake && !definition.mistakeKind) {
    throw new DomainInvariantError(
      'care_call.mistake_kind_required',
      'Mistake-generating calls require a mistake kind',
    );
  }
  const repeatAfterSeconds = definition.repeatAfterSeconds ?? 0;
  const maximumMistakesPerActiveWindow = definition.maximumMistakesPerActiveWindow ?? 1;
  if (!Number.isSafeInteger(repeatAfterSeconds) || repeatAfterSeconds < 0) {
    throw new DomainInvariantError(
      'care_call.invalid_repeat_delay',
      'Care-call repeat delay must be a non-negative number of seconds',
    );
  }
  if (!Number.isSafeInteger(maximumMistakesPerActiveWindow) || maximumMistakesPerActiveWindow < 1) {
    throw new DomainInvariantError(
      'care_call.invalid_repeat_limit',
      'Care-call repeat limit must be at least one',
    );
  }
  if (!/^bond\.[a-z0-9_.-]+$/.test(definition.bondEventKey)) {
    throw new DomainInvariantError(
      'care_call.invalid_bond_event',
      'Care-call bond event is invalid',
    );
  }
}

export function createCareCallLifecycle(
  definition: CareCallScheduleDefinition,
  formSequence: number,
  formEnteredAt: EpochMilliseconds,
): CareCallInstanceLifecycle {
  validateDefinition(definition);
  if (!Number.isSafeInteger(formSequence) || formSequence < 0 || formSequence > 65_535) {
    throw new DomainInvariantError('care_call.invalid_form_sequence', 'Form sequence is invalid');
  }
  assertEpoch(formEnteredAt, 'Form entry');
  const repeatAfterSeconds = definition.repeatAfterSeconds ?? 0;
  const maximumMistakesPerActiveWindow = definition.maximumMistakesPerActiveWindow ?? 1;
  const availableAt = formEnteredAt + definition.availableAfterSeconds * 1000;
  const graceDeadline = availableAt + definition.graceSeconds * 1000;
  assertEpoch(availableAt, 'Care-call availability');
  assertEpoch(graceDeadline, 'Care-call deadline');
  return Object.freeze({
    callKey: definition.key,
    displayName: definition.displayName,
    summary: definition.summary,
    formSequence,
    status: definition.availableAfterSeconds === 0 ? 'offered' : 'scheduled',
    availableAt,
    graceDeadline,
    resolutionKinds: Object.freeze([...definition.resolutionKinds]),
    resolutionActionKeys: Object.freeze([...(definition.resolutionActionKeys ?? [])]),
    bondEventKey: definition.bondEventKey,
    canGenerateCareMistake: definition.canGenerateCareMistake,
    mistakeKind: definition.mistakeKind ?? null,
    severity: definition.severity ?? 'normal',
    repeatPolicy: definition.repeatPolicy ?? 'none',
    repeatAfterSeconds,
    maximumMistakesPerActiveWindow,
    resolvedAt: null,
    resolutionCommandId: null,
    resolutionKind: null,
    resolutionActionKey: null,
  });
}

export function reconcileCareCallLifecycle(
  call: CareCallInstanceLifecycle,
  now: EpochMilliseconds,
): CareCallInstanceLifecycle {
  assertEpoch(now, 'Current time');
  if (call.status === 'resolved' || call.status === 'expired') return call;
  const status: CareCallStatus =
    now > call.graceDeadline ? 'expired' : now >= call.availableAt ? 'offered' : 'scheduled';
  return status === call.status ? call : Object.freeze({ ...call, status });
}

export function resolveOldestCareCall(
  calls: readonly CareCallInstanceLifecycle[],
  input: {
    readonly now: EpochMilliseconds;
    readonly commandId: string;
    readonly kind: CareCallResolutionKind;
    readonly actionKey: string | null;
  },
): CareCallResolutionResult {
  assertEpoch(input.now, 'Resolution time');
  if (!input.commandId.trim()) {
    throw new DomainInvariantError(
      'care_call.invalid_command',
      'Resolution command ID is required',
    );
  }
  const reconciled = calls.map((call) => reconcileCareCallLifecycle(call, input.now));
  const candidate = [...reconciled]
    .filter(
      (call) =>
        call.status === 'offered' && call.resolutionKinds.some((kind) => kind === input.kind),
    )
    .filter(
      (call) =>
        call.resolutionActionKeys.length === 0 ||
        (input.actionKey !== null && call.resolutionActionKeys.includes(input.actionKey)),
    )
    .sort(
      (left, right) =>
        Number(right.canGenerateCareMistake) - Number(left.canGenerateCareMistake) ||
        left.availableAt - right.availableAt ||
        left.callKey.localeCompare(right.callKey),
    )[0];
  if (!candidate) {
    return Object.freeze({ calls: Object.freeze(reconciled), resolvedCall: null });
  }
  const resolved = Object.freeze({
    ...candidate,
    status: 'resolved' as const,
    resolvedAt: input.now,
    resolutionCommandId: input.commandId.trim().toLowerCase(),
    resolutionKind: input.kind,
    resolutionActionKey: input.actionKey,
  });
  return Object.freeze({
    calls: Object.freeze(
      reconciled.map((call) => (call.callKey === resolved.callKey ? resolved : call)),
    ),
    resolvedCall: resolved,
  });
}

export function summarizeCareCalls(calls: readonly CareCallInstanceLifecycle[]): CareCallSummary {
  const counts = {
    scheduled: 0,
    offered: 0,
    resolved: 0,
    expired: 0,
  };
  for (const call of calls) counts[call.status] += 1;
  const totalCount = calls.length;
  const unresolvedCount = totalCount - counts.resolved;
  return Object.freeze({
    totalCount,
    scheduledCount: counts.scheduled,
    offeredCount: counts.offered,
    resolvedCount: counts.resolved,
    expiredCount: counts.expired,
    unresolvedCount,
    responseConsistency: totalCount === 0 ? 0 : counts.resolved / totalCount,
  });
}
