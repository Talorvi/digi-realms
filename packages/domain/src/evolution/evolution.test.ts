import { describe, expect, it } from 'vitest';

import {
  applyEvolutionEvidenceDelta,
  applyGrowthTimingDelta,
  calculateEvolutionDueAtMilliseconds,
  createEvolutionClockSnapshot,
  evaluateEvolutionCondition,
  evaluateEvolutionRequirements,
  isEvolutionClockDue,
  pauseEvolutionClock,
  resumeEvolutionClock,
  selectEvolutionRoute,
  selectEvolutionRouteAtDeadline,
  type EvolutionRequirementDefinition,
} from './index.js';

describe('automatic evolution clock', () => {
  it('calculates a due-at timestamp from form entry, growth adjustment, and frozen time', () => {
    expect(
      calculateEvolutionDueAtMilliseconds({
        enteredAtMilliseconds: 1_000,
        evaluationAfterSeconds: 600,
        growthSecondsDelta: 30,
        frozenMilliseconds: 5_000,
      }),
    ).toBe(576_000);
  });

  it('pauses with exact remaining time and resumes from the new current time', () => {
    const growing = createEvolutionClockSnapshot({
      nowMilliseconds: 1_000,
      dueAtMilliseconds: 11_000,
      paused: false,
    });
    const paused = pauseEvolutionClock(growing, 4_000);
    const resumed = resumeEvolutionClock(paused, 20_000);

    expect(paused).toEqual({
      state: 'paused',
      evaluationDueAtMilliseconds: null,
      remainingMilliseconds: 7_000,
      revision: 2,
    });
    expect(resumed).toEqual({
      state: 'growing',
      evaluationDueAtMilliseconds: 27_000,
      remainingMilliseconds: 7_000,
      revision: 3,
    });
    expect(isEvolutionClockDue(resumed, 26_999)).toBe(false);
    expect(isEvolutionClockDue(resumed, 27_000)).toBe(true);
  });

  it('creates a paused clock without exposing an active due-at value', () => {
    expect(
      createEvolutionClockSnapshot({
        nowMilliseconds: 5_000,
        dueAtMilliseconds: 15_000,
        paused: true,
      }),
    ).toEqual({
      state: 'paused',
      evaluationDueAtMilliseconds: null,
      remainingMilliseconds: 10_000,
      revision: 1,
    });
  });
});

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

