import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { serverEvolutionLineCatalogs } from './generated/server-runtime-content.js';
import { ContentValidationError } from './errors.js';
import { parseCombatRuleset } from './combat.js';
import {
  loadBondRulesetFile,
  loadCareCallRulesetFile,
  loadCareRulesetFile,
  loadCombatRulesetFile,
  loadEnvironmentRulesetFile,
  loadEvolutionGrowthRulesetFile,
  loadEvolutionLineManifestFile,
  loadEvolutionRequirementSetFile,
  loadHealthRulesetFile,
  loadInjuryRulesetFile,
  loadLifecycleRulesetFile,
  loadSanitationRulesetFile,
  loadRestRulesetFile,
  loadLibraryRulesetFile,
  loadProgressionRulesetFile,
  loadRandomEventCatalogFile,
  loadStarterCatalogFile,
  loadPersonalityRulesetFile,
} from './node.js';
import { parseEvolutionLineManifest } from './manifest.js';
import { createContentRegistry } from './registry.js';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const pulseglass = `${root}content/evolution-lines/pulseglass`;
const starters = `${root}content/starters`;
const care = `${root}content/care`;
const careCalls = `${root}content/care-calls`;
const combat = `${root}content/combat`;
const bond = `${root}content/bond`;
const personality = `${root}content/personality`;
const environment = `${root}content/environment`;
const events = `${root}content/events`;
const health = `${root}content/health`;
const injury = `${root}content/injury`;
const lifecycle = `${root}content/lifecycle`;
const sanitation = `${root}content/sanitation`;
const rest = `${root}content/rest`;
const library = `${root}content/library`;
const progression = `${root}content/progression`;

const growthRuleset = `${pulseglass}/growth-ruleset.json`;

