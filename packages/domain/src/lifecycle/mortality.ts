import { DomainInvariantError } from '../common/errors.js';

export type PartnerLifeStage = 'young' | 'mature' | 'senior' | 'frail';
export type PartnerMortalityStatus = 'stable' | 'critical_pending_notice' | 'critical' | 'deceased';
export type PartnerMortalityCause =
  | 'mortality.natural_age'
  | 'mortality.care_mistakes'
  | 'mortality.frail_care_mistakes'
  | 'mortality.condition_episodes'
  | 'mortality.injury_episodes'
  | 'mortality.untreated_condition';

export interface MortalityRules {
  readonly matureAgeSeconds: number;
  readonly seniorAgeSeconds: number;
  readonly frailAgeSeconds: number;
  readonly naturalDeathAgeSeconds: number;
  readonly careMistakeThreshold: number;
  readonly frailCareMistakeThreshold: number;
  readonly conditionEpisodeThreshold: number;
  readonly injuryEpisodeThreshold: number;
  readonly untreatedConditionSeconds: number;
  readonly rescueNoticeMaximumSeconds: number;
  readonly rescueWindowSeconds: number;
  readonly rescueRequiredPoints: number;
  readonly rescueExtensionSeconds: number;
  readonly legacyMinimumFinalFormSeconds: number;
}
export interface PartnerMortalitySnapshot {
  readonly biologicalAgeMilliseconds: number;
  readonly biologicalAgeRemainder: number;
  readonly lifeStage: PartnerLifeStage;
  readonly mortalityStatus: PartnerMortalityStatus;
  readonly mortalityCause: PartnerMortalityCause | null;
  readonly criticalTriggeredAt: number | null;
  readonly noticeAcknowledgedAt: number | null;
  readonly rescueDeadlineAt: number | null;
  readonly absoluteDeadlineAt: number | null;
  readonly rescuePoints: number;
  readonly rescueCount: number;
  readonly careMistakeBaseline: number;
  readonly conditionEpisodeCount: number;
  readonly conditionEpisodeBaseline: number;
  readonly injuryEpisodeCount: number;
  readonly injuryEpisodeBaseline: number;
  readonly frailCareMistakeBaseline: number;
  readonly naturalDeathExtensionSeconds: number;
  readonly lastReconciledAt: number;
  readonly revision: number;
}

export interface MortalityTriggerInput {
  readonly snapshot: PartnerMortalitySnapshot;
  readonly rules: MortalityRules;
  readonly careMistakes: number;
  readonly untreatedConditionStartedAt: number | null;
  readonly now: number;
}

export interface RescueResult {
  readonly snapshot: PartnerMortalitySnapshot;
  readonly rescued: boolean;
}

export interface LegacyEligibilityInput {
  readonly finalFormEnteredAt: number;
  readonly diedAt: number;
  readonly minimumFinalFormSeconds: number;
}

function assertNonNegativeInteger(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new DomainInvariantError(
      'mortality.invalid_integer',
      `${label} must be a non-negative integer`,
    );
  }
}

function assertTimestamp(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new DomainInvariantError('mortality.invalid_timestamp', `${label} must be a valid epoch`);
  }
}

export function validateMortalityRules(rules: MortalityRules): MortalityRules {
  const ageThresholds = [
    rules.matureAgeSeconds,
    rules.seniorAgeSeconds,
    rules.frailAgeSeconds,
    rules.naturalDeathAgeSeconds,
  ];
  ageThresholds.forEach((value, index) =>
    assertNonNegativeInteger(value, `Age threshold ${index}`),
  );
  if (!(
    rules.matureAgeSeconds < rules.seniorAgeSeconds &&
    rules.seniorAgeSeconds < rules.frailAgeSeconds &&
    rules.frailAgeSeconds < rules.naturalDeathAgeSeconds
  )) {
    throw new DomainInvariantError(
      'mortality.invalid_age_thresholds',
      'Life-stage thresholds must be strictly increasing',
    );
  }
  for (const [label, value] of Object.entries({
    careMistakeThreshold: rules.careMistakeThreshold,
    frailCareMistakeThreshold: rules.frailCareMistakeThreshold,
    conditionEpisodeThreshold: rules.conditionEpisodeThreshold,
    injuryEpisodeThreshold: rules.injuryEpisodeThreshold,
    untreatedConditionSeconds: rules.untreatedConditionSeconds,
    rescueNoticeMaximumSeconds: rules.rescueNoticeMaximumSeconds,
    rescueWindowSeconds: rules.rescueWindowSeconds,
    rescueRequiredPoints: rules.rescueRequiredPoints,
    rescueExtensionSeconds: rules.rescueExtensionSeconds,
    legacyMinimumFinalFormSeconds: rules.legacyMinimumFinalFormSeconds,
  })) {
    assertNonNegativeInteger(value, label);
    if (value === 0) {
      throw new DomainInvariantError(
        'mortality.invalid_zero_rule',
        `${label} must be greater than zero`,
      );
    }
  }
  return Object.freeze({ ...rules });
}

