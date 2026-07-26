import { ContentValidationError } from './errors.js';
import {
  arrayValue,
  enumValue,
  freezeRecord,
  integerValue,
  optionalValue,
  ParseContext,
  record,
  stringValue,
} from './parse-utils.js';
import {
  environmentAffinityKeys,
  evolutionStages,
  terrariumConditionKeys,
  terrariumSlotKeys,
  type ContentStatus,
  type EnvironmentAffinityDefinition,
  type EnvironmentAffinityKey,
  type EnvironmentAffinityValues,
  type EnvironmentExposureDefinition,
  type EnvironmentRuleset,
  type TerrariumConditionKey,
  type TerrariumConditionValues,
  type TerrariumDecorationDefinition,
  type TerrariumPreferredRanges,
  type TerrariumPreferenceProfile,
  type TerrariumRuleset,
  type TerrariumSlotDefinition,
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

function parseTerrariumConditionValues(
  value: unknown,
  path: string,
  context: ParseContext,
): TerrariumConditionValues {
  const source = record(value, path, context);
  return freezeRecord(
    Object.fromEntries(
      terrariumConditionKeys.map((key) => [
        key,
        integerValue(source[key], `${path}.${key}`, context),
      ]),
    ) as Record<TerrariumConditionKey, number>,
  );
}

function parseTerrariumPreferredRanges(
  value: unknown,
  path: string,
  context: ParseContext,
): TerrariumPreferredRanges {
  const source = record(value, path, context);
  return freezeRecord(
    Object.fromEntries(
      terrariumConditionKeys.map((key) => {
        const rangePath = `${path}.${key}`;
        const range = record(source[key], rangePath, context);
        return [
          key,
          freezeRecord({
            minimum: integerValue(range.minimum, `${rangePath}.minimum`, context),
            maximum: integerValue(range.maximum, `${rangePath}.maximum`, context),
          }),
        ];
      }),
    ) as Record<TerrariumConditionKey, { readonly minimum: number; readonly maximum: number }>,
  );
}

function parseTerrariumSlot(
  value: unknown,
  path: string,
  context: ParseContext,
): TerrariumSlotDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: enumValue(source.key, terrariumSlotKeys, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
  });
}

function parseTerrariumDecoration(
  value: unknown,
  path: string,
  context: ParseContext,
): TerrariumDecorationDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
    slot: enumValue(source.slot, terrariumSlotKeys, `${path}.slot`, context),
    effects: parseTerrariumConditionValues(source.effects, `${path}.effects`, context),
    exposureKeys: Object.freeze(
      optionalValue(
        source,
        'exposureKeys',
        (input, exposurePath, exposureContext) =>
          arrayValue(input, exposurePath, exposureContext).map((item, index) =>
            stringValue(item, `${exposurePath}[${index}]`, exposureContext),
          ),
        path,
        context,
      ) ?? [],
    ),
  });
}

function parseTerrariumPreferenceProfile(
  value: unknown,
  path: string,
  context: ParseContext,
): TerrariumPreferenceProfile {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    speciesKeys: Object.freeze(
      arrayValue(source.speciesKeys, `${path}.speciesKeys`, context).map((item, index) =>
        stringValue(item, `${path}.speciesKeys[${index}]`, context),
      ),
    ),
    preferredRanges: parseTerrariumPreferredRanges(
      source.preferredRanges,
      `${path}.preferredRanges`,
      context,
    ),
  });
}

function validateTerrariumRanges(
  ranges: TerrariumPreferredRanges,
  path: string,
  conditionScale: number,
  context: ParseContext,
): void {
  for (const key of terrariumConditionKeys) {
    const range = ranges[key];
    if (range.minimum < 0 || range.maximum > conditionScale || range.minimum > range.maximum) {
      context.issue(`${path}.${key}`, `must satisfy 0 <= minimum <= maximum <= ${conditionScale}`);
    }
  }
}

