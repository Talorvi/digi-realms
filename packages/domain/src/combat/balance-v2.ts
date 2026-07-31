import { DomainInvariantError } from '../common/errors.js';

export const GLOBAL_COMBAT_BALANCE_V2 = 'global_balance_v2' as const;

export interface CombatBalanceV2Rules {
  readonly model: typeof GLOBAL_COMBAT_BALANCE_V2;
  readonly defenceConstant: number;
  readonly minimumDamagePermille: number;
  readonly pressureStartRound: number;
  readonly pressureDamageStepPermille: number;
  readonly pressureDamageMaximumPermille: number;
  readonly pressureRecoveryStepPermille: number;
  readonly pressureRecoveryMinimumPermille: number;
  readonly barrierCapBasisPoints: number;
  readonly barrierDecayPermille: number;
}

export type CombatTrainingStatKey = 'vitality' | 'power' | 'guard' | 'agility' | 'focus';

export interface CombatTrainingProgressEntry {
  readonly drillKey: string;
  readonly progressUnits: number;
}

export interface CombatTrainingStats {
  readonly vitality: number;
  readonly power: number;
  readonly guard: number;
  readonly agility: number;
  readonly focus: number;
  readonly score: number;
  readonly rawBudgetUsed: number;
  readonly effectiveBudgetUsed: number;
}

export interface CombatStatProfile {
  readonly maximumHealth: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
}

export interface TrainedCombatStatProfile extends CombatStatProfile {
  readonly accuracyBonusBasisPoints: number;
  readonly statusChanceBonusBasisPoints: number;
  readonly statusResistanceBasisPoints: number;
  readonly trainingScore: number;
}

const TRAINING_POINTS_PER_PROGRESS_UNIT = 5;
const FULL_VALUE_BUDGET = 250;
const DIMINISHED_VALUE_BUDGET = 350;

const trainingWeightsByDrill: Readonly<
  Record<string, Readonly<Partial<Record<CombatTrainingStatKey, number>>>>
> = Object.freeze({
  'training.signal_chase': Object.freeze({ agility: 0.75, focus: 0.25 }),
  'training.pulse_focus': Object.freeze({ focus: 1 }),
  'training.overclock_sprint': Object.freeze({ agility: 0.75, power: 0.25 }),
  'training.guardian_intercept': Object.freeze({ guard: 0.65, agility: 0.35 }),
  'training.pressure_endurance': Object.freeze({ vitality: 0.6, guard: 0.4 }),
  'training.threat_identification': Object.freeze({ focus: 0.75, agility: 0.25 }),
  'training.rhythm_vent': Object.freeze({ agility: 0.55, power: 0.45 }),
  'training.controlled_impact': Object.freeze({ power: 0.75, guard: 0.25 }),
  'training.crosswind_balance': Object.freeze({ agility: 0.65, focus: 0.35 }),
  'training.perimeter_coordination': Object.freeze({ guard: 0.5, focus: 0.3, agility: 0.2 }),
  'training.precision_release': Object.freeze({ power: 0.6, focus: 0.4 }),
  'training.restorative_weaving': Object.freeze({ focus: 0.55, vitality: 0.45 }),
});

function fail(code: string, message: string): never {
  throw new DomainInvariantError(code, message);
}

function assertIntegerInRange(
  value: number,
  minimum: number,
  maximum: number,
  code: string,
  label: string,
): void {
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    fail(code, `${label} must be an integer between ${minimum} and ${maximum}`);
  }
}

