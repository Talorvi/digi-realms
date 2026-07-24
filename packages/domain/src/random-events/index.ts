import { DomainInvariantError } from '../common/errors.js';
import type { RandomSource } from '../common/random.js';

export const randomEventScopeOrder = [
  'universal',
  'stage',
  'origin_line',
  'species',
  'route_history',
  'contextual',
] as const;

export type RandomEventScope = (typeof randomEventScopeOrder)[number];
export type RandomEventScopeBudgets = Readonly<Record<RandomEventScope, number>>;

export interface NumericRange {
  readonly minimum: number | null;
  readonly maximum: number | null;
}

export interface AxisEligibility {
  readonly key: string;
  readonly minimum: number | null;
  readonly maximum: number | null;
}

export interface RandomEventEligibility {
  readonly stages: readonly string[];
  readonly speciesKeys: readonly string[];
  readonly originLineKeys: readonly string[];
  readonly requiredRouteKeys: readonly string[];
  readonly minimumFormSequence: number | null;
  readonly maximumFormSequence: number | null;
  readonly minimumAgeSeconds: number | null;
  readonly maximumAgeSeconds: number | null;
  readonly care: {
    readonly asleep: boolean | null;
    readonly satiety: NumericRange;
    readonly energy: NumericRange;
    readonly hygiene: NumericRange;
    readonly mood: NumericRange;
  };
  readonly minimumBondExperience: number | null;
  readonly maximumBondExperience: number | null;
  readonly bondLevelKeys: readonly string[];
  readonly personalityAxes: readonly AxisEligibility[];
  readonly environmentAffinities: readonly AxisEligibility[];
  readonly requiredPriorEventKeys: readonly string[];
  readonly excludedPriorEventKeys: readonly string[];
  readonly context: {
    readonly habitatKeys: readonly string[];
    readonly regionKeys: readonly string[];
    readonly seasonKeys: readonly string[];
    readonly expeditionStates: readonly string[];
    readonly healthStates: readonly string[];
  };
}

export interface RandomEventDefinition {
  readonly key: string;
  readonly definitionVersion: string;
  readonly primaryScope: RandomEventScope;
  readonly rarityWeight: number;
  readonly cooldownSeconds: number;
  readonly eligibility: RandomEventEligibility;
}

export interface PriorRandomEventSelection {
  readonly eventKey: string;
  readonly selectedAtMilliseconds: number;
}

export interface RandomEventEligibilityContext {
  readonly nowMilliseconds: number;
  readonly speciesKey: string;
  readonly stage: string;
  readonly originLineKey: string;
  readonly formSequence: number;
  readonly ageSeconds: number;
  readonly routeHistory: readonly string[];
  readonly priorSelections: readonly PriorRandomEventSelection[];
  readonly care: {
    readonly asleep: boolean;
    readonly satiety: number;
    readonly energy: number;
    readonly hygiene: number;
    readonly mood: number;
  };
  readonly bond: {
    readonly experience: number;
    readonly levelKey: string;
  };
  readonly personality: Readonly<Record<string, number>>;
  readonly environment: Readonly<Record<string, number>>;
  readonly context: {
    readonly habitatKey: string | null;
    readonly regionKey: string | null;
    readonly seasonKey: string | null;
    readonly expeditionState: string | null;
    readonly healthState: string | null;
  };
}

export interface EligibleRandomEventCandidate {
  readonly eventKey: string;
  readonly definitionVersion: string;
  readonly primaryScope: RandomEventScope;
  readonly rarityWeight: number;
  readonly scopeBudget: number;
}

export interface RandomEventSelectionResult<Definition extends RandomEventDefinition> {
  readonly eligibleDefinitions: readonly Definition[];
  readonly candidates: readonly EligibleRandomEventCandidate[];
  readonly selectedDefinition: Definition | null;
  readonly selectedScope: RandomEventScope | null;
  readonly scopeRoll: number | null;
  readonly scopeTotalWeight: number;
  readonly eventRoll: number | null;
  readonly eventTotalWeight: number;
}

function validRange(value: number, range: NumericRange): boolean {
  if (range.minimum !== null && value < range.minimum) return false;
  if (range.maximum !== null && value > range.maximum) return false;
  return true;
}

function matchesOptionalList(value: string, allowed: readonly string[]): boolean {
  return allowed.length === 0 || allowed.includes(value);
}

function matchesNullableContext(value: string | null, allowed: readonly string[]): boolean {
  return allowed.length === 0 || (value !== null && allowed.includes(value));
}

