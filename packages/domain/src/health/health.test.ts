import { describe, expect, it } from 'vitest';

import {
  applyHealthCondition,
  assertPersistentHealthActionAllowed,
  beginHealthTreatment,
  createHealthyPartnerHealthSnapshot,
  reconcilePartnerHealth,
  type HealthConditionDefinition,
  type HealthTreatmentDefinition,
} from './index.js';

const condition: HealthConditionDefinition = {
  key: 'health_condition.signal_strain',
  severity: 'mild',
  initialSeverity: 250,
  maximumSeverity: 1000,
  blockedActions: ['train'],
};

const treatment: HealthTreatmentDefinition = {
  key: 'treatment.guided_recovery',
  eligibleConditionKeys: [condition.key],
  recoverySeconds: 900,
};

describe('persistent partner health', () => {
  it('applies a bounded condition to a healthy snapshot', () => {
    expect(applyHealthCondition(createHealthyPartnerHealthSnapshot(), condition, 1_000)).toEqual({
      status: 'condition',
      conditionKey: condition.key,
      severity: 250,
      conditionStartedAt: 1_000,
      treatmentKey: null,
      treatmentStartedAt: null,
      recoveryReadyAt: null,
      revision: 1,
    });
  });

  it('starts treatment and recovers only after the authoritative deadline', () => {
    const active = applyHealthCondition(createHealthyPartnerHealthSnapshot(), condition, 1_000);
    const recovering = beginHealthTreatment(active, treatment, 2_000);

    expect(recovering).toMatchObject({
      status: 'recovering',
      treatmentKey: treatment.key,
      recoveryReadyAt: 902_000,
      revision: 2,
    });
    expect(reconcilePartnerHealth(recovering, 901_999)).toEqual({
      snapshot: recovering,
      recovered: false,
    });
    expect(reconcilePartnerHealth(recovering, 902_000)).toEqual({
      snapshot: {
        status: 'healthy',
        conditionKey: null,
        severity: 0,
        conditionStartedAt: null,
        treatmentKey: null,
        treatmentStartedAt: null,
        recoveryReadyAt: null,
        revision: 3,
      },
      recovered: true,
    });
  });

  it('blocks training during the condition and recovery but allows safe care', () => {
    const active = applyHealthCondition(createHealthyPartnerHealthSnapshot(), condition, 1_000);
    const recovering = beginHealthTreatment(active, treatment, 2_000);

    expect(() => assertPersistentHealthActionAllowed(active, condition, 'train')).toThrowError(
      /unavailable/,
    );
    expect(() => assertPersistentHealthActionAllowed(recovering, condition, 'train')).toThrowError(
      /recovering/,
    );
    expect(() => assertPersistentHealthActionAllowed(active, condition, 'feed')).not.toThrow();
  });

  it('rejects treatment without an eligible active condition', () => {
    expect(() =>
      beginHealthTreatment(createHealthyPartnerHealthSnapshot(), treatment, 1_000),
    ).toThrowError(/no untreated health condition/);
  });
});
