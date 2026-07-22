export type EvolutionPrimitive = string | number | boolean;
export type EvolutionMetricValue = EvolutionPrimitive | null | readonly EvolutionPrimitive[];
export type EvolutionMetricSnapshot = Readonly<Record<string, EvolutionMetricValue | undefined>>;

export type EvolutionConditionOperator =
  | 'eq'
  | 'neq'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'in'
  | 'not_in'
  | 'between'
  | 'exists'
  | 'not_exists';

export interface EvolutionConditionDefinition {
  readonly metric: string;
  readonly operator: EvolutionConditionOperator;
  readonly value?: EvolutionMetricValue;
  readonly secondValue?: EvolutionMetricValue;
}

export interface EvolutionHardGateDefinition {
  readonly id: string;
  readonly condition: EvolutionConditionDefinition;
  readonly failureCode: string;
  readonly evidenceKey: string;
  readonly publicCategory: string | null;
}

export interface EvolutionWeightedSignalDefinition {
  readonly id: string;
  readonly condition: EvolutionConditionDefinition;
  readonly weight: number;
  readonly cap: number | null;
  readonly group: string | null;
  readonly evidenceKey: string;
}

export interface EvolutionRequirementDefinition {
  readonly requirementSetKey: string;
  readonly rulesetVersion: string;
  readonly routeKey: string;
  readonly hardGates: readonly EvolutionHardGateDefinition[];
  readonly weightedSignals: readonly EvolutionWeightedSignalDefinition[];
}

export interface EvolutionBlocker {
  readonly gateId: string;
  readonly metric: string;
  readonly failureCode: string;
  readonly evidenceKey: string;
  readonly publicCategory: string | null;
}

export interface EvolutionEvaluation {
  readonly requirementSetKey: string;
  readonly rulesetVersion: string;
  readonly routeKey: string;
  readonly ready: boolean;
  readonly score: number;
  readonly blockers: readonly EvolutionBlocker[];
  readonly matchedSignalIds: readonly string[];
}

function primitiveEqual(
  left: EvolutionMetricValue | undefined,
  right: EvolutionMetricValue,
): boolean {
  if (Array.isArray(left) || Array.isArray(right)) {
    if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false;
    return left.every((item, index) => item === right[index]);
  }
  return left === right;
}

function orderedComparison(
  actual: EvolutionMetricValue | undefined,
  expected: EvolutionMetricValue | undefined,
  compare: (left: number | string, right: number | string) => boolean,
): boolean {
  if (
    (typeof actual !== 'number' && typeof actual !== 'string') ||
    (typeof expected !== 'number' && typeof expected !== 'string') ||
    typeof actual !== typeof expected
  ) {
    return false;
  }
  return compare(actual, expected);
}

export function evaluateEvolutionCondition(
  condition: EvolutionConditionDefinition,
  metrics: EvolutionMetricSnapshot,
): boolean {
  const actual = metrics[condition.metric];
  switch (condition.operator) {
    case 'exists':
      return actual !== undefined && actual !== null;
    case 'not_exists':
      return actual === undefined || actual === null;
    case 'eq':
      return condition.value !== undefined && primitiveEqual(actual, condition.value);
    case 'neq':
      return condition.value !== undefined && !primitiveEqual(actual, condition.value);
    case 'gt':
      return orderedComparison(actual, condition.value, (left, right) => left > right);
    case 'gte':
      return orderedComparison(actual, condition.value, (left, right) => left >= right);
    case 'lt':
      return orderedComparison(actual, condition.value, (left, right) => left < right);
    case 'lte':
      return orderedComparison(actual, condition.value, (left, right) => left <= right);
    case 'in':
      return (
        Array.isArray(condition.value) &&
        (typeof actual === 'string' || typeof actual === 'number' || typeof actual === 'boolean') &&
        condition.value.includes(actual)
      );
    case 'not_in':
      return (
        Array.isArray(condition.value) &&
        (typeof actual === 'string' || typeof actual === 'number' || typeof actual === 'boolean') &&
        !condition.value.includes(actual)
      );
    case 'between':
      return (
        orderedComparison(actual, condition.value, (left, right) => left >= right) &&
        orderedComparison(actual, condition.secondValue, (left, right) => left <= right)
      );
  }
}

function cappedContribution(signal: EvolutionWeightedSignalDefinition): number {
  if (signal.cap === null) return signal.weight;
  const cap = Math.abs(signal.cap);
  return Math.max(-cap, Math.min(cap, signal.weight));
}

export function evaluateEvolutionRequirements(
  definition: EvolutionRequirementDefinition,
  metrics: EvolutionMetricSnapshot,
): EvolutionEvaluation {
  const blockers = definition.hardGates
    .filter((gate) => !evaluateEvolutionCondition(gate.condition, metrics))
    .map((gate) =>
      Object.freeze({
        gateId: gate.id,
        metric: gate.condition.metric,
        failureCode: gate.failureCode,
        evidenceKey: gate.evidenceKey,
        publicCategory: gate.publicCategory,
      }),
    );
  const matchedSignals = definition.weightedSignals.filter((signal) =>
    evaluateEvolutionCondition(signal.condition, metrics),
  );

  return Object.freeze({
    requirementSetKey: definition.requirementSetKey,
    rulesetVersion: definition.rulesetVersion,
    routeKey: definition.routeKey,
    ready: blockers.length === 0,
    score: matchedSignals.reduce((total, signal) => total + cappedContribution(signal), 0),
    blockers: Object.freeze(blockers),
    matchedSignalIds: Object.freeze(matchedSignals.map((signal) => signal.id)),
  });
}
