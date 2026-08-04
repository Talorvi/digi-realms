import type { MyEvolutionTreeEdge, MyEvolutionTreeNode } from '@digital-realms/contracts';
import { describe, expect, it } from 'vitest';

import { buildEvolutionTreeLayout } from './evolution-tree-layout';
import { evolutionTreeStageOrder, journalStageOrder } from './journal-presentation';

function node(nodeId: string, stage: string): MyEvolutionTreeNode {
  return {
    lineKey: 'line.test',
    nodeId,
    speciesKey: nodeId.startsWith('known') ? `species.${nodeId}` : null,
    displayName: nodeId,
    stage,
    visibility: nodeId.startsWith('known') ? 'discovered' : 'unknown',
    researchState: nodeId.startsWith('known') ? 'recognized' : null,
  };
}

function edge(sourceNodeId: string, targetNodeId: string, index: number): MyEvolutionTreeEdge {
  return {
    lineKey: 'line.test',
    edgeId: `edge-${index}`,
    sourceNodeId,
    targetNodeId,
    routeKey: null,
    status: 'unknown',
    publicHint: null,
  };
}

describe('buildEvolutionTreeLayout', () => {
  it('keeps all stages in stable columns and vertically centres sparse stages', () => {
    const nodes = [
      node('known-egg', 'Egg'),
      node('known-fresh', 'Fresh'),
      node('known-rookie-a', 'Rookie'),
      node('known-rookie-b', 'Rookie'),
      node('locked-champion-1', 'Champion'),
      node('locked-champion-2', 'Champion'),
      node('locked-champion-3', 'Champion'),
    ];
    const layout = buildEvolutionTreeLayout(nodes, [], journalStageOrder);

    expect(layout.stages.map((stage) => stage.stage)).toEqual(journalStageOrder);
    expect(
      layout.stages.every((stage, index, stages) => index === 0 || stage.x > stages[index - 1]!.x),
    ).toBe(true);

    const egg = layout.nodes.find((positionedNode) => positionedNode.node.nodeId === 'known-egg')!;
    const championNodes = layout.nodes.filter(
      (positionedNode) => positionedNode.node.stage === 'Champion',
    );
    expect(egg.y).toBeGreaterThan(championNodes[0]!.y);
    expect(egg.y).toBeLessThan(championNodes.at(-1)!.y);
  });

  it('creates complete connector paths between the card edges', () => {
    const nodes = [node('known-pollen', 'In-Training'), node('known-mirebit', 'Rookie')];
    const edges = [edge('known-pollen', 'known-mirebit', 1)];
    const layout = buildEvolutionTreeLayout(nodes, edges, journalStageOrder);
    const positionedEdge = layout.edges[0]!;
    const source = layout.nodes.find(
      (positionedNode) => positionedNode.node.nodeId === 'known-pollen',
    )!;
    const target = layout.nodes.find(
      (positionedNode) => positionedNode.node.nodeId === 'known-mirebit',
    )!;

    expect(positionedEdge.sourceX).toBe(source.x + source.width);
    expect(positionedEdge.targetX).toBe(target.x);
    expect(positionedEdge.path).toContain(`M ${positionedEdge.sourceX} ${positionedEdge.sourceY}`);
    expect(positionedEdge.path).toContain(`${positionedEdge.targetX} ${positionedEdge.targetY}`);
  });

  it('omits egg nodes and their connectors from the journal evolution tree', () => {
    const nodes = [node('known-egg', 'Egg'), node('known-fresh', 'Fresh')];
    const edges = [edge('known-egg', 'known-fresh', 1)];
    const layout = buildEvolutionTreeLayout(nodes, edges, evolutionTreeStageOrder);

    expect(layout.stages.map((stage) => stage.stage)).toEqual(evolutionTreeStageOrder);
    expect(layout.stages.some((stage) => stage.stage === 'Egg')).toBe(false);
    expect(layout.nodes.map((positionedNode) => positionedNode.node.nodeId)).toEqual([
      'known-fresh',
    ]);
    expect(layout.edges).toHaveLength(0);
  });

  it('stays compact for wide branches and never overlaps cards within a stage', () => {
    const championNodes = Array.from({ length: 8 }, (_, index) =>
      node(`locked-champion-${index + 1}`, 'Champion'),
    );
    const nodes = [node('known-rookie', 'Rookie'), ...championNodes];
    const edges = championNodes.map((champion, index) =>
      edge('known-rookie', champion.nodeId, index + 1),
    );
    const layout = buildEvolutionTreeLayout(nodes, edges, journalStageOrder);
    const positionedChampionNodes = layout.nodes
      .filter((positionedNode) => positionedNode.node.stage === 'Champion')
      .sort((left, right) => left.y - right.y);

    positionedChampionNodes.slice(1).forEach((positionedNode, index) => {
      const previous = positionedChampionNodes[index]!;
      expect(positionedNode.y).toBeGreaterThanOrEqual(previous.y + previous.height);
    });
    expect(layout.height).toBeLessThan(850);
    expect(layout.edges).toHaveLength(8);
  });
});
