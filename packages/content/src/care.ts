import { ContentValidationError } from './errors.js';
import {
  arrayValue,
  enumValue,
  freezeRecord,
  integerValue,
  nullableString,
  ParseContext,
  record,
  stringArray,
  stringValue,
} from './parse-utils.js';
import type {
  CareOptionDefinition,
  CareRuleset,
  CareStatBlock,
  CleaningDefinition,
  ConditionHeartSpeciesOverride,
  ConditionHeartStageProfile,
  ContentStatus,
  EvolutionStage,
  TrainingDrillPoolDefinition,
  TrainingIntensity,
  TrainingMotionPattern,
  TrainingOutcomeDefinition,
  TrainingProgramDefinition,
  TrainingResultGrade,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;
const trainingIntensities = ['calm', 'normal', 'extreme'] as const;
const trainingResultGrades = ['basic', 'good', 'excellent'] as const;
const trainingMotionPatterns = ['drift', 'crossing', 'pulse', 'orbit'] as const;
const careStages = ['Fresh', 'In-Training', 'Rookie', 'Champion', 'Ultimate', 'Mega'] as const;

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

function parseTrainingOutcome(
  value: unknown,
  path: string,
  context: ParseContext,
): TrainingOutcomeDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    grade: enumValue(
      source.grade,
      trainingResultGrades,
      `${path}.grade`,
      context,
    ) as TrainingResultGrade,
    positiveEffectMultiplierMilli: integerValue(
      source.positiveEffectMultiplierMilli,
      `${path}.positiveEffectMultiplierMilli`,
      context,
    ),
    personalityMultiplierMilli: integerValue(
      source.personalityMultiplierMilli,
      `${path}.personalityMultiplierMilli`,
      context,
    ),
    progressUnits: integerValue(source.progressUnits, `${path}.progressUnits`, context),
    conditionChancePermille: integerValue(
      source.conditionChancePermille,
      `${path}.conditionChancePermille`,
      context,
    ),
  });
}

function parseTrainingProgram(
  value: unknown,
  path: string,
  context: ParseContext,
): TrainingProgramDefinition {
  const source = record(value, path, context);
  const option = parseOption(value, path, context);
  const outcomes = Object.freeze(
    arrayValue(source.outcomes, `${path}.outcomes`, context).map((item, index) =>
      parseTrainingOutcome(item, `${path}.outcomes[${index}]`, context),
    ),
  );
  const grades = outcomes.map((outcome) => outcome.grade);
  if (
    outcomes.length !== trainingResultGrades.length ||
    trainingResultGrades.some((grade) => !grades.includes(grade))
  ) {
    context.issue(`${path}.outcomes`, 'must define basic, good, and excellent exactly once');
  }
  const motionPatterns = stringArray(source.motionPatterns, `${path}.motionPatterns`, context);
  if (motionPatterns.length === 0) {
    context.issue(`${path}.motionPatterns`, 'must contain at least one motion pattern');
  }
  for (const pattern of motionPatterns) {
    if (!trainingMotionPatterns.includes(pattern as TrainingMotionPattern)) {
      context.issue(
        `${path}.motionPatterns`,
        `contains unsupported motion pattern ${JSON.stringify(pattern)}`,
      );
    }
  }
  return freezeRecord({
    ...option,
    intensity: enumValue(
      source.intensity,
      trainingIntensities,
      `${path}.intensity`,
      context,
    ) as TrainingIntensity,
    defaultDrillKey: stringValue(source.defaultDrillKey, `${path}.defaultDrillKey`, context),
    motionPatterns: motionPatterns as readonly TrainingMotionPattern[],
    cycleDurationMilliseconds: integerValue(
      source.cycleDurationMilliseconds,
      `${path}.cycleDurationMilliseconds`,
      context,
    ),
    sessionDurationSeconds: integerValue(
      source.sessionDurationSeconds,
      `${path}.sessionDurationSeconds`,
      context,
    ),
    excellentRadiusMilli: integerValue(
      source.excellentRadiusMilli,
      `${path}.excellentRadiusMilli`,
      context,
    ),
    goodRadiusMilli: integerValue(source.goodRadiusMilli, `${path}.goodRadiusMilli`, context),
    riskConditionKey: nullableString(source.riskConditionKey, `${path}.riskConditionKey`, context),
    outcomes,
  });
}

function parseTrainingDrillPool(
  value: unknown,
  path: string,
  context: ParseContext,
): TrainingDrillPoolDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    speciesKeys: stringArray(source.speciesKeys, `${path}.speciesKeys`, context),
    programKey: stringValue(source.programKey, `${path}.programKey`, context),
    drillKeys: stringArray(source.drillKeys, `${path}.drillKeys`, context),
    requiredEnvironmentExposureKeys:
      source.requiredEnvironmentExposureKeys === undefined
        ? Object.freeze([])
        : stringArray(
            source.requiredEnvironmentExposureKeys,
            `${path}.requiredEnvironmentExposureKeys`,
            context,
          ),
    requiredConditionHistoryKeys:
      source.requiredConditionHistoryKeys === undefined
        ? Object.freeze([])
        : stringArray(
            source.requiredConditionHistoryKeys,
            `${path}.requiredConditionHistoryKeys`,
            context,
          ),
  });
}