function matchesAxes(
  values: Readonly<Record<string, number>>,
  selectors: readonly AxisEligibility[],
): boolean {
  return selectors.every((selector) => {
    const value = values[selector.key];
    return value !== undefined && validRange(value, selector);
  });
}

function isOnCooldown(
  definition: RandomEventDefinition,
  context: RandomEventEligibilityContext,
): boolean {
  if (definition.cooldownSeconds === 0) return false;
  const cooldownMilliseconds = definition.cooldownSeconds * 1000;
  return context.priorSelections.some(
    (selection) =>
      selection.eventKey === definition.key &&
      context.nowMilliseconds - selection.selectedAtMilliseconds < cooldownMilliseconds,
  );
}

export function isRandomEventEligible(
  definition: RandomEventDefinition,
  context: RandomEventEligibilityContext,
): boolean {
  const eligibility = definition.eligibility;
  if (!matchesOptionalList(context.stage, eligibility.stages)) return false;
  if (!matchesOptionalList(context.speciesKey, eligibility.speciesKeys)) return false;
  if (!matchesOptionalList(context.originLineKey, eligibility.originLineKeys)) return false;
  if (!eligibility.requiredRouteKeys.every((routeKey) => context.routeHistory.includes(routeKey))) {
    return false;
  }
  if (
    eligibility.minimumFormSequence !== null &&
    context.formSequence < eligibility.minimumFormSequence
  ) {
    return false;
  }
  if (
    eligibility.maximumFormSequence !== null &&
    context.formSequence > eligibility.maximumFormSequence
  ) {
    return false;
  }
  if (
    eligibility.minimumAgeSeconds !== null &&
    context.ageSeconds < eligibility.minimumAgeSeconds
  ) {
    return false;
  }
  if (
    eligibility.maximumAgeSeconds !== null &&
    context.ageSeconds > eligibility.maximumAgeSeconds
  ) {
    return false;
  }
  if (eligibility.care.asleep !== null && context.care.asleep !== eligibility.care.asleep) {
    return false;
  }
  if (!validRange(context.care.satiety, eligibility.care.satiety)) return false;
  if (!validRange(context.care.energy, eligibility.care.energy)) return false;
  if (!validRange(context.care.hygiene, eligibility.care.hygiene)) return false;
  if (!validRange(context.care.mood, eligibility.care.mood)) return false;
  if (
    eligibility.minimumBondExperience !== null &&
    context.bond.experience < eligibility.minimumBondExperience
  ) {
    return false;
  }
  if (
    eligibility.maximumBondExperience !== null &&
    context.bond.experience > eligibility.maximumBondExperience
  ) {
    return false;
  }
  if (!matchesOptionalList(context.bond.levelKey, eligibility.bondLevelKeys)) return false;
  if (!matchesAxes(context.personality, eligibility.personalityAxes)) return false;
  if (!matchesAxes(context.environment, eligibility.environmentAffinities)) return false;

  const priorKeys = new Set(context.priorSelections.map((selection) => selection.eventKey));
  if (!eligibility.requiredPriorEventKeys.every((eventKey) => priorKeys.has(eventKey)))
    return false;
  if (eligibility.excludedPriorEventKeys.some((eventKey) => priorKeys.has(eventKey))) return false;
  if (!matchesNullableContext(context.context.habitatKey, eligibility.context.habitatKeys)) {
    return false;
  }
  if (!matchesNullableContext(context.context.regionKey, eligibility.context.regionKeys))
    return false;
  if (!matchesNullableContext(context.context.seasonKey, eligibility.context.seasonKeys))
    return false;
  if (
    !matchesNullableContext(context.context.expeditionState, eligibility.context.expeditionStates)
  ) {
    return false;
  }
  if (!matchesNullableContext(context.context.healthState, eligibility.context.healthStates)) {
    return false;
  }
  return !isOnCooldown(definition, context);
}

function validatePositiveInteger(value: number, code: string, message: string): void {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new DomainInvariantError(code, message);
  }
}

