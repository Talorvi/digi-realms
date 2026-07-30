import { DomainInvariantError } from '../common/errors.js';

export const higherEvolutionMinimumCurrentFormBattles = 15;

export type PartnerBattleOutcome = 'win' | 'loss' | 'draw';
export type HigherEvolutionBattleBand =
  'insufficient_battles' | 'blocked' | 'possible' | 'elevated' | 'guaranteed';

export interface PartnerBattleRecordSnapshot {
  readonly formSequence: number;
  readonly currentFormBattles: number;
  readonly currentFormWins: number;
  readonly currentFormLosses: number;
  readonly currentFormDraws: number;
  readonly lifetimeBattles: number;
  readonly lifetimeWins: number;
  readonly lifetimeLosses: number;
  readonly lifetimeDraws: number;
}

export interface HigherEvolutionBattleAssessment {
  readonly minimumCurrentFormBattles: number;
  readonly currentFormBattlesReady: boolean;
  readonly lifetimeWinRatioPermille: number;
  readonly band: HigherEvolutionBattleBand;
  readonly chancePermille: number;
}

export type HigherEvolutionBattleRollOutcome = 'blocked' | 'succeeded' | 'failed';

export interface HigherEvolutionBattleRollResolution {
  readonly outcome: HigherEvolutionBattleRollOutcome;
  readonly chancePermille: number;
  readonly rollPermille: number | null;
  readonly succeeded: boolean;
}

function assertCount(value: number, name: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new DomainInvariantError(
      'battle_record.invalid_count',
      `${name} must be a non-negative integer`,
    );
  }
}

function assertSnapshot(snapshot: PartnerBattleRecordSnapshot): void {
  assertCount(snapshot.formSequence, 'Form sequence');
  assertCount(snapshot.currentFormBattles, 'Current-form battles');
  assertCount(snapshot.currentFormWins, 'Current-form wins');
  assertCount(snapshot.currentFormLosses, 'Current-form losses');
  assertCount(snapshot.currentFormDraws, 'Current-form draws');
  assertCount(snapshot.lifetimeBattles, 'Lifetime battles');
  assertCount(snapshot.lifetimeWins, 'Lifetime wins');
  assertCount(snapshot.lifetimeLosses, 'Lifetime losses');
  assertCount(snapshot.lifetimeDraws, 'Lifetime draws');
  if (
    snapshot.currentFormWins + snapshot.currentFormLosses + snapshot.currentFormDraws !==
    snapshot.currentFormBattles
  ) {
    throw new DomainInvariantError(
      'battle_record.current_form_total_mismatch',
      'Current-form battle outcomes do not match the battle total',
    );
  }
  if (
    snapshot.lifetimeWins + snapshot.lifetimeLosses + snapshot.lifetimeDraws !==
    snapshot.lifetimeBattles
  ) {
    throw new DomainInvariantError(
      'battle_record.lifetime_total_mismatch',
      'Lifetime battle outcomes do not match the battle total',
    );
  }
  if (snapshot.currentFormBattles > snapshot.lifetimeBattles) {
    throw new DomainInvariantError(
      'battle_record.current_form_exceeds_lifetime',
      'Current-form battles cannot exceed lifetime battles',
    );
  }
}

export function createPartnerBattleRecord(formSequence: number): PartnerBattleRecordSnapshot {
  const snapshot = Object.freeze({
    formSequence,
    currentFormBattles: 0,
    currentFormWins: 0,
    currentFormLosses: 0,
    currentFormDraws: 0,
    lifetimeBattles: 0,
    lifetimeWins: 0,
    lifetimeLosses: 0,
    lifetimeDraws: 0,
  });
  assertSnapshot(snapshot);
  return snapshot;
}

export function enterBattleRecordForm(
  snapshot: PartnerBattleRecordSnapshot,
  formSequence: number,
): PartnerBattleRecordSnapshot {
  assertSnapshot(snapshot);
  assertCount(formSequence, 'Form sequence');
  if (snapshot.formSequence === formSequence) return snapshot;
  if (formSequence < snapshot.formSequence) {
    throw new DomainInvariantError(
      'battle_record.form_sequence_regressed',
      'Battle-record form sequence cannot move backwards',
    );
  }
  return Object.freeze({
    ...snapshot,
    formSequence,
    currentFormBattles: 0,
    currentFormWins: 0,
    currentFormLosses: 0,
    currentFormDraws: 0,
  });
}

