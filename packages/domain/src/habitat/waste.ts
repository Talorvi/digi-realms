import { DomainInvariantError } from '../common/errors.js';

export type WasteFreshness = 'fresh' | 'stale' | 'decomposing';
export type SanitationState = 'clean' | 'watch' | 'dirty' | 'hazardous';

export interface SanitationStateValues {
  readonly clean: number;
  readonly watch: number;
  readonly dirty: number;
  readonly hazardous: number;
}

export interface WasteRules {
  readonly digestionThresholdUnits: number;
  readonly maximumVisibleWasteItems: number;
  readonly spawnDelayMinimumSeconds: number;
  readonly spawnDelayMaximumSeconds: number;
  readonly staleAfterSeconds: number;
  readonly decomposingAfterSeconds: number;
  readonly hygieneDecayMultiplierMilli: SanitationStateValues;
  readonly moodDecayPerHour: SanitationStateValues;
}

export interface PartnerDigestiveSnapshot {
  readonly digestionUnits: number;
  readonly pendingWasteCount: number;
  readonly overflowPressure: number;
  readonly nextWasteSequence: number;
  readonly revision: number;
}

export interface WasteAgeInput {
  readonly spawnedAt: number;
  readonly removedAt?: number | null;
}

export interface SanitationSnapshot {
  readonly state: SanitationState;
  readonly activeWasteCount: number;
  readonly freshWasteCount: number;
  readonly staleWasteCount: number;
  readonly decomposingWasteCount: number;
  readonly overflowPressure: number;
  readonly hygieneDecayMultiplierMilli: number;
  readonly moodDecayPerHour: number;
  readonly needsCleaning: boolean;
}

export interface DigestionResult {
  readonly snapshot: PartnerDigestiveSnapshot;
  readonly newlyPendingWasteCount: number;
}

export interface WasteSpawnResult {
  readonly snapshot: PartnerDigestiveSnapshot;
  readonly spawned: boolean;
  readonly overflowed: boolean;
  readonly sequence: number | null;
}

function assertNonNegativeInteger(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new DomainInvariantError(
      'waste.invalid_number',
      `${label} must be a non-negative integer`,
    );
  }
}

function assertEpoch(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new DomainInvariantError('waste.invalid_timestamp', `${label} must be a valid epoch`);
  }
}

function assertRules(rules: WasteRules): void {
  assertNonNegativeInteger(rules.digestionThresholdUnits, 'Digestion threshold');
  assertNonNegativeInteger(rules.maximumVisibleWasteItems, 'Maximum visible waste items');
  assertNonNegativeInteger(rules.spawnDelayMinimumSeconds, 'Minimum spawn delay');
  assertNonNegativeInteger(rules.spawnDelayMaximumSeconds, 'Maximum spawn delay');
  assertNonNegativeInteger(rules.staleAfterSeconds, 'Stale threshold');
  assertNonNegativeInteger(rules.decomposingAfterSeconds, 'Decomposing threshold');
  if (rules.digestionThresholdUnits === 0 || rules.maximumVisibleWasteItems === 0) {
    throw new DomainInvariantError(
      'waste.invalid_rules',
      'Digestion threshold and visible-item limit must be positive',
    );
  }
  if (rules.spawnDelayMaximumSeconds < rules.spawnDelayMinimumSeconds) {
    throw new DomainInvariantError(
      'waste.invalid_rules',
      'Maximum waste delay cannot be below the minimum delay',
    );
  }
  if (rules.decomposingAfterSeconds <= rules.staleAfterSeconds) {
    throw new DomainInvariantError(
      'waste.invalid_rules',
      'Decomposition must begin after the stale threshold',
    );
  }
  for (const values of [rules.hygieneDecayMultiplierMilli, rules.moodDecayPerHour]) {
    for (const value of Object.values(values)) assertNonNegativeInteger(Math.abs(value), 'Rate');
  }
}

export function createPartnerDigestiveSnapshot(): PartnerDigestiveSnapshot {
  return Object.freeze({
    digestionUnits: 0,
    pendingWasteCount: 0,
    overflowPressure: 0,
    nextWasteSequence: 1,
    revision: 0,
  });
}

export function applyDigestion(
  snapshot: PartnerDigestiveSnapshot,
  units: number,
  rules: WasteRules,
): DigestionResult {
  assertRules(rules);
  assertNonNegativeInteger(units, 'Digestion units');
  if (units === 0) {
    return Object.freeze({ snapshot, newlyPendingWasteCount: 0 });
  }
  const total = snapshot.digestionUnits + units;
  if (!Number.isSafeInteger(total)) {
    throw new DomainInvariantError(
      'waste.digestion_overflow',
      'Digestion units exceeded safe range',
    );
  }
  const newlyPendingWasteCount = Math.floor(total / rules.digestionThresholdUnits);
  return Object.freeze({
    snapshot: Object.freeze({
      ...snapshot,
      digestionUnits: total % rules.digestionThresholdUnits,
      pendingWasteCount: snapshot.pendingWasteCount + newlyPendingWasteCount,
      revision: snapshot.revision + 1,
    }),
    newlyPendingWasteCount,
  });
}

