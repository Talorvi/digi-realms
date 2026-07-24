import { describe, expect, it } from 'vitest';

import type { RandomSource } from '../common/random.js';
import {
  createRandomEventInstanceLifecycle,
  dismissRandomEventInstance,
  expireRandomEventInstance,
  isRandomEventEligible,
  resolveRandomEventInstance,
  selectRandomEvent,
  validateRandomEventOutcomes,
  type RandomEventDefinition,
  type RandomEventEligibilityContext,
  type RandomEventScopeBudgets,
} from './index.js';

const emptyRange = Object.freeze({ minimum: null, maximum: null });
const baseEligibility = Object.freeze({
  stages: ['In-Training'],
  speciesKeys: [],
  originLineKeys: [],
  requiredRouteKeys: [],
  minimumFormSequence: 1,
  maximumFormSequence: null,
  minimumAgeSeconds: null,
  maximumAgeSeconds: null,
  care: Object.freeze({
    asleep: false,
    satiety: emptyRange,
    energy: emptyRange,
    hygiene: emptyRange,
    mood: emptyRange,
  }),
  minimumBondExperience: null,
  maximumBondExperience: null,
  bondLevelKeys: [],
  personalityAxes: [],
  environmentAffinities: [],
  requiredPriorEventKeys: [],
  excludedPriorEventKeys: [],
  context: Object.freeze({
    habitatKeys: [],
    regionKeys: [],
    seasonKeys: [],
    expeditionStates: [],
    healthStates: [],
  }),
});

describe('random-event outcome safety', () => {
  it('accepts the bounded G3 outcome surface', () => {
    expect(() =>
      validateRandomEventOutcomes([
        {
          operator: 'care_delta',
          satiety: 1_000,
          energy: -500,
          hygiene: 0,
          mood: 2_000,
        },
        {
          operator: 'evolution_evidence',
          evidenceKey: 'evidence.pollen.response_consistency',
          delta: 1,
        },
        { operator: 'growth_timer_delta', secondsDelta: -30 },
      ]),
    ).not.toThrow();
  });

  it('rejects reserved capabilities and unbounded deltas', () => {
    expect(() =>
      validateRandomEventOutcomes([
        { operator: 'item_grant', itemKey: 'item.future', quantity: 1 },
      ]),
    ).toThrowError(/reserved for a later capability/);
    expect(() =>
      validateRandomEventOutcomes([
        {
          operator: 'care_delta',
          satiety: 25_001,
          energy: 0,
          hygiene: 0,
          mood: 0,
        },
      ]),
    ).toThrowError(/between -25000 and 25000/);
  });
});

const definitions: readonly RandomEventDefinition[] = Object.freeze([
  Object.freeze({
    key: 'event.universal.quiet_observation',
    definitionVersion: '1.0.0',
    primaryScope: 'universal',
    rarityWeight: 100,
    cooldownSeconds: 3600,
    eligibility: baseEligibility,
  }),
  Object.freeze({
    key: 'event.pulseglass.first_pulse_echo',
    definitionVersion: '1.0.0',
    primaryScope: 'origin_line',
    rarityWeight: 80,
    cooldownSeconds: 3600,
    eligibility: Object.freeze({
      ...baseEligibility,
      originLineKeys: ['line.pulseglass'],
    }),
  }),
  Object.freeze({
    key: 'event.pollen.repeated_reply',
    definitionVersion: '1.0.0',
    primaryScope: 'species',
    rarityWeight: 70,
    cooldownSeconds: 3600,
    eligibility: Object.freeze({
      ...baseEligibility,
      speciesKeys: ['species.pollen'],
    }),
  }),
]);

const budgets: RandomEventScopeBudgets = Object.freeze({
  universal: 100,
  stage: 110,
  origin_line: 160,
  species: 180,
  route_history: 130,
  contextual: 120,
});

