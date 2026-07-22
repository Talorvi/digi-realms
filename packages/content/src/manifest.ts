import { ContentValidationError } from './errors.js';
import {
  arrayValue,
  booleanValue,
  enumValue,
  freezeRecord,
  nullableString,
  ParseContext,
  record,
  stringArray,
  stringValue,
} from './parse-utils.js';
import {
  evolutionStages,
  type ContentStatus,
  type EvolutionLineManifest,
  type EvolutionNode,
  type EvolutionRoute,
  type EvolutionStage,
  type LaunchAvailability,
  type RouteAvailability,
  type RouteMethod,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;
const launchAvailabilities = ['available', 'hidden', 'future'] as const;
const routeAvailabilities = ['launch', 'hidden', 'future'] as const;
const routeMethods = [
  'standard',
  'care',
  'personality',
  'combat',
  'environment',
  'recovery',
  'fusion',
  'mode',
  'lateral',
  'awakening',
  'corruption',
] as const;

function parseNode(value: unknown, path: string, context: ParseContext): EvolutionNode {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    stage: enumValue(source.stage, evolutionStages, `${path}.stage`, context) as EvolutionStage,
    alignment: nullableString(source.alignment, `${path}.alignment`, context),
    primaryRole: nullableString(source.primaryRole, `${path}.primaryRole`, context),
    secondaryRoles: stringArray(source.secondaryRoles, `${path}.secondaryRoles`, context),
    document: stringValue(source.document, `${path}.document`, context),
    assetDirectory: stringValue(source.assetDirectory, `${path}.assetDirectory`, context),
    launchAvailability: enumValue(
      source.launchAvailability,
      launchAvailabilities,
      `${path}.launchAvailability`,
      context,
    ) as LaunchAvailability,
  });
}

function parseRoute(value: unknown, path: string, context: ParseContext): EvolutionRoute {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    from: stringValue(source.from, `${path}.from`, context),
    to: stringValue(source.to, `${path}.to`, context),
    method: enumValue(source.method, routeMethods, `${path}.method`, context) as RouteMethod,
    availability: enumValue(
      source.availability,
      routeAvailabilities,
      `${path}.availability`,
      context,
    ) as RouteAvailability,
    hintSummary: stringValue(source.hintSummary, `${path}.hintSummary`, context),
    requirementSetKey: nullableString(
      source.requirementSetKey ?? null,
      `${path}.requirementSetKey`,
      context,
    ),
    inherits: stringArray(source.inherits ?? [], `${path}.inherits`, context),
  });
}

export function parseEvolutionLineManifest(
  value: unknown,
  sourceName = 'evolution-line manifest',
): EvolutionLineManifest {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const nodes = Object.freeze(
    arrayValue(source.nodes, '$.nodes', context).map((node, index) =>
      parseNode(node, `$.nodes[${index}]`, context),
    ),
  );
  const routes = Object.freeze(
    arrayValue(source.routes, '$.routes', context).map((route, index) =>
      parseRoute(route, `$.routes[${index}]`, context),
    ),
  );
  const stages = Object.freeze(
    arrayValue(source.stages, '$.stages', context).map((stage, index) =>
      enumValue(stage, evolutionStages, `$.stages[${index}]`, context),
    ),
  );

  if (
    stages.length !== evolutionStages.length ||
    stages.some((stage, index) => stage !== evolutionStages[index])
  ) {
    context.issue('$.stages', `expected canonical stage order: ${evolutionStages.join(' -> ')}`);
  }

  const nodeKeys = nodes.map((node) => node.key);
  const routeKeys = routes.map((route) => route.key);
  if (new Set(nodeKeys).size !== nodeKeys.length)
    context.issue('$.nodes', 'node keys must be unique');
  if (new Set(routeKeys).size !== routeKeys.length)
    context.issue('$.routes', 'route keys must be unique');

  const nodeSet = new Set(nodeKeys);
  for (const [index, route] of routes.entries()) {
    if (!nodeSet.has(route.from)) context.issue(`$.routes[${index}].from`, 'unknown node key');
    if (!nodeSet.has(route.to)) context.issue(`$.routes[${index}].to`, 'unknown node key');
  }

  const result: EvolutionLineManifest = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    lineKey: stringValue(source.lineKey, '$.lineKey', context),
    displayName: stringValue(source.displayName, '$.displayName', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    starterLine: booleanValue(source.starterLine, '$.starterLine', context),
    contentRelease: nullableString(source.contentRelease, '$.contentRelease', context),
    summary: stringValue(source.summary, '$.summary', context),
    primaryConcept: stringValue(source.primaryConcept, '$.primaryConcept', context),
    secondaryConcept: stringValue(source.secondaryConcept, '$.secondaryConcept', context),
    recurringMotifs: stringArray(source.recurringMotifs, '$.recurringMotifs', context),
    stages: stages as readonly EvolutionStage[],
    nodes,
    routes,
  });

  if (!/^line\.[a-z0-9_]+$/.test(result.lineKey)) {
    context.issue('$.lineKey', 'must match line.<lowercase_key>');
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
