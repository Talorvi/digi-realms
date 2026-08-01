import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import {
  loadSharedRichStatusCatalogFile,
  loadSharedTeamEffectCatalogFile,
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
    expect(capabilities.profiles).toHaveLength(13);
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
      resolved.find((entry) => entry.speciesKey === 'species.auralith_sovereign'),
    ).toMatchObject({
      pilotGrantTechniqueKey: 'technique.shared.stone.stonehide',
    });
    expect(resolved.find((entry) => entry.speciesKey === 'species.kinetarch')).toMatchObject({
      pilotGrantTechniqueKey: 'technique.shared.resonance.dissonant_snap',
    });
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

  it('uses anatomy and affinity without evolution-stage gating', async () => {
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
    expect(isSharedTechniqueCompatible(stonehide!, mirebit!)).toBe(true);
    expect(isSharedTechniqueCompatible(stonehide!, rampartusk!)).toBe(true);
  });

  it('loads the approved rich-status and battlefield slice for fourteen techniques', async () => {
    const catalog = await loadSharedTechniqueCatalogFile(
      `${techniquesRoot}/shared-foundation-1.json`,
    );
    const richStatuses = await loadSharedRichStatusCatalogFile(
      `${techniquesRoot}/shared-statuses-1.json`,
    );

    expect(richStatuses.statuses).toHaveLength(7);
    expect(richStatuses.activatedTechniqueKeys).toHaveLength(14);
    expect(richStatuses.interpreterRules).toMatchObject({
      statScale: 1000,
      accuracyScale: 10000,
      maximumEffectDepth: 4,
      maximumReactionDepth: 2,
    });
    expect(
      richStatuses.activatedTechniqueKeys.every((key) =>
        catalog.techniques.some(
          (technique) => technique.key === key && technique.activationState === 'approved',
        ),
      ),
    ).toBe(true);
    const fieldTechniques = richStatuses.activatedTechniqueKeys
      .map((key) => catalog.techniques.find((technique) => technique.key === key))
      .filter((technique) => technique?.targetPattern === 'battlefield');
    expect(fieldTechniques).toHaveLength(6);
    expect(
      fieldTechniques.every((technique) =>
        technique?.effects.some(
          (effect) => effect.kind === 'set_field' && effect.durationRounds === 3,
        ),
      ),
    ).toBe(true);
    expect(
      richStatuses.statuses.find((status) => status.key === 'status.heat_guard'),
    ).toMatchObject({
      classification: 'beneficial',
      contactReactions: [
        {
          chanceBasisPoints: 3500,
          effects: [
            {
              kind: 'apply_status',
              targetPattern: 'single_enemy',
              statusKey: 'status.burning',
              chanceBasisPoints: 10000,
            },
          ],
        },
      ],
    });
  });

  it('loads the approved ten-technique team slice without duplicating shared rich statuses', async () => {
    const catalog = await loadSharedTechniqueCatalogFile(
      `${techniquesRoot}/shared-foundation-1.json`,
    );
    const richStatuses = await loadSharedRichStatusCatalogFile(
      `${techniquesRoot}/shared-statuses-1.json`,
    );
    const teamEffects = await loadSharedTeamEffectCatalogFile(
      `${techniquesRoot}/shared-team-effects-1.json`,
    );

    expect(teamEffects.activatedTechniqueKeys).toHaveLength(10);
    expect(teamEffects.statuses).toHaveLength(6);
    expect(teamEffects.teamRules).toMatchObject({
      maximumPlayerCombatantsPerTeam: 4,
      maximumComputerCombatantsPerTeam: 16,
      maximumTotalCombatants: 20,
    });
    expect(teamEffects.requiredSharedStatusKeys).toEqual(['status.burning', 'status.soaked']);
    expect(
      teamEffects.requiredSharedStatusKeys.every((key) =>
        richStatuses.statuses.some((status) => status.key === key),
      ),
    ).toBe(true);
    expect(
      teamEffects.activatedTechniqueKeys.every((key) =>
        catalog.techniques.some(
          (technique) =>
            technique.key === key &&
            technique.activationState === 'approved' &&
            ['all_enemies', 'all_allies'].includes(technique.targetPattern),
        ),
      ),
    ).toBe(true);
  });
});
