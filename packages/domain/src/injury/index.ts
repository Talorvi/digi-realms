import { DomainInvariantError } from '../common/errors.js';

export type InjurySeverity = 'minor' | 'moderate' | 'severe';
export type PartnerInjuryStatus = 'healthy' | 'untreated' | 'recovering';
export type InjuryAction = 'train_extreme' | 'battle_pvp';
export type InjuryBodyRegion =
  'head' | 'torso' | 'forelimb' | 'hindlimb' | 'tail' | 'plate' | 'membrane';
export type PermanentWoundStat = 'maximumHealth' | 'attack' | 'defence' | 'speed';

export interface InjuryDefinition {
  readonly key: string;
  readonly severity: InjurySeverity;
  readonly eligibleBodyRegions: readonly InjuryBodyRegion[];
  readonly blockedActions: readonly InjuryAction[];
  readonly treatmentKeys: readonly string[];
  readonly permanentWoundKey: string;
}

export interface InjuryTreatmentDefinition {
  readonly key: string;
  readonly eligibleInjuryKeys: readonly string[];
  readonly recoverySeconds: number;
}

export interface PermanentWoundDefinition {
  readonly key: string;
  readonly sourceInjuryKeys: readonly string[];
  readonly stat: PermanentWoundStat;
  readonly multiplierMilli: number;
}

export interface PartnerInjurySnapshot {
  readonly status: PartnerInjuryStatus;
  readonly injuryKey: string | null;
  readonly severity: InjurySeverity | null;
  readonly bodyRegion: InjuryBodyRegion | null;
  readonly sourceKind: string | null;
  readonly sourceRef: string | null;
  readonly startedAt: number | null;
  readonly treatmentKey: string | null;
  readonly treatmentStartedAt: number | null;
  readonly recoveryReadyAt: number | null;
  readonly permanentCandidate: boolean;
  readonly revision: number;
}

export interface InjuryReconciliation {
  readonly snapshot: PartnerInjurySnapshot;
  readonly recovered: boolean;
  readonly permanentWoundKey: string | null;
}

export interface PvpInjuryRules {
  readonly minimumRounds: number;
  readonly defeatedChancePermille: number;
  readonly lowHealthThresholdPermille: number;
  readonly lowHealthChancePermille: number;
  readonly permanentChanceWithinInjuryPermille: number;
}

export type PvpInjuryEligibilityReason =
  | 'eligible_defeated'
  | 'eligible_low_health'
  | 'battle_not_completed'
  | 'not_pvp'
  | 'insufficient_rounds'
  | 'healthy_finish'
  | 'active_injury'
  | 'mortality_restriction'
  | 'pair_cooldown';

export interface PvpInjuryRollInput {
  readonly mode: 'pvp' | 'pve';
  readonly completed: boolean;
  readonly roundsCompleted: number;
  readonly defeated: boolean;
  readonly finalHealth: number;
  readonly maximumHealth: number;
  readonly hasActiveInjury: boolean;
  readonly mortalityStable: boolean;
  readonly pairCooldownEligible: boolean;
  readonly hasPermanentWound: boolean;
  readonly injuryRollPermille: number;
  readonly permanentRollPermille: number;
  readonly rules: PvpInjuryRules;
}

export interface PvpInjuryRollResult {
  readonly eligibilityReason: PvpInjuryEligibilityReason;
  readonly eligible: boolean;
  readonly injuryChancePermille: number;
  readonly injuryRollPermille: number;
  readonly injuryApplied: boolean;
  readonly permanentChancePermille: number;
  readonly permanentRollPermille: number;
  readonly permanentApplied: boolean;
}

export interface CombatStatValues {
  readonly maximumHealth: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
}

function assertEpoch(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new DomainInvariantError('injury.invalid_timestamp', `${label} must be a valid epoch`);
  }
}

function assertRoll(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0 || value > 999) {
    throw new DomainInvariantError('injury.invalid_roll', `${label} must be between 0 and 999`);
  }
}

function assertInjuryDefinition(definition: InjuryDefinition): void {
  if (!/^injury\.[a-z0-9_.-]+$/.test(definition.key)) {
    throw new DomainInvariantError('injury.invalid_key', `Invalid injury key: ${definition.key}`);
  }
  if (definition.eligibleBodyRegions.length === 0 || definition.treatmentKeys.length === 0) {
    throw new DomainInvariantError(
      'injury.invalid_definition',
      'Injuries require body regions and at least one treatment',
    );
  }
}

