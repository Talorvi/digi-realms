import { DomainInvariantError } from '../common/errors.js';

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
  readonly resonanceThreshold: number;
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
  readonly resonanceReady: boolean;
  readonly resonanceThreshold: number;
  readonly score: number;
  readonly scoreShortfall: number;
  readonly blockers: readonly EvolutionBlocker[];
  readonly matchedSignalIds: readonly string[];
}

export interface EvolutionRouteSelectionCandidate {
  readonly definition: EvolutionRequirementDefinition;
  readonly priority: number;
}

export type EvolutionRouteSelectionReason =
  'only_ready_route' | 'highest_score' | 'route_priority' | 'stable_route_key';

export interface EvolutionRouteSelectionEntry {
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly priority: number;
  readonly evaluation: EvolutionEvaluation;
}

export interface EvolutionRouteSelection {
  readonly entries: readonly EvolutionRouteSelectionEntry[];
  readonly readyEntries: readonly EvolutionRouteSelectionEntry[];
  readonly selected: EvolutionRouteSelectionEntry | null;
  readonly selectionReason: EvolutionRouteSelectionReason | null;
}

export interface BoundedEvolutionDeltaApplication {
  readonly appliedDelta: number;
  readonly nextValue: number;
}

function applyBoundedEvolutionDelta(input: {
  readonly currentValue: number;
  readonly requestedDelta: number;
  readonly perEventLimit: number;
  readonly minimumValue: number;
  readonly maximumValue: number;
  readonly codePrefix: string;
}): BoundedEvolutionDeltaApplication {
  for (const [name, value] of [
    ['current value', input.currentValue],
    ['requested delta', input.requestedDelta],
    ['per-event limit', input.perEventLimit],
    ['minimum value', input.minimumValue],
    ['maximum value', input.maximumValue],
  ] as const) {
    if (!Number.isSafeInteger(value)) {
      throw new DomainInvariantError(
        `${input.codePrefix}.invalid_value`,
        `${name} must be a safe integer`,
      );
    }
  }
  if (input.perEventLimit <= 0 || input.minimumValue > input.maximumValue) {
    throw new DomainInvariantError(
      `${input.codePrefix}.invalid_bounds`,
      'Evolution delta bounds are invalid',
    );
  }
  if (Math.abs(input.requestedDelta) > input.perEventLimit) {
    throw new DomainInvariantError(
      `${input.codePrefix}.delta_unbounded`,
      `Requested delta exceeds the per-event limit of ${input.perEventLimit}`,
    );
  }
  if (input.currentValue < input.minimumValue || input.currentValue > input.maximumValue) {
    throw new DomainInvariantError(
      `${input.codePrefix}.current_out_of_bounds`,
      'Current evolution value is outside configured bounds',
    );
  }
  const nextValue = Math.max(
    input.minimumValue,
    Math.min(input.maximumValue, input.currentValue + input.requestedDelta),
  );
  return Object.freeze({
    appliedDelta: nextValue - input.currentValue,
    nextValue,
  });
}

export function applyGrowthTimingDelta(input: {
  readonly currentSecondsDelta: number;
  readonly requestedSecondsDelta: number;
  readonly perEventLimitSeconds: number;
  readonly cumulativeLimitSeconds: number;
}): BoundedEvolutionDeltaApplication {
  if (!Number.isSafeInteger(input.cumulativeLimitSeconds) || input.cumulativeLimitSeconds <= 0) {
    throw new DomainInvariantError(
      'evolution.growth_timer.invalid_cumulative_limit',
      'Growth timing cumulative limit must be a positive safe integer',
    );
  }
  return applyBoundedEvolutionDelta({
    currentValue: input.currentSecondsDelta,
    requestedDelta: input.requestedSecondsDelta,
    perEventLimit: input.perEventLimitSeconds,
    minimumValue: -input.cumulativeLimitSeconds,
    maximumValue: input.cumulativeLimitSeconds,
    codePrefix: 'evolution.growth_timer',
  });
}

