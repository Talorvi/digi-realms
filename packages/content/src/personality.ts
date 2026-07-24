import { ContentValidationError } from './errors.js';
import {
  arrayValue,
  enumValue,
  freezeRecord,
  integerValue,
  nullableString,
  ParseContext,
  record,
  stringValue,
} from './parse-utils.js';
import {
  personalityAxisKeys,
  type ContentStatus,
  type PersonalityAxisDefinition,
  type PersonalityAxisKey,
  type PersonalityAxisValues,
  type PersonalityImpulseDefinition,
  type PersonalityRuleset,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;
const sourceKinds = ['train', 'random_event'] as const;

function parseAxisValues(
  value: unknown,
  path: string,
  context: ParseContext,
): PersonalityAxisValues {
  const source = record(value, path, context);
  return freezeRecord(
    Object.fromEntries(
      personalityAxisKeys.map((key) => [key, integerValue(source[key], `${path}.${key}`, context)]),
    ) as Record<PersonalityAxisKey, number>,
  );
}

function parseAxisDefinition(
  value: unknown,
  path: string,
  context: ParseContext,
): PersonalityAxisDefinition {
  const source = record(value, path, context);
  const negativeLabelKey = nullableString(
    source.negativeLabelKey,
    `${path}.negativeLabelKey`,
    context,
  );
  const negativeDisplayName = nullableString(
    source.negativeDisplayName,
    `${path}.negativeDisplayName`,
    context,
  );
  if ((negativeLabelKey === null) !== (negativeDisplayName === null)) {
    context.issue(path, 'negative label key and display name must both be null or both be strings');
  }
  return freezeRecord({
    key: enumValue(source.key, personalityAxisKeys, `${path}.key`, context),
    positiveLabelKey: stringValue(source.positiveLabelKey, `${path}.positiveLabelKey`, context),
    positiveDisplayName: stringValue(
      source.positiveDisplayName,
      `${path}.positiveDisplayName`,
      context,
    ),
    negativeLabelKey,
    negativeDisplayName,
  });
}

function parseImpulse(
  value: unknown,
  path: string,
  context: ParseContext,
): PersonalityImpulseDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    sourceKind: enumValue(source.sourceKind, sourceKinds, `${path}.sourceKind`, context),
    sourceActionKey: stringValue(source.sourceActionKey, `${path}.sourceActionKey`, context),
    deltas: parseAxisValues(source.deltas, `${path}.deltas`, context),
  });
}

export function parsePersonalityRuleset(
  value: unknown,
  sourceName = 'personality ruleset',
): PersonalityRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const axes = Object.freeze(
    arrayValue(source.axes, '$.axes', context).map((item, index) =>
      parseAxisDefinition(item, `$.axes[${index}]`, context),
    ),
  );
  const impulses = Object.freeze(
    arrayValue(source.impulses, '$.impulses', context).map((item, index) =>
      parseImpulse(item, `$.impulses[${index}]`, context),
    ),
  );
  const repetitionMultipliers = Object.freeze(
    arrayValue(source.repetitionMultipliers, '$.repetitionMultipliers', context).map(
      (item, index) => integerValue(item, `$.repetitionMultipliers[${index}]`, context),
    ),
  );

  if (axes.length !== personalityAxisKeys.length) {
    context.issue('$.axes', `must define exactly ${personalityAxisKeys.length} axes`);
  }
  const axisKeys = axes.map((axis) => axis.key);
  if (new Set(axisKeys).size !== axisKeys.length)
    context.issue('$.axes', 'axis keys must be unique');
  for (const key of personalityAxisKeys) {
    if (!axisKeys.includes(key)) context.issue('$.axes', `missing canonical axis ${key}`);
  }
  const impulseKeys = impulses.map((impulse) => impulse.key);
  if (new Set(impulseKeys).size !== impulseKeys.length) {
    context.issue('$.impulses', 'impulse keys must be unique');
  }
  const sourceActionKeys = impulses.map((impulse) => impulse.sourceActionKey);
  if (new Set(sourceActionKeys).size !== sourceActionKeys.length) {
    context.issue('$.impulses', 'source action keys must be unique in the foundation ruleset');
  }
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

  const initialState = parseAxisValues(source.initialState, '$.initialState', context);
  for (const key of personalityAxisKeys) {
    if (Math.abs(initialState[key]) > 1000) {
      context.issue(`$.initialState.${key}`, 'must be inside the configured axis range');
    }
  }
  impulses.forEach((impulse, impulseIndex) => {
    let hasEffect = false;
    for (const key of personalityAxisKeys) {
      if (Math.abs(impulse.deltas[key]) > 1000) {
        context.issue(
          `$.impulses[${impulseIndex}].deltas.${key}`,
          'must be between -1000 and 1000',
        );
      }
      if (impulse.deltas[key] !== 0) hasEffect = true;
    }
    if (!hasEffect)
      context.issue(`$.impulses[${impulseIndex}].deltas`, 'must change at least one axis');
  });

  const result: PersonalityRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    axisScale: integerValue(source.axisScale, '$.axisScale', context) as 1000,
    stableLabelThreshold: integerValue(
      source.stableLabelThreshold,
      '$.stableLabelThreshold',
      context,
    ),
    repetitionMultipliers,
    axes,
    initialState,
    impulses,
  });

  if (result.axisScale !== 1000) context.issue('$.axisScale', 'must equal 1000');
  if (result.stableLabelThreshold <= 0 || result.stableLabelThreshold > result.axisScale) {
    context.issue('$.stableLabelThreshold', 'must be between 1 and axisScale');
  }
  if (!/^personality\.[a-z0-9_.-]+$/.test(result.rulesetKey)) {
    context.issue('$.rulesetKey', 'must match personality.<lowercase_key>');
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
