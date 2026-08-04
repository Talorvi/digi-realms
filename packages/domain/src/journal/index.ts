import { DomainInvariantError } from '../common/errors.js';

export type SpeciesResearchState = 'recognized' | 'observed' | 'researched' | 'mastered';

export type SpeciesResearchEvidenceKind =
  | 'hatch'
  | 'evolution'
  | 'form_revisit'
  | 'journal_observation'
  | 'research_clue'
  | 'practice_battle'
  | 'technique_unlock'
  | 'mission_unlock';

export const SPECIES_RESEARCH_THRESHOLDS = Object.freeze({
  recognized: 1,
  observed: 5,
  researched: 12,
  mastered: 25,
} as const);

export const SPECIES_RESEARCH_EVIDENCE_POINTS: Readonly<
  Record<SpeciesResearchEvidenceKind, number>
> = Object.freeze({
  hatch: 3,
  evolution: 4,
  form_revisit: 1,
  journal_observation: 2,
  research_clue: 4,
  practice_battle: 1,
  technique_unlock: 1,
  mission_unlock: 2,
});

export interface SpeciesResearchSnapshot {
  readonly points: number;
  readonly state: SpeciesResearchState;
}

export interface SpeciesResearchApplication {
  readonly before: SpeciesResearchSnapshot;
  readonly after: SpeciesResearchSnapshot;
  readonly pointsDelta: number;
  readonly stateAdvanced: boolean;
}

function assertNonNegativeInteger(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new DomainInvariantError('journal.invalid_number', `${label} must be non-negative`);
  }
}

export function resolveSpeciesResearchState(points: number): SpeciesResearchState {
  assertNonNegativeInteger(points, 'research points');
  if (points >= SPECIES_RESEARCH_THRESHOLDS.mastered) return 'mastered';
  if (points >= SPECIES_RESEARCH_THRESHOLDS.researched) return 'researched';
  if (points >= SPECIES_RESEARCH_THRESHOLDS.observed) return 'observed';
  return 'recognized';
}

export function applySpeciesResearchEvidence(
  current: SpeciesResearchSnapshot,
  evidenceKind: SpeciesResearchEvidenceKind,
): SpeciesResearchApplication {
  assertNonNegativeInteger(current.points, 'current research points');
  const pointsDelta = SPECIES_RESEARCH_EVIDENCE_POINTS[evidenceKind];
  const before = Object.freeze({
    points: current.points,
    state: resolveSpeciesResearchState(current.points),
  });
  const afterPoints = current.points + pointsDelta;
  const after = Object.freeze({
    points: afterPoints,
    state: resolveSpeciesResearchState(afterPoints),
  });
  return Object.freeze({
    before,
    after,
    pointsDelta,
    stateAdvanced: before.state !== after.state,
  });
}

export interface AccountLevelDefinition {
  readonly level: number;
  readonly minimumExperience: number;
  readonly title: string;
}

export const ACCOUNT_LEVELS: readonly AccountLevelDefinition[] = Object.freeze([
  Object.freeze({ level: 1, minimumExperience: 0, title: 'Observer' }),
  Object.freeze({ level: 2, minimumExperience: 250, title: 'Field Keeper' }),
  Object.freeze({ level: 3, minimumExperience: 650, title: 'Naturalist' }),
  Object.freeze({ level: 4, minimumExperience: 1_200, title: 'Archivist' }),
  Object.freeze({ level: 5, minimumExperience: 2_000, title: 'Pathfinder' }),
  Object.freeze({ level: 6, minimumExperience: 3_000, title: 'Ecologist' }),
  Object.freeze({ level: 7, minimumExperience: 4_300, title: 'Curator' }),
  Object.freeze({ level: 8, minimumExperience: 5_900, title: 'Senior Curator' }),
  Object.freeze({ level: 9, minimumExperience: 7_800, title: 'Realm Scholar' }),
  Object.freeze({ level: 10, minimumExperience: 10_000, title: 'First Pulse Sage' }),
]);

export interface AccountProgressionSnapshot {
  readonly experience: number;
  readonly level: number;
  readonly title: string;
  readonly currentLevelMinimumExperience: number;
  readonly nextLevel: number | null;
  readonly nextLevelMinimumExperience: number | null;
  readonly experienceIntoLevel: number;
  readonly experienceForNextLevel: number | null;
}

export function resolveAccountProgression(experience: number): AccountProgressionSnapshot {
  assertNonNegativeInteger(experience, 'account experience');
  const current = [...ACCOUNT_LEVELS]
    .reverse()
    .find((definition) => experience >= definition.minimumExperience);
  if (!current) {
    throw new DomainInvariantError(
      'journal.account_level_missing',
      'Account progression has no level for the supplied experience',
    );
  }
  const next = ACCOUNT_LEVELS.find((definition) => definition.level === current.level + 1) ?? null;
  return Object.freeze({
    experience,
    level: current.level,
    title: current.title,
    currentLevelMinimumExperience: current.minimumExperience,
    nextLevel: next?.level ?? null,
    nextLevelMinimumExperience: next?.minimumExperience ?? null,
    experienceIntoLevel: experience - current.minimumExperience,
    experienceForNextLevel: next ? next.minimumExperience - current.minimumExperience : null,
  });
}

export function applyAccountExperience(
  currentExperience: number,
  experienceDelta: number,
): Readonly<{
  before: AccountProgressionSnapshot;
  after: AccountProgressionSnapshot;
  experienceDelta: number;
}> {
  assertNonNegativeInteger(currentExperience, 'current account experience');
  assertNonNegativeInteger(experienceDelta, 'account experience delta');
  return Object.freeze({
    before: resolveAccountProgression(currentExperience),
    after: resolveAccountProgression(currentExperience + experienceDelta),
    experienceDelta,
  });
}