export function resolvePartnerLifeStage(
  biologicalAgeMilliseconds: number,
  rules: MortalityRules,
): PartnerLifeStage {
  assertNonNegativeInteger(biologicalAgeMilliseconds, 'Biological age');
  validateMortalityRules(rules);
  const seconds = Math.floor(biologicalAgeMilliseconds / 1000);
  if (seconds >= rules.frailAgeSeconds) return 'frail';
  if (seconds >= rules.seniorAgeSeconds) return 'senior';
  if (seconds >= rules.matureAgeSeconds) return 'mature';
  return 'young';
}

export function createPartnerMortalitySnapshot(
  now: number,
  rules: MortalityRules,
): PartnerMortalitySnapshot {
  assertTimestamp(now, 'Lifecycle start');
  validateMortalityRules(rules);
  return Object.freeze({
    biologicalAgeMilliseconds: 0,
    biologicalAgeRemainder: 0,
    lifeStage: 'young',
    mortalityStatus: 'stable',
    mortalityCause: null,
    criticalTriggeredAt: null,
    noticeAcknowledgedAt: null,
    rescueDeadlineAt: null,
    absoluteDeadlineAt: null,
    rescuePoints: 0,
    rescueCount: 0,
    careMistakeBaseline: 0,
    conditionEpisodeCount: 0,
    conditionEpisodeBaseline: 0,
    injuryEpisodeCount: 0,
    injuryEpisodeBaseline: 0,
    frailCareMistakeBaseline: 0,
    naturalDeathExtensionSeconds: 0,
    lastReconciledAt: now,
    revision: 0,
  });
}

export function advancePartnerBiologicalAge(
  snapshot: PartnerMortalitySnapshot,
  now: number,
  biologicalAgeRateMilli: number,
  rules: MortalityRules,
): PartnerMortalitySnapshot {
  assertTimestamp(now, 'Lifecycle reconciliation');
  assertNonNegativeInteger(biologicalAgeRateMilli, 'Biological-age rate');
  if (biologicalAgeRateMilli > 10_000) {
    throw new DomainInvariantError(
      'mortality.invalid_age_rate',
      'Biological-age rate must not exceed 10000 milli',
    );
  }
  if (now < snapshot.lastReconciledAt) {
    throw new DomainInvariantError(
      'mortality.invalid_reconciliation_window',
      'Lifecycle reconciliation cannot move backwards',
    );
  }
  if (snapshot.mortalityStatus !== 'stable') {
    return snapshot.lastReconciledAt === now
      ? snapshot
      : Object.freeze({ ...snapshot, lastReconciledAt: now, revision: snapshot.revision + 1 });
  }
  const elapsedMilliseconds = now - snapshot.lastReconciledAt;
  const numerator = snapshot.biologicalAgeRemainder + elapsedMilliseconds * biologicalAgeRateMilli;
  const ageDelta = Math.floor(numerator / 1000);
  const biologicalAgeMilliseconds = snapshot.biologicalAgeMilliseconds + ageDelta;
  assertNonNegativeInteger(biologicalAgeMilliseconds, 'Biological age');
  const lifeStage = resolvePartnerLifeStage(biologicalAgeMilliseconds, rules);
  const frailCareMistakeBaseline =
    snapshot.lifeStage !== 'frail' && lifeStage === 'frail'
      ? -1
      : snapshot.frailCareMistakeBaseline;
  return Object.freeze({
    ...snapshot,
    biologicalAgeMilliseconds,
    biologicalAgeRemainder: numerator % 1000,
    lifeStage,
    frailCareMistakeBaseline,
    lastReconciledAt: now,
    revision: snapshot.revision + 1,
  });
}