function assertTreatmentDefinition(definition: InjuryTreatmentDefinition): void {
  if (!/^injury_treatment\.[a-z0-9_.-]+$/.test(definition.key)) {
    throw new DomainInvariantError(
      'injury.treatment.invalid_key',
      `Invalid injury treatment key: ${definition.key}`,
    );
  }
  if (!Number.isInteger(definition.recoverySeconds) || definition.recoverySeconds < 0) {
    throw new DomainInvariantError(
      'injury.treatment.invalid_duration',
      'Injury recovery duration must be a non-negative integer',
    );
  }
}

export function createHealthyPartnerInjurySnapshot(): PartnerInjurySnapshot {
  return Object.freeze({
    status: 'healthy',
    injuryKey: null,
    severity: null,
    bodyRegion: null,
    sourceKind: null,
    sourceRef: null,
    startedAt: null,
    treatmentKey: null,
    treatmentStartedAt: null,
    recoveryReadyAt: null,
    permanentCandidate: false,
    revision: 0,
  });
}

export function applyPartnerInjury(
  snapshot: PartnerInjurySnapshot,
  definition: InjuryDefinition,
  bodyRegion: InjuryBodyRegion,
  sourceKind: string,
  sourceRef: string,
  permanentCandidate: boolean,
  now: number,
): PartnerInjurySnapshot {
  assertEpoch(now, 'Injury start');
  assertInjuryDefinition(definition);
  if (snapshot.status !== 'healthy') {
    throw new DomainInvariantError(
      'injury.already_active',
      'The partner already has an active injury',
    );
  }
  if (!definition.eligibleBodyRegions.includes(bodyRegion)) {
    throw new DomainInvariantError(
      'injury.body_region_ineligible',
      'The selected body region is not compatible with this injury',
    );
  }
  return Object.freeze({
    status: 'untreated',
    injuryKey: definition.key,
    severity: definition.severity,
    bodyRegion,
    sourceKind,
    sourceRef,
    startedAt: now,
    treatmentKey: null,
    treatmentStartedAt: null,
    recoveryReadyAt: null,
    permanentCandidate,
    revision: snapshot.revision + 1,
  });
}

export function beginInjuryTreatment(
  snapshot: PartnerInjurySnapshot,
  injury: InjuryDefinition,
  treatment: InjuryTreatmentDefinition,
  now: number,
): PartnerInjurySnapshot {
  assertEpoch(now, 'Injury treatment start');
  assertInjuryDefinition(injury);
  assertTreatmentDefinition(treatment);
  if (snapshot.status !== 'untreated' || snapshot.injuryKey === null) {
    throw new DomainInvariantError(
      'injury.treatment.no_active_injury',
      'The partner has no untreated injury',
    );
  }
  if (
    snapshot.injuryKey !== injury.key ||
    !injury.treatmentKeys.includes(treatment.key) ||
    !treatment.eligibleInjuryKeys.includes(injury.key)
  ) {
    throw new DomainInvariantError(
      'injury.treatment.ineligible',
      'The selected treatment does not apply to this injury',
    );
  }
  return Object.freeze({
    ...snapshot,
    status: 'recovering',
    treatmentKey: treatment.key,
    treatmentStartedAt: now,
    recoveryReadyAt: now + treatment.recoverySeconds * 1000,
    revision: snapshot.revision + 1,
  });
}

export function reconcilePartnerInjury(
  snapshot: PartnerInjurySnapshot,
  definition: InjuryDefinition | null,
  now: number,
): InjuryReconciliation {
  assertEpoch(now, 'Injury reconciliation');
  if (
    snapshot.status !== 'recovering' ||
    snapshot.recoveryReadyAt === null ||
    now < snapshot.recoveryReadyAt
  ) {
    return Object.freeze({ snapshot, recovered: false, permanentWoundKey: null });
  }
  const permanentWoundKey = snapshot.permanentCandidate
    ? (definition?.permanentWoundKey ?? null)
    : null;
  return Object.freeze({
    snapshot: Object.freeze({
      ...createHealthyPartnerInjurySnapshot(),
      revision: snapshot.revision + 1,
    }),
    recovered: true,
    permanentWoundKey,
  });
}

