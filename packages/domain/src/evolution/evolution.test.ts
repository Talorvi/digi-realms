import { describe, expect, it } from 'vitest';

import {
  applyEvolutionEvidenceDelta,
  applyGrowthTimingDelta,
  evaluateEvolutionCondition,
  evaluateEvolutionRequirements,
  type EvolutionRequirementDefinition,
} from './index.js';

describe('bounded evolution event effects', () => {
  it('clamps cumulative growth timing without exceeding the per-event limit', () => {
    expect(
      applyGrowthTimingDelta({
        currentSecondsDelta: 3_590,
        requestedSecondsDelta: 30,
        perEventLimitSeconds: 3_600,
        cumulativeLimitSeconds: 3_600,
      }),
    ).toEqual({ appliedDelta: 10, nextValue: 3_600 });
    expect(() =>
      applyGrowthTimingDelta({
        currentSecondsDelta: 0,
        requestedSecondsDelta: 3_601,
        perEventLimitSeconds: 3_600,
        cumulativeLimitSeconds: 3_600,
      }),
    ).toThrowError(/per-event limit/);
  });

  it('keeps evolution evidence inside its signed value range', () => {
    expect(
      applyEvolutionEvidenceDelta({
        currentValue: 995,
        requestedDelta: 10,
        perEventLimit: 100,
        valueLimit: 1_000,
      }),
    ).toEqual({ appliedDelta: 5, nextValue: 1_000 });
  });
});

describe('evolution condition evaluator', () => {
  const metrics = {
    count: 5,
    ratio: 0.75,
    state: 'active',
    acknowledged: true,
    tags: ['warm', 'open'],
    missing: null,
  } as const;

  it('supports equality, ordering, membership, ranges, and existence', () => {
    expect(evaluateEvolutionCondition({ metric: 'count', operator: 'eq', value: 5 }, metrics)).toBe(
      true,
    );
    expect(
      evaluateEvolutionCondition(
        { metric: 'ratio', operator: 'between', value: 0.5, secondValue: 1 },
        metrics,
      ),
    ).toBe(true);
    expect(
      evaluateEvolutionCondition(
        { metric: 'state', operator: 'in', value: ['active', 'stored'] },
        metrics,
      ),
    ).toBe(true);
    expect(
      evaluateEvolutionCondition({ metric: 'state', operator: 'not_in', value: ['dead'] }, metrics),
    ).toBe(true);
    expect(evaluateEvolutionCondition({ metric: 'missing', operator: 'not_exists' }, metrics)).toBe(
      true,
    );
    expect(evaluateEvolutionCondition({ metric: 'unknown', operator: 'exists' }, metrics)).toBe(
      false,
    );
  });

  it('does not coerce incompatible metric types', () => {
    expect(
      evaluateEvolutionCondition({ metric: 'count', operator: 'gte', value: '5' }, metrics),
    ).toBe(false);
    expect(
      evaluateEvolutionCondition({ metric: 'unknown', operator: 'neq', value: 1 }, metrics),
    ).toBe(true);
  });
});

describe('evolution requirement evaluation', () => {
  const definition: EvolutionRequirementDefinition = {
    requirementSetKey: 'requirements.blinkseed.pollen',
    rulesetVersion: 'pulseglass-foundation-1',
    routeKey: 'route.blinkseed.pollen',
    hardGates: [
      {
        id: 'minimum_stage_elapsed_time',
        condition: { metric: 'lifecycle.stage_elapsed_seconds', operator: 'gte', value: 600 },
        failureCode: 'evolution.route.not_mature',
        evidenceKey: 'pollen.stage_elapsed_time',
        publicCategory: 'maturity',
      },
      {
        id: 'partner_active',
        condition: { metric: 'lifecycle.is_active', operator: 'eq', value: true },
        failureCode: 'evolution.route.partner_unavailable',
        evidenceKey: 'pollen.active_state',
        publicCategory: null,
      },
    ],
    weightedSignals: [
      {
        id: 'warm_response',
        condition: { metric: 'environment.warmth_affinity', operator: 'gte', value: 0.5 },
        weight: 20,
        cap: 10,
        group: 'environment',
        evidenceKey: 'pollen.warmth',
      },
    ],
    resonanceThreshold: 0,
  };

  it('returns stable blockers and matched weighted signals', () => {
    const blocked = evaluateEvolutionRequirements(definition, {
      'lifecycle.stage_elapsed_seconds': 599,
      'lifecycle.is_active': true,
      'environment.warmth_affinity': 0.7,
    });

    expect(blocked.ready).toBe(false);
    expect(blocked.score).toBe(10);
    expect(blocked.blockers).toEqual([
      expect.objectContaining({
        gateId: 'minimum_stage_elapsed_time',
        failureCode: 'evolution.route.not_mature',
      }),
    ]);
    expect(blocked.matchedSignalIds).toEqual(['warm_response']);
  });

  it('becomes ready deterministically when every hard gate passes', () => {
    const ready = evaluateEvolutionRequirements(definition, {
      'lifecycle.stage_elapsed_seconds': 600,
      'lifecycle.is_active': true,
      'environment.warmth_affinity': 0.1,
    });

    expect(ready).toMatchObject({ ready: true, score: 0, blockers: [] });
  });

  it('requires the configured resonance threshold after hard gates pass', () => {
    const thresholdDefinition = { ...definition, resonanceThreshold: 10 };
    const belowThreshold = evaluateEvolutionRequirements(thresholdDefinition, {
      'lifecycle.stage_elapsed_seconds': 600,
      'lifecycle.is_active': true,
      'environment.warmth_affinity': 0.1,
    });
    const atThreshold = evaluateEvolutionRequirements(thresholdDefinition, {
      'lifecycle.stage_elapsed_seconds': 600,
      'lifecycle.is_active': true,
      'environment.warmth_affinity': 0.7,
    });

    expect(belowThreshold).toMatchObject({
      ready: false,
      resonanceReady: false,
      resonanceThreshold: 10,
      score: 0,
      scoreShortfall: 10,
      blockers: [],
    });
    expect(atThreshold).toMatchObject({
      ready: true,
      resonanceReady: true,
      score: 10,
      scoreShortfall: 0,
      blockers: [],
    });
  });
});
