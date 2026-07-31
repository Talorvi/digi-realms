import { describe, expect, it } from 'vitest';

import {
  applyPartnerInjury,
  applyPermanentWoundModifier,
  assertInjuryActionAllowed,
  beginInjuryTreatment,
  createHealthyPartnerInjurySnapshot,
  deterministicPermilleRoll,
  reconcilePartnerInjury,
  resolvePvpInjuryRoll,
  type InjuryDefinition,
  type InjuryTreatmentDefinition,
  type PermanentWoundDefinition,
  type PvpInjuryRules,
} from './index.js';

const injury: InjuryDefinition = {
  key: 'injury.bruised_limb',
  severity: 'minor',
  eligibleBodyRegions: ['forelimb', 'hindlimb'],
  blockedActions: ['train_extreme', 'battle_pvp'],
  treatmentKeys: ['injury_treatment.basic_wound_care'],
  permanentWoundKey: 'permanent_wound.limited_limb',
};
const treatment: InjuryTreatmentDefinition = {
  key: 'injury_treatment.basic_wound_care',
  eligibleInjuryKeys: [injury.key],
  recoverySeconds: 3600,
};
const pvpRules: PvpInjuryRules = {
  minimumRounds: 3,
  defeatedChancePermille: 20,
  lowHealthThresholdPermille: 100,
  lowHealthChancePermille: 5,
  permanentChanceWithinInjuryPermille: 50,
};

describe('persistent injuries', () => {
  it('applies, treats, restricts, and reconciles a minor injury', () => {
    const active = applyPartnerInjury(
      createHealthyPartnerInjurySnapshot(),
      injury,
      'forelimb',
      'pvp_battle',
      'battle-1',
      true,
      1_000,
    );
    expect(() => assertInjuryActionAllowed(active, injury, 'battle_pvp')).toThrowError(
      /unavailable/,
    );
    const recovering = beginInjuryTreatment(active, injury, treatment, 2_000);
    expect(reconcilePartnerInjury(recovering, injury, 3_601_999).recovered).toBe(false);
    expect(reconcilePartnerInjury(recovering, injury, 3_602_000)).toMatchObject({
      recovered: true,
      permanentWoundKey: 'permanent_wound.limited_limb',
      snapshot: { status: 'healthy', revision: 3 },
    });
  });

  it('makes injury rare and a permanent wound rarer within defeated PvP outcomes', () => {
    expect(
      resolvePvpInjuryRoll({
        mode: 'pvp',
        completed: true,
        roundsCompleted: 4,
        defeated: true,
        finalHealth: 0,
        maximumHealth: 100,
        hasActiveInjury: false,
        mortalityStable: true,
        pairCooldownEligible: true,
        hasPermanentWound: false,
        injuryRollPermille: 19,
        permanentRollPermille: 49,
        rules: pvpRules,
      }),
    ).toMatchObject({ injuryApplied: true, permanentApplied: true, injuryChancePermille: 20 });
    expect(
      resolvePvpInjuryRoll({
        mode: 'pve',
        completed: true,
        roundsCompleted: 4,
        defeated: true,
        finalHealth: 0,
        maximumHealth: 100,
        hasActiveInjury: false,
        mortalityStable: true,
        pairCooldownEligible: true,
        hasPermanentWound: false,
        injuryRollPermille: 0,
        permanentRollPermille: 0,
        rules: pvpRules,
      }).injuryApplied,
    ).toBe(false);
  });

  it('produces stable audit rolls and applies a small permanent combat modifier', () => {
    expect(deterministicPermilleRoll('battle:pet:injury:v1')).toBe(
      deterministicPermilleRoll('battle:pet:injury:v1'),
    );
    const wound: PermanentWoundDefinition = {
      key: 'permanent_wound.limited_limb',
      sourceInjuryKeys: [injury.key],
      stat: 'speed',
      multiplierMilli: 970,
    };
    expect(
      applyPermanentWoundModifier(
        { maximumHealth: 100, attack: 20, defence: 15, speed: 100 },
        wound,
      ),
    ).toEqual({ maximumHealth: 100, attack: 20, defence: 15, speed: 97 });
  });
});