export function validateCombatBalanceV2Rules(rules: CombatBalanceV2Rules): void {
  if (rules.model !== GLOBAL_COMBAT_BALANCE_V2) {
    fail('combat.balance.invalid_model', 'Unsupported combat balance model');
  }
  assertIntegerInRange(
    rules.defenceConstant,
    1,
    100_000,
    'combat.balance.invalid_defence_constant',
    'defenceConstant',
  );
  assertIntegerInRange(
    rules.minimumDamagePermille,
    1,
    1000,
    'combat.balance.invalid_minimum_damage',
    'minimumDamagePermille',
  );
  assertIntegerInRange(
    rules.pressureStartRound,
    1,
    100,
    'combat.balance.invalid_pressure_round',
    'pressureStartRound',
  );
  assertIntegerInRange(
    rules.pressureDamageStepPermille,
    0,
    1000,
    'combat.balance.invalid_pressure_damage',
    'pressureDamageStepPermille',
  );
  assertIntegerInRange(
    rules.pressureDamageMaximumPermille,
    1000,
    5000,
    'combat.balance.invalid_pressure_damage',
    'pressureDamageMaximumPermille',
  );
  assertIntegerInRange(
    rules.pressureRecoveryStepPermille,
    0,
    1000,
    'combat.balance.invalid_pressure_recovery',
    'pressureRecoveryStepPermille',
  );
  assertIntegerInRange(
    rules.pressureRecoveryMinimumPermille,
    0,
    1000,
    'combat.balance.invalid_pressure_recovery',
    'pressureRecoveryMinimumPermille',
  );
  assertIntegerInRange(
    rules.barrierCapBasisPoints,
    1,
    10_000,
    'combat.balance.invalid_barrier_cap',
    'barrierCapBasisPoints',
  );
  assertIntegerInRange(
    rules.barrierDecayPermille,
    0,
    1000,
    'combat.balance.invalid_barrier_decay',
    'barrierDecayPermille',
  );
}

function pressureSteps(rules: CombatBalanceV2Rules, round: number): number {
  return round < rules.pressureStartRound ? 0 : round - rules.pressureStartRound + 1;
}

export function combatDamageMultiplierPermille(rules: CombatBalanceV2Rules, round: number): number {
  const multiplier = 1000 + pressureSteps(rules, round) * rules.pressureDamageStepPermille;
  return Math.min(rules.pressureDamageMaximumPermille, multiplier);
}

export function combatRecoveryMultiplierPermille(
  rules: CombatBalanceV2Rules,
  round: number,
): number {
  const multiplier = 1000 - pressureSteps(rules, round) * rules.pressureRecoveryStepPermille;
  return Math.max(rules.pressureRecoveryMinimumPermille, multiplier);
}

export function mitigateCombatDamageV2(
  rawDamage: number,
  defence: number,
  round: number,
  rules: CombatBalanceV2Rules,
): number {
  validateCombatBalanceV2Rules(rules);
  if (!Number.isFinite(rawDamage) || rawDamage <= 0) return 1;
  const normalizedRawDamage = Math.floor(rawDamage);
  const normalizedDefence = Math.max(0, Math.floor(defence));
  const diminishingDamage = Math.floor(
    (normalizedRawDamage * rules.defenceConstant) / (rules.defenceConstant + normalizedDefence),
  );
  const minimumDamage = Math.max(
    1,
    Math.floor((normalizedRawDamage * rules.minimumDamagePermille) / 1000),
  );
  const defendedDamage = Math.max(minimumDamage, diminishingDamage);
  return Math.max(
    1,
    Math.floor((defendedDamage * combatDamageMultiplierPermille(rules, round)) / 1000),
  );
}

export function scaleCombatRecoveryV2(
  amount: number,
  round: number,
  rules: CombatBalanceV2Rules,
): number {
  validateCombatBalanceV2Rules(rules);
  return Math.max(
    0,
    Math.floor((Math.max(0, amount) * combatRecoveryMultiplierPermille(rules, round)) / 1000),
  );
}

export function combatBarrierCapV2(
  maximumHealth: number,
  globalMaximumBarrier: number,
  rules: CombatBalanceV2Rules,
): number {
  validateCombatBalanceV2Rules(rules);
  return Math.min(
    globalMaximumBarrier,
    Math.max(1, Math.floor((maximumHealth * rules.barrierCapBasisPoints) / 10_000)),
  );
}

