import { ContentValidationError } from './errors.js';
import {
  arrayValue,
  booleanValue,
  enumValue,
  freezeRecord,
  integerValue,
  ParseContext,
  record,
  stringArray,
  stringValue,
} from './parse-utils.js';
import {
  environmentAffinityKeys,
  evolutionStages,
  personalityAxisKeys,
  randomEventOutcomeCapabilities,
  randomEventScopeKeys,
  randomEventShapeKeys,
  type ContentStatus,
  type EnvironmentAffinityKey,
  type PersonalityAxisKey,
  type RandomEventAxisEligibility,
  type RandomEventCatalog,
  type RandomEventChoiceDefinition,
  type RandomEventDefinition,
  type RandomEventEligibility,
  type RandomEventNumericRange,
  type RandomEventOutcome,
  type RandomEventOutcomeCapability,
  type RandomEventScope,
  type RandomEventScopeBudgets,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;
const outcomeOperators = [
  'journal_observation',
  'research_clue',
  'care_delta',
  'personality_impulse',
  'bond_event',
  'environment_exposure',
  'evolution_evidence',
  'growth_timer_delta',
  'item_grant',
  'health_condition',
  'injury',
  'lifespan_delta',
] as const;

const outcomeCapabilities: Readonly<
  Record<(typeof outcomeOperators)[number], RandomEventOutcomeCapability>
> = Object.freeze({
  journal_observation: 'journal',
  research_clue: 'research',
  care_delta: 'care',
  personality_impulse: 'personality',
  bond_event: 'bond',
  environment_exposure: 'environment',
  evolution_evidence: 'evolution',
  growth_timer_delta: 'growth_timer',
  item_grant: 'inventory',
  health_condition: 'health',
  injury: 'health',
  lifespan_delta: 'lifespan',
});

const activeOutcomeCapabilities = [
  'journal',
  'research',
  'care',
  'personality',
  'bond',
  'environment',
  'evolution',
  'growth_timer',
] as const satisfies readonly RandomEventOutcomeCapability[];

const maximumOutcomesPerResolution = 8;

function boundedInteger(
  value: unknown,
  path: string,
  context: ParseContext,
  minimum: number,
  maximum: number,
): number {
  const result = integerValue(value, path, context);
  if (result < minimum || result > maximum) {
    context.issue(path, `must be between ${minimum} and ${maximum}`);
  }
  return result;
}

export function randomEventOutcomeCapability(
  outcome: RandomEventOutcome,
): RandomEventOutcomeCapability {
  return outcomeCapabilities[outcome.operator];
}

function nullableInteger(value: unknown, path: string, context: ParseContext): number | null {
  if (value === null) return null;
  return integerValue(value, path, context);
}

function nullableBoolean(value: unknown, path: string, context: ParseContext): boolean | null {
  if (value === null) return null;
  return booleanValue(value, path, context);
}

function parseRange(value: unknown, path: string, context: ParseContext): RandomEventNumericRange {
  const source = record(value, path, context);
  const minimum = nullableInteger(source.minimum, `${path}.minimum`, context);
  const maximum = nullableInteger(source.maximum, `${path}.maximum`, context);
  if (minimum !== null && maximum !== null && minimum > maximum) {
    context.issue(path, 'minimum must not exceed maximum');
  }
  return freezeRecord({ minimum, maximum });
}

function parseAxisEligibility<Key extends string>(
  value: unknown,
  path: string,
  context: ParseContext,
  keys: readonly [Key, ...Key[]],
): RandomEventAxisEligibility<Key> {
  const source = record(value, path, context);
  const minimum = nullableInteger(source.minimum, `${path}.minimum`, context);
  const maximum = nullableInteger(source.maximum, `${path}.maximum`, context);
  if (minimum !== null && maximum !== null && minimum > maximum) {
    context.issue(path, 'minimum must not exceed maximum');
  }
  return freezeRecord({
    key: enumValue(source.key, keys, `${path}.key`, context),
    minimum,
    maximum,
  });
}

function parseOutcome(value: unknown, path: string, context: ParseContext): RandomEventOutcome {
  const source = record(value, path, context);
  const operator = enumValue(source.operator, outcomeOperators, `${path}.operator`, context);
  switch (operator) {
    case 'journal_observation':
      return freezeRecord({
        operator,
        observationKey: stringValue(source.observationKey, `${path}.observationKey`, context),
        text: stringValue(source.text, `${path}.text`, context),
      });
    case 'research_clue':
      return freezeRecord({
        operator,
        clueKey: stringValue(source.clueKey, `${path}.clueKey`, context),
        text: stringValue(source.text, `${path}.text`, context),
      });
    case 'care_delta':
      return freezeRecord({
        operator,
        satiety: boundedInteger(source.satiety, `${path}.satiety`, context, -25_000, 25_000),
        energy: boundedInteger(source.energy, `${path}.energy`, context, -25_000, 25_000),
        hygiene: boundedInteger(source.hygiene, `${path}.hygiene`, context, -25_000, 25_000),
        mood: boundedInteger(source.mood, `${path}.mood`, context, -25_000, 25_000),
      });
    case 'personality_impulse':
      return freezeRecord({
        operator,
        impulseKey: stringValue(source.impulseKey, `${path}.impulseKey`, context),
      });
    case 'bond_event':
      return freezeRecord({
        operator,
        eventKey: stringValue(source.eventKey, `${path}.eventKey`, context),
      });
    case 'environment_exposure':
      return freezeRecord({
        operator,
        exposureKey: stringValue(source.exposureKey, `${path}.exposureKey`, context),
      });
    case 'evolution_evidence':
      return freezeRecord({
        operator,
        evidenceKey: stringValue(source.evidenceKey, `${path}.evidenceKey`, context),
        delta: boundedInteger(source.delta, `${path}.delta`, context, -100, 100),
      });
    case 'growth_timer_delta':
      return freezeRecord({
        operator,
        secondsDelta: boundedInteger(
          source.secondsDelta,
          `${path}.secondsDelta`,
          context,
          -3_600,
          3_600,
        ),
      });
    case 'lifespan_delta':
      return freezeRecord({
        operator,
        secondsDelta: integerValue(source.secondsDelta, `${path}.secondsDelta`, context),
      });
    case 'item_grant':
      return freezeRecord({
        operator,
        itemKey: stringValue(source.itemKey, `${path}.itemKey`, context),
        quantity: integerValue(source.quantity, `${path}.quantity`, context),
      });
    case 'health_condition':
      return freezeRecord({
        operator,
        conditionKey: stringValue(source.conditionKey, `${path}.conditionKey`, context),
      });
    case 'injury':
      return freezeRecord({
        operator,
        injuryKey: stringValue(source.injuryKey, `${path}.injuryKey`, context),
      });
  }
}

function parseOutcomes(
  value: unknown,
  path: string,
  context: ParseContext,
): readonly RandomEventOutcome[] {
  const source = arrayValue(value, path, context);
  if (source.length > maximumOutcomesPerResolution) {
    context.issue(path, `must contain at most ${maximumOutcomesPerResolution} outcomes`);
  }
  return Object.freeze(
    source.map((item, index) => parseOutcome(item, `${path}[${index}]`, context)),
  );
}

function parseChoice(
  value: unknown,
  path: string,
  context: ParseContext,
): RandomEventChoiceDefinition {
  const source = record(value, path, context);
  const outcomes = parseOutcomes(source.outcomes, `${path}.outcomes`, context);
  if (outcomes.length === 0) context.issue(`${path}.outcomes`, 'must not be empty');
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
    outcomes,
  });
}

