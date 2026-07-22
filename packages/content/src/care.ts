import { ContentValidationError } from './errors.js';
import {
  arrayValue,
  enumValue,
  freezeRecord,
  integerValue,
  ParseContext,
  record,
  stringValue,
} from './parse-utils.js';
import type {
  CareOptionDefinition,
  CareRuleset,
  CareStatBlock,
  CleaningDefinition,
  ContentStatus,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;

function parseStatBlock(value: unknown, path: string, context: ParseContext): CareStatBlock {
  const source = record(value, path, context);
  return freezeRecord({
    satiety: integerValue(source.satiety, `${path}.satiety`, context),
    energy: integerValue(source.energy, `${path}.energy`, context),
    hygiene: integerValue(source.hygiene, `${path}.hygiene`, context),
    mood: integerValue(source.mood, `${path}.mood`, context),
  });
}

function parseOption(value: unknown, path: string, context: ParseContext): CareOptionDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
    satietyDelta: integerValue(source.satietyDelta, `${path}.satietyDelta`, context),
    energyDelta: integerValue(source.energyDelta, `${path}.energyDelta`, context),
    hygieneDelta: integerValue(source.hygieneDelta, `${path}.hygieneDelta`, context),
    moodDelta: integerValue(source.moodDelta, `${path}.moodDelta`, context),
  });
}

function parseCleaning(value: unknown, path: string, context: ParseContext): CleaningDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    hygieneTarget: integerValue(source.hygieneTarget, `${path}.hygieneTarget`, context),
    moodDelta: integerValue(source.moodDelta, `${path}.moodDelta`, context),
  });
}

export function parseCareRuleset(value: unknown, sourceName = 'care ruleset'): CareRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const foods = Object.freeze(
    arrayValue(source.foods, '$.foods', context).map((item, index) =>
      parseOption(item, `$.foods[${index}]`, context),
    ),
  );
  const trainingActivities = Object.freeze(
    arrayValue(source.trainingActivities, '$.trainingActivities', context).map((item, index) =>
      parseOption(item, `$.trainingActivities[${index}]`, context),
    ),
  );

  for (const [path, options] of [
    ['$.foods', foods],
    ['$.trainingActivities', trainingActivities],
  ] as const) {
    const keys = options.map((option) => option.key);
    if (new Set(keys).size !== keys.length) context.issue(path, 'option keys must be unique');
  }

  const result: CareRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    statScale: integerValue(source.statScale, '$.statScale', context) as 1000,
    initialState: parseStatBlock(source.initialState, '$.initialState', context),
    awakeRatesPerHour: parseStatBlock(source.awakeRatesPerHour, '$.awakeRatesPerHour', context),
    asleepRatesPerHour: parseStatBlock(source.asleepRatesPerHour, '$.asleepRatesPerHour', context),
    foods,
    trainingActivities,
    cleaning: parseCleaning(source.cleaning, '$.cleaning', context),
  });

  if (result.statScale !== 1000) context.issue('$.statScale', 'must equal 1000');
  if (!/^care\.[a-z0-9_.-]+$/.test(result.rulesetKey)) {
    context.issue('$.rulesetKey', 'must match care.<lowercase_key>');
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