export function recordConditionEpisode(
  snapshot: PartnerMortalitySnapshot,
): PartnerMortalitySnapshot {
  if (snapshot.mortalityStatus === 'deceased') return snapshot;
  return Object.freeze({
    ...snapshot,
    conditionEpisodeCount: snapshot.conditionEpisodeCount + 1,
    revision: snapshot.revision + 1,
  });
}

export function recordInjuryEpisode(snapshot: PartnerMortalitySnapshot): PartnerMortalitySnapshot {
  if (snapshot.mortalityStatus === 'deceased') return snapshot;
  return Object.freeze({
    ...snapshot,
    injuryEpisodeCount: snapshot.injuryEpisodeCount + 1,
    revision: snapshot.revision + 1,
  });
}

export function captureFrailCareMistakeBaseline(
  snapshot: PartnerMortalitySnapshot,
  careMistakes: number,
): PartnerMortalitySnapshot {
  assertNonNegativeInteger(careMistakes, 'Care mistakes');
  if (snapshot.lifeStage !== 'frail' || snapshot.frailCareMistakeBaseline >= 0) return snapshot;
  return Object.freeze({
    ...snapshot,
    frailCareMistakeBaseline: careMistakes,
    revision: snapshot.revision + 1,
  });
}

export function evaluateMortalityTrigger(
  input: MortalityTriggerInput,
): PartnerMortalityCause | null {
  const { snapshot, rules, now } = input;
  validateMortalityRules(rules);
  assertTimestamp(now, 'Mortality evaluation');
  assertNonNegativeInteger(input.careMistakes, 'Care mistakes');
  if (snapshot.mortalityStatus !== 'stable') return null;

  if (
    input.untreatedConditionStartedAt !== null &&
    now - input.untreatedConditionStartedAt >= rules.untreatedConditionSeconds * 1000
  ) {
    return 'mortality.untreated_condition';
  }
  if (
    snapshot.injuryEpisodeCount - snapshot.injuryEpisodeBaseline >=
    rules.injuryEpisodeThreshold
  ) {
    return 'mortality.injury_episodes';
  }
  if (
    snapshot.conditionEpisodeCount - snapshot.conditionEpisodeBaseline >=
    rules.conditionEpisodeThreshold
  ) {
    return 'mortality.condition_episodes';
  }
  if (
    snapshot.lifeStage === 'frail' &&
    snapshot.frailCareMistakeBaseline >= 0 &&
    input.careMistakes - snapshot.frailCareMistakeBaseline >= rules.frailCareMistakeThreshold
  ) {
    return 'mortality.frail_care_mistakes';
  }
  if (input.careMistakes - snapshot.careMistakeBaseline >= rules.careMistakeThreshold) {
    return 'mortality.care_mistakes';
  }
  const naturalDeathAt =
    (rules.naturalDeathAgeSeconds + snapshot.naturalDeathExtensionSeconds) * 1000;
  if (snapshot.biologicalAgeMilliseconds >= naturalDeathAt) {
    return 'mortality.natural_age';
  }
  return null;
}
export function enterCriticalMortalityState(
  snapshot: PartnerMortalitySnapshot,
  cause: PartnerMortalityCause,
  now: number,
  rules: MortalityRules,
): PartnerMortalitySnapshot {
  assertTimestamp(now, 'Critical trigger');
  validateMortalityRules(rules);
  if (snapshot.mortalityStatus !== 'stable') return snapshot;
  return Object.freeze({
    ...snapshot,
    mortalityStatus: 'critical_pending_notice',
    mortalityCause: cause,
    criticalTriggeredAt: now,
    noticeAcknowledgedAt: null,
    rescueDeadlineAt: null,
    absoluteDeadlineAt: now + rules.rescueNoticeMaximumSeconds * 1000,
    rescuePoints: 0,
    lastReconciledAt: now,
    revision: snapshot.revision + 1,
  });
}

export function acknowledgeCriticalNotice(
  snapshot: PartnerMortalitySnapshot,
  now: number,
  rules: MortalityRules,
): PartnerMortalitySnapshot {
  assertTimestamp(now, 'Critical notice acknowledgement');
  validateMortalityRules(rules);
  if (snapshot.mortalityStatus !== 'critical_pending_notice') {
    throw new DomainInvariantError(
      'mortality.notice.not_pending',
      'The partner has no pending critical notice',
    );
  }
  if (snapshot.absoluteDeadlineAt !== null && now >= snapshot.absoluteDeadlineAt) {
    return finalizePartnerDeath(snapshot, now);
  }
  return Object.freeze({
    ...snapshot,
    mortalityStatus: 'critical',
    noticeAcknowledgedAt: now,
    rescueDeadlineAt: Math.min(
      now + rules.rescueWindowSeconds * 1000,
      snapshot.absoluteDeadlineAt ?? Number.MAX_SAFE_INTEGER,
    ),
    revision: snapshot.revision + 1,
  });
}

