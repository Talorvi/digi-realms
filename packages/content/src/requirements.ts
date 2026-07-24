import { ContentValidationError } from './errors.js';
import {
  arrayValue,
  enumValue,
  freezeRecord,
  integerValue,
  nullableString,
  numberValue,
  ParseContext,
  record,
  stringValue,
} from './parse-utils.js';
import type {
  ConditionValue,
  EvolutionCondition,
  EvolutionEvidenceDescriptor,
  EvolutionPublicHints,
  EvolutionRequirementSet,
  EvolutionTieBreak,
  HardGate,
  WeightedSignal,
} from './types.js';

const operators = [
  'eq',
  'neq',
  'gt',
  'gte',
  'lt',
  'lte',
  'in',
  'not_in',
  'between',
  'exists',
  'not_exists',
] as const;
const tieBreakStrategies = ['highest_score', 'route_priority', 'stable_key'] as const;
const visibilities = ['hidden', 'category', 'approximate', 'exact'] as const;
const aggregations = [
  'latest',
  'count',
  'sum',
  'average',
  'minimum',
  'maximum',
  'band',
  'boolean',
] as const;

function conditionValue(value: unknown, path: string, context: ParseContext): ConditionValue {
  if (value === null || ['string', 'number', 'boolean'].includes(typeof value)) {
    return value as ConditionValue;
  }
  if (Array.isArray(value)) {
    const result = value.filter((item, index) => {
      const valid = ['string', 'number', 'boolean'].includes(typeof item);
      if (!valid) context.issue(`${path}[${index}]`, 'expected string, number, or boolean');
      return valid;
    }) as Exclude<ConditionValue, null | string | number | boolean>;
    return Object.freeze([...result]);
  }
  context.issue(path, 'expected a primitive or primitive array');
  return null;
}

function parseCondition(value: unknown, path: string, context: ParseContext): EvolutionCondition {
  const source = record(value, path, context);
  const result: {
    metric: string;
    operator: EvolutionCondition['operator'];
    value?: ConditionValue;
    secondValue?: ConditionValue;
  } = {
    metric: stringValue(source.metric, `${path}.metric`, context),
    operator: enumValue(source.operator, operators, `${path}.operator`, context),
  };
  if ('value' in source) result.value = conditionValue(source.value, `${path}.value`, context);
  if ('secondValue' in source)
    result.secondValue = conditionValue(source.secondValue, `${path}.secondValue`, context);
  return freezeRecord(result);
}

function parseHardGate(value: unknown, path: string, context: ParseContext): HardGate {
  const source = record(value, path, context);
  return freezeRecord({
    id: stringValue(source.id, `${path}.id`, context),
    condition: parseCondition(source.condition, `${path}.condition`, context),
    failureCode: stringValue(source.failureCode, `${path}.failureCode`, context),
    evidenceKey: stringValue(source.evidenceKey, `${path}.evidenceKey`, context),
    publicCategory: nullableString(
      source.publicCategory ?? null,
      `${path}.publicCategory`,
      context,
    ),
  });
}

function parseWeightedSignal(value: unknown, path: string, context: ParseContext): WeightedSignal {
  const source = record(value, path, context);
  return freezeRecord({
    id: stringValue(source.id, `${path}.id`, context),
    condition: parseCondition(source.condition, `${path}.condition`, context),
    weight: numberValue(source.weight, `${path}.weight`, context),
    cap: source.cap === null ? null : numberValue(source.cap, `${path}.cap`, context),
    group: nullableString(source.group ?? null, `${path}.group`, context),
    evidenceKey: stringValue(source.evidenceKey, `${path}.evidenceKey`, context),
  });
}

function parseTieBreak(value: unknown, path: string, context: ParseContext): EvolutionTieBreak {
  const source = record(value, path, context);
  return freezeRecord({
    strategy: enumValue(source.strategy, tieBreakStrategies, `${path}.strategy`, context),
    priority: integerValue(source.priority, `${path}.priority`, context),
    fallbackRouteKey: nullableString(
      source.fallbackRouteKey ?? null,
      `${path}.fallbackRouteKey`,
      context,
    ),
  });
}