export function decayCombatBarrierV2(barrier: number, rules: CombatBalanceV2Rules): number {
  validateCombatBalanceV2Rules(rules);
  return Math.max(
    0,
    Math.floor((Math.max(0, barrier) * (1000 - rules.barrierDecayPermille)) / 1000),
  );
}

export function decideDuelByRemainingHealth(
  left: Readonly<{ health: number; maximumHealth: number }>,
  right: Readonly<{ health: number; maximumHealth: number }>,
): 'left' | 'right' | null {
  const leftWeightedHealth = left.health * right.maximumHealth;
  const rightWeightedHealth = right.health * left.maximumHealth;
  if (leftWeightedHealth > rightWeightedHealth) return 'left';
  if (rightWeightedHealth > leftWeightedHealth) return 'right';
  return null;
}

function budgetMultiplier(rawBudgetUsed: number): number {
  if (rawBudgetUsed < FULL_VALUE_BUDGET) return 1;
  if (rawBudgetUsed < DIMINISHED_VALUE_BUDGET) return 0.5;
  return 0;
}

export function deriveCombatTrainingStats(
  entries: readonly CombatTrainingProgressEntry[],
): CombatTrainingStats {
  const values: Record<CombatTrainingStatKey, number> = {
    vitality: 0,
    power: 0,
    guard: 0,
    agility: 0,
    focus: 0,
  };
  let rawBudgetUsed = 0;
  let effectiveBudgetUsed = 0;

  for (const entry of entries) {
    if (!Number.isInteger(entry.progressUnits) || entry.progressUnits <= 0) continue;
    const weights = trainingWeightsByDrill[entry.drillKey];
    if (!weights) continue;
    for (let unit = 0; unit < entry.progressUnits; unit += 1) {
      const multiplier = budgetMultiplier(rawBudgetUsed);
      rawBudgetUsed += TRAINING_POINTS_PER_PROGRESS_UNIT;
      if (multiplier === 0) continue;
      const effectivePoints = TRAINING_POINTS_PER_PROGRESS_UNIT * multiplier;
      effectiveBudgetUsed += effectivePoints;
      for (const statKey of Object.keys(weights) as CombatTrainingStatKey[]) {
        values[statKey] += effectivePoints * (weights[statKey] ?? 0);
      }
    }
  }

  const rounded = Object.fromEntries(
    (Object.keys(values) as CombatTrainingStatKey[]).map((statKey) => [
      statKey,
      Math.min(100, Math.round(values[statKey])),
    ]),
  ) as Record<CombatTrainingStatKey, number>;
  const score = Math.round(
    (rounded.vitality + rounded.power + rounded.guard + rounded.agility + rounded.focus) / 5,
  );
  return Object.freeze({
    ...rounded,
    score,
    rawBudgetUsed,
    effectiveBudgetUsed: Math.round(effectiveBudgetUsed),
  });
}

function applyBasisPointBonus(value: number, bonusBasisPoints: number): number {
  return Math.max(1, Math.round((value * (10_000 + bonusBasisPoints)) / 10_000));
}

export function applyCombatTrainingToProfile(
  profile: CombatStatProfile,
  training: CombatTrainingStats,
): TrainedCombatStatProfile {
  return Object.freeze({
    maximumHealth: applyBasisPointBonus(profile.maximumHealth, training.vitality * 20),
    attack: applyBasisPointBonus(profile.attack, training.power * 25),
    defence: applyBasisPointBonus(profile.defence, training.guard * 30),
    speed: applyBasisPointBonus(profile.speed, training.agility * 20),
    accuracyBonusBasisPoints: training.focus * 5,
    statusChanceBonusBasisPoints: training.focus * 5,
    statusResistanceBasisPoints: training.focus * 10,
    trainingScore: training.score,
  });
}

export function calculateCombatBattleRating(profile: CombatStatProfile): number {
  const offence = profile.attack * 55 + profile.speed * 20;
  const defence = profile.maximumHealth * 25 + profile.defence * 75;
  return Math.round((offence * 55 + defence * 45) / 10_000);
}
