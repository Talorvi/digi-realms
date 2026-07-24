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
import {
  environmentAffinityKeys,
  evolutionStages,
  type ContentStatus,
  type EnvironmentAffinityDefinition,
  type EnvironmentAffinityKey,
  type EnvironmentAffinityValues,
  type EnvironmentExposureDefinition,
  type EnvironmentRuleset,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;
const sourceKinds = ['habitat_interaction', 'random_event'] as const;

function parseAffinityValues(
  value: unknown,
  path: string,
  context: ParseContext,
): EnvironmentAffinityValues {
  const source = record(value, path, context);
  return freezeRecord(
    Object.fromEntries(
      environmentAffinityKeys.map((key) => [
        key,
        integerValue(source[key], `${path}.${key}`, context),
      ]),
    ) as Record<EnvironmentAffinityKey, number>,
  );
}

function parseAffinityDefinition(
  value: unknown,
  path: string,
  context: ParseContext,
): EnvironmentAffinityDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: enumValue(source.key, environmentAffinityKeys, `${path}.key`, context),
    labelKey: stringValue(source.labelKey, `${path}.labelKey`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
  });
}

function parseExposure(
  value: unknown,
  path: string,
  context: ParseContext,
): EnvironmentExposureDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
    sourceKind: enumValue(source.sourceKind, sourceKinds, `${path}.sourceKind`, context),
    eligibleSpeciesKeys: Object.freeze(
      arrayValue(source.eligibleSpeciesKeys, `${path}.eligibleSpeciesKeys`, context).map(
        (item, index) => stringValue(item, `${path}.eligibleSpeciesKeys[${index}]`, context),
      ),
    ),
    eligibleStages: Object.freeze(
      arrayValue(source.eligibleStages, `${path}.eligibleStages`, context).map((item, index) =>
        enumValue(item, evolutionStages, `${path}.eligibleStages[${index}]`, context),
      ),
    ),
    deltas: parseAffinityValues(source.deltas, `${path}.deltas`, context),
  });
}

export function parseEnvironmentRuleset(
  value: unknown,
  sourceName = 'environment ruleset',
): EnvironmentRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const affinities = Object.freeze(
    arrayValue(source.affinities, '$.affinities', context).map((item, index) =>
      parseAffinityDefinition(item, `$.affinities[${index}]`, context),
    ),
  );
  const exposures = Object.freeze(
    arrayValue(source.exposures, '$.exposures', context).map((item, index) =>
      parseExposure(item, `$.exposures[${index}]`, context),
    ),
  );
  const repetitionMultipliers = Object.freeze(
    arrayValue(source.repetitionMultipliers, '$.repetitionMultipliers', context).map(
      (item, index) => integerValue(item, `$.repetitionMultipliers[${index}]`, context),
    ),
  );

  const affinityKeys = affinities.map((affinity) => affinity.key);
  if (affinities.length !== environmentAffinityKeys.length) {
    context.issue(
      '$.affinities',
      `must define exactly ${environmentAffinityKeys.length} affinities`,
    );
  }
  if (new Set(affinityKeys).size !== affinityKeys.length) {
    context.issue('$.affinities', 'affinity keys must be unique');
  }
  for (const key of environmentAffinityKeys) {
    if (!affinityKeys.includes(key))
      context.issue('$.affinities', `missing canonical affinity ${key}`);
  }

  const exposureKeys = exposures.map((exposure) => exposure.key);
  if (new Set(exposureKeys).size !== exposureKeys.length) {
    context.issue('$.exposures', 'exposure keys must be unique');
  }
  exposures.forEach((exposure, index) => {
    if (exposure.eligibleSpeciesKeys.length === 0) {
      context.issue(`$.exposures[${index}].eligibleSpeciesKeys`, 'must not be empty');
    }
    if (new Set(exposure.eligibleSpeciesKeys).size !== exposure.eligibleSpeciesKeys.length) {
      context.issue(`$.exposures[${index}].eligibleSpeciesKeys`, 'must be unique');
    }
    if (exposure.eligibleStages.length === 0) {
      context.issue(`$.exposures[${index}].eligibleStages`, 'must not be empty');
    }
    if (new Set(exposure.eligibleStages).size !== exposure.eligibleStages.length) {
      context.issue(`$.exposures[${index}].eligibleStages`, 'must be unique');
    }
    if (environmentAffinityKeys.every((key) => exposure.deltas[key] === 0)) {
      context.issue(`$.exposures[${index}].deltas`, 'must change at least one affinity');
    }
  });

  if (repetitionMultipliers.length === 0 || repetitionMultipliers[0] !== 1000) {
    context.issue('$.repetitionMultipliers', 'first multiplier must equal 1000');
  }
  repetitionMultipliers.forEach((multiplier, index) => {
    if (multiplier <= 0 || multiplier > 1000) {
      context.issue(`$.repetitionMultipliers[${index}]`, 'must be between 1 and 1000');
    }
    const previous = repetitionMultipliers[index - 1];
    if (previous !== undefined && multiplier > previous) {
      context.issue('$.repetitionMultipliers', 'must be non-increasing');
    }
  });

  const initialState = parseAffinityValues(source.initialState, '$.initialState', context);
  for (const key of environmentAffinityKeys) {
    if (initialState[key] < 0 || initialState[key] > 1000) {
      context.issue(`$.initialState.${key}`, 'must be between 0 and 1000');
    }
  }

  const result: EnvironmentRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    affinityScale: integerValue(source.affinityScale, '$.affinityScale', context) as 1000,
    stableLabelThreshold: integerValue(
      source.stableLabelThreshold,
      '$.stableLabelThreshold',
      context,
    ),
    repetitionMultipliers,
    affinities,
    initialState,
    exposures,
  });

  if (result.affinityScale !== 1000) context.issue('$.affinityScale', 'must equal 1000');
  if (result.stableLabelThreshold <= 0 || result.stableLabelThreshold > result.affinityScale) {
    context.issue('$.stableLabelThreshold', 'must be between 1 and affinityScale');
  }
  if (!/^environment\.[a-z0-9_.-]+$/.test(result.rulesetKey)) {
    context.issue('$.rulesetKey', 'must match environment.<lowercase_key>');
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