function parsePublicHints(
  value: unknown,
  path: string,
  context: ParseContext,
): EvolutionPublicHints {
  const source = record(value, path, context);
  return freezeRecord({
    recognized: stringValue(source.recognized, `${path}.recognized`, context),
    observed: stringValue(source.observed, `${path}.observed`, context),
    researched: stringValue(source.researched, `${path}.researched`, context),
    mastered: stringValue(source.mastered, `${path}.mastered`, context),
  });
}

function parseEvidence(
  value: unknown,
  path: string,
  context: ParseContext,
): EvolutionEvidenceDescriptor {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    metric: stringValue(source.metric, `${path}.metric`, context),
    visibility: enumValue(source.visibility, visibilities, `${path}.visibility`, context),
    aggregation: enumValue(source.aggregation, aggregations, `${path}.aggregation`, context),
    labelKey: nullableString(source.labelKey ?? null, `${path}.labelKey`, context),
  });
}

export function parseEvolutionRequirementSet(
  value: unknown,
  sourceName = 'evolution requirement set',
): EvolutionRequirementSet {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const hardGates = Object.freeze(
    arrayValue(source.hardGates, '$.hardGates', context).map((gate, index) =>
      parseHardGate(gate, `$.hardGates[${index}]`, context),
    ),
  );
  const weightedSignals = Object.freeze(
    arrayValue(source.weightedSignals, '$.weightedSignals', context).map((signal, index) =>
      parseWeightedSignal(signal, `$.weightedSignals[${index}]`, context),
    ),
  );
  const evidence = Object.freeze(
    arrayValue(source.evidence, '$.evidence', context).map((descriptor, index) =>
      parseEvidence(descriptor, `$.evidence[${index}]`, context),
    ),
  );

  const result: EvolutionRequirementSet = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    requirementSetKey: stringValue(source.requirementSetKey, '$.requirementSetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    routeKey: stringValue(source.routeKey, '$.routeKey', context),
    evaluationVisibility: enumValue(
      source.evaluationVisibility,
      ['server_private'] as const,
      '$.evaluationVisibility',
      context,
    ),
    hardGates,
    weightedSignals,
    resonanceThreshold: numberValue(source.resonanceThreshold, '$.resonanceThreshold', context),
    tieBreak: parseTieBreak(source.tieBreak, '$.tieBreak', context),
    publicHints: parsePublicHints(source.publicHints, '$.publicHints', context),
    evidence,
  });

  if (!/^requirements\.[a-z0-9_.]+$/.test(result.requirementSetKey)) {
    context.issue('$.requirementSetKey', 'must use a stable requirements.* key');
  }
  if (!/^route\.[a-z0-9_]+\.[a-z0-9_]+$/.test(result.routeKey)) {
    context.issue('$.routeKey', 'must reference a stable route key');
  }
  const evidenceKeys = new Set(evidence.map((item) => item.key));
  for (const gate of hardGates) {
    if (!evidenceKeys.has(gate.evidenceKey))
      context.issue('$.hardGates', `unknown evidenceKey ${gate.evidenceKey}`);
  }
  for (const signal of weightedSignals) {
    if (!evidenceKeys.has(signal.evidenceKey))
      context.issue('$.weightedSignals', `unknown evidenceKey ${signal.evidenceKey}`);
  }
  const maximumPositiveScore = weightedSignals.reduce((total, signal) => {
    if (signal.weight <= 0) return total;
    return (
      total + (signal.cap === null ? signal.weight : Math.min(signal.weight, Math.abs(signal.cap)))
    );
  }, 0);
  if (result.resonanceThreshold < 0 || result.resonanceThreshold > maximumPositiveScore) {
    context.issue(
      '$.resonanceThreshold',
      `must be between 0 and the maximum positive score ${maximumPositiveScore}`,
    );
  }

  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
