import { DomainInvariantError } from '../common/errors.js';

export interface LibraryMilestoneRule {
  readonly key: string;
  readonly raisingSlotsDelta: number;
  readonly librarySlotsDelta: number;
}

export interface LibraryCapacityRules {
  readonly baseRaisingSlots: number;
  readonly baseLibrarySlots: number;
  readonly maximumRaisingSlots: number;
  readonly maximumLibrarySlots: number;
  readonly milestones: readonly LibraryMilestoneRule[];
}

export interface LibraryCapacitySnapshot {
  readonly raisingSlots: number;
  readonly librarySlots: number;
  readonly grantedMilestoneKeys: readonly string[];
}

export interface PartnerFreezeSnapshot {
  readonly frozenAt: number | null;
  readonly accumulatedFrozenMilliseconds: number;
}

export type PartnerLibraryStorageBlockReason =
  'not_raising' | 'egg' | 'health_condition' | 'injury' | 'mortality_restriction';

export interface PartnerLibraryStorageEligibilityInput {
  readonly stage: string;
  readonly partnerStatus: string;
  readonly healthStatus: string;
  readonly injuryStatus: string;
  readonly mortalityStatus: string;
}

export interface PartnerLibraryStorageEligibility {
  readonly eligible: boolean;
  readonly blockedReason: PartnerLibraryStorageBlockReason | null;
}

function assertSlotValue(value: number, field: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new DomainInvariantError(
      'library.invalid_capacity',
      `${field} must be a non-negative integer`,
    );
  }
}

export function resolveLibraryCapacity(
  rules: LibraryCapacityRules,
  grantedMilestoneKeys: readonly string[],
): LibraryCapacitySnapshot {
  assertSlotValue(rules.baseRaisingSlots, 'baseRaisingSlots');
  assertSlotValue(rules.baseLibrarySlots, 'baseLibrarySlots');
  assertSlotValue(rules.maximumRaisingSlots, 'maximumRaisingSlots');
  assertSlotValue(rules.maximumLibrarySlots, 'maximumLibrarySlots');
  if (rules.baseRaisingSlots > rules.maximumRaisingSlots) {
    throw new DomainInvariantError(
      'library.invalid_capacity',
      'Base raising slots cannot exceed the configured maximum',
    );
  }
  if (rules.baseLibrarySlots > rules.maximumLibrarySlots) {
    throw new DomainInvariantError(
      'library.invalid_capacity',
      'Base library slots cannot exceed the configured maximum',
    );
  }

  const milestoneKeys = new Set<string>();
  for (const milestone of rules.milestones) {
    assertSlotValue(milestone.raisingSlotsDelta, `${milestone.key}.raisingSlotsDelta`);
    assertSlotValue(milestone.librarySlotsDelta, `${milestone.key}.librarySlotsDelta`);
    if (milestoneKeys.has(milestone.key)) {
      throw new DomainInvariantError(
        'library.duplicate_milestone',
        `Duplicate library milestone: ${milestone.key}`,
      );
    }
    milestoneKeys.add(milestone.key);
  }

  const granted = [...new Set(grantedMilestoneKeys)].sort();
  let raisingSlots = rules.baseRaisingSlots;
  let librarySlots = rules.baseLibrarySlots;
  for (const key of granted) {
    const milestone = rules.milestones.find((candidate) => candidate.key === key);
    if (!milestone) {
      throw new DomainInvariantError(
        'library.unknown_milestone',
        `Unknown library milestone grant: ${key}`,
      );
    }
    raisingSlots += milestone.raisingSlotsDelta;
    librarySlots += milestone.librarySlotsDelta;
  }

  return Object.freeze({
    raisingSlots: Math.min(raisingSlots, rules.maximumRaisingSlots),
    librarySlots: Math.min(librarySlots, rules.maximumLibrarySlots),
    grantedMilestoneKeys: Object.freeze(granted),
  });
}

export function assertCanActivatePartner(currentRaisingCount: number, raisingSlots: number): void {
  assertSlotValue(currentRaisingCount, 'currentRaisingCount');
  assertSlotValue(raisingSlots, 'raisingSlots');
  if (currentRaisingCount >= raisingSlots) {
    throw new DomainInvariantError(
      'library.raising_capacity_reached',
      'No raising slot is currently available',
    );
  }
}

