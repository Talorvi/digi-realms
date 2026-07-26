import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import {
  loadSharedTechniqueCatalogFile,
  loadSpeciesTechniqueCapabilitiesCatalogFile,
} from './node.js';
import {
  assertExpectedSpeciesTechniqueCompatibility,
  isSharedTechniqueCompatible,
} from './techniques.js';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const techniquesRoot = `${root}content/techniques`;

describe('shared technique catalog', () => {
  it('loads forty stable techniques and resolves the approved Pulseglass matrix', async () => {
    const catalog = await loadSharedTechniqueCatalogFile(
      `${techniquesRoot}/shared-foundation-1.json`,
    );
    const capabilities = await loadSpeciesTechniqueCapabilitiesCatalogFile(
      `${techniquesRoot}/pulseglass-capabilities-1.json`,
    );
    const resolved = assertExpectedSpeciesTechniqueCompatibility(catalog, capabilities);

    expect(catalog.techniques).toHaveLength(40);
    expect(
      catalog.techniques.filter((technique) => technique.activationState === 'pilot'),
    ).toHaveLength(6);
    expect(capabilities.profiles).toHaveLength(11);
    expect(resolved.find((entry) => entry.speciesKey === 'species.cinderlyn')).toMatchObject({
      pilotGrantTechniqueKey: 'technique.shared.ember.furnace_pounce',
      techniqueKeys: expect.arrayContaining([
        'technique.shared.body.quick_claw',
        'technique.shared.ember.furnace_pounce',
      ]),
    });
    expect(
      resolved.find((entry) => entry.speciesKey === 'species.bastiora')?.techniqueKeys,
    ).toContain('technique.shared.resonance.overload_chorus');
    expect(
      resolved.some((entry) =>
        entry.techniqueKeys.some(
          (techniqueKey) =>
            techniqueKey.startsWith('technique.shared.bloom.') ||
            techniqueKey.startsWith('technique.shared.venom.'),
        ),
      ),
    ).toBe(false);
  });

  it('applies minimum stage before anatomy compatibility', async () => {
    const catalog = await loadSharedTechniqueCatalogFile(
      `${techniquesRoot}/shared-foundation-1.json`,
    );
    const capabilities = await loadSpeciesTechniqueCapabilitiesCatalogFile(
      `${techniquesRoot}/pulseglass-capabilities-1.json`,
    );
    const stonehide = catalog.techniques.find(
      (technique) => technique.key === 'technique.shared.stone.stonehide',
    );
    const mirebit = capabilities.profiles.find(
      (profile) => profile.speciesKey === 'species.mirebit',
    );
    const rampartusk = capabilities.profiles.find(
      (profile) => profile.speciesKey === 'species.rampartusk',
    );

    expect(stonehide).toBeDefined();
    expect(mirebit).toBeDefined();
    expect(rampartusk).toBeDefined();
    expect(isSharedTechniqueCompatible(stonehide!, mirebit!)).toBe(false);
    expect(isSharedTechniqueCompatible(stonehide!, rampartusk!)).toBe(true);
  });
});