describe('content registry', () => {
  it('generates complete server-only evolution catalogs for every canonical family', () => {
    expect(serverEvolutionLineCatalogs).toHaveLength(2);
    expect(serverEvolutionLineCatalogs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          lineKey: 'line.pulseglass',
          nodes: expect.arrayContaining([
            expect.objectContaining({ key: 'species.havenwake', launchAvailability: 'future' }),
          ]),
          routes: expect.arrayContaining([
            expect.objectContaining({
              key: 'route.hearthloom.havenwake',
              availability: 'future',
            }),
          ]),
        }),
        expect.objectContaining({
          lineKey: 'line.underbloom_covenant',
        }),
      ]),
    );
    const pulseglassCatalog = serverEvolutionLineCatalogs.find(
      (line) => line.lineKey === 'line.pulseglass',
    );
    const underbloomCatalog = serverEvolutionLineCatalogs.find(
      (line) => line.lineKey === 'line.underbloom_covenant',
    );
    expect(pulseglassCatalog?.nodes).toHaveLength(18);
    expect(pulseglassCatalog?.routes).toHaveLength(24);
    expect(underbloomCatalog?.nodes).toHaveLength(29);
    expect(underbloomCatalog?.routes).toHaveLength(60);
  });

  it('loads the fixed 16-hour active and 8-hour rest routine', async () => {
    const ruleset = await loadRestRulesetFile(`${rest}/pulseglass-foundation-1.json`);
    expect(ruleset).toMatchObject({
      rulesetKey: 'rest.pulseglass.foundation',
      defaultWakeLocalMinute: 420,
      activeDurationMinutes: 960,
      restDurationMinutes: 480,
      earlySleepLeadMinutes: 120,
      pauseCareCallsDuringRest: true,
      continueBiologicalAgeDuringRest: true,
      continueEvolutionDuringRest: true,
    });
    expect(Object.isFrozen(ruleset)).toBe(true);
  });

  it('loads the mortality and legacy lifecycle ruleset', async () => {
    const ruleset = await loadLifecycleRulesetFile(`${lifecycle}/pulseglass-foundation-1.json`);
    expect(ruleset).toMatchObject({
      rulesetKey: 'lifecycle.pulseglass.foundation',
      biologicalAge: { naturalDeathAgeSeconds: 1_209_600 },
      mortality: { careMistakeThreshold: 20, untreatedConditionSeconds: 21_600 },
      rescue: { requiredPoints: 100, windowSeconds: 120 },
      legacy: { traitKey: 'legacy_trait.remembered_pulse', minimumFinalFormSeconds: 172_800 },
    });
  });

  it('loads organic waste and integrated sanitation rules', async () => {
    const ruleset = await loadSanitationRulesetFile(`${sanitation}/pulseglass-foundation-1.json`);
    expect(ruleset).toMatchObject({
      rulesetKey: 'sanitation.pulseglass.foundation',
      digestionThresholdUnits: 250,
      maximumVisibleWasteItems: 3,
      staleAfterSeconds: 14_400,
      decomposingAfterSeconds: 43_200,
      hygieneDecayMultiplierMilli: { dirty: 1250, hazardous: 1500 },
      careCall: { canGenerateCareMistake: false, minimumActiveWasteItems: 2 },
    });
    expect(ruleset.digestionSources).toContainEqual({
      foodKey: 'food.dense_training_ration',
      digestionUnits: 140,
    });
  });

  it('loads rare PvP-only injury and permanent-wound rules', async () => {
    const ruleset = await loadInjuryRulesetFile(`${injury}/pulseglass-foundation-1.json`);
    expect(ruleset).toMatchObject({
      rulesetKey: 'injury.pulseglass.foundation',
      pvp: {
        minimumRounds: 3,
        pairCooldownSeconds: 86_400,
        defeatedChancePermille: 20,
        lowHealthChancePermille: 5,
        permanentChanceWithinInjuryPermille: 50,
        maximumPermanentWounds: 1,
      },
      careCall: { canGenerateCareMistake: false },
    });
    expect(ruleset.injuries).toHaveLength(4);
    expect(ruleset.permanentWounds).toContainEqual(
      expect.objectContaining({
        key: 'permanent_wound.limited_limb',
        stat: 'speed',
        multiplierMilli: 970,
      }),
    );
  });

  it('loads the automatic growth-window ruleset', async () => {
    const growth = await loadEvolutionGrowthRulesetFile(growthRuleset);

    expect(growth).toMatchObject({
      rulesetKey: 'growth.pulseglass.foundation',
      pauseWhileResting: true,
      migrationGraceSeconds: 86400,
    });
    expect(growth.forms.find((form) => form.sourceSpeciesKey === 'species.blinkseed')).toEqual({
      sourceSpeciesKey: 'species.blinkseed',
      stage: 'Fresh',
      evaluationAfterSeconds: 600,
      resolutionMode: 'single_route',
      fallbackRouteKey: null,
      enabled: true,
    });
  });

  it('loads the current Pulseglass manifest and requirement examples', async () => {
    const manifest = await loadEvolutionLineManifestFile(`${pulseglass}/manifest.json`);
    const hatch = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/pulseglass-hatch.json`,
    );
    const cinderlyn = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/pollen-cinderlyn.json`,
    );
    const mirebit = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/pollen-mirebit.json`,
    );
    const pollen = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/blinkseed-pollen.json`,
    );
    const rampartusk = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/cinderlyn-rampartusk.json`,
    );
    const cinderlynPatchmire = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/cinderlyn-patchmire.json`,
    );
    const mirebitPatchmire = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/mirebit-patchmire.json`,
    );
    const mirebitTidecoil = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/mirebit-tidecoil.json`,
    );
    const cinderlynVeilwing = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/cinderlyn-veilwing.json`,
    );
    const mirebitVeilwing = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/mirebit-veilwing.json`,
    );
    const cinderlynKilnkin = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/cinderlyn-kilnkin.json`,
    );
    const mirebitKilnkin = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/mirebit-kilnkin.json`,
    );
    const cinderlynGravemaw = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/cinderlyn-gravemaw.json`,
    );
    const mirebitSkyribbon = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/mirebit-skyribbon.json`,
    );
    const rampartuskBastiora = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/rampartusk-bastiora.json`,
    );
    const veilwingBastiora = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/veilwing-bastiora.json`,
    );
    const skyribbonBastiora = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/skyribbon-bastiora.json`,
    );
    const gravemawKernox = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/gravemaw-kernox.json`,
    );
    const kilnkinKernox = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/kilnkin-kernox.json`,
    );
    const tidecoilKernox = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/tidecoil-kernox.json`,
    );
    const patchmireHearthloom = await loadEvolutionRequirementSetFile(
      `${pulseglass}/requirements/patchmire-hearthloom.json`,
    );
    const registry = createContentRegistry({
      manifests: [manifest],
      requirementSets: [
        hatch,
        pollen,
        cinderlyn,
        mirebit,
        rampartusk,
        cinderlynPatchmire,
        mirebitPatchmire,
        mirebitTidecoil,
        cinderlynVeilwing,
        mirebitVeilwing,
        cinderlynKilnkin,
        mirebitKilnkin,
        cinderlynGravemaw,
        mirebitSkyribbon,
        rampartuskBastiora,
        veilwingBastiora,
        skyribbonBastiora,
        gravemawKernox,
        kilnkinKernox,
        tidecoilKernox,
        patchmireHearthloom,
      ],
    });

    expect(manifest.nodes).toHaveLength(18);
    expect(manifest.routes).toHaveLength(24);
    expect(registry.getNode('species.mirebit').displayName).toBe('Mirebit');
    expect(registry.getRequirementSet('requirements.pulseglass.hatch').routeKey).toBe(
      'route.pulseglass_first_signal.blinkseed',
    );
    expect(registry.getRequirementSet('requirements.blinkseed.pollen')).toMatchObject({
      routeKey: 'route.blinkseed.pollen',
      rulesetVersion: 'pulseglass-foundation-1',
      resonanceThreshold: 0,
    });
    expect(registry.getRequirementSet('requirements.pollen.cinderlyn')).toMatchObject({
      routeKey: 'route.pollen.cinderlyn',
      resonanceThreshold: 100,
    });
    expect(registry.getRequirementSet('requirements.pollen.mirebit')).toMatchObject({
      routeKey: 'route.pollen.mirebit',
      resonanceThreshold: 95,
      tieBreak: {
        strategy: 'route_priority',
        priority: 10,
        fallbackRouteKey: 'route.pollen.cinderlyn',
      },
    });
    expect(registry.getRequirementSet('requirements.cinderlyn.rampartusk')).toMatchObject({
      routeKey: 'route.cinderlyn.rampartusk',
      resonanceThreshold: 60,
    });
    expect(registry.getRequirementSet('requirements.cinderlyn.patchmire')).toMatchObject({
      routeKey: 'route.cinderlyn.patchmire',
      resonanceThreshold: 40,
      tieBreak: { priority: 0 },
    });
    expect(registry.getRequirementSet('requirements.mirebit.patchmire')).toMatchObject({
      routeKey: 'route.mirebit.patchmire',
      resonanceThreshold: 40,
      tieBreak: { priority: 0 },
    });
    expect(registry.getRequirementSet('requirements.mirebit.tidecoil')).toMatchObject({
      routeKey: 'route.mirebit.tidecoil',
      resonanceThreshold: 60,
      tieBreak: { priority: 110 },
    });
    expect(registry.getRequirementSet('requirements.cinderlyn.veilwing')).toMatchObject({
      routeKey: 'route.cinderlyn.veilwing',
      resonanceThreshold: 60,
      tieBreak: { priority: 90 },
    });
    expect(registry.getRequirementSet('requirements.mirebit.veilwing')).toMatchObject({
      routeKey: 'route.mirebit.veilwing',
      resonanceThreshold: 60,
      tieBreak: { priority: 90 },
    });
    expect(registry.getRequirementSet('requirements.cinderlyn.kilnkin')).toMatchObject({
      routeKey: 'route.cinderlyn.kilnkin',
      resonanceThreshold: 60,
      tieBreak: { priority: 80 },
    });
    expect(registry.getRequirementSet('requirements.mirebit.kilnkin')).toMatchObject({
      routeKey: 'route.mirebit.kilnkin',
      resonanceThreshold: 60,
      tieBreak: { priority: 80 },
    });
    expect(registry.getRequirementSet('requirements.cinderlyn.gravemaw')).toMatchObject({
      routeKey: 'route.cinderlyn.gravemaw',
      resonanceThreshold: 60,
      tieBreak: { priority: 95 },
    });
    expect(registry.getRequirementSet('requirements.mirebit.skyribbon')).toMatchObject({
      routeKey: 'route.mirebit.skyribbon',
      resonanceThreshold: 60,
      tieBreak: { priority: 100 },
    });
    for (const [requirementSetKey, routeKey] of [
      ['requirements.rampartusk.bastiora', 'route.rampartusk.bastiora'],
      ['requirements.veilwing.bastiora', 'route.veilwing.bastiora'],
      ['requirements.skyribbon.bastiora', 'route.skyribbon.bastiora'],
    ] as const) {
      expect(registry.getRequirementSet(requirementSetKey)).toMatchObject({
        routeKey,
        resonanceThreshold: 60,
        tieBreak: { priority: 100, fallbackRouteKey: null },
      });
    }
    expect(registry.getRequirementSet('requirements.patchmire.hearthloom')).toMatchObject({
      routeKey: 'route.patchmire.hearthloom',
      resonanceThreshold: 60,
      tieBreak: { priority: 100, fallbackRouteKey: null },
    });
    for (const [requirementSetKey, routeKey] of [
      ['requirements.gravemaw.kernox', 'route.gravemaw.kernox'],
      ['requirements.kilnkin.kernox', 'route.kilnkin.kernox'],
      ['requirements.tidecoil.kernox', 'route.tidecoil.kernox'],
    ] as const) {
      expect(registry.getRequirementSet(requirementSetKey)).toMatchObject({
        routeKey,
        resonanceThreshold: 60,
        tieBreak: { priority: 100, fallbackRouteKey: null },
      });
    }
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

  it('loads the Pulseglass starter catalog as immutable runtime content', async () => {
    const catalog = await loadStarterCatalogFile(`${starters}/pulseglass-foundation-1.json`);

    expect(catalog.contentRelease).toBe('pulseglass-foundation-1');
    expect(catalog.starters).toHaveLength(1);
    expect(catalog.starters[0]).toMatchObject({
      key: 'starter.pulseglass.first_signal',
      eggKey: 'egg.pulseglass.first_signal',
      requirementSetKey: 'requirements.pulseglass.hatch',
      initialSpeciesKey: 'species.blinkseed',
    });
    expect(Object.isFrozen(catalog.starters[0])).toBe(true);
  });

  it('loads the versioned Pulseglass care ruleset', async () => {
    const ruleset = await loadCareRulesetFile(`${care}/pulseglass-foundation-1.json`);

    expect(ruleset.rulesetVersion).toBe('pulseglass-foundation-1');
    expect(ruleset.foods.map((food) => food.key)).toEqual([
      'food.balanced_meal',
      'food.comfort_treat',
      'food.dense_training_ration',
      'food.light_explorer_meal',
    ]);
    expect(ruleset.trainingPrograms.map((program) => program.intensity)).toEqual([
      'calm',
      'normal',
      'extreme',
    ]);
    expect(ruleset.trainingPrograms[2]?.riskConditionKey).toBe('health_condition.signal_strain');
    expect(
      ruleset.trainingPrograms[2]?.outcomes.find((outcome) => outcome.grade === 'excellent'),
    ).toMatchObject({ progressUnits: 2, conditionChancePermille: 50 });
    expect(ruleset.trainingDrillPools).toContainEqual({
      speciesKeys: [
        'species.rampartusk',
        'species.veilwing',
        'species.skyribbon',
        'species.bastiora',
      ],
      programKey: 'training_program.normal',
      drillKeys: ['training.perimeter_coordination'],
      requiredEnvironmentExposureKeys: [],
      requiredConditionHistoryKeys: [],
    });
    expect(ruleset.trainingDrillPools).toContainEqual({
      speciesKeys: ['species.gravemaw', 'species.kilnkin', 'species.tidecoil', 'species.kernox'],
      programKey: 'training_program.extreme',
      drillKeys: ['training.precision_release'],
      requiredEnvironmentExposureKeys: [],
      requiredConditionHistoryKeys: [],
    });
    expect(ruleset.trainingDrillPools).toContainEqual({
      speciesKeys: ['species.cinderlyn'],
      programKey: 'training_program.extreme',
      drillKeys: ['training.controlled_impact'],
      requiredEnvironmentExposureKeys: [],
      requiredConditionHistoryKeys: ['health_condition.signal_strain'],
    });
    expect(ruleset.trainingActivities).toHaveLength(12);
    expect(ruleset.trainingActivities[2]?.key).toBe('training.overclock_sprint');
    expect(ruleset.trainingActivities[3]?.key).toBe('training.guardian_intercept');
    expect(ruleset.trainingActivities[4]?.key).toBe('training.pressure_endurance');
    expect(ruleset.trainingActivities[5]?.key).toBe('training.threat_identification');
    expect(ruleset.trainingActivities[6]?.key).toBe('training.rhythm_vent');
    expect(ruleset.trainingActivities[7]?.key).toBe('training.controlled_impact');
    expect(ruleset.trainingActivities[8]?.key).toBe('training.crosswind_balance');
    expect(ruleset.trainingActivities[9]?.key).toBe('training.perimeter_coordination');
    expect(ruleset.trainingActivities[10]?.key).toBe('training.precision_release');
    expect(ruleset.trainingActivities[11]?.key).toBe('training.restorative_weaving');
    expect(ruleset.asleepRatesPerHour).toEqual({
      satiety: 0,
      energy: 12_500,
      hygiene: 0,
      mood: 0,
    });
    expect(ruleset.conditionHeartProfiles.stages).toContainEqual({
      stage: 'Ultimate',
      maximumConditionHearts: 3,
    });
    expect(ruleset.conditionHeartProfiles.speciesOverrides).toContainEqual({
      speciesKey: 'species.mirebit',
      maximumConditionHearts: 5,
    });
    expect(Object.isFrozen(ruleset)).toBe(true);
  });

  it('loads the versioned Pulseglass care-call ruleset', async () => {
    const ruleset = await loadCareCallRulesetFile(`${careCalls}/pulseglass-foundation-1.json`);

    expect(ruleset.rulesetVersion).toBe('pulseglass-foundation-1');
    expect(ruleset.calls.map((call) => call.key)).toEqual([
      'care_call.pollen.first_reply',
      'care_call.pollen.followup_reply',
      'care_call.universal.hunger',
      'care_call.universal.strength',
      'care_call.universal.prepare_for_sleep',
    ]);
    expect(ruleset.calls[0]).toMatchObject({
      scope: 'species',
      trigger: 'form_entered',
      triggerStat: null,
      availableAfterSeconds: 0,
      graceSeconds: 300,
      canGenerateCareMistake: false,
      bondEventKey: 'bond.care_call.timely_response',
    });
    expect(ruleset.calls[1]).toMatchObject({ availableAfterSeconds: 300 });
    expect(ruleset.calls[2]).toMatchObject({
      scope: 'universal',
      trigger: 'stat_depleted',
      triggerStat: 'satiety',
      graceSeconds: 600,
      canGenerateCareMistake: true,
      mistakeKind: 'hunger',
      repeatPolicy: 'while_need_unresolved',
      repeatAfterSeconds: 3600,
      maximumMistakesPerActiveWindow: 3,
    });
    expect(ruleset.calls[3]).toMatchObject({
      triggerStat: 'energy',
      mistakeKind: 'exhaustion',
      resolutionKinds: ['feed', 'sleep'],
      resolutionActionKeys: [
        'food.balanced_meal',
        'food.dense_training_ration',
        'routine.prepare_for_sleep',
      ],
    });
    expect(ruleset.calls[4]).toMatchObject({
      trigger: 'daily_rest_preparation',
      mistakeKind: 'sleep_preparation',
      repeatPolicy: 'daily',
      routineLeadSeconds: 7200,
    });
    expect(Object.isFrozen(ruleset.calls)).toBe(true);
  });

  it('loads the server-authoritative Pulseglass combat foundation', async () => {
    const ruleset = await loadCombatRulesetFile(`${combat}/pulseglass-foundation-1.json`);

    expect(ruleset.rulesetKey).toBe('combat.pulseglass.foundation');
    expect(ruleset).toMatchObject({
      rulesetVersion: 'pulseglass-foundation-1',
      statScale: 1000,
      accuracyScale: 10000,
      maximumRounds: 18,
      maximumEffectsPerTechnique: 4,
      maximumStatusesPerCombatant: 4,
      balance: expect.objectContaining({
        model: 'global_balance_v2',
        pressureStartRound: 11,
        barrierCapBasisPoints: 3000,
      }),
    });
    expect(ruleset.statuses).toEqual([
      expect.objectContaining({
        key: 'status.exposed',
        durationRounds: 2,
        maximumStacks: 1,
        stackingMode: 'refresh',
        defenceDelta: -90,
      }),
      expect.objectContaining({
        key: 'status.signal_drag',
        durationRounds: 2,
        speedDelta: -110,
      }),
      expect.objectContaining({
        key: 'status.corrosion',
        durationRounds: 2,
        defenceDelta: -80,
      }),
      expect.objectContaining({
        key: 'status.reclaimed_patch',
        classification: 'beneficial',
        durationRounds: 2,
        defenceDelta: 90,
      }),
      expect.objectContaining({
        key: 'status.pressure_lock',
        classification: 'harmful',
        speedDelta: -150,
      }),
      expect.objectContaining({
        key: 'status.pressure_guard',
        classification: 'beneficial',
        defenceDelta: 120,
      }),
      expect.objectContaining({
        key: 'status.hushed_signal',
        classification: 'harmful',
        attackDelta: -100,
        speedDelta: -80,
      }),
      expect.objectContaining({
        key: 'status.veiled_guard',
        classification: 'beneficial',
        defenceDelta: 100,
        speedDelta: 60,
      }),
      expect.objectContaining({
        key: 'status.heat_scorch',
        classification: 'harmful',
        defenceDelta: -90,
      }),
      expect.objectContaining({
        key: 'status.furnace_cadence',
        classification: 'beneficial',
        speedDelta: 130,
      }),
      expect.objectContaining({
        key: 'status.overheat',
        classification: 'harmful',
        defenceDelta: -120,
        speedDelta: -80,
      }),
      expect.objectContaining({
        key: 'status.momentum_ready',
        classification: 'beneficial',
        attackDelta: 140,
      }),
      expect.objectContaining({
        key: 'status.armor_break',
        classification: 'harmful',
        defenceDelta: -120,
      }),
      expect.objectContaining({
        key: 'status.impact_recovery',
        classification: 'harmful',
        durationRounds: 1,
        speedDelta: -160,
      }),
      expect.objectContaining({
        key: 'status.tailwind_route',
        classification: 'beneficial',
        speedDelta: 140,
      }),
      expect.objectContaining({
        key: 'status.crosswind_slow',
        classification: 'harmful',
        speedDelta: -130,
      }),
      expect.objectContaining({
        key: 'status.route_mark',
        classification: 'harmful',
        defenceDelta: -80,
      }),
      expect.objectContaining({
        key: 'status.interception_lattice',
        classification: 'beneficial',
        defenceDelta: 150,
      }),
      expect.objectContaining({
        key: 'status.guardian_perimeter',
        classification: 'beneficial',
        defenceDelta: 120,
      }),
      expect.objectContaining({
        key: 'status.silent_perimeter',
        classification: 'beneficial',
        speedDelta: 50,
      }),
      expect.objectContaining({
        key: 'status.tailwind_corridor',
        classification: 'beneficial',
        speedDelta: 160,
      }),
      expect.objectContaining({
        key: 'status.core_compression',
        classification: 'beneficial',
        attackDelta: 240,
        defenceDelta: 60,
      }),
      expect.objectContaining({
        key: 'status.release_recovery',
        classification: 'harmful',
        durationRounds: 1,
        speedDelta: -120,
      }),
      expect.objectContaining({
        key: 'status.sanctuary_patch',
        classification: 'beneficial',
        defenceDelta: 150,
      }),
      expect.objectContaining({
        key: 'status.comfort',
        classification: 'beneficial',
        speedDelta: 40,
      }),
    ]);
    expect(ruleset.techniques.map((technique) => technique.key)).toEqual([
      'technique.cinderlyn.ember_packet',
      'technique.cinderlyn.ember_relay',
      'technique.cinderlyn.relay_pounce',
      'technique.mirebit.silt_guard',
      'technique.mirebit.static_ripple',
      'technique.mirebit.silt_echo',
      'technique.rampartusk.citadel_charge',
      'technique.rampartusk.warning_bulwark',
      'technique.patchmire.scrap_bloom',
      'technique.tidecoil.pressure_lock',
      'technique.tidecoil.deep_current_guard',
      'technique.veilwing.quiet_eclipse',
      'technique.veilwing.crescent_intercept',
      'technique.kilnkin.furnace_step',
      'technique.kilnkin.core_flash',
      'technique.gravemaw.quarry_windup',
      'technique.gravemaw.mass_driver',
      'technique.skyribbon.crosswind_spiral',
      'technique.skyribbon.weather_glyph',
      'technique.bastiora.interception_lattice',
      'technique.bastiora.route_counterpulse',
      'technique.bastiora.guardian_bulwark',
      'technique.bastiora.silent_perimeter',
      'technique.bastiora.tailwind_corridor',
      'technique.kernox.core_compression',
      'technique.kernox.judgment_release',
      'technique.kernox.mass_vector_release',
      'technique.kernox.furnace_cadence_release',
      'technique.kernox.depth_pressure_levy',
      'technique.hearthloom.sanctuary_weave',
      'technique.hearthloom.memory_alcove',
      'technique.auralith_sovereign.worldline_aegis',
      'technique.auralith_sovereign.orbital_counterpulse',
      'technique.kinetarch.judgment_ring',
      'technique.kinetarch.zero_momentum_verdict',
      'technique.training_droid.fracture_pulse',
      'technique.shared.ember.furnace_pounce',
      'technique.shared.current.undertow_grip',
      'technique.shared.gale.wind_slice',
      'technique.shared.stone.shard_cast',
      'technique.shared.stone.stonehide',
      'technique.shared.resonance.dissonant_snap',
      'technique.training_droid.guard_cycle',
      'technique.training_droid.calibration_pulse',
    ]);
    expect(ruleset.combatantProfiles[0]).toMatchObject({
      initialTechniqueKeys: ['technique.cinderlyn.ember_packet', 'technique.cinderlyn.ember_relay'],
      techniqueKeys: [
        'technique.cinderlyn.ember_packet',
        'technique.cinderlyn.ember_relay',
        'technique.cinderlyn.relay_pounce',
      ],
    });
    expect(ruleset.combatantProfiles.map((profile) => profile.speciesKey)).toEqual([
      'species.cinderlyn',
      'species.mirebit',
      'species.rampartusk',
      'species.patchmire',
      'species.tidecoil',
      'species.veilwing',
      'species.kilnkin',
      'species.gravemaw',
      'species.skyribbon',
      'species.bastiora',
      'species.kernox',
      'species.hearthloom',
      'species.auralith_sovereign',
      'species.kinetarch',
      null,
      null,
    ]);
    const bastioraProfile = ruleset.combatantProfiles.find(
      (profile) => profile.speciesKey === 'species.bastiora',
    );
    expect(bastioraProfile).toMatchObject({
      initialTechniqueKeys: [
        'technique.bastiora.interception_lattice',
        'technique.bastiora.route_counterpulse',
      ],
      routeTechniqueInheritance: [
        {
          routeKey: 'route.rampartusk.bastiora',
          techniqueKeys: ['technique.bastiora.guardian_bulwark'],
        },
        {
          routeKey: 'route.veilwing.bastiora',
          techniqueKeys: ['technique.bastiora.silent_perimeter'],
        },
        {
          routeKey: 'route.skyribbon.bastiora',
          techniqueKeys: ['technique.bastiora.tailwind_corridor'],
        },
      ],
    });
    const kernoxProfile = ruleset.combatantProfiles.find(
      (profile) => profile.speciesKey === 'species.kernox',
    );
    expect(kernoxProfile).toMatchObject({
      initialTechniqueKeys: [
        'technique.kernox.core_compression',
        'technique.kernox.judgment_release',
      ],
      routeTechniqueInheritance: [
        {
          routeKey: 'route.gravemaw.kernox',
          techniqueKeys: ['technique.kernox.mass_vector_release'],
        },
        {
          routeKey: 'route.kilnkin.kernox',
          techniqueKeys: ['technique.kernox.furnace_cadence_release'],
        },
        {
          routeKey: 'route.tidecoil.kernox',
          techniqueKeys: ['technique.kernox.depth_pressure_levy'],
        },
      ],
    });
    expect(
      ruleset.combatantProfiles.find((profile) => profile.speciesKey === 'species.hearthloom'),
    ).toMatchObject({
      initialTechniqueKeys: [
        'technique.hearthloom.sanctuary_weave',
        'technique.hearthloom.memory_alcove',
      ],
    });
    expect(ruleset.practiceEncounters[0]).toMatchObject({
      key: 'encounter.practice.recovery_conversion',
      opponentProfileKey: 'combatant.practice.recovery_droid',
      eligibleSpeciesKeys: ['species.hearthloom'],
      eligibleStages: ['Ultimate'],
      rewardPolicy: 'none',
    });
    expect(ruleset.practiceEncounters[1]).toMatchObject({
      key: 'encounter.practice.signal_droid',
      opponentProfileKey: 'combatant.practice.signal_droid',
      eligibleSpeciesKeys: [
        'species.cinderlyn',
        'species.mirebit',
        'species.rampartusk',
        'species.patchmire',
        'species.tidecoil',
        'species.veilwing',
        'species.kilnkin',
        'species.gravemaw',
        'species.skyribbon',
        'species.bastiora',
        'species.kernox',
        'species.hearthloom',
        'species.auralith_sovereign',
        'species.kinetarch',
      ],
      eligibleStages: ['Rookie', 'Champion', 'Ultimate', 'Mega'],
      rewardPolicy: 'none',
    });
    expect(Object.isFrozen(ruleset.techniques[0]?.effects)).toBe(true);
  });

  it('loads the server-authoritative persistent health foundation', async () => {
    const ruleset = await loadHealthRulesetFile(`${health}/pulseglass-foundation-1.json`);

    expect(ruleset.rulesetKey).toBe('health.pulseglass.foundation');
    expect(ruleset.conditions).toEqual([
      expect.objectContaining({
        key: 'health_condition.signal_strain',
        severity: 'mild',
        blockedActions: ['train'],
        trigger: expect.objectContaining({
          actionKey: 'training.overclock_sprint',
          minimumCount: 2,
          eligibleStages: ['Fresh', 'In-Training', 'Rookie', 'Champion', 'Ultimate', 'Mega'],
        }),
      }),
    ]);
    expect(ruleset.treatments[0]).toMatchObject({
      key: 'treatment.guided_recovery',
      recoverySeconds: 900,
    });
    expect(ruleset.careCall.canGenerateCareMistake).toBe(false);
    expect(Object.isFrozen(ruleset.conditions)).toBe(true);
  });

  it('loads the server-authoritative partner progression foundation', async () => {
    const ruleset = await loadProgressionRulesetFile(`${progression}/pulseglass-foundation-1.json`);

    expect(ruleset.rulesetKey).toBe('progression.pulseglass.foundation');
    expect(ruleset.maximumLevel).toBe(5);
    expect(ruleset.levels).toEqual([
      { level: 1, displayName: 'Awakening', minimumExperience: 0 },
      { level: 2, displayName: 'Practiced', minimumExperience: 100 },
      { level: 3, displayName: 'Steady', minimumExperience: 300 },
      { level: 4, displayName: 'Seasoned', minimumExperience: 600 },
      { level: 5, displayName: 'Foundation Mastery', minimumExperience: 1000 },
    ]);
    expect(ruleset.rewards).toEqual([
      expect.objectContaining({
        key: 'progression_reward.practice.signal_calibration',
        sourceKey: 'encounter.practice.signal_droid',
        experienceDelta: 100,
        outcomePolicy: 'completion',
      }),
    ]);
    expect(ruleset.techniqueUnlocks).toEqual([
      expect.objectContaining({
        speciesKey: 'species.cinderlyn',
        requiredLevel: 3,
        techniqueKey: 'technique.cinderlyn.relay_pounce',
      }),
      expect.objectContaining({
        speciesKey: 'species.mirebit',
        requiredLevel: 3,
        techniqueKey: 'technique.mirebit.silt_echo',
      }),
    ]);
    expect(Object.isFrozen(ruleset.levels)).toBe(true);
  });

  it('loads the server-authoritative partner library foundation', async () => {
    const ruleset = await loadLibraryRulesetFile(`${library}/pulseglass-foundation-1.json`);

    expect(ruleset.rulesetKey).toBe('library.pulseglass.foundation');
    expect(ruleset.baseRaisingSlots).toBe(1);
    expect(ruleset.baseLibrarySlots).toBe(4);
    expect(ruleset.maximumRaisingSlots).toBe(4);
    expect(ruleset.maximumLibrarySlots).toBe(16);
    expect(ruleset.milestones).toEqual([
      expect.objectContaining({
        key: 'library_milestone.tutorial_complete',
        triggerKind: 'tutorial_step',
        minimumTutorialStep: 5,
      }),
      expect.objectContaining({
        key: 'library_milestone.first_mega',
        triggerKind: 'partner_stage',
        stage: 'Mega',
      }),
      expect.objectContaining({
        key: 'library_milestone.campaign_expansion',
        triggerKind: 'external_grant',
      }),
    ]);
    expect(ruleset.tutorialCompanionEgg).toEqual({
      rewardKey: 'library_reward.tutorial_companion_egg',
      milestoneKey: 'library_milestone.tutorial_complete',
      starterKey: 'starter.pulseglass.first_signal',
    });
  });

  it('rejects a combat strategy that references an unequipped technique', async () => {
    const ruleset = await loadCombatRulesetFile(`${combat}/pulseglass-foundation-1.json`);
    const invalid = structuredClone(ruleset) as unknown as {
      combatantProfiles: Array<{ strategyTechniqueKeys: string[] }>;
    };
    invalid.combatantProfiles[0]!.strategyTechniqueKeys = ['technique.mirebit.silt_guard'];

    expect(() => parseCombatRuleset(invalid, 'invalid combat fixture')).toThrowError(
      ContentValidationError,
    );
    expect(() => parseCombatRuleset(invalid, 'invalid combat fixture')).toThrow(
      /references non-initial technique/,
    );
  });

  it('loads the versioned Pulseglass bond ruleset', async () => {
    const ruleset = await loadBondRulesetFile(`${bond}/pulseglass-foundation-1.json`);

    expect(ruleset.rulesetVersion).toBe('pulseglass-foundation-1');
    expect(ruleset.levels.map((level) => level.displayName)).toEqual([
      'Familiar',
      'Trusted',
      'Close',
      'Devoted',
      'Unbreakable',
    ]);
    expect(ruleset.events).toEqual([
      expect.objectContaining({ key: 'bond.memory.evolution', experienceDelta: 100 }),
      expect.objectContaining({
        key: 'bond.event.first_pulse_answer',
        experienceDelta: 40,
      }),
      expect.objectContaining({
        key: 'bond.care_call.timely_response',
        experienceDelta: 50,
      }),
    ]);
    expect(Object.isFrozen(ruleset.levels)).toBe(true);
  });

  it('loads the versioned Pulseglass personality ruleset', async () => {
    const ruleset = await loadPersonalityRulesetFile(`${personality}/pulseglass-foundation-1.json`);

    expect(ruleset.rulesetVersion).toBe('pulseglass-foundation-1');
    expect(ruleset.axes.map((axis) => axis.key)).toEqual([
      'courage',
      'discipline',
      'curiosity',
      'sociability',
      'patience',
      'aggression',
      'playfulness',
      'resilience',
    ]);
    expect(ruleset.repetitionMultipliers).toEqual([1000, 750, 500, 250, 100]);
    expect(ruleset.impulses[0]).toMatchObject({
      key: 'personality.training.pulse_focus',
      sourceActionKey: 'training.pulse_focus',
      deltas: { discipline: 120, patience: 100 },
    });
    expect(
      ruleset.impulses.find((impulse) => impulse.key === 'personality.training.signal_chase'),
    ).toMatchObject({
      sourceKind: 'train',
      sourceActionKey: 'training.signal_chase',
      deltas: { courage: 100, sociability: 120, playfulness: 140 },
    });
    expect(
      ruleset.impulses.find((impulse) => impulse.key === 'personality.event.echo_listener'),
    ).toMatchObject({
      key: 'personality.event.echo_listener',
      sourceKind: 'random_event',
      sourceActionKey: 'event.pulseglass.first_pulse_echo',
      deltas: { curiosity: 80, patience: 100 },
    });
    expect(
      ruleset.impulses.find((impulse) => impulse.key === 'personality.training.guardian_intercept'),
    ).toMatchObject({
      sourceKind: 'train',
      sourceActionKey: 'training.guardian_intercept',
      deltas: { discipline: 140, sociability: 120, resilience: 80 },
    });
    expect(
      ruleset.impulses.find((impulse) => impulse.key === 'personality.training.pressure_endurance'),
    ).toMatchObject({
      sourceKind: 'train',
      sourceActionKey: 'training.pressure_endurance',
      deltas: { patience: 140, resilience: 120 },
    });
    expect(
      ruleset.impulses.find(
        (impulse) => impulse.key === 'personality.training.threat_identification',
      ),
    ).toMatchObject({
      sourceKind: 'train',
      sourceActionKey: 'training.threat_identification',
      deltas: { discipline: 100, curiosity: 100, patience: 140, resilience: 80 },
    });
    expect(
      ruleset.impulses.find((impulse) => impulse.key === 'personality.training.rhythm_vent'),
    ).toMatchObject({
      sourceKind: 'train',
      sourceActionKey: 'training.rhythm_vent',
      deltas: { courage: 120, aggression: 120, playfulness: 160 },
    });
    expect(
      ruleset.impulses.find((impulse) => impulse.key === 'personality.training.controlled_impact'),
    ).toMatchObject({
      sourceKind: 'train',
      sourceActionKey: 'training.controlled_impact',
      deltas: { courage: 140, aggression: 120, resilience: 80 },
    });
    expect(
      ruleset.impulses.find((impulse) => impulse.key === 'personality.training.crosswind_balance'),
    ).toMatchObject({
      sourceKind: 'train',
      sourceActionKey: 'training.crosswind_balance',
      deltas: { discipline: 100, curiosity: 140, patience: 80 },
    });
    expect(
      ruleset.impulses.find(
        (impulse) => impulse.key === 'personality.training.perimeter_coordination',
      ),
    ).toMatchObject({
      sourceKind: 'train',
      sourceActionKey: 'training.perimeter_coordination',
      deltas: { discipline: 140, sociability: 120, patience: 100, resilience: 100 },
    });
    expect(
      ruleset.impulses.find((impulse) => impulse.key === 'personality.training.precision_release'),
    ).toMatchObject({
      sourceKind: 'train',
      sourceActionKey: 'training.precision_release',
      deltas: { discipline: 160, curiosity: 80, patience: 140, aggression: -20 },
    });
    expect(
      ruleset.impulses.find(
        (impulse) => impulse.key === 'personality.training.restorative_weaving',
      ),
    ).toMatchObject({
      sourceKind: 'train',
      sourceActionKey: 'training.restorative_weaving',
      deltas: { sociability: 140, patience: 160, resilience: 140, aggression: -40 },
    });
    expect(Object.isFrozen(ruleset.impulses[0]?.deltas)).toBe(true);
  });

  it('loads the versioned Pulseglass environment ruleset', async () => {
    const ruleset = await loadEnvironmentRulesetFile(`${environment}/pulseglass-foundation-1.json`);

    expect(ruleset.rulesetVersion).toBe('pulseglass-foundation-1');
    expect(ruleset.affinities.map((affinity) => affinity.key)).toEqual([
      'warmth',
      'moisture',
      'exploration',
    ]);
    expect(ruleset.repetitionMultipliers).toEqual([1000, 750, 500, 250, 100]);
    expect(ruleset.exposures.map((exposure) => exposure.key)).toEqual([
      'environment.warm_lamp',
      'environment.shallow_water',
      'environment.supervised_exploration',
      'environment.event.imperfect_reply',
      'environment.deep_water_column',
      'environment.low_light_listening_post',
      'environment.thermal_rhythm_floor',
      'environment.quarry_impact_zone',
      'environment.open_air_current',
      'environment.settlement_evacuation_corridor',
      'environment.tri_core_calibration_platform',
      'environment.community_repair_project',
    ]);
    expect(ruleset.exposures[0]).toMatchObject({
      eligibleSpeciesKeys: ['species.pollen'],
      eligibleStages: ['In-Training'],
      deltas: { warmth: 120 },
    });
    expect(ruleset.exposures[3]).toMatchObject({
      sourceKind: 'random_event',
      eligibleSpeciesKeys: ['species.pollen'],
      deltas: { moisture: 40, exploration: 80 },
    });
    expect(ruleset.exposures[4]).toMatchObject({
      sourceKind: 'habitat_interaction',
      eligibleSpeciesKeys: ['species.mirebit'],
      eligibleStages: ['Rookie'],
      deltas: { moisture: 160, exploration: 40 },
    });
    expect(ruleset.exposures[5]).toMatchObject({
      sourceKind: 'habitat_interaction',
      eligibleSpeciesKeys: ['species.cinderlyn', 'species.mirebit'],
      eligibleStages: ['Rookie'],
      deltas: { exploration: 140 },
    });
    expect(ruleset.exposures[6]).toMatchObject({
      sourceKind: 'habitat_interaction',
      eligibleSpeciesKeys: ['species.cinderlyn', 'species.mirebit'],
      eligibleStages: ['Rookie'],
      deltas: { warmth: 180, exploration: 20 },
    });
    expect(ruleset.exposures[7]).toMatchObject({
      sourceKind: 'habitat_interaction',
      eligibleSpeciesKeys: ['species.cinderlyn'],
      eligibleStages: ['Rookie'],
      deltas: { warmth: 80, exploration: 100 },
    });
    expect(ruleset.exposures[8]).toMatchObject({
      sourceKind: 'habitat_interaction',
      eligibleSpeciesKeys: ['species.mirebit'],
      eligibleStages: ['Rookie'],
      deltas: { moisture: 20, exploration: 180 },
    });
    expect(ruleset.exposures[9]).toMatchObject({
      sourceKind: 'habitat_interaction',
      eligibleSpeciesKeys: [
        'species.rampartusk',
        'species.veilwing',
        'species.skyribbon',
        'species.bastiora',
      ],
      eligibleStages: ['Champion', 'Ultimate'],
      deltas: { warmth: 20, exploration: 180 },
    });
    expect(ruleset.exposures[10]).toMatchObject({
      sourceKind: 'habitat_interaction',
      eligibleSpeciesKeys: [
        'species.gravemaw',
        'species.kilnkin',
        'species.tidecoil',
        'species.kernox',
      ],
      eligibleStages: ['Champion', 'Ultimate'],
      deltas: { warmth: 60, moisture: 40, exploration: 140 },
    });
    expect(ruleset.exposures[11]).toMatchObject({
      sourceKind: 'habitat_interaction',
      eligibleSpeciesKeys: ['species.patchmire'],
      eligibleStages: ['Champion'],
      deltas: { warmth: 80, moisture: 40, exploration: 120 },
    });
    expect(Object.isFrozen(ruleset.exposures[0]?.deltas)).toBe(true);
    expect(ruleset.terrarium.slots.map((slot) => slot.key)).toEqual([
      'temperature',
      'humidity',
      'lighting',
      'water',
    ]);
    expect(ruleset.terrarium.decorations.map((decoration) => decoration.key)).toEqual([
      'terrarium.heat_lamp',
      'terrarium.heating_stone',
      'terrarium.cooling_fan',
      'terrarium.humidifier',
      'terrarium.dehumidifier',
      'terrarium.dimming_canopy',
      'terrarium.daylight_panel',
      'terrarium.shallow_water_basin',
      'terrarium.deep_water_column',
      'terrarium.pressure_bubbler',
    ]);
    expect(ruleset.terrarium.preferenceProfiles[2]).toMatchObject({
      key: 'terrarium.preference.moist_dim',
      speciesKeys: ['species.mirebit', 'species.patchmire', 'species.tidecoil'],
      preferredRanges: {
        humidity: { minimum: 650, maximum: 950 },
        water: { minimum: 450, maximum: 950 },
      },
    });
    expect(ruleset.terrarium.biologicalAgeRates).toEqual({
      thriving: 900,
      comfortable: 1000,
      unsettled: 1100,
      distressed: 1250,
    });
    expect(Object.isFrozen(ruleset.terrarium.decorations[0]?.effects)).toBe(true);
  });

  it('loads the layered Pulseglass random-event catalog', async () => {
    const catalog = await loadRandomEventCatalogFile(`${events}/pulseglass-foundation-1.json`);

    expect(catalog.catalogVersion).toBe('pulseglass-foundation-1');
    expect(catalog.enabledOutcomeCapabilities).toEqual([
      'journal',
      'research',
      'care',
      'personality',
      'bond',
      'environment',
      'evolution',
      'growth_timer',
    ]);
    expect(catalog.events.map((event) => [event.key, event.primaryScope])).toEqual([
      ['event.universal.quiet_observation', 'universal'],
      ['event.pulseglass.first_pulse_echo', 'origin_line'],
      ['event.pollen.repeated_reply', 'species'],
    ]);
    expect(catalog.events[1]?.eligibility.originLineKeys).toEqual(['line.pulseglass']);
    expect(catalog.events[2]).toMatchObject({
      shape: 'timed_choice',
      responseWindowSeconds: 900,
      defaultChoiceKey: 'choice.pollen.wait',
      eligibility: {
        stages: ['In-Training'],
        speciesKeys: ['species.pollen'],
      },
    });
    expect(catalog.events[0]?.automaticOutcomes.map((outcome) => outcome.operator)).toEqual([
      'journal_observation',
      'care_delta',
    ]);
    expect(catalog.events[1]?.choices[0]?.outcomes.map((outcome) => outcome.operator)).toEqual([
      'research_clue',
      'personality_impulse',
    ]);
    expect(catalog.events[2]?.choices[0]?.outcomes.map((outcome) => outcome.operator)).toEqual([
      'research_clue',
      'growth_timer_delta',
      'evolution_evidence',
    ]);
    expect(Object.isFrozen(catalog.events[2]?.choices[0]?.outcomes)).toBe(true);
  });
});