function parseEligibility(
  value: unknown,
  path: string,
  context: ParseContext,
): RandomEventEligibility {
  const source = record(value, path, context);
  const careSource = record(source.care, `${path}.care`, context);
  const contextSource = record(source.context, `${path}.context`, context);
  const personalityAxes = Object.freeze(
    arrayValue(source.personalityAxes, `${path}.personalityAxes`, context).map((item, index) =>
      parseAxisEligibility<PersonalityAxisKey>(
        item,
        `${path}.personalityAxes[${index}]`,
        context,
        personalityAxisKeys,
      ),
    ),
  );
  const environmentAffinities = Object.freeze(
    arrayValue(source.environmentAffinities, `${path}.environmentAffinities`, context).map(
      (item, index) =>
        parseAxisEligibility<EnvironmentAffinityKey>(
          item,
          `${path}.environmentAffinities[${index}]`,
          context,
          environmentAffinityKeys,
        ),
    ),
  );
  if (new Set(personalityAxes.map((selector) => selector.key)).size !== personalityAxes.length) {
    context.issue(`${path}.personalityAxes`, 'axis keys must be unique');
  }
  if (
    new Set(environmentAffinities.map((selector) => selector.key)).size !==
    environmentAffinities.length
  ) {
    context.issue(`${path}.environmentAffinities`, 'affinity keys must be unique');
  }

  const minimumFormSequence = nullableInteger(
    source.minimumFormSequence,
    `${path}.minimumFormSequence`,
    context,
  );
  const maximumFormSequence = nullableInteger(
    source.maximumFormSequence,
    `${path}.maximumFormSequence`,
    context,
  );
  const minimumAgeSeconds = nullableInteger(
    source.minimumAgeSeconds,
    `${path}.minimumAgeSeconds`,
    context,
  );
  const maximumAgeSeconds = nullableInteger(
    source.maximumAgeSeconds,
    `${path}.maximumAgeSeconds`,
    context,
  );
  const minimumBondExperience = nullableInteger(
    source.minimumBondExperience,
    `${path}.minimumBondExperience`,
    context,
  );
  const maximumBondExperience = nullableInteger(
    source.maximumBondExperience,
    `${path}.maximumBondExperience`,
    context,
  );
  for (const [rangeName, minimum, maximum] of [
    ['form sequence', minimumFormSequence, maximumFormSequence],
    ['age seconds', minimumAgeSeconds, maximumAgeSeconds],
    ['bond experience', minimumBondExperience, maximumBondExperience],
  ] as const) {
    if (minimum !== null && minimum < 0) {
      context.issue(path, `${rangeName} minimum must be non-negative`);
    }
    if (maximum !== null && maximum < 0) {
      context.issue(path, `${rangeName} maximum must be non-negative`);
    }
    if (minimum !== null && maximum !== null && minimum > maximum) {
      context.issue(path, `${rangeName} minimum must not exceed maximum`);
    }
  }

  const requiredPriorEventKeys = stringArray(
    source.requiredPriorEventKeys,
    `${path}.requiredPriorEventKeys`,
    context,
  );
  const excludedPriorEventKeys = stringArray(
    source.excludedPriorEventKeys,
    `${path}.excludedPriorEventKeys`,
    context,
  );
  for (const eventKey of requiredPriorEventKeys) {
    if (excludedPriorEventKeys.includes(eventKey)) {
      context.issue(path, `prior event ${eventKey} cannot be both required and excluded`);
    }
  }

  return freezeRecord({
    stages: Object.freeze(
      arrayValue(source.stages, `${path}.stages`, context).map((item, index) =>
        enumValue(item, evolutionStages, `${path}.stages[${index}]`, context),
      ),
    ),
    speciesKeys: stringArray(source.speciesKeys, `${path}.speciesKeys`, context),
    originLineKeys: stringArray(source.originLineKeys, `${path}.originLineKeys`, context),
    requiredRouteKeys: stringArray(source.requiredRouteKeys, `${path}.requiredRouteKeys`, context),
    minimumFormSequence,
    maximumFormSequence,
    minimumAgeSeconds,
    maximumAgeSeconds,
    care: freezeRecord({
      asleep: nullableBoolean(careSource.asleep, `${path}.care.asleep`, context),
      satiety: parseRange(careSource.satiety, `${path}.care.satiety`, context),
      energy: parseRange(careSource.energy, `${path}.care.energy`, context),
      hygiene: parseRange(careSource.hygiene, `${path}.care.hygiene`, context),
      mood: parseRange(careSource.mood, `${path}.care.mood`, context),
    }),
    minimumBondExperience,
    maximumBondExperience,
    bondLevelKeys: stringArray(source.bondLevelKeys, `${path}.bondLevelKeys`, context),
    personalityAxes,
    environmentAffinities,
    requiredPriorEventKeys,
    excludedPriorEventKeys,
    context: freezeRecord({
      habitatKeys: stringArray(contextSource.habitatKeys, `${path}.context.habitatKeys`, context),
      regionKeys: stringArray(contextSource.regionKeys, `${path}.context.regionKeys`, context),
      seasonKeys: stringArray(contextSource.seasonKeys, `${path}.context.seasonKeys`, context),
      expeditionStates: stringArray(
        contextSource.expeditionStates,
        `${path}.context.expeditionStates`,
        context,
      ),
      healthStates: stringArray(
        contextSource.healthStates,
        `${path}.context.healthStates`,
        context,
      ),
    }),
  });
}