export function recordPartnerBattleOutcome(
  snapshot: PartnerBattleRecordSnapshot,
  outcome: PartnerBattleOutcome,
): PartnerBattleRecordSnapshot {
  assertSnapshot(snapshot);
  if (outcome !== 'win' && outcome !== 'loss' && outcome !== 'draw') {
    throw new DomainInvariantError('battle_record.outcome_invalid', 'Battle outcome is invalid');
  }
  const next = Object.freeze({
    ...snapshot,
    currentFormBattles: snapshot.currentFormBattles + 1,
    currentFormWins: snapshot.currentFormWins + Number(outcome === 'win'),
    currentFormLosses: snapshot.currentFormLosses + Number(outcome === 'loss'),
    currentFormDraws: snapshot.currentFormDraws + Number(outcome === 'draw'),
    lifetimeBattles: snapshot.lifetimeBattles + 1,
    lifetimeWins: snapshot.lifetimeWins + Number(outcome === 'win'),
    lifetimeLosses: snapshot.lifetimeLosses + Number(outcome === 'loss'),
    lifetimeDraws: snapshot.lifetimeDraws + Number(outcome === 'draw'),
  });
  assertSnapshot(next);
  return next;
}

export function partnerLifetimeWinRatioPermille(snapshot: PartnerBattleRecordSnapshot): number {
  assertSnapshot(snapshot);
  if (snapshot.lifetimeBattles === 0) return 0;
  return Math.floor((snapshot.lifetimeWins * 1_000) / snapshot.lifetimeBattles);
}

export function assessHigherEvolutionBattleRecord(
  snapshot: PartnerBattleRecordSnapshot,
  minimumCurrentFormBattles = higherEvolutionMinimumCurrentFormBattles,
): HigherEvolutionBattleAssessment {
  assertSnapshot(snapshot);
  if (!Number.isSafeInteger(minimumCurrentFormBattles) || minimumCurrentFormBattles < 1) {
    throw new DomainInvariantError(
      'battle_record.minimum_invalid',
      'Higher-evolution battle minimum must be a positive integer',
    );
  }
  const lifetimeWinRatioPermille = partnerLifetimeWinRatioPermille(snapshot);
  if (snapshot.currentFormBattles < minimumCurrentFormBattles) {
    return Object.freeze({
      minimumCurrentFormBattles,
      currentFormBattlesReady: false,
      lifetimeWinRatioPermille,
      band: 'insufficient_battles' as const,
      chancePermille: 0,
    });
  }
  if (lifetimeWinRatioPermille >= 800) {
    return Object.freeze({
      minimumCurrentFormBattles,
      currentFormBattlesReady: true,
      lifetimeWinRatioPermille,
      band: 'guaranteed' as const,
      chancePermille: 1_000,
    });
  }
  if (lifetimeWinRatioPermille >= 700) {
    return Object.freeze({
      minimumCurrentFormBattles,
      currentFormBattlesReady: true,
      lifetimeWinRatioPermille,
      band: 'elevated' as const,
      chancePermille: 700,
    });
  }
  if (lifetimeWinRatioPermille >= 400) {
    return Object.freeze({
      minimumCurrentFormBattles,
      currentFormBattlesReady: true,
      lifetimeWinRatioPermille,
      band: 'possible' as const,
      chancePermille: 400,
    });
  }
  return Object.freeze({
    minimumCurrentFormBattles,
    currentFormBattlesReady: true,
    lifetimeWinRatioPermille,
    band: 'blocked' as const,
    chancePermille: 0,
  });
}

export function resolveHigherEvolutionBattleRoll(
  assessment: HigherEvolutionBattleAssessment,
  rollPermille: number | null,
): HigherEvolutionBattleRollResolution {
  if (
    !Number.isSafeInteger(assessment.chancePermille) ||
    assessment.chancePermille < 0 ||
    assessment.chancePermille > 1_000
  ) {
    throw new DomainInvariantError(
      'battle_record.chance_invalid',
      'Higher-evolution chance must be between 0 and 1000 permille',
    );
  }
  if (assessment.chancePermille === 0) {
    if (rollPermille !== null) {
      throw new DomainInvariantError(
        'battle_record.roll_unexpected',
        'A blocked higher-evolution band must not consume a random roll',
      );
    }
    return Object.freeze({
      outcome: 'blocked' as const,
      chancePermille: 0,
      rollPermille: null,
      succeeded: false,
    });
  }
  if (assessment.chancePermille === 1_000) {
    if (rollPermille !== null) {
      throw new DomainInvariantError(
        'battle_record.roll_unexpected',
        'A guaranteed higher-evolution band must not consume a random roll',
      );
    }
    return Object.freeze({
      outcome: 'succeeded' as const,
      chancePermille: 1_000,
      rollPermille: null,
      succeeded: true,
    });
  }
  if (
    rollPermille === null ||
    !Number.isSafeInteger(rollPermille) ||
    rollPermille < 0 ||
    rollPermille > 999
  ) {
    throw new DomainInvariantError(
      'battle_record.roll_invalid',
      'A probabilistic higher-evolution band requires a roll between 0 and 999',
    );
  }
  const succeeded = rollPermille < assessment.chancePermille;
  return Object.freeze({
    outcome: succeeded ? ('succeeded' as const) : ('failed' as const),
    chancePermille: assessment.chancePermille,
    rollPermille,
    succeeded,
  });
}
