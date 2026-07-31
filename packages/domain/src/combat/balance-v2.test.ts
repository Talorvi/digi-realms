import { describe, expect, it } from 'vitest';

import {
  applyCombatTrainingToProfile,
  combatBarrierCapV2,
  combatDamageMultiplierPermille,
  combatRecoveryMultiplierPermille,
  decayCombatBarrierV2,
  decideDuelByRemainingHealth,
  deriveCombatTrainingStats,
  mitigateCombatDamageV2,
  type CombatBalanceV2Rules,
} from './balance-v2.js';

const rules: CombatBalanceV2Rules = {
  model: 'global_balance_v2',
  defenceConstant: 1000,
  minimumDamagePermille: 100,
  pressureStartRound: 11,
  pressureDamageStepPermille: 75,
  pressureDamageMaximumPermille: 1600,
  pressureRecoveryStepPermille: 70,
  pressureRecoveryMinimumPermille: 500,
  barrierCapBasisPoints: 3000,
  barrierDecayPermille: 400,
};

describe('global combat balance v2', () => {
  it('uses diminishing defence instead of reducing viable attacks to one damage', () => {
    expect(mitigateCombatDamageV2(270, 400, 1, rules)).toBe(192);
    expect(mitigateCombatDamageV2(270, 10_000, 1, rules)).toBe(27);
  });

  it('raises damage and suppresses recovery only in the late battle window', () => {
    expect(combatDamageMultiplierPermille(rules, 10)).toBe(1000);
    expect(combatDamageMultiplierPermille(rules, 11)).toBe(1075);
    expect(combatDamageMultiplierPermille(rules, 18)).toBe(1600);
    expect(combatRecoveryMultiplierPermille(rules, 10)).toBe(1000);
    expect(combatRecoveryMultiplierPermille(rules, 11)).toBe(930);
    expect(combatRecoveryMultiplierPermille(rules, 18)).toBe(500);
  });

  it('caps and decays barriers as a temporary resource', () => {
    expect(combatBarrierCapV2(2000, 1000, rules)).toBe(600);
    expect(decayCombatBarrierV2(600, rules)).toBe(360);
  });

  it('turns completed drill progress into bounded combat specialisation', () => {
    const training = deriveCombatTrainingStats([
      { drillKey: 'training.controlled_impact', progressUnits: 16 },
      { drillKey: 'training.threat_identification', progressUnits: 8 },
    ]);
    expect(training.power).toBe(60);
    expect(training.guard).toBe(20);
    expect(training.focus).toBe(30);
    expect(training.agility).toBe(10);
    const trained = applyCombatTrainingToProfile(
      { maximumHealth: 1500, attack: 1050, defence: 230, speed: 390 },
      training,
    );
    expect(trained.attack).toBe(1208);
    expect(trained.defence).toBe(244);
    expect(trained.accuracyBonusBasisPoints).toBe(150);
  });

  it('allows a trained Rookie profile to close the stage gap without erasing it by default', () => {
    const trainedRookie = applyCombatTrainingToProfile(
      { maximumHealth: 1500, attack: 1050, defence: 230, speed: 390 },
      deriveCombatTrainingStats([
        { drillKey: 'training.controlled_impact', progressUnits: 18 },
        { drillKey: 'training.overclock_sprint', progressUnits: 10 },
      ]),
    );
    const weakChampion = { maximumHealth: 2050, attack: 1000, defence: 400, speed: 170 };
    const rookieDamage = mitigateCombatDamageV2(
      Math.floor((trainedRookie.attack * 720) / 1000),
      weakChampion.defence,
      1,
      rules,
    );
    const championDamage = mitigateCombatDamageV2(
      Math.floor((weakChampion.attack * 620) / 1000),
      trainedRookie.defence,
      1,
      rules,
    );
    expect(Math.ceil(weakChampion.maximumHealth / rookieDamage)).toBeLessThanOrEqual(
      Math.ceil(trainedRookie.maximumHealth / championDamage),
    );
  });

  it('resolves a maximum-round duel by remaining health percentage', () => {
    expect(
      decideDuelByRemainingHealth(
        { health: 900, maximumHealth: 1800 },
        { health: 900, maximumHealth: 2000 },
      ),
    ).toBe('left');
    expect(
      decideDuelByRemainingHealth(
        { health: 900, maximumHealth: 1800 },
        { health: 1000, maximumHealth: 2000 },
      ),
    ).toBeNull();
  });
});