export function assertCanAddPartner(currentPartnerCount: number, librarySlots: number): void {
  assertSlotValue(currentPartnerCount, 'currentPartnerCount');
  assertSlotValue(librarySlots, 'librarySlots');
  if (currentPartnerCount >= librarySlots) {
    throw new DomainInvariantError(
      'library.capacity_reached',
      'The partner library has reached its current capacity',
    );
  }
}

export function assessPartnerLibraryStorageEligibility(
  input: PartnerLibraryStorageEligibilityInput,
): PartnerLibraryStorageEligibility {
  let blockedReason: PartnerLibraryStorageBlockReason | null = null;
  if (input.partnerStatus !== 'active') blockedReason = 'not_raising';
  else if (input.stage.toLowerCase() === 'egg') blockedReason = 'egg';
  else if (input.healthStatus !== 'healthy') blockedReason = 'health_condition';
  else if (input.injuryStatus !== 'healthy') blockedReason = 'injury';
  else if (input.mortalityStatus !== 'stable') blockedReason = 'mortality_restriction';
  return Object.freeze({ eligible: blockedReason === null, blockedReason });
}

export function assertPartnerCanEnterLibrary(input: PartnerLibraryStorageEligibilityInput): void {
  const result = assessPartnerLibraryStorageEligibility(input);
  switch (result.blockedReason) {
    case null:
      return;
    case 'not_raising':
      throw new DomainInvariantError(
        'library.storage.partner_not_raising',
        'Only a partner in a raising slot can enter the library',
      );
    case 'egg':
      throw new DomainInvariantError(
        'library.storage.egg_not_allowed',
        'Eggs cannot be moved into partner storage',
      );
    case 'health_condition':
      throw new DomainInvariantError(
        'library.storage.health_condition',
        'Resolve the active health condition before moving this partner into the library',
      );
    case 'injury':
      throw new DomainInvariantError(
        'library.storage.injury',
        'Resolve the active injury before moving this partner into the library',
      );
    case 'mortality_restriction':
      throw new DomainInvariantError(
        'library.storage.mortality_restriction',
        'A partner in a critical lifecycle state cannot enter the library',
      );
  }
}

export function beginPartnerFreeze(
  snapshot: PartnerFreezeSnapshot,
  nowMilliseconds: number,
): PartnerFreezeSnapshot {
  if (!Number.isSafeInteger(nowMilliseconds) || nowMilliseconds < 0) {
    throw new DomainInvariantError('library.invalid_time', 'Freeze time must be a valid timestamp');
  }
  if (snapshot.frozenAt !== null) return snapshot;
  return Object.freeze({
    frozenAt: nowMilliseconds,
    accumulatedFrozenMilliseconds: snapshot.accumulatedFrozenMilliseconds,
  });
}

export function endPartnerFreeze(
  snapshot: PartnerFreezeSnapshot,
  nowMilliseconds: number,
): { readonly snapshot: PartnerFreezeSnapshot; readonly frozenDurationMilliseconds: number } {
  if (snapshot.frozenAt === null) {
    return Object.freeze({ snapshot, frozenDurationMilliseconds: 0 });
  }
  if (!Number.isSafeInteger(nowMilliseconds) || nowMilliseconds < snapshot.frozenAt) {
    throw new DomainInvariantError(
      'library.invalid_time',
      'Resume time cannot precede freeze time',
    );
  }
  const frozenDurationMilliseconds = nowMilliseconds - snapshot.frozenAt;
  const accumulatedFrozenMilliseconds =
    snapshot.accumulatedFrozenMilliseconds + frozenDurationMilliseconds;
  if (!Number.isSafeInteger(accumulatedFrozenMilliseconds)) {
    throw new DomainInvariantError(
      'library.freeze_overflow',
      'Accumulated frozen time exceeds the supported limit',
    );
  }
  return Object.freeze({
    snapshot: Object.freeze({
      frozenAt: null,
      accumulatedFrozenMilliseconds,
    }),
    frozenDurationMilliseconds,
  });
}