function parseTerrariumRuleset(
  value: unknown,
  path: string,
  context: ParseContext,
): TerrariumRuleset {
  const source = record(value, path, context);
  const conditionScale = integerValue(source.conditionScale, `${path}.conditionScale`, context);
  const baseConditions = parseTerrariumConditionValues(
    source.baseConditions,
    `${path}.baseConditions`,
    context,
  );
  const slots = Object.freeze(
    arrayValue(source.slots, `${path}.slots`, context).map((item, index) =>
      parseTerrariumSlot(item, `${path}.slots[${index}]`, context),
    ),
  );
  const decorations = Object.freeze(
    arrayValue(source.decorations, `${path}.decorations`, context).map((item, index) =>
      parseTerrariumDecoration(item, `${path}.decorations[${index}]`, context),
    ),
  );
  const defaultPreferredRanges = parseTerrariumPreferredRanges(
    source.defaultPreferredRanges,
    `${path}.defaultPreferredRanges`,
    context,
  );
  const preferenceProfiles = Object.freeze(
    arrayValue(source.preferenceProfiles, `${path}.preferenceProfiles`, context).map(
      (item, index) =>
        parseTerrariumPreferenceProfile(item, `${path}.preferenceProfiles[${index}]`, context),
    ),
  );
  const comfortThresholdSource = record(
    source.comfortThresholds,
    `${path}.comfortThresholds`,
    context,
  );
  const biologicalAgeRateSource = record(
    source.biologicalAgeRates,
    `${path}.biologicalAgeRates`,
    context,
  );
  const result = freezeRecord({
    conditionScale: conditionScale as 1000,
    baseConditions,
    slots,
    decorations,
    defaultPreferenceDisplayName: stringValue(
      source.defaultPreferenceDisplayName,
      `${path}.defaultPreferenceDisplayName`,
      context,
    ),
    defaultPreferredRanges,
    preferenceProfiles,
    comfortThresholds: freezeRecord({
      thriving: integerValue(
        comfortThresholdSource.thriving,
        `${path}.comfortThresholds.thriving`,
        context,
      ),
      comfortable: integerValue(
        comfortThresholdSource.comfortable,
        `${path}.comfortThresholds.comfortable`,
        context,
      ),
      unsettled: integerValue(
        comfortThresholdSource.unsettled,
        `${path}.comfortThresholds.unsettled`,
        context,
      ),
    }),
    biologicalAgeRates: freezeRecord({
      thriving: integerValue(
        biologicalAgeRateSource.thriving,
        `${path}.biologicalAgeRates.thriving`,
        context,
      ),
      comfortable: integerValue(
        biologicalAgeRateSource.comfortable,
        `${path}.biologicalAgeRates.comfortable`,
        context,
      ),
      unsettled: integerValue(
        biologicalAgeRateSource.unsettled,
        `${path}.biologicalAgeRates.unsettled`,
        context,
      ),
      distressed: integerValue(
        biologicalAgeRateSource.distressed,
        `${path}.biologicalAgeRates.distressed`,
        context,
      ),
    }),
    moodDeltaPerComfortPoint: integerValue(
      source.moodDeltaPerComfortPoint,
      `${path}.moodDeltaPerComfortPoint`,
      context,
    ),
    maximumMoodDelta: integerValue(source.maximumMoodDelta, `${path}.maximumMoodDelta`, context),
  });

  if (conditionScale !== 1000) context.issue(`${path}.conditionScale`, 'must equal 1000');
  for (const key of terrariumConditionKeys) {
    if (baseConditions[key] < 0 || baseConditions[key] > conditionScale) {
      context.issue(`${path}.baseConditions.${key}`, `must be between 0 and ${conditionScale}`);
    }
  }
  if (slots.length !== terrariumSlotKeys.length) {
    context.issue(`${path}.slots`, `must define exactly ${terrariumSlotKeys.length} slots`);
  }
  const slotKeys = slots.map((slot) => slot.key);
  if (new Set(slotKeys).size !== slotKeys.length)
    context.issue(`${path}.slots`, 'keys must be unique');
  for (const key of terrariumSlotKeys) {
    if (!slotKeys.includes(key)) context.issue(`${path}.slots`, `missing canonical slot ${key}`);
  }
  const decorationKeys = decorations.map((decoration) => decoration.key);
  if (new Set(decorationKeys).size !== decorationKeys.length) {
    context.issue(`${path}.decorations`, 'keys must be unique');
  }
  decorations.forEach((decoration, index) => {
    if (!/^terrarium\.[a-z0-9_.-]+$/.test(decoration.key)) {
      context.issue(`${path}.decorations[${index}].key`, 'must match terrarium.<lowercase_key>');
    }
    if (new Set(decoration.exposureKeys).size !== decoration.exposureKeys.length) {
      context.issue(`${path}.decorations[${index}].exposureKeys`, 'must be unique');
    }
  });
  validateTerrariumRanges(
    defaultPreferredRanges,
    `${path}.defaultPreferredRanges`,
    conditionScale,
    context,
  );
  const profileKeys = preferenceProfiles.map((profile) => profile.key);
  if (new Set(profileKeys).size !== profileKeys.length) {
    context.issue(`${path}.preferenceProfiles`, 'keys must be unique');
  }
  const assignedSpecies = new Set<string>();
  preferenceProfiles.forEach((profile, index) => {
    if (!/^terrarium\.preference\.[a-z0-9_.-]+$/.test(profile.key)) {
      context.issue(
        `${path}.preferenceProfiles[${index}].key`,
        'must match terrarium.preference.<lowercase_key>',
      );
    }
    if (profile.speciesKeys.length === 0) {
      context.issue(`${path}.preferenceProfiles[${index}].speciesKeys`, 'must not be empty');
    }
    for (const speciesKey of profile.speciesKeys) {
      if (assignedSpecies.has(speciesKey)) {
        context.issue(
          `${path}.preferenceProfiles[${index}].speciesKeys`,
          `species ${speciesKey} is assigned to more than one profile`,
        );
      }
      assignedSpecies.add(speciesKey);
    }
    validateTerrariumRanges(
      profile.preferredRanges,
      `${path}.preferenceProfiles[${index}].preferredRanges`,
      conditionScale,
      context,
    );
  });
  const thresholds = result.comfortThresholds;
  if (
    thresholds.thriving > conditionScale ||
    thresholds.thriving <= thresholds.comfortable ||
    thresholds.comfortable <= thresholds.unsettled ||
    thresholds.unsettled < 0
  ) {
    context.issue(
      `${path}.comfortThresholds`,
      'must satisfy scale >= thriving > comfortable > unsettled >= 0',
    );
  }
  for (const [key, value] of Object.entries(result.biologicalAgeRates)) {
    if (value <= 0 || value > 2000) {
      context.issue(`${path}.biologicalAgeRates.${key}`, 'must be between 1 and 2000');
    }
  }
  if (result.moodDeltaPerComfortPoint < 0 || result.moodDeltaPerComfortPoint > 100) {
    context.issue(`${path}.moodDeltaPerComfortPoint`, 'must be between 0 and 100');
  }
  if (result.maximumMoodDelta < 0 || result.maximumMoodDelta > 100_000) {
    context.issue(`${path}.maximumMoodDelta`, 'must be between 0 and 100000');
  }
  return result;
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
    terrarium: parseTerrariumRuleset(source.terrarium, '$.terrarium', context),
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