const context: RandomEventEligibilityContext = Object.freeze({
  nowMilliseconds: 1_000_000,
  speciesKey: 'species.pollen',
  stage: 'In-Training',
  originLineKey: 'line.pulseglass',
  formSequence: 1,
  ageSeconds: 601,
  routeHistory: ['route.pulseglass_first_signal.blinkseed', 'route.blinkseed.pollen'],
  priorSelections: [],
  care: Object.freeze({
    asleep: false,
    satiety: 800,
    energy: 800,
    hygiene: 1000,
    mood: 800,
  }),
  bond: Object.freeze({ experience: 100, levelKey: 'bond.familiar' }),
  personality: Object.freeze({ discipline: 0, patience: 0 }),
  environment: Object.freeze({ warmth: 0, moisture: 0, exploration: 0 }),
  context: Object.freeze({
    habitatKey: null,
    regionKey: null,
    seasonKey: null,
    expeditionState: null,
    healthState: null,
  }),
});

function randomSequence(...rolls: number[]): RandomSource {
  let index = 0;
  return {
    nextFloat: () => 0,
    nextInteger: () => {
      const roll = rolls[index];
      index += 1;
      if (roll === undefined) throw new Error('unexpected random request');
      return roll;
    },
  };
}

describe('random-event eligibility and selection', () => {
  it('combines universal, origin-line, and species layers for Pollen', () => {
    const result = selectRandomEvent({
      definitions,
      scopeBudgets: budgets,
      context,
      random: randomSequence(0, 0),
    });

    expect(
      result.candidates.map((candidate) => [candidate.eventKey, candidate.primaryScope]),
    ).toEqual([
      ['event.pollen.repeated_reply', 'species'],
      ['event.pulseglass.first_pulse_echo', 'origin_line'],
      ['event.universal.quiet_observation', 'universal'],
    ]);
    expect(result.scopeTotalWeight).toBe(440);
    expect(result.selectedDefinition?.key).toBe('event.universal.quiet_observation');
  });

  it('uses persistent origin-line provenance instead of inferring it from species', () => {
    const differentOrigin = { ...context, originLineKey: 'line.other' };

    expect(
      definitions
        .filter((definition) => isRandomEventEligible(definition, differentOrigin))
        .map((definition) => definition.key),
    ).toEqual(['event.universal.quiet_observation', 'event.pollen.repeated_reply']);
  });

  it.each([
    [0, 'universal', 'event.universal.quiet_observation'],
    [100, 'origin_line', 'event.pulseglass.first_pulse_echo'],
    [260, 'species', 'event.pollen.repeated_reply'],
  ] as const)('selects scope budget roll %i from %s', (scopeRoll, scope, eventKey) => {
    const result = selectRandomEvent({
      definitions,
      scopeBudgets: budgets,
      context,
      random: randomSequence(scopeRoll, 0),
    });

    expect(result.selectedScope).toBe(scope);
    expect(result.selectedDefinition?.key).toBe(eventKey);
    expect(result.scopeRoll).toBe(scopeRoll);
  });

  it('applies route, context, prior-event, and cooldown eligibility', () => {
    const contextual: RandomEventDefinition = {
      key: 'event.contextual.relay_rain',
      definitionVersion: '1.0.0',
      primaryScope: 'contextual',
      rarityWeight: 50,
      cooldownSeconds: 60,
      eligibility: {
        ...baseEligibility,
        requiredRouteKeys: ['route.blinkseed.pollen'],
        requiredPriorEventKeys: ['event.universal.quiet_observation'],
        context: {
          ...baseEligibility.context,
          regionKeys: ['region.relay_garden'],
          seasonKeys: ['season.rain'],
        },
      },
    };
    const eligibleContext: RandomEventEligibilityContext = {
      ...context,
      priorSelections: [
        { eventKey: 'event.universal.quiet_observation', selectedAtMilliseconds: 100 },
      ],
      context: {
        ...context.context,
        regionKey: 'region.relay_garden',
        seasonKey: 'season.rain',
      },
    };

    expect(isRandomEventEligible(contextual, eligibleContext)).toBe(true);
    expect(
      isRandomEventEligible(contextual, {
        ...eligibleContext,
        priorSelections: [
          ...eligibleContext.priorSelections,
          { eventKey: contextual.key, selectedAtMilliseconds: 999_990 },
        ],
      }),
    ).toBe(false);
    expect(
      isRandomEventEligible(contextual, {
        ...eligibleContext,
        context: { ...eligibleContext.context, seasonKey: 'season.dry' },
      }),
    ).toBe(false);
  });

  it('returns an auditable empty result without consuming randomness', () => {
    const result = selectRandomEvent({
      definitions,
      scopeBudgets: budgets,
      context: { ...context, stage: 'Fresh' },
      random: randomSequence(),
    });

    expect(result).toMatchObject({
      candidates: [],
      selectedDefinition: null,
      selectedScope: null,
      scopeRoll: null,
      scopeTotalWeight: 0,
      eventRoll: null,
      eventTotalWeight: 0,
    });
  });
});