function validateSelectionInputs(
  definitions: readonly RandomEventDefinition[],
  scopeBudgets: RandomEventScopeBudgets,
): void {
  const keys = definitions.map((definition) => definition.key);
  if (new Set(keys).size !== keys.length) {
    throw new DomainInvariantError(
      'random_event.duplicate_definition',
      'Random-event definition keys must be unique',
    );
  }
  for (const definition of definitions) {
    validatePositiveInteger(
      definition.rarityWeight,
      'random_event.invalid_rarity_weight',
      'Random-event rarity weights must be positive integers',
    );
    if (!Number.isSafeInteger(definition.cooldownSeconds) || definition.cooldownSeconds < 0) {
      throw new DomainInvariantError(
        'random_event.invalid_cooldown',
        'Random-event cooldowns must be non-negative integers',
      );
    }
  }
  for (const scope of randomEventScopeOrder) {
    const budget = scopeBudgets[scope];
    if (!Number.isSafeInteger(budget) || budget < 0) {
      throw new DomainInvariantError(
        'random_event.invalid_scope_budget',
        'Random-event scope budgets must be non-negative integers',
      );
    }
  }
}

function checkedRoll(random: RandomSource, totalWeight: number, code: string): number {
  validatePositiveInteger(totalWeight, code, 'Random-event roll total must be positive');
  const roll = random.nextInteger(totalWeight);
  if (!Number.isSafeInteger(roll) || roll < 0 || roll >= totalWeight) {
    throw new DomainInvariantError(
      'random_event.invalid_random_roll',
      `Random source returned ${roll} outside [0, ${totalWeight})`,
    );
  }
  return roll;
}

function selectWeighted<Value>(
  values: readonly Value[],
  weight: (value: Value) => number,
  roll: number,
): Value {
  let cursor = 0;
  for (const value of values) {
    cursor += weight(value);
    if (roll < cursor) return value;
  }
  throw new DomainInvariantError(
    'random_event.selection_failed',
    'Random-event weighted selection could not resolve a value',
  );
}

export function selectRandomEvent<Definition extends RandomEventDefinition>(input: {
  readonly definitions: readonly Definition[];
  readonly scopeBudgets: RandomEventScopeBudgets;
  readonly context: RandomEventEligibilityContext;
  readonly random: RandomSource;
}): RandomEventSelectionResult<Definition> {
  validateSelectionInputs(input.definitions, input.scopeBudgets);
  const eligibleDefinitions = Object.freeze(
    [...input.definitions]
      .filter((definition: Definition) => isRandomEventEligible(definition, input.context))
      .sort((left: Definition, right: Definition) => left.key.localeCompare(right.key)),
  );
  const candidates = Object.freeze(
    eligibleDefinitions.map((definition) =>
      Object.freeze({
        eventKey: definition.key,
        definitionVersion: definition.definitionVersion,
        primaryScope: definition.primaryScope,
        rarityWeight: definition.rarityWeight,
        scopeBudget: input.scopeBudgets[definition.primaryScope],
      }),
    ),
  );
  const selectableScopes = randomEventScopeOrder.filter(
    (scope) =>
      input.scopeBudgets[scope] > 0 &&
      eligibleDefinitions.some((definition) => definition.primaryScope === scope),
  );
  const scopeTotalWeight = selectableScopes.reduce(
    (total, scope) => total + input.scopeBudgets[scope],
    0,
  );
  if (scopeTotalWeight === 0) {
    return Object.freeze({
      eligibleDefinitions,
      candidates,
      selectedDefinition: null,
      selectedScope: null,
      scopeRoll: null,
      scopeTotalWeight: 0,
      eventRoll: null,
      eventTotalWeight: 0,
    });
  }

  const scopeRoll = checkedRoll(input.random, scopeTotalWeight, 'random_event.invalid_scope_total');
  const selectedScope = selectWeighted(
    selectableScopes,
    (scope) => input.scopeBudgets[scope],
    scopeRoll,
  );
  const scopeDefinitions = eligibleDefinitions.filter(
    (definition) => definition.primaryScope === selectedScope,
  );
  const eventTotalWeight = scopeDefinitions.reduce(
    (total, definition) => total + definition.rarityWeight,
    0,
  );
  const eventRoll = checkedRoll(input.random, eventTotalWeight, 'random_event.invalid_event_total');
  const selectedDefinition = selectWeighted(
    scopeDefinitions,
    (definition) => definition.rarityWeight,
    eventRoll,
  );

  return Object.freeze({
    eligibleDefinitions,
    candidates,
    selectedDefinition,
    selectedScope,
    scopeRoll,
    scopeTotalWeight,
    eventRoll,
    eventTotalWeight,
  });
}

export const randomEventInstanceStatuses = ['offered', 'resolved', 'expired', 'dismissed'] as const;