function contextSelectorCount(eligibility: RandomEventEligibility): number {
  return Object.values(eligibility.context).reduce((total, values) => total + values.length, 0);
}

function parseEvent(value: unknown, path: string, context: ParseContext): RandomEventDefinition {
  const source = record(value, path, context);
  const primaryScope = enumValue(
    source.primaryScope,
    randomEventScopeKeys,
    `${path}.primaryScope`,
    context,
  );
  const shape = enumValue(source.shape, randomEventShapeKeys, `${path}.shape`, context);
  const eligibility = parseEligibility(source.eligibility, `${path}.eligibility`, context);
  const automaticOutcomes = parseOutcomes(
    source.automaticOutcomes,
    `${path}.automaticOutcomes`,
    context,
  );
  const choices = Object.freeze(
    arrayValue(source.choices, `${path}.choices`, context).map((item, index) =>
      parseChoice(item, `${path}.choices[${index}]`, context),
    ),
  );
  const responseWindowSeconds = nullableInteger(
    source.responseWindowSeconds,
    `${path}.responseWindowSeconds`,
    context,
  );
  const defaultChoiceKey =
    source.defaultChoiceKey === null
      ? null
      : stringValue(source.defaultChoiceKey, `${path}.defaultChoiceKey`, context);
  const choiceKeys = choices.map((choice) => choice.key);
  if (new Set(choiceKeys).size !== choiceKeys.length) {
    context.issue(`${path}.choices`, 'choice keys must be unique');
  }

  if (shape === 'choice' || shape === 'timed_choice') {
    if (choices.length < 2 || choices.length > 4) {
      context.issue(`${path}.choices`, 'choice events must define two to four choices');
    }
    if (automaticOutcomes.length > 0) {
      context.issue(
        `${path}.automaticOutcomes`,
        'choice events must not define automatic outcomes',
      );
    }
  } else {
    if (choices.length > 0)
      context.issue(`${path}.choices`, `${shape} events must not define choices`);
    if (automaticOutcomes.length === 0) {
      context.issue(`${path}.automaticOutcomes`, `${shape} events must define an outcome`);
    }
  }
  if (shape === 'timed_choice') {
    if (responseWindowSeconds === null || responseWindowSeconds <= 0) {
      context.issue(
        `${path}.responseWindowSeconds`,
        'timed choices require a positive response window',
      );
    }
    if (defaultChoiceKey === null || !choiceKeys.includes(defaultChoiceKey)) {
      context.issue(`${path}.defaultChoiceKey`, 'timed choices require a legal default choice');
    }
  } else if (responseWindowSeconds !== null || defaultChoiceKey !== null) {
    context.issue(path, 'only timed choices may define a response window or default choice');
  }

  const scopeSelectorPresent: Readonly<Record<RandomEventScope, boolean>> = Object.freeze({
    universal: true,
    stage: eligibility.stages.length > 0,
    origin_line: eligibility.originLineKeys.length > 0,
    species: eligibility.speciesKeys.length > 0,
    route_history:
      eligibility.requiredRouteKeys.length > 0 || eligibility.requiredPriorEventKeys.length > 0,
    contextual: contextSelectorCount(eligibility) > 0,
  });
  if (!scopeSelectorPresent[primaryScope]) {
    context.issue(
      `${path}.eligibility`,
      `primary scope ${primaryScope} requires a matching selector`,
    );
  }

  const rarityWeight = integerValue(source.rarityWeight, `${path}.rarityWeight`, context);
  const cooldownSeconds = integerValue(source.cooldownSeconds, `${path}.cooldownSeconds`, context);
  if (rarityWeight <= 0) context.issue(`${path}.rarityWeight`, 'must be positive');
  if (cooldownSeconds < 0) context.issue(`${path}.cooldownSeconds`, 'must be non-negative');

  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    definitionVersion: stringValue(source.definitionVersion, `${path}.definitionVersion`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
    primaryScope,
    shape,
    rarityKey: stringValue(source.rarityKey, `${path}.rarityKey`, context),
    rarityWeight,
    cooldownSeconds,
    eligibility,
    automaticOutcomes,
    choices,
    responseWindowSeconds,
    defaultChoiceKey,
  });
}