export function assertInjuryActionAllowed(
  snapshot: PartnerInjurySnapshot,
  definition: InjuryDefinition | null,
  action: InjuryAction,
): void {
  if (snapshot.status === 'healthy') return;
  if (definition?.blockedActions.includes(action)) {
    throw new DomainInvariantError(
      'injury.action_restricted',
      `Action ${action} is unavailable while ${definition.key} is active`,
    );
  }
}

function invalidRollResult(
  reason: PvpInjuryEligibilityReason,
  input: PvpInjuryRollInput,
): PvpInjuryRollResult {
  return Object.freeze({
    eligibilityReason: reason,
    eligible: false,
    injuryChancePermille: 0,
    injuryRollPermille: input.injuryRollPermille,
    injuryApplied: false,
    permanentChancePermille: 0,
    permanentRollPermille: input.permanentRollPermille,
    permanentApplied: false,
  });
}

export function resolvePvpInjuryRoll(input: PvpInjuryRollInput): PvpInjuryRollResult {
  assertRoll(input.injuryRollPermille, 'Injury roll');
  assertRoll(input.permanentRollPermille, 'Permanent-wound roll');
  if (input.mode !== 'pvp') return invalidRollResult('not_pvp', input);
  if (!input.completed) return invalidRollResult('battle_not_completed', input);
  if (input.roundsCompleted < input.rules.minimumRounds) {
    return invalidRollResult('insufficient_rounds', input);
  }
  if (input.hasActiveInjury) return invalidRollResult('active_injury', input);
  if (!input.mortalityStable) return invalidRollResult('mortality_restriction', input);
  if (!input.pairCooldownEligible) return invalidRollResult('pair_cooldown', input);
  if (!Number.isInteger(input.maximumHealth) || input.maximumHealth <= 0) {
    throw new DomainInvariantError('injury.invalid_health', 'Maximum health must be positive');
  }
  const healthPermille = Math.floor((Math.max(0, input.finalHealth) * 1000) / input.maximumHealth);
  let eligibilityReason: PvpInjuryEligibilityReason;
  let injuryChancePermille: number;
  if (input.defeated) {
    eligibilityReason = 'eligible_defeated';
    injuryChancePermille = input.rules.defeatedChancePermille;
  } else if (healthPermille <= input.rules.lowHealthThresholdPermille) {
    eligibilityReason = 'eligible_low_health';
    injuryChancePermille = input.rules.lowHealthChancePermille;
  } else return invalidRollResult('healthy_finish', input);
  const injuryApplied = input.injuryRollPermille < injuryChancePermille;
  const permanentChancePermille =
    injuryApplied && input.defeated && !input.hasPermanentWound
      ? input.rules.permanentChanceWithinInjuryPermille
      : 0;
  const permanentApplied =
    permanentChancePermille > 0 && input.permanentRollPermille < permanentChancePermille;
  return Object.freeze({
    eligibilityReason,
    eligible: true,
    injuryChancePermille,
    injuryRollPermille: input.injuryRollPermille,
    injuryApplied,
    permanentChancePermille,
    permanentRollPermille: input.permanentRollPermille,
    permanentApplied,
  });
}

export function stableHash32(value: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function deterministicPermilleRoll(value: string): number {
  return stableHash32(value) % 1000;
}

export function deterministicIndex(value: string, length: number): number {
  if (!Number.isInteger(length) || length <= 0) {
    throw new DomainInvariantError(
      'injury.invalid_selection_length',
      'Selection length must be positive',
    );
  }
  return stableHash32(value) % length;
}

export function applyPermanentWoundModifier(
  stats: CombatStatValues,
  wound: PermanentWoundDefinition | null,
): CombatStatValues {
  if (!wound) return Object.freeze({ ...stats });
  if (
    !Number.isInteger(wound.multiplierMilli) ||
    wound.multiplierMilli < 1 ||
    wound.multiplierMilli > 1000
  ) {
    throw new DomainInvariantError(
      'injury.permanent_wound.invalid_multiplier',
      'Permanent-wound multiplier must be between 1 and 1000',
    );
  }
  const adjusted = Math.max(1, Math.floor((stats[wound.stat] * wound.multiplierMilli) / 1000));
  return Object.freeze({ ...stats, [wound.stat]: adjusted });
}