export type RandomEventInstanceStatus = (typeof randomEventInstanceStatuses)[number];
export type RandomEventInstanceShape = 'automatic' | 'choice' | 'timed_choice';
export type RandomEventResolutionSource = 'automatic' | 'player' | 'expiry_default';

export const g3RandomEventOutcomeOperators = [
  'journal_observation',
  'research_clue',
  'care_delta',
  'personality_impulse',
  'bond_event',
  'environment_exposure',
  'evolution_evidence',
  'growth_timer_delta',
] as const;

export const reservedRandomEventOutcomeOperators = [
  'item_grant',
  'health_condition',
  'injury',
  'lifespan_delta',
] as const;

export type G3RandomEventOutcomeOperator = (typeof g3RandomEventOutcomeOperators)[number];
export type ReservedRandomEventOutcomeOperator =
  (typeof reservedRandomEventOutcomeOperators)[number];

export type RandomEventOutcomeDefinition =
  | {
      readonly operator: 'journal_observation';
      readonly observationKey: string;
      readonly text: string;
    }
  | {
      readonly operator: 'research_clue';
      readonly clueKey: string;
      readonly text: string;
    }
  | {
      readonly operator: 'care_delta';
      readonly satiety: number;
      readonly energy: number;
      readonly hygiene: number;
      readonly mood: number;
    }
  | { readonly operator: 'personality_impulse'; readonly impulseKey: string }
  | { readonly operator: 'bond_event'; readonly eventKey: string }
  | { readonly operator: 'environment_exposure'; readonly exposureKey: string }
  | {
      readonly operator: 'evolution_evidence';
      readonly evidenceKey: string;
      readonly delta: number;
    }
  | { readonly operator: 'growth_timer_delta'; readonly secondsDelta: number }
  | { readonly operator: 'item_grant'; readonly itemKey: string; readonly quantity: number }
  | { readonly operator: 'health_condition'; readonly conditionKey: string }
  | { readonly operator: 'injury'; readonly injuryKey: string }
  | { readonly operator: 'lifespan_delta'; readonly secondsDelta: number };

export const randomEventOutcomeLimits = Object.freeze({
  maximumOutcomesPerResolution: 8,
  careDeltaAbsolute: 25_000,
  evolutionEvidenceDeltaAbsolute: 100,
  growthTimerDeltaSecondsAbsolute: 3_600,
});

function validateOutcomeKey(value: string, field: string): void {
  if (value.trim().length === 0) {
    throw new DomainInvariantError(
      'random_event.outcome.invalid_key',
      `Random-event outcome ${field} must not be empty`,
    );
  }
}

function validateBoundedInteger(value: number, absoluteLimit: number, field: string): void {
  if (!Number.isSafeInteger(value) || Math.abs(value) > absoluteLimit) {
    throw new DomainInvariantError(
      'random_event.outcome.unbounded_delta',
      `Random-event outcome ${field} must be a safe integer between -${absoluteLimit} and ${absoluteLimit}`,
    );
  }
}

export function validateRandomEventOutcomes(
  outcomes: readonly RandomEventOutcomeDefinition[],
): void {
  if (
    outcomes.length === 0 ||
    outcomes.length > randomEventOutcomeLimits.maximumOutcomesPerResolution
  ) {
    throw new DomainInvariantError(
      'random_event.outcome.invalid_count',
      `A resolved random event must define between one and ${randomEventOutcomeLimits.maximumOutcomesPerResolution} outcomes`,
    );
  }
  for (const outcome of outcomes) {
    if ((reservedRandomEventOutcomeOperators as readonly string[]).includes(outcome.operator)) {
      throw new DomainInvariantError(
        'random_event.outcome.capability_unavailable',
        `Random-event outcome operator ${outcome.operator} is reserved for a later capability`,
      );
    }
    switch (outcome.operator) {
      case 'journal_observation':
        validateOutcomeKey(outcome.observationKey, 'observationKey');
        validateOutcomeKey(outcome.text, 'text');
        break;
      case 'research_clue':
        validateOutcomeKey(outcome.clueKey, 'clueKey');
        validateOutcomeKey(outcome.text, 'text');
        break;
      case 'care_delta':
        validateBoundedInteger(
          outcome.satiety,
          randomEventOutcomeLimits.careDeltaAbsolute,
          'satiety',
        );
        validateBoundedInteger(
          outcome.energy,
          randomEventOutcomeLimits.careDeltaAbsolute,
          'energy',
        );
        validateBoundedInteger(
          outcome.hygiene,
          randomEventOutcomeLimits.careDeltaAbsolute,
          'hygiene',
        );
        validateBoundedInteger(outcome.mood, randomEventOutcomeLimits.careDeltaAbsolute, 'mood');
        break;
      case 'personality_impulse':
        validateOutcomeKey(outcome.impulseKey, 'impulseKey');
        break;
      case 'bond_event':
        validateOutcomeKey(outcome.eventKey, 'eventKey');
        break;
      case 'environment_exposure':
        validateOutcomeKey(outcome.exposureKey, 'exposureKey');
        break;
      case 'evolution_evidence':
        validateOutcomeKey(outcome.evidenceKey, 'evidenceKey');
        validateBoundedInteger(
          outcome.delta,
          randomEventOutcomeLimits.evolutionEvidenceDeltaAbsolute,
          'evolution evidence delta',
        );
        break;
      case 'growth_timer_delta':
        validateBoundedInteger(
          outcome.secondsDelta,
          randomEventOutcomeLimits.growthTimerDeltaSecondsAbsolute,
          'growth timer delta',
        );
        break;
      case 'item_grant':
      case 'health_condition':
      case 'injury':
      case 'lifespan_delta':
        throw new DomainInvariantError(
          'random_event.outcome.capability_unavailable',
          `Random-event outcome operator ${outcome.operator} is reserved for a later capability`,
        );
    }
  }
}