function eventOutcomes(event: RandomEventDefinition): readonly RandomEventOutcome[] {
  return [...event.automaticOutcomes, ...event.choices.flatMap((choice) => choice.outcomes)];
}

export function parseRandomEventCatalog(
  value: unknown,
  sourceName = 'random-event catalog',
): RandomEventCatalog {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const budgetSource = record(source.scopeBudgets, '$.scopeBudgets', context);
  const scopeBudgets = freezeRecord(
    Object.fromEntries(
      randomEventScopeKeys.map((scope) => [
        scope,
        integerValue(budgetSource[scope], `$.scopeBudgets.${scope}`, context),
      ]),
    ) as Record<RandomEventScope, number>,
  ) as RandomEventScopeBudgets;
  for (const scope of randomEventScopeKeys) {
    if (scopeBudgets[scope] < 0) context.issue(`$.scopeBudgets.${scope}`, 'must be non-negative');
  }
  if (randomEventScopeKeys.every((scope) => scopeBudgets[scope] === 0)) {
    context.issue('$.scopeBudgets', 'at least one scope budget must be positive');
  }

  const enabledOutcomeCapabilities = Object.freeze(
    arrayValue(source.enabledOutcomeCapabilities, '$.enabledOutcomeCapabilities', context).map(
      (item, index) =>
        enumValue(
          item,
          randomEventOutcomeCapabilities,
          `$.enabledOutcomeCapabilities[${index}]`,
          context,
        ),
    ),
  );
  if (new Set(enabledOutcomeCapabilities).size !== enabledOutcomeCapabilities.length) {
    context.issue('$.enabledOutcomeCapabilities', 'capabilities must be unique');
  }
  for (const capability of enabledOutcomeCapabilities) {
    if (!(activeOutcomeCapabilities as readonly string[]).includes(capability)) {
      context.issue(
        '$.enabledOutcomeCapabilities',
        `capability ${capability} is reserved until its owning gameplay domain is enabled`,
      );
    }
  }

  const events = Object.freeze(
    arrayValue(source.events, '$.events', context).map((item, index) =>
      parseEvent(item, `$.events[${index}]`, context),
    ),
  );
  const eventKeys = events.map((event) => event.key);
  if (events.length === 0) context.issue('$.events', 'must not be empty');
  if (new Set(eventKeys).size !== eventKeys.length) {
    context.issue('$.events', 'event keys must be unique');
  }
  events.forEach((event, index) => {
    for (const outcome of eventOutcomes(event)) {
      const capability = randomEventOutcomeCapability(outcome);
      if (!enabledOutcomeCapabilities.includes(capability)) {
        context.issue(
          `$.events[${index}]`,
          `outcome capability ${capability} is not enabled for this catalog`,
        );
      }
    }
  });

  const result: RandomEventCatalog = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    catalogKey: stringValue(source.catalogKey, '$.catalogKey', context),
    catalogVersion: stringValue(source.catalogVersion, '$.catalogVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    scopeBudgets,
    enabledOutcomeCapabilities,
    events,
  });
  if (!/^event_catalog\.[a-z0-9_.-]+$/.test(result.catalogKey)) {
    context.issue('$.catalogKey', 'must match event_catalog.<lowercase_key>');
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
