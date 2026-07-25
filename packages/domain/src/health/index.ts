import { DomainInvariantError } from '../common/errors.js';

export type PartnerHealthStatus = 'healthy' | 'condition' | 'recovering';
export type PersistentHealthAction = 'feed' | 'train' | 'clean' | 'sleep' | 'wake' | 'battle';

export interface HealthConditionDefinition {
  readonly key: string;
  readonly severity: 'mild' | 'moderate' | 'severe';
  readonly initialSeverity: number;
  readonly maximumSeverity: number;
  readonly blockedActions: readonly PersistentHealthAction[];
}

export interface HealthTreatmentDefinition {
  readonly key: string;
  readonly eligibleConditionKeys: readonly string[];
  readonly recoverySeconds: number;
}

export interface PartnerHealthSnapshot {
  readonly status: PartnerHealthStatus;
  readonly conditionKey: string | null;
  readonly severity: number;
  readonly conditionStartedAt: number | null;
  readonly treatmentKey: string | null;
  readonly treatmentStartedAt: number | null;
  readonly recoveryReadyAt: number | null;
  readonly revision: number;
}

export interface HealthReconciliation {
  readonly snapshot: PartnerHealthSnapshot;
  readonly recovered: boolean;
}

function assertEpoch(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new DomainInvariantError('health.invalid_timestamp', `${label} must be a valid epoch`);
  }
}

function assertConditionDefinition(condition: HealthConditionDefinition): void {
  if (!/^health_condition\.[a-z0-9_.-]+$/.test(condition.key)) {
    throw new DomainInvariantError(
      'health.condition.invalid_key',
      `Invalid health condition key: ${condition.key}`,
    );
  }
  if (
    !Number.isInteger(condition.initialSeverity) ||
    condition.initialSeverity <= 0 ||
    !Number.isInteger(condition.maximumSeverity) ||
    condition.maximumSeverity < condition.initialSeverity
  ) {
    throw new DomainInvariantError(
      'health.condition.invalid_severity',
      'Condition severity bounds must be positive integers',
    );
  }
  if (new Set(condition.blockedActions).size !== condition.blockedActions.length) {
    throw new DomainInvariantError(
      'health.condition.duplicate_blocked_action',
      'Condition blocked actions must be unique',
    );
  }
}

function assertTreatmentDefinition(treatment: HealthTreatmentDefinition): void {
  if (!/^treatment\.[a-z0-9_.-]+$/.test(treatment.key)) {
    throw new DomainInvariantError(
      'health.treatment.invalid_key',
      `Invalid treatment key: ${treatment.key}`,
    );
  }
  if (
    !Number.isInteger(treatment.recoverySeconds) ||
    treatment.recoverySeconds < 0 ||
    treatment.eligibleConditionKeys.length === 0
  ) {
    throw new DomainInvariantError(
      'health.treatment.invalid_definition',
      'Treatment requires eligible conditions and a non-negative recovery duration',
    );
  }
}

export function createHealthyPartnerHealthSnapshot(): PartnerHealthSnapshot {
  return Object.freeze({
    status: 'healthy',
    conditionKey: null,
    severity: 0,
    conditionStartedAt: null,
    treatmentKey: null,
    treatmentStartedAt: null,
    recoveryReadyAt: null,
    revision: 0,
  });
}

export function applyHealthCondition(
  snapshot: PartnerHealthSnapshot,
  condition: HealthConditionDefinition,
  now: number,
): PartnerHealthSnapshot {
  assertEpoch(now, 'Condition start');
  assertConditionDefinition(condition);
  if (snapshot.status !== 'healthy') {
    throw new DomainInvariantError(
      'health.condition.already_active',
      'The partner already has an active health condition',
    );
  }
  return Object.freeze({
    status: 'condition',
    conditionKey: condition.key,
    severity: condition.initialSeverity,
    conditionStartedAt: now,
    treatmentKey: null,
    treatmentStartedAt: null,
    recoveryReadyAt: null,
    revision: snapshot.revision + 1,
  });
}

export function beginHealthTreatment(
  snapshot: PartnerHealthSnapshot,
  treatment: HealthTreatmentDefinition,
  now: number,
): PartnerHealthSnapshot {
  assertEpoch(now, 'Treatment start');
  assertTreatmentDefinition(treatment);
  if (snapshot.status !== 'condition' || snapshot.conditionKey === null) {
    throw new DomainInvariantError(
      'health.treatment.no_active_condition',
      'The partner has no untreated health condition',
    );
  }
  if (!treatment.eligibleConditionKeys.includes(snapshot.conditionKey)) {
    throw new DomainInvariantError(
      'health.treatment.ineligible',
      'The selected treatment does not apply to this condition',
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

export function reconcilePartnerHealth(
  snapshot: PartnerHealthSnapshot,
  now: number,
): HealthReconciliation {
  assertEpoch(now, 'Health reconciliation');
  if (
    snapshot.status !== 'recovering' ||
    snapshot.recoveryReadyAt === null ||
    now < snapshot.recoveryReadyAt
  ) {
    return Object.freeze({ snapshot, recovered: false });
  }
  return Object.freeze({
    snapshot: Object.freeze({
      ...createHealthyPartnerHealthSnapshot(),
      revision: snapshot.revision + 1,
    }),
    recovered: true,
  });
}

export function assertPersistentHealthActionAllowed(
  snapshot: PartnerHealthSnapshot,
  condition: HealthConditionDefinition | null,
  action: PersistentHealthAction,
): void {
  if (snapshot.status === 'healthy') return;
  if (snapshot.status === 'recovering' && action === 'train') {
    throw new DomainInvariantError(
      'health.action.recovery_restriction',
      'Training is unavailable while the partner is recovering',
    );
  }
  if (condition?.blockedActions.includes(action)) {
    throw new DomainInvariantError(
      'health.action.condition_restriction',
      `Action ${action} is unavailable while ${condition.key} is active`,
    );
  }
}
