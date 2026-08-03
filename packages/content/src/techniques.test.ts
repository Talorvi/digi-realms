import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import {
  loadEvolutionLineManifestFile,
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
const underbloomRoot = `${root}content/evolution-lines/underbloom-covenant`;

describe('shared technique catalog', () => {
  it('loads forty stable techniques and resolves the approved Pulseglass matrix', async () => {
    const catalog = await loadSharedTechniqueCatalogFile(
      `${techniquesRoot}/shared-foundation-1.json`,
    );
    const capabilities = await loadSpeciesTechniqueCapabilitiesCatalogFile(
      `${techniquesRoot}/pulseglass-capabilities-1.json`,
    );
    const teamEffects = await loadSharedTeamEffectCatalogFile(
      `${techniquesRoot}/shared-team-effects-1.json`,
    );
    const resolved = assertExpectedSpeciesTechniqueCompatibility(catalog, capabilities);

    expect(catalog.techniques).toHaveLength(40);
    expect(Object.keys(catalog.spatialProfiles)).toHaveLength(18);
    expect(Object.keys(catalog.spatialAssignments)).toHaveLength(40);
    expect(catalog.spatialAssignments['technique.shared.body.tail_sweep']).toBe(
      'spatial.cone_close',
    );
    expect(catalog.spatialProfiles['spatial.cone_close']).toMatchObject({
      shape: 'cone',
      maximumTargets: 3,
      maximumRangeMilliTiles: 1800,
    });
    expect(catalog.spatialProfiles['spatial.global_overload']).toMatchObject({
      shape: 'battlefield',
      maximumTargets: 8,
      castTicks: 24,
    });
    expect(catalog.spatialProfiles['spatial.ranged_fast']).toMatchObject({
      projectileSpeedMilliTilesPerTick: 1400,
      projectileRadiusMilliTiles: 250,
      projectileCollision: 'first_enemy',
    });
    expect(catalog.spatialProfiles['spatial.ranged_heavy']).toMatchObject({
      projectileSpeedMilliTilesPerTick: 900,
      projectileRadiusMilliTiles: 320,
      projectileCollision: 'first_enemy',
    });
    expect(
      catalog.techniques
        .find((technique) => technique.key === 'technique.shared.body.tail_sweep')
        ?.effects.find((effect) => effect.kind === 'force_movement'),
    ).toMatchObject({ mode: 'push', distanceMilliTiles: 700 });
    expect(
      catalog.techniques
        .find((technique) => technique.key === 'technique.shared.current.riptide_arc')
        ?.effects.find((effect) => effect.kind === 'force_movement'),
    ).toMatchObject({ mode: 'pull', distanceMilliTiles: 600 });
    expect(
      catalog.techniques
        .find((technique) => technique.key === 'technique.shared.ember.furnace_pounce')
        ?.effects.find((effect) => effect.kind === 'force_movement'),
    ).toMatchObject({ mode: 'dash', targetPattern: 'self', distanceMilliTiles: 1200 });
    expect(teamEffects.statuses.find((status) => status.key === 'status.staggered')).toMatchObject({
      interruptsCasting: true,
      interruptsMovement: true,
    });
    expect(
      catalog.techniques.filter((technique) => technique.activationState === 'pilot'),
    ).toHaveLength(6);
    expect(capabilities.profiles).toHaveLength(14);
    expect(
      capabilities.profiles.find((profile) => profile.speciesKey === 'species.cinderlyn'),
    ).toMatchObject({ combatMassMilliUnits: 900, behaviorProfileKey: 'striker' });
    expect(
      capabilities.profiles.find((profile) => profile.speciesKey === 'species.auralith_sovereign'),
    ).toMatchObject({ combatMassMilliUnits: 2200, behaviorProfileKey: 'guardian' });
    expect(
      capabilities.profiles.find((profile) => profile.speciesKey === 'species.hearthloom'),
    ).toMatchObject({ behaviorProfileKey: 'support' });
    expect(
      capabilities.profiles.every(
        (profile) => profile.combatMassMilliUnits >= 500 && profile.combatMassMilliUnits <= 3000,
      ),
    ).toBe(true);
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

  it('covers every battle-ready Underbloom form with a checked shared-technique pool', async () => {
    const catalog = await loadSharedTechniqueCatalogFile(
      `${techniquesRoot}/shared-foundation-1.json`,
    );
    const capabilities = await loadSpeciesTechniqueCapabilitiesCatalogFile(
      `${techniquesRoot}/underbloom-capabilities-1.json`,
    );
    const manifest = await loadEvolutionLineManifestFile(`${underbloomRoot}/manifest.json`);
    const resolved = assertExpectedSpeciesTechniqueCompatibility(catalog, capabilities);
    const battleReadySpecies = manifest.nodes
      .filter((node) => !['Egg', 'Fresh', 'In-Training'].includes(node.stage))
      .map((node) => node.key)
      .sort();

    expect(capabilities.profiles).toHaveLength(26);
    expect(capabilities.profiles.map((profile) => profile.speciesKey).sort()).toEqual(
      battleReadySpecies,
    );
    expect(
      capabilities.profiles.every(
        (profile) => profile.combatMassMilliUnits >= 500 && profile.combatMassMilliUnits <= 3000,
      ),
    ).toBe(true);
    expect(resolved.find((entry) => entry.speciesKey === 'species.mosscap')).toMatchObject({
      pilotGrantTechniqueKey: 'technique.shared.bloom.mending_sap',
      techniqueKeys: expect.arrayContaining([
        'technique.shared.bloom.pollen_cloud',
        'technique.shared.bloom.spore_dart',
        'technique.shared.current.cooling_mist',
      ]),
    });
    expect(resolved.find((entry) => entry.speciesKey === 'species.stinkmaw')).toMatchObject({
      pilotGrantTechniqueKey: 'technique.shared.venom.toxic_mist',
      techniqueKeys: expect.arrayContaining([
        'technique.shared.venom.acid_spit',
        'technique.shared.venom.antidote_secretion',
        'technique.shared.venom.miasma_basin',
      ]),
    });
    expect(resolved.find((entry) => entry.speciesKey === 'species.walking_biome')).toMatchObject({
      pilotGrantTechniqueKey: 'technique.shared.current.high_tide',
      techniqueKeys: expect.arrayContaining([
        'technique.shared.bloom.overgrowth',
        'technique.shared.current.high_tide',
        'technique.shared.stone.unstable_ground',
      ]),
    });
    expect(
      resolved.every((entry) =>
        entry.techniqueKeys.every(
          (techniqueKey) => !techniqueKey.startsWith('technique.shared.ember.'),
        ),
      ),
    ).toBe(true);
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

  it('loads the approved twelve-technique team slice without duplicating shared rich statuses', async () => {
    const catalog = await loadSharedTechniqueCatalogFile(
      `${techniquesRoot}/shared-foundation-1.json`,
    );
    const richStatuses = await loadSharedRichStatusCatalogFile(
      `${techniquesRoot}/shared-statuses-1.json`,
    );
    const teamEffects = await loadSharedTeamEffectCatalogFile(
      `${techniquesRoot}/shared-team-effects-1.json`,
    );

    expect(teamEffects.activatedTechniqueKeys).toHaveLength(12);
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
            [
              'single_enemy',
              'all_enemies',
              'all_party_allies',
              'all_allies',
              'battlefield',
            ].includes(technique.targetPattern),
        ),
      ),
    ).toBe(true);
    expect(
      catalog.techniques
        .find((technique) => technique.key === 'technique.shared.stone.faultline_wave')
        ?.effects.find((effect) => effect.kind === 'damage_obstacle'),
    ).toMatchObject({
      kind: 'damage_obstacle',
      targetPattern: 'battlefield',
      power: 900,
      maximumTargets: 2,
      armourPenetration: 100,
      structuralTags: ['structural.seismic'],
    });
    expect(
      catalog.techniques
        .find((technique) => technique.key === 'technique.shared.current.cooling_mist')
        ?.effects.find((effect) => effect.kind === 'repair_obstacle'),
    ).toMatchObject({
      kind: 'repair_obstacle',
      targetPattern: 'battlefield',
      amount: 240,
      maximumTargets: 1,
    });
    expect(
      catalog.techniques
        .find((technique) => technique.key === 'technique.shared.resonance.harmonic_lattice')
        ?.effects.find((effect) => effect.kind === 'reinforce_obstacle'),
    ).toMatchObject({
      kind: 'reinforce_obstacle',
      targetPattern: 'battlefield',
      amount: 260,
      maximumTargets: 1,
      armourSteps: 1,
    });
    expect(
      teamEffects.statuses.find((status) => status.key === 'status.harmonic_guard'),
    ).toMatchObject({
      fieldDamageResistanceBasisPoints: 4000,
      fieldMovementResistanceBasisPoints: 5000,
    });
  });
});