describe('deterministic multi-route selection', () => {
  const route = (
    routeKey: string,
    metric: string,
    threshold: number,
  ): EvolutionRequirementDefinition => ({
    requirementSetKey: `requirements.${routeKey.replaceAll('route.', '').replaceAll('.', '.')}`,
    rulesetVersion: 'pulseglass-foundation-1',
    routeKey,
    hardGates: [
      {
        id: 'active',
        condition: { metric: 'lifecycle.is_active', operator: 'eq', value: true },
        failureCode: 'evolution.route.partner_unavailable',
        evidenceKey: `${routeKey}.active`,
        publicCategory: null,
      },
    ],
    weightedSignals: [
      {
        id: 'signal',
        condition: { metric, operator: 'gte', value: 1 },
        weight: threshold,
        cap: threshold,
        group: 'test',
        evidenceKey: `${routeKey}.signal`,
      },
    ],
    resonanceThreshold: threshold,
  });

  const cinderlyn = route('route.pollen.cinderlyn', 'cinderlyn.signal', 100);
  const mirebit = route('route.pollen.mirebit', 'mirebit.signal', 95);

  it('returns no selection when no route is ready', () => {
    const result = selectEvolutionRoute(
      [
        { definition: { ...cinderlyn, resonanceThreshold: 200 }, priority: 20 },
        { definition: { ...mirebit, resonanceThreshold: 200 }, priority: 10 },
      ],
      { 'lifecycle.is_active': true },
    );

    expect(result.selected).toBeNull();
    expect(result.readyEntries).toEqual([]);
    expect(result.entries.map((entry) => entry.routeKey)).toEqual([
      'route.pollen.cinderlyn',
      'route.pollen.mirebit',
    ]);
  });

  it('selects the strongest route at a fixed deadline even below resonance', () => {
    const result = selectEvolutionRouteAtDeadline(
      [
        { definition: { ...cinderlyn, resonanceThreshold: 200 }, priority: 20 },
        { definition: { ...mirebit, resonanceThreshold: 200 }, priority: 10 },
      ],
      {
        'lifecycle.is_active': true,
        'cinderlyn.signal': 0,
        'mirebit.signal': 1,
      },
    );

    expect(result.selected?.routeKey).toBe('route.pollen.mirebit');
    expect(result.selected?.evaluation.ready).toBe(false);
    expect(result.selectionReason).toBe('deadline_highest_score');
  });

  it('uses route priority and stable key for deadline ties', () => {
    const priority = selectEvolutionRouteAtDeadline(
      [
        { definition: cinderlyn, priority: 20 },
        {
          definition: { ...mirebit, resonanceThreshold: 100 },
          priority: 10,
        },
      ],
      { 'lifecycle.is_active': true },
    );
    const stable = selectEvolutionRouteAtDeadline(
      [
        { definition: cinderlyn, priority: 20 },
        {
          definition: { ...mirebit, resonanceThreshold: 100 },
          priority: 20,
        },
      ],
      { 'lifecycle.is_active': true },
    );

    expect(priority.selected?.routeKey).toBe('route.pollen.cinderlyn');
    expect(priority.selectionReason).toBe('deadline_route_priority');
    expect(stable.selected?.routeKey).toBe('route.pollen.cinderlyn');
    expect(stable.selectionReason).toBe('deadline_stable_route_key');
  });

  it('selects the only ready route', () => {
    const result = selectEvolutionRoute(
      [
        { definition: cinderlyn, priority: 20 },
        { definition: mirebit, priority: 10 },
      ],
      { 'lifecycle.is_active': true, 'mirebit.signal': 1 },
    );

    expect(result.selected?.routeKey).toBe('route.pollen.mirebit');
    expect(result.selectionReason).toBe('only_ready_route');
  });

  it('uses score, then priority, then stable route key', () => {
    const higherScore = selectEvolutionRoute(
      [
        {
          definition: {
            ...cinderlyn,
            weightedSignals: [{ ...cinderlyn.weightedSignals[0]!, weight: 110, cap: 110 }],
          },
          priority: 10,
        },
        { definition: mirebit, priority: 20 },
      ],
      { 'lifecycle.is_active': true, 'cinderlyn.signal': 1, 'mirebit.signal': 1 },
    );
    expect(higherScore.selected?.routeKey).toBe('route.pollen.cinderlyn');
    expect(higherScore.selectionReason).toBe('highest_score');

    const priority = selectEvolutionRoute(
      [
        {
          definition: {
            ...cinderlyn,
            weightedSignals: [{ ...cinderlyn.weightedSignals[0]!, weight: 95, cap: 95 }],
            resonanceThreshold: 95,
          },
          priority: 20,
        },
        { definition: mirebit, priority: 10 },
      ],
      { 'lifecycle.is_active': true, 'cinderlyn.signal': 1, 'mirebit.signal': 1 },
    );
    expect(priority.selected?.routeKey).toBe('route.pollen.cinderlyn');
    expect(priority.selectionReason).toBe('route_priority');

    const stableKey = selectEvolutionRoute(
      [
        {
          definition: {
            ...cinderlyn,
            weightedSignals: [{ ...cinderlyn.weightedSignals[0]!, weight: 95, cap: 95 }],
            resonanceThreshold: 95,
          },
          priority: 10,
        },
        { definition: mirebit, priority: 10 },
      ],
      { 'lifecycle.is_active': true, 'cinderlyn.signal': 1, 'mirebit.signal': 1 },
    );
    expect(stableKey.selected?.routeKey).toBe('route.pollen.cinderlyn');
    expect(stableKey.selectionReason).toBe('stable_route_key');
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

  it('keeps a recovery fallback blocked while a higher-priority route is ready', () => {
    const fallback: EvolutionRequirementDefinition = {
      requirementSetKey: 'requirements.cinderlyn.patchmire',
      rulesetVersion: 'pulseglass-foundation-1',
      routeKey: 'route.cinderlyn.patchmire',
      hardGates: [
        {
          id: 'higher_priority_route_absent',
          condition: {
            metric: 'evolution.higher_priority_route_ready',
            operator: 'eq',
            value: false,
          },
          failureCode: 'evolution.route.higher_priority_ready',
          evidenceKey: 'patchmire.fallback_priority',
          publicCategory: null,
        },
        {
          id: 'recovery_identity',
          condition: {
            metric: 'evolution.patchmire_recovery_signal_ready',
            operator: 'eq',
            value: true,
          },
          failureCode: 'evolution.route.recovery_signal_missing',
          evidenceKey: 'patchmire.recovery_identity',
          publicCategory: 'recovery',
        },
      ],
      weightedSignals: [
        {
          id: 'underdeveloped_level',
          condition: { metric: 'progression.level', operator: 'lte', value: 3 },
          weight: 20,
          cap: 20,
          group: 'development',
          evidenceKey: 'patchmire.low_level',
        },
        {
          id: 'limited_training',
          condition: { metric: 'training.current_form_count', operator: 'lte', value: 1 },
          weight: 20,
          cap: 20,
          group: 'development',
          evidenceKey: 'patchmire.limited_training',
        },
      ],
      resonanceThreshold: 40,
    };

    const blocked = evaluateEvolutionRequirements(fallback, {
      'evolution.higher_priority_route_ready': true,
      'evolution.patchmire_recovery_signal_ready': true,
      'progression.level': 1,
      'training.current_form_count': 0,
    });
    const ready = evaluateEvolutionRequirements(fallback, {
      'evolution.higher_priority_route_ready': false,
      'evolution.patchmire_recovery_signal_ready': true,
      'progression.level': 1,
      'training.current_form_count': 0,
    });
    const underdevelopedOnly = evaluateEvolutionRequirements(fallback, {
      'evolution.higher_priority_route_ready': false,
      'evolution.patchmire_recovery_signal_ready': false,
      'progression.level': 1,
      'training.current_form_count': 0,
    });

    expect(blocked).toMatchObject({
      ready: false,
      resonanceReady: true,
      score: 40,
      blockers: [expect.objectContaining({ failureCode: 'evolution.route.higher_priority_ready' })],
    });
    expect(ready).toMatchObject({ ready: true, resonanceReady: true, score: 40, blockers: [] });
    expect(underdevelopedOnly).toMatchObject({
      ready: false,
      resonanceReady: true,
      score: 40,
      blockers: [
        expect.objectContaining({ failureCode: 'evolution.route.recovery_signal_missing' }),
      ],
    });
  });
});
