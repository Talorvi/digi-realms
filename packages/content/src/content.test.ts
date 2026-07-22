import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { ContentValidationError } from './errors.js';
import { loadEvolutionLineManifestFile, loadEvolutionRequirementSetFile } from './node.js';
import { parseEvolutionLineManifest } from './manifest.js';
import { createContentRegistry } from './registry.js';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const pulseglass = `${root}content/evolution-lines/pulseglass`;

describe('content registry', () => {
  it('loads the current Pulseglass manifest and requirement examples', async () => {
    const manifest = await loadEvolutionLineManifestFile(`${pulseglass}/manifest.json`);
    const hatch = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/pulseglass-hatch.json`,
    );
    const cinderlyn = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/pollen-cinderlyn.json`,
    );
    const registry = createContentRegistry({
      manifests: [manifest],
      requirementSets: [hatch, cinderlyn],
    });

    expect(manifest.nodes).toHaveLength(18);
    expect(manifest.routes).toHaveLength(24);
    expect(registry.getNode('species.mirebit').displayName).toBe('Mirebit');
    expect(registry.getRequirementSet('requirements.pulseglass.hatch').routeKey).toBe(
      'route.pulseglass_first_signal.blinkseed',
    );
    expect(Object.isFrozen(manifest)).toBe(true);
  });

  it('reports duplicate nodes with a source path', async () => {
    const manifest = await loadEvolutionLineManifestFile(`${pulseglass}/manifest.json`);
    const invalid = structuredClone(manifest) as unknown as {
      nodes: unknown[];
    };
    invalid.nodes.push(structuredClone(invalid.nodes[0]));

    expect(() => parseEvolutionLineManifest(invalid, 'duplicate fixture')).toThrowError(
      ContentValidationError,
    );
    expect(() => parseEvolutionLineManifest(invalid, 'duplicate fixture')).toThrow(
      /node keys must be unique/,
    );
  });
});