export function addRescuePoints(
  snapshot: PartnerMortalitySnapshot,
  points: number,
  now: number,
  rules: MortalityRules,
): RescueResult {
  assertNonNegativeInteger(points, 'Rescue points');
  if (points === 0 || points > 20) {
    throw new DomainInvariantError(
      'mortality.rescue.invalid_batch',
      'A rescue input must contribute between 1 and 20 points',
    );
  }
  assertTimestamp(now, 'Rescue input');
  validateMortalityRules(rules);
  if (snapshot.mortalityStatus !== 'critical') {
    throw new DomainInvariantError(
      'mortality.rescue.not_active',
      'The partner is not in an active rescue window',
    );
  }
  if (snapshot.rescueDeadlineAt === null || now >= snapshot.rescueDeadlineAt) {
    return Object.freeze({ snapshot: finalizePartnerDeath(snapshot, now), rescued: false });
  }
  const rescuePoints = Math.min(rules.rescueRequiredPoints, snapshot.rescuePoints + points);
  if (rescuePoints < rules.rescueRequiredPoints) {
    return Object.freeze({
      snapshot: Object.freeze({
        ...snapshot,
        rescuePoints,
        revision: snapshot.revision + 1,
      }),
      rescued: false,
    });
  }
  return Object.freeze({
    snapshot: Object.freeze({
      ...snapshot,
      mortalityStatus: 'stable',
      mortalityCause: null,
      criticalTriggeredAt: null,
      noticeAcknowledgedAt: null,
      rescueDeadlineAt: null,
      absoluteDeadlineAt: null,
      rescuePoints: 0,
      rescueCount: snapshot.rescueCount + 1,
      naturalDeathExtensionSeconds:
        snapshot.naturalDeathExtensionSeconds + rules.rescueExtensionSeconds,
      lastReconciledAt: now,
      revision: snapshot.revision + 1,
    }),
    rescued: true,
  });
}

export function finalizePartnerDeath(
  snapshot: PartnerMortalitySnapshot,
  now: number,
): PartnerMortalitySnapshot {
  assertTimestamp(now, 'Death finalization');
  if (snapshot.mortalityStatus === 'deceased') return snapshot;
  if (snapshot.mortalityStatus === 'stable') {
    throw new DomainInvariantError(
      'mortality.death.not_critical',
      'A stable partner cannot be finalized as deceased',
    );
  }
  return Object.freeze({
    ...snapshot,
    mortalityStatus: 'deceased',
    rescueDeadlineAt: null,
    absoluteDeadlineAt: null,
    lastReconciledAt: now,
    revision: snapshot.revision + 1,
  });
}

export function reconcileMortalityDeadline(
  snapshot: PartnerMortalitySnapshot,
  now: number,
): PartnerMortalitySnapshot {
  assertTimestamp(now, 'Mortality deadline reconciliation');
  if (snapshot.mortalityStatus === 'critical_pending_notice') {
    return snapshot.absoluteDeadlineAt !== null && now >= snapshot.absoluteDeadlineAt
      ? finalizePartnerDeath(snapshot, now)
      : snapshot;
  }
  if (snapshot.mortalityStatus === 'critical') {
    return snapshot.rescueDeadlineAt !== null && now >= snapshot.rescueDeadlineAt
      ? finalizePartnerDeath(snapshot, now)
      : snapshot;
  }
  return snapshot;
}

export function legacyEggEligible(input: LegacyEligibilityInput): boolean {
  assertTimestamp(input.finalFormEnteredAt, 'Final form entry');
  assertTimestamp(input.diedAt, 'Death');
  assertNonNegativeInteger(input.minimumFinalFormSeconds, 'Legacy minimum final-form seconds');
  return (
    input.diedAt >= input.finalFormEnteredAt &&
    input.diedAt - input.finalFormEnteredAt >= input.minimumFinalFormSeconds * 1000
  );
}