export function applyEvolutionEvidenceDelta(input: {
  readonly currentValue: number;
  readonly requestedDelta: number;
  readonly perEventLimit: number;
  readonly valueLimit: number;
}): BoundedEvolutionDeltaApplication {
  if (!Number.isSafeInteger(input.valueLimit) || input.valueLimit <= 0) {
    throw new DomainInvariantError(
      'evolution.evidence.invalid_value_limit',
      'Evolution evidence value limit must be a positive safe integer',
    );
  }
  return applyBoundedEvolutionDelta({
    currentValue: input.currentValue,
    requestedDelta: input.requestedDelta,
    perEventLimit: input.perEventLimit,
    minimumValue: -input.valueLimit,
    maximumValue: input.valueLimit,
    codePrefix: 'evolution.evidence',
  });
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
  const score = matchedSignals.reduce((total, signal) => total + cappedContribution(signal), 0);
  const resonanceReady = score >= definition.resonanceThreshold;

  return Object.freeze({
    requirementSetKey: definition.requirementSetKey,
    rulesetVersion: definition.rulesetVersion,
    routeKey: definition.routeKey,
    ready: blockers.length === 0 && resonanceReady,
    resonanceReady,
    resonanceThreshold: definition.resonanceThreshold,
    score,
    scoreShortfall: Math.max(0, definition.resonanceThreshold - score),
    blockers: Object.freeze(blockers),
    matchedSignalIds: Object.freeze(matchedSignals.map((signal) => signal.id)),
  });
}

function compareReadyRoutes(
  left: EvolutionRouteSelectionEntry,
  right: EvolutionRouteSelectionEntry,
): number {
  return (
    right.evaluation.score - left.evaluation.score ||
    right.priority - left.priority ||
    left.routeKey.localeCompare(right.routeKey)
  );
}

export function selectEvolutionRoute(
  candidates: readonly EvolutionRouteSelectionCandidate[],
  metrics: EvolutionMetricSnapshot,
): EvolutionRouteSelection {
  if (candidates.length === 0) {
    throw new DomainInvariantError(
      'evolution.selection.empty_candidates',
      'Evolution route selection requires at least one candidate',
    );
  }
  const routeKeys = candidates.map((candidate) => candidate.definition.routeKey);
  if (new Set(routeKeys).size !== routeKeys.length) {
    throw new DomainInvariantError(
      'evolution.selection.duplicate_route',
      'Evolution route selection requires unique route keys',
    );
  }
  for (const candidate of candidates) {
    if (!Number.isSafeInteger(candidate.priority) || candidate.priority < 0) {
      throw new DomainInvariantError(
        'evolution.selection.invalid_priority',
        'Evolution route priority must be a non-negative safe integer',
      );
    }
  }

  const entries = Object.freeze(
    candidates
      .map((candidate) =>
        Object.freeze({
          routeKey: candidate.definition.routeKey,
          requirementSetKey: candidate.definition.requirementSetKey,
          priority: candidate.priority,
          evaluation: evaluateEvolutionRequirements(candidate.definition, metrics),
        }),
      )
      .sort((left, right) => left.routeKey.localeCompare(right.routeKey)),
  );
  const readyEntries = Object.freeze(
    entries.filter((entry) => entry.evaluation.ready).sort(compareReadyRoutes),
  );
  const selected = readyEntries[0] ?? null;
  let selectionReason: EvolutionRouteSelectionReason | null = null;
  if (selected) {
    const runnerUp = readyEntries[1];
    selectionReason = !runnerUp
      ? 'only_ready_route'
      : selected.evaluation.score !== runnerUp.evaluation.score
        ? 'highest_score'
        : selected.priority !== runnerUp.priority
          ? 'route_priority'
          : 'stable_route_key';
  }
  return Object.freeze({ entries, readyEntries, selected, selectionReason });
}