function parseCleaning(value: unknown, path: string, context: ParseContext): CleaningDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    hygieneTarget: integerValue(source.hygieneTarget, `${path}.hygieneTarget`, context),
    moodDelta: integerValue(source.moodDelta, `${path}.moodDelta`, context),
  });
}

function parseConditionHeartStageProfile(
  value: unknown,
  path: string,
  context: ParseContext,
): ConditionHeartStageProfile {
  const source = record(value, path, context);
  return freezeRecord({
    stage: enumValue(source.stage, careStages, `${path}.stage`, context) as Exclude<
      EvolutionStage,
      'Egg'
    >,
    maximumConditionHearts: integerValue(
      source.maximumConditionHearts,
      `${path}.maximumConditionHearts`,
      context,
    ),
  });
}

function parseConditionHeartSpeciesOverride(
  value: unknown,
  path: string,
  context: ParseContext,
): ConditionHeartSpeciesOverride {
  const source = record(value, path, context);
  return freezeRecord({
    speciesKey: stringValue(source.speciesKey, `${path}.speciesKey`, context),
    maximumConditionHearts: integerValue(
      source.maximumConditionHearts,
      `${path}.maximumConditionHearts`,
      context,
    ),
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
  const trainingPrograms = Object.freeze(
    arrayValue(source.trainingPrograms, '$.trainingPrograms', context).map((item, index) =>
      parseTrainingProgram(item, `$.trainingPrograms[${index}]`, context),
    ),
  );
  const trainingDrillPools = Object.freeze(
    arrayValue(source.trainingDrillPools, '$.trainingDrillPools', context).map((item, index) =>
      parseTrainingDrillPool(item, `$.trainingDrillPools[${index}]`, context),
    ),
  );
  const conditionHeartProfilesSource = record(
    source.conditionHeartProfiles,
    '$.conditionHeartProfiles',
    context,
  );
  const conditionHeartStages = Object.freeze(
    arrayValue(conditionHeartProfilesSource.stages, '$.conditionHeartProfiles.stages', context).map(
      (item, index) =>
        parseConditionHeartStageProfile(item, `$.conditionHeartProfiles.stages[${index}]`, context),
    ),
  );
  const conditionHeartSpeciesOverrides = Object.freeze(
    arrayValue(
      conditionHeartProfilesSource.speciesOverrides,
      '$.conditionHeartProfiles.speciesOverrides',
      context,
    ).map((item, index) =>
      parseConditionHeartSpeciesOverride(
        item,
        `$.conditionHeartProfiles.speciesOverrides[${index}]`,
        context,
      ),
    ),
  );

  for (const [path, options] of [
    ['$.foods', foods],
    ['$.trainingPrograms', trainingPrograms],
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
    trainingPrograms,
    trainingDrillPools,
    trainingActivities,
    conditionHeartProfiles: freezeRecord({
      stages: conditionHeartStages,
      speciesOverrides: conditionHeartSpeciesOverrides,
    }),
    cleaning: parseCleaning(source.cleaning, '$.cleaning', context),
  });

  if (result.statScale !== 1000) context.issue('$.statScale', 'must equal 1000');
  if (!/^care\.[a-z0-9_.-]+$/.test(result.rulesetKey)) {
    context.issue('$.rulesetKey', 'must match care.<lowercase_key>');
  }
  const stageKeys = result.conditionHeartProfiles.stages.map((profile) => profile.stage);
  if (
    stageKeys.length !== careStages.length ||
    careStages.some((stage) => !stageKeys.includes(stage)) ||
    new Set(stageKeys).size !== stageKeys.length
  ) {
    context.issue(
      '$.conditionHeartProfiles.stages',
      'must define every non-Egg stage exactly once',
    );
  }
  for (const [path, profiles] of [
    ['$.conditionHeartProfiles.stages', result.conditionHeartProfiles.stages],
    ['$.conditionHeartProfiles.speciesOverrides', result.conditionHeartProfiles.speciesOverrides],
  ] as const) {
    for (const [index, profile] of profiles.entries()) {
      if (profile.maximumConditionHearts < 1 || profile.maximumConditionHearts > 8) {
        context.issue(`${path}[${index}].maximumConditionHearts`, 'must be between 1 and 8');
      }
    }
  }
  const speciesKeys = result.conditionHeartProfiles.speciesOverrides.map(
    (profile) => profile.speciesKey,
  );
  if (new Set(speciesKeys).size !== speciesKeys.length) {
    context.issue('$.conditionHeartProfiles.speciesOverrides', 'species keys must be unique');
  }
  for (const [index, profile] of result.conditionHeartProfiles.speciesOverrides.entries()) {
    if (!/^species\.[a-z0-9_]+$/.test(profile.speciesKey)) {
      context.issue(
        `$.conditionHeartProfiles.speciesOverrides[${index}].speciesKey`,
        'must reference a stable species.* key',
      );
    }
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