export interface RandomEventInstanceLifecycle {
  readonly shape: RandomEventInstanceShape;
  readonly status: RandomEventInstanceStatus;
  readonly offeredAtMilliseconds: number;
  readonly responseDeadlineMilliseconds: number | null;
  readonly defaultChoiceKey: string | null;
  readonly resolvedChoiceKey: string | null;
  readonly resolutionSource: RandomEventResolutionSource | null;
  readonly resolvedAtMilliseconds: number | null;
  readonly dismissedAtMilliseconds: number | null;
}

export interface RandomEventInstanceDefinition {
  readonly shape: RandomEventInstanceShape;
  readonly choiceKeys: readonly string[];
  readonly responseWindowSeconds: number | null;
  readonly defaultChoiceKey: string | null;
}

function validateInstanceDefinition(definition: RandomEventInstanceDefinition): void {
  const uniqueChoiceCount = new Set(definition.choiceKeys).size;
  if (uniqueChoiceCount !== definition.choiceKeys.length) {
    throw new DomainInvariantError(
      'random_event.instance.duplicate_choice',
      'Random-event instance choices must be unique',
    );
  }

  if (definition.shape === 'automatic') {
    if (
      definition.choiceKeys.length > 0 ||
      definition.responseWindowSeconds !== null ||
      definition.defaultChoiceKey !== null
    ) {
      throw new DomainInvariantError(
        'random_event.instance.invalid_automatic',
        'Automatic events must not define choices or response deadlines',
      );
    }
    return;
  }

  if (definition.choiceKeys.length < 2 || definition.choiceKeys.length > 4) {
    throw new DomainInvariantError(
      'random_event.instance.invalid_choice_count',
      'Choice events must define between two and four choices',
    );
  }

  if (definition.shape === 'choice') {
    if (definition.responseWindowSeconds !== null || definition.defaultChoiceKey !== null) {
      throw new DomainInvariantError(
        'random_event.instance.invalid_choice_deadline',
        'Untimed choice events must not define a response deadline or default choice',
      );
    }
    return;
  }

  if (
    definition.responseWindowSeconds === null ||
    definition.responseWindowSeconds <= 0 ||
    definition.defaultChoiceKey === null ||
    !definition.choiceKeys.includes(definition.defaultChoiceKey)
  ) {
    throw new DomainInvariantError(
      'random_event.instance.invalid_timed_choice',
      'Timed choice events require a positive deadline and a legal safe default',
    );
  }
}

