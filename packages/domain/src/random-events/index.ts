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