export function resolveWasteSpawn(
  snapshot: PartnerDigestiveSnapshot,
  activeWasteCount: number,
  rules: WasteRules,
): WasteSpawnResult {
  assertRules(rules);
  assertNonNegativeInteger(activeWasteCount, 'Active waste count');
  if (snapshot.pendingWasteCount === 0) {
    return Object.freeze({ snapshot, spawned: false, overflowed: false, sequence: null });
  }
  const spawned = activeWasteCount < rules.maximumVisibleWasteItems;
  const sequence = spawned ? snapshot.nextWasteSequence : null;
  return Object.freeze({
    snapshot: Object.freeze({
      ...snapshot,
      pendingWasteCount: snapshot.pendingWasteCount - 1,
      overflowPressure: spawned ? snapshot.overflowPressure : snapshot.overflowPressure + 1,
      nextWasteSequence: spawned ? snapshot.nextWasteSequence + 1 : snapshot.nextWasteSequence,
      revision: snapshot.revision + 1,
    }),
    spawned,
    overflowed: !spawned,
    sequence,
  });
}

export function clearSanitationPressure(
  snapshot: PartnerDigestiveSnapshot,
): PartnerDigestiveSnapshot {
  if (snapshot.overflowPressure === 0) return snapshot;
  return Object.freeze({
    ...snapshot,
    overflowPressure: 0,
    revision: snapshot.revision + 1,
  });
}

export function wasteFreshness(spawnedAt: number, now: number, rules: WasteRules): WasteFreshness {
  assertRules(rules);
  assertEpoch(spawnedAt, 'Waste spawn');
  assertEpoch(now, 'Waste freshness');
  const elapsedSeconds = Math.max(0, Math.floor((now - spawnedAt) / 1000));
  if (elapsedSeconds >= rules.decomposingAfterSeconds) return 'decomposing';
  if (elapsedSeconds >= rules.staleAfterSeconds) return 'stale';
  return 'fresh';
}

function stateValue(values: SanitationStateValues, state: SanitationState): number {
  return values[state];
}

export function deriveSanitationSnapshot(
  items: readonly WasteAgeInput[],
  overflowPressure: number,
  now: number,
  rules: WasteRules,
): SanitationSnapshot {
  assertRules(rules);
  assertEpoch(now, 'Sanitation calculation');
  assertNonNegativeInteger(overflowPressure, 'Overflow pressure');
  const active = items.filter(
    (item) =>
      item.spawnedAt <= now &&
      (item.removedAt === undefined || item.removedAt === null || item.removedAt > now),
  );
  const freshness = active.map((item) => wasteFreshness(item.spawnedAt, now, rules));
  return deriveSanitationSnapshotFromFreshness(freshness, overflowPressure, rules);
}

export function deriveSanitationSnapshotFromFreshness(
  freshness: readonly WasteFreshness[],
  overflowPressure: number,
  rules: WasteRules,
): SanitationSnapshot {
  assertRules(rules);
  assertNonNegativeInteger(overflowPressure, 'Overflow pressure');
  const freshWasteCount = freshness.filter((value) => value === 'fresh').length;
  const staleWasteCount = freshness.filter((value) => value === 'stale').length;
  const decomposingWasteCount = freshness.filter((value) => value === 'decomposing').length;
  let state: SanitationState;
  if (freshness.length === 0 && overflowPressure === 0) state = 'clean';
  else if (freshness.length === 1 && staleWasteCount === 0 && decomposingWasteCount === 0)
    state = 'watch';
  else if (
    freshness.length < rules.maximumVisibleWasteItems &&
    decomposingWasteCount === 0 &&
    overflowPressure === 0
  ) {
    state = 'dirty';
  } else state = 'hazardous';
  return Object.freeze({
    state,
    activeWasteCount: freshness.length,
    freshWasteCount,
    staleWasteCount,
    decomposingWasteCount,
    overflowPressure,
    hygieneDecayMultiplierMilli: stateValue(rules.hygieneDecayMultiplierMilli, state),
    moodDecayPerHour: stateValue(rules.moodDecayPerHour, state),
    needsCleaning: state === 'dirty' || state === 'hazardous',
  });
}

export function wasteSpawnDelaySeconds(rollPermille: number, rules: WasteRules): number {
  assertRules(rules);
  if (!Number.isInteger(rollPermille) || rollPermille < 0 || rollPermille > 999) {
    throw new DomainInvariantError(
      'waste.invalid_roll',
      'Waste delay roll must be between 0 and 999',
    );
  }
  const range = rules.spawnDelayMaximumSeconds - rules.spawnDelayMinimumSeconds;
  return rules.spawnDelayMinimumSeconds + Math.floor((range * rollPermille) / 999);
}