export interface EvolutionGraphNodeDefinition {
  readonly speciesKey: string;
  readonly stage: string;
}

export interface EvolutionGraphEdgeDefinition {
  readonly routeKey: string;
  readonly sourceSpeciesKey: string;
  readonly targetSpeciesKey: string;
}

export interface SafeEvolutionTreeNode {
  readonly nodeId: string;
  readonly speciesKey: string | null;
  readonly displayName: string;
  readonly stage: string;
  readonly visibility: 'discovered' | 'hinted' | 'unknown';
  readonly researchState: SpeciesResearchState | null;
}

export interface SafeEvolutionTreeEdge {
  readonly edgeId: string;
  readonly sourceNodeId: string;
  readonly targetNodeId: string;
  readonly routeKey: string | null;
  readonly status: 'discovered' | 'hinted' | 'unknown';
  readonly publicHint: string | null;
}

const STAGE_ORDER = Object.freeze([
  'Egg',
  'Fresh',
  'In-Training',
  'Rookie',
  'Champion',
  'Ultimate',
  'Mega',
]);

function stageOrder(stage: string): number {
  const index = STAGE_ORDER.indexOf(stage);
  return index === -1 ? STAGE_ORDER.length : index;
}

export function buildSafeEvolutionTree(input: {
  readonly graphKey?: string;
  readonly nodes: readonly EvolutionGraphNodeDefinition[];
  readonly edges: readonly EvolutionGraphEdgeDefinition[];
  readonly discoveredSpeciesKeys: ReadonlySet<string>;
  readonly discoveredRouteKeys: ReadonlySet<string>;
  readonly displayNameForDiscoveredSpecies: (speciesKey: string) => string;
  readonly researchStateForDiscoveredSpecies: (speciesKey: string) => SpeciesResearchState | null;
}): Readonly<{
  nodes: readonly SafeEvolutionTreeNode[];
  edges: readonly SafeEvolutionTreeEdge[];
}> {
  const graphPrefix = input.graphKey ? `${input.graphKey}:` : '';
  const orderedNodes = [...input.nodes].sort(
    (left, right) =>
      stageOrder(left.stage) - stageOrder(right.stage) ||
      left.speciesKey.localeCompare(right.speciesKey),
  );
  const incomingBySpecies = new Map<string, EvolutionGraphEdgeDefinition[]>();
  for (const edge of input.edges) {
    const incoming = incomingBySpecies.get(edge.targetSpeciesKey) ?? [];
    incoming.push(edge);
    incomingBySpecies.set(edge.targetSpeciesKey, incoming);
  }

  const lockedOrdinalByStage = new Map<string, number>();
  const nodeIdBySpecies = new Map<string, string>();
  const nodes = orderedNodes.map((node) => {
    const discovered = input.discoveredSpeciesKeys.has(node.speciesKey);
    const hinted =
      !discovered &&
      (incomingBySpecies.get(node.speciesKey) ?? []).some((edge) =>
        input.discoveredSpeciesKeys.has(edge.sourceSpeciesKey),
      );
    let nodeId: string;
    if (discovered) {
      nodeId = node.speciesKey;
    } else {
      const ordinal = (lockedOrdinalByStage.get(node.stage) ?? 0) + 1;
      lockedOrdinalByStage.set(node.stage, ordinal);
      nodeId = `${graphPrefix}locked:${node.stage.toLocaleLowerCase().replaceAll(' ', '-')}:${ordinal}`;
    }
    nodeIdBySpecies.set(node.speciesKey, nodeId);
    return Object.freeze({
      nodeId,
      speciesKey: discovered ? node.speciesKey : null,
      displayName: discovered
        ? input.displayNameForDiscoveredSpecies(node.speciesKey)
        : `Unknown ${node.stage} form`,
      stage: node.stage,
      visibility: discovered ? 'discovered' : hinted ? 'hinted' : 'unknown',
      researchState: discovered ? input.researchStateForDiscoveredSpecies(node.speciesKey) : null,
    } satisfies SafeEvolutionTreeNode);
  });

  const edges = input.edges.map((edge, index) => {
    const sourceNodeId = nodeIdBySpecies.get(edge.sourceSpeciesKey);
    const targetNodeId = nodeIdBySpecies.get(edge.targetSpeciesKey);
    if (!sourceNodeId || !targetNodeId) {
      throw new DomainInvariantError(
        'journal.evolution_graph_invalid',
        `Evolution edge ${edge.routeKey} references an unknown node`,
      );
    }
    const discovered = input.discoveredRouteKeys.has(edge.routeKey);
    const hinted = !discovered && input.discoveredSpeciesKeys.has(edge.sourceSpeciesKey);
    return Object.freeze({
      edgeId: discovered
        ? edge.routeKey
        : `${graphPrefix}edge:${sourceNodeId}:${targetNodeId}:${index + 1}`,
      sourceNodeId,
      targetNodeId,
      routeKey: discovered ? edge.routeKey : null,
      status: discovered ? 'discovered' : hinted ? 'hinted' : 'unknown',
      publicHint: hinted ? 'Further observation may reveal this branch.' : null,
    } satisfies SafeEvolutionTreeEdge);
  });

  return Object.freeze({ nodes: Object.freeze(nodes), edges: Object.freeze(edges) });
}
