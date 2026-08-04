import type { MyEvolutionTreeEdge, MyEvolutionTreeNode } from '@digital-realms/contracts';

export interface EvolutionTreeLayoutOptions {
  readonly nodeWidth: number;
  readonly nodeHeight: number;
  readonly columnGap: number;
  readonly rowGap: number;
  readonly headerHeight: number;
  readonly horizontalPadding: number;
  readonly bottomPadding: number;
}

export interface EvolutionTreeStageLayout {
  readonly stage: string;
  readonly x: number;
  readonly width: number;
}

export interface EvolutionTreeNodeLayout {
  readonly node: MyEvolutionTreeNode;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface EvolutionTreeEdgeLayout {
  readonly edge: MyEvolutionTreeEdge;
  readonly path: string;
  readonly sourceX: number;
  readonly sourceY: number;
  readonly targetX: number;
  readonly targetY: number;
}

export interface EvolutionTreeLayout {
  readonly width: number;
  readonly height: number;
  readonly stages: readonly EvolutionTreeStageLayout[];
  readonly nodes: readonly EvolutionTreeNodeLayout[];
  readonly edges: readonly EvolutionTreeEdgeLayout[];
}

const DEFAULT_OPTIONS: EvolutionTreeLayoutOptions = Object.freeze({
  nodeWidth: 184,
  nodeHeight: 84,
  columnGap: 58,
  rowGap: 14,
  headerHeight: 48,
  horizontalPadding: 12,
  bottomPadding: 18,
});

function average(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function positionsFor(stages: readonly (readonly MyEvolutionTreeNode[])[]): Map<string, number> {
  const positions = new Map<string, number>();
  for (const nodes of stages) {
    nodes.forEach((node, index) => positions.set(node.nodeId, index));
  }
  return positions;
}

function orderStageByNeighbours(input: {
  readonly nodes: readonly MyEvolutionTreeNode[];
  readonly edges: readonly MyEvolutionTreeEdge[];
  readonly positions: ReadonlyMap<string, number>;
  readonly direction: 'incoming' | 'outgoing';
}): readonly MyEvolutionTreeNode[] {
  const originalOrder = new Map(input.nodes.map((node, index) => [node.nodeId, index]));
  const neighbourPositions = new Map<string, number | null>();

  for (const node of input.nodes) {
    const positions = input.edges
      .filter((edge) =>
        input.direction === 'incoming'
          ? edge.targetNodeId === node.nodeId
          : edge.sourceNodeId === node.nodeId,
      )
      .map((edge) =>
        input.positions.get(input.direction === 'incoming' ? edge.sourceNodeId : edge.targetNodeId),
      )
      .filter((position): position is number => position !== undefined);
    neighbourPositions.set(node.nodeId, average(positions));
  }

  return [...input.nodes].sort((left, right) => {
    const leftPosition = neighbourPositions.get(left.nodeId);
    const rightPosition = neighbourPositions.get(right.nodeId);
    if (leftPosition !== null && leftPosition !== undefined) {
      if (rightPosition === null || rightPosition === undefined) return -1;
      const difference = leftPosition - rightPosition;
      if (difference !== 0) return difference;
    } else if (rightPosition !== null && rightPosition !== undefined) {
      return 1;
    }
    return (originalOrder.get(left.nodeId) ?? 0) - (originalOrder.get(right.nodeId) ?? 0);
  });
}

function compactStageOrdering(
  stages: readonly (readonly MyEvolutionTreeNode[])[],
  edges: readonly MyEvolutionTreeEdge[],
): readonly (readonly MyEvolutionTreeNode[])[] {
  const ordered = stages.map((nodes) => [...nodes]);

  // Alternating barycentric sweeps keep related branches close together without
  // requiring a graph-rendering dependency or exposing any hidden species keys.
  for (let sweep = 0; sweep < 3; sweep += 1) {
    let positions = positionsFor(ordered);
    for (let stageIndex = 1; stageIndex < ordered.length; stageIndex += 1) {
      ordered[stageIndex] = [
        ...orderStageByNeighbours({
          nodes: ordered[stageIndex] ?? [],
          edges,
          positions,
          direction: 'incoming',
        }),
      ];
      positions = positionsFor(ordered);
    }

    for (let stageIndex = ordered.length - 2; stageIndex >= 0; stageIndex -= 1) {
      ordered[stageIndex] = [
        ...orderStageByNeighbours({
          nodes: ordered[stageIndex] ?? [],
          edges,
          positions,
          direction: 'outgoing',
        }),
      ];
      positions = positionsFor(ordered);
    }
  }

  return ordered;
}

function portOffset(index: number, count: number, nodeHeight: number): number {
  if (count <= 1) return 0;
  const span = Math.min(nodeHeight * 0.52, (count - 1) * 10);
  return -span / 2 + (span * index) / (count - 1);
}

function edgePath(sourceX: number, sourceY: number, targetX: number, targetY: number): string {
  const horizontalDistance = targetX - sourceX;
  if (horizontalDistance > 0) {
    const bend = Math.max(22, horizontalDistance * 0.46);
    return `M ${sourceX} ${sourceY} C ${sourceX + bend} ${sourceY}, ${targetX - bend} ${targetY}, ${targetX} ${targetY}`;
  }

  const loop = Math.max(28, Math.abs(horizontalDistance) * 0.35);
  return `M ${sourceX} ${sourceY} C ${sourceX + loop} ${sourceY}, ${targetX + loop} ${targetY}, ${targetX} ${targetY}`;
}

export function buildEvolutionTreeLayout(
  nodes: readonly MyEvolutionTreeNode[],
  edges: readonly MyEvolutionTreeEdge[],
  stageOrder: readonly string[],
  options: Partial<EvolutionTreeLayoutOptions> = {},
): EvolutionTreeLayout {
  const settings = Object.freeze({ ...DEFAULT_OPTIONS, ...options });
  const stageNodes = compactStageOrdering(
    stageOrder.map((stage) => nodes.filter((node) => node.stage === stage)),
    edges,
  );
  const maximumNodesInStage = Math.max(1, ...stageNodes.map((stage) => stage.length));
  const bodyHeight =
    maximumNodesInStage * settings.nodeHeight +
    Math.max(0, maximumNodesInStage - 1) * settings.rowGap;
  const width =
    settings.horizontalPadding * 2 +
    stageOrder.length * settings.nodeWidth +
    Math.max(0, stageOrder.length - 1) * settings.columnGap;
  const height = settings.headerHeight + bodyHeight + settings.bottomPadding;

  const stages = stageOrder.map((stage, stageIndex) => ({
    stage,
    x: settings.horizontalPadding + stageIndex * (settings.nodeWidth + settings.columnGap),
    width: settings.nodeWidth,
  }));

  const positionedNodes: EvolutionTreeNodeLayout[] = [];
  stageNodes.forEach((stage, stageIndex) => {
    const stageHeight =
      stage.length * settings.nodeHeight + Math.max(0, stage.length - 1) * settings.rowGap;
    const stageTop = settings.headerHeight + Math.max(0, (bodyHeight - stageHeight) / 2);
    stage.forEach((node, nodeIndex) => {
      positionedNodes.push({
        node,
        x: settings.horizontalPadding + stageIndex * (settings.nodeWidth + settings.columnGap),
        y: stageTop + nodeIndex * (settings.nodeHeight + settings.rowGap),
        width: settings.nodeWidth,
        height: settings.nodeHeight,
      });
    });
  });

  const nodeLayoutById = new Map(
    positionedNodes.map((positionedNode) => [positionedNode.node.nodeId, positionedNode]),
  );
  const outgoingByNode = new Map<string, MyEvolutionTreeEdge[]>();
  const incomingByNode = new Map<string, MyEvolutionTreeEdge[]>();
  for (const edge of edges) {
    if (!nodeLayoutById.has(edge.sourceNodeId) || !nodeLayoutById.has(edge.targetNodeId)) continue;
    outgoingByNode.set(edge.sourceNodeId, [...(outgoingByNode.get(edge.sourceNodeId) ?? []), edge]);
    incomingByNode.set(edge.targetNodeId, [...(incomingByNode.get(edge.targetNodeId) ?? []), edge]);
  }

  for (const outgoing of outgoingByNode.values()) {
    outgoing.sort((left, right) => {
      const leftTarget = nodeLayoutById.get(left.targetNodeId)!;
      const rightTarget = nodeLayoutById.get(right.targetNodeId)!;
      return leftTarget.y - rightTarget.y || left.edgeId.localeCompare(right.edgeId);
    });
  }
  for (const incoming of incomingByNode.values()) {
    incoming.sort((left, right) => {
      const leftSource = nodeLayoutById.get(left.sourceNodeId)!;
      const rightSource = nodeLayoutById.get(right.sourceNodeId)!;
      return leftSource.y - rightSource.y || left.edgeId.localeCompare(right.edgeId);
    });
  }

  const positionedEdges = edges.flatMap((edge): EvolutionTreeEdgeLayout[] => {
    const source = nodeLayoutById.get(edge.sourceNodeId);
    const target = nodeLayoutById.get(edge.targetNodeId);
    if (!source || !target) return [];

    const outgoing = outgoingByNode.get(edge.sourceNodeId) ?? [];
    const incoming = incomingByNode.get(edge.targetNodeId) ?? [];
    const sourceX = source.x + source.width;
    const sourceY =
      source.y +
      source.height / 2 +
      portOffset(
        Math.max(
          0,
          outgoing.findIndex((candidate) => candidate.edgeId === edge.edgeId),
        ),
        outgoing.length,
        source.height,
      );
    const targetX = target.x;
    const targetY =
      target.y +
      target.height / 2 +
      portOffset(
        Math.max(
          0,
          incoming.findIndex((candidate) => candidate.edgeId === edge.edgeId),
        ),
        incoming.length,
        target.height,
      );

    return [
      {
        edge,
        path: edgePath(sourceX, sourceY, targetX, targetY),
        sourceX,
        sourceY,
        targetX,
        targetY,
      },
    ];
  });

  return Object.freeze({
    width,
    height,
    stages: Object.freeze(stages),
    nodes: Object.freeze(positionedNodes),
    edges: Object.freeze(positionedEdges),
  });
}