describe('random-event instance lifecycle', () => {
  it('resolves automatic events immediately and permits dismissal', () => {
    const lifecycle = createRandomEventInstanceLifecycle({
      definition: {
        shape: 'automatic',
        choiceKeys: [],
        responseWindowSeconds: null,
        defaultChoiceKey: null,
      },
      offeredAtMilliseconds: 10_000,
    });

    expect(lifecycle).toMatchObject({
      status: 'resolved',
      resolutionSource: 'automatic',
      resolvedAtMilliseconds: 10_000,
    });
    expect(dismissRandomEventInstance({ lifecycle, nowMilliseconds: 11_000 })).toMatchObject({
      status: 'dismissed',
      dismissedAtMilliseconds: 11_000,
    });
  });

  it('accepts only legal choices before the response deadline', () => {
    const lifecycle = createRandomEventInstanceLifecycle({
      definition: {
        shape: 'choice',
        choiceKeys: ['choice.listen', 'choice.answer'],
        responseWindowSeconds: null,
        defaultChoiceKey: null,
      },
      offeredAtMilliseconds: 20_000,
    });

    expect(
      resolveRandomEventInstance({
        lifecycle,
        legalChoiceKeys: ['choice.listen', 'choice.answer'],
        requestedChoiceKey: 'choice.answer',
        nowMilliseconds: 21_000,
      }),
    ).toMatchObject({
      status: 'resolved',
      resolvedChoiceKey: 'choice.answer',
      resolutionSource: 'player',
    });
    expect(() =>
      resolveRandomEventInstance({
        lifecycle,
        legalChoiceKeys: ['choice.listen', 'choice.answer'],
        requestedChoiceKey: 'choice.hidden',
        nowMilliseconds: 21_000,
      }),
    ).toThrowError(/not legal/);
  });

  it('expires timed choices into the declared safe default', () => {
    const lifecycle = createRandomEventInstanceLifecycle({
      definition: {
        shape: 'timed_choice',
        choiceKeys: ['choice.compare', 'choice.wait'],
        responseWindowSeconds: 15,
        defaultChoiceKey: 'choice.wait',
      },
      offeredAtMilliseconds: 30_000,
    });

    expect(lifecycle.responseDeadlineMilliseconds).toBe(45_000);
    expect(
      resolveRandomEventInstance({
        lifecycle,
        legalChoiceKeys: ['choice.compare', 'choice.wait'],
        requestedChoiceKey: 'choice.compare',
        nowMilliseconds: 45_000,
      }),
    ).toMatchObject({
      status: 'expired',
      resolvedChoiceKey: 'choice.wait',
      resolutionSource: 'expiry_default',
    });
    expect(() => expireRandomEventInstance({ lifecycle, nowMilliseconds: 44_999 })).toThrowError(
      /has not elapsed/,
    );
  });
});
