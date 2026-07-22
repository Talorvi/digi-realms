import { ContentNotFoundError, ContentValidationError } from './errors.js';
import type {
  EvolutionLineManifest,
  EvolutionNode,
  EvolutionRequirementSet,
  EvolutionRoute,
} from './types.js';

export interface ContentRegistryInput {
  readonly manifests: readonly EvolutionLineManifest[];
  readonly requirementSets?: readonly EvolutionRequirementSet[];
}

export interface ContentRegistry {
  readonly lineKeys: readonly string[];
  readonly requirementSetKeys: readonly string[];
  getLine(lineKey: string): EvolutionLineManifest;
  getNode(nodeKey: string): EvolutionNode;
  getRoute(routeKey: string): EvolutionRoute;
  getRequirementSet(requirementSetKey: string): EvolutionRequirementSet;
}

function uniqueMap<T>(
  values: readonly T[],
  keyOf: (value: T) => string,
  kind: string,
): ReadonlyMap<string, T> {
  const result = new Map<string, T>();
  for (const value of values) {
    const key = keyOf(value);
    if (result.has(key)) {
      throw new ContentValidationError('content registry', [
        { path: kind, message: `duplicate stable key ${key}` },
      ]);
    }
    result.set(key, value);
  }
  return result;
}

export function createContentRegistry(input: ContentRegistryInput): ContentRegistry {
  const lines = uniqueMap(input.manifests, (line) => line.lineKey, 'manifests');
  const nodes = uniqueMap(
    input.manifests.flatMap((line) => line.nodes),
    (node) => node.key,
    'nodes',
  );
  const routes = uniqueMap(
    input.manifests.flatMap((line) => line.routes),
    (route) => route.key,
    'routes',
  );
  const requirementSets = uniqueMap(
    input.requirementSets ?? [],
    (requirements) => requirements.requirementSetKey,
    'requirementSets',
  );

  for (const requirements of requirementSets.values()) {
    if (!routes.has(requirements.routeKey)) {
      throw new ContentValidationError('content registry', [
        {
          path: requirements.requirementSetKey,
          message: `references unknown route ${requirements.routeKey}`,
        },
      ]);
    }
  }

  return Object.freeze({
    lineKeys: Object.freeze([...lines.keys()]),
    requirementSetKeys: Object.freeze([...requirementSets.keys()]),
    getLine(lineKey: string): EvolutionLineManifest {
      const value = lines.get(lineKey);
      if (!value) throw new ContentNotFoundError('Evolution line', lineKey);
      return value;
    },
    getNode(nodeKey: string): EvolutionNode {
      const value = nodes.get(nodeKey);
      if (!value) throw new ContentNotFoundError('Evolution node', nodeKey);
      return value;
    },
    getRoute(routeKey: string): EvolutionRoute {
      const value = routes.get(routeKey);
      if (!value) throw new ContentNotFoundError('Evolution route', routeKey);
      return value;
    },
    getRequirementSet(requirementSetKey: string): EvolutionRequirementSet {
      const value = requirementSets.get(requirementSetKey);
      if (!value) throw new ContentNotFoundError('Evolution requirement set', requirementSetKey);
      return value;
    },
  });
}