export function createRandomEventInstanceLifecycle(input: {
  readonly definition: RandomEventInstanceDefinition;
  readonly offeredAtMilliseconds: number;
}): RandomEventInstanceLifecycle {
  validateInstanceDefinition(input.definition);
  if (!Number.isSafeInteger(input.offeredAtMilliseconds) || input.offeredAtMilliseconds < 0) {
    throw new DomainInvariantError(
      'random_event.instance.invalid_offer_time',
      'Random-event offer time must be a non-negative safe integer',
    );
  }

  if (input.definition.shape === 'automatic') {
    return Object.freeze({
      shape: input.definition.shape,
      status: 'resolved',
      offeredAtMilliseconds: input.offeredAtMilliseconds,
      responseDeadlineMilliseconds: null,
      defaultChoiceKey: null,
      resolvedChoiceKey: null,
      resolutionSource: 'automatic',
      resolvedAtMilliseconds: input.offeredAtMilliseconds,
      dismissedAtMilliseconds: null,
    });
  }

  const responseDeadlineMilliseconds =
    input.definition.shape === 'timed_choice'
      ? input.offeredAtMilliseconds + input.definition.responseWindowSeconds! * 1000
      : null;
  return Object.freeze({
    shape: input.definition.shape,
    status: 'offered',
    offeredAtMilliseconds: input.offeredAtMilliseconds,
    responseDeadlineMilliseconds,
    defaultChoiceKey: input.definition.defaultChoiceKey,
    resolvedChoiceKey: null,
    resolutionSource: null,
    resolvedAtMilliseconds: null,
    dismissedAtMilliseconds: null,
  });
}

function validateLifecycleNow(nowMilliseconds: number): void {
  if (!Number.isSafeInteger(nowMilliseconds) || nowMilliseconds < 0) {
    throw new DomainInvariantError(
      'random_event.instance.invalid_resolution_time',
      'Random-event resolution time must be a non-negative safe integer',
    );
  }
}

export function expireRandomEventInstance(input: {
  readonly lifecycle: RandomEventInstanceLifecycle;
  readonly nowMilliseconds: number;
}): RandomEventInstanceLifecycle {
  validateLifecycleNow(input.nowMilliseconds);
  if (input.lifecycle.status !== 'offered') return input.lifecycle;
  if (
    input.lifecycle.shape !== 'timed_choice' ||
    input.lifecycle.responseDeadlineMilliseconds === null ||
    input.lifecycle.defaultChoiceKey === null
  ) {
    throw new DomainInvariantError(
      'random_event.instance.not_expirable',
      'Only offered timed choices can expire',
    );
  }
  if (input.nowMilliseconds < input.lifecycle.responseDeadlineMilliseconds) {
    throw new DomainInvariantError(
      'random_event.instance.deadline_open',
      'The random-event response deadline has not elapsed',
    );
  }
  return Object.freeze({
    ...input.lifecycle,
    status: 'expired',
    resolvedChoiceKey: input.lifecycle.defaultChoiceKey,
    resolutionSource: 'expiry_default',
    resolvedAtMilliseconds: input.nowMilliseconds,
  });
}

export function resolveRandomEventInstance(input: {
  readonly lifecycle: RandomEventInstanceLifecycle;
  readonly legalChoiceKeys: readonly string[];
  readonly requestedChoiceKey: string;
  readonly nowMilliseconds: number;
}): RandomEventInstanceLifecycle {
  validateLifecycleNow(input.nowMilliseconds);
  if (input.lifecycle.status !== 'offered') {
    throw new DomainInvariantError(
      'random_event.instance.not_offered',
      'Only an offered random event can accept a choice',
    );
  }
  if (
    input.lifecycle.responseDeadlineMilliseconds !== null &&
    input.nowMilliseconds >= input.lifecycle.responseDeadlineMilliseconds
  ) {
    return expireRandomEventInstance({
      lifecycle: input.lifecycle,
      nowMilliseconds: input.nowMilliseconds,
    });
  }
  if (!input.legalChoiceKeys.includes(input.requestedChoiceKey)) {
    throw new DomainInvariantError(
      'random_event.instance.choice_illegal',
      'The requested random-event choice is not legal for this instance',
    );
  }
  return Object.freeze({
    ...input.lifecycle,
    status: 'resolved',
    resolvedChoiceKey: input.requestedChoiceKey,
    resolutionSource: 'player',
    resolvedAtMilliseconds: input.nowMilliseconds,
  });
}

export function dismissRandomEventInstance(input: {
  readonly lifecycle: RandomEventInstanceLifecycle;
  readonly nowMilliseconds: number;
}): RandomEventInstanceLifecycle {
  validateLifecycleNow(input.nowMilliseconds);
  if (input.lifecycle.status !== 'resolved' && input.lifecycle.status !== 'expired') {
    throw new DomainInvariantError(
      'random_event.instance.not_dismissible',
      'Only resolved or expired random events can be dismissed',
    );
  }
  return Object.freeze({
    ...input.lifecycle,
    status: 'dismissed',
    dismissedAtMilliseconds: input.nowMilliseconds,
  });
}
