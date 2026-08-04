import { describe, expect, it } from 'vitest';

import {
  applyAccountExperience,
  applySpeciesResearchEvidence,
  buildSafeEvolutionTree,
  resolveAccountProgression,
  resolveSpeciesResearchState,
} from './index.js';

describe('journal research and account progression', () => {
  it('advances persistent research through explicit evidence thresholds', () => {
    expect(resolveSpeciesResearchState(1)).toBe('recognized');
    expect(resolveSpeciesResearchState(5)).toBe('observed');
    expect(resolveSpeciesResearchState(12)).toBe('researched');
    expect(resolveSpeciesResearchState(25)).toBe('mastered');

    const application = applySpeciesResearchEvidence(
      { points: 3, state: 'recognized' },
      'research_clue',
    );
    expect(application).toMatchObject({
      pointsDelta: 4,
      stateAdvanced: true,
      before: { points: 3, state: 'recognized' },
      after: { points: 7, state: 'observed' },
    });
  });

  it('resolves account levels and level-up transitions deterministically', () => {
    expect(resolveAccountProgression(649)).toMatchObject({
      level: 2,
      title: 'Field Keeper',
      experienceIntoLevel: 399,
    });
    expect(applyAccountExperience(600, 100)).toMatchObject({
      before: { level: 2 },
      after: { level: 3, experience: 700 },
    });
  });
});

describe('safe evolution tree projection', () => {
  it('never exposes undiscovered species or route keys', () => {
    const hiddenSpeciesKey = 'species.hidden_champion';
    const hiddenRouteKey = 'route.rookie.hidden_champion';
    const tree = buildSafeEvolutionTree({
      graphKey: 'line.test',
      nodes: [
        { speciesKey: 'species.known_rookie', stage: 'Rookie' },
        { speciesKey: hiddenSpeciesKey, stage: 'Champion' },
      ],
      edges: [
        {
          routeKey: hiddenRouteKey,
          sourceSpeciesKey: 'species.known_rookie',
          targetSpeciesKey: hiddenSpeciesKey,
        },
      ],
      discoveredSpeciesKeys: new Set(['species.known_rookie']),
      discoveredRouteKeys: new Set(),
      displayNameForDiscoveredSpecies: () => 'Known Rookie',
      researchStateForDiscoveredSpecies: () => 'observed',
    });

    expect(tree.nodes).toEqual([
      {
        nodeId: 'species.known_rookie',
        speciesKey: 'species.known_rookie',
        displayName: 'Known Rookie',
        stage: 'Rookie',
        visibility: 'discovered',
        researchState: 'observed',
      },
      {
        nodeId: 'line.test:locked:champion:1',
        speciesKey: null,
        displayName: 'Unknown Champion form',
        stage: 'Champion',
        visibility: 'hinted',
        researchState: null,
      },
    ]);
    expect(tree.edges[0]).toMatchObject({
      routeKey: null,
      status: 'hinted',
      publicHint: 'Further observation may reveal this branch.',
    });
    expect(JSON.stringify(tree)).not.toContain(hiddenSpeciesKey);
    expect(JSON.stringify(tree)).not.toContain(hiddenRouteKey);
  });
});
