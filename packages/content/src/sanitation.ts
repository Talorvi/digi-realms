import { ContentValidationError } from './errors.js';
import {
  arrayValue,
  booleanValue,
  enumValue,
  freezeRecord,
  integerValue,
  ParseContext,
  record,
  stringValue,
} from './parse-utils.js';
import type { ContentStatus, SanitationRuleset, SanitationStateValues } from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;

function parseStateValues(
  value: unknown,
  path: string,
  context: ParseContext,
): SanitationStateValues {
  const source = record(value, path, context);
  return freezeRecord({
    clean: integerValue(source.clean, `${path}.clean`, context),
    watch: integerValue(source.watch, `${path}.watch`, context),
    dirty: integerValue(source.dirty, `${path}.dirty`, context),
    hazardous: integerValue(source.hazardous, `${path}.hazardous`, context),
  });
}

export function parseSanitationRuleset(
  value: unknown,
  sourceName = 'sanitation ruleset',
): SanitationRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const careCall = record(source.careCall, '$.careCall', context);
  const result: SanitationRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    digestionThresholdUnits: integerValue(
      source.digestionThresholdUnits,
      '$.digestionThresholdUnits',
      context,
    ),
    maximumVisibleWasteItems: integerValue(
      source.maximumVisibleWasteItems,
      '$.maximumVisibleWasteItems',
      context,
    ),
    spawnDelayMinimumSeconds: integerValue(
      source.spawnDelayMinimumSeconds,
      '$.spawnDelayMinimumSeconds',
      context,
    ),
    spawnDelayMaximumSeconds: integerValue(
      source.spawnDelayMaximumSeconds,
      '$.spawnDelayMaximumSeconds',
      context,
    ),
    staleAfterSeconds: integerValue(source.staleAfterSeconds, '$.staleAfterSeconds', context),
    decomposingAfterSeconds: integerValue(
      source.decomposingAfterSeconds,
      '$.decomposingAfterSeconds',
      context,
    ),
    hygieneDecayMultiplierMilli: parseStateValues(
      source.hygieneDecayMultiplierMilli,
      '$.hygieneDecayMultiplierMilli',
      context,
    ),
    moodDecayPerHour: parseStateValues(source.moodDecayPerHour, '$.moodDecayPerHour', context),
    digestionSources: Object.freeze(
      arrayValue(source.digestionSources, '$.digestionSources', context).map((value, index) => {
        const entry = record(value, `$.digestionSources[${index}]`, context);
        return freezeRecord({
          foodKey: stringValue(entry.foodKey, `$.digestionSources[${index}].foodKey`, context),
          digestionUnits: integerValue(
            entry.digestionUnits,
            `$.digestionSources[${index}].digestionUnits`,
            context,
          ),
        });
      }),
    ),
    wasteKinds: Object.freeze(
      arrayValue(source.wasteKinds, '$.wasteKinds', context).map((value, index) => {
        const entry = record(value, `$.wasteKinds[${index}]`, context);
        return freezeRecord({
          key: stringValue(entry.key, `$.wasteKinds[${index}].key`, context),
          displayName: stringValue(
            entry.displayName,
            `$.wasteKinds[${index}].displayName`,
            context,
          ),
          summary: stringValue(entry.summary, `$.wasteKinds[${index}].summary`, context),
          visualVariantCount: integerValue(
            entry.visualVariantCount,
            `$.wasteKinds[${index}].visualVariantCount`,
            context,
          ),
        });
      }),
    ),
    careCall: freezeRecord({
      key: stringValue(careCall.key, '$.careCall.key', context),
      displayName: stringValue(careCall.displayName, '$.careCall.displayName', context),
      summary: stringValue(careCall.summary, '$.careCall.summary', context),
      minimumActiveWasteItems: integerValue(
        careCall.minimumActiveWasteItems,
        '$.careCall.minimumActiveWasteItems',
        context,
      ),
      graceSeconds: integerValue(careCall.graceSeconds, '$.careCall.graceSeconds', context),
      canGenerateCareMistake: booleanValue(
        careCall.canGenerateCareMistake,
        '$.careCall.canGenerateCareMistake',
        context,
      ) as false,
    }),
  });

  if (!/^sanitation\.[a-z0-9_.-]+$/.test(result.rulesetKey)) {
    context.issue('$.rulesetKey', 'must match sanitation.<lowercase_key>');
  }
  if (result.digestionThresholdUnits <= 0 || result.maximumVisibleWasteItems <= 0) {
    context.issue('$', 'digestion threshold and visible waste limit must be positive');
  }
  if (result.spawnDelayMaximumSeconds < result.spawnDelayMinimumSeconds) {
    context.issue('$.spawnDelayMaximumSeconds', 'must be at least spawnDelayMinimumSeconds');
  }
  if (result.decomposingAfterSeconds <= result.staleAfterSeconds) {
    context.issue('$.decomposingAfterSeconds', 'must be greater than staleAfterSeconds');
  }
  if (result.careCall.canGenerateCareMistake !== false) {
    context.issue('$.careCall.canGenerateCareMistake', 'must be false');
  }
  const foodKeys = new Set(result.digestionSources.map((entry) => entry.foodKey));
  if (foodKeys.size !== result.digestionSources.length) {
    context.issue('$.digestionSources', 'food keys must be unique');
  }
  const wasteKeys = new Set(result.wasteKinds.map((entry) => entry.key));
  if (wasteKeys.size !== result.wasteKinds.length) {
    context.issue('$.wasteKinds', 'waste keys must be unique');
  }
  for (const [index, waste] of result.wasteKinds.entries()) {
    if (!/^waste\.[a-z0-9_.-]+$/.test(waste.key)) {
      context.issue(`$.wasteKinds[${index}].key`, 'must match waste.<lowercase_key>');
    }
    if (waste.visualVariantCount <= 0) {
      context.issue(`$.wasteKinds[${index}].visualVariantCount`, 'must be positive');
    }
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
