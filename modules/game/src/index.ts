import { ScheduleAt, Timestamp, Uuid } from 'spacetimedb';
import { schema, SenderError, table, t } from 'spacetimedb/server';

import {
  blinkseedPollenPolicy,
  blinkseedPollenRequirementSet,
  pulseglassFoundationStarterCatalog,
  pulseglassHatchPolicy,
} from '@digital-realms/content/generated';
import {
  bastioraAuralithSovereignPolicy,
  bastioraAuralithSovereignRequirementSet,
  cinderlynGravemawPolicy,
  cinderlynGravemawRequirementSet,
  cinderlynKilnkinPolicy,
  cinderlynKilnkinRequirementSet,
  cinderlynVeilwingPolicy,
  cinderlynVeilwingRequirementSet,
  cinderlynPatchmirePolicy,
  cinderlynPatchmireRequirementSet,
  cinderlynRampartuskPolicy,
  cinderlynRampartuskRequirementSet,
  gravemawKernoxPolicy,
  gravemawKernoxRequirementSet,
  kilnkinKernoxPolicy,
  kilnkinKernoxRequirementSet,
  kernoxKinetarchPolicy,
  kernoxKinetarchRequirementSet,
  mirebitPatchmirePolicy,
  mirebitPatchmireRequirementSet,
  mirebitSkyribbonPolicy,
  mirebitSkyribbonRequirementSet,
  mirebitTidecoilPolicy,
  mirebitTidecoilRequirementSet,
  mirebitKilnkinPolicy,
  mirebitKilnkinRequirementSet,
  mirebitVeilwingPolicy,
  mirebitVeilwingRequirementSet,
  patchmireHearthloomPolicy,
  patchmireHearthloomRequirementSet,
  rampartuskBastioraPolicy,
  rampartuskBastioraRequirementSet,
  skyribbonBastioraPolicy,
  skyribbonBastioraRequirementSet,
  tidecoilKernoxPolicy,
  tidecoilKernoxRequirementSet,
  pollenCinderlynPolicy,
  pollenCinderlynRequirementSet,
  pollenMirebitPolicy,
  pollenMirebitRequirementSet,
  pulseglassBondRuleset,
  pulseglassCareCallRuleset,
  pulseglassCareRuleset,
  pulseglassEnvironmentRuleset,
  pulseglassEvolutionGrowthRuleset,
  pulseglassCombatRuleset,
  pulseglassSharedRichStatusCatalog,
  pulseglassSharedTeamEffectCatalog,
  pulseglassSharedTechniqueCatalog,
  pulseglassSharedTechniqueCompatibility,
  pulseglassSpeciesTechniqueCapabilities,
  pulseglassHealthRuleset,
  pulseglassInjuryRuleset,
  pulseglassLibraryRuleset,
  pulseglassLifecycleRuleset,
  pulseglassRestRuleset,
  pulseglassProgressionRuleset,
  pulseglassSanitationRuleset,
  pulseglassPersonalityRuleset,
  pulseglassRandomEventCatalog,
  serverEvolutionLineCatalogs,
  veilwingBastioraPolicy,
  veilwingBastioraRequirementSet,
} from '@digital-realms/content/generated/server';
import { applyBondEvent, resolveBondProgress } from '@digital-realms/domain/bond';
import {
  compileTeamTechniqueSlice,
  compileRichSharedTechniqueSlice,
  defaultTeamDeploymentSlot,
  applyCombatTrainingToProfile,
  assessHigherEvolutionBattleRecord,
  createPartnerBattleRecord,
  enterBattleRecordForm,
  higherEvolutionMinimumCurrentFormBattles,
  partnerLifetimeWinRatioPermille,
  recordPartnerBattleOutcome,
  deriveCombatTrainingStats,
  resolveHigherEvolutionBattleRoll,
  resolveDeterministicBattle,
  resolveDeterministicTeamBattle,
  resolveRichDeterministicBattle,
  resolveSharedTechniqueAvailability,
  isTeamDeploymentSlotKey,
  isTeamTacticKey,
  teamBattlefieldForRoster,
  teamTargetPreferenceForTactic,
  validateSharedTechniqueGrant,
  validateCombatLoadout,
  type BattleEvent,
  type PartnerBattleOutcome,
  type PartnerBattleRecordSnapshot,
  type CombatantSnapshot,
  type RichBattleCombatantState,
  type RichCombatEvent,
  type TeamBattleEvent,
  type TeamBattlefieldDefinition,
  type TeamBattlefieldObstacle,
  type TeamCombatantInput,
  type TeamDeploymentSlotKey,
  type TeamStatusSource,
  type TeamTacticKey,
  type TeamTargetPreference,
} from '@digital-realms/domain/combat';
import {
  buildPartnerArchive,
  buildSpeciesJournal,
  buildTechniqueJournal,
} from '@digital-realms/domain/collection';
import { DomainInvariantError } from '@digital-realms/domain/common';
import {
  applyAccountExperience,
  applySpeciesResearchEvidence,
  buildSafeEvolutionTree,
  resolveAccountProgression,
  resolveSpeciesResearchState,
  SPECIES_RESEARCH_THRESHOLDS,
  type SpeciesResearchEvidenceKind,
  type SpeciesResearchState,
} from '@digital-realms/domain/journal';
import {
  EXPEDITION_EQUIPMENT,
  EXPEDITION_DURATION_PROFILES,
  EXPEDITION_PROVISIONS,
  EXPEDITION_REGIONS,
  EXPEDITION_WEATHER_FORECAST_PERIODS,
  expeditionWeatherAt,
  expeditionWeatherForecast,
  expeditionWeatherResourceSummary,
  expeditionWeatherRiskSummary,
  generateExpeditionTimeline,
  requireExpeditionDuration,
  requireExpeditionEquipment,
  requireExpeditionProvision,
  requireExpeditionRegion,
  type ExpeditionEquipmentKey,
  type ExpeditionMaterialKind,
  type ExpeditionProvisionKey,
} from '@digital-realms/domain/expeditions';
import {
  DUNGEON_CONTENT_RELEASE,
  DUNGEON_DEFINITIONS,
  DUNGEON_RULESET_VERSION,
  dungeonFormatLabel,
  dungeonRewardForClear,
  requireDungeonDefinition,
  requireDungeonFloor,
  resolveDungeonAttemptAfterFloor,
  type DungeonEnemyDefinition,
  type DungeonMaterialKind,
  type DungeonRewardDefinition,
} from '@digital-realms/domain/dungeons';
import {
  applyHealthCondition,
  assertPersistentHealthActionAllowed,
  beginHealthTreatment,
  createHealthyPartnerHealthSnapshot,
  reconcilePartnerHealth,
  type PartnerHealthSnapshot,
  type PersistentHealthAction,
} from '@digital-realms/domain/health';
import {
  applyDigestion,
  clearSanitationPressure,
  createPartnerDigestiveSnapshot,
  deriveSanitationSnapshot,
  deriveSanitationSnapshotFromFreshness,
  resolveWasteSpawn,
  wasteSpawnDelaySeconds,
  type PartnerDigestiveSnapshot,
  type SanitationSnapshot,
  type WasteFreshness,
  type WasteRules,
} from '@digital-realms/domain/habitat';
import {
  applyPartnerInjury,
  applyPermanentWoundModifier,
  assertInjuryActionAllowed,
  beginInjuryTreatment,
  createHealthyPartnerInjurySnapshot,
  deterministicIndex,
  deterministicPermilleRoll,
  reconcilePartnerInjury,
  resolvePvpInjuryRoll,
  type InjuryAction,
  type InjuryBodyRegion,
  type PartnerInjurySnapshot,
} from '@digital-realms/domain/injury';
import {
  assessPartnerLibraryStorageEligibility,
  assertCanActivatePartner,
  assertCanAddPartner,
  assertPartnerCanEnterLibrary,
  beginPartnerFreeze,
  endPartnerFreeze,
  resolveLibraryCapacity,
} from '@digital-realms/domain/library';
import {
  applyEvolutionEvidenceDelta,
  applyGrowthTimingDelta,
  calculateEvolutionDueAtMilliseconds,
  createEvolutionClockSnapshot,
  evaluateEvolutionRequirements,
  pauseEvolutionClock,
  resumeEvolutionClock,
  selectEvolutionRoute,
  selectEvolutionRouteAtDeadline,
  type EvolutionClockSnapshot,
  type EvolutionMetricSnapshot,
  type EvolutionRouteSelection,
} from '@digital-realms/domain/evolution';
import {
  applyEnvironmentExposure,
  deriveEnvironmentAffinities,
  deriveTerrariumComfort,
  deriveTerrariumConditions,
  deriveTerrariumMoodDelta,
  type EnvironmentAffinityValues,
  type TerrariumConditionValues,
  type TerrariumSlotKey,
} from '@digital-realms/domain/environment';
import {
  applyPersonalityImpulse,
  derivePersonalityTendencies,
  type PersonalityAxes,
} from '@digital-realms/domain/personality';
import {
  applyPartnerExperience,
  resolveAvailableTechniqueUnlocks,
  resolveNewTechniqueUnlocks,
  resolvePartnerProgression,
} from '@digital-realms/domain/progression';
import {
  applyTrainingQuality,
  createTrainingMotionPlan,
  evaluateTrainingMotionPlan,
  resolveTrainingMinigameAtElapsed,
  selectTrainingDrill,
  trainingConditionTriggered,
  type TrainingMotionPlan,
  validateTrainingStopTiming,
} from '@digital-realms/domain/training';
import {
  createRandomEventInstanceLifecycle,
  dismissRandomEventInstance,
  expireRandomEventInstance,
  resolveRandomEventInstance,
  selectRandomEvent,
  validateRandomEventOutcomes,
  type RandomEventInstanceLifecycle,
  type RandomEventOutcomeDefinition,
} from '@digital-realms/domain/random-events';
import {
  advancePartnerCareAcrossRoutine,
  applyCareAction,
  applyCareEffect,
  applyCleaning,
  calculateIncubationReadyAt,
  createCareCallLifecycle,
  deriveFormVPetSnapshot,
  applyVPetCareMistake,
  acknowledgeCriticalNotice,
  addRescuePoints,
  advancePartnerBiologicalAge,
  captureFrailCareMistakeBaseline,
  createPartnerMortalitySnapshot,
  enterCriticalMortalityState,
  evaluateMortalityTrigger,
  legacyEggEligible,
  reconcileMortalityDeadline,
  recordConditionEpisode,
  recordInjuryEpisode,
  resolvePartnerLifeStage,
  recordVPetCareResponse,
  recordVPetTrainingCompletion,
  vpetMaximumEffortHearts,
  vpetTrainingsPerEffortHeart,
  type CareMistakeKind,
  type CareElapsedRates,
  type CareStatValues,
  type CareCallInstanceLifecycle,
  type CareCallResolutionKind,
  type CareEvidenceKind,
  type FormVPetSnapshot,
  type MortalityRules,
  type PartnerMortalityCause,
  type PartnerMortalitySnapshot,
  CareActionError,
  evaluateHatchReadiness,
  reconcileCareCallLifecycle,
  resolveOldestCareCall,
  setPartnerSleepState,
  resolveDailyRoutineWindow,
  splitDailyRoutineSegments,
  formatLocalMinute,
  type DailyRoutineConfig,
  summarizeCareCalls,
  summarizeCareEvidence,
} from '@digital-realms/domain/lifecycle';

import {
  normalizePlayerProfileUpdate,
  normalizePlayerRegistration,
  PlayerProfileValidationError,
} from '@digital-realms/domain/identity';
import {
  FIRST_REACH_LOCATIONS,
  WORLD_CALENDAR_RULESET_VERSION,
  regionalSeasonExpression,
  requireWorldSeason,
  worldCalendarAt,
  worldCalendarDisplayName,
  type WorldSeasonKey,
} from '@digital-realms/domain/world';

const MODULE_NAME = 'digital-realms-game';
const MODULE_VERSION = '0.77.0-first-reach-dungeons';
const SCHEMA_VERSION = 55;
const HIGHER_EVOLUTION_MINIMUM_CURRENT_FORM_BATTLES = higherEvolutionMinimumCurrentFormBattles;

const ACCOUNT_EXPERIENCE_REWARDS = Object.freeze({
  hatch: 100,
  evolution: 200,
  technique_unlock: 15,
  practice_battle: 50,
  rich_practice_battle: 60,
  team_battle: 75,
  journal_observation: 20,
  research_clue: 35,
} as const);

type AccountExperienceSourceKind = keyof typeof ACCOUNT_EXPERIENCE_REWARDS;

interface JournalAchievementDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly category: string;
  readonly target: number;
  readonly metric:
    | 'hatched_forms'
    | 'evolved_forms'
    | 'journal_observations'
    | 'research_clues'
    | 'techniques'
    | 'practice_battles'
    | 'discovered_routes'
    | 'researched_species'
    | 'mastered_species'
    | 'account_level';
}

const JOURNAL_ACHIEVEMENTS: readonly JournalAchievementDefinition[] = Object.freeze([
  Object.freeze({
    key: 'achievement.journal.first_hatch',
    displayName: 'First Observation',
    summary: 'Hatch the first companion and open a permanent field record.',
    category: 'Research',
    target: 1,
    metric: 'hatched_forms',
  }),
  Object.freeze({
    key: 'achievement.journal.first_evolution',
    displayName: 'Changing Form',
    summary: 'Record the first evolution in the account archive.',
    category: 'Evolution',
    target: 1,
    metric: 'evolved_forms',
  }),
  Object.freeze({
    key: 'achievement.journal.field_observer',
    displayName: 'Field Observer',
    summary: 'Preserve a journal observation from an encounter.',
    category: 'Research',
    target: 1,
    metric: 'journal_observations',
  }),
  Object.freeze({
    key: 'achievement.journal.clue_seeker',
    displayName: 'Clue Seeker',
    summary: 'Recover the first persistent research clue.',
    category: 'Research',
    target: 1,
    metric: 'research_clues',
  }),
  Object.freeze({
    key: 'achievement.journal.technique_student',
    displayName: 'Technique Student',
    summary: 'Unlock five techniques on the player account.',
    category: 'Techniques',
    target: 5,
    metric: 'techniques',
  }),
  Object.freeze({
    key: 'achievement.journal.practice_notes',
    displayName: 'Practice Notes',
    summary: 'Complete ten practice battles across companion histories.',
    category: 'Combat',
    target: 10,
    metric: 'practice_battles',
  }),
  Object.freeze({
    key: 'achievement.journal.branch_reader',
    displayName: 'Branch Reader',
    summary: 'Document five distinct evolution routes.',
    category: 'Evolution',
    target: 5,
    metric: 'discovered_routes',
  }),
  Object.freeze({
    key: 'achievement.journal.species_researcher',
    displayName: 'Species Researcher',
    summary: 'Advance one species record to Researched.',
    category: 'Research',
    target: 1,
    metric: 'researched_species',
  }),
  Object.freeze({
    key: 'achievement.journal.species_master',
    displayName: 'Field Master',
    summary: 'Advance one species record to Mastered.',
    category: 'Research',
    target: 1,
    metric: 'mastered_species',
  }),
  Object.freeze({
    key: 'achievement.journal.account_level_five',
    displayName: 'Established Naturalist',
    summary: 'Reach account level five.',
    category: 'Account',
    target: 5,
    metric: 'account_level',
  }),
]);

interface JournalMissionUnlockDefinition {
  readonly missionKey: string;
  readonly unlockKey: string;
  readonly unlockType: string;
  readonly displayName: string;
  readonly summary: string;
  readonly condition:
    | 'first_hatch'
    | 'first_evolution'
    | 'first_practice_battle'
    | 'first_research_clue'
    | 'first_researched_species';
}

const JOURNAL_MISSION_UNLOCKS: readonly JournalMissionUnlockDefinition[] = Object.freeze([
  Object.freeze({
    missionKey: 'mission.research.first_field_notes',
    unlockKey: 'unlock.journal.field_notes',
    unlockType: 'journal_section',
    displayName: 'Field Notes',
    summary: 'Unlocks persistent observation notes for discovered species.',
    condition: 'first_hatch',
  }),
  Object.freeze({
    missionKey: 'mission.research.evolutionary_threads',
    unlockKey: 'unlock.journal.evolutionary_threads',
    unlockType: 'research_mission',
    displayName: 'Evolutionary Threads',
    summary: 'Unlocks research tasks focused on personally observed evolution branches.',
    condition: 'first_evolution',
  }),
  Object.freeze({
    missionKey: 'mission.research.combat_observation',
    unlockKey: 'unlock.journal.combat_observation',
    unlockType: 'research_mission',
    displayName: 'Combat Observation',
    summary: 'Unlocks research tasks that advance through authoritative battle records.',
    condition: 'first_practice_battle',
  }),
  Object.freeze({
    missionKey: 'mission.research.anomaly_archive',
    unlockKey: 'unlock.journal.anomaly_archive',
    unlockType: 'research_mission',
    displayName: 'Anomaly Archive',
    summary: 'Unlocks research tasks connected to unusual encounter clues.',
    condition: 'first_research_clue',
  }),
  Object.freeze({
    missionKey: 'mission.research.mastery_study',
    unlockKey: 'unlock.journal.mastery_study',
    unlockType: 'research_mission',
    displayName: 'Mastery Study',
    summary: 'Unlocks advanced species mastery objectives.',
    condition: 'first_researched_species',
  }),
]);

function maximumConditionHeartsForPet(currentPet: Pick<StoredPet, 'speciesKey' | 'stage'>): number {
  const speciesOverride = pulseglassCareRuleset.conditionHeartProfiles.speciesOverrides.find(
    (profile) => profile.speciesKey === currentPet.speciesKey,
  );
  if (speciesOverride) return speciesOverride.maximumConditionHearts;
  return (
    pulseglassCareRuleset.conditionHeartProfiles.stages.find(
      (profile) => profile.stage === currentPet.stage,
    )?.maximumConditionHearts ?? 4
  );
}

const partnerMortalityRules: MortalityRules = Object.freeze({
  matureAgeSeconds: pulseglassLifecycleRuleset.biologicalAge.matureAgeSeconds,
  seniorAgeSeconds: pulseglassLifecycleRuleset.biologicalAge.seniorAgeSeconds,
  frailAgeSeconds: pulseglassLifecycleRuleset.biologicalAge.frailAgeSeconds,
  naturalDeathAgeSeconds: pulseglassLifecycleRuleset.biologicalAge.naturalDeathAgeSeconds,
  careMistakeThreshold: pulseglassLifecycleRuleset.mortality.careMistakeThreshold,
  frailCareMistakeThreshold: pulseglassLifecycleRuleset.mortality.frailCareMistakeThreshold,
  conditionEpisodeThreshold: pulseglassLifecycleRuleset.mortality.conditionEpisodeThreshold,
  injuryEpisodeThreshold: pulseglassLifecycleRuleset.mortality.injuryEpisodeThreshold,
  untreatedConditionSeconds: pulseglassLifecycleRuleset.mortality.untreatedConditionSeconds,
  rescueNoticeMaximumSeconds: pulseglassLifecycleRuleset.rescue.noticeMaximumSeconds,
  rescueWindowSeconds: pulseglassLifecycleRuleset.rescue.windowSeconds,
  rescueRequiredPoints: pulseglassLifecycleRuleset.rescue.requiredPoints,
  rescueExtensionSeconds: pulseglassLifecycleRuleset.rescue.naturalLifeExtensionSeconds,
  legacyMinimumFinalFormSeconds: pulseglassLifecycleRuleset.legacy.minimumFinalFormSeconds,
});

const partnerWasteRules: WasteRules = Object.freeze({
  digestionThresholdUnits: pulseglassSanitationRuleset.digestionThresholdUnits,
  maximumVisibleWasteItems: pulseglassSanitationRuleset.maximumVisibleWasteItems,
  spawnDelayMinimumSeconds: pulseglassSanitationRuleset.spawnDelayMinimumSeconds,
  spawnDelayMaximumSeconds: pulseglassSanitationRuleset.spawnDelayMaximumSeconds,
  staleAfterSeconds: pulseglassSanitationRuleset.staleAfterSeconds,
  decomposingAfterSeconds: pulseglassSanitationRuleset.decomposingAfterSeconds,
  hygieneDecayMultiplierMilli: pulseglassSanitationRuleset.hygieneDecayMultiplierMilli,
  moodDecayPerHour: pulseglassSanitationRuleset.moodDecayPerHour,
});

function mortalityRulesForPlayer(currentPlayer: StoredPlayer): MortalityRules {
  void currentPlayer;
  return partnerMortalityRules;
}
const DEFAULT_TERRARIUM_BACKGROUND_KEY = 'background.wetland_grotto';
const TERRARIUM_BACKGROUND_KEYS = Object.freeze([
  DEFAULT_TERRARIUM_BACKGROUND_KEY,
  'background.crystal_hollow',
  'background.sunscar_basin',
  'background.frost_canopy',
]);
const LEGACY_TERRARIUM_SLOT_ALIASES = Object.freeze({
  climate: 'temperature',
  terrain: 'water',
} as const);
const LEGACY_TERRARIUM_CONTROL_REPLACEMENTS = Object.freeze({
  'terrarium.dry_stone_platform': Object.freeze({
    key: 'terrarium.heating_stone',
    slot: 'temperature',
  }),
  'terrarium.exploration_course': Object.freeze({
    key: 'terrarium.daylight_panel',
    slot: 'lighting',
  }),
  'terrarium.thermal_rhythm_floor': Object.freeze({
    key: 'terrarium.heating_stone',
    slot: 'temperature',
  }),
  'terrarium.tri_core_calibration_platform': Object.freeze({
    key: 'terrarium.pressure_bubbler',
    slot: 'water',
  }),
  'terrarium.settlement_evacuation_corridor': Object.freeze({
    key: 'terrarium.daylight_panel',
    slot: 'lighting',
  }),
} as const);
const MINIMUM_TRAINING_INTERACTION_MILLISECONDS = 250;
const TRAINING_STOP_FUTURE_TOLERANCE_MILLISECONDS = 150;
const TRAINING_STOP_MAX_TRANSPORT_DELAY_MILLISECONDS = 1000;

const pulseglassRichCombatSlice = compileRichSharedTechniqueSlice({
  techniques: pulseglassSharedTechniqueCatalog.techniques,
  activatedTechniqueKeys: pulseglassSharedRichStatusCatalog.activatedTechniqueKeys,
  interpreterRules: pulseglassSharedRichStatusCatalog.interpreterRules,
  statuses: pulseglassSharedRichStatusCatalog.statuses,
});

const pulseglassTeamSharedStatuses: readonly TeamStatusSource[] =
  pulseglassSharedTeamEffectCatalog.requiredSharedStatusKeys.map((statusKey) => {
    const source = pulseglassSharedRichStatusCatalog.statuses.find(
      (status) => status.key === statusKey,
    );
    if (!source) throw new Error(`team_combat.shared_status_missing: ${statusKey}`);
    const periodicEffects = source.periodicEffects as readonly {
      readonly kind: string;
      readonly amount: number;
    }[];
    return Object.freeze({
      key: source.key,
      displayName: source.displayName,
      durationRounds: source.durationRounds,
      maximumStacks: source.maximumStacks,
      stackingMode: source.stackingMode,
      attackDelta: source.attackDelta,
      defenceDelta: source.defenceDelta,
      speedDelta: source.speedDelta,
      accuracyDeltaBasisPoints: 0,
      periodicDamage: periodicEffects
        .filter((effect) => effect.kind === 'damage')
        .reduce((total, effect) => total + effect.amount, 0),
      periodicHealing: periodicEffects
        .filter((effect) => effect.kind === 'restore_health')
        .reduce((total, effect) => total + effect.amount, 0),
      interruptsCasting: false,
      interruptsMovement: false,
    });
  });

const pulseglassTeamFieldObstacleProfiles = Object.freeze({
  'field.unstable_ground': Object.freeze({
    radiusMilliTiles: 900,
    blocksMovement: true,
    blocksLineOfSight: true,
    blocksProjectiles: true,
    maximumDurability: 1200,
    effectRadiusMilliTiles: 2200,
    fieldEffectTarget: 'all',
    periodicDamage: 0,
    periodicHealing: 0,
    movementSpeedBasisPoints: 7000,
    materialClass: 'mineral',
    armourClass: 'reinforced',
    massMilliUnits: 1800,
    resistanceTags: Object.freeze(['structural.piercing']),
    damageImmunityCapabilities: Object.freeze(['burrowing']),
    movementAffinityCapabilities: Object.freeze(['affinity.stone', 'burrowing', 'heavy_frame']),
    movementAffinitySpeedBasisPoints: 11500,
  }),
});

const pulseglassTeamCombatSlice = compileTeamTechniqueSlice({
  rules: pulseglassSharedTeamEffectCatalog.teamRules,
  techniques: pulseglassSharedTechniqueCatalog.techniques,
  spatialProfiles: pulseglassSharedTechniqueCatalog.spatialProfiles,
  spatialAssignments: pulseglassSharedTechniqueCatalog.spatialAssignments,
  activatedTechniqueKeys: pulseglassSharedTeamEffectCatalog.activatedTechniqueKeys,
  statuses: [...pulseglassTeamSharedStatuses, ...pulseglassSharedTeamEffectCatalog.statuses],
  fieldObstacleProfiles: pulseglassTeamFieldObstacleProfiles,
});

const pulseglassBalancedTeamCombatRules = Object.freeze({
  ...pulseglassTeamCombatSlice.rules,
  maximumRounds: pulseglassCombatRuleset.maximumRounds,
  energyPerRound: pulseglassCombatRuleset.energyPerRound,
  timelineMode: 'continuous',
  upkeepIntervalTicks: 10,
  maximumSimulationTicks: 3600,
});

function signalReefObstacle(
  obstacleId: string,
  xMilliTiles: number,
  yMilliTiles: number,
  radiusMilliTiles = 650,
): TeamBattlefieldObstacle {
  return Object.freeze({
    obstacleId,
    center: Object.freeze({ xMilliTiles, yMilliTiles }),
    radiusMilliTiles,
    blocksMovement: true,
    blocksLineOfSight: true,
    blocksProjectiles: true,
    materialClass: 'mineral',
    armourClass: 'fortified',
    massMilliUnits: 5000,
    resistanceTags: Object.freeze(['structural.seismic', 'structural.piercing']),
  });
}

function pulseglassTeamBattlefieldObstaclesFor(
  battlefield: TeamBattlefieldDefinition,
): readonly TeamBattlefieldObstacle[] {
  if (battlefield.profileKey === 'battlefield.compact') {
    return Object.freeze([signalReefObstacle('obstacle.signal_reef.center', 4_500, 3_500, 550)]);
  }
  if (battlefield.profileKey === 'battlefield.large') {
    return Object.freeze([
      signalReefObstacle('obstacle.signal_reef.north', 7_000, 2_750),
      signalReefObstacle('obstacle.signal_reef.south', 7_000, 8_250),
      signalReefObstacle('obstacle.signal_reef.flank', 10_900, 5_500, 500),
    ]);
  }
  if (battlefield.profileKey === 'battlefield.horde') {
    return Object.freeze([
      signalReefObstacle('obstacle.signal_reef.north', 8_000, 2_600),
      signalReefObstacle('obstacle.signal_reef.center', 8_000, 6_500),
      signalReefObstacle('obstacle.signal_reef.south', 8_000, 10_400),
    ]);
  }
  return Object.freeze([
    signalReefObstacle('obstacle.signal_reef.north', 6_000, 2_250),
    signalReefObstacle('obstacle.signal_reef.south', 6_000, 6_750),
  ]);
}

const player = table(
  {},
  {
    id: t.uuid().primaryKey(),
    identity: t.identity().unique(),
    username: t.string().unique(),
    displayName: t.string(),
    timezone: t.string(),
    locale: t.string(),
    status: t.string(),
    tutorialStep: t.u16(),
    createdAt: t.timestamp(),
    updatedAt: t.timestamp(),
    lastSeenAt: t.timestamp(),
  },
);

const playerAccountProgression = table(
  {},
  {
    playerId: t.uuid().primaryKey(),
    revision: t.u32(),
    experience: t.u32(),
    level: t.u16(),
    title: t.string(),
    updatedAt: t.timestamp(),
  },
);

const playerAccountProgressionEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    sourceKind: t.string(),
    sourceRef: t.string(),
    experienceDelta: t.u32(),
    experienceBefore: t.u32(),
    experienceAfter: t.u32(),
    levelBefore: t.u16(),
    levelAfter: t.u16(),
    occurredAt: t.timestamp(),
  },
);

const playerSpeciesResearch = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    speciesKey: t.string(),
    points: t.u32(),
    state: t.string(),
    formCount: t.u32(),
    observationCount: t.u32(),
    clueCount: t.u32(),
    battleCount: t.u32(),
    missionCount: t.u32(),
    firstRecognizedAt: t.timestamp(),
    lastAdvancedAt: t.timestamp(),
    updatedAt: t.timestamp(),
  },
);

const playerSpeciesResearchEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    speciesKey: t.string(),
    sourceKind: t.string(),
    sourceRef: t.string(),
    pointsDelta: t.u32(),
    pointsBefore: t.u32(),
    pointsAfter: t.u32(),
    stateBefore: t.string(),
    stateAfter: t.string(),
    occurredAt: t.timestamp(),
  },
);

const playerMissionUnlock = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    missionKey: t.string(),
    unlockKey: t.string(),
    unlockType: t.string(),
    displayName: t.string(),
    summary: t.string(),
    sourceRef: t.string(),
    unlockedAt: t.timestamp(),
  },
);

const playerAchievement = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    achievementKey: t.string(),
    displayName: t.string(),
    summary: t.string(),
    category: t.string(),
    progress: t.u32(),
    target: t.u32(),
    unlockedAt: t.option(t.timestamp()),
    updatedAt: t.timestamp(),
  },
);

const playerExpeditionWallet = table(
  {},
  {
    playerId: t.uuid().primaryKey(),
    revision: t.u32(),
    currency: t.u32(),
    organicMatter: t.u32(),
    mineralFragments: t.u32(),
    salvagedComponents: t.u32(),
    medicinalSamples: t.u32(),
    livingCultures: t.u32(),
    anomalousResidue: t.u32(),
    updatedAt: t.timestamp(),
  },
);

const playerExpeditionSupply = table(
  {},
  {
    playerId: t.uuid().primaryKey(),
    revision: t.u32(),
    fieldRations: t.u16(),
    medicalKits: t.u16(),
    starterGrantAt: t.timestamp(),
    updatedAt: t.timestamp(),
  },
);

const playerExpeditionEquipment = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    equipmentKey: t.string(),
    displayName: t.string(),
    durability: t.u16(),
    maxDurability: t.u16(),
    acquiredAt: t.timestamp(),
    updatedAt: t.timestamp(),
  },
);

const worldCalendarState = table(
  {},
  {
    id: t.u8().primaryKey(),
    dateKey: t.string().unique(),
    displayName: t.string(),
    year: t.i32(),
    gregorianDate: t.string(),
    dayOfYear: t.u16(),
    leapYear: t.bool(),
    monthKey: t.option(t.string()),
    monthDisplayName: t.option(t.string()),
    monthOrdinal: t.option(t.u8()),
    dayOfMonth: t.option(t.u8()),
    weekOfMonth: t.option(t.u8()),
    weekdayKey: t.option(t.string()),
    weekdayDisplayName: t.option(t.string()),
    phaseKey: t.option(t.string()),
    phaseDisplayName: t.option(t.string()),
    seasonKey: t.string(),
    seasonDisplayName: t.string(),
    seasonSummary: t.string(),
    specialDayKey: t.option(t.string()),
    specialDayDisplayName: t.option(t.string()),
    dayStartedAt: t.timestamp(),
    dayEndsAt: t.timestamp(),
    revision: t.u32(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const worldCalendarSchedule = table(
  // SpaceTimeDB scheduled tables require a lazy self-reference before reducer inference exists.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { scheduled: (): any => resolveScheduledWorldCalendar },
  {
    scheduledId: t.u64().primaryKey().autoInc(),
    scheduledAt: t.scheduleAt(),
    scheduleKey: t.string().unique(),
    expectedDateKey: t.string(),
    scheduledFor: t.timestamp(),
  },
);

const expeditionRegionWeatherState = table(
  {},
  {
    regionKey: t.string().primaryKey(),
    weatherKey: t.string(),
    weatherDisplayName: t.string(),
    weatherSummary: t.string(),
    severity: t.string(),
    windowSequence: t.u32(),
    windowStartedAt: t.timestamp(),
    windowEndsAt: t.timestamp(),
    revision: t.u32(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const expeditionWeatherSchedule = table(
  // SpaceTimeDB scheduled tables require a lazy self-reference before reducer inference exists.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { scheduled: (): any => resolveScheduledExpeditionWeather },
  {
    scheduledId: t.u64().primaryKey().autoInc(),
    scheduledAt: t.scheduleAt(),
    scheduleKey: t.string().unique(),
    regionKey: t.string().index('hash'),
    expectedWindowSequence: t.u32(),
    scheduledFor: t.timestamp(),
  },
);

const expeditionRun = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    petDisplayName: t.string(),
    speciesKey: t.string(),
    speciesDisplayName: t.string(),
    regionKey: t.string(),
    regionDisplayName: t.string(),
    durationMinutes: t.u16(),
    status: t.string(),
    fieldRationsPacked: t.bool(),
    medicalKitPacked: t.bool(),
    equipmentKey: t.option(t.string()),
    eventCount: t.u16(),
    revealedEventCount: t.u16(),
    positiveEventCount: t.u16(),
    negativeEventCount: t.u16(),
    neutralEventCount: t.u16(),
    conditionOutcomeCount: t.u16(),
    injuryOutcomeCount: t.u16(),
    mitigatedRiskCount: t.u16(),
    currencyReward: t.u32(),
    partnerExperienceReward: t.u32(),
    organicMatterReward: t.u32(),
    mineralFragmentsReward: t.u32(),
    salvagedComponentsReward: t.u32(),
    medicinalSamplesReward: t.u32(),
    livingCulturesReward: t.u32(),
    anomalousResidueReward: t.u32(),
    startedAt: t.timestamp(),
    endsAt: t.timestamp(),
    completedAt: t.option(t.timestamp()),
    rewardsAwardedAt: t.option(t.timestamp()),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const expeditionRunWeather = table(
  {},
  {
    runId: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    regionKey: t.string(),
    weatherKey: t.string(),
    weatherDisplayName: t.string(),
    weatherSummary: t.string(),
    severity: t.string(),
    windowStartedAt: t.timestamp(),
    windowEndsAt: t.timestamp(),
  },
);

const expeditionTimelineEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    runId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    ordinal: t.u16(),
    eventKey: t.string(),
    tone: t.string(),
    title: t.string(),
    summary: t.string(),
    currencyReward: t.u32(),
    materialKind: t.option(t.string()),
    materialAmount: t.u16(),
    partnerExperienceReward: t.u16(),
    hazardKind: t.option(t.string()),
    rawRiskChancePermille: t.u16(),
    riskChancePermille: t.u16(),
    riskRollPermille: t.u16(),
    adverseOutcome: t.string(),
    mitigationKey: t.option(t.string()),
    consequenceAppliedAt: t.option(t.timestamp()),
    consequenceKey: t.option(t.string()),
    consequenceDisplayName: t.option(t.string()),
    consequenceSummary: t.option(t.string()),
    revealAt: t.timestamp(),
    revealedAt: t.option(t.timestamp()),
  },
);

const expeditionEventWeather = table(
  {},
  {
    eventId: t.string().primaryKey(),
    runId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    regionKey: t.string(),
    weatherKey: t.string(),
    weatherDisplayName: t.string(),
    weatherSummary: t.string(),
    severity: t.string(),
    windowStartedAt: t.timestamp(),
    windowEndsAt: t.timestamp(),
  },
);

const expeditionSchedule = table(
  // SpaceTimeDB scheduled tables require a lazy self-reference before reducer inference exists.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { scheduled: (): any => resolveScheduledExpedition },
  {
    scheduledId: t.u64().primaryKey().autoInc(),
    scheduledAt: t.scheduleAt(),
    scheduleKey: t.string().unique(),
    runId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    eventId: t.option(t.string()),
    kind: t.string(),
    scheduledFor: t.timestamp(),
  },
);

const myPlayerRow = t.row('MyPlayerProfileRow', {
  playerId: t.uuid().primaryKey(),
  username: t.string(),
  displayName: t.string(),
  timezone: t.string(),
  locale: t.string(),
  status: t.string(),
  tutorialStep: t.u16(),
  createdAt: t.timestamp(),
  updatedAt: t.timestamp(),
});

const starterSelection = table(
  {},
  {
    playerId: t.uuid().primaryKey(),
    eggId: t.uuid().unique(),
    starterKey: t.string(),
    selectedAt: t.timestamp(),
  },
);

const ownedEgg = table(
  {},
  {
    id: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    starterKey: t.string(),
    eggKey: t.string(),
    targetSpeciesKey: t.string(),
    requirementSetKey: t.string(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
    status: t.string(),
    incubationStartedAt: t.timestamp(),
    readyAt: t.timestamp(),
    acknowledgementCompletedAt: t.option(t.timestamp()),
    hatchedAt: t.option(t.timestamp()),
  },
);

const myEggRow = t.row('MyOwnedEggRow', {
  eggId: t.uuid().primaryKey(),
  starterKey: t.string(),
  eggKey: t.string(),
  targetSpeciesKey: t.string(),
  requirementSetKey: t.string(),
  contentRelease: t.string(),
  rulesetVersion: t.string(),
  status: t.string(),
  incubationStartedAt: t.timestamp(),
  readyAt: t.timestamp(),
  acknowledgementCompletedAt: t.option(t.timestamp()),
  hatchedAt: t.option(t.timestamp()),
});

const pet = table(
  {},
  {
    id: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    originEggId: t.uuid().unique(),
    speciesKey: t.string(),
    stage: t.string(),
    status: t.string(),
    nickname: t.option(t.string()),
    bornAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
    lastStateAt: t.timestamp(),
    stateRevision: t.u32(),
    satietyMilli: t.u32(),
    energyMilli: t.u32(),
    hygieneMilli: t.u32(),
    moodMilli: t.u32(),
    satietyRemainder: t.i64(),
    energyRemainder: t.i64(),
    hygieneRemainder: t.i64(),
    moodRemainder: t.i64(),
    asleep: t.bool(),
  },
);

const processedCommand = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    commandId: t.string(),
    reducerName: t.string(),
    resultRef: t.string(),
    processedAt: t.timestamp(),
  },
);

const practiceBattle = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    commandId: t.string(),
    encounterKey: t.string(),
    encounterDisplayName: t.string(),
    encounterSummary: t.string(),
    playerCombatantId: t.string(),
    playerSpeciesKey: t.string(),
    playerDisplayName: t.string(),
    opponentCombatantId: t.string(),
    opponentDisplayName: t.string(),
    seed: t.u32(),
    status: t.string(),
    winnerSide: t.option(t.string()),
    reason: t.string(),
    roundsCompleted: t.u16(),
    eventCount: t.u32(),
    playerMaximumHealth: t.u32(),
    playerFinalHealth: t.u32(),
    playerFinalEnergy: t.u32(),
    playerFinalBarrier: t.u32(),
    opponentMaximumHealth: t.u32(),
    opponentFinalHealth: t.u32(),
    opponentFinalEnergy: t.u32(),
    opponentFinalBarrier: t.u32(),
    rulesetSnapshotJson: t.string(),
    statusesSnapshotJson: t.string(),
    techniquesSnapshotJson: t.string(),
    playerSnapshotJson: t.string(),
    opponentSnapshotJson: t.string(),
    resultSnapshotJson: t.string(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
    createdAt: t.timestamp(),
  },
);

const practiceBattleEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    battleId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    sequence: t.u32(),
    kind: t.string(),
    round: t.option(t.u16()),
    eventJson: t.string(),
    occurredAt: t.timestamp(),
  },
);

const richPracticeBattle = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    commandId: t.string(),
    techniqueKey: t.string(),
    playerCombatantId: t.string(),
    playerSpeciesKey: t.string(),
    playerDisplayName: t.string(),
    opponentCombatantId: t.string(),
    opponentDisplayName: t.string(),
    seed: t.u32(),
    status: t.string(),
    winnerSide: t.option(t.string()),
    reason: t.string(),
    roundsCompleted: t.u16(),
    eventCount: t.u32(),
    randomRollsConsumed: t.u32(),
    playerMaximumHealth: t.u32(),
    playerFinalHealth: t.u32(),
    playerFinalEnergy: t.u32(),
    playerFinalBarrier: t.u32(),
    opponentMaximumHealth: t.u32(),
    opponentFinalHealth: t.u32(),
    opponentFinalEnergy: t.u32(),
    opponentFinalBarrier: t.u32(),
    rulesSnapshotJson: t.string(),
    statusesSnapshotJson: t.string(),
    techniquesSnapshotJson: t.string(),
    playerSnapshotJson: t.string(),
    opponentSnapshotJson: t.string(),
    resultSnapshotJson: t.string(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
    createdAt: t.timestamp(),
  },
);

const richPracticeBattleEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    battleId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    sequence: t.u32(),
    kind: t.string(),
    round: t.option(t.u16()),
    eventJson: t.string(),
    occurredAt: t.timestamp(),
  },
);

const teamBattle = table(
  {},
  {
    id: t.string().primaryKey(),
    createdByPlayerId: t.uuid().index('hash'),
    commandId: t.string(),
    mode: t.string(),
    encounterKey: t.string(),
    encounterDisplayName: t.string(),
    seed: t.u32(),
    status: t.string(),
    winnerSide: t.option(t.string()),
    reason: t.string(),
    roundsCompleted: t.u16(),
    eventCount: t.u32(),
    randomRollsConsumed: t.u32(),
    alphaController: t.string(),
    alphaOwnerId: t.string(),
    betaController: t.string(),
    betaOwnerId: t.string(),
    alphaCombatantCount: t.u8(),
    betaCombatantCount: t.u8(),
    rulesSnapshotJson: t.string(),
    teamsSnapshotJson: t.string(),
    rosterSnapshotJson: t.string(),
    statusesSnapshotJson: t.string(),
    techniquesSnapshotJson: t.string(),
    resultSnapshotJson: t.string(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
    createdAt: t.timestamp(),
  },
);

const teamBattleParticipant = table(
  {},
  {
    id: t.string().primaryKey(),
    battleId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    side: t.string(),
    role: t.string(),
    joinedAt: t.timestamp(),
  },
);

const teamBattleCombatant = table(
  {},
  {
    id: t.string().primaryKey(),
    battleId: t.string().index('hash'),
    side: t.string(),
    controller: t.string(),
    ownerId: t.string(),
    combatantId: t.string(),
    petId: t.option(t.uuid()),
    speciesKey: t.string(),
    displayName: t.string(),
    ordinal: t.u8(),
    maximumHealth: t.u32(),
    finalHealth: t.u32(),
    finalEnergy: t.u32(),
    finalBarrier: t.u32(),
    defeated: t.bool(),
    snapshotJson: t.string(),
    resultJson: t.string(),
  },
);

const teamBattleEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    battleId: t.string().index('hash'),
    sequence: t.u32(),
    kind: t.string(),
    round: t.option(t.u16()),
    eventJson: t.string(),
    occurredAt: t.timestamp(),
  },
);

const playerDungeonProgress = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    dungeonKey: t.string(),
    status: t.string(),
    attemptNumber: t.u32(),
    nextFloorOrdinal: t.u16(),
    highestFloorCompleted: t.u16(),
    clearCount: t.u32(),
    firstClearCompleted: t.bool(),
    rebuildReadyAt: t.option(t.timestamp()),
    lastBattleId: t.option(t.string()),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const dungeonFloorResult = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    dungeonKey: t.string(),
    dungeonDisplayName: t.string(),
    attemptNumber: t.u32(),
    floorOrdinal: t.u16(),
    floorDisplayName: t.string(),
    battleId: t.string().index('hash'),
    won: t.bool(),
    dungeonCompleted: t.bool(),
    progressReset: t.bool(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const dungeonRewardClaim = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    dungeonKey: t.string(),
    clearCount: t.u32(),
    firstClear: t.bool(),
    battleId: t.string(),
    currency: t.u32(),
    partnerExperience: t.u32(),
    organicMatter: t.u32(),
    mineralFragments: t.u32(),
    salvagedComponents: t.u32(),
    medicinalSamples: t.u32(),
    livingCultures: t.u32(),
    anomalousResidue: t.u32(),
    awardedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerBattleRecord = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    formSequence: t.u16(),
    currentFormBattles: t.u32(),
    currentFormWins: t.u32(),
    currentFormLosses: t.u32(),
    currentFormDraws: t.u32(),
    lifetimeBattles: t.u32(),
    lifetimeWins: t.u32(),
    lifetimeLosses: t.u32(),
    lifetimeDraws: t.u32(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerBattleRecordEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    battleId: t.string().index('hash'),
    battleKind: t.string(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    formSequence: t.u16(),
    outcome: t.string(),
    winnerSide: t.option(t.string()),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const teamBattleChallenge = table(
  {},
  {
    id: t.string().primaryKey(),
    challengerPlayerId: t.uuid().index('hash'),
    opponentPlayerId: t.uuid().index('hash'),
    challengerUsername: t.string(),
    challengerDisplayName: t.string(),
    opponentUsername: t.string(),
    opponentDisplayName: t.string(),
    status: t.string(),
    challengerPetIdsJson: t.string(),
    challengerRosterJson: t.string(),
    challengerCombatantCount: t.u8(),
    opponentPetIdsJson: t.option(t.string()),
    opponentRosterJson: t.option(t.string()),
    opponentCombatantCount: t.u8(),
    battleId: t.option(t.string()),
    createdAt: t.timestamp(),
    expiresAt: t.timestamp(),
    respondedAt: t.option(t.timestamp()),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerTechniqueKnowledge = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    techniqueKey: t.string(),
    source: t.string(),
    learnedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
    sourceRef: t.option(t.string()).default(undefined),
    unlockLevel: t.option(t.u16()).default(undefined),
  },
);

const playerTechniqueUnlock = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    techniqueKey: t.string(),
    source: t.string(),
    sourceRef: t.string(),
    unlockedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerCombatLoadout = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    revision: t.u32(),
    slotOne: t.option(t.string()),
    slotTwo: t.option(t.string()),
    slotThree: t.option(t.string()),
    slotFour: t.option(t.string()),
    strategyOne: t.option(t.string()),
    strategyTwo: t.option(t.string()),
    strategyThree: t.option(t.string()),
    strategyFour: t.option(t.string()),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerHealthState = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    revision: t.u32(),
    status: t.string(),
    conditionKey: t.option(t.string()),
    severity: t.u16(),
    conditionStartedAt: t.option(t.timestamp()),
    treatmentKey: t.option(t.string()),
    treatmentStartedAt: t.option(t.timestamp()),
    recoveryReadyAt: t.option(t.timestamp()),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerHealthEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    commandId: t.option(t.string()),
    eventType: t.string(),
    conditionKey: t.option(t.string()),
    treatmentKey: t.option(t.string()),
    statusBefore: t.string(),
    statusAfter: t.string(),
    revisionBefore: t.u32(),
    revisionAfter: t.u32(),
    sourceKind: t.string(),
    sourceActionKey: t.option(t.string()),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerHealthCall = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    conditionKey: t.string(),
    status: t.string(),
    displayName: t.string(),
    summary: t.string(),
    createdAt: t.timestamp(),
    graceDeadline: t.timestamp(),
    canGenerateCareMistake: t.bool(),
    resolvedAt: t.option(t.timestamp()),
    resolutionCommandId: t.option(t.string()),
    treatmentKey: t.option(t.string()),
    source: t.string(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerInjuryState = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    revision: t.u32(),
    status: t.string(),
    injuryKey: t.option(t.string()),
    severity: t.option(t.string()),
    bodyRegion: t.option(t.string()),
    sourceKind: t.option(t.string()),
    sourceRef: t.option(t.string()),
    startedAt: t.option(t.timestamp()),
    treatmentKey: t.option(t.string()),
    treatmentStartedAt: t.option(t.timestamp()),
    recoveryReadyAt: t.option(t.timestamp()),
    permanentCandidate: t.bool(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerInjuryEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    commandId: t.option(t.string()),
    eventType: t.string(),
    injuryKey: t.option(t.string()),
    treatmentKey: t.option(t.string()),
    permanentWoundKey: t.option(t.string()),
    bodyRegion: t.option(t.string()),
    statusBefore: t.string(),
    statusAfter: t.string(),
    revisionBefore: t.u32(),
    revisionAfter: t.u32(),
    sourceKind: t.string(),
    sourceRef: t.option(t.string()),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerInjuryCall = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    injuryKey: t.string(),
    status: t.string(),
    displayName: t.string(),
    summary: t.string(),
    createdAt: t.timestamp(),
    graceDeadline: t.timestamp(),
    canGenerateCareMistake: t.bool(),
    resolvedAt: t.option(t.timestamp()),
    resolutionCommandId: t.option(t.string()),
    treatmentKey: t.option(t.string()),
    source: t.string(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerPermanentWound = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    woundKey: t.string(),
    sourceInjuryKey: t.string(),
    bodyRegion: t.string(),
    sourceBattleId: t.string().index('hash'),
    stat: t.string(),
    multiplierMilli: t.u16(),
    recordedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerPvpInjuryRoll = table(
  {},
  {
    id: t.string().primaryKey(),
    battleId: t.string().index('hash'),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    opponentPlayerId: t.uuid(),
    pairKey: t.string().index('hash'),
    eligibilityReason: t.string(),
    eligible: t.bool(),
    injuryChancePermille: t.u16(),
    injuryRollPermille: t.u16(),
    permanentChancePermille: t.u16(),
    permanentRollPermille: t.u16(),
    injuryApplied: t.bool(),
    permanentApplied: t.bool(),
    injuryKey: t.option(t.string()),
    bodyRegion: t.option(t.string()),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerLifecycleState = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    biologicalAgeMilliseconds: t.u64(),
    biologicalAgeRemainder: t.u16(),
    biologicalAgeRateMilli: t.u16(),
    lifeStage: t.string(),
    mortalityStatus: t.string(),
    mortalityCause: t.option(t.string()),
    criticalTriggeredAt: t.option(t.timestamp()),
    noticeAcknowledgedAt: t.option(t.timestamp()),
    rescueDeadlineAt: t.option(t.timestamp()),
    absoluteDeadlineAt: t.option(t.timestamp()),
    rescuePoints: t.u16(),
    rescueCount: t.u16(),
    careMistakeBaseline: t.u32(),
    conditionEpisodeCount: t.u32(),
    conditionEpisodeBaseline: t.u32(),
    injuryEpisodeCount: t.u32(),
    injuryEpisodeBaseline: t.u32(),
    frailCareMistakeBaseline: t.i32(),
    naturalDeathExtensionSeconds: t.u32(),
    lastReconciledAt: t.timestamp(),
    lastRescueInputAt: t.option(t.timestamp()),
    revision: t.u32(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerLifecycleEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    eventType: t.string(),
    mortalityCause: t.option(t.string()),
    mortalityStatusBefore: t.string(),
    mortalityStatusAfter: t.string(),
    lifeStageBefore: t.string(),
    lifeStageAfter: t.string(),
    biologicalAgeMilliseconds: t.u64(),
    rescuePoints: t.u16(),
    sourceKind: t.string(),
    sourceRef: t.option(t.string()),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerMortalitySchedule = table(
  // SpaceTimeDB scheduled tables require a lazy self-reference before reducer inference exists.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { scheduled: (): any => resolveScheduledMortality },
  {
    scheduledId: t.u64().primaryKey().autoInc(),
    scheduledAt: t.scheduleAt(),
    scheduleKey: t.string().unique(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    kind: t.string(),
    expectedRevision: t.u32(),
    scheduledFor: t.timestamp(),
  },
);

const partnerRescueInput = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    points: t.u8(),
    pointsBefore: t.u16(),
    pointsAfter: t.u16(),
    acceptedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerLegacyRecord = table(
  {},
  {
    sourcePetId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    eggId: t.option(t.uuid()),
    eligible: t.bool(),
    traitKey: t.string(),
    displayName: t.string(),
    summary: t.string(),
    generation: t.u16(),
    finalFormEnteredAt: t.timestamp(),
    diedAt: t.timestamp(),
    claimedAt: t.option(t.timestamp()),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerProgressionState = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    revision: t.u32(),
    experience: t.u32(),
    level: t.u16(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerProgressionEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    sourceKind: t.string(),
    sourceRef: t.string(),
    rewardKey: t.string(),
    rewardDisplayName: t.string(),
    experienceDelta: t.u32(),
    experienceBefore: t.u32(),
    experienceAfter: t.u32(),
    levelBefore: t.u16(),
    levelAfter: t.u16(),
    revisionBefore: t.u32(),
    revisionAfter: t.u32(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const activePartner = table(
  {},
  {
    playerId: t.uuid().primaryKey(),
    petId: t.uuid().unique(),
    selectedAt: t.timestamp(),
  },
);

const playerLibraryMilestoneGrant = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    milestoneKey: t.string(),
    sourceKind: t.string(),
    sourceRef: t.option(t.string()),
    grantedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const playerLibraryRewardClaim = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    rewardKey: t.string(),
    resultRef: t.string(),
    claimedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const playerDailyRoutine = table(
  {},
  {
    playerId: t.uuid().primaryKey(),
    timezone: t.string(),
    wakeLocalMinute: t.u16(),
    activeDurationMinutes: t.u16(),
    restDurationMinutes: t.u16(),
    pendingWakeLocalMinute: t.option(t.u16()),
    pendingEffectiveAt: t.option(t.timestamp()),
    effectiveFrom: t.timestamp(),
    lastChangedAt: t.timestamp(),
    revision: t.u32(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerRestState = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    state: t.string(),
    stateEnteredAt: t.timestamp(),
    sleepStartedAt: t.option(t.timestamp()),
    nextTransitionAt: t.timestamp(),
    routineOffsetMilliseconds: t.u64().default(0n),
    scheduleRevision: t.u32(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerRestEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    eventKind: t.string(),
    stateBefore: t.string(),
    stateAfter: t.string(),
    transitionAt: t.timestamp(),
    sourceKind: t.string(),
    scheduleRevision: t.u32(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerRestSchedule = table(
  // SpaceTimeDB scheduled tables require a lazy self-reference before reducer inference exists.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { scheduled: (): any => resolveScheduledPartnerRest },
  {
    scheduledId: t.u64().primaryKey().autoInc(),
    scheduledAt: t.scheduleAt(),
    scheduleKey: t.string().unique(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    expectedScheduleRevision: t.u32(),
    scheduledFor: t.timestamp(),
  },
);

const partnerTimeFreeze = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    frozenAt: t.option(t.timestamp()),
    accumulatedFrozenMilliseconds: t.u64(),
    formSequence: t.u16(),
    frozenMillisecondsAtFormStart: t.u64(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerEvolutionClock = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    formSequence: t.u16(),
    sourceSpeciesKey: t.string(),
    sourceStage: t.string(),
    state: t.string(),
    evaluationDueAt: t.option(t.timestamp()),
    remainingMilliseconds: t.u64(),
    naturalEvolutionAvailable: t.bool(),
    revision: t.u32(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerEvolutionSchedule = table(
  // SpaceTimeDB scheduled tables require a lazy self-reference before reducer inference exists.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { scheduled: (): any => resolveScheduledEvolution },
  {
    scheduledId: t.u64().primaryKey().autoInc(),
    scheduledAt: t.scheduleAt(),
    scheduleKey: t.string().unique(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    formSequence: t.u16(),
    expectedClockRevision: t.u32(),
    scheduledFor: t.timestamp(),
  },
);

const partnerEvolutionWindowResult = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    formSequence: t.u16(),
    sourceSpeciesKey: t.string(),
    sourceStage: t.string(),
    outcome: t.string(),
    selectedRouteKey: t.option(t.string()),
    targetSpeciesKey: t.option(t.string()),
    selectionReason: t.option(t.string()),
    scheduledFor: t.timestamp(),
    resolvedAt: t.timestamp(),
    metricSnapshotJson: t.string(),
    candidateSnapshotJson: t.string(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const petFormHistory = table(
  {},
  {
    id: t.string().primaryKey(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    sequence: t.u16(),
    speciesKey: t.string(),
    stage: t.string(),
    enteredAt: t.timestamp(),
    exitedAt: t.option(t.timestamp()),
    enteredViaRouteKey: t.option(t.string()),
    requirementSetKey: t.option(t.string()),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerEvolutionDecision = table(
  {},
  {
    id: t.string().primaryKey(),
    commandId: t.string(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    formSequence: t.u16(),
    routeKey: t.string(),
    requirementSetKey: t.string(),
    sourceSpeciesKey: t.string(),
    sourceStage: t.string(),
    targetSpeciesKey: t.string(),
    targetStage: t.string(),
    score: t.u32(),
    resonanceThreshold: t.u32(),
    matchedSignalIdsJson: t.string(),
    metricSnapshotJson: t.string(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const careEvidenceEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    commandId: t.string(),
    formSequence: t.u16(),
    kind: t.string(),
    actionKey: t.option(t.string()),
    stateRevisionBefore: t.u32(),
    stateRevisionAfter: t.u32(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const trainingSession = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    formSequence: t.u16(),
    startCommandId: t.string(),
    completeCommandId: t.option(t.string()),
    programKey: t.string(),
    intensity: t.string(),
    drillKey: t.string(),
    status: t.string(),
    cycleDurationMilliseconds: t.u32(),
    motionPattern: t.string(),
    motionPlanJson: t.string(),
    targetPositionMilli: t.u16(),
    excellentRadiusMilli: t.u16(),
    goodRadiusMilli: t.u16(),
    startedAt: t.timestamp(),
    expiresAt: t.timestamp(),
    completedAt: t.option(t.timestamp()),
    stopElapsedMilliseconds: t.option(t.u32()),
    receivedElapsedMilliseconds: t.option(t.u32()),
    timingSkewMilliseconds: t.option(t.u16()),
    stopPositionMilli: t.option(t.u16()),
    goodCenterPositionMilli: t.option(t.u16()),
    excellentCenterPositionMilli: t.option(t.u16()),
    goodRadiusAtStopMilli: t.option(t.u16()),
    excellentRadiusAtStopMilli: t.option(t.u16()),
    scoreMilli: t.option(t.u16()),
    grade: t.option(t.string()),
    progressUnits: t.u8(),
    positiveEffectMultiplierMilli: t.u16(),
    personalityMultiplierMilli: t.u16(),
    riskConditionKey: t.option(t.string()),
    riskChancePermille: t.u16(),
    riskRollPermille: t.option(t.u16()),
    conditionApplied: t.bool(),
    stateRevisionBefore: t.u32(),
    stateRevisionAfter: t.option(t.u32()),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerCareCall = table(
  {},
  {
    id: t.string().primaryKey(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    formSequence: t.u16(),
    callKey: t.string(),
    status: t.string(),
    displayName: t.string(),
    summary: t.string(),
    availableAt: t.timestamp(),
    graceDeadline: t.timestamp(),
    resolvesFeed: t.bool(),
    resolvesTrain: t.bool(),
    resolvesClean: t.bool(),
    resolvesSleep: t.bool(),
    resolvesWake: t.bool(),
    resolvesEnvironment: t.bool(),
    bondEventKey: t.string(),
    canGenerateCareMistake: t.bool(),
    resolvedAt: t.option(t.timestamp()),
    resolutionCommandId: t.option(t.string()),
    resolutionKind: t.option(t.string()),
    resolutionActionKey: t.option(t.string()),
    source: t.string(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
    definitionKey: t.string().default(''),
    trigger: t.string().default(''),
    severity: t.string().default(''),
    resolutionActionKeysJson: t.string().default('[]'),
    mistakeKind: t.option(t.string()).default(undefined),
    repeatPolicy: t.string().default('none'),
    repeatAfterSeconds: t.u32().default(0),
    maximumMistakesPerActiveWindow: t.u8().default(1),
    episodeNumber: t.u16().default(1),
    activeWindowStartedAt: t.option(t.timestamp()).default(undefined),
  },
);

const partnerCareCallSchedule = table(
  // SpaceTimeDB scheduled tables require a lazy self-reference before reducer inference exists.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { scheduled: (): any => resolveScheduledCareCall },
  {
    scheduledId: t.u64().primaryKey().autoInc(),
    scheduledAt: t.scheduleAt(),
    scheduleKey: t.string().unique(),
    callId: t.string().unique(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    formSequence: t.u16(),
    graceDeadline: t.timestamp(),
  },
);

const partnerVPetState = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    formSequence: t.u16(),
    conditionHearts: t.u8(),
    careMistakes: t.u32(),
    completedTrainings: t.u32(),
    effortHearts: t.u8(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
    maximumConditionHearts: t.u8().default(4),
    hungerMistakes: t.u32().default(0),
    exhaustionMistakes: t.u32().default(0),
    sleepPreparationMistakes: t.u32().default(0),
    consecutiveMistakes: t.u32().default(0),
    longestMistakeStreak: t.u32().default(0),
    successfulResponsesSinceLastMistake: t.u32().default(0),
    recoveryAfterMistakeCount: t.u32().default(0),
    stableCareStartedAt: t.timestamp().default(Timestamp.fromDate(new Date(0))),
  },
);

const partnerCareMistakeEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    formSequence: t.u16(),
    callId: t.string(),
    callKey: t.string(),
    mistakeKind: t.string(),
    severity: t.string(),
    needValueAtExpiry: t.u32(),
    conditionHeartsBefore: t.u8(),
    conditionHeartsAfter: t.u8(),
    totalMistakesAfter: t.u32(),
    consecutiveMistakesAfter: t.u32(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerVPetEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    formSequence: t.u16(),
    eventKind: t.string(),
    sourceRef: t.option(t.string()),
    conditionHeartsBefore: t.u8(),
    conditionHeartsAfter: t.u8(),
    careMistakesBefore: t.u32(),
    careMistakesAfter: t.u32(),
    completedTrainingsBefore: t.u32(),
    completedTrainingsAfter: t.u32(),
    effortHeartsBefore: t.u8(),
    effortHeartsAfter: t.u8(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerBondState = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    experience: t.u32(),
    levelKey: t.string(),
    normalizedLevel: t.u16(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerBondEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    commandId: t.string(),
    formSequence: t.u16(),
    eventKey: t.string(),
    experienceDelta: t.u32(),
    experienceBefore: t.u32(),
    experienceAfter: t.u32(),
    levelKeyBefore: t.string(),
    levelKeyAfter: t.string(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerPersonalityState = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    courage: t.i32(),
    discipline: t.i32(),
    curiosity: t.i32(),
    sociability: t.i32(),
    patience: t.i32(),
    aggression: t.i32(),
    playfulness: t.i32(),
    resilience: t.i32(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerPersonalityEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    commandId: t.string(),
    formSequence: t.u16(),
    impulseKey: t.string(),
    sourceKind: t.string(),
    sourceActionKey: t.string(),
    repetitionIndex: t.u16(),
    multiplier: t.u16(),
    courageDelta: t.i32(),
    disciplineDelta: t.i32(),
    curiosityDelta: t.i32(),
    sociabilityDelta: t.i32(),
    patienceDelta: t.i32(),
    aggressionDelta: t.i32(),
    playfulnessDelta: t.i32(),
    resilienceDelta: t.i32(),
    courageAfter: t.i32(),
    disciplineAfter: t.i32(),
    curiosityAfter: t.i32(),
    sociabilityAfter: t.i32(),
    patienceAfter: t.i32(),
    aggressionAfter: t.i32(),
    playfulnessAfter: t.i32(),
    resilienceAfter: t.i32(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerEnvironmentState = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    stateRevision: t.u32(),
    warmth: t.u32(),
    moisture: t.u32(),
    exploration: t.u32(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerEnvironmentEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    commandId: t.string(),
    formSequence: t.u16(),
    exposureKey: t.string(),
    repetitionIndex: t.u16(),
    multiplier: t.u16(),
    stateRevisionBefore: t.u32(),
    stateRevisionAfter: t.u32(),
    warmthDelta: t.u32(),
    moistureDelta: t.u32(),
    explorationDelta: t.u32(),
    warmthAfter: t.u32(),
    moistureAfter: t.u32(),
    explorationAfter: t.u32(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerTerrariumState = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    stateRevision: t.u32(),
    climateDecorationKey: t.option(t.string()),
    humidityDecorationKey: t.option(t.string()),
    lightingDecorationKey: t.option(t.string()),
    terrainDecorationKey: t.option(t.string()),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
    backgroundKey: t.option(t.string()).default(undefined),
  },
);

const partnerTerrariumAppearanceEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    commandId: t.string(),
    backgroundKeyBefore: t.string(),
    backgroundKeyAfter: t.string(),
    stateRevisionBefore: t.u32(),
    stateRevisionAfter: t.u32(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerDigestiveState = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    digestionUnits: t.u32(),
    pendingWasteCount: t.u16(),
    overflowPressure: t.u16(),
    nextWasteSequence: t.u32(),
    revision: t.u32(),
    nextWasteAt: t.option(t.timestamp()),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerWasteItem = table(
  {},
  {
    id: t.string().primaryKey(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    sequence: t.u32(),
    wasteKey: t.string(),
    freshness: t.string(),
    spawnedAt: t.timestamp(),
    staleAt: t.timestamp(),
    decomposingAt: t.timestamp(),
    positionXMilli: t.u16(),
    positionYMilli: t.u16(),
    visualVariant: t.u8(),
    removedAt: t.option(t.timestamp()),
    removedByCommandId: t.option(t.string()),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerWasteEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    eventType: t.string(),
    wasteItemId: t.option(t.string()),
    activeWasteCount: t.u8(),
    overflowPressureBefore: t.u16(),
    overflowPressureAfter: t.u16(),
    sourceRef: t.option(t.string()),
    commandId: t.option(t.string()),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerWasteSchedule = table(
  // SpaceTimeDB scheduled tables require a lazy self-reference before reducer inference exists.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { scheduled: (): any => resolveScheduledWaste },
  {
    scheduledId: t.u64().primaryKey().autoInc(),
    scheduledAt: t.scheduleAt(),
    scheduleKey: t.string().unique(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    expectedRevision: t.u32(),
    scheduledFor: t.timestamp(),
  },
);

const partnerWasteAgeSchedule = table(
  // SpaceTimeDB scheduled tables require a lazy self-reference before reducer inference exists.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { scheduled: (): any => resolveScheduledWasteAge },
  {
    scheduledId: t.u64().primaryKey().autoInc(),
    scheduledAt: t.scheduleAt(),
    scheduleKey: t.string().unique(),
    wasteItemId: t.string().index('hash'),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    targetFreshness: t.string(),
    scheduledFor: t.timestamp(),
  },
);

const partnerSanitationCall = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    status: t.string(),
    displayName: t.string(),
    summary: t.string(),
    createdAt: t.timestamp(),
    graceDeadline: t.timestamp(),
    canGenerateCareMistake: t.bool(),
    resolvedAt: t.option(t.timestamp()),
    resolutionCommandId: t.option(t.string()),
    source: t.string(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerTerrariumEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    petId: t.uuid().index('hash'),
    playerId: t.uuid().index('hash'),
    commandId: t.string(),
    action: t.string(),
    slotKey: t.string(),
    decorationKeyBefore: t.option(t.string()),
    decorationKeyAfter: t.option(t.string()),
    stateRevisionBefore: t.u32(),
    stateRevisionAfter: t.u32(),
    temperatureBefore: t.u16(),
    humidityBefore: t.u16(),
    lightBefore: t.u16(),
    waterBefore: t.u16(),
    temperatureAfter: t.u16(),
    humidityAfter: t.u16(),
    lightAfter: t.u16(),
    waterAfter: t.u16(),
    comfortBefore: t.u16(),
    comfortAfter: t.u16(),
    moodDelta: t.i32(),
    biologicalAgeRateMilliAfter: t.u16(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerProvenance = table(
  {},
  {
    petId: t.uuid().primaryKey(),
    playerId: t.uuid().index('hash'),
    originEggId: t.uuid(),
    starterKey: t.string(),
    originLineKey: t.string(),
    provenanceSource: t.string(),
    establishedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const randomEventSelection = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    triggerReason: t.string(),
    triggerRef: t.string(),
    formSequence: t.u16(),
    originLineKey: t.string(),
    catalogKey: t.string(),
    catalogVersion: t.string(),
    eligibleCount: t.u16(),
    selectedEventKey: t.string(),
    selectedDefinitionVersion: t.string(),
    selectedScope: t.string(),
    scopeRoll: t.u32(),
    scopeTotalWeight: t.u32(),
    eventRoll: t.u32(),
    eventTotalWeight: t.u32(),
    randomSeedAt: t.timestamp(),
    selectedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const randomEventSelectionCandidate = table(
  {},
  {
    id: t.string().primaryKey(),
    selectionId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    eventKey: t.string(),
    definitionVersion: t.string(),
    primaryScope: t.string(),
    rarityWeight: t.u32(),
    scopeBudget: t.u32(),
    selected: t.bool(),
  },
);

const randomEventInstance = table(
  {},
  {
    id: t.string().primaryKey(),
    selectionId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    eventKey: t.string(),
    definitionVersion: t.string(),
    shape: t.string(),
    status: t.string(),
    displayName: t.string(),
    summary: t.string(),
    offeredAt: t.timestamp(),
    responseDeadline: t.option(t.timestamp()),
    defaultChoiceKey: t.option(t.string()),
    resolvedChoiceKey: t.option(t.string()),
    resolutionSource: t.option(t.string()),
    resolvedAt: t.option(t.timestamp()),
    dismissedAt: t.option(t.timestamp()),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const randomEventInstanceChoice = table(
  {},
  {
    id: t.string().primaryKey(),
    instanceId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    choiceKey: t.string(),
    displayName: t.string(),
    summary: t.string(),
    ordinal: t.u8(),
    isDefault: t.bool(),
  },
);

const randomEventInstanceOutcome = table(
  {},
  {
    id: t.string().primaryKey(),
    instanceId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    choiceKey: t.option(t.string()),
    ordinal: t.u8(),
    operator: t.string(),
    referenceKey: t.option(t.string()),
    text: t.option(t.string()),
    satietyDelta: t.i32(),
    energyDelta: t.i32(),
    hygieneDelta: t.i32(),
    moodDelta: t.i32(),
    numericDelta: t.i32(),
  },
);

const randomEventOutcomeEvidence = table(
  {},
  {
    id: t.string().primaryKey(),
    outcomeId: t.string().unique(),
    instanceId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    eventKey: t.string(),
    definitionVersion: t.string(),
    choiceKey: t.option(t.string()),
    resolutionSource: t.string(),
    operator: t.string(),
    referenceKey: t.option(t.string()),
    stateDomain: t.string(),
    stateRevisionBefore: t.u32(),
    stateRevisionAfter: t.u32(),
    publicSummary: t.string(),
    appliedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerJournalObservation = table(
  {},
  {
    id: t.string().primaryKey(),
    instanceId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    formSequence: t.u16(),
    revision: t.u32(),
    observationKey: t.string(),
    text: t.string(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerResearchClue = table(
  {},
  {
    id: t.string().primaryKey(),
    instanceId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    formSequence: t.u16(),
    revision: t.u32(),
    clueKey: t.string(),
    text: t.string(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerGrowthState = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    formSequence: t.u16(),
    stateRevision: t.u32(),
    elapsedSecondsDelta: t.i32(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerGrowthEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    instanceId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    formSequence: t.u16(),
    requestedSecondsDelta: t.i32(),
    appliedSecondsDelta: t.i32(),
    elapsedSecondsDeltaBefore: t.i32(),
    elapsedSecondsDeltaAfter: t.i32(),
    stateRevisionBefore: t.u32(),
    stateRevisionAfter: t.u32(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerEvolutionEvidenceState = table(
  {},
  {
    id: t.string().primaryKey(),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    formSequence: t.u16(),
    evidenceKey: t.string(),
    value: t.i32(),
    stateRevision: t.u32(),
    updatedAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const partnerEvolutionEvidenceEvent = table(
  {},
  {
    id: t.string().primaryKey(),
    instanceId: t.string().index('hash'),
    playerId: t.uuid().index('hash'),
    petId: t.uuid().index('hash'),
    formSequence: t.u16(),
    evidenceKey: t.string(),
    requestedDelta: t.i32(),
    appliedDelta: t.i32(),
    valueBefore: t.i32(),
    valueAfter: t.i32(),
    stateRevisionBefore: t.u32(),
    stateRevisionAfter: t.u32(),
    occurredAt: t.timestamp(),
    contentRelease: t.string(),
    rulesetVersion: t.string(),
  },
);

const myPartnerFormHistoryRow = t.row('MyPartnerFormHistoryRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  sequence: t.u16(),
  speciesKey: t.string(),
  stage: t.string(),
  enteredAt: t.timestamp(),
  exitedAt: t.option(t.timestamp()),
  enteredViaRouteKey: t.option(t.string()),
  requirementSetKey: t.option(t.string()),
  contentRelease: t.string(),
  rulesetVersion: t.string(),
});

const myPartnerEvolutionClockRow = t.row('MyPartnerEvolutionClockRow', {
  petId: t.uuid().primaryKey(),
  formSequence: t.u16(),
  sourceSpeciesKey: t.string(),
  sourceStage: t.string(),
  state: t.string(),
  evolutionWindowAt: t.option(t.timestamp()),
  remainingSeconds: t.u32(),
  paused: t.bool(),
  naturalEvolutionAvailable: t.bool(),
  automatic: t.bool(),
  publicHint: t.option(t.string()),
});

const myEvolutionDecisionRow = t.row('MyEvolutionDecisionRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  formSequence: t.u16(),
  routeKey: t.string(),
  requirementSetKey: t.string(),
  sourceSpeciesKey: t.string(),
  sourceStage: t.string(),
  targetSpeciesKey: t.string(),
  targetDisplayName: t.string(),
  targetStage: t.string(),
  matchedSignalCount: t.u16(),
  occurredAt: t.timestamp(),
});

const myChampionReadinessRow = t.row('MyChampionReadinessRow', {
  petId: t.uuid().primaryKey(),
  routeKey: t.string(),
  requirementSetKey: t.string(),
  targetSpeciesKey: t.string(),
  targetDisplayName: t.string(),
  targetStage: t.string(),
  ready: t.bool(),
  resonanceReady: t.bool(),
  maturityReadyAt: t.timestamp(),
  recognizedHint: t.string(),
  observedHint: t.string(),
  currentLevel: t.u16(),
  requiredLevel: t.u16(),
  practiceBattleCount: t.u16(),
  requiredPracticeBattleCount: t.u16(),
  guardianInterceptCount: t.u16(),
  requiredGuardianInterceptCount: t.u16(),
  healthReady: t.bool(),
  fallbackRoute: t.bool(),
  instabilitySignalCount: t.u16(),
  requiredInstabilitySignalCount: t.u16(),
  higherPriorityRouteReady: t.bool(),
  recoverySignalReady: t.bool(),
  specializedTrainingCount: t.u16(),
  requiredSpecializedTrainingCount: t.u16(),
  environmentAffinityMilli: t.u16(),
  requiredEnvironmentAffinityMilli: t.u16(),
  identitySignalMilli: t.u16(),
  requiredIdentitySignalMilli: t.u16(),
  careActionCount: t.u16(),
  requiredCareActionCount: t.u16(),
  careStateMilli: t.u16(),
  requiredCareStateMilli: t.u16(),
});

const myUltimateReadinessRow = t.row('MyUltimateReadinessRow', {
  petId: t.uuid().primaryKey(),
  routeKey: t.string(),
  requirementSetKey: t.string(),
  targetSpeciesKey: t.string(),
  targetDisplayName: t.string(),
  targetStage: t.string(),
  ready: t.bool(),
  resonanceReady: t.bool(),
  maturityReadyAt: t.timestamp(),
  recognizedHint: t.string(),
  observedHint: t.string(),
  currentLevel: t.u16(),
  requiredLevel: t.u16(),
  practiceBattleCount: t.u16(),
  requiredPracticeBattleCount: t.u16(),
  perimeterCoordinationCount: t.u16(),
  requiredPerimeterCoordinationCount: t.u16(),
  routeMasteryTechniqueUseCount: t.u16(),
  requiredRouteMasteryTechniqueUseCount: t.u16(),
  settlementCorridorExposureCount: t.u16(),
  requiredSettlementCorridorExposureCount: t.u16(),
  bondMilli: t.u16(),
  requiredBondMilli: t.u16(),
  healthReady: t.bool(),
  inheritedTechniqueKey: t.string(),
  inheritedTechniqueDisplayName: t.string(),
});

const myKernoxReadinessRow = t.row('MyKernoxReadinessRow', {
  petId: t.uuid().primaryKey(),
  routeKey: t.string(),
  requirementSetKey: t.string(),
  targetSpeciesKey: t.string(),
  targetDisplayName: t.string(),
  targetStage: t.string(),
  ready: t.bool(),
  resonanceReady: t.bool(),
  maturityReadyAt: t.timestamp(),
  recognizedHint: t.string(),
  observedHint: t.string(),
  currentLevel: t.u16(),
  requiredLevel: t.u16(),
  practiceBattleCount: t.u16(),
  requiredPracticeBattleCount: t.u16(),
  precisionReleaseCount: t.u16(),
  requiredPrecisionReleaseCount: t.u16(),
  dualTechniqueBattleCount: t.u16(),
  requiredDualTechniqueBattleCount: t.u16(),
  routeMasteryTechniqueUseCount: t.u16(),
  requiredRouteMasteryTechniqueUseCount: t.u16(),
  triCoreCalibrationCount: t.u16(),
  requiredTriCoreCalibrationCount: t.u16(),
  bondMilli: t.u16(),
  requiredBondMilli: t.u16(),
  healthReady: t.bool(),
  inheritedTechniqueKey: t.string(),
  inheritedTechniqueDisplayName: t.string(),
});

const myHearthloomReadinessRow = t.row('MyHearthloomReadinessRow', {
  petId: t.uuid().primaryKey(),
  routeKey: t.string(),
  requirementSetKey: t.string(),
  targetSpeciesKey: t.string(),
  targetDisplayName: t.string(),
  targetStage: t.string(),
  ready: t.bool(),
  resonanceReady: t.bool(),
  maturityReadyAt: t.timestamp(),
  recognizedHint: t.string(),
  observedHint: t.string(),
  currentLevel: t.u16(),
  requiredLevel: t.u16(),
  practiceBattleCount: t.u16(),
  requiredPracticeBattleCount: t.u16(),
  restorativeWeavingCount: t.u16(),
  requiredRestorativeWeavingCount: t.u16(),
  recoveryTechniqueUseCount: t.u16(),
  requiredRecoveryTechniqueUseCount: t.u16(),
  communityRepairProjectCount: t.u16(),
  requiredCommunityRepairProjectCount: t.u16(),
  recoveredMemoryCount: t.u16(),
  requiredRecoveredMemoryCount: t.u16(),
  bondMilli: t.u16(),
  requiredBondMilli: t.u16(),
  careStabilityMilli: t.u16(),
  requiredCareStabilityMilli: t.u16(),
  healthReady: t.bool(),
});

const myCareEvidenceSummaryRow = t.row('MyCareEvidenceSummaryRow', {
  petId: t.uuid().primaryKey(),
  currentFormSequence: t.u16(),
  lifetimeActionCount: t.u32(),
  currentFormActionCount: t.u32(),
  currentFormFeedCount: t.u32(),
  currentFormTrainingCount: t.u32(),
  currentFormCleaningCount: t.u32(),
  currentFormSleepCount: t.u32(),
  currentFormWakeCount: t.u32(),
  currentFormDistinctActionCount: t.u16(),
  lastActionKind: t.option(t.string()),
  lastActionKey: t.option(t.string()),
  lastActionAt: t.option(t.timestamp()),
});

const myTrainingSessionRow = t.row('MyTrainingSessionRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  programKey: t.string(),
  intensity: t.string(),
  status: t.string(),
  cycleDurationMilliseconds: t.u32(),
  motionPattern: t.string(),
  motionPlanJson: t.string(),
  startedAt: t.timestamp(),
  expiresAt: t.timestamp(),
  completedAt: t.option(t.timestamp()),
  stopElapsedMilliseconds: t.option(t.u32()),
  stopPositionMilli: t.option(t.u16()),
  scoreMilli: t.option(t.u16()),
  grade: t.option(t.string()),
  progressUnits: t.u8(),
  riskChancePermille: t.u16(),
  conditionApplied: t.bool(),
});

const myCareCallRow = t.row('MyCareCallRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  callKey: t.string(),
  definitionKey: t.string(),
  status: t.string(),
  displayName: t.string(),
  summary: t.string(),
  severity: t.string(),
  mistakeKind: t.option(t.string()),
  repeatPolicy: t.string(),
  episodeNumber: t.u16(),
  activeWindowStartedAt: t.option(t.timestamp()),
  availableAt: t.timestamp(),
  graceDeadline: t.timestamp(),
  resolvedAt: t.option(t.timestamp()),
  resolutionKind: t.option(t.string()),
});

const myPartnerVPetStatusRow = t.row('MyPartnerVPetStatusRow', {
  petId: t.uuid().primaryKey(),
  formSequence: t.u16(),
  conditionHearts: t.u8(),
  maximumConditionHearts: t.u8(),
  careMistakes: t.u32(),
  hungerMistakes: t.u32(),
  exhaustionMistakes: t.u32(),
  sleepPreparationMistakes: t.u32(),
  consecutiveMistakes: t.u32(),
  longestMistakeStreak: t.u32(),
  successfulResponsesSinceLastMistake: t.u32(),
  recoveryAfterMistakeCount: t.u32(),
  stableCareStartedAt: t.timestamp(),
  completedTrainings: t.u32(),
  effortHearts: t.u8(),
  maximumEffortHearts: t.u8(),
  trainingsPerEffortHeart: t.u8(),
  trainingsUntilNextEffortHeart: t.u8(),
  updatedAt: t.timestamp(),
});

const myCareMistakeEventRow = t.row('MyCareMistakeEventRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  callId: t.string(),
  callKey: t.string(),
  mistakeKind: t.string(),
  severity: t.string(),
  needValueAtExpiry: t.u32(),
  conditionHeartsBefore: t.u8(),
  conditionHeartsAfter: t.u8(),
  totalMistakesAfter: t.u32(),
  consecutiveMistakesAfter: t.u32(),
  occurredAt: t.timestamp(),
});

const myPartnerBattleRecordRow = t.row('MyPartnerBattleRecordRow', {
  petId: t.uuid().primaryKey(),
  formSequence: t.u16(),
  currentFormBattles: t.u32(),
  currentFormWins: t.u32(),
  currentFormLosses: t.u32(),
  currentFormDraws: t.u32(),
  lifetimeBattles: t.u32(),
  lifetimeWins: t.u32(),
  lifetimeLosses: t.u32(),
  lifetimeDraws: t.u32(),
  lifetimeWinRatioPermille: t.u16(),
  minimumCurrentFormBattles: t.u16(),
  currentFormBattlesReady: t.bool(),
  higherEvolutionBand: t.string(),
  higherEvolutionChancePermille: t.u16(),
  updatedAt: t.timestamp(),
});

const myPollenCinderlynReadinessRow = t.row('MyPollenCinderlynReadinessRow', {
  petId: t.uuid().primaryKey(),
  routeKey: t.string(),
  requirementSetKey: t.string(),
  targetSpeciesKey: t.string(),
  targetDisplayName: t.string(),
  targetStage: t.string(),
  resonanceState: t.string(),
  resonanceReady: t.bool(),
  maturityReadyAt: t.timestamp(),
  recognizedHint: t.string(),
  resolvedCareCalls: t.u16(),
  totalCareCalls: t.u16(),
});

const myPollenRookieRouteRow = t.row('MyPollenRookieRouteRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  routeKey: t.string(),
  requirementSetKey: t.string(),
  targetSpeciesKey: t.string(),
  targetDisplayName: t.string(),
  targetStage: t.string(),
  resonanceState: t.string(),
  resonanceReady: t.bool(),
  selected: t.bool(),
  maturityReadyAt: t.timestamp(),
  recognizedHint: t.string(),
});

const myPartnerBondRow = t.row('MyPartnerBondRow', {
  petId: t.uuid().primaryKey(),
  experience: t.u32(),
  levelKey: t.string(),
  levelDisplayName: t.string(),
  normalizedLevel: t.u16(),
  nextLevelKey: t.option(t.string()),
  nextLevelDisplayName: t.option(t.string()),
  nextLevelMinimumExperience: t.option(t.u32()),
  experienceIntoLevel: t.u32(),
  experienceForNextLevel: t.option(t.u32()),
  lastEventKey: t.option(t.string()),
  lastEventAt: t.option(t.timestamp()),
  updatedAt: t.timestamp(),
  contentRelease: t.string(),
  rulesetVersion: t.string(),
});

const myPartnerPersonalityRow = t.row('MyPartnerPersonalityRow', {
  petId: t.uuid().primaryKey(),
  developmentState: t.string(),
  eventCount: t.u32(),
  primaryLabelKey: t.option(t.string()),
  primaryDisplayName: t.option(t.string()),
  secondaryLabelKey: t.option(t.string()),
  secondaryDisplayName: t.option(t.string()),
  lastImpulseKey: t.option(t.string()),
  lastImpulseDisplayName: t.option(t.string()),
  lastActionKey: t.option(t.string()),
  lastImpulseAt: t.option(t.timestamp()),
  updatedAt: t.timestamp(),
  contentRelease: t.string(),
  rulesetVersion: t.string(),
});

const myPartnerEnvironmentRow = t.row('MyPartnerEnvironmentRow', {
  petId: t.uuid().primaryKey(),
  stateRevision: t.u32(),
  developmentState: t.string(),
  eventCount: t.u32(),
  primaryAffinityKey: t.option(t.string()),
  primaryDisplayName: t.option(t.string()),
  secondaryAffinityKey: t.option(t.string()),
  secondaryDisplayName: t.option(t.string()),
  lastExposureKey: t.option(t.string()),
  lastExposureDisplayName: t.option(t.string()),
  lastExposureAt: t.option(t.timestamp()),
  updatedAt: t.timestamp(),
  contentRelease: t.string(),
  rulesetVersion: t.string(),
});

const myPartnerTerrariumRow = t.row('MyPartnerTerrariumRow', {
  petId: t.uuid().primaryKey(),
  partnerStatus: t.string(),
  selected: t.bool(),
  stateRevision: t.u32(),
  backgroundKey: t.string(),
  preferenceKey: t.option(t.string()),
  preferenceDisplayName: t.string(),
  temperatureControlKey: t.option(t.string()),
  temperatureControlDisplayName: t.option(t.string()),
  humidityControlKey: t.option(t.string()),
  humidityControlDisplayName: t.option(t.string()),
  lightingControlKey: t.option(t.string()),
  lightingControlDisplayName: t.option(t.string()),
  waterControlKey: t.option(t.string()),
  waterControlDisplayName: t.option(t.string()),
  installedDecorationCount: t.u8(),
  temperature: t.u16(),
  humidity: t.u16(),
  light: t.u16(),
  water: t.u16(),
  comfortState: t.string(),
  comfortMilli: t.u16(),
  biologicalAgeRateMilli: t.u16(),
  effectsPaused: t.bool(),
  sanitationState: t.string(),
  activeWasteCount: t.u8(),
  freshWasteCount: t.u8(),
  staleWasteCount: t.u8(),
  decomposingWasteCount: t.u8(),
  overflowPressure: t.u16(),
  hygieneDecayMultiplierMilli: t.u16(),
  sanitationMoodDecayPerHour: t.i32(),
  needsCleaning: t.bool(),
  nextWasteAt: t.option(t.timestamp()),
  updatedAt: t.timestamp(),
  contentRelease: t.string(),
  rulesetVersion: t.string(),
});

const myPartnerWasteItemRow = t.row('MyPartnerWasteItemRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  sequence: t.u32(),
  wasteKey: t.string(),
  displayName: t.string(),
  freshness: t.string(),
  spawnedAt: t.timestamp(),
  staleAt: t.timestamp(),
  decomposingAt: t.timestamp(),
  positionXMilli: t.u16(),
  positionYMilli: t.u16(),
  visualVariant: t.u8(),
});

const mySanitationCallRow = t.row('MySanitationCallRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  status: t.string(),
  displayName: t.string(),
  summary: t.string(),
  createdAt: t.timestamp(),
  graceDeadline: t.timestamp(),
  canGenerateCareMistake: t.bool(),
  resolvedAt: t.option(t.timestamp()),
});

const myRandomEventRow = t.row('MyRandomEventRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  eventKey: t.string(),
  definitionVersion: t.string(),
  shape: t.string(),
  status: t.string(),
  displayName: t.string(),
  summary: t.string(),
  offeredAt: t.timestamp(),
  responseDeadline: t.option(t.timestamp()),
  resolvedChoiceKey: t.option(t.string()),
  resolvedChoiceDisplayName: t.option(t.string()),
  resolutionSource: t.option(t.string()),
  resolvedAt: t.option(t.timestamp()),
  canResolve: t.bool(),
  canDismiss: t.bool(),
  contentRelease: t.string(),
  rulesetVersion: t.string(),
});

const myRandomEventChoiceRow = t.row('MyRandomEventChoiceRow', {
  id: t.string().primaryKey(),
  instanceId: t.string(),
  choiceKey: t.string(),
  displayName: t.string(),
  summary: t.string(),
  ordinal: t.u8(),
  isDefault: t.bool(),
});

const myRandomEventOutcomeRow = t.row('MyRandomEventOutcomeRow', {
  id: t.string().primaryKey(),
  instanceId: t.string(),
  operator: t.string(),
  stateDomain: t.string(),
  publicSummary: t.string(),
  stateRevisionAfter: t.u32(),
  appliedAt: t.timestamp(),
});

const myPracticeBattleRow = t.row('MyPracticeBattleRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  encounterKey: t.string(),
  encounterDisplayName: t.string(),
  encounterSummary: t.string(),
  playerSpeciesKey: t.string(),
  playerDisplayName: t.string(),
  opponentDisplayName: t.string(),
  status: t.string(),
  winnerSide: t.option(t.string()),
  reason: t.string(),
  roundsCompleted: t.u16(),
  eventCount: t.u32(),
  playerMaximumHealth: t.u32(),
  playerFinalHealth: t.u32(),
  playerFinalEnergy: t.u32(),
  playerFinalBarrier: t.u32(),
  opponentMaximumHealth: t.u32(),
  opponentFinalHealth: t.u32(),
  opponentFinalEnergy: t.u32(),
  opponentFinalBarrier: t.u32(),
  contentRelease: t.string(),
  rulesetVersion: t.string(),
  createdAt: t.timestamp(),
});

const myPracticeEncounterRow = t.row('MyPracticeEncounterRow', {
  encounterKey: t.string().primaryKey(),
  displayName: t.string(),
  summary: t.string(),
  opponentDisplayName: t.string(),
  rewardPolicy: t.string(),
});

const myPracticeBattleEventRow = t.row('MyPracticeBattleEventRow', {
  id: t.string().primaryKey(),
  battleId: t.string(),
  sequence: t.u32(),
  kind: t.string(),
  round: t.option(t.u16()),
  eventJson: t.string(),
  occurredAt: t.timestamp(),
});

const myRichPracticeBattleRow = t.row('MyRichPracticeBattleRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  techniqueKey: t.string(),
  techniqueDisplayName: t.string(),
  playerSpeciesKey: t.string(),
  playerDisplayName: t.string(),
  opponentDisplayName: t.string(),
  status: t.string(),
  winnerSide: t.option(t.string()),
  reason: t.string(),
  roundsCompleted: t.u16(),
  eventCount: t.u32(),
  randomRollsConsumed: t.u32(),
  playerMaximumHealth: t.u32(),
  playerFinalHealth: t.u32(),
  playerFinalEnergy: t.u32(),
  playerFinalBarrier: t.u32(),
  opponentMaximumHealth: t.u32(),
  opponentFinalHealth: t.u32(),
  opponentFinalEnergy: t.u32(),
  opponentFinalBarrier: t.u32(),
  contentRelease: t.string(),
  rulesetVersion: t.string(),
  createdAt: t.timestamp(),
});

const myRichPracticeBattleEventRow = t.row('MyRichPracticeBattleEventRow', {
  id: t.string().primaryKey(),
  battleId: t.string(),
  sequence: t.u32(),
  kind: t.string(),
  round: t.option(t.u16()),
  eventJson: t.string(),
  occurredAt: t.timestamp(),
});

const myTeamBattleRow = t.row('MyTeamBattleRow', {
  id: t.string().primaryKey(),
  mode: t.string(),
  encounterKey: t.string(),
  encounterDisplayName: t.string(),
  status: t.string(),
  winnerSide: t.option(t.string()),
  reason: t.string(),
  roundsCompleted: t.u16(),
  eventCount: t.u32(),
  randomRollsConsumed: t.u32(),
  alphaController: t.string(),
  alphaOwnerId: t.string(),
  betaController: t.string(),
  betaOwnerId: t.string(),
  alphaCombatantCount: t.u8(),
  betaCombatantCount: t.u8(),
  contentRelease: t.string(),
  rulesetVersion: t.string(),
  createdAt: t.timestamp(),
});

const myTeamBattleCombatantRow = t.row('MyTeamBattleCombatantRow', {
  id: t.string().primaryKey(),
  battleId: t.string(),
  side: t.string(),
  controller: t.string(),
  ownerId: t.string(),
  combatantId: t.string(),
  petId: t.option(t.uuid()),
  speciesKey: t.string(),
  displayName: t.string(),
  ordinal: t.u8(),
  maximumHealth: t.u32(),
  finalHealth: t.u32(),
  finalEnergy: t.u32(),
  finalBarrier: t.u32(),
  defeated: t.bool(),
});

const myTeamBattleEventRow = t.row('MyTeamBattleEventRow', {
  id: t.string().primaryKey(),
  battleId: t.string(),
  sequence: t.u32(),
  kind: t.string(),
  round: t.option(t.u16()),
  eventJson: t.string(),
  occurredAt: t.timestamp(),
});

const myDungeonOptionRow = t.row('MyDungeonOptionRow', {
  dungeonKey: t.string().primaryKey(),
  regionKey: t.string(),
  displayName: t.string(),
  subtitle: t.string(),
  summary: t.string(),
  difficulty: t.string(),
  totalFloors: t.u16(),
  nextFloorOrdinal: t.u16(),
  highestFloorCompleted: t.u16(),
  attemptNumber: t.u32(),
  clearCount: t.u32(),
  firstClearCompleted: t.bool(),
  status: t.string(),
  unlocked: t.bool(),
  canEnter: t.bool(),
  lockedReason: t.option(t.string()),
  rebuildReadyAt: t.option(t.timestamp()),
  rebuildSeconds: t.u32(),
  lastBattleId: t.option(t.string()),
  rewardCurrency: t.u32(),
  rewardPartnerExperience: t.u32(),
  rewardOrganicMatter: t.u32(),
  rewardMineralFragments: t.u32(),
  rewardSalvagedComponents: t.u32(),
  rewardMedicinalSamples: t.u32(),
  rewardLivingCultures: t.u32(),
  rewardAnomalousResidue: t.u32(),
});

const myDungeonFloorRow = t.row('MyDungeonFloorRow', {
  id: t.string().primaryKey(),
  dungeonKey: t.string(),
  floorOrdinal: t.u16(),
  displayName: t.string(),
  summary: t.string(),
  formatLabel: t.string(),
  playerCombatantCount: t.u8(),
  enemyCombatantCount: t.u8(),
  current: t.bool(),
  completedInAttempt: t.bool(),
  enemyRosterJson: t.string(),
});

const myDungeonFloorResultRow = t.row('MyDungeonFloorResultRow', {
  id: t.string().primaryKey(),
  dungeonKey: t.string(),
  dungeonDisplayName: t.string(),
  attemptNumber: t.u32(),
  floorOrdinal: t.u16(),
  floorDisplayName: t.string(),
  battleId: t.string(),
  won: t.bool(),
  dungeonCompleted: t.bool(),
  progressReset: t.bool(),
  occurredAt: t.timestamp(),
});

const myTeamBattleChallengeRow = t.row('MyTeamBattleChallengeRow', {
  id: t.string().primaryKey(),
  direction: t.string(),
  challengerUsername: t.string(),
  challengerDisplayName: t.string(),
  opponentUsername: t.string(),
  opponentDisplayName: t.string(),
  status: t.string(),
  challengerCombatantCount: t.u8(),
  opponentCombatantCount: t.u8(),
  battleId: t.option(t.string()),
  createdAt: t.timestamp(),
  expiresAt: t.timestamp(),
  respondedAt: t.option(t.timestamp()),
  canAccept: t.bool(),
  canDecline: t.bool(),
  canCancel: t.bool(),
});

const myRichTechniqueCatalogRow = t.row('MyRichTechniqueCatalogRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  techniqueKey: t.string(),
  displayName: t.string(),
  summary: t.string(),
  school: t.string(),
  category: t.string(),
  targetPattern: t.string(),
  energyCost: t.u32(),
  accuracyBasisPoints: t.u16(),
  cooldownRounds: t.u16(),
  power: t.option(t.u32()),
  barrierAmount: t.option(t.u32()),
  statusKey: t.option(t.string()),
  statusDisplayName: t.option(t.string()),
  statusChanceBasisPoints: t.option(t.u16()),
  contactReactionStatusKey: t.option(t.string()),
  contactReactionStatusDisplayName: t.option(t.string()),
  contactReactionChanceBasisPoints: t.option(t.u16()),
  compatible: t.bool(),
  known: t.bool(),
});

const myKnownTechniqueRow = t.row('MyKnownTechniqueRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  techniqueKey: t.string(),
  displayName: t.string(),
  summary: t.string(),
  category: t.string(),
  source: t.string(),
  sourceRef: t.option(t.string()),
  unlockLevel: t.option(t.u16()),
  learnedAt: t.timestamp(),
});

const myTechniqueLibraryRow = t.row('MyTechniqueLibraryRow', {
  id: t.string().primaryKey(),
  techniqueKey: t.string(),
  displayName: t.string(),
  summary: t.string(),
  school: t.string(),
  category: t.string(),
  targetPattern: t.string(),
  minimumStage: t.string(),
  accuracyBasisPoints: t.u16(),
  energyCost: t.u32(),
  cooldownRounds: t.u16(),
  priority: t.i32(),
  source: t.string(),
  sourceRef: t.string(),
  unlockedAt: t.timestamp(),
  compatibleSpeciesCount: t.u16(),
});

const myPartnerTechniqueAvailabilityRow = t.row('MyPartnerTechniqueAvailabilityRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  techniqueKey: t.string(),
  displayName: t.string(),
  summary: t.string(),
  techniqueKind: t.string(),
  school: t.option(t.string()),
  category: t.string(),
  targetPattern: t.string(),
  minimumStage: t.string(),
  accuracyBasisPoints: t.u16(),
  energyCost: t.u32(),
  cooldownRounds: t.u16(),
  availabilityState: t.string(),
  compatible: t.bool(),
  known: t.bool(),
  equipped: t.bool(),
  source: t.option(t.string()),
  sourceRef: t.option(t.string()),
});

const myCombatLoadoutRow = t.row('MyCombatLoadoutRow', {
  petId: t.uuid().primaryKey(),
  revision: t.u32(),
  slotOne: t.option(t.string()),
  slotTwo: t.option(t.string()),
  slotThree: t.option(t.string()),
  slotFour: t.option(t.string()),
  strategyOne: t.option(t.string()),
  strategyTwo: t.option(t.string()),
  strategyThree: t.option(t.string()),
  strategyFour: t.option(t.string()),
  updatedAt: t.timestamp(),
});

const myCombatLoadoutStatusRow = t.row('MyCombatLoadoutStatusRow', {
  petId: t.uuid().primaryKey(),
  state: t.string(),
  incompatibleTechniqueKeysJson: t.string(),
});

const myPartnerHealthRow = t.row('MyPartnerHealthRow', {
  petId: t.uuid().primaryKey(),
  revision: t.u32(),
  status: t.string(),
  conditionKey: t.option(t.string()),
  conditionDisplayName: t.option(t.string()),
  conditionSummary: t.option(t.string()),
  symptomSummary: t.option(t.string()),
  severity: t.u16(),
  severityKey: t.option(t.string()),
  treatmentKey: t.option(t.string()),
  treatmentDisplayName: t.option(t.string()),
  treatmentSummary: t.option(t.string()),
  recoveryReadyAt: t.option(t.timestamp()),
  updatedAt: t.timestamp(),
});

const myPartnerInjuryRow = t.row('MyPartnerInjuryRow', {
  petId: t.uuid().primaryKey(),
  revision: t.u32(),
  status: t.string(),
  injuryKey: t.option(t.string()),
  injuryDisplayName: t.option(t.string()),
  injurySummary: t.option(t.string()),
  symptomSummary: t.option(t.string()),
  severity: t.option(t.string()),
  bodyRegion: t.option(t.string()),
  sourceKind: t.option(t.string()),
  sourceRef: t.option(t.string()),
  treatmentKey: t.option(t.string()),
  treatmentDisplayName: t.option(t.string()),
  treatmentSummary: t.option(t.string()),
  recoveryReadyAt: t.option(t.timestamp()),
  permanentCandidate: t.bool(),
  canStartTreatment: t.bool(),
  updatedAt: t.timestamp(),
});

const myInjuryEventRow = t.row('MyInjuryEventRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  eventType: t.string(),
  injuryKey: t.option(t.string()),
  injuryDisplayName: t.option(t.string()),
  treatmentKey: t.option(t.string()),
  treatmentDisplayName: t.option(t.string()),
  permanentWoundKey: t.option(t.string()),
  permanentWoundDisplayName: t.option(t.string()),
  bodyRegion: t.option(t.string()),
  statusBefore: t.string(),
  statusAfter: t.string(),
  revisionBefore: t.u32(),
  revisionAfter: t.u32(),
  sourceKind: t.string(),
  sourceRef: t.option(t.string()),
  occurredAt: t.timestamp(),
});

const myInjuryCallRow = t.row('MyInjuryCallRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  injuryKey: t.string(),
  status: t.string(),
  displayName: t.string(),
  summary: t.string(),
  createdAt: t.timestamp(),
  graceDeadline: t.timestamp(),
  canGenerateCareMistake: t.bool(),
  resolvedAt: t.option(t.timestamp()),
  treatmentKey: t.option(t.string()),
});

const myPermanentWoundRow = t.row('MyPermanentWoundRow', {
  petId: t.uuid().primaryKey(),
  woundKey: t.string(),
  displayName: t.string(),
  summary: t.string(),
  sourceInjuryKey: t.string(),
  sourceInjuryDisplayName: t.string(),
  bodyRegion: t.string(),
  sourceBattleId: t.string(),
  stat: t.string(),
  multiplierMilli: t.u16(),
  recordedAt: t.timestamp(),
});

const myPvpInjuryRollRow = t.row('MyPvpInjuryRollRow', {
  id: t.string().primaryKey(),
  battleId: t.string(),
  petId: t.uuid(),
  opponentPlayerId: t.uuid(),
  eligibilityReason: t.string(),
  eligible: t.bool(),
  injuryChancePermille: t.u16(),
  injuryRollPermille: t.u16(),
  permanentChancePermille: t.u16(),
  permanentRollPermille: t.u16(),
  injuryApplied: t.bool(),
  permanentApplied: t.bool(),
  injuryKey: t.option(t.string()),
  injuryDisplayName: t.option(t.string()),
  bodyRegion: t.option(t.string()),
  occurredAt: t.timestamp(),
});

const myPartnerLifecycleRow = t.row('MyPartnerLifecycleRow', {
  petId: t.uuid().primaryKey(),
  biologicalAgeSeconds: t.u32(),
  biologicalAgeRateMilli: t.u16(),
  lifeStage: t.string(),
  mortalityStatus: t.string(),
  mortalityCause: t.option(t.string()),
  criticalTriggeredAt: t.option(t.timestamp()),
  rescueDeadlineAt: t.option(t.timestamp()),
  absoluteDeadlineAt: t.option(t.timestamp()),
  rescuePoints: t.u16(),
  rescueRequiredPoints: t.u16(),
  rescueCount: t.u16(),
  canAcknowledgeNotice: t.bool(),
  canRescue: t.bool(),
  updatedAt: t.timestamp(),
});

const myDailyRoutineRow = t.row('MyDailyRoutineRow', {
  playerId: t.uuid().primaryKey(),
  timezone: t.string(),
  wakeLocalMinute: t.u16(),
  wakeLocalTime: t.string(),
  activeDurationMinutes: t.u16(),
  restDurationMinutes: t.u16(),
  pendingWakeLocalMinute: t.option(t.u16()),
  pendingWakeLocalTime: t.option(t.string()),
  pendingEffectiveAt: t.option(t.timestamp()),
  effectiveFrom: t.timestamp(),
  canChangeAt: t.timestamp(),
  revision: t.u32(),
  updatedAt: t.timestamp(),
});

const myPartnerRestStateRow = t.row('MyPartnerRestStateRow', {
  petId: t.uuid().primaryKey(),
  state: t.string(),
  asleep: t.bool(),
  stateEnteredAt: t.timestamp(),
  sleepStartedAt: t.option(t.timestamp()),
  nextTransitionAt: t.timestamp(),
  nextWakeAt: t.timestamp(),
  nextRestAt: t.timestamp(),
  scheduleRevision: t.u32(),
  updatedAt: t.timestamp(),
});

const myLifecycleEventRow = t.row('MyLifecycleEventRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  eventType: t.string(),
  mortalityCause: t.option(t.string()),
  mortalityStatusBefore: t.string(),
  mortalityStatusAfter: t.string(),
  lifeStageBefore: t.string(),
  lifeStageAfter: t.string(),
  biologicalAgeSeconds: t.u32(),
  rescuePoints: t.u16(),
  occurredAt: t.timestamp(),
});

const myLegacyRecordRow = t.row('MyLegacyRecordRow', {
  sourcePetId: t.uuid().primaryKey(),
  eggId: t.option(t.uuid()),
  eligible: t.bool(),
  traitKey: t.string(),
  displayName: t.string(),
  summary: t.string(),
  generation: t.u16(),
  finalFormEnteredAt: t.timestamp(),
  diedAt: t.timestamp(),
});

const myHealthEventRow = t.row('MyHealthEventRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  eventType: t.string(),
  conditionKey: t.option(t.string()),
  conditionDisplayName: t.option(t.string()),
  treatmentKey: t.option(t.string()),
  treatmentDisplayName: t.option(t.string()),
  statusBefore: t.string(),
  statusAfter: t.string(),
  revisionBefore: t.u32(),
  revisionAfter: t.u32(),
  occurredAt: t.timestamp(),
});

const myHealthCallRow = t.row('MyHealthCallRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  conditionKey: t.string(),
  status: t.string(),
  displayName: t.string(),
  summary: t.string(),
  createdAt: t.timestamp(),
  graceDeadline: t.timestamp(),
  canGenerateCareMistake: t.bool(),
  resolvedAt: t.option(t.timestamp()),
  treatmentKey: t.option(t.string()),
});

const myPartnerProgressionRow = t.row('MyPartnerProgressionRow', {
  petId: t.uuid().primaryKey(),
  revision: t.u32(),
  experience: t.u32(),
  level: t.u16(),
  levelDisplayName: t.string(),
  currentLevelMinimumExperience: t.u32(),
  nextLevel: t.option(t.u16()),
  nextLevelDisplayName: t.option(t.string()),
  nextLevelMinimumExperience: t.option(t.u32()),
  experienceIntoLevel: t.u32(),
  experienceForNextLevel: t.option(t.u32()),
  nextTechniqueUnlockLevel: t.option(t.u16()),
  nextTechniqueUnlockDisplayName: t.option(t.string()),
  updatedAt: t.timestamp(),
});

const myProgressionEventRow = t.row('MyProgressionEventRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  sourceKind: t.string(),
  sourceRef: t.string(),
  rewardKey: t.string(),
  rewardDisplayName: t.string(),
  experienceDelta: t.u32(),
  experienceBefore: t.u32(),
  experienceAfter: t.u32(),
  levelBefore: t.u16(),
  levelAfter: t.u16(),
  revisionBefore: t.u32(),
  revisionAfter: t.u32(),
  occurredAt: t.timestamp(),
});

const myAccountProgressionRow = t.row('MyAccountProgressionRow', {
  playerId: t.uuid().primaryKey(),
  revision: t.u32(),
  experience: t.u32(),
  level: t.u16(),
  title: t.string(),
  currentLevelMinimumExperience: t.u32(),
  nextLevel: t.option(t.u16()),
  nextLevelMinimumExperience: t.option(t.u32()),
  experienceIntoLevel: t.u32(),
  experienceForNextLevel: t.option(t.u32()),
  updatedAt: t.timestamp(),
});

const myAccountProgressionEventRow = t.row('MyAccountProgressionEventRow', {
  id: t.string().primaryKey(),
  sourceKind: t.string(),
  sourceRef: t.string(),
  experienceDelta: t.u32(),
  experienceBefore: t.u32(),
  experienceAfter: t.u32(),
  levelBefore: t.u16(),
  levelAfter: t.u16(),
  occurredAt: t.timestamp(),
});

const mySpeciesResearchRow = t.row('MySpeciesResearchRow', {
  speciesKey: t.string().primaryKey(),
  displayName: t.string(),
  state: t.string(),
  points: t.u32(),
  nextState: t.option(t.string()),
  nextStateThreshold: t.option(t.u32()),
  pointsToNextState: t.option(t.u32()),
  formCount: t.u32(),
  observationCount: t.u32(),
  clueCount: t.u32(),
  battleCount: t.u32(),
  missionCount: t.u32(),
  firstRecognizedAt: t.timestamp(),
  lastAdvancedAt: t.timestamp(),
  updatedAt: t.timestamp(),
});

const myResearchClueRow = t.row('MyResearchClueRow', {
  id: t.string().primaryKey(),
  petId: t.uuid(),
  speciesKey: t.string(),
  speciesDisplayName: t.string(),
  clueKey: t.string(),
  text: t.string(),
  formSequence: t.u16(),
  occurredAt: t.timestamp(),
});

const myMissionUnlockRow = t.row('MyMissionUnlockRow', {
  unlockKey: t.string().primaryKey(),
  missionKey: t.string(),
  unlockType: t.string(),
  displayName: t.string(),
  summary: t.string(),
  sourceRef: t.string(),
  unlockedAt: t.timestamp(),
});

const myAchievementRow = t.row('MyAchievementRow', {
  achievementKey: t.string().primaryKey(),
  displayName: t.string(),
  summary: t.string(),
  category: t.string(),
  progress: t.u32(),
  target: t.u32(),
  unlocked: t.bool(),
  unlockedAt: t.option(t.timestamp()),
  updatedAt: t.timestamp(),
});

const myExpeditionRegionOptionRow = t.row('MyExpeditionRegionOptionRow', {
  optionId: t.string().primaryKey(),
  regionKey: t.string(),
  displayName: t.string(),
  summary: t.string(),
  difficulty: t.string(),
  durationMinutes: t.u16(),
  durationDisplayName: t.string(),
  eventCount: t.u16(),
  baseCurrencyReward: t.u32(),
  basePartnerExperienceReward: t.u32(),
});

const myExpeditionPreparationOptionRow = t.row('MyExpeditionPreparationOptionRow', {
  itemKey: t.string().primaryKey(),
  itemKind: t.string(),
  displayName: t.string(),
  summary: t.string(),
  quantity: t.u16(),
  durability: t.option(t.u16()),
  maxDurability: t.option(t.u16()),
  organicMatterCost: t.u16(),
  mineralFragmentsCost: t.u16(),
  salvagedComponentsCost: t.u16(),
  medicinalSamplesCost: t.u16(),
  livingCulturesCost: t.u16(),
  anomalousResidueCost: t.u16(),
  effectSummary: t.string(),
});

const myExpeditionWeatherForecastRow = t.row('MyExpeditionWeatherForecastRow', {
  forecastId: t.string().primaryKey(),
  regionKey: t.string(),
  regionDisplayName: t.string(),
  periodIndex: t.u16(),
  current: t.bool(),
  weatherKey: t.string(),
  weatherDisplayName: t.string(),
  weatherSummary: t.string(),
  severity: t.string(),
  riskSummary: t.string(),
  resourceSummary: t.string(),
  startsAt: t.timestamp(),
  endsAt: t.timestamp(),
});

const worldCalendarViewRow = t.row('WorldCalendarViewRow', {
  id: t.u8().primaryKey(),
  dateKey: t.string(),
  displayName: t.string(),
  year: t.i32(),
  gregorianDate: t.string(),
  dayOfYear: t.u16(),
  leapYear: t.bool(),
  monthKey: t.option(t.string()),
  monthDisplayName: t.option(t.string()),
  monthOrdinal: t.option(t.u8()),
  dayOfMonth: t.option(t.u8()),
  weekOfMonth: t.option(t.u8()),
  weekdayKey: t.option(t.string()),
  weekdayDisplayName: t.option(t.string()),
  phaseKey: t.option(t.string()),
  phaseDisplayName: t.option(t.string()),
  seasonKey: t.string(),
  seasonDisplayName: t.string(),
  seasonSummary: t.string(),
  specialDayKey: t.option(t.string()),
  specialDayDisplayName: t.option(t.string()),
  dayStartedAt: t.timestamp(),
  dayEndsAt: t.timestamp(),
});

const worldRegionSeasonRow = t.row('WorldRegionSeasonRow', {
  expressionKey: t.string().primaryKey(),
  locationKey: t.string(),
  locationKind: t.string(),
  locationDisplayName: t.string(),
  seasonKey: t.string(),
  seasonDisplayName: t.string(),
  displayName: t.string(),
  summary: t.string(),
  positionXMilli: t.i32(),
  positionYMilli: t.i32(),
  elevationMilli: t.i32(),
  lockedContinuation: t.string(),
  temperatureModifierMilli: t.i32(),
  moistureModifierMilli: t.i32(),
  windModifierMilli: t.i32(),
  instabilityModifierMilli: t.i32(),
  biologicalActivityModifierMilli: t.i32(),
});

const myExpeditionRunRow = t.row('MyExpeditionRunRow', {
  runId: t.string().primaryKey(),
  petId: t.uuid(),
  petDisplayName: t.string(),
  speciesKey: t.string(),
  speciesDisplayName: t.string(),
  regionKey: t.string(),
  regionDisplayName: t.string(),
  durationMinutes: t.u16(),
  status: t.string(),
  fieldRationsPacked: t.bool(),
  medicalKitPacked: t.bool(),
  equipmentKey: t.option(t.string()),
  departureWeatherKey: t.option(t.string()),
  departureWeatherDisplayName: t.option(t.string()),
  departureWeatherSummary: t.option(t.string()),
  departureWeatherSeverity: t.option(t.string()),
  eventCount: t.u16(),
  revealedEventCount: t.u16(),
  conditionOutcomeCount: t.u16(),
  injuryOutcomeCount: t.u16(),
  mitigatedRiskCount: t.u16(),
  currencyReward: t.option(t.u32()),
  partnerExperienceReward: t.option(t.u32()),
  organicMatterReward: t.option(t.u32()),
  mineralFragmentsReward: t.option(t.u32()),
  salvagedComponentsReward: t.option(t.u32()),
  medicinalSamplesReward: t.option(t.u32()),
  livingCulturesReward: t.option(t.u32()),
  anomalousResidueReward: t.option(t.u32()),
  startedAt: t.timestamp(),
  endsAt: t.timestamp(),
  completedAt: t.option(t.timestamp()),
  rewardsAwardedAt: t.option(t.timestamp()),
});

const myExpeditionTimelineEventRow = t.row('MyExpeditionTimelineEventRow', {
  eventId: t.string().primaryKey(),
  runId: t.string(),
  ordinal: t.u16(),
  revealAt: t.timestamp(),
  revealed: t.bool(),
  revealedAt: t.option(t.timestamp()),
  tone: t.string(),
  title: t.string(),
  summary: t.string(),
  currencyReward: t.option(t.u32()),
  materialKind: t.option(t.string()),
  materialAmount: t.option(t.u16()),
  partnerExperienceReward: t.option(t.u16()),
  hazardKind: t.option(t.string()),
  adverseOutcome: t.option(t.string()),
  mitigationKey: t.option(t.string()),
  weatherKey: t.option(t.string()),
  weatherDisplayName: t.option(t.string()),
  weatherSummary: t.option(t.string()),
  weatherSeverity: t.option(t.string()),
  consequenceKey: t.option(t.string()),
  consequenceDisplayName: t.option(t.string()),
  consequenceSummary: t.option(t.string()),
});

const myExpeditionWalletRow = t.row('MyExpeditionWalletRow', {
  playerId: t.uuid().primaryKey(),
  revision: t.u32(),
  currency: t.u32(),
  organicMatter: t.u32(),
  mineralFragments: t.u32(),
  salvagedComponents: t.u32(),
  medicinalSamples: t.u32(),
  livingCultures: t.u32(),
  anomalousResidue: t.u32(),
  updatedAt: t.timestamp(),
});

const myEvolutionTreeNodeRow = t.row('MyEvolutionTreeNodeRow', {
  lineKey: t.string(),
  nodeId: t.string().primaryKey(),
  speciesKey: t.option(t.string()),
  displayName: t.string(),
  stage: t.string(),
  visibility: t.string(),
  researchState: t.option(t.string()),
});

const myEvolutionTreeEdgeRow = t.row('MyEvolutionTreeEdgeRow', {
  lineKey: t.string(),
  edgeId: t.string().primaryKey(),
  sourceNodeId: t.string(),
  targetNodeId: t.string(),
  routeKey: t.option(t.string()),
  status: t.string(),
  publicHint: t.option(t.string()),
});

const mySpeciesJournalRow = t.row('MySpeciesJournalRow', {
  speciesKey: t.string().primaryKey(),
  displayName: t.string(),
  stage: t.string(),
  discoveryState: t.string(),
  firstDiscoveredAt: t.timestamp(),
  lastDiscoveredAt: t.timestamp(),
  formVisitCount: t.u32(),
  raisedPartnerCount: t.u32(),
  currentPartnerCount: t.u32(),
  discoveredRouteCount: t.u16(),
  latestRouteKey: t.option(t.string()),
  researchState: t.string(),
  researchPoints: t.u32(),
  nextResearchState: t.option(t.string()),
  pointsToNextResearchState: t.option(t.u32()),
});

const myTechniqueJournalRow = t.row('MyTechniqueJournalRow', {
  techniqueKey: t.string().primaryKey(),
  displayName: t.string(),
  summary: t.string(),
  category: t.string(),
  firstLearnedAt: t.timestamp(),
  lastLearnedAt: t.timestamp(),
  knownPartnerCount: t.u32(),
  activePartnerKnows: t.bool(),
  currentlyEquipped: t.bool(),
  learnedViaEvolution: t.bool(),
  learnedViaLevel: t.bool(),
  learnedViaBackfill: t.bool(),
  earliestUnlockLevel: t.option(t.u16()),
});

const myPartnerArchiveRow = t.row('MyPartnerArchiveRow', {
  petId: t.uuid().primaryKey(),
  nickname: t.option(t.string()),
  speciesKey: t.string(),
  displayName: t.string(),
  stage: t.string(),
  status: t.string(),
  bornAt: t.timestamp(),
  active: t.bool(),
  firstFormAt: t.timestamp(),
  lastFormAt: t.timestamp(),
  formCount: t.u16(),
  discoveredRouteCount: t.u16(),
  knownTechniqueCount: t.u16(),
  practiceBattleCount: t.u32(),
  experience: t.u32(),
  level: t.u16(),
});

const myPartnerLibraryCapacityRow = t.row('MyPartnerLibraryCapacityRow', {
  playerId: t.uuid().primaryKey(),
  raisingSlots: t.u16(),
  librarySlots: t.u16(),
  raisingCount: t.u16(),
  restingCount: t.u16(),
  partnerCount: t.u16(),
  availableRaisingSlots: t.u16(),
  availableLibrarySlots: t.u16(),
  tutorialCompanionEggClaimed: t.bool(),
  tutorialCompanionEggAvailable: t.bool(),
});

const myPartnerLibraryEntryRow = t.row('MyPartnerLibraryEntryRow', {
  petId: t.uuid().primaryKey(),
  nickname: t.option(t.string()),
  speciesKey: t.string(),
  displayName: t.string(),
  stage: t.string(),
  status: t.string(),
  selected: t.bool(),
  frozenAt: t.option(t.timestamp()),
  accumulatedFrozenSeconds: t.u32(),
  experience: t.u32(),
  level: t.u16(),
  healthStatus: t.string(),
  injuryStatus: t.string(),
  mortalityStatus: t.string(),
  canMoveToLibrary: t.bool(),
  libraryBlockedReason: t.option(t.string()),
  knownTechniqueCount: t.u16(),
  bornAt: t.timestamp(),
});

const myActivePartnerRow = t.row('MyActivePartnerRow', {
  petId: t.uuid().primaryKey(),
  originEggId: t.uuid(),
  speciesKey: t.string(),
  stage: t.string(),
  status: t.string(),
  nickname: t.option(t.string()),
  bornAt: t.timestamp(),
  contentRelease: t.string(),
  rulesetVersion: t.string(),
  lastStateAt: t.timestamp(),
  stateRevision: t.u32(),
  satiety: t.u16(),
  energy: t.u16(),
  hygiene: t.u16(),
  mood: t.u16(),
  asleep: t.bool(),
  evolutionRouteKey: t.option(t.string()),
  evolutionRequirementSetKey: t.option(t.string()),
  evolutionTargetSpeciesKey: t.option(t.string()),
  evolutionTargetDisplayName: t.option(t.string()),
  evolutionTargetStage: t.option(t.string()),
  evolutionReadyAt: t.option(t.timestamp()),
  evolutionReady: t.bool(),
  evolutionHint: t.option(t.string()),
});

const spacetimedb = schema({
  moduleInfo: table(
    { public: true },
    {
      id: t.u8().primaryKey(),
      moduleName: t.string(),
      moduleVersion: t.string(),
      schemaVersion: t.u32(),
      pingCount: t.u32(),
      lastPingRequestId: t.string(),
    },
  ),
  player,
  playerAccountProgression,
  playerAccountProgressionEvent,
  playerSpeciesResearch,
  playerSpeciesResearchEvent,
  playerMissionUnlock,
  playerAchievement,
  playerExpeditionWallet,
  playerExpeditionSupply,
  playerExpeditionEquipment,
  worldCalendarState,
  worldCalendarSchedule,
  expeditionRegionWeatherState,
  expeditionWeatherSchedule,
  expeditionRun,
  expeditionRunWeather,
  expeditionTimelineEvent,
  expeditionEventWeather,
  expeditionSchedule,
  starterSelection,
  ownedEgg,
  pet,
  activePartner,
  playerLibraryMilestoneGrant,
  playerLibraryRewardClaim,
  playerDailyRoutine,
  partnerRestState,
  partnerRestEvent,
  partnerRestSchedule,
  partnerTimeFreeze,
  partnerEvolutionClock,
  partnerEvolutionSchedule,
  partnerEvolutionWindowResult,
  petFormHistory,
  partnerEvolutionDecision,
  careEvidenceEvent,
  trainingSession,
  partnerCareCall,
  partnerCareCallSchedule,
  partnerVPetState,
  partnerVPetEvent,
  partnerCareMistakeEvent,
  partnerBondState,
  partnerBondEvent,
  partnerPersonalityState,
  partnerPersonalityEvent,
  partnerEnvironmentState,
  partnerEnvironmentEvent,
  partnerTerrariumState,
  partnerTerrariumEvent,
  partnerTerrariumAppearanceEvent,
  partnerDigestiveState,
  partnerWasteItem,
  partnerWasteEvent,
  partnerWasteSchedule,
  partnerWasteAgeSchedule,
  partnerSanitationCall,
  partnerProvenance,
  randomEventSelection,
  randomEventSelectionCandidate,
  randomEventInstance,
  randomEventInstanceChoice,
  randomEventInstanceOutcome,
  randomEventOutcomeEvidence,
  partnerJournalObservation,
  partnerResearchClue,
  partnerGrowthState,
  partnerGrowthEvent,
  partnerEvolutionEvidenceState,
  partnerEvolutionEvidenceEvent,
  practiceBattle,
  practiceBattleEvent,
  richPracticeBattle,
  richPracticeBattleEvent,
  teamBattle,
  teamBattleParticipant,
  teamBattleCombatant,
  teamBattleEvent,
  playerDungeonProgress,
  dungeonFloorResult,
  dungeonRewardClaim,
  partnerBattleRecord,
  partnerBattleRecordEvent,
  teamBattleChallenge,
  partnerTechniqueKnowledge,
  playerTechniqueUnlock,
  partnerCombatLoadout,
  partnerHealthState,
  partnerHealthEvent,
  partnerHealthCall,
  partnerInjuryState,
  partnerInjuryEvent,
  partnerInjuryCall,
  partnerPermanentWound,
  partnerPvpInjuryRoll,
  partnerLifecycleState,
  partnerLifecycleEvent,
  partnerMortalitySchedule,
  partnerRescueInput,
  partnerLegacyRecord,
  partnerProgressionState,
  partnerProgressionEvent,
  processedCommand,
});

export default spacetimedb;

export const init = spacetimedb.init((ctx) => {
  ctx.db.moduleInfo.insert({
    id: 1,
    moduleName: MODULE_NAME,
    moduleVersion: MODULE_VERSION,
    schemaVersion: SCHEMA_VERSION,
    pingCount: 0,
    lastPingRequestId: '',
  });
  ensureWorldCalendarState(ctx);
  ensureExpeditionWeatherStates(ctx);
});

export const developmentPing = spacetimedb.reducer(
  { requestId: t.string() },
  (ctx, { requestId }) => {
    ensureWorldCalendarState(ctx);
    ensureExpeditionWeatherStates(ctx);
    const current = ctx.db.moduleInfo.id.find(1);
    if (!current) {
      throw new Error('module_info foundation row is missing');
    }

    ctx.db.moduleInfo.id.update({
      ...current,
      moduleName: MODULE_NAME,
      moduleVersion: MODULE_VERSION,
      schemaVersion: SCHEMA_VERSION,
      pingCount: current.pingCount + 1,
      lastPingRequestId: requestId,
    });
  },
);

function reducerError(code: string, message: string): never {
  throw new SenderError(`${code}: ${message}`);
}

type GameReducerContext = Parameters<typeof developmentPing>[0];
type GameDatabase = GameReducerContext['db'];
type StoredPlayer = NonNullable<ReturnType<GameReducerContext['db']['player']['identity']['find']>>;
type StoredPlayerAccountProgression = NonNullable<
  ReturnType<GameReducerContext['db']['playerAccountProgression']['playerId']['find']>
>;
type StoredPlayerSpeciesResearch = NonNullable<
  ReturnType<GameReducerContext['db']['playerSpeciesResearch']['id']['find']>
>;
type StoredPlayerExpeditionSupply = NonNullable<
  ReturnType<GameReducerContext['db']['playerExpeditionSupply']['playerId']['find']>
>;
type StoredPlayerExpeditionEquipment = NonNullable<
  ReturnType<GameReducerContext['db']['playerExpeditionEquipment']['id']['find']>
>;
type StoredWorldCalendarState = NonNullable<
  ReturnType<GameReducerContext['db']['worldCalendarState']['id']['find']>
>;
type StoredWorldCalendarSchedule = NonNullable<
  ReturnType<GameReducerContext['db']['worldCalendarSchedule']['scheduledId']['find']>
>;
type StoredExpeditionRegionWeatherState = NonNullable<
  ReturnType<GameReducerContext['db']['expeditionRegionWeatherState']['regionKey']['find']>
>;
type StoredExpeditionWeatherSchedule = NonNullable<
  ReturnType<GameReducerContext['db']['expeditionWeatherSchedule']['scheduledId']['find']>
>;
type StoredExpeditionRun = NonNullable<
  ReturnType<GameReducerContext['db']['expeditionRun']['id']['find']>
>;
type StoredExpeditionTimelineEvent = NonNullable<
  ReturnType<GameReducerContext['db']['expeditionTimelineEvent']['id']['find']>
>;
type StoredExpeditionSchedule = NonNullable<
  ReturnType<GameReducerContext['db']['expeditionSchedule']['scheduledId']['find']>
>;
type StoredPlayerDungeonProgress = NonNullable<
  ReturnType<GameReducerContext['db']['playerDungeonProgress']['id']['find']>
>;
type StoredPet = NonNullable<ReturnType<GameReducerContext['db']['pet']['id']['find']>>;
type StoredTrainingSession = NonNullable<
  ReturnType<GameReducerContext['db']['trainingSession']['id']['find']>
>;
type StoredPetFormHistory = NonNullable<
  ReturnType<GameReducerContext['db']['petFormHistory']['id']['find']>
>;
type StoredPartnerCareCall = NonNullable<
  ReturnType<GameReducerContext['db']['partnerCareCall']['id']['find']>
>;
type StoredPartnerCareCallSchedule = NonNullable<
  ReturnType<GameReducerContext['db']['partnerCareCallSchedule']['scheduledId']['find']>
>;
type StoredPlayerDailyRoutine = NonNullable<
  ReturnType<GameReducerContext['db']['playerDailyRoutine']['playerId']['find']>
>;
type StoredPartnerRestState = NonNullable<
  ReturnType<GameReducerContext['db']['partnerRestState']['petId']['find']>
>;
type StoredPartnerRestSchedule = NonNullable<
  ReturnType<GameReducerContext['db']['partnerRestSchedule']['scheduledId']['find']>
>;
type StoredPartnerVPetState = NonNullable<
  ReturnType<GameReducerContext['db']['partnerVPetState']['petId']['find']>
>;
type StoredPartnerBattleRecord = NonNullable<
  ReturnType<GameReducerContext['db']['partnerBattleRecord']['petId']['find']>
>;
type StoredPartnerBondState = NonNullable<
  ReturnType<GameReducerContext['db']['partnerBondState']['petId']['find']>
>;
type StoredPartnerBondEvent = NonNullable<
  ReturnType<GameReducerContext['db']['partnerBondEvent']['id']['find']>
>;
type StoredPartnerPersonalityState = NonNullable<
  ReturnType<GameReducerContext['db']['partnerPersonalityState']['petId']['find']>
>;
type StoredPartnerPersonalityEvent = NonNullable<
  ReturnType<GameReducerContext['db']['partnerPersonalityEvent']['id']['find']>
>;
type StoredPartnerEnvironmentState = NonNullable<
  ReturnType<GameReducerContext['db']['partnerEnvironmentState']['petId']['find']>
>;
type StoredPartnerEnvironmentEvent = NonNullable<
  ReturnType<GameReducerContext['db']['partnerEnvironmentEvent']['id']['find']>
>;
type StoredPartnerTerrariumState = NonNullable<
  ReturnType<GameReducerContext['db']['partnerTerrariumState']['petId']['find']>
>;
type StoredPartnerDigestiveState = NonNullable<
  ReturnType<GameReducerContext['db']['partnerDigestiveState']['petId']['find']>
>;
type StoredPartnerWasteItem = NonNullable<
  ReturnType<GameReducerContext['db']['partnerWasteItem']['id']['find']>
>;
type StoredPartnerWasteSchedule = NonNullable<
  ReturnType<GameReducerContext['db']['partnerWasteSchedule']['scheduledId']['find']>
>;
type StoredPartnerWasteAgeSchedule = NonNullable<
  ReturnType<GameReducerContext['db']['partnerWasteAgeSchedule']['scheduledId']['find']>
>;
type StoredPartnerProvenance = NonNullable<
  ReturnType<GameReducerContext['db']['partnerProvenance']['petId']['find']>
>;
type StoredRandomEventSelection = NonNullable<
  ReturnType<GameReducerContext['db']['randomEventSelection']['id']['find']>
>;
type StoredRandomEventInstance = NonNullable<
  ReturnType<GameReducerContext['db']['randomEventInstance']['id']['find']>
>;
type StoredPartnerCombatLoadout = NonNullable<
  ReturnType<GameReducerContext['db']['partnerCombatLoadout']['petId']['find']>
>;
type StoredPartnerHealthState = NonNullable<
  ReturnType<GameReducerContext['db']['partnerHealthState']['petId']['find']>
>;
type StoredPartnerInjuryState = NonNullable<
  ReturnType<GameReducerContext['db']['partnerInjuryState']['petId']['find']>
>;
type StoredPartnerLifecycleState = NonNullable<
  ReturnType<GameReducerContext['db']['partnerLifecycleState']['petId']['find']>
>;
type StoredPartnerMortalitySchedule = NonNullable<
  ReturnType<GameReducerContext['db']['partnerMortalitySchedule']['scheduledId']['find']>
>;
type StoredPartnerLegacyRecord = NonNullable<
  ReturnType<GameReducerContext['db']['partnerLegacyRecord']['sourcePetId']['find']>
>;
type StoredPartnerProgressionState = NonNullable<
  ReturnType<GameReducerContext['db']['partnerProgressionState']['petId']['find']>
>;
type StoredPartnerTimeFreeze = NonNullable<
  ReturnType<GameReducerContext['db']['partnerTimeFreeze']['petId']['find']>
>;
type StoredPartnerEvolutionClock = NonNullable<
  ReturnType<GameReducerContext['db']['partnerEvolutionClock']['petId']['find']>
>;
type StoredPartnerEvolutionSchedule = NonNullable<
  ReturnType<GameReducerContext['db']['partnerEvolutionSchedule']['scheduledId']['find']>
>;
type StoredRandomEventInstanceChoice = NonNullable<
  ReturnType<GameReducerContext['db']['randomEventInstanceChoice']['id']['find']>
>;
type StoredRandomEventInstanceOutcome = NonNullable<
  ReturnType<GameReducerContext['db']['randomEventInstanceOutcome']['id']['find']>
>;
type StoredPartnerGrowthState = NonNullable<
  ReturnType<GameReducerContext['db']['partnerGrowthState']['id']['find']>
>;
type StoredPartnerEvolutionEvidenceState = NonNullable<
  ReturnType<GameReducerContext['db']['partnerEvolutionEvidenceState']['id']['find']>
>;

function timestampFromOptionalMilliseconds(value: number | null): Timestamp | undefined {
  return value === null ? undefined : Timestamp.fromDate(new Date(value));
}

function playerSpeciesResearchId(currentPlayer: StoredPlayer, speciesKey: string): string {
  return `${currentPlayer.id.toString()}:${speciesKey}`;
}

function ensurePlayerAccountProgression(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
): StoredPlayerAccountProgression {
  const existing = ctx.db.playerAccountProgression.playerId.find(currentPlayer.id);
  if (existing) return existing;
  const progress = resolveAccountProgression(0);
  return ctx.db.playerAccountProgression.insert({
    playerId: currentPlayer.id,
    revision: 0,
    experience: 0,
    level: progress.level,
    title: progress.title,
    updatedAt: ctx.timestamp,
  });
}

function awardAccountExperience(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  sourceKind: AccountExperienceSourceKind,
  sourceRef: string,
  occurredAt: Timestamp,
): void {
  const eventId = `${currentPlayer.id.toString()}:account-xp:${sourceKind}:${sourceRef}`;
  if (ctx.db.playerAccountProgressionEvent.id.find(eventId)) return;
  const current = ensurePlayerAccountProgression(ctx, currentPlayer);
  const application = applyAccountExperience(
    current.experience,
    ACCOUNT_EXPERIENCE_REWARDS[sourceKind],
  );
  ctx.db.playerAccountProgression.playerId.update({
    ...current,
    revision: current.revision + 1,
    experience: application.after.experience,
    level: application.after.level,
    title: application.after.title,
    updatedAt: ctx.timestamp,
  });
  ctx.db.playerAccountProgressionEvent.insert({
    id: eventId,
    playerId: currentPlayer.id,
    sourceKind,
    sourceRef,
    experienceDelta: application.experienceDelta,
    experienceBefore: application.before.experience,
    experienceAfter: application.after.experience,
    levelBefore: application.before.level,
    levelAfter: application.after.level,
    occurredAt,
  });
}

function incrementResearchEvidenceCounters(
  current: Pick<
    StoredPlayerSpeciesResearch,
    'formCount' | 'observationCount' | 'clueCount' | 'battleCount' | 'missionCount'
  >,
  evidenceKind: SpeciesResearchEvidenceKind,
) {
  return Object.freeze({
    formCount:
      current.formCount +
      (evidenceKind === 'hatch' || evidenceKind === 'evolution' || evidenceKind === 'form_revisit'
        ? 1
        : 0),
    observationCount: current.observationCount + (evidenceKind === 'journal_observation' ? 1 : 0),
    clueCount: current.clueCount + (evidenceKind === 'research_clue' ? 1 : 0),
    battleCount: current.battleCount + (evidenceKind === 'practice_battle' ? 1 : 0),
    missionCount: current.missionCount + (evidenceKind === 'mission_unlock' ? 1 : 0),
  });
}

function recordSpeciesResearchEvidence(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  speciesKey: string,
  evidenceKind: SpeciesResearchEvidenceKind,
  sourceRef: string,
  occurredAt: Timestamp,
): void {
  const eventId = `${currentPlayer.id.toString()}:species-research:${speciesKey}:${evidenceKind}:${sourceRef}`;
  if (ctx.db.playerSpeciesResearchEvent.id.find(eventId)) return;
  const id = playerSpeciesResearchId(currentPlayer, speciesKey);
  const existing = ctx.db.playerSpeciesResearch.id.find(id);
  const currentPoints = existing?.points ?? 0;
  const application = applySpeciesResearchEvidence(
    { points: currentPoints, state: resolveSpeciesResearchState(currentPoints) },
    evidenceKind,
  );
  const counters = incrementResearchEvidenceCounters(
    existing ?? {
      formCount: 0,
      observationCount: 0,
      clueCount: 0,
      battleCount: 0,
      missionCount: 0,
    },
    evidenceKind,
  );
  if (existing) {
    ctx.db.playerSpeciesResearch.id.update({
      ...existing,
      points: application.after.points,
      state: application.after.state,
      ...counters,
      lastAdvancedAt: application.stateAdvanced ? occurredAt : existing.lastAdvancedAt,
      updatedAt: ctx.timestamp,
    });
  } else {
    ctx.db.playerSpeciesResearch.insert({
      id,
      playerId: currentPlayer.id,
      speciesKey,
      points: application.after.points,
      state: application.after.state,
      ...counters,
      firstRecognizedAt: occurredAt,
      lastAdvancedAt: occurredAt,
      updatedAt: ctx.timestamp,
    });
  }
  ctx.db.playerSpeciesResearchEvent.insert({
    id: eventId,
    playerId: currentPlayer.id,
    speciesKey,
    sourceKind: evidenceKind,
    sourceRef,
    pointsDelta: application.pointsDelta,
    pointsBefore: application.before.points,
    pointsAfter: application.after.points,
    stateBefore: application.before.state,
    stateAfter: application.after.state,
    occurredAt,
  });
}

function speciesKeyForPetFormSequence(
  forms: Iterable<StoredPetFormHistory>,
  formSequence: number,
): string | null {
  return Array.from(forms).find((entry) => entry.sequence === formSequence)?.speciesKey ?? null;
}

interface JournalAccountMetrics {
  readonly hatchedForms: number;
  readonly evolvedForms: number;
  readonly journalObservations: number;
  readonly researchClues: number;
  readonly techniques: number;
  readonly practiceBattles: number;
  readonly discoveredRoutes: number;
  readonly researchedSpecies: number;
  readonly masteredSpecies: number;
  readonly accountLevel: number;
}

function journalAccountMetrics(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
): JournalAccountMetrics {
  const forms = Array.from(ctx.db.petFormHistory.playerId.filter(currentPlayer.id));
  const research = Array.from(ctx.db.playerSpeciesResearch.playerId.filter(currentPlayer.id));
  const teamBattleIds = new Set(
    Array.from(ctx.db.teamBattleParticipant.playerId.filter(currentPlayer.id)).map(
      (participant) => participant.battleId,
    ),
  );
  const account = ensurePlayerAccountProgression(ctx, currentPlayer);
  return Object.freeze({
    hatchedForms: forms.filter((form) => form.sequence === 0).length,
    evolvedForms: forms.filter((form) => form.sequence > 0).length,
    journalObservations: iterableCount(
      ctx.db.partnerJournalObservation.playerId.filter(currentPlayer.id),
    ),
    researchClues: iterableCount(ctx.db.partnerResearchClue.playerId.filter(currentPlayer.id)),
    techniques: iterableCount(ctx.db.playerTechniqueUnlock.playerId.filter(currentPlayer.id)),
    practiceBattles:
      iterableCount(ctx.db.practiceBattle.playerId.filter(currentPlayer.id)) +
      iterableCount(ctx.db.richPracticeBattle.playerId.filter(currentPlayer.id)) +
      teamBattleIds.size,
    discoveredRoutes: new Set(
      forms.flatMap((form) => (form.enteredViaRouteKey ? [form.enteredViaRouteKey] : [])),
    ).size,
    researchedSpecies: research.filter(
      (entry) => entry.state === 'researched' || entry.state === 'mastered',
    ).length,
    masteredSpecies: research.filter((entry) => entry.state === 'mastered').length,
    accountLevel: account.level,
  });
}

function achievementProgress(
  definition: JournalAchievementDefinition,
  metrics: JournalAccountMetrics,
): number {
  switch (definition.metric) {
    case 'hatched_forms':
      return metrics.hatchedForms;
    case 'evolved_forms':
      return metrics.evolvedForms;
    case 'journal_observations':
      return metrics.journalObservations;
    case 'research_clues':
      return metrics.researchClues;
    case 'techniques':
      return metrics.techniques;
    case 'practice_battles':
      return metrics.practiceBattles;
    case 'discovered_routes':
      return metrics.discoveredRoutes;
    case 'researched_species':
      return metrics.researchedSpecies;
    case 'mastered_species':
      return metrics.masteredSpecies;
    case 'account_level':
      return metrics.accountLevel;
  }
}

function reconcilePlayerAchievements(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  metrics: JournalAccountMetrics,
): void {
  for (const definition of JOURNAL_ACHIEVEMENTS) {
    const id = `${currentPlayer.id.toString()}:${definition.key}`;
    const existing = ctx.db.playerAchievement.id.find(id);
    const progress = Math.min(achievementProgress(definition, metrics), definition.target);
    const unlocked = progress >= definition.target;
    if (!existing) {
      ctx.db.playerAchievement.insert({
        id,
        playerId: currentPlayer.id,
        achievementKey: definition.key,
        displayName: definition.displayName,
        summary: definition.summary,
        category: definition.category,
        progress,
        target: definition.target,
        unlockedAt: unlocked ? ctx.timestamp : undefined,
        updatedAt: ctx.timestamp,
      });
      continue;
    }
    if (
      existing.progress === progress &&
      existing.target === definition.target &&
      (existing.unlockedAt !== undefined) === unlocked
    ) {
      continue;
    }
    ctx.db.playerAchievement.id.update({
      ...existing,
      displayName: definition.displayName,
      summary: definition.summary,
      category: definition.category,
      progress,
      target: definition.target,
      unlockedAt: existing.unlockedAt ?? (unlocked ? ctx.timestamp : undefined),
      updatedAt: ctx.timestamp,
    });
  }
}

function missionConditionMet(
  definition: JournalMissionUnlockDefinition,
  metrics: JournalAccountMetrics,
): boolean {
  switch (definition.condition) {
    case 'first_hatch':
      return metrics.hatchedForms > 0;
    case 'first_evolution':
      return metrics.evolvedForms > 0;
    case 'first_practice_battle':
      return metrics.practiceBattles > 0;
    case 'first_research_clue':
      return metrics.researchClues > 0;
    case 'first_researched_species':
      return metrics.researchedSpecies > 0;
  }
}

function missionSourceSpeciesKey(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  definition: JournalMissionUnlockDefinition,
): string | null {
  const forms = Array.from(ctx.db.petFormHistory.playerId.filter(currentPlayer.id)).sort(
    (left, right) => Number(left.enteredAt.toMillis() - right.enteredAt.toMillis()),
  );
  if (definition.condition === 'first_hatch')
    return forms.find((form) => form.sequence === 0)?.speciesKey ?? null;
  if (definition.condition === 'first_evolution')
    return forms.find((form) => form.sequence > 0)?.speciesKey ?? null;
  if (definition.condition === 'first_practice_battle') {
    return (
      Array.from(ctx.db.practiceBattle.playerId.filter(currentPlayer.id)).sort((left, right) =>
        Number(left.createdAt.toMillis() - right.createdAt.toMillis()),
      )[0]?.playerSpeciesKey ?? null
    );
  }
  if (definition.condition === 'first_research_clue') {
    const clue = Array.from(ctx.db.partnerResearchClue.playerId.filter(currentPlayer.id)).sort(
      (left, right) => Number(left.occurredAt.toMillis() - right.occurredAt.toMillis()),
    )[0];
    return clue
      ? speciesKeyForPetFormSequence(
          ctx.db.petFormHistory.petId.filter(clue.petId),
          clue.formSequence,
        )
      : null;
  }
  return (
    Array.from(ctx.db.playerSpeciesResearch.playerId.filter(currentPlayer.id)).find(
      (entry) => entry.state === 'researched' || entry.state === 'mastered',
    )?.speciesKey ?? null
  );
}

function reconcilePlayerMissionUnlocks(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  metrics: JournalAccountMetrics,
): void {
  for (const definition of JOURNAL_MISSION_UNLOCKS) {
    if (!missionConditionMet(definition, metrics)) continue;
    const id = `${currentPlayer.id.toString()}:${definition.unlockKey}`;
    if (ctx.db.playerMissionUnlock.id.find(id)) continue;
    ctx.db.playerMissionUnlock.insert({
      id,
      playerId: currentPlayer.id,
      missionKey: definition.missionKey,
      unlockKey: definition.unlockKey,
      unlockType: definition.unlockType,
      displayName: definition.displayName,
      summary: definition.summary,
      sourceRef: definition.condition,
      unlockedAt: ctx.timestamp,
    });
    const speciesKey = missionSourceSpeciesKey(ctx, currentPlayer, definition);
    if (speciesKey) {
      recordSpeciesResearchEvidence(
        ctx,
        currentPlayer,
        speciesKey,
        'mission_unlock',
        definition.unlockKey,
        ctx.timestamp,
      );
    }
  }
}

interface JournalReconciliationSource {
  readonly occurredAt: Timestamp;
  readonly sortKey: string;
  readonly apply: () => void;
}

function reconcilePlayerJournalState(ctx: GameReducerContext, currentPlayer: StoredPlayer): void {
  ensurePlayerAccountProgression(ctx, currentPlayer);
  const sources: JournalReconciliationSource[] = [];
  const forms = Array.from(ctx.db.petFormHistory.playerId.filter(currentPlayer.id)).sort(
    (left, right) =>
      Number(left.enteredAt.toMillis() - right.enteredAt.toMillis()) ||
      left.id.localeCompare(right.id),
  );
  const seenSpecies = new Set<string>();
  for (const form of forms) {
    const evidenceKind: SpeciesResearchEvidenceKind = seenSpecies.has(form.speciesKey)
      ? 'form_revisit'
      : form.sequence === 0
        ? 'hatch'
        : 'evolution';
    seenSpecies.add(form.speciesKey);
    sources.push({
      occurredAt: form.enteredAt,
      sortKey: `form:${form.id}`,
      apply: () => {
        recordSpeciesResearchEvidence(
          ctx,
          currentPlayer,
          form.speciesKey,
          evidenceKind,
          form.id,
          form.enteredAt,
        );
        awardAccountExperience(
          ctx,
          currentPlayer,
          form.sequence === 0 ? 'hatch' : 'evolution',
          form.id,
          form.enteredAt,
        );
      },
    });
  }
  for (const unlock of ctx.db.playerTechniqueUnlock.playerId.filter(currentPlayer.id)) {
    sources.push({
      occurredAt: unlock.unlockedAt,
      sortKey: `technique:${unlock.id}`,
      apply: () =>
        awardAccountExperience(
          ctx,
          currentPlayer,
          'technique_unlock',
          unlock.id,
          unlock.unlockedAt,
        ),
    });
  }
  for (const battle of ctx.db.practiceBattle.playerId.filter(currentPlayer.id)) {
    sources.push({
      occurredAt: battle.createdAt,
      sortKey: `practice:${battle.id}`,
      apply: () => {
        awardAccountExperience(ctx, currentPlayer, 'practice_battle', battle.id, battle.createdAt);
        recordSpeciesResearchEvidence(
          ctx,
          currentPlayer,
          battle.playerSpeciesKey,
          'practice_battle',
          battle.id,
          battle.createdAt,
        );
      },
    });
  }
  for (const battle of ctx.db.richPracticeBattle.playerId.filter(currentPlayer.id)) {
    sources.push({
      occurredAt: battle.createdAt,
      sortKey: `rich-practice:${battle.id}`,
      apply: () => {
        awardAccountExperience(
          ctx,
          currentPlayer,
          'rich_practice_battle',
          battle.id,
          battle.createdAt,
        );
        recordSpeciesResearchEvidence(
          ctx,
          currentPlayer,
          battle.playerSpeciesKey,
          'practice_battle',
          `rich:${battle.id}`,
          battle.createdAt,
        );
      },
    });
  }
  for (const participant of ctx.db.teamBattleParticipant.playerId.filter(currentPlayer.id)) {
    const battle = ctx.db.teamBattle.id.find(participant.battleId);
    if (!battle) continue;
    sources.push({
      occurredAt: battle.createdAt,
      sortKey: `team:${battle.id}`,
      apply: () => {
        awardAccountExperience(ctx, currentPlayer, 'team_battle', battle.id, battle.createdAt);
        const speciesKeys = new Set(
          Array.from(ctx.db.teamBattleCombatant.battleId.filter(battle.id)).flatMap((combatant) => {
            if (!combatant.petId) return [];
            const pet = ctx.db.pet.id.find(combatant.petId);
            return pet?.playerId.toString() === currentPlayer.id.toString()
              ? [combatant.speciesKey]
              : [];
          }),
        );
        for (const speciesKey of speciesKeys) {
          recordSpeciesResearchEvidence(
            ctx,
            currentPlayer,
            speciesKey,
            'practice_battle',
            `team:${battle.id}:${speciesKey}`,
            battle.createdAt,
          );
        }
      },
    });
  }
  for (const observation of ctx.db.partnerJournalObservation.playerId.filter(currentPlayer.id)) {
    const speciesKey = speciesKeyForPetFormSequence(
      ctx.db.petFormHistory.petId.filter(observation.petId),
      observation.formSequence,
    );
    if (!speciesKey) continue;
    sources.push({
      occurredAt: observation.occurredAt,
      sortKey: `observation:${observation.id}`,
      apply: () => {
        awardAccountExperience(
          ctx,
          currentPlayer,
          'journal_observation',
          observation.id,
          observation.occurredAt,
        );
        recordSpeciesResearchEvidence(
          ctx,
          currentPlayer,
          speciesKey,
          'journal_observation',
          observation.id,
          observation.occurredAt,
        );
      },
    });
  }
  for (const clue of ctx.db.partnerResearchClue.playerId.filter(currentPlayer.id)) {
    const speciesKey = speciesKeyForPetFormSequence(
      ctx.db.petFormHistory.petId.filter(clue.petId),
      clue.formSequence,
    );
    if (!speciesKey) continue;
    sources.push({
      occurredAt: clue.occurredAt,
      sortKey: `clue:${clue.id}`,
      apply: () => {
        awardAccountExperience(ctx, currentPlayer, 'research_clue', clue.id, clue.occurredAt);
        recordSpeciesResearchEvidence(
          ctx,
          currentPlayer,
          speciesKey,
          'research_clue',
          clue.id,
          clue.occurredAt,
        );
      },
    });
  }
  sources
    .sort(
      (left, right) =>
        Number(left.occurredAt.toMillis() - right.occurredAt.toMillis()) ||
        left.sortKey.localeCompare(right.sortKey),
    )
    .forEach((source) => source.apply());

  let metrics = journalAccountMetrics(ctx, currentPlayer);
  reconcilePlayerMissionUnlocks(ctx, currentPlayer, metrics);
  metrics = journalAccountMetrics(ctx, currentPlayer);
  reconcilePlayerAchievements(ctx, currentPlayer, metrics);
}

function nextResearchProgress(points: number): Readonly<{
  nextState: Exclude<SpeciesResearchState, 'recognized'> | null;
  threshold: number | null;
  pointsToNext: number | null;
}> {
  const state = resolveSpeciesResearchState(points);
  if (state === 'recognized') {
    return Object.freeze({
      nextState: 'observed',
      threshold: SPECIES_RESEARCH_THRESHOLDS.observed,
      pointsToNext: Math.max(0, SPECIES_RESEARCH_THRESHOLDS.observed - points),
    });
  }
  if (state === 'observed') {
    return Object.freeze({
      nextState: 'researched',
      threshold: SPECIES_RESEARCH_THRESHOLDS.researched,
      pointsToNext: Math.max(0, SPECIES_RESEARCH_THRESHOLDS.researched - points),
    });
  }
  if (state === 'researched') {
    return Object.freeze({
      nextState: 'mastered',
      threshold: SPECIES_RESEARCH_THRESHOLDS.mastered,
      pointsToNext: Math.max(0, SPECIES_RESEARCH_THRESHOLDS.mastered - points),
    });
  }
  return Object.freeze({ nextState: null, threshold: null, pointsToNext: null });
}

function safeEvolutionTreesForPlayer(input: {
  readonly forms: readonly StoredPetFormHistory[];
  readonly research: readonly Pick<StoredPlayerSpeciesResearch, 'speciesKey' | 'state'>[];
}) {
  const forms = input.forms;
  const discoveredSpeciesKeys = new Set(forms.map((form) => form.speciesKey));
  const discoveredRouteKeys = new Set(
    forms.flatMap((form) => (form.enteredViaRouteKey ? [form.enteredViaRouteKey] : [])),
  );
  const researchBySpecies = new Map(
    input.research.map((entry) => [entry.speciesKey, entry.state as SpeciesResearchState]),
  );
  return serverEvolutionLineCatalogs.map((line) => {
    const displayNameByKey = new Map<string, string>(
      line.nodes.map((node) => [node.key, node.displayName]),
    );
    const tree = buildSafeEvolutionTree({
      graphKey: line.lineKey,
      nodes: line.nodes.map((node) => ({ speciesKey: node.key, stage: node.stage })),
      edges: line.routes.map((route) => ({
        routeKey: route.key,
        sourceSpeciesKey: route.from,
        targetSpeciesKey: route.to,
      })),
      discoveredSpeciesKeys,
      discoveredRouteKeys,
      displayNameForDiscoveredSpecies: (speciesKey) =>
        displayNameByKey.get(speciesKey) ?? speciesPublicDisplayName(speciesKey),
      researchStateForDiscoveredSpecies: (speciesKey) =>
        researchBySpecies.get(speciesKey) ?? 'recognized',
    });
    return Object.freeze({ lineKey: line.lineKey, ...tree });
  });
}

const WORLD_CONTENT_RELEASE = 'first-reach-calendar-1';
const WORLD_RULESET_VERSION = WORLD_CALENDAR_RULESET_VERSION;

function worldCalendarScheduleKey(dateKey: string): string {
  return `world-calendar:${dateKey}`;
}

function persistWorldCalendarSchedule(
  ctx: GameReducerContext,
  state: StoredWorldCalendarState,
): void {
  const scheduleKey = worldCalendarScheduleKey(state.dateKey);
  if (ctx.db.worldCalendarSchedule.scheduleKey.find(scheduleKey)) return;
  ctx.db.worldCalendarSchedule.insert({
    scheduledId: 0n,
    scheduledAt: ScheduleAt.time(state.dayEndsAt.microsSinceUnixEpoch),
    scheduleKey,
    expectedDateKey: state.dateKey,
    scheduledFor: state.dayEndsAt,
  });
}

function ensureWorldCalendarState(ctx: GameReducerContext): StoredWorldCalendarState {
  const calendar = worldCalendarAt(Number(ctx.timestamp.toMillis()));
  const season = requireWorldSeason(calendar.seasonKey);
  const existing = ctx.db.worldCalendarState.id.find(1);
  const unchanged =
    existing?.dateKey === calendar.dateKey &&
    existing.contentRelease === WORLD_CONTENT_RELEASE &&
    existing.rulesetVersion === WORLD_RULESET_VERSION;
  const row = {
    id: 1,
    dateKey: calendar.dateKey,
    displayName: worldCalendarDisplayName(calendar),
    year: calendar.year,
    gregorianDate: calendar.gregorianDate,
    dayOfYear: calendar.dayOfYear,
    leapYear: calendar.leapYear,
    monthKey: calendar.monthKey ?? undefined,
    monthDisplayName: calendar.monthDisplayName ?? undefined,
    monthOrdinal: calendar.monthOrdinal ?? undefined,
    dayOfMonth: calendar.dayOfMonth ?? undefined,
    weekOfMonth: calendar.weekOfMonth ?? undefined,
    weekdayKey: calendar.weekdayKey ?? undefined,
    weekdayDisplayName: calendar.weekdayDisplayName ?? undefined,
    phaseKey: calendar.phaseKey ?? undefined,
    phaseDisplayName: calendar.phaseDisplayName ?? undefined,
    seasonKey: calendar.seasonKey,
    seasonDisplayName: calendar.seasonDisplayName,
    seasonSummary: season.summary,
    specialDayKey: calendar.specialDayKey ?? undefined,
    specialDayDisplayName: calendar.specialDayDisplayName ?? undefined,
    dayStartedAt: Timestamp.fromDate(new Date(calendar.startsAtMilliseconds)),
    dayEndsAt: Timestamp.fromDate(new Date(calendar.endsAtMilliseconds)),
    revision: unchanged ? existing.revision : (existing?.revision ?? 0) + 1,
    updatedAt: unchanged ? existing.updatedAt : ctx.timestamp,
    contentRelease: WORLD_CONTENT_RELEASE,
    rulesetVersion: WORLD_RULESET_VERSION,
  };
  const state = existing
    ? unchanged
      ? existing
      : ctx.db.worldCalendarState.id.update(row)
    : ctx.db.worldCalendarState.insert(row);
  persistWorldCalendarSchedule(ctx, state);
  return state;
}

function resolveAutomaticWorldCalendarSchedule(
  ctx: GameReducerContext,
  row: StoredWorldCalendarSchedule,
): void {
  const persisted = ctx.db.worldCalendarSchedule.scheduleKey.find(row.scheduleKey);
  if (
    !persisted ||
    persisted.scheduledId !== row.scheduledId ||
    persisted.expectedDateKey !== row.expectedDateKey ||
    persisted.scheduledFor.toMillis() !== row.scheduledFor.toMillis()
  ) {
    return;
  }
  if (Number(ctx.timestamp.toMillis()) < Number(row.scheduledFor.toMillis())) return;
  ensureWorldCalendarState(ctx);
}

const EXPEDITION_CONTENT_RELEASE = 'expeditions-weather-2';
const EXPEDITION_RULESET_VERSION = 'expeditions-weather-2';
const EXPEDITION_WEATHER_CONTENT_RELEASE = 'expeditions-weather-2';
const EXPEDITION_WEATHER_RULESET_VERSION = 'expeditions-weather-2';

function expeditionWeatherScheduleKey(regionKey: string, windowSequence: number): string {
  return `expedition-weather:${regionKey}:${windowSequence}`;
}

function persistExpeditionWeatherSchedule(
  ctx: GameReducerContext,
  state: StoredExpeditionRegionWeatherState,
): void {
  const scheduleKey = expeditionWeatherScheduleKey(state.regionKey, state.windowSequence);
  for (const scheduled of ctx.db.expeditionWeatherSchedule.regionKey.filter(state.regionKey)) {
    if (
      scheduled.scheduleKey !== scheduleKey ||
      scheduled.expectedWindowSequence !== state.windowSequence ||
      scheduled.scheduledFor.toMillis() !== state.windowEndsAt.toMillis()
    ) {
      ctx.db.expeditionWeatherSchedule.delete(scheduled);
    }
  }
  if (ctx.db.expeditionWeatherSchedule.scheduleKey.find(scheduleKey)) return;
  ctx.db.expeditionWeatherSchedule.insert({
    scheduledId: 0n,
    scheduledAt: ScheduleAt.time(state.windowEndsAt.microsSinceUnixEpoch),
    scheduleKey,
    regionKey: state.regionKey,
    expectedWindowSequence: state.windowSequence,
    scheduledFor: state.windowEndsAt,
  });
}

function ensureExpeditionRegionWeatherState(
  ctx: GameReducerContext,
  regionKey: string,
): StoredExpeditionRegionWeatherState {
  const window = expeditionWeatherAt(regionKey, Number(ctx.timestamp.toMillis()));
  const existing = ctx.db.expeditionRegionWeatherState.regionKey.find(regionKey);
  const row = {
    regionKey,
    weatherKey: window.weather.key,
    weatherDisplayName: window.weather.displayName,
    weatherSummary: window.weather.summary,
    severity: window.weather.severity,
    windowSequence: window.sequence,
    windowStartedAt: Timestamp.fromDate(new Date(window.startsAtMilliseconds)),
    windowEndsAt: Timestamp.fromDate(new Date(window.endsAtMilliseconds)),
    revision:
      existing && existing.windowSequence === window.sequence
        ? existing.revision
        : (existing?.revision ?? 0) + 1,
    updatedAt:
      existing && existing.windowSequence === window.sequence ? existing.updatedAt : ctx.timestamp,
    contentRelease: EXPEDITION_WEATHER_CONTENT_RELEASE,
    rulesetVersion: EXPEDITION_WEATHER_RULESET_VERSION,
  };
  const state = existing
    ? existing.windowSequence === window.sequence &&
      existing.weatherKey === window.weather.key &&
      existing.contentRelease === EXPEDITION_WEATHER_CONTENT_RELEASE &&
      existing.rulesetVersion === EXPEDITION_WEATHER_RULESET_VERSION
      ? existing
      : ctx.db.expeditionRegionWeatherState.regionKey.update(row)
    : ctx.db.expeditionRegionWeatherState.insert(row);
  persistExpeditionWeatherSchedule(ctx, state);
  return state;
}

function ensureExpeditionWeatherStates(ctx: GameReducerContext): void {
  for (const region of EXPEDITION_REGIONS) {
    ensureExpeditionRegionWeatherState(ctx, region.key);
  }
}

function resolveAutomaticExpeditionWeatherSchedule(
  ctx: GameReducerContext,
  row: StoredExpeditionWeatherSchedule,
): void {
  const persisted = ctx.db.expeditionWeatherSchedule.scheduleKey.find(row.scheduleKey);
  if (
    !persisted ||
    persisted.scheduledId !== row.scheduledId ||
    persisted.regionKey !== row.regionKey ||
    persisted.expectedWindowSequence !== row.expectedWindowSequence ||
    persisted.scheduledFor.toMillis() !== row.scheduledFor.toMillis()
  ) {
    return;
  }
  if (Number(ctx.timestamp.toMillis()) < Number(row.scheduledFor.toMillis())) return;
  ensureExpeditionRegionWeatherState(ctx, row.regionKey);
}

function activeExpeditionForPet(
  ctx: GameReducerContext,
  petId: StoredPet['id'],
): StoredExpeditionRun | null {
  return (
    Array.from(ctx.db.expeditionRun.petId.filter(petId)).find((run) => run.status === 'active') ??
    null
  );
}

function activeExpeditionForPlayer(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
): StoredExpeditionRun | null {
  return (
    Array.from(ctx.db.expeditionRun.playerId.filter(currentPlayer.id)).find(
      (run) => run.status === 'active',
    ) ?? null
  );
}

function assertPartnerNotOnExpedition(ctx: GameReducerContext, currentPet: StoredPet): void {
  if (activeExpeditionForPet(ctx, currentPet.id)) {
    reducerError(
      'expedition.partner_unavailable',
      'This partner is currently away on an expedition',
    );
  }
}

function freezePartnerForExpedition(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPet {
  let materializedPet = currentPet;
  const elapsed = Number(ctx.timestamp.toMillis() - currentPet.lastStateAt.toMillis());
  if (elapsed > 0) {
    materializedPet = persistCurrentCare(
      ctx,
      currentPet,
      calculateCurrentCare(ctx, currentPet, ctx.timestamp),
      1,
    );
  }
  setPartnerLifecycleRate(ctx, currentPlayer, materializedPet, 0, 'expedition_departure');
  preparePartnerCareCalls(ctx, currentPlayer, materializedPet, 'migration_backfill');
  reconcileRandomEventExpiry(ctx, currentPlayer, materializedPet);
  deletePartnerCareCallSchedules(ctx, materializedPet);
  deletePartnerWasteSchedule(ctx, materializedPet);
  deletePartnerWasteAgeSchedules(ctx, materializedPet);
  const rest = ensurePartnerRestState(ctx, currentPlayer, materializedPet);
  ctx.db.partnerRestState.petId.update({ ...rest, updatedAt: ctx.timestamp });
  deletePartnerRestSchedule(ctx, materializedPet);
  pausePartnerEvolutionWindow(ctx, currentPlayer, materializedPet);

  const freeze = ensurePartnerTimeFreeze(ctx, currentPlayer, materializedPet);
  const frozen = beginPartnerFreeze(
    {
      frozenAt: freeze.frozenAt ? Number(freeze.frozenAt.toMillis()) : null,
      accumulatedFrozenMilliseconds: Number(freeze.accumulatedFrozenMilliseconds),
    },
    Number(ctx.timestamp.toMillis()),
  );
  ctx.db.partnerTimeFreeze.petId.update({
    ...freeze,
    frozenAt: frozen.frozenAt === null ? undefined : Timestamp.fromDate(new Date(frozen.frozenAt)),
    accumulatedFrozenMilliseconds: BigInt(frozen.accumulatedFrozenMilliseconds),
    updatedAt: ctx.timestamp,
  });
  return ctx.db.pet.id.update({
    ...materializedPet,
    lastStateAt: ctx.timestamp,
    stateRevision: materializedPet.stateRevision + 1,
  });
}

function resumePartnerAfterExpedition(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  returnedAt: Timestamp,
): StoredPet {
  const freeze = ensurePartnerTimeFreeze(ctx, currentPlayer, currentPet);
  const resumed = endPartnerFreeze(
    {
      frozenAt: freeze.frozenAt ? Number(freeze.frozenAt.toMillis()) : null,
      accumulatedFrozenMilliseconds: Number(freeze.accumulatedFrozenMilliseconds),
    },
    Number(returnedAt.toMillis()),
  );
  shiftPartnerFrozenTimers(ctx, currentPet, resumed.frozenDurationMilliseconds, {
    shiftHealthAndInjury: false,
  });
  ctx.db.partnerTimeFreeze.petId.update({
    ...freeze,
    frozenAt: undefined,
    accumulatedFrozenMilliseconds: BigInt(resumed.snapshot.accumulatedFrozenMilliseconds),
    updatedAt: ctx.timestamp,
  });
  const resumedPet = ctx.db.pet.id.update({
    ...currentPet,
    lastStateAt: ctx.timestamp,
    stateRevision: currentPet.stateRevision + 1,
  });
  const digestive = ensurePartnerDigestiveState(ctx, currentPlayer, resumedPet);
  const previousRest = ensurePartnerRestState(ctx, currentPlayer, resumedPet);
  ctx.db.partnerRestState.petId.update({ ...previousRest, updatedAt: ctx.timestamp });
  setPartnerLifecycleRate(
    ctx,
    currentPlayer,
    resumedPet,
    derivePartnerTerrariumSnapshot(
      resumedPet,
      ctx.db.partnerTerrariumState.petId.find(resumedPet.id) ?? undefined,
    ).biologicalAgeRateMilli,
    'expedition_return',
  );
  resumePartnerEvolutionWindow(ctx, currentPlayer, resumedPet);
  reconcilePartnerRestState(ctx, currentPlayer, resumedPet, 'expedition_return');
  for (const call of careCallsForCurrentForm(ctx, resumedPet)) {
    persistPartnerCareCallSchedule(ctx, currentPlayer, resumedPet, call);
  }
  schedulePendingPartnerWaste(ctx, currentPlayer, resumedPet, digestive);
  for (const item of activeWasteItemsFromDb(ctx.db, resumedPet)) {
    scheduleNextWasteAgeTransition(ctx, item);
  }
  return resumedPet;
}

function ensurePlayerExpeditionWallet(ctx: GameReducerContext, currentPlayer: StoredPlayer) {
  const existing = ctx.db.playerExpeditionWallet.playerId.find(currentPlayer.id);
  if (existing) return existing;
  return ctx.db.playerExpeditionWallet.insert({
    playerId: currentPlayer.id,
    revision: 0,
    currency: 0,
    organicMatter: 0,
    mineralFragments: 0,
    salvagedComponents: 0,
    medicinalSamples: 0,
    livingCultures: 0,
    anomalousResidue: 0,
    updatedAt: ctx.timestamp,
  });
}

function ensurePlayerExpeditionSupply(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
): StoredPlayerExpeditionSupply {
  const existing = ctx.db.playerExpeditionSupply.playerId.find(currentPlayer.id);
  if (existing) return existing;
  return ctx.db.playerExpeditionSupply.insert({
    playerId: currentPlayer.id,
    revision: 0,
    fieldRations: 1,
    medicalKits: 1,
    starterGrantAt: ctx.timestamp,
    updatedAt: ctx.timestamp,
  });
}

function expeditionEquipmentId(
  currentPlayer: StoredPlayer,
  equipmentKey: ExpeditionEquipmentKey,
): string {
  return `${currentPlayer.id.toString()}:${equipmentKey}`;
}

function expeditionEquipmentForPlayer(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  equipmentKey: ExpeditionEquipmentKey,
): StoredPlayerExpeditionEquipment | null {
  return (
    ctx.db.playerExpeditionEquipment.id.find(expeditionEquipmentId(currentPlayer, equipmentKey)) ??
    null
  );
}

function expeditionWalletMaterialAmount(
  wallet: ReturnType<typeof ensurePlayerExpeditionWallet>,
  materialKind: ExpeditionMaterialKind,
): number {
  switch (materialKind) {
    case 'organic_matter':
      return wallet.organicMatter;
    case 'mineral_fragments':
      return wallet.mineralFragments;
    case 'salvaged_components':
      return wallet.salvagedComponents;
    case 'medicinal_samples':
      return wallet.medicinalSamples;
    case 'living_cultures':
      return wallet.livingCultures;
    case 'anomalous_residue':
      return wallet.anomalousResidue;
  }
}

function spendExpeditionMaterials(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  costs: readonly { readonly materialKind: ExpeditionMaterialKind; readonly amount: number }[],
  multiplier: number,
): void {
  if (!Number.isInteger(multiplier) || multiplier <= 0) {
    reducerError('expedition.crafting.quantity_invalid', 'Crafting quantity must be positive');
  }
  const wallet = ensurePlayerExpeditionWallet(ctx, currentPlayer);
  for (const cost of costs) {
    const required = cost.amount * multiplier;
    if (expeditionWalletMaterialAmount(wallet, cost.materialKind) < required) {
      reducerError(
        'expedition.crafting.materials_missing',
        'The expedition stores do not contain enough materials for this preparation item',
      );
    }
  }
  const costFor = (materialKind: ExpeditionMaterialKind) =>
    costs
      .filter((cost) => cost.materialKind === materialKind)
      .reduce((total, cost) => total + cost.amount * multiplier, 0);
  ctx.db.playerExpeditionWallet.playerId.update({
    ...wallet,
    revision: wallet.revision + 1,
    organicMatter: wallet.organicMatter - costFor('organic_matter'),
    mineralFragments: wallet.mineralFragments - costFor('mineral_fragments'),
    salvagedComponents: wallet.salvagedComponents - costFor('salvaged_components'),
    medicinalSamples: wallet.medicinalSamples - costFor('medicinal_samples'),
    livingCultures: wallet.livingCultures - costFor('living_cultures'),
    anomalousResidue: wallet.anomalousResidue - costFor('anomalous_residue'),
    updatedAt: ctx.timestamp,
  });
}

function materialCostForView(
  costs: readonly { readonly materialKind: ExpeditionMaterialKind; readonly amount: number }[],
  materialKind: ExpeditionMaterialKind,
): number {
  return costs
    .filter((cost) => cost.materialKind === materialKind)
    .reduce((total, cost) => total + cost.amount, 0);
}

function expeditionPreparationEffectSummary(itemKey: string): string {
  const provision = EXPEDITION_PROVISIONS.find((candidate) => candidate.key === itemKey);
  if (provision?.key === 'provision.field_rations') {
    return 'Fewer setbacks, lower general risk, and +10% partner XP.';
  }
  if (provision?.key === 'provision.medical_kit') {
    return 'Strongly reduces health-condition and injury risk.';
  }
  const equipment = EXPEDITION_EQUIPMENT.find((candidate) => candidate.key === itemKey);
  if (equipment?.key === 'equipment.weather_cloak') {
    return 'Major protection against weather hazards. Uses 1 durability.';
  }
  if (equipment?.key === 'equipment.climbing_harness') {
    return 'Major protection against unstable terrain. Uses 1 durability.';
  }
  if (equipment?.key === 'equipment.sample_case') {
    return '50% chance for +1 material from each recovered sample. Uses 1 durability.';
  }
  return 'Expedition preparation item.';
}

function expeditionMaterialRewardsForRun(
  run: StoredExpeditionRun,
): Readonly<Record<ExpeditionMaterialKind, number>> {
  return Object.freeze({
    organic_matter: run.organicMatterReward,
    mineral_fragments: run.mineralFragmentsReward,
    salvaged_components: run.salvagedComponentsReward,
    medicinal_samples: run.medicinalSamplesReward,
    living_cultures: run.livingCulturesReward,
    anomalous_residue: run.anomalousResidueReward,
  });
}

function awardExpeditionPartnerExperience(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  run: StoredExpeditionRun,
): void {
  const eventId = `${run.id}:partner-progression`;
  if (ctx.db.partnerProgressionEvent.id.find(eventId)) return;
  const current = ensurePartnerProgressionState(ctx, currentPlayer, currentPet);
  const before = resolvePartnerProgression(current.experience, pulseglassProgressionRuleset.levels);
  let after: ReturnType<typeof applyPartnerExperience>;
  try {
    after = applyPartnerExperience({
      currentExperience: current.experience,
      experienceDelta: run.partnerExperienceReward,
      levels: pulseglassProgressionRuleset.levels,
    });
  } catch (error) {
    if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
    throw error;
  }
  const nextRevision = current.revision + 1;
  ctx.db.partnerProgressionState.petId.update({
    ...current,
    revision: nextRevision,
    experience: after.experience,
    level: after.level,
    updatedAt: ctx.timestamp,
  });
  ctx.db.partnerProgressionEvent.insert({
    id: eventId,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    sourceKind: 'expedition',
    sourceRef: run.id,
    rewardKey: `expedition.duration.${run.durationMinutes}`,
    rewardDisplayName: `${run.regionDisplayName} expedition`,
    experienceDelta: run.partnerExperienceReward,
    experienceBefore: before.experience,
    experienceAfter: after.experience,
    levelBefore: before.level,
    levelAfter: after.level,
    revisionBefore: current.revision,
    revisionAfter: nextRevision,
    occurredAt: ctx.timestamp,
    contentRelease: EXPEDITION_CONTENT_RELEASE,
    rulesetVersion: EXPEDITION_RULESET_VERSION,
  });
  for (const unlock of resolveNewTechniqueUnlocks(
    currentPet.speciesKey,
    before.level,
    after.level,
    pulseglassProgressionRuleset.techniqueUnlocks,
  )) {
    learnProgressionTechnique(ctx, currentPlayer, currentPet, unlock, 'level_unlock', eventId);
  }
}

interface ExpeditionAppliedConsequence {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
}

function applyExpeditionHealthConsequence(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  event: StoredExpeditionTimelineEvent,
): ExpeditionAppliedConsequence | null {
  const definition = pulseglassHealthRuleset.conditions.find(
    (condition) =>
      condition.key === 'health_condition.signal_strain' &&
      condition.trigger.eligibleStages.some((stage) => stage === currentPet.stage),
  );
  if (!definition) return null;
  const current = reconcilePartnerHealthState(ctx, currentPlayer, currentPet);
  const before = healthSnapshotFromRow(current);
  if (before.status !== 'healthy') return null;
  const after = applyHealthCondition(before, definition, Number(ctx.timestamp.toMillis()));
  persistPartnerHealthSnapshot(ctx, current, after);
  recordPartnerHealthEvent(
    ctx,
    currentPlayer,
    currentPet,
    `${event.id}:health-condition`,
    event.id,
    'condition_started',
    before,
    after,
    'expedition',
    event.id,
  );
  const callDefinition = pulseglassHealthRuleset.careCall;
  const callId = `${event.id}:health-call`;
  if (!ctx.db.partnerHealthCall.id.find(callId)) {
    ctx.db.partnerHealthCall.insert({
      id: callId,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      conditionKey: definition.key,
      status: 'offered',
      displayName: callDefinition.displayName,
      summary: callDefinition.summary,
      createdAt: ctx.timestamp,
      graceDeadline: ctx.timestamp,
      canGenerateCareMistake: false,
      resolvedAt: undefined,
      resolutionCommandId: undefined,
      treatmentKey: undefined,
      source: 'expedition',
      contentRelease: pulseglassHealthRuleset.contentRelease,
      rulesetVersion: pulseglassHealthRuleset.rulesetVersion,
    });
  }
  recordPartnerConditionEpisode(ctx, currentPlayer, currentPet, event.id);
  return Object.freeze({
    key: definition.key,
    displayName: definition.displayName,
    summary: definition.symptomSummary,
  });
}

function applyExpeditionInjuryConsequence(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  event: StoredExpeditionTimelineEvent,
): ExpeditionAppliedConsequence | null {
  const current = reconcilePartnerInjuryState(ctx, currentPlayer, currentPet);
  const before = injurySnapshotFromRow(current);
  if (before.status !== 'healthy') return null;
  let selection: ReturnType<typeof injurySelectionForPet>;
  try {
    selection = injurySelectionForPet(currentPet, event.id, event.riskRollPermille);
  } catch {
    return applyExpeditionHealthConsequence(ctx, currentPlayer, currentPet, event);
  }
  const after = applyPartnerInjury(
    before,
    selection.injury,
    selection.bodyRegion,
    'expedition',
    event.id,
    false,
    Number(ctx.timestamp.toMillis()),
  );
  persistPartnerInjurySnapshot(ctx, current, after);
  recordPartnerInjuryEvent(
    ctx,
    currentPlayer,
    currentPet,
    `${event.id}:injury-started`,
    'injury_started',
    before,
    after,
    'expedition',
    event.id,
  );
  const callDefinition = pulseglassInjuryRuleset.careCall;
  const callId = `${event.id}:injury-call`;
  if (!ctx.db.partnerInjuryCall.id.find(callId)) {
    ctx.db.partnerInjuryCall.insert({
      id: callId,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      injuryKey: selection.injury.key,
      status: 'offered',
      displayName: callDefinition.displayName,
      summary: callDefinition.summary,
      createdAt: ctx.timestamp,
      graceDeadline: ctx.timestamp,
      canGenerateCareMistake: false,
      resolvedAt: undefined,
      resolutionCommandId: undefined,
      treatmentKey: undefined,
      source: 'expedition',
      contentRelease: pulseglassInjuryRuleset.contentRelease,
      rulesetVersion: pulseglassInjuryRuleset.rulesetVersion,
    });
  }
  recordPartnerInjuryEpisode(ctx, currentPlayer, currentPet, event.id);
  return Object.freeze({
    key: selection.injury.key,
    displayName: selection.injury.displayName,
    summary: selection.injury.symptomSummary,
  });
}

function applyExpeditionEventConsequence(
  ctx: GameReducerContext,
  event: StoredExpeditionTimelineEvent,
): ExpeditionAppliedConsequence | null {
  if (event.adverseOutcome === 'none') return null;
  const currentPlayer = ctx.db.player.id.find(event.playerId);
  const currentPet = ctx.db.pet.id.find(event.petId);
  if (!currentPlayer || !currentPet) return null;
  if (event.adverseOutcome === 'injury') {
    return applyExpeditionInjuryConsequence(ctx, currentPlayer, currentPet, event);
  }
  return applyExpeditionHealthConsequence(ctx, currentPlayer, currentPet, event);
}

function revealExpeditionEvent(
  ctx: GameReducerContext,
  run: StoredExpeditionRun,
  event: StoredExpeditionTimelineEvent,
): StoredExpeditionRun {
  if (event.revealedAt) return run;
  const consequence = event.consequenceAppliedAt
    ? null
    : applyExpeditionEventConsequence(ctx, event);
  const currentEvent = ctx.db.expeditionTimelineEvent.id.update({
    ...event,
    consequenceAppliedAt:
      event.adverseOutcome === 'none' ? undefined : (event.consequenceAppliedAt ?? ctx.timestamp),
    consequenceKey: consequence?.key ?? event.consequenceKey,
    consequenceDisplayName: consequence?.displayName ?? event.consequenceDisplayName,
    consequenceSummary: consequence?.summary ?? event.consequenceSummary,
    revealedAt: event.revealAt,
  });
  void currentEvent;
  return ctx.db.expeditionRun.id.update({
    ...run,
    revealedEventCount: Math.min(run.eventCount, run.revealedEventCount + 1),
  });
}

function completeExpeditionRun(
  ctx: GameReducerContext,
  run: StoredExpeditionRun,
): StoredExpeditionRun {
  if (run.status !== 'active') return run;
  let currentRun = run;
  for (const event of Array.from(ctx.db.expeditionTimelineEvent.runId.filter(run.id)).sort(
    (left, right) => left.ordinal - right.ordinal,
  )) {
    currentRun = revealExpeditionEvent(ctx, currentRun, event);
  }
  const currentPlayer = ctx.db.player.id.find(run.playerId);
  const currentPet = ctx.db.pet.id.find(run.petId);
  if (!currentPlayer || !currentPet) return currentRun;
  const resumedPet = resumePartnerAfterExpedition(
    ctx,
    currentPlayer,
    currentPet,
    currentRun.endsAt,
  );
  const wallet = ensurePlayerExpeditionWallet(ctx, currentPlayer);
  const rewards = expeditionMaterialRewardsForRun(currentRun);
  ctx.db.playerExpeditionWallet.playerId.update({
    ...wallet,
    revision: wallet.revision + 1,
    currency: wallet.currency + currentRun.currencyReward,
    organicMatter: wallet.organicMatter + rewards.organic_matter,
    mineralFragments: wallet.mineralFragments + rewards.mineral_fragments,
    salvagedComponents: wallet.salvagedComponents + rewards.salvaged_components,
    medicinalSamples: wallet.medicinalSamples + rewards.medicinal_samples,
    livingCultures: wallet.livingCultures + rewards.living_cultures,
    anomalousResidue: wallet.anomalousResidue + rewards.anomalous_residue,
    updatedAt: ctx.timestamp,
  });
  awardExpeditionPartnerExperience(ctx, currentPlayer, resumedPet, currentRun);
  return ctx.db.expeditionRun.id.update({
    ...currentRun,
    status: 'completed',
    revealedEventCount: currentRun.eventCount,
    completedAt: currentRun.endsAt,
    rewardsAwardedAt: ctx.timestamp,
  });
}

function resolveAutomaticExpeditionSchedule(
  ctx: GameReducerContext,
  row: StoredExpeditionSchedule,
): void {
  const persisted = ctx.db.expeditionSchedule.scheduleKey.find(row.scheduleKey);
  if (
    !persisted ||
    persisted.scheduledId !== row.scheduledId ||
    persisted.runId !== row.runId ||
    persisted.kind !== row.kind ||
    persisted.scheduledFor.toMillis() !== row.scheduledFor.toMillis()
  ) {
    return;
  }
  if (Number(ctx.timestamp.toMillis()) < Number(row.scheduledFor.toMillis())) return;
  const run = ctx.db.expeditionRun.id.find(row.runId);
  if (!run || run.playerId.toString() !== row.playerId.toString() || run.status !== 'active')
    return;
  if (row.kind === 'event') {
    if (!row.eventId) return;
    const event = ctx.db.expeditionTimelineEvent.id.find(row.eventId);
    if (!event || event.runId !== run.id) return;
    revealExpeditionEvent(ctx, run, event);
    return;
  }
  if (row.kind === 'complete') {
    completeExpeditionRun(ctx, run);
  }
}

function partnerMortalitySnapshotFromRow(
  row: StoredPartnerLifecycleState,
): PartnerMortalitySnapshot {
  return Object.freeze({
    biologicalAgeMilliseconds: Number(row.biologicalAgeMilliseconds),
    biologicalAgeRemainder: row.biologicalAgeRemainder,
    lifeStage: row.lifeStage as PartnerMortalitySnapshot['lifeStage'],
    mortalityStatus: row.mortalityStatus as PartnerMortalitySnapshot['mortalityStatus'],
    mortalityCause: (row.mortalityCause ?? null) as PartnerMortalityCause | null,
    criticalTriggeredAt:
      row.criticalTriggeredAt === undefined ? null : Number(row.criticalTriggeredAt.toMillis()),
    noticeAcknowledgedAt:
      row.noticeAcknowledgedAt === undefined ? null : Number(row.noticeAcknowledgedAt.toMillis()),
    rescueDeadlineAt:
      row.rescueDeadlineAt === undefined ? null : Number(row.rescueDeadlineAt.toMillis()),
    absoluteDeadlineAt:
      row.absoluteDeadlineAt === undefined ? null : Number(row.absoluteDeadlineAt.toMillis()),
    rescuePoints: row.rescuePoints,
    rescueCount: row.rescueCount,
    careMistakeBaseline: row.careMistakeBaseline,
    conditionEpisodeCount: row.conditionEpisodeCount,
    conditionEpisodeBaseline: row.conditionEpisodeBaseline,
    injuryEpisodeCount: row.injuryEpisodeCount,
    injuryEpisodeBaseline: row.injuryEpisodeBaseline,
    frailCareMistakeBaseline: row.frailCareMistakeBaseline,
    naturalDeathExtensionSeconds: row.naturalDeathExtensionSeconds,
    lastReconciledAt: Number(row.lastReconciledAt.toMillis()),
    revision: row.revision,
  });
}

function lifecycleRateForPet(ctx: GameReducerContext, currentPet: StoredPet): number {
  if (currentPet.status !== 'active') return 0;
  const lifecycle = ctx.db.partnerLifecycleState.petId.find(currentPet.id);
  if (lifecycle && lifecycle.mortalityStatus !== 'stable') return 0;
  const terrarium = ctx.db.partnerTerrariumState.petId.find(currentPet.id) ?? undefined;
  return derivePartnerTerrariumSnapshot(currentPet, terrarium).biologicalAgeRateMilli;
}

function persistPartnerLifecycleSnapshot(
  ctx: GameReducerContext,
  current: StoredPartnerLifecycleState,
  snapshot: PartnerMortalitySnapshot,
  biologicalAgeRateMilli = current.biologicalAgeRateMilli,
  lastRescueInputAt = current.lastRescueInputAt,
): StoredPartnerLifecycleState {
  return ctx.db.partnerLifecycleState.petId.update({
    ...current,
    biologicalAgeMilliseconds: BigInt(snapshot.biologicalAgeMilliseconds),
    biologicalAgeRemainder: snapshot.biologicalAgeRemainder,
    biologicalAgeRateMilli,
    lifeStage: snapshot.lifeStage,
    mortalityStatus: snapshot.mortalityStatus,
    mortalityCause: snapshot.mortalityCause ?? undefined,
    criticalTriggeredAt: timestampFromOptionalMilliseconds(snapshot.criticalTriggeredAt),
    noticeAcknowledgedAt: timestampFromOptionalMilliseconds(snapshot.noticeAcknowledgedAt),
    rescueDeadlineAt: timestampFromOptionalMilliseconds(snapshot.rescueDeadlineAt),
    absoluteDeadlineAt: timestampFromOptionalMilliseconds(snapshot.absoluteDeadlineAt),
    rescuePoints: snapshot.rescuePoints,
    rescueCount: snapshot.rescueCount,
    careMistakeBaseline: snapshot.careMistakeBaseline,
    conditionEpisodeCount: snapshot.conditionEpisodeCount,
    conditionEpisodeBaseline: snapshot.conditionEpisodeBaseline,
    injuryEpisodeCount: snapshot.injuryEpisodeCount,
    injuryEpisodeBaseline: snapshot.injuryEpisodeBaseline,
    frailCareMistakeBaseline: snapshot.frailCareMistakeBaseline,
    naturalDeathExtensionSeconds: snapshot.naturalDeathExtensionSeconds,
    lastReconciledAt: Timestamp.fromDate(new Date(snapshot.lastReconciledAt)),
    lastRescueInputAt,
    revision: snapshot.revision,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassLifecycleRuleset.contentRelease,
    rulesetVersion: pulseglassLifecycleRuleset.rulesetVersion,
  });
}

function recordPartnerLifecycleEvent(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  eventType: string,
  before: PartnerMortalitySnapshot,
  after: PartnerMortalitySnapshot,
  sourceKind: string,
  sourceRef: string | null,
): void {
  const id = `${currentPet.id.toString()}:lifecycle:${eventType}:${after.revision}`;
  if (ctx.db.partnerLifecycleEvent.id.find(id)) return;
  ctx.db.partnerLifecycleEvent.insert({
    id,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    eventType,
    mortalityCause: after.mortalityCause ?? before.mortalityCause ?? undefined,
    mortalityStatusBefore: before.mortalityStatus,
    mortalityStatusAfter: after.mortalityStatus,
    lifeStageBefore: before.lifeStage,
    lifeStageAfter: after.lifeStage,
    biologicalAgeMilliseconds: BigInt(after.biologicalAgeMilliseconds),
    rescuePoints: after.rescuePoints,
    sourceKind,
    sourceRef: sourceRef ?? undefined,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassLifecycleRuleset.contentRelease,
    rulesetVersion: pulseglassLifecycleRuleset.rulesetVersion,
  });
}

function mortalityScheduleKey(currentPet: StoredPet, kind: string): string {
  return `mortality-schedule:${currentPet.id.toString()}:${kind}`;
}

function deletePartnerMortalitySchedules(ctx: GameReducerContext, currentPet: StoredPet): void {
  for (const schedule of ctx.db.partnerMortalitySchedule.petId.filter(currentPet.id)) {
    ctx.db.partnerMortalitySchedule.delete(schedule);
  }
}

function fatalUntreatedConditionStartedAt(
  ctx: GameReducerContext,
  currentPet: StoredPet,
): number | null {
  const health = ctx.db.partnerHealthState.petId.find(currentPet.id);
  if (health?.status !== 'condition' || !health.conditionKey || !health.conditionStartedAt)
    return null;
  const definition = healthCondition(health.conditionKey);
  if (
    !definition ||
    !pulseglassLifecycleRuleset.mortality.fatalConditionSeverities.some(
      (severity) => (severity as string) === (definition.severity as string),
    )
  ) {
    return null;
  }
  return Number(health.conditionStartedAt.toMillis());
}

function insertPartnerMortalitySchedule(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  lifecycle: StoredPartnerLifecycleState,
  kind: string,
  scheduledForMilliseconds: number,
): void {
  const scheduledFor = Timestamp.fromDate(new Date(scheduledForMilliseconds));
  ctx.db.partnerMortalitySchedule.insert({
    scheduledId: 0n,
    scheduledAt: ScheduleAt.time(scheduledFor.microsSinceUnixEpoch),
    scheduleKey: mortalityScheduleKey(currentPet, kind),
    petId: currentPet.id,
    playerId: currentPlayer.id,
    kind,
    expectedRevision: lifecycle.revision,
    scheduledFor,
  });
}

function refreshPartnerMortalitySchedules(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  lifecycle: StoredPartnerLifecycleState,
): void {
  const rules = mortalityRulesForPlayer(currentPlayer);
  deletePartnerMortalitySchedules(ctx, currentPet);
  if (currentPet.status !== 'active' || lifecycle.mortalityStatus === 'deceased') return;
  const now = Number(ctx.timestamp.toMillis());
  if (lifecycle.mortalityStatus === 'critical_pending_notice') {
    if (lifecycle.absoluteDeadlineAt) {
      insertPartnerMortalitySchedule(
        ctx,
        currentPlayer,
        currentPet,
        lifecycle,
        'critical_deadline',
        Number(lifecycle.absoluteDeadlineAt.toMillis()),
      );
    }
    return;
  }
  if (lifecycle.mortalityStatus === 'critical') {
    if (lifecycle.rescueDeadlineAt) {
      insertPartnerMortalitySchedule(
        ctx,
        currentPlayer,
        currentPet,
        lifecycle,
        'critical_deadline',
        Number(lifecycle.rescueDeadlineAt.toMillis()),
      );
    }
    return;
  }

  const rate = lifecycle.biologicalAgeRateMilli;
  const targetAgeMilliseconds =
    (rules.naturalDeathAgeSeconds + lifecycle.naturalDeathExtensionSeconds) * 1000;
  const remainingBiologicalMilliseconds = Math.max(
    0,
    targetAgeMilliseconds - Number(lifecycle.biologicalAgeMilliseconds),
  );
  if (rate > 0) {
    const wallMilliseconds = Math.ceil((remainingBiologicalMilliseconds * 1000) / rate);
    insertPartnerMortalitySchedule(
      ctx,
      currentPlayer,
      currentPet,
      lifecycle,
      'natural_age',
      now + wallMilliseconds,
    );
  }
  const untreatedStartedAt = fatalUntreatedConditionStartedAt(ctx, currentPet);
  if (untreatedStartedAt !== null) {
    insertPartnerMortalitySchedule(
      ctx,
      currentPlayer,
      currentPet,
      lifecycle,
      'untreated_condition',
      Math.max(now, untreatedStartedAt + rules.untreatedConditionSeconds * 1000),
    );
  }
}

function ensurePartnerLifecycleState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  source: 'hatch' | 'migration_backfill',
): StoredPartnerLifecycleState {
  const rules = mortalityRulesForPlayer(currentPlayer);
  const existing = ctx.db.partnerLifecycleState.petId.find(currentPet.id);
  if (existing) return existing;
  const now = Number(ctx.timestamp.toMillis());
  const initial = createPartnerMortalitySnapshot(now, rules);
  const freeze = ensurePartnerTimeFreeze(ctx, currentPlayer, currentPet);
  const activeElapsedMilliseconds = Math.max(
    0,
    now -
      Number(currentPet.bornAt.toMillis()) -
      Number(freeze.accumulatedFrozenMilliseconds) -
      (freeze.frozenAt ? now - Number(freeze.frozenAt.toMillis()) : 0),
  );
  const migrationMaximumAgeMilliseconds =
    (rules.naturalDeathAgeSeconds -
      pulseglassLifecycleRuleset.biologicalAge.migrationGraceSeconds) *
    1000;
  const biologicalAgeMilliseconds =
    source === 'migration_backfill'
      ? Math.min(activeElapsedMilliseconds, migrationMaximumAgeMilliseconds)
      : 0;
  const vpet = ctx.db.partnerVPetState.petId.find(currentPet.id);
  const lifeStage = resolvePartnerLifeStage(biologicalAgeMilliseconds, rules);
  const snapshot: PartnerMortalitySnapshot = Object.freeze({
    ...initial,
    biologicalAgeMilliseconds,
    lifeStage,
    frailCareMistakeBaseline: lifeStage === 'frail' ? (vpet?.careMistakes ?? 0) : 0,
    revision: 1,
  });
  const rate = lifecycleRateForPet(ctx, currentPet);
  const inserted = ctx.db.partnerLifecycleState.insert({
    petId: currentPet.id,
    playerId: currentPlayer.id,
    biologicalAgeMilliseconds: BigInt(snapshot.biologicalAgeMilliseconds),
    biologicalAgeRemainder: snapshot.biologicalAgeRemainder,
    biologicalAgeRateMilli: rate,
    lifeStage: snapshot.lifeStage,
    mortalityStatus: snapshot.mortalityStatus,
    mortalityCause: undefined,
    criticalTriggeredAt: undefined,
    noticeAcknowledgedAt: undefined,
    rescueDeadlineAt: undefined,
    absoluteDeadlineAt: undefined,
    rescuePoints: 0,
    rescueCount: 0,
    careMistakeBaseline: source === 'migration_backfill' ? (vpet?.careMistakes ?? 0) : 0,
    conditionEpisodeCount: 0,
    conditionEpisodeBaseline: 0,
    injuryEpisodeCount: 0,
    injuryEpisodeBaseline: 0,
    frailCareMistakeBaseline: snapshot.frailCareMistakeBaseline,
    naturalDeathExtensionSeconds: 0,
    lastReconciledAt: ctx.timestamp,
    lastRescueInputAt: undefined,
    revision: snapshot.revision,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassLifecycleRuleset.contentRelease,
    rulesetVersion: pulseglassLifecycleRuleset.rulesetVersion,
  });
  recordPartnerLifecycleEvent(
    ctx,
    currentPlayer,
    currentPet,
    source === 'hatch' ? 'lifecycle_started' : 'lifecycle_backfilled',
    initial,
    snapshot,
    source,
    null,
  );
  refreshPartnerMortalitySchedules(ctx, currentPlayer, currentPet, inserted);
  return inserted;
}

function createLegacyEggAfterDeath(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  diedAt: number,
): void {
  if (ctx.db.partnerLegacyRecord.sourcePetId.find(currentPet.id)) return;
  const forms = Array.from(ctx.db.petFormHistory.petId.filter(currentPet.id)).sort(
    (left, right) => right.sequence - left.sequence,
  );
  const finalForm = forms[0];
  if (!finalForm) return;
  const finalFormEnteredAt = Number(finalForm.enteredAt.toMillis());
  const rules = mortalityRulesForPlayer(currentPlayer);
  const eligible = legacyEggEligible({
    finalFormEnteredAt,
    diedAt,
    minimumFinalFormSeconds: rules.legacyMinimumFinalFormSeconds,
  });
  const inherited = Array.from(ctx.db.partnerLegacyRecord.playerId.filter(currentPlayer.id)).find(
    (record) => record.eggId?.toString() === currentPet.originEggId.toString(),
  );
  let eggId: StoredPet['originEggId'] | undefined;
  if (eligible) {
    const starter = pulseglassFoundationStarterCatalog.starters.find(
      (candidate) => candidate.availability === 'launch',
    );
    if (!starter) throw new Error('legacy_egg.starter_missing: no launch starter is available');
    eggId = ctx.newUuidV7();
    ctx.db.ownedEgg.insert({
      id: eggId,
      playerId: currentPlayer.id,
      starterKey: starter.key,
      eggKey: starter.eggKey,
      targetSpeciesKey: starter.initialSpeciesKey,
      requirementSetKey: starter.requirementSetKey,
      contentRelease: pulseglassFoundationStarterCatalog.contentRelease,
      rulesetVersion: pulseglassFoundationStarterCatalog.rulesetVersion,
      status: 'incubating',
      incubationStartedAt: ctx.timestamp,
      readyAt: Timestamp.fromDate(
        new Date(diedAt + pulseglassHatchPolicy.minimumElapsedSeconds * 1000),
      ),
      acknowledgementCompletedAt: undefined,
      hatchedAt: undefined,
    });
  }
  ctx.db.partnerLegacyRecord.insert({
    sourcePetId: currentPet.id,
    playerId: currentPlayer.id,
    eggId,
    eligible,
    traitKey: pulseglassLifecycleRuleset.legacy.traitKey,
    displayName: pulseglassLifecycleRuleset.legacy.displayName,
    summary: pulseglassLifecycleRuleset.legacy.summary,
    generation: (inherited?.generation ?? 0) + 1,
    finalFormEnteredAt: finalForm.enteredAt,
    diedAt: Timestamp.fromDate(new Date(diedAt)),
    claimedAt: eligible ? ctx.timestamp : undefined,
    contentRelease: pulseglassLifecycleRuleset.contentRelease,
    rulesetVersion: pulseglassLifecycleRuleset.rulesetVersion,
  });
}

function finalizePartnerDeathSideEffects(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  lifecycle: StoredPartnerLifecycleState,
): StoredPet {
  if (currentPet.status === 'deceased') return currentPet;
  deletePartnerMortalitySchedules(ctx, currentPet);
  deletePartnerCareCallSchedules(ctx, currentPet);
  deletePartnerWasteSchedule(ctx, currentPet);
  deletePartnerWasteAgeSchedules(ctx, currentPet);
  deletePartnerEvolutionSchedule(ctx, currentPet, currentFormSequence(ctx, currentPet));
  for (const session of ctx.db.trainingSession.petId.filter(currentPet.id)) {
    if (session.status !== 'active') continue;
    ctx.db.trainingSession.id.update({ ...session, status: 'expired' });
  }
  const openForm = openPetFormHistory(ctx.db.petFormHistory.petId.filter(currentPet.id));
  if (openForm) {
    ctx.db.petFormHistory.id.update({ ...openForm, exitedAt: ctx.timestamp });
  }
  const deceased = ctx.db.pet.id.update({
    ...currentPet,
    status: 'deceased',
    asleep: false,
    lastStateAt: ctx.timestamp,
    stateRevision: currentPet.stateRevision + 1,
  });
  const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
  if (selection?.petId.toString() === currentPet.id.toString()) {
    const fallback = currentRaisingPartners(ctx, currentPlayer).find(
      (candidate) => candidate.id.toString() !== currentPet.id.toString(),
    );
    if (fallback) {
      ctx.db.activePartner.playerId.update({
        ...selection,
        petId: fallback.id,
        selectedAt: ctx.timestamp,
      });
    } else {
      ctx.db.activePartner.delete(selection);
    }
  }
  createLegacyEggAfterDeath(
    ctx,
    currentPlayer,
    currentPet,
    Number(lifecycle.lastReconciledAt.toMillis()),
  );
  return deceased;
}

function reconcilePartnerLifecycleState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  sourceKind = 'elapsed_time',
  sourceRef: string | null = null,
): StoredPartnerLifecycleState {
  const rules = mortalityRulesForPlayer(currentPlayer);
  let current = ensurePartnerLifecycleState(ctx, currentPlayer, currentPet, 'migration_backfill');
  const now = Number(ctx.timestamp.toMillis());
  const before = partnerMortalitySnapshotFromRow(current);
  let after = advancePartnerBiologicalAge(before, now, current.biologicalAgeRateMilli, rules);
  const vpet = ctx.db.partnerVPetState.petId.find(currentPet.id);
  after = captureFrailCareMistakeBaseline(after, vpet?.careMistakes ?? 0);
  after = reconcileMortalityDeadline(after, now);
  if (after.mortalityStatus === 'stable') {
    const cause = evaluateMortalityTrigger({
      snapshot: after,
      rules,
      careMistakes: vpet?.careMistakes ?? 0,
      untreatedConditionStartedAt: fatalUntreatedConditionStartedAt(ctx, currentPet),
      now,
    });
    if (cause) after = enterCriticalMortalityState(after, cause, now, rules);
  }
  const stateChanged =
    after.revision !== before.revision ||
    after.mortalityStatus !== before.mortalityStatus ||
    after.lifeStage !== before.lifeStage;
  if (stateChanged) {
    const rate = after.mortalityStatus === 'stable' ? current.biologicalAgeRateMilli : 0;
    current = persistPartnerLifecycleSnapshot(ctx, current, after, rate);
    const eventType =
      after.mortalityStatus === 'deceased'
        ? 'partner_died'
        : before.mortalityStatus === 'stable' && after.mortalityStatus === 'critical_pending_notice'
          ? 'critical_started'
          : before.lifeStage !== after.lifeStage
            ? 'life_stage_changed'
            : null;
    if (eventType) {
      recordPartnerLifecycleEvent(
        ctx,
        currentPlayer,
        currentPet,
        eventType,
        before,
        after,
        sourceKind,
        sourceRef,
      );
    }
    if (after.mortalityStatus === 'critical_pending_notice') {
      deletePartnerCareCallSchedules(ctx, currentPet);
      deletePartnerEvolutionSchedule(ctx, currentPet, currentFormSequence(ctx, currentPet));
      deletePartnerRestSchedule(ctx, currentPet);
    }
    if (after.mortalityStatus === 'deceased') {
      finalizePartnerDeathSideEffects(ctx, currentPlayer, currentPet, current);
      return current;
    }
  }
  refreshPartnerMortalitySchedules(ctx, currentPlayer, currentPet, current);
  return current;
}

function setPartnerLifecycleRate(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  rate: number,
  sourceKind: string,
): StoredPartnerLifecycleState {
  let current = reconcilePartnerLifecycleState(ctx, currentPlayer, currentPet, sourceKind);
  if (current.mortalityStatus !== 'stable') return current;
  if (current.biologicalAgeRateMilli === rate) return current;
  const before = partnerMortalitySnapshotFromRow(current);
  current = persistPartnerLifecycleSnapshot(ctx, current, before, rate);
  refreshPartnerMortalitySchedules(ctx, currentPlayer, currentPet, current);
  return current;
}

function refreshPartnerLifecycleRateAfterEvolution(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  const terrarium = ctx.db.partnerTerrariumState.petId.find(currentPet.id) ?? undefined;
  setPartnerLifecycleRate(
    ctx,
    currentPlayer,
    currentPet,
    derivePartnerTerrariumSnapshot(currentPet, terrarium).biologicalAgeRateMilli,
    'evolution',
  );
}

function recordPartnerConditionEpisode(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  sourceRef: string,
): void {
  const current = reconcilePartnerLifecycleState(
    ctx,
    currentPlayer,
    currentPet,
    'health_condition',
    sourceRef,
  );
  if (current.mortalityStatus !== 'stable') return;
  const before = partnerMortalitySnapshotFromRow(current);
  const after = recordConditionEpisode(before);
  persistPartnerLifecycleSnapshot(ctx, current, after);
  recordPartnerLifecycleEvent(
    ctx,
    currentPlayer,
    currentPet,
    'condition_episode_recorded',
    before,
    after,
    'health_condition',
    sourceRef,
  );
  reconcilePartnerLifecycleState(ctx, currentPlayer, currentPet, 'health_condition', sourceRef);
}

function recordPartnerInjuryEpisode(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  sourceRef: string,
): void {
  const current = reconcilePartnerLifecycleState(
    ctx,
    currentPlayer,
    currentPet,
    'injury',
    sourceRef,
  );
  if (current.mortalityStatus !== 'stable') return;
  const before = partnerMortalitySnapshotFromRow(current);
  const after = recordInjuryEpisode(before);
  persistPartnerLifecycleSnapshot(ctx, current, after);
  recordPartnerLifecycleEvent(
    ctx,
    currentPlayer,
    currentPet,
    'injury_episode_recorded',
    before,
    after,
    'injury',
    sourceRef,
  );
  reconcilePartnerLifecycleState(ctx, currentPlayer, currentPet, 'injury', sourceRef);
}

function assertPartnerLifecycleActionAllowed(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  const lifecycle = reconcilePartnerLifecycleState(ctx, currentPlayer, currentPet);
  if (currentPet.status === 'deceased' || lifecycle.mortalityStatus === 'deceased') {
    reducerError('partner.deceased', 'This partner is preserved in the Memorial');
  }
  if (lifecycle.mortalityStatus !== 'stable') {
    reducerError(
      'partner.critical',
      'This partner is in a critical state and requires immediate rescue',
    );
  }
}

function clearPartnerHealthAfterMortalityRescue(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  const current = ensurePartnerHealthState(ctx, currentPlayer, currentPet);
  const before = healthSnapshotFromRow(current);
  if (before.status === 'healthy') return;
  const healthyBase = createHealthyPartnerHealthSnapshot();
  const after: PartnerHealthSnapshot = Object.freeze({
    ...healthyBase,
    revision: before.revision + 1,
  });
  persistPartnerHealthSnapshot(ctx, current, after);
  recordPartnerHealthEvent(
    ctx,
    currentPlayer,
    currentPet,
    `${currentPet.id.toString()}:mortality-rescue:${after.revision}`,
    null,
    'recovered',
    before,
    after,
    'elapsed_recovery',
    'mortality_rescue',
  );
  for (const call of ctx.db.partnerHealthCall.petId.filter(currentPet.id)) {
    if (call.status !== 'offered') continue;
    ctx.db.partnerHealthCall.id.update({
      ...call,
      status: 'resolved',
      resolvedAt: ctx.timestamp,
      resolutionCommandId: 'mortality-rescue',
      treatmentKey: 'treatment.emergency_stabilization',
    });
  }
}

function clearPartnerInjuryAfterMortalityRescue(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  const current = ensurePartnerInjuryState(ctx, currentPlayer, currentPet);
  const before = injurySnapshotFromRow(current);
  if (before.status === 'healthy') return;
  const healthy = createHealthyPartnerInjurySnapshot();
  const after: PartnerInjurySnapshot = Object.freeze({
    ...healthy,
    revision: before.revision + 1,
  });
  persistPartnerInjurySnapshot(ctx, current, after);
  recordPartnerInjuryEvent(
    ctx,
    currentPlayer,
    currentPet,
    `${currentPet.id.toString()}:mortality-rescue-injury:${after.revision}`,
    'recovered',
    before,
    after,
    'mortality_rescue',
    before.sourceRef,
  );
  for (const call of ctx.db.partnerInjuryCall.petId.filter(currentPet.id)) {
    if (call.status !== 'offered') continue;
    ctx.db.partnerInjuryCall.id.update({
      ...call,
      status: 'resolved',
      resolvedAt: ctx.timestamp,
      resolutionCommandId: 'mortality-rescue',
      treatmentKey: 'injury_treatment.emergency_stabilization',
    });
  }
}

const careRates = Object.freeze({
  awake: pulseglassCareRuleset.awakeRatesPerHour,
  asleep: pulseglassCareRuleset.asleepRatesPerHour,
});

type PartnerRestStateName = 'awake' | 'scheduled_rest' | 'early_rest';

function routineConfigFromRow(
  currentPlayer: StoredPlayer,
  routine: StoredPlayerDailyRoutine | null | undefined,
): DailyRoutineConfig {
  return Object.freeze({
    timezone: routine?.timezone ?? currentPlayer.timezone,
    wakeLocalMinute: routine?.wakeLocalMinute ?? pulseglassRestRuleset.defaultWakeLocalMinute,
    activeDurationMinutes:
      routine?.activeDurationMinutes ?? pulseglassRestRuleset.activeDurationMinutes,
    restDurationMinutes: routine?.restDurationMinutes ?? pulseglassRestRuleset.restDurationMinutes,
  });
}

function ensurePlayerDailyRoutine(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
): StoredPlayerDailyRoutine {
  const existing = ctx.db.playerDailyRoutine.playerId.find(currentPlayer.id);
  if (existing) return existing;
  return ctx.db.playerDailyRoutine.insert({
    playerId: currentPlayer.id,
    timezone: currentPlayer.timezone,
    wakeLocalMinute: pulseglassRestRuleset.defaultWakeLocalMinute,
    activeDurationMinutes: pulseglassRestRuleset.activeDurationMinutes,
    restDurationMinutes: pulseglassRestRuleset.restDurationMinutes,
    pendingWakeLocalMinute: undefined,
    pendingEffectiveAt: undefined,
    effectiveFrom: ctx.timestamp,
    lastChangedAt: ctx.timestamp,
    revision: 1,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassRestRuleset.contentRelease,
    rulesetVersion: pulseglassRestRuleset.rulesetVersion,
  });
}

function dailyRoutineForPlayer(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
): DailyRoutineConfig {
  return routineConfigFromRow(
    currentPlayer,
    ctx.db.playerDailyRoutine.playerId.find(currentPlayer.id),
  );
}

function partnerRoutineOffsetMilliseconds(db: GameDatabase, currentPet: StoredPet): number {
  return Number(db.partnerRestState.petId.find(currentPet.id)?.routineOffsetMilliseconds ?? 0n);
}

function resolvePartnerDailyRoutineWindow(
  db: GameDatabase,
  currentPet: StoredPet,
  wallClockMilliseconds: number,
  routine: DailyRoutineConfig,
): ReturnType<typeof resolveDailyRoutineWindow> {
  const offset = partnerRoutineOffsetMilliseconds(db, currentPet);
  const window = resolveDailyRoutineWindow(wallClockMilliseconds - offset, routine);
  return Object.freeze({
    ...window,
    startedAt: window.startedAt + offset,
    endsAt: window.endsAt + offset,
    nextWakeAt: window.nextWakeAt + offset,
  });
}

function pendingRoutineConfig(
  currentPlayer: StoredPlayer,
  routine: StoredPlayerDailyRoutine,
): DailyRoutineConfig | null {
  if (routine.pendingWakeLocalMinute === undefined) return null;
  return Object.freeze({
    timezone: routine.timezone || currentPlayer.timezone,
    wakeLocalMinute: routine.pendingWakeLocalMinute,
    activeDurationMinutes: routine.activeDurationMinutes,
    restDurationMinutes: routine.restDurationMinutes,
  });
}

function activatePendingDailyRoutineIfDue(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
): StoredPlayerDailyRoutine {
  let routine = ensurePlayerDailyRoutine(ctx, currentPlayer);
  if (
    routine.pendingWakeLocalMinute === undefined ||
    !routine.pendingEffectiveAt ||
    routine.pendingEffectiveAt.toMillis() > ctx.timestamp.toMillis()
  ) {
    return routine;
  }

  const activePets = Array.from(ctx.db.pet.playerId.filter(currentPlayer.id)).filter(
    (pet) => pet.status === 'active',
  );
  for (const currentPet of activePets) {
    const care = calculateCurrentCareFromDb(ctx.db, currentPet, ctx.timestamp);
    persistCurrentCare(ctx, currentPet, care, 1);
  }
  routine = ctx.db.playerDailyRoutine.playerId.update({
    ...routine,
    wakeLocalMinute: routine.pendingWakeLocalMinute,
    pendingWakeLocalMinute: undefined,
    pendingEffectiveAt: undefined,
    effectiveFrom: routine.pendingEffectiveAt,
    revision: routine.revision + 1,
    updatedAt: ctx.timestamp,
  });
  for (const currentPet of activePets) {
    const latestPet = ctx.db.pet.id.find(currentPet.id) ?? currentPet;
    reconcilePartnerRestState(ctx, currentPlayer, latestPet, 'routine_activated');
  }
  return routine;
}

function partnerRestScheduleKey(currentPet: StoredPet): string {
  return `partner-rest:${currentPet.id.toString()}`;
}

function deletePartnerRestSchedule(ctx: GameReducerContext, currentPet: StoredPet): void {
  const current = ctx.db.partnerRestSchedule.scheduleKey.find(partnerRestScheduleKey(currentPet));
  if (current) ctx.db.partnerRestSchedule.delete(current);
}

function persistPartnerRestSchedule(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  rest: StoredPartnerRestState,
): void {
  deletePartnerRestSchedule(ctx, currentPet);
  const lifecycle = ctx.db.partnerLifecycleState.petId.find(currentPet.id);
  if (currentPet.status !== 'active' || (lifecycle && lifecycle.mortalityStatus !== 'stable')) {
    return;
  }
  ctx.db.partnerRestSchedule.insert({
    scheduledId: 0n,
    scheduledAt: ScheduleAt.time(rest.nextTransitionAt.microsSinceUnixEpoch + 1_000n),
    scheduleKey: partnerRestScheduleKey(currentPet),
    petId: currentPet.id,
    playerId: currentPlayer.id,
    expectedScheduleRevision: rest.scheduleRevision,
    scheduledFor: rest.nextTransitionAt,
  });
}

function partnerForcedRestInterval(
  rest: StoredPartnerRestState | null | undefined,
): { readonly from: number; readonly to: number } | null {
  if (rest?.state !== 'early_rest' || !rest.sleepStartedAt) return null;
  return Object.freeze({
    from: Number(rest.sleepStartedAt.toMillis()),
    to: Number(rest.nextTransitionAt.toMillis()),
  });
}

function shiftPartnerDeadlinesForRest(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  restStartedAt: number,
  restEndsAt: number,
): void {
  const duration = Math.max(0, restEndsAt - restStartedAt);
  if (duration === 0) return;
  for (const call of careCallsForCurrentForm(ctx, currentPet)) {
    if (call.status === 'resolved' || call.status === 'expired') continue;
    const availableAt = Number(call.availableAt.toMillis());
    const graceDeadline = Number(call.graceDeadline.toMillis());
    if (graceDeadline <= restStartedAt) continue;
    const updated = ctx.db.partnerCareCall.id.update({
      ...call,
      availableAt:
        availableAt >= restStartedAt
          ? Timestamp.fromDate(new Date(availableAt + duration))
          : call.availableAt,
      graceDeadline: Timestamp.fromDate(new Date(graceDeadline + duration)),
    });
    persistPartnerCareCallSchedule(ctx, currentPlayer, currentPet, updated);
  }
  for (const instance of ctx.db.randomEventInstance.petId.filter(currentPet.id)) {
    if (instance.status !== 'offered' || !instance.responseDeadline) continue;
    const deadline = Number(instance.responseDeadline.toMillis());
    if (deadline <= restStartedAt) continue;
    ctx.db.randomEventInstance.id.update({
      ...instance,
      responseDeadline: Timestamp.fromDate(new Date(deadline + duration)),
    });
  }
}

function partnerRestEventId(
  currentPet: StoredPet,
  eventKind: string,
  transitionAt: number,
): string {
  return `${currentPet.id.toString()}:rest:${eventKind}:${transitionAt}`;
}

function recordPartnerRestTransition(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  eventKind: string,
  stateBefore: PartnerRestStateName,
  stateAfter: PartnerRestStateName,
  transitionAt: number,
  sourceKind: string,
  scheduleRevision: number,
  restEndsAt: number | null,
): void {
  const id = partnerRestEventId(currentPet, eventKind, transitionAt);
  if (ctx.db.partnerRestEvent.id.find(id)) return;
  if (stateAfter !== 'awake' && restEndsAt !== null) {
    preparePartnerCareCalls(ctx, currentPlayer, currentPet, 'migration_backfill');
    shiftPartnerDeadlinesForRest(ctx, currentPlayer, currentPet, transitionAt, restEndsAt);
  }
  ctx.db.partnerRestEvent.insert({
    id,
    petId: currentPet.id,
    playerId: currentPlayer.id,
    eventKind,
    stateBefore,
    stateAfter,
    transitionAt: Timestamp.fromDate(new Date(transitionAt)),
    sourceKind,
    scheduleRevision,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassRestRuleset.contentRelease,
    rulesetVersion: pulseglassRestRuleset.rulesetVersion,
  });
}

function desiredPartnerRestState(
  current: StoredPartnerRestState | undefined,
  at: number,
  routine: DailyRoutineConfig,
): {
  readonly state: PartnerRestStateName;
  readonly stateEnteredAt: number;
  readonly sleepStartedAt: number | null;
  readonly nextTransitionAt: number;
} {
  if (
    current?.state === 'early_rest' &&
    current.sleepStartedAt &&
    at < Number(current.nextTransitionAt.toMillis())
  ) {
    return Object.freeze({
      state: 'early_rest',
      stateEnteredAt: Number(current.stateEnteredAt.toMillis()),
      sleepStartedAt: Number(current.sleepStartedAt.toMillis()),
      nextTransitionAt: Number(current.nextTransitionAt.toMillis()),
    });
  }
  const routineOffsetMilliseconds = Number(current?.routineOffsetMilliseconds ?? 0n);
  const window = resolveDailyRoutineWindow(at - routineOffsetMilliseconds, routine);
  return Object.freeze({
    state: window.state,
    stateEnteredAt: window.startedAt + routineOffsetMilliseconds,
    sleepStartedAt:
      window.state === 'scheduled_rest' ? window.startedAt + routineOffsetMilliseconds : null,
    nextTransitionAt: window.endsAt + routineOffsetMilliseconds,
  });
}

function ensurePartnerRestState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerRestState {
  const existing = ctx.db.partnerRestState.petId.find(currentPet.id);
  if (existing) return existing;
  const desired = desiredPartnerRestState(
    undefined,
    Number(ctx.timestamp.toMillis()),
    dailyRoutineForPlayer(ctx, currentPlayer),
  );
  const inserted = ctx.db.partnerRestState.insert({
    petId: currentPet.id,
    playerId: currentPlayer.id,
    state: desired.state,
    stateEnteredAt: Timestamp.fromDate(new Date(desired.stateEnteredAt)),
    sleepStartedAt:
      desired.sleepStartedAt === null
        ? undefined
        : Timestamp.fromDate(new Date(desired.sleepStartedAt)),
    nextTransitionAt: Timestamp.fromDate(new Date(desired.nextTransitionAt)),
    routineOffsetMilliseconds: 0n,
    scheduleRevision: 1,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassRestRuleset.contentRelease,
    rulesetVersion: pulseglassRestRuleset.rulesetVersion,
  });
  persistPartnerRestSchedule(ctx, currentPlayer, currentPet, inserted);
  return inserted;
}

function reconcilePartnerRestStateAt(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  at: Timestamp,
  sourceKind: string,
): StoredPartnerRestState {
  let current = ensurePartnerRestState(ctx, currentPlayer, currentPet);
  const atMilliseconds = Number(at.toMillis());
  const routine = dailyRoutineForPlayer(ctx, currentPlayer);
  const routineOffsetMilliseconds = Number(current.routineOffsetMilliseconds);
  const from =
    Math.min(Number(current.updatedAt.toMillis()), atMilliseconds) - routineOffsetMilliseconds;
  const virtualAt = atMilliseconds - routineOffsetMilliseconds;
  const forcedRest = partnerForcedRestInterval(current);
  const segments = splitDailyRoutineSegments({
    from,
    to: virtualAt,
    config: routine,
    ...(forcedRest
      ? {
          forcedRest: {
            from: forcedRest.from - routineOffsetMilliseconds,
            to: forcedRest.to - routineOffsetMilliseconds,
          },
        }
      : {}),
  });
  let previousState: PartnerRestStateName = current.state as PartnerRestStateName;
  let previousNormalized: 'awake' | 'scheduled_rest' =
    previousState === 'early_rest' ? 'scheduled_rest' : previousState;
  for (const segment of segments) {
    if (segment.state === previousNormalized) continue;
    const nextState: PartnerRestStateName = segment.state;
    const eventKind = nextState === 'awake' ? 'scheduled_wake' : 'scheduled_rest_started';
    const window = resolveDailyRoutineWindow(segment.from, routine);
    const transitionAt = segment.from + routineOffsetMilliseconds;
    recordPartnerRestTransition(
      ctx,
      currentPlayer,
      currentPet,
      eventKind,
      previousState,
      nextState,
      transitionAt,
      sourceKind,
      current.scheduleRevision + 1,
      nextState === 'awake' ? null : window.endsAt + routineOffsetMilliseconds,
    );
    previousState = nextState;
    previousNormalized = nextState;
  }

  const desired = desiredPartnerRestState(current, atMilliseconds, routine);
  const changed =
    current.state !== desired.state ||
    Number(current.stateEnteredAt.toMillis()) !== desired.stateEnteredAt ||
    Number(current.nextTransitionAt.toMillis()) !== desired.nextTransitionAt;
  if (changed) {
    current = ctx.db.partnerRestState.petId.update({
      ...current,
      state: desired.state,
      stateEnteredAt: Timestamp.fromDate(new Date(desired.stateEnteredAt)),
      sleepStartedAt:
        desired.sleepStartedAt === null
          ? undefined
          : Timestamp.fromDate(new Date(desired.sleepStartedAt)),
      nextTransitionAt: Timestamp.fromDate(new Date(desired.nextTransitionAt)),
      scheduleRevision: current.scheduleRevision + 1,
      updatedAt: at,
    });
  } else if (Number(current.updatedAt.toMillis()) !== atMilliseconds) {
    current = ctx.db.partnerRestState.petId.update({ ...current, updatedAt: at });
  }
  const shouldSleep = desired.state !== 'awake';
  const latestPet = ctx.db.pet.id.find(currentPet.id) ?? currentPet;
  if (latestPet.asleep !== shouldSleep) {
    ctx.db.pet.id.update({
      ...latestPet,
      asleep: shouldSleep,
      stateRevision: latestPet.stateRevision + 1,
    });
  }
  persistPartnerRestSchedule(ctx, currentPlayer, currentPet, current);
  return current;
}

function reconcilePartnerRestState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  sourceKind: string,
): StoredPartnerRestState {
  return reconcilePartnerRestStateAt(ctx, currentPlayer, currentPet, ctx.timestamp, sourceKind);
}

const personalityLabelDefinitions = Object.freeze(
  pulseglassPersonalityRuleset.axes.map((axis) =>
    Object.freeze({
      axis: axis.key,
      positiveLabelKey: axis.positiveLabelKey,
      positiveDisplayName: axis.positiveDisplayName,
      negativeLabelKey: axis.negativeLabelKey,
      negativeDisplayName: axis.negativeDisplayName,
    }),
  ),
);

const environmentAffinityDefinitions = Object.freeze(
  pulseglassEnvironmentRuleset.affinities.map((affinity) =>
    Object.freeze({
      affinity: affinity.key,
      key: affinity.labelKey,
      displayName: affinity.displayName,
    }),
  ),
);

function requirePlayer(ctx: GameReducerContext): StoredPlayer {
  const currentPlayer = ctx.db.player.identity.find(ctx.sender);
  if (!currentPlayer) {
    reducerError('player.not_registered', 'Register a player profile before using partner care');
  }
  return currentPlayer;
}

function requireActivePet(ctx: GameReducerContext, currentPlayer: StoredPlayer): StoredPet {
  activatePendingDailyRoutineIfDue(ctx, currentPlayer);
  const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
  if (!selection) {
    reducerError('partner.active_missing', 'This player does not have an active partner');
  }
  const currentPet = ctx.db.pet.id.find(selection.petId);
  if (!currentPet || currentPet.playerId.toString() !== currentPlayer.id.toString()) {
    reducerError('partner.not_found', 'The active partner could not be resolved');
  }
  if (currentPet.status !== 'active') {
    reducerError(
      currentPet.status === 'deceased' ? 'partner.deceased' : 'partner.not_raising',
      currentPet.status === 'deceased'
        ? 'This partner is preserved in the Memorial'
        : 'The selected partner is resting in the library',
    );
  }
  assertPartnerNotOnExpedition(ctx, currentPet);
  assertPartnerLifecycleActionAllowed(ctx, currentPlayer, currentPet);
  reconcilePartnerRestState(ctx, currentPlayer, currentPet, 'interactive_command');
  reconcilePartnerInjuryState(ctx, currentPlayer, currentPet);
  return ctx.db.pet.id.find(currentPet.id) ?? currentPet;
}

function libraryMilestoneGrantId(currentPlayer: StoredPlayer, milestoneKey: string): string {
  return `${currentPlayer.id.toString()}:${milestoneKey}`;
}

function libraryRewardClaimId(currentPlayer: StoredPlayer, rewardKey: string): string {
  return `${currentPlayer.id.toString()}:${rewardKey}`;
}

function grantLibraryMilestone(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  milestoneKey: string,
  sourceKind: string,
  sourceRef: string | null,
): void {
  const milestone = pulseglassLibraryRuleset.milestones.find(
    (candidate) => candidate.key === milestoneKey,
  );
  if (!milestone) reducerError('library.milestone.unknown', 'Unknown library capacity milestone');
  const id = libraryMilestoneGrantId(currentPlayer, milestone.key);
  if (ctx.db.playerLibraryMilestoneGrant.id.find(id)) return;
  ctx.db.playerLibraryMilestoneGrant.insert({
    id,
    playerId: currentPlayer.id,
    milestoneKey: milestone.key,
    sourceKind,
    sourceRef: sourceRef ?? undefined,
    grantedAt: ctx.timestamp,
    contentRelease: pulseglassLibraryRuleset.contentRelease,
    rulesetVersion: pulseglassLibraryRuleset.rulesetVersion,
  });
}

function ensureAutomaticLibraryMilestones(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
): void {
  for (const milestone of pulseglassLibraryRuleset.milestones) {
    if (
      milestone.triggerKind === 'tutorial_step' &&
      currentPlayer.tutorialStep >= (milestone.minimumTutorialStep ?? Number.MAX_SAFE_INTEGER)
    ) {
      grantLibraryMilestone(
        ctx,
        currentPlayer,
        milestone.key,
        'tutorial_step',
        `tutorial-step:${currentPlayer.tutorialStep}`,
      );
    }
    if (
      milestone.triggerKind === 'partner_stage' &&
      milestone.stage &&
      Array.from(ctx.db.petFormHistory.playerId.filter(currentPlayer.id)).some(
        (form) => form.stage === milestone.stage,
      )
    ) {
      grantLibraryMilestone(ctx, currentPlayer, milestone.key, 'partner_stage', milestone.stage);
    }
  }
}

function libraryCapacityForPlayer(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
): ReturnType<typeof resolveLibraryCapacity> {
  try {
    return resolveLibraryCapacity(
      pulseglassLibraryRuleset,
      Array.from(ctx.db.playerLibraryMilestoneGrant.playerId.filter(currentPlayer.id)).map(
        (grant) => grant.milestoneKey,
      ),
    );
  } catch (error) {
    if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
    throw error;
  }
}

function currentPartnerCount(ctx: GameReducerContext, currentPlayer: StoredPlayer): number {
  return Array.from(ctx.db.pet.playerId.filter(currentPlayer.id)).filter(
    (candidate) => candidate.status !== 'deceased',
  ).length;
}

function currentRaisingPartners(ctx: GameReducerContext, currentPlayer: StoredPlayer): StoredPet[] {
  return Array.from(ctx.db.pet.playerId.filter(currentPlayer.id))
    .filter((candidate) => candidate.status === 'active')
    .sort(
      (left, right) =>
        Number(left.bornAt.toMillis() - right.bornAt.toMillis()) ||
        left.id.toString().localeCompare(right.id.toString()),
    );
}

function partnerLibraryStorageEligibility(
  ctx: GameReducerContext,
  currentPet: StoredPet,
): ReturnType<typeof assessPartnerLibraryStorageEligibility> {
  return assessPartnerLibraryStorageEligibility({
    stage: currentPet.stage,
    partnerStatus: currentPet.status,
    healthStatus: ctx.db.partnerHealthState.petId.find(currentPet.id)?.status ?? 'healthy',
    injuryStatus: ctx.db.partnerInjuryState.petId.find(currentPet.id)?.status ?? 'healthy',
    mortalityStatus:
      ctx.db.partnerLifecycleState.petId.find(currentPet.id)?.mortalityStatus ?? 'stable',
  });
}

function ensurePartnerTimeFreeze(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerTimeFreeze {
  const existing = ctx.db.partnerTimeFreeze.petId.find(currentPet.id);
  if (existing) return existing;
  const currentForm = openPetFormHistory(ctx.db.petFormHistory.petId.filter(currentPet.id));
  return ctx.db.partnerTimeFreeze.insert({
    petId: currentPet.id,
    playerId: currentPlayer.id,
    frozenAt: currentPet.status === 'resting' ? ctx.timestamp : undefined,
    accumulatedFrozenMilliseconds: 0n,
    formSequence: currentForm?.sequence ?? 0,
    frozenMillisecondsAtFormStart: 0n,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassLibraryRuleset.contentRelease,
    rulesetVersion: pulseglassLibraryRuleset.rulesetVersion,
  });
}

function currentFormFrozenMillisecondsFromRow(
  freeze: StoredPartnerTimeFreeze,
  nowMilliseconds: number,
): number {
  const ongoing = freeze.frozenAt
    ? Math.max(0, nowMilliseconds - Number(freeze.frozenAt.toMillis()))
    : 0;
  return Math.max(
    0,
    Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart) + ongoing,
  );
}

function updateFreezeBaselineForCurrentForm(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  const freeze = ensurePartnerTimeFreeze(ctx, currentPlayer, currentPet);
  const currentForm = openPetFormHistory(ctx.db.petFormHistory.petId.filter(currentPet.id));
  ctx.db.partnerTimeFreeze.petId.update({
    ...freeze,
    formSequence: currentForm?.sequence ?? freeze.formSequence,
    frozenMillisecondsAtFormStart: freeze.accumulatedFrozenMilliseconds,
    updatedAt: ctx.timestamp,
  });
}

function shiftTimestamp(value: Timestamp | undefined, milliseconds: number): Timestamp | undefined {
  return value ? Timestamp.fromDate(new Date(Number(value.toMillis()) + milliseconds)) : undefined;
}

function shiftPartnerFrozenTimers(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  frozenDurationMilliseconds: number,
  options: { readonly shiftHealthAndInjury?: boolean } = {},
): void {
  if (frozenDurationMilliseconds <= 0) return;
  if (options.shiftHealthAndInjury !== false) {
    const health = ctx.db.partnerHealthState.petId.find(currentPet.id);
    if (health) {
      ctx.db.partnerHealthState.petId.update({
        ...health,
        conditionStartedAt: shiftTimestamp(health.conditionStartedAt, frozenDurationMilliseconds),
        treatmentStartedAt: shiftTimestamp(health.treatmentStartedAt, frozenDurationMilliseconds),
        recoveryReadyAt: shiftTimestamp(health.recoveryReadyAt, frozenDurationMilliseconds),
        updatedAt: ctx.timestamp,
      });
    }
    for (const call of ctx.db.partnerHealthCall.petId.filter(currentPet.id)) {
      if (call.status !== 'offered') continue;
      ctx.db.partnerHealthCall.id.update({
        ...call,
        createdAt: shiftTimestamp(call.createdAt, frozenDurationMilliseconds) ?? call.createdAt,
        graceDeadline:
          shiftTimestamp(call.graceDeadline, frozenDurationMilliseconds) ?? call.graceDeadline,
      });
    }
    const injury = ctx.db.partnerInjuryState.petId.find(currentPet.id);
    if (injury) {
      ctx.db.partnerInjuryState.petId.update({
        ...injury,
        startedAt: shiftTimestamp(injury.startedAt, frozenDurationMilliseconds),
        treatmentStartedAt: shiftTimestamp(injury.treatmentStartedAt, frozenDurationMilliseconds),
        recoveryReadyAt: shiftTimestamp(injury.recoveryReadyAt, frozenDurationMilliseconds),
        updatedAt: ctx.timestamp,
      });
    }
    for (const call of ctx.db.partnerInjuryCall.petId.filter(currentPet.id)) {
      if (call.status !== 'offered') continue;
      ctx.db.partnerInjuryCall.id.update({
        ...call,
        createdAt: shiftTimestamp(call.createdAt, frozenDurationMilliseconds) ?? call.createdAt,
        graceDeadline:
          shiftTimestamp(call.graceDeadline, frozenDurationMilliseconds) ?? call.graceDeadline,
      });
    }
  }
  const digestive = ctx.db.partnerDigestiveState.petId.find(currentPet.id);
  if (digestive) {
    ctx.db.partnerDigestiveState.petId.update({
      ...digestive,
      nextWasteAt: shiftTimestamp(digestive.nextWasteAt, frozenDurationMilliseconds),
      updatedAt: ctx.timestamp,
    });
  }
  for (const item of ctx.db.partnerWasteItem.petId.filter(currentPet.id)) {
    if (item.removedAt !== undefined) continue;
    ctx.db.partnerWasteItem.id.update({
      ...item,
      spawnedAt: shiftTimestamp(item.spawnedAt, frozenDurationMilliseconds) ?? item.spawnedAt,
      staleAt: shiftTimestamp(item.staleAt, frozenDurationMilliseconds) ?? item.staleAt,
      decomposingAt:
        shiftTimestamp(item.decomposingAt, frozenDurationMilliseconds) ?? item.decomposingAt,
    });
  }
  for (const call of ctx.db.partnerSanitationCall.petId.filter(currentPet.id)) {
    if (call.status !== 'offered') continue;
    ctx.db.partnerSanitationCall.id.update({
      ...call,
      createdAt: shiftTimestamp(call.createdAt, frozenDurationMilliseconds) ?? call.createdAt,
      graceDeadline:
        shiftTimestamp(call.graceDeadline, frozenDurationMilliseconds) ?? call.graceDeadline,
    });
  }
  for (const call of ctx.db.partnerCareCall.petId.filter(currentPet.id)) {
    if (call.status === 'resolved' || call.status === 'expired') continue;
    ctx.db.partnerCareCall.id.update({
      ...call,
      availableAt: shiftTimestamp(call.availableAt, frozenDurationMilliseconds) ?? call.availableAt,
      graceDeadline:
        shiftTimestamp(call.graceDeadline, frozenDurationMilliseconds) ?? call.graceDeadline,
      activeWindowStartedAt: shiftTimestamp(call.activeWindowStartedAt, frozenDurationMilliseconds),
    });
  }
  const rest = ctx.db.partnerRestState.petId.find(currentPet.id);
  if (rest) {
    ctx.db.partnerRestState.petId.update({
      ...rest,
      stateEnteredAt:
        shiftTimestamp(rest.stateEnteredAt, frozenDurationMilliseconds) ?? rest.stateEnteredAt,
      sleepStartedAt: shiftTimestamp(rest.sleepStartedAt, frozenDurationMilliseconds),
      nextTransitionAt:
        shiftTimestamp(rest.nextTransitionAt, frozenDurationMilliseconds) ?? rest.nextTransitionAt,
      routineOffsetMilliseconds:
        rest.routineOffsetMilliseconds + BigInt(frozenDurationMilliseconds),
      updatedAt: ctx.timestamp,
    });
  }
  const vpet = ctx.db.partnerVPetState.petId.find(currentPet.id);
  if (vpet) {
    ctx.db.partnerVPetState.petId.update({
      ...vpet,
      stableCareStartedAt:
        shiftTimestamp(vpet.stableCareStartedAt, frozenDurationMilliseconds) ??
        vpet.stableCareStartedAt,
      updatedAt: ctx.timestamp,
    });
  }
  for (const session of ctx.db.trainingSession.petId.filter(currentPet.id)) {
    if (session.status !== 'active') continue;
    ctx.db.trainingSession.id.update({
      ...session,
      startedAt: shiftTimestamp(session.startedAt, frozenDurationMilliseconds) ?? session.startedAt,
      expiresAt: shiftTimestamp(session.expiresAt, frozenDurationMilliseconds) ?? session.expiresAt,
    });
  }
  for (const instance of ctx.db.randomEventInstance.petId.filter(currentPet.id)) {
    if (instance.status !== 'offered') continue;
    ctx.db.randomEventInstance.id.update({
      ...instance,
      offeredAt:
        shiftTimestamp(instance.offeredAt, frozenDurationMilliseconds) ?? instance.offeredAt,
      responseDeadline: shiftTimestamp(instance.responseDeadline, frozenDurationMilliseconds),
    });
  }
}

type EvolutionGrowthForm = (typeof pulseglassEvolutionGrowthRuleset.forms)[number];

function evolutionGrowthFormForSpecies(speciesKey: string): EvolutionGrowthForm | undefined {
  return pulseglassEvolutionGrowthRuleset.forms.find(
    (candidate) => candidate.sourceSpeciesKey === speciesKey,
  );
}

function evolutionWindowId(currentPet: StoredPet, formSequence: number): string {
  return `evolution-window:${currentPet.id.toString()}:${formSequence}`;
}

function evolutionScheduleId(currentPet: StoredPet, formSequence: number): string {
  return `evolution-schedule:${currentPet.id.toString()}:${formSequence}`;
}

function evolutionClockSnapshotFromRow(row: StoredPartnerEvolutionClock): EvolutionClockSnapshot {
  return Object.freeze({
    state: row.state as EvolutionClockSnapshot['state'],
    evaluationDueAtMilliseconds: row.evaluationDueAt
      ? Number(row.evaluationDueAt.toMillis())
      : null,
    remainingMilliseconds: Number(row.remainingMilliseconds),
    revision: row.revision,
  });
}

function deletePartnerEvolutionSchedule(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  formSequence: number,
): void {
  const existing = ctx.db.partnerEvolutionSchedule.scheduleKey.find(
    evolutionScheduleId(currentPet, formSequence),
  );
  if (existing) ctx.db.partnerEvolutionSchedule.delete(existing);
}

function persistPartnerEvolutionSchedule(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  clock: StoredPartnerEvolutionClock,
): void {
  deletePartnerEvolutionSchedule(ctx, currentPet, clock.formSequence);
  if (clock.state !== 'growing' || !clock.evaluationDueAt) return;
  ctx.db.partnerEvolutionSchedule.insert({
    scheduledId: 0n,
    scheduledAt: ScheduleAt.time(clock.evaluationDueAt.microsSinceUnixEpoch),
    scheduleKey: evolutionScheduleId(currentPet, clock.formSequence),
    petId: currentPet.id,
    playerId: currentPlayer.id,
    formSequence: clock.formSequence,
    expectedClockRevision: clock.revision,
    scheduledFor: clock.evaluationDueAt,
  });
}

function persistPartnerEvolutionClockSnapshot(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  current: StoredPartnerEvolutionClock | undefined,
  input: {
    readonly formSequence: number;
    readonly sourceSpeciesKey: string;
    readonly sourceStage: string;
    readonly naturalEvolutionAvailable: boolean;
    readonly snapshot: EvolutionClockSnapshot;
  },
): StoredPartnerEvolutionClock {
  const row = {
    petId: currentPet.id,
    playerId: currentPlayer.id,
    formSequence: input.formSequence,
    sourceSpeciesKey: input.sourceSpeciesKey,
    sourceStage: input.sourceStage,
    state: input.snapshot.state,
    evaluationDueAt:
      input.snapshot.evaluationDueAtMilliseconds === null
        ? undefined
        : Timestamp.fromDate(new Date(input.snapshot.evaluationDueAtMilliseconds)),
    remainingMilliseconds: BigInt(input.snapshot.remainingMilliseconds),
    naturalEvolutionAvailable: input.naturalEvolutionAvailable,
    revision: input.snapshot.revision,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassEvolutionGrowthRuleset.contentRelease,
    rulesetVersion: pulseglassEvolutionGrowthRuleset.rulesetVersion,
  };
  return current
    ? ctx.db.partnerEvolutionClock.petId.update(row)
    : ctx.db.partnerEvolutionClock.insert(row);
}

function ensurePartnerEvolutionClock(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  source: 'hatch' | 'evolution' | 'migration_backfill',
): StoredPartnerEvolutionClock {
  const formSequence = currentFormSequence(ctx, currentPet);
  const existing = ctx.db.partnerEvolutionClock.petId.find(currentPet.id);
  const configuredForm = evolutionGrowthFormForSpecies(currentPet.speciesKey);
  const form = configuredForm;
  const activateNewlyEnabledWindow = existing?.state === 'not_applicable' && form?.enabled === true;
  if (
    existing &&
    existing.formSequence === formSequence &&
    existing.sourceSpeciesKey === currentPet.speciesKey &&
    !activateNewlyEnabledWindow
  ) {
    if (existing.state === 'growing') {
      persistPartnerEvolutionSchedule(ctx, currentPlayer, currentPet, existing);
    }
    return existing;
  }
  if (existing) deletePartnerEvolutionSchedule(ctx, currentPet, existing.formSequence);

  const naturalEvolutionAvailable = Boolean(form);
  if (!form?.enabled) {
    return persistPartnerEvolutionClockSnapshot(
      ctx,
      currentPlayer,
      currentPet,
      existing ?? undefined,
      {
        formSequence,
        sourceSpeciesKey: currentPet.speciesKey,
        sourceStage: currentPet.stage,
        naturalEvolutionAvailable,
        snapshot: Object.freeze({
          state: 'not_applicable',
          evaluationDueAtMilliseconds: null,
          remainingMilliseconds: 0,
          revision: (existing?.revision ?? 0) + 1,
        }),
      },
    );
  }

  const growthState = ctx.db.partnerGrowthState.id.find(growthStateId(currentPet, formSequence));
  const freeze = ensurePartnerTimeFreeze(ctx, currentPlayer, currentPet);
  const frozenMilliseconds = currentFormFrozenMillisecondsFromRow(
    freeze,
    Number(ctx.timestamp.toMillis()),
  );
  const canonicalDueAt = calculateEvolutionDueAtMilliseconds({
    enteredAtMilliseconds: Number(currentFormEnteredAt(ctx, currentPet).toMillis()),
    evaluationAfterSeconds: form.evaluationAfterSeconds,
    growthSecondsDelta: growthState?.elapsedSecondsDelta ?? 0,
    frozenMilliseconds,
  });
  const dueAt =
    source === 'migration_backfill'
      ? Math.max(
          canonicalDueAt,
          Number(ctx.timestamp.toMillis()) +
            pulseglassEvolutionGrowthRuleset.migrationGraceSeconds * 1_000,
        )
      : canonicalDueAt;
  const snapshot = createEvolutionClockSnapshot({
    nowMilliseconds: Number(ctx.timestamp.toMillis()),
    dueAtMilliseconds: dueAt,
    paused: currentPet.status === 'resting' && pulseglassEvolutionGrowthRuleset.pauseWhileResting,
    revision: (existing?.revision ?? 0) + 1,
  });
  const clock = persistPartnerEvolutionClockSnapshot(
    ctx,
    currentPlayer,
    currentPet,
    existing ?? undefined,
    {
      formSequence,
      sourceSpeciesKey: currentPet.speciesKey,
      sourceStage: currentPet.stage,
      naturalEvolutionAvailable,
      snapshot,
    },
  );
  persistPartnerEvolutionSchedule(ctx, currentPlayer, currentPet, clock);
  return clock;
}

function pausePartnerEvolutionWindow(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  const current = ensurePartnerEvolutionClock(ctx, currentPlayer, currentPet, 'migration_backfill');
  if (current.state !== 'growing') return;
  const snapshot = pauseEvolutionClock(
    evolutionClockSnapshotFromRow(current),
    Number(ctx.timestamp.toMillis()),
  );
  persistPartnerEvolutionClockSnapshot(ctx, currentPlayer, currentPet, current, {
    formSequence: current.formSequence,
    sourceSpeciesKey: current.sourceSpeciesKey,
    sourceStage: current.sourceStage,
    naturalEvolutionAvailable: current.naturalEvolutionAvailable,
    snapshot,
  });
  deletePartnerEvolutionSchedule(ctx, currentPet, current.formSequence);
}

function resumePartnerEvolutionWindow(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  const current = ensurePartnerEvolutionClock(ctx, currentPlayer, currentPet, 'migration_backfill');
  if (current.state !== 'paused') return;
  const snapshot = resumeEvolutionClock(
    evolutionClockSnapshotFromRow(current),
    Number(ctx.timestamp.toMillis()),
  );
  const resumed = persistPartnerEvolutionClockSnapshot(ctx, currentPlayer, currentPet, current, {
    formSequence: current.formSequence,
    sourceSpeciesKey: current.sourceSpeciesKey,
    sourceStage: current.sourceStage,
    naturalEvolutionAvailable: current.naturalEvolutionAvailable,
    snapshot,
  });
  persistPartnerEvolutionSchedule(ctx, currentPlayer, currentPet, resumed);
}

function digestiveSnapshotFromRow(row: StoredPartnerDigestiveState): PartnerDigestiveSnapshot {
  return Object.freeze({
    digestionUnits: row.digestionUnits,
    pendingWasteCount: row.pendingWasteCount,
    overflowPressure: row.overflowPressure,
    nextWasteSequence: row.nextWasteSequence,
    revision: row.revision,
  });
}

function ensurePartnerDigestiveState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerDigestiveState {
  const existing = ctx.db.partnerDigestiveState.petId.find(currentPet.id);
  if (existing) return existing;
  const initial = createPartnerDigestiveSnapshot();
  return ctx.db.partnerDigestiveState.insert({
    petId: currentPet.id,
    playerId: currentPlayer.id,
    digestionUnits: initial.digestionUnits,
    pendingWasteCount: initial.pendingWasteCount,
    overflowPressure: initial.overflowPressure,
    nextWasteSequence: initial.nextWasteSequence,
    revision: initial.revision,
    nextWasteAt: undefined,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassSanitationRuleset.contentRelease,
    rulesetVersion: pulseglassSanitationRuleset.rulesetVersion,
  });
}

function persistPartnerDigestiveSnapshot(
  ctx: GameReducerContext,
  current: StoredPartnerDigestiveState,
  snapshot: PartnerDigestiveSnapshot,
  nextWasteAt = current.nextWasteAt,
): StoredPartnerDigestiveState {
  return ctx.db.partnerDigestiveState.petId.update({
    ...current,
    digestionUnits: snapshot.digestionUnits,
    pendingWasteCount: snapshot.pendingWasteCount,
    overflowPressure: snapshot.overflowPressure,
    nextWasteSequence: snapshot.nextWasteSequence,
    revision: snapshot.revision,
    nextWasteAt,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassSanitationRuleset.contentRelease,
    rulesetVersion: pulseglassSanitationRuleset.rulesetVersion,
  });
}

function wasteScheduleKey(currentPet: StoredPet): string {
  return `waste-schedule:${currentPet.id.toString()}`;
}

function activeWasteItemsFromDb(db: GameDatabase, currentPet: StoredPet): StoredPartnerWasteItem[] {
  return Array.from(db.partnerWasteItem.petId.filter(currentPet.id)).filter(
    (item) => item.removedAt === undefined,
  );
}

function sanitationSnapshotFromDb(
  db: GameDatabase,
  currentPet: StoredPet,
  atMilliseconds: number,
): SanitationSnapshot {
  const digestive = db.partnerDigestiveState.petId.find(currentPet.id);
  const items = Array.from(db.partnerWasteItem.petId.filter(currentPet.id)).map((item) => ({
    spawnedAt: Number(item.spawnedAt.toMillis()),
    removedAt: item.removedAt ? Number(item.removedAt.toMillis()) : null,
  }));
  return deriveSanitationSnapshot(
    items,
    digestive?.overflowPressure ?? 0,
    atMilliseconds,
    partnerWasteRules,
  );
}

function sanitationAdjustedCareRates(snapshot: SanitationSnapshot): CareElapsedRates {
  const adjust = (rates: CareStatValues): CareStatValues =>
    Object.freeze({
      ...rates,
      hygiene: Math.trunc((rates.hygiene * snapshot.hygieneDecayMultiplierMilli) / 1000),
      mood: rates.mood + snapshot.moodDecayPerHour,
    });
  return Object.freeze({
    awake: adjust(careRates.awake),
    asleep: adjust(careRates.asleep),
  });
}

function calculateCurrentCareFromDb(db: GameDatabase, currentPet: StoredPet, now: Timestamp) {
  const currentPlayer = db.player.id.find(currentPet.playerId);
  const routineRow = currentPlayer ? db.playerDailyRoutine.playerId.find(currentPlayer.id) : null;
  const routine = currentPlayer
    ? routineConfigFromRow(currentPlayer, routineRow)
    : Object.freeze({
        timezone: 'UTC',
        wakeLocalMinute: pulseglassRestRuleset.defaultWakeLocalMinute,
        activeDurationMinutes: pulseglassRestRuleset.activeDurationMinutes,
        restDurationMinutes: pulseglassRestRuleset.restDurationMinutes,
      });
  const rest = db.partnerRestState.petId.find(currentPet.id);
  const forcedRest = partnerForcedRestInterval(rest);
  const routineOffsetMilliseconds = Number(rest?.routineOffsetMilliseconds ?? 0n);
  const from = Number(currentPet.lastStateAt.toMillis());
  const to = Number(now.toMillis());
  const snapshot = Object.freeze({
    satiety: currentPet.satietyMilli,
    energy: currentPet.energyMilli,
    hygiene: currentPet.hygieneMilli,
    mood: currentPet.moodMilli,
    asleep: currentPet.asleep,
  });
  const remainders = Object.freeze({
    satiety: currentPet.satietyRemainder,
    energy: currentPet.energyRemainder,
    hygiene: currentPet.hygieneRemainder,
    mood: currentPet.moodRemainder,
  });
  const pending =
    currentPlayer && routineRow ? pendingRoutineConfig(currentPlayer, routineRow) : null;
  const pendingEffectiveAt = routineRow?.pendingEffectiveAt
    ? Number(routineRow.pendingEffectiveAt.toMillis())
    : null;
  const boundaries = new Set<number>([from, to]);
  const partnerPendingEffectiveAt =
    pendingEffectiveAt === null ? null : pendingEffectiveAt + routineOffsetMilliseconds;
  if (
    partnerPendingEffectiveAt !== null &&
    partnerPendingEffectiveAt > from &&
    partnerPendingEffectiveAt < to
  ) {
    boundaries.add(partnerPendingEffectiveAt);
  }
  for (const item of db.partnerWasteItem.petId.filter(currentPet.id)) {
    const staleAt = Number(item.staleAt.toMillis());
    const decomposingAt = Number(item.decomposingAt.toMillis());
    if (staleAt > from && staleAt < to) boundaries.add(staleAt);
    if (decomposingAt > from && decomposingAt < to) boundaries.add(decomposingAt);
  }
  const timeline = [...boundaries].sort((left, right) => left - right);
  let current = Object.freeze({ snapshot, remainders });
  for (let index = 0; index < timeline.length - 1; index += 1) {
    const segmentFrom = timeline[index]!;
    const segmentTo = timeline[index + 1]!;
    const effectiveRoutine =
      pending && partnerPendingEffectiveAt !== null && segmentFrom >= partnerPendingEffectiveAt
        ? pending
        : routine;
    const sanitation = sanitationSnapshotFromDb(db, currentPet, segmentFrom);
    current = advancePartnerCareAcrossRoutine({
      snapshot: current.snapshot,
      remainders: current.remainders,
      from: segmentFrom - routineOffsetMilliseconds,
      to: segmentTo - routineOffsetMilliseconds,
      rates: sanitationAdjustedCareRates(sanitation),
      routine: effectiveRoutine,
      ...(forcedRest
        ? {
            forcedRest: {
              from: forcedRest.from - routineOffsetMilliseconds,
              to: forcedRest.to - routineOffsetMilliseconds,
            },
          }
        : {}),
    });
  }
  return current;
}

function calculateCurrentCare(ctx: GameReducerContext, currentPet: StoredPet, now: Timestamp) {
  return calculateCurrentCareFromDb(ctx.db, currentPet, now);
}

function persistCurrentCare(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  care: ReturnType<typeof calculateCurrentCare>,
  revisionIncrement: number,
): StoredPet {
  return ctx.db.pet.id.update({
    ...currentPet,
    lastStateAt: ctx.timestamp,
    stateRevision: currentPet.stateRevision + revisionIncrement,
    satietyMilli: care.snapshot.satiety,
    energyMilli: care.snapshot.energy,
    hygieneMilli: care.snapshot.hygiene,
    moodMilli: care.snapshot.mood,
    satietyRemainder: care.remainders.satiety,
    energyRemainder: care.remainders.energy,
    hygieneRemainder: care.remainders.hygiene,
    moodRemainder: care.remainders.mood,
    asleep: care.snapshot.asleep,
  });
}

function deletePartnerWasteSchedule(ctx: GameReducerContext, currentPet: StoredPet): void {
  const existing = ctx.db.partnerWasteSchedule.scheduleKey.find(wasteScheduleKey(currentPet));
  if (existing) ctx.db.partnerWasteSchedule.delete(existing);
}

function wasteAgeScheduleKey(wasteItemId: string, targetFreshness: WasteFreshness): string {
  return `waste-age:${wasteItemId}:${targetFreshness}`;
}

function deleteWasteAgeScheduleForItem(
  ctx: GameReducerContext,
  item: StoredPartnerWasteItem,
): void {
  for (const targetFreshness of ['stale', 'decomposing'] as const) {
    const existing = ctx.db.partnerWasteAgeSchedule.scheduleKey.find(
      wasteAgeScheduleKey(item.id, targetFreshness),
    );
    if (existing) ctx.db.partnerWasteAgeSchedule.delete(existing);
  }
}

function deletePartnerWasteAgeSchedules(ctx: GameReducerContext, currentPet: StoredPet): void {
  for (const schedule of ctx.db.partnerWasteAgeSchedule.petId.filter(currentPet.id)) {
    ctx.db.partnerWasteAgeSchedule.delete(schedule);
  }
}

function scheduleWasteAgeTransition(
  ctx: GameReducerContext,
  item: StoredPartnerWasteItem,
  targetFreshness: Exclude<WasteFreshness, 'fresh'>,
): void {
  if (item.removedAt !== undefined) return;
  const scheduleKey = wasteAgeScheduleKey(item.id, targetFreshness);
  if (ctx.db.partnerWasteAgeSchedule.scheduleKey.find(scheduleKey)) return;
  const scheduledFor = targetFreshness === 'stale' ? item.staleAt : item.decomposingAt;
  ctx.db.partnerWasteAgeSchedule.insert({
    scheduledId: 0n,
    scheduledAt: ScheduleAt.time(scheduledFor.microsSinceUnixEpoch),
    scheduleKey,
    wasteItemId: item.id,
    petId: item.petId,
    playerId: item.playerId,
    targetFreshness,
    scheduledFor,
  });
}

function scheduleNextWasteAgeTransition(
  ctx: GameReducerContext,
  item: StoredPartnerWasteItem,
): void {
  if (item.freshness === 'fresh') {
    scheduleWasteAgeTransition(ctx, item, 'stale');
    return;
  }
  if (item.freshness === 'stale') {
    scheduleWasteAgeTransition(ctx, item, 'decomposing');
  }
}

function schedulePendingPartnerWaste(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  currentState: StoredPartnerDigestiveState,
): StoredPartnerDigestiveState {
  if (currentPet.status !== 'active' || currentState.pendingWasteCount === 0) {
    return currentState;
  }
  const existing = ctx.db.partnerWasteSchedule.scheduleKey.find(wasteScheduleKey(currentPet));
  if (existing) {
    return ctx.db.partnerDigestiveState.petId.update({
      ...currentState,
      nextWasteAt: existing.scheduledFor,
      updatedAt: ctx.timestamp,
    });
  }
  if (currentState.nextWasteAt !== undefined) {
    ctx.db.partnerWasteSchedule.insert({
      scheduledId: 0n,
      scheduledAt: ScheduleAt.time(currentState.nextWasteAt.microsSinceUnixEpoch),
      scheduleKey: wasteScheduleKey(currentPet),
      petId: currentPet.id,
      playerId: currentPlayer.id,
      expectedRevision: currentState.revision,
      scheduledFor: currentState.nextWasteAt,
    });
    return currentState;
  }
  const delaySeconds = wasteSpawnDelaySeconds(ctx.random.integerInRange(0, 999), partnerWasteRules);
  const scheduledFor = Timestamp.fromDate(
    new Date(Number(ctx.timestamp.toMillis()) + delaySeconds * 1000),
  );
  const updated = ctx.db.partnerDigestiveState.petId.update({
    ...currentState,
    nextWasteAt: scheduledFor,
    updatedAt: ctx.timestamp,
  });
  ctx.db.partnerWasteSchedule.insert({
    scheduledId: 0n,
    scheduledAt: ScheduleAt.time(scheduledFor.microsSinceUnixEpoch),
    scheduleKey: wasteScheduleKey(currentPet),
    petId: currentPet.id,
    playerId: currentPlayer.id,
    expectedRevision: updated.revision,
    scheduledFor,
  });
  return updated;
}

function digestionUnitsForFood(foodKey: string): number {
  return (
    pulseglassSanitationRuleset.digestionSources.find((source) => source.foodKey === foodKey)
      ?.digestionUnits ?? 0
  );
}

function applyFoodDigestion(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  foodKey: string,
): void {
  const units = digestionUnitsForFood(foodKey);
  if (units <= 0) return;
  const current = ensurePartnerDigestiveState(ctx, currentPlayer, currentPet);
  const result = applyDigestion(digestiveSnapshotFromRow(current), units, partnerWasteRules);
  const updated = persistPartnerDigestiveSnapshot(ctx, current, result.snapshot);
  schedulePendingPartnerWaste(ctx, currentPlayer, currentPet, updated);
}

function currentSanitationCall(ctx: GameReducerContext, currentPet: StoredPet) {
  return Array.from(ctx.db.partnerSanitationCall.petId.filter(currentPet.id))
    .filter((call) => call.status === 'offered')
    .sort((left, right) => Number(left.createdAt.toMillis() - right.createdAt.toMillis()))[0];
}

function maybeOfferSanitationCall(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  if (currentSanitationCall(ctx, currentPet)) return;
  const sanitation = sanitationSnapshotFromDb(ctx.db, currentPet, Number(ctx.timestamp.toMillis()));
  if (
    sanitation.activeWasteCount < pulseglassSanitationRuleset.careCall.minimumActiveWasteItems &&
    sanitation.state !== 'hazardous'
  ) {
    return;
  }
  const definition = pulseglassSanitationRuleset.careCall;
  const id = `${currentPet.id.toString()}:sanitation-call:${Number(ctx.timestamp.toMillis())}`;
  ctx.db.partnerSanitationCall.insert({
    id,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    status: 'offered',
    displayName: definition.displayName,
    summary: definition.summary,
    createdAt: ctx.timestamp,
    graceDeadline: Timestamp.fromDate(
      new Date(Number(ctx.timestamp.toMillis()) + definition.graceSeconds * 1000),
    ),
    canGenerateCareMistake: definition.canGenerateCareMistake,
    resolvedAt: undefined,
    resolutionCommandId: undefined,
    source: 'waste_accumulation',
    contentRelease: pulseglassSanitationRuleset.contentRelease,
    rulesetVersion: pulseglassSanitationRuleset.rulesetVersion,
  });
}

function resolveSanitationCallForCleaning(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  commandId: string,
): void {
  const call = currentSanitationCall(ctx, currentPet);
  if (!call) return;
  ctx.db.partnerSanitationCall.id.update({
    ...call,
    status: 'resolved',
    resolvedAt: ctx.timestamp,
    resolutionCommandId: commandId.trim().toLowerCase(),
  });
}

function cleanPartnerAndTerrariumWaste(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  commandId: string,
): number {
  const activeItems = activeWasteItemsFromDb(ctx.db, currentPet);
  const digestive = ensurePartnerDigestiveState(ctx, currentPlayer, currentPet);
  const overflowBefore = digestive.overflowPressure;
  for (const item of activeItems) {
    deleteWasteAgeScheduleForItem(ctx, item);
    ctx.db.partnerWasteItem.id.update({
      ...item,
      removedAt: ctx.timestamp,
      removedByCommandId: commandId.trim().toLowerCase(),
    });
  }
  const cleared = clearSanitationPressure(digestiveSnapshotFromRow(digestive));
  persistPartnerDigestiveSnapshot(ctx, digestive, cleared);
  resolveSanitationCallForCleaning(ctx, currentPet, commandId);
  if (activeItems.length > 0 || overflowBefore > 0) {
    ctx.db.partnerWasteEvent.insert({
      id: `${currentPet.id.toString()}:waste-cleaned:${commandId.trim().toLowerCase()}`,
      petId: currentPet.id,
      playerId: currentPlayer.id,
      eventType: 'removed',
      wasteItemId: undefined,
      activeWasteCount: 0,
      overflowPressureBefore: overflowBefore,
      overflowPressureAfter: 0,
      sourceRef: undefined,
      commandId: commandId.trim().toLowerCase(),
      occurredAt: ctx.timestamp,
      contentRelease: pulseglassSanitationRuleset.contentRelease,
      rulesetVersion: pulseglassSanitationRuleset.rulesetVersion,
    });
  }
  return activeItems.length;
}

function commandIdentity(playerId: { toString(): string }, commandId: string): string {
  const normalized = commandId.trim().toLowerCase();
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(normalized)
  ) {
    reducerError('command.invalid_id', 'command_id must be a valid UUID');
  }
  return `${playerId.toString()}:${normalized}`;
}

function commandAlreadyProcessed(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  commandId: string,
  reducerName: string,
): { readonly key: string; readonly duplicate: boolean } {
  const key = commandIdentity(currentPlayer.id, commandId);
  const existing = ctx.db.processedCommand.id.find(key);
  if (!existing) return Object.freeze({ key, duplicate: false });
  if (existing.reducerName !== reducerName) {
    reducerError('command.id_reused', 'This command_id was already used for another action');
  }
  return Object.freeze({ key, duplicate: true });
}

function recordProcessedCommand(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  key: string,
  commandId: string,
  reducerName: string,
  resultRef: string,
): void {
  ctx.db.processedCommand.insert({
    id: key,
    playerId: currentPlayer.id,
    commandId: commandId.trim().toLowerCase(),
    reducerName,
    resultRef,
    processedAt: ctx.timestamp,
  });
  reconcilePlayerJournalState(ctx, currentPlayer);
}

type ContentCombatProfile = (typeof pulseglassCombatRuleset.combatantProfiles)[number];
type CombatProfile = Omit<
  ContentCombatProfile,
  'maximumHealth' | 'attack' | 'defence' | 'speed'
> & {
  readonly maximumHealth: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
};
type CombatTechnique = (typeof pulseglassCombatRuleset.techniques)[number];
type SharedTechnique = (typeof pulseglassSharedTechniqueCatalog.techniques)[number];

function requirePracticeEncounter(encounterKey: string) {
  const encounter = pulseglassCombatRuleset.practiceEncounters.find(
    (candidate) => candidate.key === encounterKey,
  );
  if (!encounter) {
    reducerError('combat.encounter.unknown', 'The requested practice encounter is unavailable');
  }
  return encounter;
}

function requireCombatProfile(profileKey: string): CombatProfile {
  const profile = pulseglassCombatRuleset.combatantProfiles.find(
    (candidate) => candidate.key === profileKey,
  );
  if (!profile) {
    reducerError('combat.profile.missing', 'The combat profile could not be resolved');
  }
  return profile;
}

function requirePartnerCombatProfile(currentPet: StoredPet): CombatProfile {
  const profile = pulseglassCombatRuleset.combatantProfiles.find(
    (candidate) => candidate.speciesKey === currentPet.speciesKey,
  );
  if (!profile) {
    reducerError('combat.partner.ineligible', 'This partner has no practice combat profile');
  }
  return profile;
}

function combatTechnique(techniqueKey: string): CombatTechnique | null {
  return (
    pulseglassCombatRuleset.techniques.find((technique) => technique.key === techniqueKey) ?? null
  );
}

function richCombatTechnique(techniqueKey: string) {
  return (
    pulseglassRichCombatSlice.techniques.find((technique) => technique.key === techniqueKey) ?? null
  );
}

function sharedTechnique(techniqueKey: string): SharedTechnique | null {
  return (
    pulseglassSharedTechniqueCatalog.techniques.find(
      (technique) => technique.key === techniqueKey,
    ) ?? null
  );
}

function sharedTechniqueCompatibilityForSpecies(speciesKey: string) {
  return (
    pulseglassSharedTechniqueCompatibility.find((entry) => entry.speciesKey === speciesKey) ?? null
  );
}

function releasedSharedTechniqueKeys(): Set<string> {
  return new Set(
    pulseglassSharedTechniqueCatalog.techniques
      .filter(
        (technique) =>
          technique.activationState === 'pilot' && combatTechnique(technique.key) !== null,
      )
      .map((technique) => technique.key),
  );
}

function compatibleReleasedSharedTechniqueKeys(speciesKey: string): Set<string> {
  const released = releasedSharedTechniqueKeys();
  const compatibility = sharedTechniqueCompatibilityForSpecies(speciesKey);
  return new Set(
    (compatibility?.techniqueKeys ?? []).filter((techniqueKey) => released.has(techniqueKey)),
  );
}

function richReleasedSharedTechniqueKeys(): Set<string> {
  return new Set(pulseglassSharedRichStatusCatalog.activatedTechniqueKeys);
}

function compatibleRichSharedTechniqueKeys(speciesKey: string): Set<string> {
  const released = richReleasedSharedTechniqueKeys();
  const compatibility = sharedTechniqueCompatibilityForSpecies(speciesKey);
  return new Set(
    (compatibility?.techniqueKeys ?? []).filter((techniqueKey) => released.has(techniqueKey)),
  );
}

function teamReleasedSharedTechniqueKeys(): Set<string> {
  return new Set(pulseglassSharedTeamEffectCatalog.activatedTechniqueKeys);
}

function compatibleTeamSharedTechniqueKeys(speciesKey: string): Set<string> {
  const released = teamReleasedSharedTechniqueKeys();
  const compatibility = sharedTechniqueCompatibilityForSpecies(speciesKey);
  return new Set(
    (compatibility?.techniqueKeys ?? []).filter((techniqueKey) => released.has(techniqueKey)),
  );
}

function primaryTeamTechniqueKey(speciesKey: string): string {
  const compatible = compatibleTeamSharedTechniqueKeys(speciesKey);
  const techniqueKey =
    pulseglassSharedTeamEffectCatalog.activatedTechniqueKeys.find(
      (candidate) =>
        compatible.has(candidate) &&
        pulseglassTeamCombatSlice.techniques.find((technique) => technique.key === candidate)
          ?.targetPattern === 'all_enemies',
    ) ??
    pulseglassSharedTeamEffectCatalog.activatedTechniqueKeys.find((candidate) =>
      compatible.has(candidate),
    );
  if (!techniqueKey) {
    reducerError(
      'combat.team.partner_ineligible',
      'This partner has no compatible bounded-team technique',
    );
  }
  return techniqueKey;
}

function projectileTeamTechniqueKey(speciesKey: string): string | null {
  const compatible = compatibleTeamSharedTechniqueKeys(speciesKey);
  return (
    pulseglassSharedTeamEffectCatalog.activatedTechniqueKeys.find((candidate) => {
      if (!compatible.has(candidate)) return false;
      const technique = pulseglassTeamCombatSlice.techniques.find(
        (entry) => entry.key === candidate,
      );
      return technique?.spatial?.projectileSpeedMilliTilesPerTick !== undefined;
    }) ?? null
  );
}

function teamTechniqueStrategyKeys(
  ctx: GameReducerContext,
  currentPet: StoredPet,
): readonly string[] {
  const compatible = compatibleTeamSharedTechniqueKeys(currentPet.speciesKey);
  const released = teamReleasedSharedTechniqueKeys();
  const loadout = ctx.db.partnerCombatLoadout.petId.find(currentPet.id);
  const configured = loadout
    ? combatStrategySlots(loadout).filter(
        (techniqueKey) => compatible.has(techniqueKey) && released.has(techniqueKey),
      )
    : [];
  const projectile = projectileTeamTechniqueKey(currentPet.speciesKey);
  return Object.freeze(
    Array.from(
      new Set([
        ...configured,
        ...(projectile ? [projectile] : []),
        primaryTeamTechniqueKey(currentPet.speciesKey),
      ]),
    ).slice(0, 4),
  );
}

function eligibleTechniqueKeysForPet(currentPet: StoredPet): Set<string> {
  const profile = requirePartnerCombatProfile(currentPet);
  return new Set([
    ...profile.techniqueKeys,
    ...compatibleReleasedSharedTechniqueKeys(currentPet.speciesKey),
  ]);
}

function ensureSharedTechniqueGrant(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  techniqueKey: string,
  source: 'species_mastery_backfill' | 'account_unlock',
  sourceRef: string,
): void {
  const compatible = compatibleReleasedSharedTechniqueKeys(currentPet.speciesKey);
  const released = releasedSharedTechniqueKeys();
  try {
    validateSharedTechniqueGrant({
      techniqueKey,
      compatibleTechniqueKeys: compatible,
      releasedTechniqueKeys: released,
    });
  } catch (error) {
    reducerError(
      error instanceof Error ? error.message : 'combat.shared_technique.invalid_grant',
      'The shared technique grant is not valid for this partner',
    );
  }

  const unlockId = `${currentPlayer.id.toString()}:${techniqueKey}`;
  if (!ctx.db.playerTechniqueUnlock.id.find(unlockId)) {
    ctx.db.playerTechniqueUnlock.insert({
      id: unlockId,
      playerId: currentPlayer.id,
      techniqueKey,
      source,
      sourceRef,
      unlockedAt: ctx.timestamp,
      contentRelease: pulseglassSharedTechniqueCatalog.contentRelease,
      rulesetVersion: pulseglassSharedTechniqueCatalog.rulesetVersion,
    });
  }

  const knowledgeId = `${currentPet.id.toString()}:${techniqueKey}`;
  if (!ctx.db.partnerTechniqueKnowledge.id.find(knowledgeId)) {
    ctx.db.partnerTechniqueKnowledge.insert({
      id: knowledgeId,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      techniqueKey,
      source,
      sourceRef,
      unlockLevel: undefined,
      learnedAt: ctx.timestamp,
      contentRelease: pulseglassSharedTechniqueCatalog.contentRelease,
      rulesetVersion: pulseglassSharedTechniqueCatalog.rulesetVersion,
    });
  }
}

function ensurePilotSharedTechniqueGrant(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  const compatibility = sharedTechniqueCompatibilityForSpecies(currentPet.speciesKey);
  if (!compatibility) return;
  ensureSharedTechniqueGrant(
    ctx,
    currentPlayer,
    currentPet,
    compatibility.pilotGrantTechniqueKey,
    'species_mastery_backfill',
    `${pulseglassSharedTechniqueCatalog.catalogVersion}:${currentPet.id.toString()}:${currentPet.speciesKey}`,
  );
}

function ensureRichSharedTechniqueGrant(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  techniqueKey: string,
  source: 'species_mastery_backfill' | 'account_unlock',
  sourceRef: string,
): void {
  try {
    validateSharedTechniqueGrant({
      techniqueKey,
      compatibleTechniqueKeys: compatibleRichSharedTechniqueKeys(currentPet.speciesKey),
      releasedTechniqueKeys: richReleasedSharedTechniqueKeys(),
    });
  } catch (error) {
    reducerError(
      error instanceof Error ? error.message : 'combat.v2.invalid_grant',
      'The rich shared-technique grant is not valid for this partner',
    );
  }

  const unlockId = `${currentPlayer.id.toString()}:${techniqueKey}`;
  if (!ctx.db.playerTechniqueUnlock.id.find(unlockId)) {
    ctx.db.playerTechniqueUnlock.insert({
      id: unlockId,
      playerId: currentPlayer.id,
      techniqueKey,
      source,
      sourceRef,
      unlockedAt: ctx.timestamp,
      contentRelease: pulseglassSharedRichStatusCatalog.contentRelease,
      rulesetVersion: pulseglassSharedRichStatusCatalog.rulesetVersion,
    });
  }

  const knowledgeId = `${currentPet.id.toString()}:${techniqueKey}`;
  if (!ctx.db.partnerTechniqueKnowledge.id.find(knowledgeId)) {
    ctx.db.partnerTechniqueKnowledge.insert({
      id: knowledgeId,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      techniqueKey,
      source,
      sourceRef,
      unlockLevel: undefined,
      learnedAt: ctx.timestamp,
      contentRelease: pulseglassSharedRichStatusCatalog.contentRelease,
      rulesetVersion: pulseglassSharedRichStatusCatalog.rulesetVersion,
    });
  }
}

function ensureRichSharedTechniqueGrants(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  for (const techniqueKey of compatibleRichSharedTechniqueKeys(currentPet.speciesKey)) {
    ensureRichSharedTechniqueGrant(
      ctx,
      currentPlayer,
      currentPet,
      techniqueKey,
      'species_mastery_backfill',
      `${pulseglassSharedRichStatusCatalog.catalogVersion}:${currentPet.id.toString()}:${currentPet.speciesKey}`,
    );
  }
}

function ensureTeamSharedTechniqueGrant(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  techniqueKey: string,
): void {
  try {
    validateSharedTechniqueGrant({
      techniqueKey,
      compatibleTechniqueKeys: compatibleTeamSharedTechniqueKeys(currentPet.speciesKey),
      releasedTechniqueKeys: teamReleasedSharedTechniqueKeys(),
    });
  } catch (error) {
    reducerError(
      error instanceof Error ? error.message : 'combat.team.invalid_grant',
      'The bounded-team technique grant is not valid for this partner',
    );
  }

  const sourceRef = `${pulseglassSharedTeamEffectCatalog.catalogVersion}:${currentPet.id.toString()}:${currentPet.speciesKey}`;
  const unlockId = `${currentPlayer.id.toString()}:${techniqueKey}`;
  if (!ctx.db.playerTechniqueUnlock.id.find(unlockId)) {
    ctx.db.playerTechniqueUnlock.insert({
      id: unlockId,
      playerId: currentPlayer.id,
      techniqueKey,
      source: 'species_mastery_backfill',
      sourceRef,
      unlockedAt: ctx.timestamp,
      contentRelease: pulseglassSharedTeamEffectCatalog.contentRelease,
      rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
    });
  }

  const knowledgeId = `${currentPet.id.toString()}:${techniqueKey}`;
  if (!ctx.db.partnerTechniqueKnowledge.id.find(knowledgeId)) {
    ctx.db.partnerTechniqueKnowledge.insert({
      id: knowledgeId,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      techniqueKey,
      source: 'species_mastery_backfill',
      sourceRef,
      unlockLevel: undefined,
      learnedAt: ctx.timestamp,
      contentRelease: pulseglassSharedTeamEffectCatalog.contentRelease,
      rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
    });
  }
}

function materializeOwnedSharedTechniquesForPartner(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  const compatible = compatibleReleasedSharedTechniqueKeys(currentPet.speciesKey);
  for (const unlock of ctx.db.playerTechniqueUnlock.playerId.filter(currentPlayer.id)) {
    if (!compatible.has(unlock.techniqueKey)) continue;
    ensureSharedTechniqueGrant(
      ctx,
      currentPlayer,
      currentPet,
      unlock.techniqueKey,
      'account_unlock',
      unlock.id,
    );
  }
}

function materializeOwnedRichSharedTechniquesForPartner(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  const compatible = compatibleRichSharedTechniqueKeys(currentPet.speciesKey);
  for (const unlock of ctx.db.playerTechniqueUnlock.playerId.filter(currentPlayer.id)) {
    if (!compatible.has(unlock.techniqueKey)) continue;
    ensureRichSharedTechniqueGrant(
      ctx,
      currentPlayer,
      currentPet,
      unlock.techniqueKey,
      'account_unlock',
      unlock.id,
    );
  }
}

function ensureSharedTechniqueStateForPartner(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  if (!sharedTechniqueCompatibilityForSpecies(currentPet.speciesKey)) return;
  ensurePilotSharedTechniqueGrant(ctx, currentPlayer, currentPet);
  ensureRichSharedTechniqueGrants(ctx, currentPlayer, currentPet);
  materializeOwnedSharedTechniquesForPartner(ctx, currentPlayer, currentPet);
  materializeOwnedRichSharedTechniquesForPartner(ctx, currentPlayer, currentPet);
}

function incompatibleCombatLoadoutTechniqueKeys(
  currentPet: StoredPet,
  loadout: StoredPartnerCombatLoadout,
  knownTechniqueKeys: ReadonlySet<string>,
): string[] {
  const eligible = eligibleTechniqueKeysForPet(currentPet);
  return combatLoadoutSlots(loadout).filter(
    (techniqueKey) =>
      !knownTechniqueKeys.has(techniqueKey) ||
      !eligible.has(techniqueKey) ||
      combatTechnique(techniqueKey) === null,
  );
}

function speciesPublicDisplayName(speciesKey: string): string {
  if (speciesKey === blinkseedPollenPolicy.fromSpeciesKey) {
    return blinkseedPollenPolicy.fromDisplayName;
  }
  if (speciesKey === blinkseedPollenPolicy.targetSpeciesKey) {
    return blinkseedPollenPolicy.targetDisplayName;
  }
  if (speciesKey === pollenCinderlynPolicy.targetSpeciesKey) {
    return pollenCinderlynPolicy.targetDisplayName;
  }
  if (speciesKey === pollenMirebitPolicy.targetSpeciesKey) {
    return pollenMirebitPolicy.targetDisplayName;
  }
  if (speciesKey === cinderlynRampartuskPolicy.targetSpeciesKey) {
    return cinderlynRampartuskPolicy.targetDisplayName;
  }
  if (speciesKey === cinderlynPatchmirePolicy.targetSpeciesKey) {
    return cinderlynPatchmirePolicy.targetDisplayName;
  }
  if (speciesKey === mirebitTidecoilPolicy.targetSpeciesKey) {
    return mirebitTidecoilPolicy.targetDisplayName;
  }
  if (speciesKey === cinderlynVeilwingPolicy.targetSpeciesKey) {
    return cinderlynVeilwingPolicy.targetDisplayName;
  }
  if (speciesKey === cinderlynKilnkinPolicy.targetSpeciesKey) {
    return cinderlynKilnkinPolicy.targetDisplayName;
  }
  if (speciesKey === cinderlynGravemawPolicy.targetSpeciesKey) {
    return cinderlynGravemawPolicy.targetDisplayName;
  }
  if (speciesKey === mirebitSkyribbonPolicy.targetSpeciesKey) {
    return mirebitSkyribbonPolicy.targetDisplayName;
  }
  if (speciesKey === rampartuskBastioraPolicy.targetSpeciesKey) {
    return rampartuskBastioraPolicy.targetDisplayName;
  }
  if (speciesKey === gravemawKernoxPolicy.targetSpeciesKey) {
    return gravemawKernoxPolicy.targetDisplayName;
  }
  if (speciesKey === patchmireHearthloomPolicy.targetSpeciesKey) {
    return patchmireHearthloomPolicy.targetDisplayName;
  }
  if (speciesKey === bastioraAuralithSovereignPolicy.targetSpeciesKey) {
    return bastioraAuralithSovereignPolicy.targetDisplayName;
  }
  if (speciesKey === kernoxKinetarchPolicy.targetSpeciesKey) {
    return kernoxKinetarchPolicy.targetDisplayName;
  }
  return speciesKey.replace('species.', '');
}

function combatLoadoutSlots(loadout: StoredPartnerCombatLoadout): string[] {
  return [loadout.slotOne, loadout.slotTwo, loadout.slotThree, loadout.slotFour].filter(
    (value): value is string => value !== undefined,
  );
}

function combatStrategySlots(loadout: StoredPartnerCombatLoadout): string[] {
  return [
    loadout.strategyOne,
    loadout.strategyTwo,
    loadout.strategyThree,
    loadout.strategyFour,
  ].filter((value): value is string => value !== undefined);
}

function ensurePartnerCombatState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  source: 'evolution' | 'migration_backfill',
  sourceRef?: string,
): StoredPartnerCombatLoadout | null {
  const profile = pulseglassCombatRuleset.combatantProfiles.find(
    (candidate) => candidate.speciesKey === currentPet.speciesKey,
  );
  if (!profile) return null;
  ensureSharedTechniqueStateForPartner(ctx, currentPlayer, currentPet);

  const currentForm = openPetFormHistory(ctx.db.petFormHistory.petId.filter(currentPet.id));
  const inheritanceRouteKey = sourceRef ?? currentForm?.enteredViaRouteKey;
  const routeTechniqueInheritance =
    'routeTechniqueInheritance' in profile ? profile.routeTechniqueInheritance : undefined;
  const inheritedTechniqueKeys: readonly string[] =
    routeTechniqueInheritance?.find((inheritance) => inheritance.routeKey === inheritanceRouteKey)
      ?.techniqueKeys ?? [];
  const initialTechniqueKeys = Array.from(
    new Set<string>([...profile.initialTechniqueKeys, ...inheritedTechniqueKeys]),
  );

  for (const techniqueKey of initialTechniqueKeys) {
    const id = `${currentPet.id.toString()}:${techniqueKey}`;
    if (ctx.db.partnerTechniqueKnowledge.id.find(id)) continue;
    ctx.db.partnerTechniqueKnowledge.insert({
      id,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      techniqueKey,
      source,
      sourceRef,
      unlockLevel: undefined,
      learnedAt: ctx.timestamp,
      contentRelease: pulseglassCombatRuleset.contentRelease,
      rulesetVersion: pulseglassCombatRuleset.rulesetVersion,
    });
  }

  const existing = ctx.db.partnerCombatLoadout.petId.find(currentPet.id);
  const slots = [...initialTechniqueKeys].slice(0, 4);
  const strategy = [...profile.strategyTechniqueKeys, ...inheritedTechniqueKeys]
    .filter((techniqueKey) => slots.includes(techniqueKey))
    .slice(0, 4);
  if (existing) {
    const eligibleTechniqueKeys = eligibleTechniqueKeysForPet(currentPet);
    const validExistingSlots = combatLoadoutSlots(existing).every((techniqueKey) =>
      eligibleTechniqueKeys.has(techniqueKey),
    );
    const preservesRouteInheritance = inheritedTechniqueKeys.every((techniqueKey) =>
      combatLoadoutSlots(existing).includes(techniqueKey),
    );
    if (validExistingSlots && preservesRouteInheritance) return existing;
    const dormantSharedTechniqueKeys = combatLoadoutSlots(existing).filter(
      (techniqueKey) =>
        techniqueKey.startsWith('technique.shared.') && !eligibleTechniqueKeys.has(techniqueKey),
    );
    if (source === 'migration_backfill' && dormantSharedTechniqueKeys.length > 0) return existing;
    return ctx.db.partnerCombatLoadout.petId.update({
      ...existing,
      revision: existing.revision + 1,
      slotOne: slots[0],
      slotTwo: slots[1],
      slotThree: slots[2],
      slotFour: slots[3],
      strategyOne: strategy[0],
      strategyTwo: strategy[1],
      strategyThree: strategy[2],
      strategyFour: strategy[3],
      updatedAt: ctx.timestamp,
      contentRelease: pulseglassCombatRuleset.contentRelease,
      rulesetVersion: pulseglassCombatRuleset.rulesetVersion,
    });
  }
  return ctx.db.partnerCombatLoadout.insert({
    petId: currentPet.id,
    playerId: currentPlayer.id,
    revision: 0,
    slotOne: slots[0],
    slotTwo: slots[1],
    slotThree: slots[2],
    slotFour: slots[3],
    strategyOne: strategy[0],
    strategyTwo: strategy[1],
    strategyThree: strategy[2],
    strategyFour: strategy[3],
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassCombatRuleset.contentRelease,
    rulesetVersion: pulseglassCombatRuleset.rulesetVersion,
  });
}

function validateCombatLoadoutUpdate(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  slots: readonly (string | undefined)[],
  strategy: readonly (string | undefined)[],
): ReturnType<typeof validateCombatLoadout> {
  const equipped = slots.filter((value): value is string => value !== undefined);
  const orderedStrategy = strategy.filter((value): value is string => value !== undefined);
  const eligible = eligibleTechniqueKeysForPet(currentPet);
  const known = new Set(
    Array.from(ctx.db.partnerTechniqueKnowledge.petId.filter(currentPet.id)).map(
      (entry) => entry.techniqueKey,
    ),
  );
  try {
    return validateCombatLoadout({
      equippedTechniqueKeys: equipped,
      strategyTechniqueKeys: orderedStrategy,
      knownTechniqueKeys: known,
      eligibleTechniqueKeys: new Set(
        [...eligible].filter((techniqueKey) => combatTechnique(techniqueKey) !== null),
      ),
      maximumSlots: 4,
    });
  } catch (error) {
    if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
    throw error;
  }
}

function combatantSnapshot(
  profile: CombatProfile,
  combatantId: string,
  side: 'player' | 'opponent',
  techniqueKeys: readonly string[] = profile.techniqueKeys,
  strategyTechniqueKeys: readonly string[] = profile.strategyTechniqueKeys,
): CombatantSnapshot {
  const trainedProfile = profile as CombatProfile & {
    readonly accuracyBonusBasisPoints?: number;
    readonly statusChanceBonusBasisPoints?: number;
    readonly statusResistanceBasisPoints?: number;
  };
  return Object.freeze({
    combatantId,
    side,
    speciesKey: profile.speciesKey ?? 'practice.signal_droid',
    displayName: profile.displayName,
    maximumHealth: profile.maximumHealth,
    attack: profile.attack,
    defence: profile.defence,
    speed: profile.speed,
    ...(trainedProfile.accuracyBonusBasisPoints === undefined
      ? {}
      : { accuracyBonusBasisPoints: trainedProfile.accuracyBonusBasisPoints }),
    techniqueKeys,
    strategyTechniqueKeys,
  });
}

function practiceBattleSeed(ctx: GameReducerContext): number {
  const high = ctx.random.integerInRange(0, 0xffff);
  const low = ctx.random.integerInRange(0, 0xffff);
  return high * 0x1_0000 + low;
}

function eventRound(event: BattleEvent): number | undefined {
  return 'round' in event ? event.round : undefined;
}

function richEventRound(event: RichCombatEvent): number | undefined {
  return 'round' in event ? event.round : undefined;
}

function teamEventRound(event: TeamBattleEvent): number | undefined {
  return 'round' in event ? event.round : undefined;
}

function richCombatantSnapshot(
  profile: CombatProfile,
  combatantId: string,
  side: 'player' | 'opponent',
  techniqueKey: string,
): RichBattleCombatantState {
  const trainedProfile = profile as CombatProfile & {
    readonly accuracyBonusBasisPoints?: number;
    readonly statusChanceBonusBasisPoints?: number;
    readonly statusResistanceBasisPoints?: number;
  };
  return Object.freeze({
    combatantId,
    side,
    maximumHealth: profile.maximumHealth,
    health: profile.maximumHealth,
    energy: pulseglassCombatRuleset.initialEnergy,
    barrier: 0,
    attack: profile.attack,
    defence: profile.defence,
    speed: profile.speed,
    ...(trainedProfile.accuracyBonusBasisPoints === undefined
      ? {}
      : { accuracyBonusBasisPoints: trainedProfile.accuracyBonusBasisPoints }),
    ...(trainedProfile.statusChanceBonusBasisPoints === undefined
      ? {}
      : { statusChanceBonusBasisPoints: trainedProfile.statusChanceBonusBasisPoints }),
    ...(trainedProfile.statusResistanceBasisPoints === undefined
      ? {}
      : { statusResistanceBasisPoints: trainedProfile.statusResistanceBasisPoints }),
    statuses: Object.freeze([]),
    modifiers: Object.freeze([]),
    techniqueKeys: Object.freeze([techniqueKey]),
    strategyTechniqueKeys: Object.freeze([techniqueKey]),
  });
}

function teamPartnerCombatantSnapshot(
  profile: CombatProfile,
  currentPet: StoredPet,
  side: 'alpha' | 'beta',
  techniqueKeys: readonly string[],
  tacticKey: TeamTacticKey,
  deploymentSlot: TeamDeploymentSlotKey,
  targetPreference: TeamTargetPreference,
): TeamCombatantInput {
  const trainedProfile = profile as CombatProfile & {
    readonly accuracyBonusBasisPoints?: number;
    readonly statusChanceBonusBasisPoints?: number;
    readonly statusResistanceBasisPoints?: number;
  };
  const capabilityProfile = profile.speciesKey
    ? pulseglassSpeciesTechniqueCapabilities.profiles.find(
        (candidate) => candidate.speciesKey === profile.speciesKey,
      )
    : undefined;
  return Object.freeze({
    combatantId: `pet:${currentPet.id.toString()}:team`,
    side,
    partyId: currentPet.playerId.toString(),
    tacticKey,
    behaviorProfileKey: capabilityProfile?.behaviorProfileKey ?? 'balanced',
    deploymentSlot,
    displayName: currentPet.nickname ?? profile.displayName,
    maximumHealth: profile.maximumHealth,
    health: profile.maximumHealth,
    energy: pulseglassCombatRuleset.initialEnergy,
    barrier: 0,
    attack: profile.attack,
    defence: profile.defence,
    speed: profile.speed,
    massMilliUnits: capabilityProfile?.combatMassMilliUnits ?? 1000,
    ...(trainedProfile.accuracyBonusBasisPoints === undefined
      ? {}
      : { accuracyBonusBasisPoints: trainedProfile.accuracyBonusBasisPoints }),
    ...(trainedProfile.statusChanceBonusBasisPoints === undefined
      ? {}
      : { statusChanceBonusBasisPoints: trainedProfile.statusChanceBonusBasisPoints }),
    ...(trainedProfile.statusResistanceBasisPoints === undefined
      ? {}
      : { statusResistanceBasisPoints: trainedProfile.statusResistanceBasisPoints }),
    capabilities: Object.freeze(
      capabilityProfile
        ? [...capabilityProfile.affinities, ...capabilityProfile.anatomy].sort()
        : [],
    ),
    statuses: Object.freeze([]),
    techniqueKeys: Object.freeze([...techniqueKeys]),
    strategy: Object.freeze(
      techniqueKeys.map((techniqueKey) => Object.freeze({ techniqueKey, targetPreference })),
    ),
  });
}

function teamComputerCombatantSnapshot(
  profile: CombatProfile,
  index: number,
  techniqueKey: string,
): TeamCombatantInput {
  const ordinal = String(index + 1).padStart(2, '0');
  return Object.freeze({
    combatantId: `computer:signal_drone:${ordinal}`,
    side: 'beta',
    partyId: 'encounter:signal-drone',
    behaviorProfileKey: 'bruiser',
    displayName: `Signal Drone ${ordinal}`,
    maximumHealth: profile.maximumHealth,
    health: profile.maximumHealth,
    energy: pulseglassCombatRuleset.initialEnergy,
    barrier: 0,
    attack: profile.attack,
    defence: profile.defence,
    speed: Math.max(1, profile.speed - index),
    massMilliUnits: 1000,
    statuses: Object.freeze([]),
    techniqueKeys: Object.freeze([techniqueKey]),
    strategy: Object.freeze([
      Object.freeze({ techniqueKey, targetPreference: 'lowest_health' as const }),
    ]),
  });
}

function requireTeamTacticKey(value: string): TeamTacticKey {
  if (!isTeamTacticKey(value)) {
    reducerError('combat.team.tactic_unknown', 'Choose a supported predefined team tactic');
  }
  return value;
}

function preparePlayerTeamEntries(
  ctx: GameReducerContext,
  owner: StoredPlayer,
  petIds: readonly StoredPet['id'][],
  side: 'alpha' | 'beta',
  tacticKey: TeamTacticKey,
  deploymentSlots: readonly string[],
  mode: 'pvp' | 'pve',
  targetPreferenceOverrides: ReadonlyMap<string, TeamTargetPreference> = new Map(),
) {
  if (
    petIds.length === 0 ||
    petIds.length > pulseglassTeamCombatSlice.rules.maximumPlayerCombatantsPerTeam
  ) {
    reducerError(
      'combat.team.player_roster_invalid',
      `Select between 1 and ${pulseglassTeamCombatSlice.rules.maximumPlayerCombatantsPerTeam} raising partners`,
    );
  }
  const normalizedPetIds = [...petIds].sort((left, right) =>
    left.toString().localeCompare(right.toString()),
  );
  if (new Set(normalizedPetIds.map((petId) => petId.toString())).size !== normalizedPetIds.length) {
    reducerError(
      'combat.team.player_roster_duplicate',
      'A partner can occupy only one roster slot',
    );
  }
  if (deploymentSlots.length !== petIds.length) {
    reducerError(
      'combat.team.deployment_invalid',
      'Each selected partner requires exactly one deployment slot',
    );
  }
  const deploymentSlotByPetId = new Map<string, TeamDeploymentSlotKey>();
  petIds.forEach((petId, index) => {
    const deploymentSlot = deploymentSlots[index];
    if (!deploymentSlot || !isTeamDeploymentSlotKey(deploymentSlot)) {
      reducerError(
        'combat.team.deployment_slot_unknown',
        'Deployment slots must belong to the predefined 4x2 formation',
      );
    }
    deploymentSlotByPetId.set(petId.toString(), deploymentSlot);
  });
  if (new Set(deploymentSlots).size !== deploymentSlots.length) {
    reducerError(
      'combat.team.deployment_slot_duplicate',
      'Two partners cannot occupy the same deployment slot',
    );
  }
  return Object.freeze(
    normalizedPetIds.map((petId, index) => {
      const currentPet = ctx.db.pet.id.find(petId);
      if (!currentPet || currentPet.playerId.toString() !== owner.id.toString()) {
        reducerError(
          'combat.team.partner_not_found',
          'A selected partner does not belong to this player',
        );
      }
      if (currentPet.status !== 'active') {
        reducerError(
          'combat.team.partner_not_raising',
          'Every selected partner must occupy a raising slot',
        );
      }
      const freeze = ensurePartnerTimeFreeze(ctx, owner, currentPet);
      if (freeze.frozenAt) {
        reducerError('combat.team.partner_frozen', 'A resting partner cannot enter team combat');
      }
      assertHealthActionAllowedForPet(ctx, owner, currentPet, 'battle');
      if (mode === 'pvp') {
        assertInjuryActionAllowedForPet(ctx, owner, currentPet, 'battle_pvp');
      }
      ensureSharedTechniqueStateForPartner(ctx, owner, currentPet);
      const profile = permanentWoundAdjustedProfile(
        ctx,
        currentPet,
        requirePartnerCombatProfile(currentPet),
      );
      const techniqueKeys = teamTechniqueStrategyKeys(ctx, currentPet);
      for (const techniqueKey of techniqueKeys) {
        ensureTeamSharedTechniqueGrant(ctx, owner, currentPet, techniqueKey);
      }
      const deploymentSlot = deploymentSlotByPetId.get(currentPet.id.toString());
      if (!deploymentSlot) {
        reducerError(
          'combat.team.deployment_invalid',
          'A selected partner is missing its deployment slot',
        );
      }
      const targetPreference =
        targetPreferenceOverrides.get(currentPet.id.toString()) ??
        teamTargetPreferenceForTactic(tacticKey, index);
      return Object.freeze({
        currentPet,
        profile,
        techniqueKeys,
        ordinal: index,
        snapshot: teamPartnerCombatantSnapshot(
          profile,
          currentPet,
          side,
          techniqueKeys,
          tacticKey,
          deploymentSlot,
          targetPreference,
        ),
      });
    }),
  );
}

function dungeonProgressId(currentPlayer: StoredPlayer, dungeonKey: string): string {
  return `${currentPlayer.id.toString()}:${dungeonKey}`;
}

function dungeonProgressFor(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  dungeonKey: string,
): StoredPlayerDungeonProgress | null {
  return ctx.db.playerDungeonProgress.id.find(dungeonProgressId(currentPlayer, dungeonKey)) ?? null;
}

function dungeonUnlockedForPlayer(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  dungeonKey: string,
): boolean {
  const dungeon = requireDungeonDefinition(dungeonKey);
  if (!dungeon.unlockDungeonKey) return true;
  return (
    dungeonProgressFor(ctx, currentPlayer, dungeon.unlockDungeonKey)?.firstClearCompleted === true
  );
}

function ensureDungeonProgress(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  dungeonKey: string,
): StoredPlayerDungeonProgress {
  const existing = dungeonProgressFor(ctx, currentPlayer, dungeonKey);
  if (existing) return existing;
  return ctx.db.playerDungeonProgress.insert({
    id: dungeonProgressId(currentPlayer, dungeonKey),
    playerId: currentPlayer.id,
    dungeonKey,
    status: 'ready',
    attemptNumber: 1,
    nextFloorOrdinal: 1,
    highestFloorCompleted: 0,
    clearCount: 0,
    firstClearCompleted: false,
    rebuildReadyAt: undefined,
    lastBattleId: undefined,
    updatedAt: ctx.timestamp,
    contentRelease: DUNGEON_CONTENT_RELEASE,
    rulesetVersion: DUNGEON_RULESET_VERSION,
  });
}

function reconcileDungeonProgressForEntry(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  dungeonKey: string,
): StoredPlayerDungeonProgress {
  const current = ensureDungeonProgress(ctx, currentPlayer, dungeonKey);
  if (
    current.status !== 'rebuilding' ||
    !current.rebuildReadyAt ||
    Number(current.rebuildReadyAt.toMillis()) > Number(ctx.timestamp.toMillis())
  ) {
    return current;
  }
  return ctx.db.playerDungeonProgress.id.update({
    ...current,
    status: 'ready',
    attemptNumber: current.attemptNumber + 1,
    nextFloorOrdinal: 1,
    highestFloorCompleted: 0,
    rebuildReadyAt: undefined,
    updatedAt: ctx.timestamp,
  });
}

function dungeonEnemyCombatantSnapshot(
  dungeonKey: string,
  floorOrdinal: number,
  enemy: DungeonEnemyDefinition,
  index: number,
): TeamCombatantInput {
  const ordinal = String(index + 1).padStart(2, '0');
  const combatantId = `dungeon:${dungeonKey}:floor:${floorOrdinal}:enemy:${ordinal}`;
  return Object.freeze({
    combatantId,
    side: 'beta',
    partyId: `dungeon:${dungeonKey}:floor:${floorOrdinal}`,
    behaviorProfileKey: enemy.behaviorProfileKey,
    displayName: `${enemy.displayName}${enemy.boss ? ' · Boss' : ` ${ordinal}`}`,
    maximumHealth: enemy.maximumHealth,
    health: enemy.maximumHealth,
    energy: pulseglassCombatRuleset.initialEnergy,
    barrier: 0,
    attack: enemy.attack,
    defence: enemy.defence,
    speed: Math.max(1, enemy.speed - index),
    massMilliUnits: enemy.massMilliUnits,
    capabilities: Object.freeze([enemy.fieldFauna ? 'field_fauna' : 'training_construct']),
    statuses: Object.freeze([]),
    techniqueKeys: Object.freeze([...enemy.techniqueKeys]),
    strategy: Object.freeze(
      enemy.techniqueKeys.map((techniqueKey) =>
        Object.freeze({ techniqueKey, targetPreference: enemy.targetPreference }),
      ),
    ),
  });
}

function dungeonMaterialRewardAmount(
  reward: DungeonRewardDefinition,
  materialKind: DungeonMaterialKind,
): number {
  return reward.materials
    .filter((entry) => entry.materialKind === materialKind)
    .reduce((total, entry) => total + entry.amount, 0);
}

function awardDungeonPartnerExperience(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  input: {
    readonly battleId: string;
    readonly dungeonKey: string;
    readonly dungeonDisplayName: string;
    readonly experienceDelta: number;
  },
): void {
  if (input.experienceDelta <= 0) return;
  const eventId = `${input.battleId}:dungeon-progression:${currentPet.id.toString()}`;
  if (ctx.db.partnerProgressionEvent.id.find(eventId)) return;
  const current = ensurePartnerProgressionState(ctx, currentPlayer, currentPet);
  const before = resolvePartnerProgression(current.experience, pulseglassProgressionRuleset.levels);
  let after: ReturnType<typeof applyPartnerExperience>;
  try {
    after = applyPartnerExperience({
      currentExperience: current.experience,
      experienceDelta: input.experienceDelta,
      levels: pulseglassProgressionRuleset.levels,
    });
  } catch (error) {
    if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
    throw error;
  }
  const nextRevision = current.revision + 1;
  ctx.db.partnerProgressionState.petId.update({
    ...current,
    revision: nextRevision,
    experience: after.experience,
    level: after.level,
    updatedAt: ctx.timestamp,
  });
  ctx.db.partnerProgressionEvent.insert({
    id: eventId,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    sourceKind: 'dungeon',
    sourceRef: input.battleId,
    rewardKey: input.dungeonKey,
    rewardDisplayName: input.dungeonDisplayName,
    experienceDelta: input.experienceDelta,
    experienceBefore: before.experience,
    experienceAfter: after.experience,
    levelBefore: before.level,
    levelAfter: after.level,
    revisionBefore: current.revision,
    revisionAfter: nextRevision,
    occurredAt: ctx.timestamp,
    contentRelease: DUNGEON_CONTENT_RELEASE,
    rulesetVersion: DUNGEON_RULESET_VERSION,
  });
  for (const unlock of resolveNewTechniqueUnlocks(
    currentPet.speciesKey,
    before.level,
    after.level,
    pulseglassProgressionRuleset.techniqueUnlocks,
  )) {
    learnProgressionTechnique(ctx, currentPlayer, currentPet, unlock, 'level_unlock', eventId);
  }
}

function awardDungeonRewards(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  dungeon: ReturnType<typeof requireDungeonDefinition>,
  reward: DungeonRewardDefinition,
  clearCount: number,
  firstClear: boolean,
  battleId: string,
  playerEntries: readonly ReturnType<typeof preparePlayerTeamEntries>[number][],
): void {
  const claimId = `${currentPlayer.id.toString()}:${dungeon.key}:clear:${clearCount}`;
  if (ctx.db.dungeonRewardClaim.id.find(claimId)) return;
  const wallet = ensurePlayerExpeditionWallet(ctx, currentPlayer);
  const organicMatter = dungeonMaterialRewardAmount(reward, 'organic_matter');
  const mineralFragments = dungeonMaterialRewardAmount(reward, 'mineral_fragments');
  const salvagedComponents = dungeonMaterialRewardAmount(reward, 'salvaged_components');
  const medicinalSamples = dungeonMaterialRewardAmount(reward, 'medicinal_samples');
  const livingCultures = dungeonMaterialRewardAmount(reward, 'living_cultures');
  const anomalousResidue = dungeonMaterialRewardAmount(reward, 'anomalous_residue');
  ctx.db.playerExpeditionWallet.playerId.update({
    ...wallet,
    revision: wallet.revision + 1,
    currency: wallet.currency + reward.currency,
    organicMatter: wallet.organicMatter + organicMatter,
    mineralFragments: wallet.mineralFragments + mineralFragments,
    salvagedComponents: wallet.salvagedComponents + salvagedComponents,
    medicinalSamples: wallet.medicinalSamples + medicinalSamples,
    livingCultures: wallet.livingCultures + livingCultures,
    anomalousResidue: wallet.anomalousResidue + anomalousResidue,
    updatedAt: ctx.timestamp,
  });
  const experiencePerPartner = Math.max(
    1,
    Math.floor(reward.partnerExperience / Math.max(1, playerEntries.length)),
  );
  for (const entry of playerEntries) {
    awardDungeonPartnerExperience(ctx, currentPlayer, entry.currentPet, {
      battleId,
      dungeonKey: dungeon.key,
      dungeonDisplayName: dungeon.displayName,
      experienceDelta: experiencePerPartner,
    });
  }
  ctx.db.dungeonRewardClaim.insert({
    id: claimId,
    playerId: currentPlayer.id,
    dungeonKey: dungeon.key,
    clearCount,
    firstClear,
    battleId,
    currency: reward.currency,
    partnerExperience: reward.partnerExperience,
    organicMatter,
    mineralFragments,
    salvagedComponents,
    medicinalSamples,
    livingCultures,
    anomalousResidue,
    awardedAt: ctx.timestamp,
    contentRelease: DUNGEON_CONTENT_RELEASE,
    rulesetVersion: DUNGEON_RULESET_VERSION,
  });
}

function tacticFromStoredTeamRoster(roster: readonly TeamCombatantInput[]): TeamTacticKey {
  const explicitTactics = Array.from(
    new Set(
      roster
        .map((combatant) => combatant.tacticKey)
        .filter(
          (tactic): tactic is TeamTacticKey => tactic !== undefined && isTeamTacticKey(tactic),
        ),
    ),
  );
  if (explicitTactics.length === 1) return explicitTactics[0]!;
  const preferences = roster
    .map((combatant) => combatant.strategy[0]?.targetPreference)
    .filter((preference): preference is TeamTargetPreference => preference !== undefined);
  if (
    preferences.length === roster.length &&
    preferences.every((value) => value === 'lowest_health')
  ) {
    return 'focus_fire';
  }
  if (
    preferences.length === roster.length &&
    preferences.every((value) => value === 'highest_health')
  ) {
    return 'break_frontline';
  }
  if (preferences.length === roster.length && preferences.every((value) => value === 'lowest_id')) {
    return 'controlled_advance';
  }
  return 'balanced';
}

function targetPreferenceOverridesFromStoredTeamRoster(
  petIds: readonly StoredPet['id'][],
  roster: readonly TeamCombatantInput[],
): ReadonlyMap<string, TeamTargetPreference> {
  const allowed: readonly TeamTargetPreference[] = ['lowest_health', 'highest_health', 'lowest_id'];
  const overrides = new Map<string, TeamTargetPreference>();
  for (const petId of petIds) {
    const combatantId = `pet:${petId.toString()}:team`;
    const preference = roster.find((entry) => entry.combatantId === combatantId)?.strategy[0]
      ?.targetPreference;
    if (!preference || !allowed.includes(preference)) {
      reducerError(
        'combat.team.challenge_roster_invalid',
        'The stored challenge roster contains an invalid targeting strategy',
      );
    }
    overrides.set(petId.toString(), preference);
  }
  return overrides;
}

function deploymentSlotsFromStoredTeamRoster(
  petIds: readonly StoredPet['id'][],
  roster: readonly TeamCombatantInput[],
): readonly TeamDeploymentSlotKey[] {
  const used = new Set<TeamDeploymentSlotKey>();
  return Object.freeze(
    petIds.map((petId, index) => {
      const combatantId = `pet:${petId.toString()}:team`;
      const storedSlot = roster.find((entry) => entry.combatantId === combatantId)?.deploymentSlot;
      if (storedSlot && isTeamDeploymentSlotKey(storedSlot) && !used.has(storedSlot)) {
        used.add(storedSlot);
        return storedSlot;
      }
      for (let offset = 0; offset < 8; offset += 1) {
        const fallback = defaultTeamDeploymentSlot(index + offset);
        if (used.has(fallback)) continue;
        used.add(fallback);
        return fallback;
      }
      reducerError(
        'combat.team.challenge_roster_invalid',
        'The stored challenge roster cannot be assigned to a 4x2 formation',
      );
    }),
  );
}

function canonicalSnapshotValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalSnapshotValue);
  if (typeof value !== 'object' || value === null) return value;
  const record = value as Readonly<Record<string, unknown>>;
  return Object.fromEntries(
    Object.keys(record)
      .sort()
      .map((key) => [key, canonicalSnapshotValue(record[key])]),
  );
}

function storedTeamRosterMatches(
  storedRoster: readonly TeamCombatantInput[],
  currentRoster: readonly TeamCombatantInput[],
): boolean {
  if (storedRoster.length !== currentRoster.length) return false;
  const currentById = new Map(currentRoster.map((entry) => [entry.combatantId, entry]));
  return storedRoster.every((stored) => {
    const current = currentById.get(stored.combatantId);
    if (!current) return false;
    const comparableCurrent = { ...current } as Record<string, unknown>;
    if (!Object.prototype.hasOwnProperty.call(stored, 'tacticKey'))
      delete comparableCurrent.tacticKey;
    if (!Object.prototype.hasOwnProperty.call(stored, 'deploymentSlot')) {
      delete comparableCurrent.deploymentSlot;
    }
    return (
      JSON.stringify(canonicalSnapshotValue(stored)) ===
      JSON.stringify(canonicalSnapshotValue(comparableCurrent))
    );
  });
}

function parseTeamRosterSnapshot(json: string): readonly TeamCombatantInput[] {
  let value: unknown;
  try {
    value = JSON.parse(json) as unknown;
  } catch {
    reducerError(
      'combat.team.challenge_roster_invalid',
      'The stored challenge roster is unreadable',
    );
  }
  if (!Array.isArray(value)) {
    reducerError('combat.team.challenge_roster_invalid', 'The stored challenge roster is invalid');
  }
  return Object.freeze(value as TeamCombatantInput[]);
}

function parseTeamPetIds(json: string): readonly StoredPet['id'][] {
  let value: unknown;
  try {
    value = JSON.parse(json) as unknown;
  } catch {
    reducerError(
      'combat.team.challenge_roster_invalid',
      'The stored challenge pet IDs are unreadable',
    );
  }
  if (!Array.isArray(value) || value.some((entry) => typeof entry !== 'string')) {
    reducerError(
      'combat.team.challenge_roster_invalid',
      'The stored challenge pet IDs are invalid',
    );
  }
  try {
    return Object.freeze((value as string[]).map((entry) => Uuid.parse(entry)));
  } catch {
    return reducerError(
      'combat.team.challenge_roster_invalid',
      'The stored challenge contains an invalid partner ID',
    );
  }
}

function battleRecordSnapshotFromRow(row: StoredPartnerBattleRecord): PartnerBattleRecordSnapshot {
  return Object.freeze({
    formSequence: row.formSequence,
    currentFormBattles: row.currentFormBattles,
    currentFormWins: row.currentFormWins,
    currentFormLosses: row.currentFormLosses,
    currentFormDraws: row.currentFormDraws,
    lifetimeBattles: row.lifetimeBattles,
    lifetimeWins: row.lifetimeWins,
    lifetimeLosses: row.lifetimeLosses,
    lifetimeDraws: row.lifetimeDraws,
  });
}

function battleRecordOutcomeForSide(
  winnerSide: string | undefined,
  participantSide: string,
): PartnerBattleOutcome {
  if (!winnerSide) return 'draw';
  return winnerSide === participantSide ? 'win' : 'loss';
}

function formSequenceAt(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  occurredAt: Timestamp,
): number {
  const occurredAtMilliseconds = Number(occurredAt.toMillis());
  const matching = Array.from(ctx.db.petFormHistory.petId.filter(currentPet.id))
    .filter(
      (history) =>
        Number(history.enteredAt.toMillis()) <= occurredAtMilliseconds &&
        (!history.exitedAt || Number(history.exitedAt.toMillis()) > occurredAtMilliseconds),
    )
    .sort((left, right) => right.sequence - left.sequence)[0];
  return matching?.sequence ?? currentFormSequence(ctx, currentPet);
}

function persistPartnerBattleRecordSnapshot(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  snapshot: PartnerBattleRecordSnapshot,
  existing: StoredPartnerBattleRecord | null | undefined,
): StoredPartnerBattleRecord {
  const next = {
    petId: currentPet.id,
    playerId: currentPlayer.id,
    formSequence: snapshot.formSequence,
    currentFormBattles: snapshot.currentFormBattles,
    currentFormWins: snapshot.currentFormWins,
    currentFormLosses: snapshot.currentFormLosses,
    currentFormDraws: snapshot.currentFormDraws,
    lifetimeBattles: snapshot.lifetimeBattles,
    lifetimeWins: snapshot.lifetimeWins,
    lifetimeLosses: snapshot.lifetimeLosses,
    lifetimeDraws: snapshot.lifetimeDraws,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassCombatRuleset.contentRelease,
    rulesetVersion: pulseglassCombatRuleset.rulesetVersion,
  };
  return existing
    ? ctx.db.partnerBattleRecord.petId.update(next)
    : ctx.db.partnerBattleRecord.insert(next);
}

function applyPartnerBattleRecordEvent(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  input: {
    readonly eventId: string;
    readonly battleId: string;
    readonly battleKind: string;
    readonly formSequence: number;
    readonly outcome: PartnerBattleOutcome;
    readonly winnerSide: string | undefined;
    readonly occurredAt: Timestamp;
    readonly contentRelease: string;
    readonly rulesetVersion: string;
  },
): StoredPartnerBattleRecord {
  const existingEvent = ctx.db.partnerBattleRecordEvent.id.find(input.eventId);
  const existingState = ctx.db.partnerBattleRecord.petId.find(currentPet.id);
  if (existingEvent && existingState) return existingState;
  const base = existingState
    ? battleRecordSnapshotFromRow(existingState)
    : createPartnerBattleRecord(input.formSequence);
  const currentForm = enterBattleRecordForm(base, input.formSequence);
  const updated = recordPartnerBattleOutcome(currentForm, input.outcome);
  const stored = persistPartnerBattleRecordSnapshot(
    ctx,
    currentPlayer,
    currentPet,
    updated,
    existingState,
  );
  if (!existingEvent) {
    ctx.db.partnerBattleRecordEvent.insert({
      id: input.eventId,
      battleId: input.battleId,
      battleKind: input.battleKind,
      petId: currentPet.id,
      playerId: currentPlayer.id,
      formSequence: input.formSequence,
      outcome: input.outcome,
      winnerSide: input.winnerSide,
      occurredAt: input.occurredAt,
      contentRelease: input.contentRelease,
      rulesetVersion: input.rulesetVersion,
    });
  }
  return stored;
}

function partnerBattleRecordEventId(
  battleKind: string,
  battleId: string,
  currentPet: StoredPet,
): string {
  return `battle-record:${battleKind}:${battleId}:${currentPet.id.toString()}`;
}

function recordResolvedPartnerBattle(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  input: {
    readonly battleId: string;
    readonly battleKind: string;
    readonly participantSide: string;
    readonly winnerSide: string | undefined;
    readonly occurredAt: Timestamp;
    readonly contentRelease: string;
    readonly rulesetVersion: string;
  },
): StoredPartnerBattleRecord {
  ensurePartnerBattleRecord(ctx, currentPlayer, currentPet);
  return applyPartnerBattleRecordEvent(ctx, currentPlayer, currentPet, {
    eventId: partnerBattleRecordEventId(input.battleKind, input.battleId, currentPet),
    battleId: input.battleId,
    battleKind: input.battleKind,
    formSequence: formSequenceAt(ctx, currentPet, input.occurredAt),
    outcome: battleRecordOutcomeForSide(input.winnerSide, input.participantSide),
    winnerSide: input.winnerSide,
    occurredAt: input.occurredAt,
    contentRelease: input.contentRelease,
    rulesetVersion: input.rulesetVersion,
  });
}

function backfillPartnerBattleRecord(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  const historicalEvents: {
    readonly eventId: string;
    readonly battleId: string;
    readonly battleKind: string;
    readonly participantSide: string;
    readonly winnerSide: string | undefined;
    readonly occurredAt: Timestamp;
    readonly contentRelease: string;
    readonly rulesetVersion: string;
  }[] = [];
  for (const battle of ctx.db.practiceBattle.petId.filter(currentPet.id)) {
    if (battle.status !== 'completed') continue;
    historicalEvents.push({
      eventId: partnerBattleRecordEventId('practice', battle.id, currentPet),
      battleId: battle.id,
      battleKind: 'practice',
      participantSide: 'player',
      winnerSide: battle.winnerSide,
      occurredAt: battle.createdAt,
      contentRelease: battle.contentRelease,
      rulesetVersion: battle.rulesetVersion,
    });
  }
  for (const battle of ctx.db.richPracticeBattle.petId.filter(currentPet.id)) {
    if (battle.status !== 'completed') continue;
    historicalEvents.push({
      eventId: partnerBattleRecordEventId('rich_practice', battle.id, currentPet),
      battleId: battle.id,
      battleKind: 'rich_practice',
      participantSide: 'player',
      winnerSide: battle.winnerSide,
      occurredAt: battle.createdAt,
      contentRelease: battle.contentRelease,
      rulesetVersion: battle.rulesetVersion,
    });
  }
  for (const combatant of ctx.db.teamBattleCombatant.iter()) {
    if (!combatant.petId || combatant.petId.toString() !== currentPet.id.toString()) continue;
    const battle = ctx.db.teamBattle.id.find(combatant.battleId);
    if (!battle || battle.status !== 'completed') continue;
    const battleKind = battle.mode === 'pvp' ? 'team_pvp' : 'team_pve';
    historicalEvents.push({
      eventId: partnerBattleRecordEventId(battleKind, battle.id, currentPet),
      battleId: battle.id,
      battleKind,
      participantSide: combatant.side,
      winnerSide: battle.winnerSide,
      occurredAt: battle.createdAt,
      contentRelease: battle.contentRelease,
      rulesetVersion: battle.rulesetVersion,
    });
  }
  historicalEvents
    .sort(
      (left, right) =>
        Number(left.occurredAt.toMillis() - right.occurredAt.toMillis()) ||
        left.eventId.localeCompare(right.eventId),
    )
    .forEach((event) => {
      if (ctx.db.partnerBattleRecordEvent.id.find(event.eventId)) return;
      applyPartnerBattleRecordEvent(ctx, currentPlayer, currentPet, {
        ...event,
        formSequence: formSequenceAt(ctx, currentPet, event.occurredAt),
        outcome: battleRecordOutcomeForSide(event.winnerSide, event.participantSide),
      });
    });
}

function ensurePartnerBattleRecord(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerBattleRecord {
  backfillPartnerBattleRecord(ctx, currentPlayer, currentPet);
  const formSequence = currentFormSequence(ctx, currentPet);
  const existing = ctx.db.partnerBattleRecord.petId.find(currentPet.id);
  if (!existing) {
    return persistPartnerBattleRecordSnapshot(
      ctx,
      currentPlayer,
      currentPet,
      createPartnerBattleRecord(formSequence),
      undefined,
    );
  }
  if (existing.formSequence === formSequence) return existing;
  return persistPartnerBattleRecordSnapshot(
    ctx,
    currentPlayer,
    currentPet,
    enterBattleRecordForm(battleRecordSnapshotFromRow(existing), formSequence),
    existing,
  );
}

interface PersistedTeamCombatantInput {
  readonly snapshot: TeamCombatantInput;
  readonly petId?: StoredPet['id'];
  readonly speciesKey: string;
  readonly controller: 'player' | 'computer';
  readonly ownerId: string;
  readonly ordinal: number;
}

function pvpPlayerPairKey(left: StoredPlayer, right: StoredPlayer): string {
  return [left.id.toString(), right.id.toString()].sort().join(':');
}

function pvpPairCooldownEligible(
  ctx: GameReducerContext,
  pairKey: string,
  battleId: string,
): boolean {
  const cutoff =
    Number(ctx.timestamp.toMillis()) - pulseglassInjuryRuleset.pvp.pairCooldownSeconds * 1000;
  return !Array.from(ctx.db.partnerPvpInjuryRoll.pairKey.filter(pairKey)).some(
    (roll) =>
      roll.battleId !== battleId && roll.eligible && Number(roll.occurredAt.toMillis()) > cutoff,
  );
}

function injurySelectionForPet(
  currentPet: StoredPet,
  sourceRef: string,
  seed: string | number,
): {
  readonly injury: (typeof pulseglassInjuryRuleset.injuries)[number];
  readonly bodyRegion: InjuryBodyRegion;
} {
  const anatomy = pulseglassInjuryRuleset.anatomyProfiles.find((profile) =>
    profile.speciesKeys.some((speciesKey) => speciesKey === currentPet.speciesKey),
  );
  if (!anatomy) {
    throw new Error(`injury.anatomy_missing: no anatomy profile for ${currentPet.speciesKey}`);
  }
  const candidates = pulseglassInjuryRuleset.injuries.flatMap((injury) => {
    const compatibleRegions = injury.eligibleBodyRegions.filter((region) =>
      anatomy.bodyRegions.some((candidate) => candidate === region),
    );
    return compatibleRegions.length > 0 ? [{ injury, compatibleRegions }] : [];
  });
  if (candidates.length === 0) {
    throw new Error(`injury.definition_missing: no compatible injury for ${currentPet.speciesKey}`);
  }
  const selectionSalt = `${sourceRef}:${String(seed)}:${currentPet.id.toString()}:${pulseglassInjuryRuleset.rulesetVersion}`;
  const selected = candidates[deterministicIndex(`${selectionSalt}:injury`, candidates.length)];
  if (!selected) throw new Error('injury.selection_missing: injury selection failed');
  const bodyRegion =
    selected.compatibleRegions[
      deterministicIndex(`${selectionSalt}:region`, selected.compatibleRegions.length)
    ];
  if (!bodyRegion) throw new Error('injury.region_missing: body-region selection failed');
  return Object.freeze({ injury: selected.injury, bodyRegion });
}

function resolvePostPvpInjuryForPet(
  ctx: GameReducerContext,
  input: {
    readonly battleId: string;
    readonly seed: number;
    readonly roundsCompleted: number;
    readonly currentPlayer: StoredPlayer;
    readonly opponentPlayer: StoredPlayer;
    readonly currentPet: StoredPet;
    readonly combatantResult: {
      readonly maximumHealth: number;
      readonly finalHealth: number;
      readonly defeated: boolean;
    };
  },
): void {
  const rollId = `${input.battleId}:${input.currentPet.id.toString()}`;
  if (ctx.db.partnerPvpInjuryRoll.id.find(rollId)) return;
  const pairKey = pvpPlayerPairKey(input.currentPlayer, input.opponentPlayer);
  const lifecycle = reconcilePartnerLifecycleState(
    ctx,
    input.currentPlayer,
    input.currentPet,
    'post_pvp_injury',
    input.battleId,
  );
  const injuryState = reconcilePartnerInjuryState(ctx, input.currentPlayer, input.currentPet);
  const salt = `${input.battleId}:${input.seed}:${input.currentPet.id.toString()}:${pulseglassInjuryRuleset.rulesetVersion}`;
  const injuryRollPermille = deterministicPermilleRoll(`${salt}:injury-roll`);
  const permanentRollPermille = deterministicPermilleRoll(`${salt}:permanent-roll`);
  const roll = resolvePvpInjuryRoll({
    mode: 'pvp',
    completed: true,
    roundsCompleted: input.roundsCompleted,
    defeated: input.combatantResult.defeated,
    finalHealth: input.combatantResult.finalHealth,
    maximumHealth: input.combatantResult.maximumHealth,
    hasActiveInjury: injuryState.status !== 'healthy',
    mortalityStable: lifecycle.mortalityStatus === 'stable',
    pairCooldownEligible: pvpPairCooldownEligible(ctx, pairKey, input.battleId),
    hasPermanentWound: Boolean(ctx.db.partnerPermanentWound.petId.find(input.currentPet.id)),
    injuryRollPermille,
    permanentRollPermille,
    rules: pulseglassInjuryRuleset.pvp,
  });
  const selection = roll.injuryApplied
    ? injurySelectionForPet(input.currentPet, input.battleId, input.seed)
    : null;
  ctx.db.partnerPvpInjuryRoll.insert({
    id: rollId,
    battleId: input.battleId,
    petId: input.currentPet.id,
    playerId: input.currentPlayer.id,
    opponentPlayerId: input.opponentPlayer.id,
    pairKey,
    eligibilityReason: roll.eligibilityReason,
    eligible: roll.eligible,
    injuryChancePermille: roll.injuryChancePermille,
    injuryRollPermille: roll.injuryRollPermille,
    permanentChancePermille: roll.permanentChancePermille,
    permanentRollPermille: roll.permanentRollPermille,
    injuryApplied: roll.injuryApplied,
    permanentApplied: roll.permanentApplied,
    injuryKey: selection?.injury.key,
    bodyRegion: selection?.bodyRegion,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassInjuryRuleset.contentRelease,
    rulesetVersion: pulseglassInjuryRuleset.rulesetVersion,
  });
  if (!roll.injuryApplied || !selection) return;
  const before = injurySnapshotFromRow(injuryState);
  const after = applyPartnerInjury(
    before,
    selection.injury,
    selection.bodyRegion,
    'pvp_battle',
    input.battleId,
    roll.permanentApplied,
    Number(ctx.timestamp.toMillis()),
  );
  persistPartnerInjurySnapshot(ctx, injuryState, after);
  recordPartnerInjuryEvent(
    ctx,
    input.currentPlayer,
    input.currentPet,
    `${rollId}:injury-started`,
    'injury_started',
    before,
    after,
    'pvp_battle',
    input.battleId,
  );
  const callDefinition = pulseglassInjuryRuleset.careCall;
  ctx.db.partnerInjuryCall.insert({
    id: `${rollId}:injury-call`,
    playerId: input.currentPlayer.id,
    petId: input.currentPet.id,
    injuryKey: selection.injury.key,
    status: 'offered',
    displayName: callDefinition.displayName,
    summary: callDefinition.summary,
    createdAt: ctx.timestamp,
    graceDeadline: Timestamp.fromDate(
      new Date(Number(ctx.timestamp.toMillis()) + callDefinition.graceSeconds * 1000),
    ),
    canGenerateCareMistake: callDefinition.canGenerateCareMistake,
    resolvedAt: undefined,
    resolutionCommandId: undefined,
    treatmentKey: undefined,
    source: 'pvp_battle',
    contentRelease: pulseglassInjuryRuleset.contentRelease,
    rulesetVersion: pulseglassInjuryRuleset.rulesetVersion,
  });
  recordPartnerInjuryEpisode(ctx, input.currentPlayer, input.currentPet, input.battleId);
}

function persistResolvedTeamBattle(
  ctx: GameReducerContext,
  input: {
    readonly battleId: string;
    readonly commandId: string;
    readonly createdByPlayer: StoredPlayer;
    readonly mode: 'pvp' | 'pve';
    readonly encounterKey: string;
    readonly encounterDisplayName: string;
    readonly teams: readonly [
      {
        readonly side: 'alpha';
        readonly controller: 'player';
        readonly ownerId: string;
        readonly tacticKey: TeamTacticKey;
      },
      {
        readonly side: 'beta';
        readonly controller: 'player' | 'computer';
        readonly ownerId: string;
        readonly tacticKey: TeamTacticKey;
      },
    ];
    readonly roster: readonly PersistedTeamCombatantInput[];
    readonly participants: readonly {
      readonly player: StoredPlayer;
      readonly side: 'alpha' | 'beta';
      readonly role: 'owner' | 'opponent';
    }[];
    readonly battlefield: TeamBattlefieldDefinition;
    readonly obstacles: readonly TeamBattlefieldObstacle[];
    readonly result: ReturnType<typeof resolveDeterministicTeamBattle>;
  },
): void {
  const alphaCount = input.roster.filter((entry) => entry.snapshot.side === 'alpha').length;
  const betaCount = input.roster.filter((entry) => entry.snapshot.side === 'beta').length;
  ctx.db.teamBattle.insert({
    id: input.battleId,
    createdByPlayerId: input.createdByPlayer.id,
    commandId: input.commandId.trim().toLowerCase(),
    mode: input.mode,
    encounterKey: input.encounterKey,
    encounterDisplayName: input.encounterDisplayName,
    seed: input.result.seed,
    status: 'completed',
    winnerSide: input.result.winnerSide ?? undefined,
    reason: input.result.reason,
    roundsCompleted: input.result.roundsCompleted,
    eventCount: input.result.events.length,
    randomRollsConsumed: input.result.randomRollsConsumed,
    alphaController: input.teams[0].controller,
    alphaOwnerId: input.teams[0].ownerId,
    betaController: input.teams[1].controller,
    betaOwnerId: input.teams[1].ownerId,
    alphaCombatantCount: alphaCount,
    betaCombatantCount: betaCount,
    rulesSnapshotJson: JSON.stringify({
      ...pulseglassTeamCombatSlice.rules,
      battlefield: input.battlefield,
      obstacles: input.obstacles,
    }),
    teamsSnapshotJson: JSON.stringify(input.teams),
    rosterSnapshotJson: JSON.stringify(input.roster.map((entry) => entry.snapshot)),
    statusesSnapshotJson: JSON.stringify(pulseglassTeamCombatSlice.statuses),
    techniquesSnapshotJson: JSON.stringify(pulseglassTeamCombatSlice.techniques),
    resultSnapshotJson: JSON.stringify(input.result),
    contentRelease: pulseglassSharedTeamEffectCatalog.contentRelease,
    rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
    createdAt: ctx.timestamp,
  });
  for (const participant of input.participants) {
    ctx.db.teamBattleParticipant.insert({
      id: `${input.battleId}:${participant.player.id.toString()}`,
      battleId: input.battleId,
      playerId: participant.player.id,
      side: participant.side,
      role: participant.role,
      joinedAt: ctx.timestamp,
    });
  }

  const resultByCombatantId = new Map(
    input.result.combatants.map((combatant) => [combatant.combatantId, combatant]),
  );
  for (const entry of input.roster) {
    const combatantResult = resultByCombatantId.get(entry.snapshot.combatantId);
    if (!combatantResult) {
      reducerError('combat.team.result_invalid', 'A team combatant result is missing');
    }
    ctx.db.teamBattleCombatant.insert({
      id: `${input.battleId}:${entry.snapshot.combatantId}`,
      battleId: input.battleId,
      side: entry.snapshot.side,
      controller: entry.controller,
      ownerId: entry.ownerId,
      combatantId: entry.snapshot.combatantId,
      petId: entry.petId,
      speciesKey: entry.speciesKey,
      displayName: entry.snapshot.displayName,
      ordinal: entry.ordinal,
      maximumHealth: entry.snapshot.maximumHealth,
      finalHealth: combatantResult.health,
      finalEnergy: combatantResult.energy,
      finalBarrier: combatantResult.barrier,
      defeated: combatantResult.defeated,
      snapshotJson: JSON.stringify(entry.snapshot),
      resultJson: JSON.stringify(combatantResult),
    });
  }
  for (const event of input.result.events) {
    ctx.db.teamBattleEvent.insert({
      id: `${input.battleId}:${event.sequence}`,
      battleId: input.battleId,
      sequence: event.sequence,
      kind: event.kind,
      round: teamEventRound(event),
      eventJson: JSON.stringify(event),
      occurredAt: ctx.timestamp,
    });
  }
  for (const entry of input.roster) {
    if (!entry.petId) continue;
    const currentPet = ctx.db.pet.id.find(entry.petId);
    if (!currentPet) {
      reducerError('combat.team.pet_missing', 'A team battle partner is missing');
    }
    const currentPlayer = ctx.db.player.id.find(currentPet.playerId);
    if (!currentPlayer) {
      reducerError('combat.team.player_missing', 'A team battle player is missing');
    }
    recordResolvedPartnerBattle(ctx, currentPlayer, currentPet, {
      battleId: input.battleId,
      battleKind: input.mode === 'pvp' ? 'team_pvp' : 'team_pve',
      participantSide: entry.snapshot.side,
      winnerSide: input.result.winnerSide ?? undefined,
      occurredAt: ctx.timestamp,
      contentRelease: pulseglassSharedTeamEffectCatalog.contentRelease,
      rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
    });
  }
  if (input.mode === 'pvp') {
    const alphaPlayer = input.participants.find(
      (participant) => participant.side === 'alpha',
    )?.player;
    const betaPlayer = input.participants.find(
      (participant) => participant.side === 'beta',
    )?.player;
    if (!alphaPlayer || !betaPlayer) {
      reducerError(
        'combat.team.pvp_participant_missing',
        'PvP injury resolution requires two players',
      );
    }
    for (const entry of input.roster) {
      if (!entry.petId) continue;
      const currentPet = ctx.db.pet.id.find(entry.petId);
      const combatantResult = resultByCombatantId.get(entry.snapshot.combatantId);
      if (!currentPet || !combatantResult) continue;
      const currentPlayer = entry.snapshot.side === 'alpha' ? alphaPlayer : betaPlayer;
      const opponentPlayer = entry.snapshot.side === 'alpha' ? betaPlayer : alphaPlayer;
      resolvePostPvpInjuryForPet(ctx, {
        battleId: input.battleId,
        seed: input.result.seed,
        roundsCompleted: input.result.roundsCompleted,
        currentPlayer,
        opponentPlayer,
        currentPet,
        combatantResult: {
          maximumHealth: entry.snapshot.maximumHealth,
          finalHealth: combatantResult.health,
          defeated: combatantResult.defeated,
        },
      });
    }
  }
}

type HealthCondition = (typeof pulseglassHealthRuleset.conditions)[number];
type HealthTreatment = (typeof pulseglassHealthRuleset.treatments)[number];

function healthCondition(conditionKey: string | null): HealthCondition | null {
  if (conditionKey === null) return null;
  return (
    pulseglassHealthRuleset.conditions.find((condition) => condition.key === conditionKey) ?? null
  );
}

function healthTreatment(treatmentKey: string): HealthTreatment | null {
  return (
    pulseglassHealthRuleset.treatments.find((treatment) => treatment.key === treatmentKey) ?? null
  );
}

function healthSnapshotFromRow(row: StoredPartnerHealthState): PartnerHealthSnapshot {
  return Object.freeze({
    status: row.status as PartnerHealthSnapshot['status'],
    conditionKey: row.conditionKey ?? null,
    severity: row.severity,
    conditionStartedAt:
      row.conditionStartedAt === undefined ? null : Number(row.conditionStartedAt.toMillis()),
    treatmentKey: row.treatmentKey ?? null,
    treatmentStartedAt:
      row.treatmentStartedAt === undefined ? null : Number(row.treatmentStartedAt.toMillis()),
    recoveryReadyAt:
      row.recoveryReadyAt === undefined ? null : Number(row.recoveryReadyAt.toMillis()),
    revision: row.revision,
  });
}

function ensurePartnerHealthState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerHealthState {
  const existing = ctx.db.partnerHealthState.petId.find(currentPet.id);
  if (existing) return existing;
  const healthy = createHealthyPartnerHealthSnapshot();
  return ctx.db.partnerHealthState.insert({
    petId: currentPet.id,
    playerId: currentPlayer.id,
    revision: healthy.revision,
    status: healthy.status,
    conditionKey: undefined,
    severity: healthy.severity,
    conditionStartedAt: undefined,
    treatmentKey: undefined,
    treatmentStartedAt: undefined,
    recoveryReadyAt: undefined,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassHealthRuleset.contentRelease,
    rulesetVersion: pulseglassHealthRuleset.rulesetVersion,
  });
}

function persistPartnerHealthSnapshot(
  ctx: GameReducerContext,
  row: StoredPartnerHealthState,
  snapshot: PartnerHealthSnapshot,
): StoredPartnerHealthState {
  return ctx.db.partnerHealthState.petId.update({
    ...row,
    revision: snapshot.revision,
    status: snapshot.status,
    conditionKey: snapshot.conditionKey ?? undefined,
    severity: snapshot.severity,
    conditionStartedAt:
      snapshot.conditionStartedAt === null
        ? undefined
        : Timestamp.fromDate(new Date(snapshot.conditionStartedAt)),
    treatmentKey: snapshot.treatmentKey ?? undefined,
    treatmentStartedAt:
      snapshot.treatmentStartedAt === null
        ? undefined
        : Timestamp.fromDate(new Date(snapshot.treatmentStartedAt)),
    recoveryReadyAt:
      snapshot.recoveryReadyAt === null
        ? undefined
        : Timestamp.fromDate(new Date(snapshot.recoveryReadyAt)),
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassHealthRuleset.contentRelease,
    rulesetVersion: pulseglassHealthRuleset.rulesetVersion,
  });
}

function recordPartnerHealthEvent(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  id: string,
  commandId: string | null,
  eventType: 'condition_started' | 'treatment_started' | 'recovered',
  before: PartnerHealthSnapshot,
  after: PartnerHealthSnapshot,
  sourceKind: 'training' | 'treatment' | 'elapsed_recovery' | 'expedition',
  sourceActionKey: string | null,
): void {
  if (ctx.db.partnerHealthEvent.id.find(id)) return;
  ctx.db.partnerHealthEvent.insert({
    id,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    commandId: commandId ?? undefined,
    eventType,
    conditionKey: after.conditionKey ?? before.conditionKey ?? undefined,
    treatmentKey: after.treatmentKey ?? before.treatmentKey ?? undefined,
    statusBefore: before.status,
    statusAfter: after.status,
    revisionBefore: before.revision,
    revisionAfter: after.revision,
    sourceKind,
    sourceActionKey: sourceActionKey ?? undefined,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassHealthRuleset.contentRelease,
    rulesetVersion: pulseglassHealthRuleset.rulesetVersion,
  });
}

function reconcilePartnerHealthState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerHealthState {
  const current = ensurePartnerHealthState(ctx, currentPlayer, currentPet);
  const before = healthSnapshotFromRow(current);
  const reconciliation = reconcilePartnerHealth(before, Number(ctx.timestamp.toMillis()));
  if (!reconciliation.recovered) return current;
  const updated = persistPartnerHealthSnapshot(ctx, current, reconciliation.snapshot);
  recordPartnerHealthEvent(
    ctx,
    currentPlayer,
    currentPet,
    `${currentPet.id.toString()}:health-recovered:${reconciliation.snapshot.revision}`,
    null,
    'recovered',
    before,
    reconciliation.snapshot,
    'elapsed_recovery',
    null,
  );
  reconcilePartnerLifecycleState(ctx, currentPlayer, currentPet, 'health_recovered', null);
  return updated;
}

function resolveHealthCallForTreatment(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  commandId: string,
  treatmentKey: string,
): void {
  const call = Array.from(ctx.db.partnerHealthCall.petId.filter(currentPet.id))
    .filter((candidate) => candidate.status === 'offered')
    .sort((left, right) => Number(left.createdAt.toMillis() - right.createdAt.toMillis()))[0];
  if (!call) return;
  ctx.db.partnerHealthCall.id.update({
    ...call,
    status: 'resolved',
    resolvedAt: ctx.timestamp,
    resolutionCommandId: commandId.trim().toLowerCase(),
    treatmentKey,
  });
}

function maybeApplyHealthConditionAfterCareAction(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  commandKey: string,
  commandId: string,
  kind: CareEvidenceKind,
  actionKey: string,
): void {
  const definition = pulseglassHealthRuleset.conditions.find(
    (condition) =>
      condition.trigger.careKind === kind &&
      condition.trigger.actionKey === actionKey &&
      condition.trigger.eligibleStages.some((stage) => stage === currentPet.stage),
  );
  if (!definition) return;
  const current = reconcilePartnerHealthState(ctx, currentPlayer, currentPet);
  const before = healthSnapshotFromRow(current);
  if (before.status !== 'healthy') return;
  const consecutiveCount = priorConsecutiveCareActionCount(ctx, currentPet, kind, actionKey);
  if (consecutiveCount < definition.trigger.minimumCount) return;

  let after: PartnerHealthSnapshot;
  try {
    after = applyHealthCondition(before, definition, Number(ctx.timestamp.toMillis()));
  } catch (error) {
    if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
    throw error;
  }
  persistPartnerHealthSnapshot(ctx, current, after);
  recordPartnerHealthEvent(
    ctx,
    currentPlayer,
    currentPet,
    `${commandKey}:health-condition`,
    commandId,
    'condition_started',
    before,
    after,
    'training',
    actionKey,
  );
  const callDefinition = pulseglassHealthRuleset.careCall;
  const callId = `${currentPet.id.toString()}:${after.revision}:${callDefinition.key}`;
  if (!ctx.db.partnerHealthCall.id.find(callId)) {
    ctx.db.partnerHealthCall.insert({
      id: callId,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      conditionKey: definition.key,
      status: 'offered',
      displayName: callDefinition.displayName,
      summary: callDefinition.summary,
      createdAt: ctx.timestamp,
      graceDeadline: Timestamp.fromDate(
        new Date(Number(ctx.timestamp.toMillis()) + callDefinition.graceSeconds * 1000),
      ),
      canGenerateCareMistake: callDefinition.canGenerateCareMistake,
      resolvedAt: undefined,
      resolutionCommandId: undefined,
      treatmentKey: undefined,
      source: 'training',
      contentRelease: pulseglassHealthRuleset.contentRelease,
      rulesetVersion: pulseglassHealthRuleset.rulesetVersion,
    });
  }
  recordPartnerConditionEpisode(ctx, currentPlayer, currentPet, commandKey);
}

function applyTrainingRiskCondition(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  commandKey: string,
  commandId: string,
  drillKey: string,
  conditionKey: string | null,
  chancePermille: number,
): { readonly rollPermille: number | null; readonly conditionApplied: boolean } {
  if (conditionKey === null || chancePermille <= 0) {
    return Object.freeze({ rollPermille: null, conditionApplied: false });
  }
  const definition = pulseglassHealthRuleset.conditions.find(
    (condition) =>
      condition.key === conditionKey &&
      condition.trigger.eligibleStages.some((stage) => stage === currentPet.stage),
  );
  if (!definition) {
    return Object.freeze({ rollPermille: null, conditionApplied: false });
  }
  const rollPermille = ctx.random.integerInRange(0, 999);
  if (!trainingConditionTriggered(rollPermille, chancePermille)) {
    return Object.freeze({ rollPermille, conditionApplied: false });
  }

  const current = reconcilePartnerHealthState(ctx, currentPlayer, currentPet);
  const before = healthSnapshotFromRow(current);
  if (before.status !== 'healthy') {
    return Object.freeze({ rollPermille, conditionApplied: false });
  }
  let after: PartnerHealthSnapshot;
  try {
    after = applyHealthCondition(before, definition, Number(ctx.timestamp.toMillis()));
  } catch (error) {
    if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
    throw error;
  }
  persistPartnerHealthSnapshot(ctx, current, after);
  recordPartnerHealthEvent(
    ctx,
    currentPlayer,
    currentPet,
    `${commandKey}:training-risk`,
    commandId,
    'condition_started',
    before,
    after,
    'training',
    drillKey,
  );
  const callDefinition = pulseglassHealthRuleset.careCall;
  const callId = `${currentPet.id.toString()}:${after.revision}:${callDefinition.key}`;
  if (!ctx.db.partnerHealthCall.id.find(callId)) {
    ctx.db.partnerHealthCall.insert({
      id: callId,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      conditionKey: definition.key,
      status: 'offered',
      displayName: callDefinition.displayName,
      summary: callDefinition.summary,
      createdAt: ctx.timestamp,
      graceDeadline: Timestamp.fromDate(
        new Date(Number(ctx.timestamp.toMillis()) + callDefinition.graceSeconds * 1000),
      ),
      canGenerateCareMistake: callDefinition.canGenerateCareMistake,
      resolvedAt: undefined,
      resolutionCommandId: undefined,
      treatmentKey: undefined,
      source: 'training',
      contentRelease: pulseglassHealthRuleset.contentRelease,
      rulesetVersion: pulseglassHealthRuleset.rulesetVersion,
    });
  }
  recordPartnerConditionEpisode(ctx, currentPlayer, currentPet, commandKey);
  return Object.freeze({ rollPermille, conditionApplied: true });
}

function assertHealthActionAllowedForPet(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  action: PersistentHealthAction,
): void {
  if (action !== 'sleep' && action !== 'wake' && currentPet.asleep) {
    reducerError(
      'partner.scheduled_rest',
      'This partner is resting until the configured wake time',
    );
  }
  const state = reconcilePartnerHealthState(ctx, currentPlayer, currentPet);
  const snapshot = healthSnapshotFromRow(state);
  try {
    assertPersistentHealthActionAllowed(snapshot, healthCondition(snapshot.conditionKey), action);
  } catch (error) {
    if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
    throw error;
  }
}

function injuryDefinition(injuryKey: string | null) {
  if (injuryKey === null) return null;
  return pulseglassInjuryRuleset.injuries.find((injury) => injury.key === injuryKey) ?? null;
}

function injuryTreatment(treatmentKey: string) {
  return (
    pulseglassInjuryRuleset.treatments.find((treatment) => treatment.key === treatmentKey) ?? null
  );
}

function permanentWoundDefinition(woundKey: string | null) {
  if (woundKey === null) return null;
  return pulseglassInjuryRuleset.permanentWounds.find((wound) => wound.key === woundKey) ?? null;
}

function injurySnapshotFromRow(row: StoredPartnerInjuryState): PartnerInjurySnapshot {
  return Object.freeze({
    status: row.status as PartnerInjurySnapshot['status'],
    injuryKey: row.injuryKey ?? null,
    severity: (row.severity as PartnerInjurySnapshot['severity'] | undefined) ?? null,
    bodyRegion: (row.bodyRegion as InjuryBodyRegion | undefined) ?? null,
    sourceKind: row.sourceKind ?? null,
    sourceRef: row.sourceRef ?? null,
    startedAt: row.startedAt ? Number(row.startedAt.toMillis()) : null,
    treatmentKey: row.treatmentKey ?? null,
    treatmentStartedAt: row.treatmentStartedAt ? Number(row.treatmentStartedAt.toMillis()) : null,
    recoveryReadyAt: row.recoveryReadyAt ? Number(row.recoveryReadyAt.toMillis()) : null,
    permanentCandidate: row.permanentCandidate,
    revision: row.revision,
  });
}

function ensurePartnerInjuryState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerInjuryState {
  const existing = ctx.db.partnerInjuryState.petId.find(currentPet.id);
  if (existing) return existing;
  const healthy = createHealthyPartnerInjurySnapshot();
  return ctx.db.partnerInjuryState.insert({
    petId: currentPet.id,
    playerId: currentPlayer.id,
    revision: healthy.revision,
    status: healthy.status,
    injuryKey: undefined,
    severity: undefined,
    bodyRegion: undefined,
    sourceKind: undefined,
    sourceRef: undefined,
    startedAt: undefined,
    treatmentKey: undefined,
    treatmentStartedAt: undefined,
    recoveryReadyAt: undefined,
    permanentCandidate: false,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassInjuryRuleset.contentRelease,
    rulesetVersion: pulseglassInjuryRuleset.rulesetVersion,
  });
}

function persistPartnerInjurySnapshot(
  ctx: GameReducerContext,
  row: StoredPartnerInjuryState,
  snapshot: PartnerInjurySnapshot,
): StoredPartnerInjuryState {
  return ctx.db.partnerInjuryState.petId.update({
    ...row,
    revision: snapshot.revision,
    status: snapshot.status,
    injuryKey: snapshot.injuryKey ?? undefined,
    severity: snapshot.severity ?? undefined,
    bodyRegion: snapshot.bodyRegion ?? undefined,
    sourceKind: snapshot.sourceKind ?? undefined,
    sourceRef: snapshot.sourceRef ?? undefined,
    startedAt:
      snapshot.startedAt === null ? undefined : Timestamp.fromDate(new Date(snapshot.startedAt)),
    treatmentKey: snapshot.treatmentKey ?? undefined,
    treatmentStartedAt:
      snapshot.treatmentStartedAt === null
        ? undefined
        : Timestamp.fromDate(new Date(snapshot.treatmentStartedAt)),
    recoveryReadyAt:
      snapshot.recoveryReadyAt === null
        ? undefined
        : Timestamp.fromDate(new Date(snapshot.recoveryReadyAt)),
    permanentCandidate: snapshot.permanentCandidate,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassInjuryRuleset.contentRelease,
    rulesetVersion: pulseglassInjuryRuleset.rulesetVersion,
  });
}

function recordPartnerInjuryEvent(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  id: string,
  eventType: string,
  before: PartnerInjurySnapshot,
  after: PartnerInjurySnapshot,
  sourceKind: string,
  sourceRef: string | null,
  commandId: string | null = null,
  permanentWoundKey: string | null = null,
): void {
  if (ctx.db.partnerInjuryEvent.id.find(id)) return;
  ctx.db.partnerInjuryEvent.insert({
    id,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    commandId: commandId ?? undefined,
    eventType,
    injuryKey: after.injuryKey ?? before.injuryKey ?? undefined,
    treatmentKey: after.treatmentKey ?? before.treatmentKey ?? undefined,
    permanentWoundKey: permanentWoundKey ?? undefined,
    bodyRegion: after.bodyRegion ?? before.bodyRegion ?? undefined,
    statusBefore: before.status,
    statusAfter: after.status,
    revisionBefore: before.revision,
    revisionAfter: after.revision,
    sourceKind,
    sourceRef: sourceRef ?? undefined,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassInjuryRuleset.contentRelease,
    rulesetVersion: pulseglassInjuryRuleset.rulesetVersion,
  });
}

function resolveInjuryCallForTreatment(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  commandId: string,
  treatmentKey: string,
): void {
  const call = Array.from(ctx.db.partnerInjuryCall.petId.filter(currentPet.id))
    .filter((candidate) => candidate.status === 'offered')
    .sort((left, right) => Number(left.createdAt.toMillis() - right.createdAt.toMillis()))[0];
  if (!call) return;
  ctx.db.partnerInjuryCall.id.update({
    ...call,
    status: 'resolved',
    resolvedAt: ctx.timestamp,
    resolutionCommandId: commandId.trim().toLowerCase(),
    treatmentKey,
  });
}

function reconcilePartnerInjuryState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerInjuryState {
  const current = ensurePartnerInjuryState(ctx, currentPlayer, currentPet);
  const before = injurySnapshotFromRow(current);
  const reconciliation = reconcilePartnerInjury(
    before,
    injuryDefinition(before.injuryKey),
    Number(ctx.timestamp.toMillis()),
  );
  if (!reconciliation.recovered) return current;
  const updated = persistPartnerInjurySnapshot(ctx, current, reconciliation.snapshot);
  let recordedPermanentWoundKey: string | null = null;
  if (
    reconciliation.permanentWoundKey !== null &&
    !ctx.db.partnerPermanentWound.petId.find(currentPet.id)
  ) {
    const wound = permanentWoundDefinition(reconciliation.permanentWoundKey);
    if (wound && before.injuryKey && before.bodyRegion && before.sourceRef) {
      ctx.db.partnerPermanentWound.insert({
        petId: currentPet.id,
        playerId: currentPlayer.id,
        woundKey: wound.key,
        sourceInjuryKey: before.injuryKey,
        bodyRegion: before.bodyRegion,
        sourceBattleId: before.sourceRef,
        stat: wound.stat,
        multiplierMilli: wound.multiplierMilli,
        recordedAt: ctx.timestamp,
        contentRelease: pulseglassInjuryRuleset.contentRelease,
        rulesetVersion: pulseglassInjuryRuleset.rulesetVersion,
      });
      recordedPermanentWoundKey = wound.key;
    }
  }
  recordPartnerInjuryEvent(
    ctx,
    currentPlayer,
    currentPet,
    `${currentPet.id.toString()}:injury-recovered:${reconciliation.snapshot.revision}`,
    recordedPermanentWoundKey ? 'permanent_wound_recorded' : 'recovered',
    before,
    reconciliation.snapshot,
    'elapsed_recovery',
    before.sourceRef,
    null,
    recordedPermanentWoundKey,
  );
  reconcilePartnerLifecycleState(
    ctx,
    currentPlayer,
    currentPet,
    'injury_recovered',
    before.sourceRef,
  );
  return updated;
}

function assertInjuryActionAllowedForPet(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  action: InjuryAction,
): void {
  const state = reconcilePartnerInjuryState(ctx, currentPlayer, currentPet);
  const snapshot = injurySnapshotFromRow(state);
  try {
    assertInjuryActionAllowed(snapshot, injuryDefinition(snapshot.injuryKey), action);
  } catch (error) {
    if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
    throw error;
  }
}

function permanentWoundForPet(ctx: GameReducerContext, currentPet: StoredPet) {
  const row = ctx.db.partnerPermanentWound.petId.find(currentPet.id);
  return row ? permanentWoundDefinition(row.woundKey) : null;
}

function combatTrainingProgressForPet(
  ctx: GameReducerContext,
  currentPet: StoredPet,
): readonly { drillKey: string; progressUnits: number }[] {
  const completedSessions = Array.from(ctx.db.trainingSession.petId.filter(currentPet.id))
    .filter((session) => session.status === 'completed' && session.progressUnits > 0)
    .map((session) =>
      Object.freeze({
        drillKey: session.drillKey,
        progressUnits: session.progressUnits,
        occurredAt: Number((session.completedAt ?? session.startedAt).toMillis()),
        stableId: session.id,
      }),
    );
  const legacyTraining = Array.from(ctx.db.careEvidenceEvent.petId.filter(currentPet.id))
    .filter(
      (event) =>
        event.kind === 'train' &&
        event.actionKey !== undefined &&
        event.actionKey.trim().length > 0,
    )
    .map((event) =>
      Object.freeze({
        drillKey: event.actionKey as string,
        progressUnits: 1,
        occurredAt: Number(event.occurredAt.toMillis()),
        stableId: event.id,
      }),
    );
  return Object.freeze(
    [...completedSessions, ...legacyTraining]
      .sort(
        (left, right) =>
          left.occurredAt - right.occurredAt || left.stableId.localeCompare(right.stableId),
      )
      .map(({ drillKey, progressUnits }) => Object.freeze({ drillKey, progressUnits })),
  );
}

function permanentWoundAdjustedProfile(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  profile: CombatProfile,
) {
  const training = deriveCombatTrainingStats(combatTrainingProgressForPet(ctx, currentPet));
  const trained = applyCombatTrainingToProfile(
    {
      maximumHealth: profile.maximumHealth,
      attack: profile.attack,
      defence: profile.defence,
      speed: profile.speed,
    },
    training,
  );
  const adjusted = applyPermanentWoundModifier(
    {
      maximumHealth: trained.maximumHealth,
      attack: trained.attack,
      defence: trained.defence,
      speed: trained.speed,
    },
    permanentWoundForPet(ctx, currentPet),
  );
  return Object.freeze({
    ...profile,
    ...adjusted,
    accuracyBonusBasisPoints: trained.accuracyBonusBasisPoints,
    statusChanceBonusBasisPoints: trained.statusChanceBonusBasisPoints,
    statusResistanceBasisPoints: trained.statusResistanceBasisPoints,
    trainingScore: trained.trainingScore,
  });
}

function ensurePartnerProgressionState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerProgressionState {
  const existing = ctx.db.partnerProgressionState.petId.find(currentPet.id);
  if (existing) return existing;
  const initial = resolvePartnerProgression(0, pulseglassProgressionRuleset.levels);
  return ctx.db.partnerProgressionState.insert({
    petId: currentPet.id,
    playerId: currentPlayer.id,
    revision: 0,
    experience: initial.experience,
    level: initial.level,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassProgressionRuleset.contentRelease,
    rulesetVersion: pulseglassProgressionRuleset.rulesetVersion,
  });
}

function applyLegacyProgressionBonus(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  legacy: StoredPartnerLegacyRecord,
): void {
  const experienceDelta = pulseglassLifecycleRuleset.legacy.startingExperience;
  if (experienceDelta <= 0) return;
  const eventId = `legacy:${legacy.sourcePetId.toString()}:${currentPet.id.toString()}:progression`;
  if (ctx.db.partnerProgressionEvent.id.find(eventId)) return;
  const current = ensurePartnerProgressionState(ctx, currentPlayer, currentPet);
  const before = resolvePartnerProgression(current.experience, pulseglassProgressionRuleset.levels);
  const after = applyPartnerExperience({
    currentExperience: current.experience,
    experienceDelta,
    levels: pulseglassProgressionRuleset.levels,
  });
  const nextRevision = current.revision + 1;
  ctx.db.partnerProgressionState.petId.update({
    ...current,
    revision: nextRevision,
    experience: after.experience,
    level: after.level,
    updatedAt: ctx.timestamp,
  });
  ctx.db.partnerProgressionEvent.insert({
    id: eventId,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    sourceKind: 'legacy_egg',
    sourceRef: legacy.sourcePetId.toString(),
    rewardKey: legacy.traitKey,
    rewardDisplayName: legacy.displayName,
    experienceDelta,
    experienceBefore: before.experience,
    experienceAfter: after.experience,
    levelBefore: before.level,
    levelAfter: after.level,
    revisionBefore: current.revision,
    revisionAfter: nextRevision,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassLifecycleRuleset.contentRelease,
    rulesetVersion: pulseglassLifecycleRuleset.rulesetVersion,
  });
}

function progressionRewardForPracticeEncounter(encounterKey: string) {
  return (
    pulseglassProgressionRuleset.rewards.find(
      (reward) => reward.sourceKind === 'practice_battle' && reward.sourceKey === encounterKey,
    ) ?? null
  );
}

function effectiveProgressionExperienceDelta(
  reward: (typeof pulseglassProgressionRuleset.rewards)[number],
): number {
  return reward.experienceDelta;
}

function learnProgressionTechnique(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  unlock: (typeof pulseglassProgressionRuleset.techniqueUnlocks)[number],
  source: 'level_unlock' | 'migration_backfill',
  sourceRef: string,
): boolean {
  const id = `${currentPet.id.toString()}:${unlock.techniqueKey}`;
  if (ctx.db.partnerTechniqueKnowledge.id.find(id)) return false;
  const profile = requirePartnerCombatProfile(currentPet);
  if (!profile.techniqueKeys.some((techniqueKey) => techniqueKey === unlock.techniqueKey)) {
    reducerError(
      'progression.technique_unlock_ineligible',
      'The unlocked technique is not eligible for this partner',
    );
  }
  ctx.db.partnerTechniqueKnowledge.insert({
    id,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    techniqueKey: unlock.techniqueKey,
    source,
    sourceRef,
    unlockLevel: unlock.requiredLevel,
    learnedAt: ctx.timestamp,
    contentRelease: pulseglassProgressionRuleset.contentRelease,
    rulesetVersion: pulseglassProgressionRuleset.rulesetVersion,
  });
  return true;
}

function reconcilePartnerTechniqueUnlocks(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  const progression = ensurePartnerProgressionState(ctx, currentPlayer, currentPet);
  const unlocks = resolveAvailableTechniqueUnlocks(
    currentPet.speciesKey,
    progression.level,
    pulseglassProgressionRuleset.techniqueUnlocks,
  );
  for (const unlock of unlocks) {
    learnProgressionTechnique(
      ctx,
      currentPlayer,
      currentPet,
      unlock,
      'migration_backfill',
      `progression-state:${progression.revision}`,
    );
  }
}

function awardPracticeBattleProgression(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  battleId: string,
  encounterKey: string,
): void {
  const reward = progressionRewardForPracticeEncounter(encounterKey);
  if (!reward) return;
  const eventId = `${battleId}:${reward.key}`;
  if (ctx.db.partnerProgressionEvent.id.find(eventId)) return;

  const current = ensurePartnerProgressionState(ctx, currentPlayer, currentPet);
  const before = resolvePartnerProgression(current.experience, pulseglassProgressionRuleset.levels);
  const experienceDelta = effectiveProgressionExperienceDelta(reward);
  let after: ReturnType<typeof applyPartnerExperience>;
  try {
    after = applyPartnerExperience({
      currentExperience: current.experience,
      experienceDelta,
      levels: pulseglassProgressionRuleset.levels,
    });
  } catch (error) {
    if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
    throw error;
  }
  const nextRevision = current.revision + 1;
  ctx.db.partnerProgressionState.petId.update({
    ...current,
    revision: nextRevision,
    experience: after.experience,
    level: after.level,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassProgressionRuleset.contentRelease,
    rulesetVersion: pulseglassProgressionRuleset.rulesetVersion,
  });
  ctx.db.partnerProgressionEvent.insert({
    id: eventId,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    sourceKind: reward.sourceKind,
    sourceRef: battleId,
    rewardKey: reward.key,
    rewardDisplayName: reward.displayName,
    experienceDelta,
    experienceBefore: before.experience,
    experienceAfter: after.experience,
    levelBefore: before.level,
    levelAfter: after.level,
    revisionBefore: current.revision,
    revisionAfter: nextRevision,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassProgressionRuleset.contentRelease,
    rulesetVersion: pulseglassProgressionRuleset.rulesetVersion,
  });
  const unlocks = resolveNewTechniqueUnlocks(
    currentPet.speciesKey,
    before.level,
    after.level,
    pulseglassProgressionRuleset.techniqueUnlocks,
  );
  for (const unlock of unlocks) {
    learnProgressionTechnique(ctx, currentPlayer, currentPet, unlock, 'level_unlock', eventId);
  }
}

function careReducerError(error: unknown): never {
  if (error instanceof CareActionError) {
    reducerError(error.code, error.message);
  }
  throw error;
}

function carePercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value / pulseglassCareRuleset.statScale)));
}

function petFormHistoryId(petId: { toString(): string }, sequence: number): string {
  return `${petId.toString()}:${sequence}`;
}

function openPetFormHistory(rows: Iterable<StoredPetFormHistory>): StoredPetFormHistory | null {
  let current: StoredPetFormHistory | null = null;
  for (const row of rows) {
    if (!row.exitedAt && (!current || row.sequence > current.sequence)) current = row;
  }
  return current;
}

function currentPetFormHistory(
  ctx: GameReducerContext,
  currentPet: StoredPet,
): StoredPetFormHistory | null {
  return openPetFormHistory(ctx.db.petFormHistory.petId.filter(currentPet.id));
}

function currentFormEnteredAt(ctx: GameReducerContext, currentPet: StoredPet): Timestamp {
  return currentPetFormHistory(ctx, currentPet)?.enteredAt ?? currentPet.bornAt;
}

function careCallId(
  currentPet: { readonly id: { toString(): string } },
  formSequence: number,
  callKey: string,
): string {
  return `${currentPet.id.toString()}:${formSequence}:${callKey}`;
}

function careCallScheduleKey(callId: string): string {
  return `care-call-schedule:${callId}`;
}

function deletePartnerCareCallSchedule(ctx: GameReducerContext, callId: string): void {
  const existing = ctx.db.partnerCareCallSchedule.scheduleKey.find(careCallScheduleKey(callId));
  if (existing) ctx.db.partnerCareCallSchedule.delete(existing);
}

function persistPartnerCareCallSchedule(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  call: StoredPartnerCareCall,
): void {
  deletePartnerCareCallSchedule(ctx, call.id);
  if (currentPet.status !== 'active' || call.status === 'resolved' || call.status === 'expired') {
    return;
  }
  ctx.db.partnerCareCallSchedule.insert({
    scheduledId: 0n,
    scheduledAt: ScheduleAt.time(call.graceDeadline.microsSinceUnixEpoch + 1_000n),
    scheduleKey: careCallScheduleKey(call.id),
    callId: call.id,
    petId: currentPet.id,
    playerId: currentPlayer.id,
    formSequence: call.formSequence,
    graceDeadline: call.graceDeadline,
  });
}

function deletePartnerCareCallSchedules(ctx: GameReducerContext, currentPet: StoredPet): void {
  for (const schedule of ctx.db.partnerCareCallSchedule.petId.filter(currentPet.id)) {
    ctx.db.partnerCareCallSchedule.delete(schedule);
  }
}

function careCallResolutionKinds(row: StoredPartnerCareCall): readonly CareCallResolutionKind[] {
  const kinds: CareCallResolutionKind[] = [];
  if (row.resolvesFeed) kinds.push('feed');
  if (row.resolvesTrain) kinds.push('train');
  if (row.resolvesClean) kinds.push('clean');
  if (row.resolvesSleep) kinds.push('sleep');
  if (row.resolvesWake) kinds.push('wake');
  if (row.resolvesEnvironment) kinds.push('environment');
  return Object.freeze(kinds);
}

function careCallLifecycleFromRow(row: StoredPartnerCareCall): CareCallInstanceLifecycle {
  let resolutionActionKeys: readonly string[] = Object.freeze([]);
  try {
    const parsed = JSON.parse(row.resolutionActionKeysJson) as unknown;
    if (Array.isArray(parsed) && parsed.every((value) => typeof value === 'string')) {
      resolutionActionKeys = Object.freeze([...parsed]);
    }
  } catch {
    resolutionActionKeys = Object.freeze([]);
  }
  return Object.freeze({
    callKey: row.callKey,
    displayName: row.displayName,
    summary: row.summary,
    formSequence: row.formSequence,
    status: row.status as CareCallInstanceLifecycle['status'],
    availableAt: Number(row.availableAt.toMillis()),
    graceDeadline: Number(row.graceDeadline.toMillis()),
    resolutionKinds: careCallResolutionKinds(row),
    resolutionActionKeys,
    bondEventKey: row.bondEventKey,
    canGenerateCareMistake: row.canGenerateCareMistake,
    mistakeKind: (row.mistakeKind as CareMistakeKind | undefined) ?? null,
    severity: row.severity as CareCallInstanceLifecycle['severity'],
    repeatPolicy: row.repeatPolicy as CareCallInstanceLifecycle['repeatPolicy'],
    repeatAfterSeconds: row.repeatAfterSeconds,
    maximumMistakesPerActiveWindow: row.maximumMistakesPerActiveWindow,
    resolvedAt: row.resolvedAt ? Number(row.resolvedAt.toMillis()) : null,
    resolutionCommandId: row.resolutionCommandId ?? null,
    resolutionKind: (row.resolutionKind as CareCallResolutionKind | undefined) ?? null,
    resolutionActionKey: row.resolutionActionKey ?? null,
  });
}

function insertPartnerCareCall(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  lifecycle: CareCallInstanceLifecycle,
  input: {
    readonly definitionKey: string;
    readonly trigger: string;
    readonly source: string;
    readonly episodeNumber: number;
    readonly activeWindowStartedAt: number | null;
  },
): StoredPartnerCareCall {
  const id = careCallId(currentPet, lifecycle.formSequence, lifecycle.callKey);
  const existing = ctx.db.partnerCareCall.id.find(id);
  if (existing) return existing;
  const inserted = ctx.db.partnerCareCall.insert({
    id,
    petId: currentPet.id,
    playerId: currentPlayer.id,
    formSequence: lifecycle.formSequence,
    callKey: lifecycle.callKey,
    definitionKey: input.definitionKey,
    trigger: input.trigger,
    status: lifecycle.status,
    displayName: lifecycle.displayName,
    summary: lifecycle.summary,
    severity: lifecycle.severity,
    availableAt: Timestamp.fromDate(new Date(lifecycle.availableAt)),
    graceDeadline: Timestamp.fromDate(new Date(lifecycle.graceDeadline)),
    resolvesFeed: lifecycle.resolutionKinds.includes('feed'),
    resolvesTrain: lifecycle.resolutionKinds.includes('train'),
    resolvesClean: lifecycle.resolutionKinds.includes('clean'),
    resolvesSleep: lifecycle.resolutionKinds.includes('sleep'),
    resolvesWake: lifecycle.resolutionKinds.includes('wake'),
    resolvesEnvironment: lifecycle.resolutionKinds.includes('environment'),
    resolutionActionKeysJson: JSON.stringify(lifecycle.resolutionActionKeys),
    bondEventKey: lifecycle.bondEventKey,
    canGenerateCareMistake: lifecycle.canGenerateCareMistake,
    mistakeKind: lifecycle.mistakeKind ?? undefined,
    repeatPolicy: lifecycle.repeatPolicy,
    repeatAfterSeconds: lifecycle.repeatAfterSeconds,
    maximumMistakesPerActiveWindow: lifecycle.maximumMistakesPerActiveWindow,
    episodeNumber: input.episodeNumber,
    activeWindowStartedAt:
      input.activeWindowStartedAt === null
        ? undefined
        : Timestamp.fromDate(new Date(input.activeWindowStartedAt)),
    resolvedAt: undefined,
    resolutionCommandId: undefined,
    resolutionKind: undefined,
    resolutionActionKey: undefined,
    source: input.source,
    contentRelease: pulseglassCareCallRuleset.contentRelease,
    rulesetVersion: pulseglassCareCallRuleset.rulesetVersion,
  });
  persistPartnerCareCallSchedule(ctx, currentPlayer, currentPet, inserted);
  return inserted;
}

function persistCareCallLifecycle(
  ctx: GameReducerContext,
  row: StoredPartnerCareCall,
  lifecycle: CareCallInstanceLifecycle,
): StoredPartnerCareCall {
  return ctx.db.partnerCareCall.id.update({
    ...row,
    status: lifecycle.status,
    resolvedAt:
      lifecycle.resolvedAt === null
        ? undefined
        : Timestamp.fromDate(new Date(lifecycle.resolvedAt)),
    resolutionCommandId: lifecycle.resolutionCommandId ?? undefined,
    resolutionKind: lifecycle.resolutionKind ?? undefined,
    resolutionActionKey: lifecycle.resolutionActionKey ?? undefined,
  });
}

function careCallDefinitionsForPet(
  currentPet: StoredPet,
  trigger: 'form_entered' | 'stat_depleted' | 'daily_rest_preparation',
) {
  return pulseglassCareCallRuleset.calls.filter(
    (call) =>
      call.trigger === trigger &&
      call.eligibleStages.some((stage) => stage === currentPet.stage) &&
      (call.scope === 'universal' ||
        call.eligibleSpeciesKeys.some((speciesKey) => speciesKey === currentPet.speciesKey)),
  );
}

function careCallDefinitionKey(row: StoredPartnerCareCall): string {
  if (row.definitionKey) return row.definitionKey;
  const episodeMarker = row.callKey.lastIndexOf('.episode_');
  if (episodeMarker !== -1) return row.callKey.slice(0, episodeMarker);
  const windowMarker = row.callKey.lastIndexOf('.window_');
  return windowMarker === -1 ? row.callKey : row.callKey.slice(0, windowMarker);
}

function normalizePartnerCareCall(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  row: StoredPartnerCareCall,
): StoredPartnerCareCall {
  const definitionKey = careCallDefinitionKey(row);
  const definition = pulseglassCareCallRuleset.calls.find((call) => call.key === definitionKey);
  if (!definition) return row;
  const trigger = row.trigger || definition.trigger;
  const severity = row.severity || definition.severity;
  const resolutionActionKeysJson = JSON.stringify(definition.resolutionActionKeys);
  const mistakeKind = row.mistakeKind ?? definition.mistakeKind ?? undefined;
  const repeatPolicy = row.repeatPolicy === 'none' ? definition.repeatPolicy : row.repeatPolicy;
  const repeatAfterSeconds =
    row.repeatAfterSeconds === 0 ? definition.repeatAfterSeconds : row.repeatAfterSeconds;
  const maximumMistakesPerActiveWindow =
    row.maximumMistakesPerActiveWindow === 1
      ? definition.maximumMistakesPerActiveWindow
      : row.maximumMistakesPerActiveWindow;
  const episodeNumber =
    row.episodeNumber === 1
      ? Number(row.callKey.match(/\.episode_(\d+)$/)?.[1] ?? 1)
      : row.episodeNumber;
  let activeWindowStartedAt = row.activeWindowStartedAt;
  if (!activeWindowStartedAt && trigger === 'stat_depleted') {
    const window = resolvePartnerDailyRoutineWindow(
      ctx.db,
      currentPet,
      Number(row.availableAt.toMillis()),
      dailyRoutineForPlayer(ctx, currentPlayer),
    );
    if (window.state === 'awake') {
      activeWindowStartedAt = Timestamp.fromDate(new Date(window.startedAt));
    }
  }
  if (
    row.definitionKey === definitionKey &&
    row.trigger === trigger &&
    row.severity === severity &&
    row.resolutionActionKeysJson === resolutionActionKeysJson &&
    row.mistakeKind === mistakeKind &&
    row.repeatPolicy === repeatPolicy &&
    row.repeatAfterSeconds === repeatAfterSeconds &&
    row.maximumMistakesPerActiveWindow === maximumMistakesPerActiveWindow &&
    row.episodeNumber === episodeNumber &&
    Number(row.activeWindowStartedAt?.toMillis() ?? -1n) ===
      Number(activeWindowStartedAt?.toMillis() ?? -1n)
  ) {
    return row;
  }
  return ctx.db.partnerCareCall.id.update({
    ...row,
    definitionKey,
    trigger,
    severity,
    resolutionActionKeysJson,
    mistakeKind,
    repeatPolicy,
    repeatAfterSeconds,
    maximumMistakesPerActiveWindow,
    episodeNumber,
    activeWindowStartedAt,
    contentRelease: pulseglassCareCallRuleset.contentRelease,
    rulesetVersion: pulseglassCareCallRuleset.rulesetVersion,
  });
}

function careCallsForCurrentForm(
  ctx: GameReducerContext,
  currentPet: StoredPet,
): StoredPartnerCareCall[] {
  const formSequence = currentFormSequence(ctx, currentPet);
  const currentPlayer = ctx.db.player.id.find(currentPet.playerId);
  return Array.from(ctx.db.partnerCareCall.petId.filter(currentPet.id))
    .filter((row) => row.formSequence === formSequence)
    .map((row) =>
      currentPlayer ? normalizePartnerCareCall(ctx, currentPlayer, currentPet, row) : row,
    )
    .sort(
      (left, right) =>
        Number(left.availableAt.toMillis() - right.availableAt.toMillis()) ||
        left.callKey.localeCompare(right.callKey),
    );
}

function vpetSnapshotFromRow(row: StoredPartnerVPetState): FormVPetSnapshot {
  return Object.freeze({
    formSequence: row.formSequence,
    maximumConditionHearts: row.maximumConditionHearts,
    conditionHearts: row.conditionHearts,
    careMistakes: row.careMistakes,
    hungerMistakes: row.hungerMistakes,
    exhaustionMistakes: row.exhaustionMistakes,
    sleepPreparationMistakes: row.sleepPreparationMistakes,
    consecutiveMistakes: row.consecutiveMistakes,
    longestMistakeStreak: row.longestMistakeStreak,
    successfulResponsesSinceLastMistake: row.successfulResponsesSinceLastMistake,
    recoveryAfterMistakeCount: row.recoveryAfterMistakeCount,
    completedTrainings: row.completedTrainings,
    effortHearts: row.effortHearts,
  });
}

function currentFormTrainingEvidenceCount(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  formSequence: number,
): number {
  return Array.from(ctx.db.careEvidenceEvent.petId.filter(currentPet.id)).filter(
    (event) => event.formSequence === formSequence && event.kind === 'train',
  ).length;
}

function partnerVPetFormEventId(currentPet: StoredPet, formSequence: number): string {
  return `${currentPet.id.toString()}:${formSequence}:vpet:form_started`;
}

function insertPartnerVPetEvent(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  eventId: string,
  eventKind: string,
  sourceRef: string | null,
  before: FormVPetSnapshot,
  after: FormVPetSnapshot,
): void {
  if (ctx.db.partnerVPetEvent.id.find(eventId)) return;
  ctx.db.partnerVPetEvent.insert({
    id: eventId,
    petId: currentPet.id,
    playerId: currentPlayer.id,
    formSequence: after.formSequence,
    eventKind,
    sourceRef: sourceRef ?? undefined,
    conditionHeartsBefore: before.conditionHearts,
    conditionHeartsAfter: after.conditionHearts,
    careMistakesBefore: before.careMistakes,
    careMistakesAfter: after.careMistakes,
    completedTrainingsBefore: before.completedTrainings,
    completedTrainingsAfter: after.completedTrainings,
    effortHeartsBefore: before.effortHearts,
    effortHeartsAfter: after.effortHearts,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassCareRuleset.contentRelease,
    rulesetVersion: pulseglassCareRuleset.rulesetVersion,
  });
}

function ensurePartnerVPetState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  source: 'hatch' | 'evolution' | 'migration_backfill',
): StoredPartnerVPetState {
  const formSequence = currentFormSequence(ctx, currentPet);
  const existing = ctx.db.partnerVPetState.petId.find(currentPet.id);
  const currentForm = currentPetFormHistory(ctx, currentPet);
  if (existing?.formSequence === formSequence) {
    const maximumConditionHearts = maximumConditionHeartsForPet(currentPet);
    const stableCareStartedAt =
      Number(existing.stableCareStartedAt.toMillis()) === 0
        ? (currentForm?.enteredAt ?? ctx.timestamp)
        : existing.stableCareStartedAt;
    const legacyMistakeEvents = Array.from(ctx.db.partnerVPetEvent.petId.filter(currentPet.id))
      .filter((event) => event.formSequence === formSequence && event.eventKind === 'care_mistake')
      .map((event) =>
        event.sourceRef ? ctx.db.partnerCareCall.id.find(event.sourceRef) : undefined,
      )
      .filter((call): call is StoredPartnerCareCall => call !== undefined);
    const typedCount =
      existing.hungerMistakes + existing.exhaustionMistakes + existing.sleepPreparationMistakes;
    const needsTypedBackfill = existing.careMistakes > 0 && typedCount === 0;
    const hungerMistakes = needsTypedBackfill
      ? legacyMistakeEvents.filter((call) => call.callKey.includes('universal.hunger')).length
      : existing.hungerMistakes;
    const exhaustionMistakes = needsTypedBackfill
      ? legacyMistakeEvents.filter((call) => call.callKey.includes('universal.strength')).length
      : existing.exhaustionMistakes;
    const sleepPreparationMistakes = needsTypedBackfill
      ? legacyMistakeEvents.filter((call) => call.callKey.includes('prepare_for_sleep')).length
      : existing.sleepPreparationMistakes;
    const conditionHearts = Math.max(0, maximumConditionHearts - existing.careMistakes);
    if (
      existing.maximumConditionHearts === maximumConditionHearts &&
      existing.conditionHearts === conditionHearts &&
      existing.hungerMistakes === hungerMistakes &&
      existing.exhaustionMistakes === exhaustionMistakes &&
      existing.sleepPreparationMistakes === sleepPreparationMistakes &&
      Number(existing.stableCareStartedAt.toMillis()) === Number(stableCareStartedAt.toMillis())
    ) {
      return existing;
    }
    return ctx.db.partnerVPetState.petId.update({
      ...existing,
      maximumConditionHearts,
      conditionHearts,
      hungerMistakes,
      exhaustionMistakes,
      sleepPreparationMistakes,
      stableCareStartedAt,
      updatedAt: ctx.timestamp,
      contentRelease: pulseglassCareRuleset.contentRelease,
      rulesetVersion: pulseglassCareRuleset.rulesetVersion,
    });
  }
  const snapshot = deriveFormVPetSnapshot(formSequence, {
    maximumConditionHearts: maximumConditionHeartsForPet(currentPet),
    completedTrainings: currentFormTrainingEvidenceCount(ctx, currentPet, formSequence),
  });
  const next = {
    petId: currentPet.id,
    playerId: currentPlayer.id,
    formSequence,
    maximumConditionHearts: snapshot.maximumConditionHearts,
    conditionHearts: snapshot.conditionHearts,
    careMistakes: snapshot.careMistakes,
    hungerMistakes: snapshot.hungerMistakes,
    exhaustionMistakes: snapshot.exhaustionMistakes,
    sleepPreparationMistakes: snapshot.sleepPreparationMistakes,
    consecutiveMistakes: snapshot.consecutiveMistakes,
    longestMistakeStreak: snapshot.longestMistakeStreak,
    successfulResponsesSinceLastMistake: snapshot.successfulResponsesSinceLastMistake,
    recoveryAfterMistakeCount: snapshot.recoveryAfterMistakeCount,
    stableCareStartedAt: currentForm?.enteredAt ?? ctx.timestamp,
    completedTrainings: snapshot.completedTrainings,
    effortHearts: snapshot.effortHearts,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassCareRuleset.contentRelease,
    rulesetVersion: pulseglassCareRuleset.rulesetVersion,
  };
  const stored = existing
    ? ctx.db.partnerVPetState.petId.update(next)
    : ctx.db.partnerVPetState.insert(next);
  const before = existing
    ? vpetSnapshotFromRow(existing)
    : deriveFormVPetSnapshot(formSequence, {
        maximumConditionHearts: snapshot.maximumConditionHearts,
        completedTrainings: snapshot.completedTrainings,
      });
  insertPartnerVPetEvent(
    ctx,
    currentPlayer,
    currentPet,
    partnerVPetFormEventId(currentPet, formSequence),
    source === 'migration_backfill' ? 'form_backfilled' : 'form_started',
    source,
    before,
    snapshot,
  );
  return stored;
}

function persistPartnerVPetTransition(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  eventId: string,
  eventKind: string,
  sourceRef: string | null,
  transition: (snapshot: FormVPetSnapshot) => FormVPetSnapshot,
): StoredPartnerVPetState {
  const current = ensurePartnerVPetState(ctx, currentPlayer, currentPet, 'migration_backfill');
  if (ctx.db.partnerVPetEvent.id.find(eventId)) return current;
  const before = vpetSnapshotFromRow(current);
  const after = transition(before);
  const updated = ctx.db.partnerVPetState.petId.update({
    ...current,
    formSequence: after.formSequence,
    maximumConditionHearts: after.maximumConditionHearts,
    conditionHearts: after.conditionHearts,
    careMistakes: after.careMistakes,
    hungerMistakes: after.hungerMistakes,
    exhaustionMistakes: after.exhaustionMistakes,
    sleepPreparationMistakes: after.sleepPreparationMistakes,
    consecutiveMistakes: after.consecutiveMistakes,
    longestMistakeStreak: after.longestMistakeStreak,
    successfulResponsesSinceLastMistake: after.successfulResponsesSinceLastMistake,
    recoveryAfterMistakeCount: after.recoveryAfterMistakeCount,
    stableCareStartedAt: eventKind === 'care_mistake' ? ctx.timestamp : current.stableCareStartedAt,
    completedTrainings: after.completedTrainings,
    effortHearts: after.effortHearts,
    updatedAt: ctx.timestamp,
  });
  insertPartnerVPetEvent(
    ctx,
    currentPlayer,
    currentPet,
    eventId,
    eventKind,
    sourceRef,
    before,
    after,
  );
  return updated;
}

function recordPartnerVPetTrainingCompletion(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  commandKey: string,
  sourceRef: string,
): StoredPartnerVPetState {
  return persistPartnerVPetTransition(
    ctx,
    currentPlayer,
    currentPet,
    `${commandKey}:vpet:training_completed`,
    'training_completed',
    sourceRef,
    recordVPetTrainingCompletion,
  );
}

function recordPartnerVPetCareMistake(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  call: StoredPartnerCareCall,
): StoredPartnerVPetState {
  const mistakeKind = call.mistakeKind as CareMistakeKind | undefined;
  if (!mistakeKind) {
    reducerError('care_call.mistake_kind_missing', 'The expired care call has no mistake kind');
  }
  const current = ensurePartnerVPetState(ctx, currentPlayer, currentPet, 'migration_backfill');
  const before = vpetSnapshotFromRow(current);
  const stored = persistPartnerVPetTransition(
    ctx,
    currentPlayer,
    currentPet,
    `vpet:care_mistake:${call.id}`,
    'care_mistake',
    call.id,
    (snapshot) => applyVPetCareMistake(snapshot, mistakeKind),
  );
  const after = vpetSnapshotFromRow(stored);
  if (!ctx.db.partnerCareMistakeEvent.id.find(call.id)) {
    const currentCare = calculateCurrentCare(ctx, currentPet, ctx.timestamp).snapshot;
    const needValueAtExpiry =
      mistakeKind === 'hunger'
        ? currentCare.satiety
        : mistakeKind === 'exhaustion'
          ? currentCare.energy
          : 0;
    ctx.db.partnerCareMistakeEvent.insert({
      id: call.id,
      petId: currentPet.id,
      playerId: currentPlayer.id,
      formSequence: call.formSequence,
      callId: call.id,
      callKey: call.definitionKey,
      mistakeKind,
      severity: call.severity,
      needValueAtExpiry,
      conditionHeartsBefore: before.conditionHearts,
      conditionHeartsAfter: after.conditionHearts,
      totalMistakesAfter: after.careMistakes,
      consecutiveMistakesAfter: after.consecutiveMistakes,
      occurredAt: ctx.timestamp,
      contentRelease: pulseglassCareCallRuleset.contentRelease,
      rulesetVersion: pulseglassCareCallRuleset.rulesetVersion,
    });
  }
  reconcilePartnerLifecycleState(ctx, currentPlayer, currentPet, 'care_mistake', call.id);
  return stored;
}

function recordPartnerVPetCareResponse(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  call: StoredPartnerCareCall,
): StoredPartnerVPetState {
  return persistPartnerVPetTransition(
    ctx,
    currentPlayer,
    currentPet,
    `vpet:care_response:${call.id}`,
    'care_response',
    call.id,
    recordVPetCareResponse,
  );
}

function ensureFormEnteredCareCalls(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  source: 'hatch' | 'evolution' | 'migration_backfill',
): StoredPartnerCareCall[] {
  const definitions = careCallDefinitionsForPet(currentPet, 'form_entered');
  if (definitions.length === 0) return [];
  const currentForm = currentPetFormHistory(ctx, currentPet);
  const formSequence = currentForm?.sequence ?? 0;
  const existingRows = careCallsForCurrentForm(ctx, currentPet);
  let scheduleStartedAt =
    source === 'evolution'
      ? Number((currentForm?.enteredAt ?? currentPet.bornAt).toMillis())
      : Number(ctx.timestamp.toMillis());
  const scheduleAnchor = existingRows.find((row) =>
    definitions.some((definition) => definition.key === row.callKey),
  );
  if (scheduleAnchor) {
    const definition = definitions.find((candidate) => candidate.key === scheduleAnchor.callKey);
    if (definition) {
      scheduleStartedAt =
        Number(scheduleAnchor.availableAt.toMillis()) - definition.availableAfterSeconds * 1000;
    }
  }

  for (const definition of definitions) {
    const id = careCallId(currentPet, formSequence, definition.key);
    if (ctx.db.partnerCareCall.id.find(id)) continue;
    const lifecycle = createCareCallLifecycle(definition, formSequence, scheduleStartedAt);
    insertPartnerCareCall(ctx, currentPlayer, currentPet, lifecycle, {
      definitionKey: definition.key,
      trigger: definition.trigger,
      source,
      episodeNumber: 1,
      activeWindowStartedAt: null,
    });
  }
  return careCallsForCurrentForm(ctx, currentPet);
}

function careStatValue(
  snapshot: ReturnType<typeof calculateCurrentCare>['snapshot'],
  stat: 'satiety' | 'energy',
): number {
  return stat === 'satiety' ? snapshot.satiety : snapshot.energy;
}

function storedCareStatValue(currentPet: StoredPet, stat: 'satiety' | 'energy'): number {
  return stat === 'satiety' ? currentPet.satietyMilli : currentPet.energyMilli;
}

function findCareStatDepletionAt(
  db: GameDatabase,
  currentPet: StoredPet,
  stat: 'satiety' | 'energy',
  nowMilliseconds: number,
): number {
  const from = Number(currentPet.lastStateAt.toMillis());
  if (storedCareStatValue(currentPet, stat) === 0 || from >= nowMilliseconds) return from;
  let low = from;
  let high = nowMilliseconds;
  while (low < high) {
    const middle = low + Math.floor((high - low) / 2);
    const care = calculateCurrentCareFromDb(db, currentPet, Timestamp.fromDate(new Date(middle)));
    if (careStatValue(care.snapshot, stat) === 0) high = middle;
    else low = middle + 1;
  }
  return low;
}

function ensureStatDepletionCareCalls(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  care: ReturnType<typeof calculateCurrentCare>,
): StoredPartnerCareCall[] {
  const rest = ctx.db.partnerRestState.petId.find(currentPet.id);
  if (rest && rest.state !== 'awake') return careCallsForCurrentForm(ctx, currentPet);
  const definitions = careCallDefinitionsForPet(currentPet, 'stat_depleted');
  if (definitions.length === 0) return careCallsForCurrentForm(ctx, currentPet);
  const formSequence = currentFormSequence(ctx, currentPet);
  const nowMilliseconds = Number(ctx.timestamp.toMillis());
  const routine = dailyRoutineForPlayer(ctx, currentPlayer);
  const activeWindow = resolvePartnerDailyRoutineWindow(
    ctx.db,
    currentPet,
    nowMilliseconds,
    routine,
  );
  if (activeWindow.state !== 'awake') return careCallsForCurrentForm(ctx, currentPet);
  for (const definition of definitions) {
    const stat = definition.triggerStat;
    if (!stat || careStatValue(care.snapshot, stat) > 0) continue;
    const existing = careCallsForCurrentForm(ctx, currentPet)
      .filter((row) => careCallDefinitionKey(row) === definition.key)
      .sort(
        (left, right) =>
          Number(left.availableAt.toMillis() - right.availableAt.toMillis()) ||
          left.callKey.localeCompare(right.callKey),
      );
    const currentWindowRows = existing.filter(
      (row) => Number(row.activeWindowStartedAt?.toMillis() ?? -1n) === activeWindow.startedAt,
    );
    const latest = currentWindowRows.at(-1);
    if (latest && latest.status !== 'resolved' && latest.status !== 'expired') continue;
    if (
      latest &&
      latest.repeatPolicy === 'while_need_unresolved' &&
      currentWindowRows.filter((row) => row.status === 'expired').length >=
        latest.maximumMistakesPerActiveWindow
    ) {
      continue;
    }
    if (latest && latest.repeatPolicy !== 'while_need_unresolved') {
      const terminalAt = latest.resolvedAt ?? latest.graceDeadline;
      const replenishedAfterEpisode = Array.from(
        ctx.db.careEvidenceEvent.petId.filter(currentPet.id),
      ).some(
        (event) =>
          event.formSequence === formSequence &&
          event.kind === 'feed' &&
          event.occurredAt.toMillis() >= terminalAt.toMillis(),
      );
      if (!replenishedAfterEpisode) continue;
    }
    const episodeNumber = existing.length + 1;
    const callKey = `${definition.key}.episode_${episodeNumber}`;
    const id = careCallId(currentPet, formSequence, callKey);
    if (ctx.db.partnerCareCall.id.find(id)) continue;
    const depletedAt = latest
      ? Number(latest.graceDeadline.toMillis()) + latest.repeatAfterSeconds * 1000
      : Math.max(
          activeWindow.startedAt,
          findCareStatDepletionAt(ctx.db, currentPet, stat, nowMilliseconds),
        );
    const lifecycle = createCareCallLifecycle(
      { ...definition, key: callKey },
      formSequence,
      depletedAt,
    );
    const reconciled = reconcileCareCallLifecycle(lifecycle, nowMilliseconds);
    insertPartnerCareCall(ctx, currentPlayer, currentPet, reconciled, {
      definitionKey: definition.key,
      trigger: definition.trigger,
      source: latest ? 'stat_depleted_repeat' : 'stat_depleted',
      episodeNumber,
      activeWindowStartedAt: activeWindow.startedAt,
    });
  }
  return careCallsForCurrentForm(ctx, currentPet);
}

function ensureDailyRestPreparationCareCalls(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  throughMilliseconds = Number(ctx.timestamp.toMillis()),
): StoredPartnerCareCall[] {
  const definitions = careCallDefinitionsForPet(currentPet, 'daily_rest_preparation');
  if (definitions.length === 0) return careCallsForCurrentForm(ctx, currentPet);
  const currentForm = currentPetFormHistory(ctx, currentPet);
  const formSequence = currentForm?.sequence ?? currentFormSequence(ctx, currentPet);
  const formEnteredAt = Number((currentForm?.enteredAt ?? currentPet.bornAt).toMillis());
  if (throughMilliseconds < formEnteredAt) return careCallsForCurrentForm(ctx, currentPet);
  const routine = dailyRoutineForPlayer(ctx, currentPlayer);
  const routineOffsetMilliseconds = partnerRoutineOffsetMilliseconds(ctx.db, currentPet);
  const segments = splitDailyRoutineSegments({
    from: formEnteredAt - routineOffsetMilliseconds,
    to: throughMilliseconds + 1 - routineOffsetMilliseconds,
    config: routine,
  });
  const activeWindowStarts = new Set<number>();
  for (const segment of segments) {
    if (segment.state !== 'awake') continue;
    activeWindowStarts.add(
      resolveDailyRoutineWindow(segment.from, routine).startedAt + routineOffsetMilliseconds,
    );
  }
  for (const activeWindowStartedAt of activeWindowStarts) {
    const window = resolvePartnerDailyRoutineWindow(
      ctx.db,
      currentPet,
      activeWindowStartedAt,
      routine,
    );
    for (const definition of definitions) {
      const callKey = `${definition.key}.window_${activeWindowStartedAt}`;
      const id = careCallId(currentPet, formSequence, callKey);
      if (ctx.db.partnerCareCall.id.find(id)) continue;
      const configuredAvailableAt = window.endsAt - definition.routineLeadSeconds * 1000;
      const availableAt = Math.max(formEnteredAt, configuredAvailableAt);
      if (availableAt >= window.endsAt) continue;
      const lifecycle = reconcileCareCallLifecycle(
        createCareCallLifecycle(
          {
            ...definition,
            key: callKey,
            availableAfterSeconds: 0,
            graceSeconds: Math.max(1, Math.floor((window.endsAt - availableAt) / 1000)),
          },
          formSequence,
          availableAt,
        ),
        throughMilliseconds,
      );
      insertPartnerCareCall(ctx, currentPlayer, currentPet, lifecycle, {
        definitionKey: definition.key,
        trigger: definition.trigger,
        source: 'daily_routine',
        episodeNumber: 1,
        activeWindowStartedAt,
      });
    }
  }
  return careCallsForCurrentForm(ctx, currentPet);
}

function reconcilePartnerCareCallsAt(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number,
): StoredPartnerCareCall[] {
  const rest = ctx.db.partnerRestState.petId.find(currentPet.id);
  const rows = careCallsForCurrentForm(ctx, currentPet).map((row) => {
    if (rest && rest.state !== 'awake' && row.trigger !== 'daily_rest_preparation') return row;
    const lifecycle = reconcileCareCallLifecycle(careCallLifecycleFromRow(row), nowMilliseconds);
    return lifecycle.status === row.status ? row : persistCareCallLifecycle(ctx, row, lifecycle);
  });
  for (const row of rows) {
    if (row.status === 'resolved' || row.status === 'expired') {
      deletePartnerCareCallSchedule(ctx, row.id);
    } else {
      persistPartnerCareCallSchedule(ctx, currentPlayer, currentPet, row);
    }
    if (row.status === 'expired' && row.canGenerateCareMistake) {
      recordPartnerVPetCareMistake(ctx, currentPlayer, currentPet, row);
    }
  }
  return rows;
}

function reconcilePartnerCareCalls(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerCareCall[] {
  return reconcilePartnerCareCallsAt(
    ctx,
    currentPlayer,
    currentPet,
    Number(ctx.timestamp.toMillis()),
  );
}

function preparePartnerCareCalls(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  source: 'hatch' | 'evolution' | 'migration_backfill',
): StoredPartnerCareCall[] {
  ensurePartnerVPetState(ctx, currentPlayer, currentPet, 'migration_backfill');
  ensureFormEnteredCareCalls(ctx, currentPlayer, currentPet, source);
  ensureDailyRestPreparationCareCalls(ctx, currentPlayer, currentPet);
  let rows = careCallsForCurrentForm(ctx, currentPet);
  for (let iteration = 0; iteration < 24; iteration += 1) {
    const countBefore = rows.length;
    const care = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
    ensureStatDepletionCareCalls(ctx, currentPlayer, currentPet, care);
    reconcilePartnerCareCalls(ctx, currentPlayer, currentPet);
    ensureStatDepletionCareCalls(ctx, currentPlayer, currentPet, care);
    rows = careCallsForCurrentForm(ctx, currentPet);
    if (rows.length === countBefore) break;
  }
  return reconcilePartnerCareCalls(ctx, currentPlayer, currentPet);
}

function resolvePartnerCareCallForAction(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  commandId: string,
  kind: CareCallResolutionKind,
  actionKey: string | null,
): StoredPartnerCareCall | null {
  const rows = preparePartnerCareCalls(ctx, currentPlayer, currentPet, 'migration_backfill');
  const resolution = resolveOldestCareCall(rows.map(careCallLifecycleFromRow), {
    now: Number(ctx.timestamp.toMillis()),
    commandId,
    kind,
    actionKey,
  });
  for (const lifecycle of resolution.calls) {
    const row = rows.find((candidate) => candidate.callKey === lifecycle.callKey);
    if (!row) continue;
    if (
      row.status !== lifecycle.status ||
      row.resolutionCommandId !== (lifecycle.resolutionCommandId ?? undefined)
    ) {
      const persisted = persistCareCallLifecycle(ctx, row, lifecycle);
      if (persisted.status === 'resolved' || persisted.status === 'expired') {
        deletePartnerCareCallSchedule(ctx, persisted.id);
      } else {
        persistPartnerCareCallSchedule(ctx, currentPlayer, currentPet, persisted);
      }
    }
  }
  if (!resolution.resolvedCall) return null;
  recordBondEvent(ctx, currentPlayer, currentPet, commandId, resolution.resolvedCall.bondEventKey);
  const resolved = ctx.db.partnerCareCall.id.find(
    careCallId(currentPet, resolution.resolvedCall.formSequence, resolution.resolvedCall.callKey),
  );
  if (resolved?.canGenerateCareMistake) {
    recordPartnerVPetCareResponse(ctx, currentPlayer, currentPet, resolved);
  }
  return resolved;
}

function initialBondProgress() {
  return resolveBondProgress(0, pulseglassBondRuleset.levels);
}

interface StateRevisionApplication {
  readonly stateDomain: string;
  readonly stateRevisionBefore: number;
  readonly stateRevisionAfter: number;
  readonly publicSummary: string;
}

function iterableCount(values: Iterable<unknown>): number {
  return Array.from(values).length;
}

function ensurePartnerBondState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerBondState {
  const existing = ctx.db.partnerBondState.petId.find(currentPet.id);
  if (existing) return existing;
  const initial = initialBondProgress();
  return ctx.db.partnerBondState.insert({
    petId: currentPet.id,
    playerId: currentPlayer.id,
    experience: initial.experience,
    levelKey: initial.levelKey,
    normalizedLevel: initial.normalizedLevel,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassBondRuleset.contentRelease,
    rulesetVersion: pulseglassBondRuleset.rulesetVersion,
  });
}

function recordBondEvent(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  commandId: string,
  eventKey: string,
): StateRevisionApplication {
  const eventDefinition = pulseglassBondRuleset.events.find((event) => event.key === eventKey);
  if (!eventDefinition) {
    reducerError('bond.event_unknown', 'The requested bond event is not available');
  }
  const normalizedCommandId = commandId.trim().toLowerCase();
  const eventId = `${currentPet.id.toString()}:${normalizedCommandId}:${eventKey}`;
  const existing = ctx.db.partnerBondEvent.id.find(eventId);
  if (existing) {
    const eventCount = iterableCount(ctx.db.partnerBondEvent.petId.filter(currentPet.id));
    return Object.freeze({
      stateDomain: 'bond',
      stateRevisionBefore: Math.max(0, eventCount - 1),
      stateRevisionAfter: eventCount,
      publicSummary: eventDefinition.displayName,
    });
  }

  const currentState = ensurePartnerBondState(ctx, currentPlayer, currentPet);
  const stateRevisionBefore = iterableCount(ctx.db.partnerBondEvent.petId.filter(currentPet.id));
  const before = resolveBondProgress(currentState.experience, pulseglassBondRuleset.levels);
  const after = applyBondEvent({
    currentExperience: currentState.experience,
    experienceDelta: eventDefinition.experienceDelta,
    levels: pulseglassBondRuleset.levels,
  });
  const formSequence = currentPetFormHistory(ctx, currentPet)?.sequence ?? 0;

  ctx.db.partnerBondState.petId.update({
    ...currentState,
    experience: after.experience,
    levelKey: after.levelKey,
    normalizedLevel: after.normalizedLevel,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassBondRuleset.contentRelease,
    rulesetVersion: pulseglassBondRuleset.rulesetVersion,
  });
  ctx.db.partnerBondEvent.insert({
    id: eventId,
    petId: currentPet.id,
    playerId: currentPlayer.id,
    commandId: normalizedCommandId,
    formSequence,
    eventKey,
    experienceDelta: eventDefinition.experienceDelta,
    experienceBefore: before.experience,
    experienceAfter: after.experience,
    levelKeyBefore: before.levelKey,
    levelKeyAfter: after.levelKey,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassBondRuleset.contentRelease,
    rulesetVersion: pulseglassBondRuleset.rulesetVersion,
  });
  return Object.freeze({
    stateDomain: 'bond',
    stateRevisionBefore,
    stateRevisionAfter: stateRevisionBefore + 1,
    publicSummary: eventDefinition.displayName,
  });
}

function personalityAxesFromState(state: StoredPartnerPersonalityState): PersonalityAxes {
  return Object.freeze({
    courage: state.courage,
    discipline: state.discipline,
    curiosity: state.curiosity,
    sociability: state.sociability,
    patience: state.patience,
    aggression: state.aggression,
    playfulness: state.playfulness,
    resilience: state.resilience,
  });
}

function ensurePartnerPersonalityState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerPersonalityState {
  const existing = ctx.db.partnerPersonalityState.petId.find(currentPet.id);
  if (existing) return existing;
  return ctx.db.partnerPersonalityState.insert({
    petId: currentPet.id,
    playerId: currentPlayer.id,
    courage: pulseglassPersonalityRuleset.initialState.courage,
    discipline: pulseglassPersonalityRuleset.initialState.discipline,
    curiosity: pulseglassPersonalityRuleset.initialState.curiosity,
    sociability: pulseglassPersonalityRuleset.initialState.sociability,
    patience: pulseglassPersonalityRuleset.initialState.patience,
    aggression: pulseglassPersonalityRuleset.initialState.aggression,
    playfulness: pulseglassPersonalityRuleset.initialState.playfulness,
    resilience: pulseglassPersonalityRuleset.initialState.resilience,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassPersonalityRuleset.contentRelease,
    rulesetVersion: pulseglassPersonalityRuleset.rulesetVersion,
  });
}

function priorConsecutiveCareActionCount(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  kind: CareEvidenceKind,
  actionKey: string,
): number {
  const events = Array.from(ctx.db.careEvidenceEvent.petId.filter(currentPet.id)).sort(
    (left, right) => right.stateRevisionAfter - left.stateRevisionAfter,
  );
  let count = 0;
  for (const event of events) {
    if (event.kind !== kind || event.actionKey !== actionKey) break;
    count += 1;
  }
  return count;
}

function priorConsecutivePersonalityImpulseCount(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  impulseKey: string,
  sourceKind: 'train' | 'random_event',
  sourceActionKey: string,
): number {
  const events = Array.from(ctx.db.partnerPersonalityEvent.petId.filter(currentPet.id)).sort(
    (left, right) => Number(right.occurredAt.toMillis() - left.occurredAt.toMillis()),
  );
  let count = 0;
  for (const event of events) {
    if (
      event.impulseKey !== impulseKey ||
      event.sourceKind !== sourceKind ||
      event.sourceActionKey !== sourceActionKey
    ) {
      break;
    }
    count += 1;
  }
  return count;
}

function recordPersonalityImpulse(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  commandKey: string,
  commandId: string,
  sourceKind: 'train' | 'random_event',
  sourceActionKey: string,
  impulseKey?: string,
  qualityMultiplierMilli = 1000,
): StateRevisionApplication | null {
  const impulse = pulseglassPersonalityRuleset.impulses.find(
    (candidate) =>
      candidate.sourceKind === sourceKind &&
      candidate.sourceActionKey === sourceActionKey &&
      (impulseKey === undefined || candidate.key === impulseKey),
  );
  if (!impulse) {
    if (sourceKind === 'train') return null;
    reducerError('personality.impulse_unknown', 'The event personality impulse is unavailable');
  }
  const eventId = `${commandKey}:personality`;
  const existing = ctx.db.partnerPersonalityEvent.id.find(eventId);
  if (existing) {
    const eventCount = iterableCount(ctx.db.partnerPersonalityEvent.petId.filter(currentPet.id));
    return Object.freeze({
      stateDomain: 'personality',
      stateRevisionBefore: Math.max(0, eventCount - 1),
      stateRevisionAfter: eventCount,
      publicSummary: impulse.displayName,
    });
  }

  const currentState = ensurePartnerPersonalityState(ctx, currentPlayer, currentPet);
  const stateRevisionBefore = iterableCount(
    ctx.db.partnerPersonalityEvent.petId.filter(currentPet.id),
  );
  const scaledDeltas = Object.freeze({
    courage: Math.round((impulse.deltas.courage * qualityMultiplierMilli) / 1000),
    discipline: Math.round((impulse.deltas.discipline * qualityMultiplierMilli) / 1000),
    curiosity: Math.round((impulse.deltas.curiosity * qualityMultiplierMilli) / 1000),
    sociability: Math.round((impulse.deltas.sociability * qualityMultiplierMilli) / 1000),
    patience: Math.round((impulse.deltas.patience * qualityMultiplierMilli) / 1000),
    aggression: Math.round((impulse.deltas.aggression * qualityMultiplierMilli) / 1000),
    playfulness: Math.round((impulse.deltas.playfulness * qualityMultiplierMilli) / 1000),
    resilience: Math.round((impulse.deltas.resilience * qualityMultiplierMilli) / 1000),
  });
  const application = applyPersonalityImpulse({
    current: personalityAxesFromState(currentState),
    baseDeltas: scaledDeltas,
    priorConsecutiveIdenticalActions: priorConsecutivePersonalityImpulseCount(
      ctx,
      currentPet,
      impulse.key,
      sourceKind,
      sourceActionKey,
    ),
    axisScale: pulseglassPersonalityRuleset.axisScale,
    repetitionMultipliers: pulseglassPersonalityRuleset.repetitionMultipliers,
  });

  ctx.db.partnerPersonalityState.petId.update({
    ...currentState,
    courage: application.next.courage,
    discipline: application.next.discipline,
    curiosity: application.next.curiosity,
    sociability: application.next.sociability,
    patience: application.next.patience,
    aggression: application.next.aggression,
    playfulness: application.next.playfulness,
    resilience: application.next.resilience,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassPersonalityRuleset.contentRelease,
    rulesetVersion: pulseglassPersonalityRuleset.rulesetVersion,
  });
  ctx.db.partnerPersonalityEvent.insert({
    id: eventId,
    petId: currentPet.id,
    playerId: currentPlayer.id,
    commandId: commandId.trim().toLowerCase(),
    formSequence: currentFormSequence(ctx, currentPet),
    impulseKey: impulse.key,
    sourceKind,
    sourceActionKey,
    repetitionIndex: application.repetitionIndex,
    multiplier: application.multiplier,
    courageDelta: application.deltas.courage,
    disciplineDelta: application.deltas.discipline,
    curiosityDelta: application.deltas.curiosity,
    sociabilityDelta: application.deltas.sociability,
    patienceDelta: application.deltas.patience,
    aggressionDelta: application.deltas.aggression,
    playfulnessDelta: application.deltas.playfulness,
    resilienceDelta: application.deltas.resilience,
    courageAfter: application.next.courage,
    disciplineAfter: application.next.discipline,
    curiosityAfter: application.next.curiosity,
    sociabilityAfter: application.next.sociability,
    patienceAfter: application.next.patience,
    aggressionAfter: application.next.aggression,
    playfulnessAfter: application.next.playfulness,
    resilienceAfter: application.next.resilience,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassPersonalityRuleset.contentRelease,
    rulesetVersion: pulseglassPersonalityRuleset.rulesetVersion,
  });
  return Object.freeze({
    stateDomain: 'personality',
    stateRevisionBefore,
    stateRevisionAfter: stateRevisionBefore + 1,
    publicSummary: impulse.displayName,
  });
}

function environmentValuesFromState(
  state: StoredPartnerEnvironmentState,
): EnvironmentAffinityValues {
  return Object.freeze({
    warmth: state.warmth,
    moisture: state.moisture,
    exploration: state.exploration,
  });
}

function ensurePartnerEnvironmentState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerEnvironmentState {
  const existing = ctx.db.partnerEnvironmentState.petId.find(currentPet.id);
  if (existing) return existing;
  return ctx.db.partnerEnvironmentState.insert({
    petId: currentPet.id,
    playerId: currentPlayer.id,
    stateRevision: 0,
    warmth: pulseglassEnvironmentRuleset.initialState.warmth,
    moisture: pulseglassEnvironmentRuleset.initialState.moisture,
    exploration: pulseglassEnvironmentRuleset.initialState.exploration,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassEnvironmentRuleset.contentRelease,
    rulesetVersion: pulseglassEnvironmentRuleset.rulesetVersion,
  });
}

function priorConsecutiveEnvironmentExposureCount(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  exposureKey: string,
): number {
  const events = Array.from(ctx.db.partnerEnvironmentEvent.petId.filter(currentPet.id)).sort(
    (left, right) => right.stateRevisionAfter - left.stateRevisionAfter,
  );
  let count = 0;
  for (const event of events) {
    if (event.exposureKey !== exposureKey) break;
    count += 1;
  }
  return count;
}

function recordEnvironmentExposure(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  commandKey: string,
  commandId: string,
  exposureKey: string,
  sourceKind: 'habitat_interaction' | 'random_event',
): StateRevisionApplication {
  const exposure = pulseglassEnvironmentRuleset.exposures.find(
    (candidate) => candidate.key === exposureKey,
  );
  if (!exposure) {
    reducerError(
      'environment.exposure_unknown',
      'The requested environment exposure is unavailable',
    );
  }
  if (exposure.sourceKind !== sourceKind) {
    reducerError(
      'environment.exposure_source_mismatch',
      'The environment exposure is unavailable from this source',
    );
  }
  if (!exposure.eligibleSpeciesKeys.some((speciesKey) => speciesKey === currentPet.speciesKey)) {
    reducerError('environment.species_ineligible', 'The active partner cannot use this exposure');
  }
  if (!exposure.eligibleStages.some((stage) => stage === currentPet.stage)) {
    reducerError('environment.stage_ineligible', 'The active partner is at the wrong stage');
  }
  const eventId = `${commandKey}:environment`;
  const existing = ctx.db.partnerEnvironmentEvent.id.find(eventId);
  if (existing) {
    return Object.freeze({
      stateDomain: 'environment',
      stateRevisionBefore: existing.stateRevisionBefore,
      stateRevisionAfter: existing.stateRevisionAfter,
      publicSummary: exposure.displayName,
    });
  }

  const currentState = ensurePartnerEnvironmentState(ctx, currentPlayer, currentPet);
  const application = applyEnvironmentExposure({
    current: environmentValuesFromState(currentState),
    baseDeltas: exposure.deltas,
    priorConsecutiveIdenticalExposures: priorConsecutiveEnvironmentExposureCount(
      ctx,
      currentPet,
      exposure.key,
    ),
    affinityScale: pulseglassEnvironmentRuleset.affinityScale,
    repetitionMultipliers: pulseglassEnvironmentRuleset.repetitionMultipliers,
  });
  const nextRevision = currentState.stateRevision + 1;

  ctx.db.partnerEnvironmentState.petId.update({
    ...currentState,
    stateRevision: nextRevision,
    warmth: application.next.warmth,
    moisture: application.next.moisture,
    exploration: application.next.exploration,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassEnvironmentRuleset.contentRelease,
    rulesetVersion: pulseglassEnvironmentRuleset.rulesetVersion,
  });
  ctx.db.partnerEnvironmentEvent.insert({
    id: eventId,
    petId: currentPet.id,
    playerId: currentPlayer.id,
    commandId: commandId.trim().toLowerCase(),
    formSequence: currentFormSequence(ctx, currentPet),
    exposureKey: exposure.key,
    repetitionIndex: application.repetitionIndex,
    multiplier: application.multiplier,
    stateRevisionBefore: currentState.stateRevision,
    stateRevisionAfter: nextRevision,
    warmthDelta: application.deltas.warmth,
    moistureDelta: application.deltas.moisture,
    explorationDelta: application.deltas.exploration,
    warmthAfter: application.next.warmth,
    moistureAfter: application.next.moisture,
    explorationAfter: application.next.exploration,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassEnvironmentRuleset.contentRelease,
    rulesetVersion: pulseglassEnvironmentRuleset.rulesetVersion,
  });
  return Object.freeze({
    stateDomain: 'environment',
    stateRevisionBefore: currentState.stateRevision,
    stateRevisionAfter: nextRevision,
    publicSummary: exposure.displayName,
  });
}

interface PartnerTerrariumSnapshot {
  readonly conditions: TerrariumConditionValues;
  readonly comfortState: 'thriving' | 'comfortable' | 'unsettled' | 'distressed';
  readonly comfortMilli: number;
  readonly biologicalAgeRateMilli: number;
  readonly preferenceKey: string | null;
  readonly preferenceDisplayName: string;
}

function resolveTerrariumSlotKey(slotKey: string): TerrariumSlotKey | undefined {
  const normalized = slotKey.trim().toLowerCase();
  const aliased =
    LEGACY_TERRARIUM_SLOT_ALIASES[normalized as keyof typeof LEGACY_TERRARIUM_SLOT_ALIASES] ??
    normalized;
  return pulseglassEnvironmentRuleset.terrarium.slots.some((slot) => slot.key === aliased)
    ? (aliased as TerrariumSlotKey)
    : undefined;
}

function rawTerrariumDecorationKeyForSlot(
  state: StoredPartnerTerrariumState | undefined,
  slot: TerrariumSlotKey,
): string | undefined {
  switch (slot) {
    case 'temperature':
      return state?.climateDecorationKey;
    case 'humidity':
      return state?.humidityDecorationKey;
    case 'lighting':
      return state?.lightingDecorationKey;
    case 'water':
      return state?.terrainDecorationKey;
  }
}

function terrariumDecorationDefinition(key: string | undefined) {
  return key
    ? pulseglassEnvironmentRuleset.terrarium.decorations.find(
        (decoration) => decoration.key === key,
      )
    : undefined;
}

function terrariumDecorationKeyForSlot(
  state: StoredPartnerTerrariumState | undefined,
  slot: TerrariumSlotKey,
): string | undefined {
  if (!state) return undefined;
  const directKey = rawTerrariumDecorationKeyForSlot(state, slot);
  const directDefinition = terrariumDecorationDefinition(directKey);
  if (directDefinition?.slot === slot) return directDefinition.key;

  if (slot === 'water' && state.humidityDecorationKey === 'terrarium.pressure_bubbler') {
    return 'terrarium.pressure_bubbler';
  }
  return undefined;
}

function canonicalizeTerrariumState(
  state: StoredPartnerTerrariumState,
): StoredPartnerTerrariumState {
  return {
    ...state,
    climateDecorationKey: terrariumDecorationKeyForSlot(state, 'temperature'),
    humidityDecorationKey: terrariumDecorationKeyForSlot(state, 'humidity'),
    lightingDecorationKey: terrariumDecorationKeyForSlot(state, 'lighting'),
    terrainDecorationKey: terrariumDecorationKeyForSlot(state, 'water'),
  };
}

function terrariumDecorationForSlot(
  state: StoredPartnerTerrariumState | undefined,
  slot: TerrariumSlotKey,
) {
  const key = terrariumDecorationKeyForSlot(state, slot);
  const decoration = terrariumDecorationDefinition(key);
  return decoration?.slot === slot ? decoration : undefined;
}

function installedTerrariumDecorations(state: StoredPartnerTerrariumState | undefined) {
  return pulseglassEnvironmentRuleset.terrarium.slots.flatMap((slot) => {
    const decoration = terrariumDecorationForSlot(state, slot.key);
    return decoration ? [decoration] : [];
  });
}

function terrariumPreferenceForSpecies(speciesKey: string) {
  return pulseglassEnvironmentRuleset.terrarium.preferenceProfiles.find((profile) =>
    profile.speciesKeys.some((candidate) => candidate === speciesKey),
  );
}

function derivePartnerTerrariumSnapshot(
  currentPet: StoredPet,
  state: StoredPartnerTerrariumState | undefined,
): PartnerTerrariumSnapshot {
  const terrarium = pulseglassEnvironmentRuleset.terrarium;
  const profile = terrariumPreferenceForSpecies(currentPet.speciesKey);
  const conditions = deriveTerrariumConditions({
    baseConditions: terrarium.baseConditions,
    installedDecorations: installedTerrariumDecorations(state),
    conditionScale: terrarium.conditionScale,
  });
  const comfort = deriveTerrariumComfort({
    conditions,
    preferredRanges: profile?.preferredRanges ?? terrarium.defaultPreferredRanges,
    conditionScale: terrarium.conditionScale,
    thresholds: terrarium.comfortThresholds,
    biologicalAgeRates: terrarium.biologicalAgeRates,
  });
  return Object.freeze({
    conditions,
    comfortState: comfort.state,
    comfortMilli: comfort.comfortMilli,
    biologicalAgeRateMilli: comfort.biologicalAgeRateMilli,
    preferenceKey: profile?.key ?? null,
    preferenceDisplayName: profile?.displayName ?? terrarium.defaultPreferenceDisplayName,
  });
}

function ensurePartnerTerrariumState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerTerrariumState {
  const existing = ctx.db.partnerTerrariumState.petId.find(currentPet.id);
  if (existing) return canonicalizeTerrariumState(existing);
  return ctx.db.partnerTerrariumState.insert({
    petId: currentPet.id,
    playerId: currentPlayer.id,
    stateRevision: 0,
    backgroundKey: DEFAULT_TERRARIUM_BACKGROUND_KEY,
    climateDecorationKey: undefined,
    humidityDecorationKey: undefined,
    lightingDecorationKey: undefined,
    terrainDecorationKey: undefined,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassEnvironmentRuleset.contentRelease,
    rulesetVersion: pulseglassEnvironmentRuleset.rulesetVersion,
  });
}

function resolveTerrariumBackgroundKey(backgroundKey: string): string {
  const normalized = backgroundKey.trim().toLowerCase();
  if (!TERRARIUM_BACKGROUND_KEYS.includes(normalized)) {
    reducerError(
      'terrarium.background_unknown',
      'The requested terrarium background is unavailable',
    );
  }
  return normalized;
}

function updateTerrariumSlot(
  state: StoredPartnerTerrariumState,
  slot: TerrariumSlotKey,
  decorationKey: string | undefined,
): StoredPartnerTerrariumState {
  const canonical = canonicalizeTerrariumState(state);
  switch (slot) {
    case 'temperature':
      return { ...canonical, climateDecorationKey: decorationKey };
    case 'humidity':
      return { ...canonical, humidityDecorationKey: decorationKey };
    case 'lighting':
      return { ...canonical, lightingDecorationKey: decorationKey };
    case 'water':
      return { ...canonical, terrainDecorationKey: decorationKey };
  }
}

function requireOwnedRaisingPet(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  petId: StoredPet['id'],
): StoredPet {
  const currentPet = ctx.db.pet.id.find(petId);
  if (!currentPet || currentPet.playerId.toString() !== currentPlayer.id.toString()) {
    reducerError('partner.not_found', 'The requested partner does not belong to this player');
  }
  if (currentPet.status !== 'active') {
    reducerError(
      'terrarium.partner_resting',
      'Return the partner to a raising slot before changing its terrarium',
    );
  }
  assertPartnerNotOnExpedition(ctx, currentPet);
  assertPartnerLifecycleActionAllowed(ctx, currentPlayer, currentPet);
  return currentPet;
}

function firstEligibleTerrariumExposureKey(
  currentPet: StoredPet,
  exposureKeys: readonly string[],
): string | null {
  for (const exposureKey of exposureKeys) {
    const exposure = pulseglassEnvironmentRuleset.exposures.find(
      (candidate) => candidate.key === exposureKey,
    );
    if (
      exposure?.sourceKind === 'habitat_interaction' &&
      exposure.eligibleSpeciesKeys.some((speciesKey) => speciesKey === currentPet.speciesKey) &&
      exposure.eligibleStages.some((stage) => stage === currentPet.stage)
    ) {
      return exposure.key;
    }
  }
  return null;
}

function persistTerrariumConfiguration(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  currentState: StoredPartnerTerrariumState,
  commandKey: string,
  commandId: string,
  action: 'place' | 'remove',
  slot: TerrariumSlotKey,
  decorationKeyAfter: string | undefined,
): StoredPartnerTerrariumState {
  const decorationKeyBefore = terrariumDecorationKeyForSlot(currentState, slot);
  const before = derivePartnerTerrariumSnapshot(currentPet, currentState);
  const nextRevision = currentState.stateRevision + 1;
  const candidate = updateTerrariumSlot(currentState, slot, decorationKeyAfter);
  const nextState = ctx.db.partnerTerrariumState.petId.update({
    ...candidate,
    stateRevision: nextRevision,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassEnvironmentRuleset.contentRelease,
    rulesetVersion: pulseglassEnvironmentRuleset.rulesetVersion,
  });
  const after = derivePartnerTerrariumSnapshot(currentPet, nextState);
  const moodDelta = deriveTerrariumMoodDelta({
    comfortBefore: before.comfortMilli,
    comfortAfter: after.comfortMilli,
    moodDeltaPerComfortPoint: pulseglassEnvironmentRuleset.terrarium.moodDeltaPerComfortPoint,
    maximumMoodDelta: pulseglassEnvironmentRuleset.terrarium.maximumMoodDelta,
  });
  const currentCare = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
  const nextCare = applyCareEffect(currentCare.snapshot, {
    satiety: 0,
    energy: 0,
    hygiene: 0,
    mood: moodDelta,
  });
  persistCurrentCare(
    ctx,
    currentPet,
    { snapshot: nextCare, remainders: currentCare.remainders },
    1,
  );
  ctx.db.partnerTerrariumEvent.insert({
    id: `${commandKey}:terrarium`,
    petId: currentPet.id,
    playerId: currentPlayer.id,
    commandId: commandId.trim().toLowerCase(),
    action,
    slotKey: slot,
    decorationKeyBefore,
    decorationKeyAfter,
    stateRevisionBefore: currentState.stateRevision,
    stateRevisionAfter: nextRevision,
    temperatureBefore: before.conditions.temperature,
    humidityBefore: before.conditions.humidity,
    lightBefore: before.conditions.light,
    waterBefore: before.conditions.water,
    temperatureAfter: after.conditions.temperature,
    humidityAfter: after.conditions.humidity,
    lightAfter: after.conditions.light,
    waterAfter: after.conditions.water,
    comfortBefore: before.comfortMilli,
    comfortAfter: after.comfortMilli,
    moodDelta,
    biologicalAgeRateMilliAfter: after.biologicalAgeRateMilli,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassEnvironmentRuleset.contentRelease,
    rulesetVersion: pulseglassEnvironmentRuleset.rulesetVersion,
  });
  setPartnerLifecycleRate(
    ctx,
    currentPlayer,
    currentPet,
    after.biologicalAgeRateMilli,
    'terrarium_changed',
  );
  return nextState;
}

function ensurePartnerProvenance(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  provenanceSource: 'hatch' | 'tutorial_companion_hatch' | 'legacy_hatch' | 'migration_backfill',
): StoredPartnerProvenance {
  const originEgg = ctx.db.ownedEgg.id.find(currentPet.originEggId);
  if (!originEgg || originEgg.playerId.toString() !== currentPlayer.id.toString()) {
    throw new Error('provenance.origin_egg_missing: partner origin Egg could not be resolved');
  }
  const starter = pulseglassFoundationStarterCatalog.starters.find(
    (candidate) => candidate.key === originEgg.starterKey,
  );
  if (!starter) {
    throw new Error('provenance.starter_unknown: partner starter provenance is not canonical');
  }
  const starterRecord = ctx.db.starterSelection.playerId.find(currentPlayer.id);
  const matchesStarterSelection =
    starterRecord?.eggId.toString() === originEgg.id.toString() &&
    starterRecord.starterKey === starter.key;
  const companionClaim = ctx.db.playerLibraryRewardClaim.id.find(
    libraryRewardClaimId(currentPlayer, pulseglassLibraryRuleset.tutorialCompanionEgg.rewardKey),
  );
  const matchesTutorialCompanionClaim =
    companionClaim?.rewardKey === pulseglassLibraryRuleset.tutorialCompanionEgg.rewardKey &&
    companionClaim.resultRef === originEgg.id.toString() &&
    originEgg.starterKey === pulseglassLibraryRuleset.tutorialCompanionEgg.starterKey;
  const matchesLegacyEgg = Array.from(
    ctx.db.partnerLegacyRecord.playerId.filter(currentPlayer.id),
  ).some((record) => record.eligible && record.eggId?.toString() === originEgg.id.toString());
  const provenanceAllowed =
    provenanceSource === 'hatch'
      ? matchesStarterSelection
      : provenanceSource === 'tutorial_companion_hatch'
        ? matchesTutorialCompanionClaim
        : provenanceSource === 'legacy_hatch'
          ? matchesLegacyEgg
          : matchesStarterSelection || matchesTutorialCompanionClaim || matchesLegacyEgg;
  if (!provenanceAllowed) {
    throw new Error('provenance.selection_mismatch: partner starter selection is inconsistent');
  }

  const existing = ctx.db.partnerProvenance.petId.find(currentPet.id);
  if (existing) {
    if (
      existing.playerId.toString() !== currentPlayer.id.toString() ||
      existing.originEggId.toString() !== originEgg.id.toString() ||
      existing.starterKey !== starter.key ||
      existing.originLineKey !== starter.lineKey
    ) {
      throw new Error('provenance.origin_mismatch: stored partner provenance is inconsistent');
    }
    return existing;
  }

  return ctx.db.partnerProvenance.insert({
    petId: currentPet.id,
    playerId: currentPlayer.id,
    originEggId: originEgg.id,
    starterKey: starter.key,
    originLineKey: starter.lineKey,
    provenanceSource,
    establishedAt: provenanceSource === 'migration_backfill' ? currentPet.bornAt : ctx.timestamp,
    contentRelease: originEgg.contentRelease,
    rulesetVersion: originEgg.rulesetVersion,
  });
}

function priorRandomEventSelections(
  ctx: GameReducerContext,
  currentPet: StoredPet,
): readonly StoredRandomEventSelection[] {
  return Array.from(ctx.db.randomEventSelection.petId.filter(currentPet.id)).sort((left, right) =>
    Number(left.selectedAt.toMillis() - right.selectedAt.toMillis()),
  );
}

function randomEventLifecycleFromRow(
  instance: StoredRandomEventInstance,
): RandomEventInstanceLifecycle {
  return Object.freeze({
    shape: instance.shape as RandomEventInstanceLifecycle['shape'],
    status: instance.status as RandomEventInstanceLifecycle['status'],
    offeredAtMilliseconds: Number(instance.offeredAt.toMillis()),
    responseDeadlineMilliseconds: instance.responseDeadline
      ? Number(instance.responseDeadline.toMillis())
      : null,
    defaultChoiceKey: instance.defaultChoiceKey ?? null,
    resolvedChoiceKey: instance.resolvedChoiceKey ?? null,
    resolutionSource:
      (instance.resolutionSource as RandomEventInstanceLifecycle['resolutionSource']) ?? null,
    resolvedAtMilliseconds: instance.resolvedAt ? Number(instance.resolvedAt.toMillis()) : null,
    dismissedAtMilliseconds: instance.dismissedAt ? Number(instance.dismissedAt.toMillis()) : null,
  });
}

function timestampFromMilliseconds(milliseconds: number): Timestamp {
  return Timestamp.fromDate(new Date(milliseconds));
}

function persistRandomEventLifecycle(
  ctx: GameReducerContext,
  instance: StoredRandomEventInstance,
  lifecycle: RandomEventInstanceLifecycle,
): StoredRandomEventInstance {
  return ctx.db.randomEventInstance.id.update({
    ...instance,
    status: lifecycle.status,
    responseDeadline:
      lifecycle.responseDeadlineMilliseconds === null
        ? undefined
        : timestampFromMilliseconds(lifecycle.responseDeadlineMilliseconds),
    defaultChoiceKey: lifecycle.defaultChoiceKey ?? undefined,
    resolvedChoiceKey: lifecycle.resolvedChoiceKey ?? undefined,
    resolutionSource: lifecycle.resolutionSource ?? undefined,
    resolvedAt:
      lifecycle.resolvedAtMilliseconds === null
        ? undefined
        : timestampFromMilliseconds(lifecycle.resolvedAtMilliseconds),
    dismissedAt:
      lifecycle.dismissedAtMilliseconds === null
        ? undefined
        : timestampFromMilliseconds(lifecycle.dismissedAtMilliseconds),
  });
}

function randomEventChoicesForInstance(
  ctx: GameReducerContext,
  instance: StoredRandomEventInstance,
): readonly StoredRandomEventInstanceChoice[] {
  return Object.freeze(
    Array.from(ctx.db.randomEventInstanceChoice.instanceId.filter(instance.id)).sort(
      (left, right) => left.ordinal - right.ordinal,
    ),
  );
}

function randomEventOutcomeReferenceKey(outcome: RandomEventOutcomeDefinition): string | null {
  switch (outcome.operator) {
    case 'journal_observation':
      return outcome.observationKey;
    case 'research_clue':
      return outcome.clueKey;
    case 'personality_impulse':
      return outcome.impulseKey;
    case 'bond_event':
      return outcome.eventKey;
    case 'environment_exposure':
      return outcome.exposureKey;
    case 'evolution_evidence':
      return outcome.evidenceKey;
    case 'care_delta':
    case 'growth_timer_delta':
      return null;
    case 'item_grant':
      return outcome.itemKey;
    case 'health_condition':
      return outcome.conditionKey;
    case 'injury':
      return outcome.injuryKey;
    case 'lifespan_delta':
      return null;
  }
}

function randomEventOutcomeText(outcome: RandomEventOutcomeDefinition): string | null {
  switch (outcome.operator) {
    case 'journal_observation':
    case 'research_clue':
      return outcome.text;
    default:
      return null;
  }
}

function snapshotRandomEventOutcomes(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  instanceId: string,
  choiceKey: string | null,
  outcomes: readonly RandomEventOutcomeDefinition[],
): void {
  try {
    validateRandomEventOutcomes(outcomes);
  } catch (error) {
    if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
    throw error;
  }
  outcomes.forEach((outcome, ordinal) => {
    ctx.db.randomEventInstanceOutcome.insert({
      id: `${instanceId}:outcome:${choiceKey ?? 'automatic'}:${ordinal}`,
      instanceId,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      choiceKey: choiceKey ?? undefined,
      ordinal,
      operator: outcome.operator,
      referenceKey: randomEventOutcomeReferenceKey(outcome) ?? undefined,
      text: randomEventOutcomeText(outcome) ?? undefined,
      satietyDelta: outcome.operator === 'care_delta' ? outcome.satiety : 0,
      energyDelta: outcome.operator === 'care_delta' ? outcome.energy : 0,
      hygieneDelta: outcome.operator === 'care_delta' ? outcome.hygiene : 0,
      moodDelta: outcome.operator === 'care_delta' ? outcome.mood : 0,
      numericDelta:
        outcome.operator === 'evolution_evidence'
          ? outcome.delta
          : outcome.operator === 'growth_timer_delta' || outcome.operator === 'lifespan_delta'
            ? outcome.secondsDelta
            : outcome.operator === 'item_grant'
              ? outcome.quantity
              : 0,
    });
  });
}

function outcomeDefinitionFromRow(
  outcome: StoredRandomEventInstanceOutcome,
): RandomEventOutcomeDefinition {
  switch (outcome.operator) {
    case 'journal_observation':
      if (!outcome.referenceKey || !outcome.text) break;
      return {
        operator: outcome.operator,
        observationKey: outcome.referenceKey,
        text: outcome.text,
      };
    case 'research_clue':
      if (!outcome.referenceKey || !outcome.text) break;
      return { operator: outcome.operator, clueKey: outcome.referenceKey, text: outcome.text };
    case 'care_delta':
      return {
        operator: outcome.operator,
        satiety: outcome.satietyDelta,
        energy: outcome.energyDelta,
        hygiene: outcome.hygieneDelta,
        mood: outcome.moodDelta,
      };
    case 'personality_impulse':
      if (!outcome.referenceKey) break;
      return { operator: outcome.operator, impulseKey: outcome.referenceKey };
    case 'bond_event':
      if (!outcome.referenceKey) break;
      return { operator: outcome.operator, eventKey: outcome.referenceKey };
    case 'environment_exposure':
      if (!outcome.referenceKey) break;
      return { operator: outcome.operator, exposureKey: outcome.referenceKey };
    case 'evolution_evidence':
      if (!outcome.referenceKey) break;
      return {
        operator: outcome.operator,
        evidenceKey: outcome.referenceKey,
        delta: outcome.numericDelta,
      };
    case 'growth_timer_delta':
      return { operator: outcome.operator, secondsDelta: outcome.numericDelta };
    case 'item_grant':
      if (!outcome.referenceKey) break;
      return {
        operator: outcome.operator,
        itemKey: outcome.referenceKey,
        quantity: outcome.numericDelta,
      };
    case 'health_condition':
      if (!outcome.referenceKey) break;
      return { operator: outcome.operator, conditionKey: outcome.referenceKey };
    case 'injury':
      if (!outcome.referenceKey) break;
      return { operator: outcome.operator, injuryKey: outcome.referenceKey };
    case 'lifespan_delta':
      return { operator: outcome.operator, secondsDelta: outcome.numericDelta };
  }
  throw new Error(`random_event.outcome.snapshot_invalid: ${outcome.id}`);
}

function randomEventOutcomesForResolution(
  ctx: GameReducerContext,
  instance: StoredRandomEventInstance,
): readonly StoredRandomEventInstanceOutcome[] {
  const resolvedChoiceKey =
    instance.shape === 'automatic' ? null : (instance.resolvedChoiceKey ?? null);
  if (instance.shape !== 'automatic' && resolvedChoiceKey === null) {
    throw new Error('random_event.outcome.choice_missing: resolved event has no choice');
  }
  return Object.freeze(
    Array.from(ctx.db.randomEventInstanceOutcome.instanceId.filter(instance.id))
      .filter((outcome) => (outcome.choiceKey ?? null) === resolvedChoiceKey)
      .sort((left, right) => left.ordinal - right.ordinal),
  );
}

function recordJournalObservation(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  instance: StoredRandomEventInstance,
  outcome: StoredRandomEventInstanceOutcome,
  definition: Extract<RandomEventOutcomeDefinition, { operator: 'journal_observation' }>,
): StateRevisionApplication {
  const existing = ctx.db.partnerJournalObservation.id.find(outcome.id);
  if (existing) {
    return Object.freeze({
      stateDomain: 'journal',
      stateRevisionBefore: Math.max(0, existing.revision - 1),
      stateRevisionAfter: existing.revision,
      publicSummary: existing.text,
    });
  }
  const stateRevisionBefore = iterableCount(
    ctx.db.partnerJournalObservation.petId.filter(currentPet.id),
  );
  const revision = stateRevisionBefore + 1;
  ctx.db.partnerJournalObservation.insert({
    id: outcome.id,
    instanceId: instance.id,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    formSequence: currentFormSequence(ctx, currentPet),
    revision,
    observationKey: definition.observationKey,
    text: definition.text,
    occurredAt: ctx.timestamp,
    contentRelease: instance.contentRelease,
    rulesetVersion: instance.rulesetVersion,
  });
  return Object.freeze({
    stateDomain: 'journal',
    stateRevisionBefore,
    stateRevisionAfter: revision,
    publicSummary: definition.text,
  });
}

function recordResearchClue(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  instance: StoredRandomEventInstance,
  outcome: StoredRandomEventInstanceOutcome,
  definition: Extract<RandomEventOutcomeDefinition, { operator: 'research_clue' }>,
): StateRevisionApplication {
  const existing = ctx.db.partnerResearchClue.id.find(outcome.id);
  if (existing) {
    return Object.freeze({
      stateDomain: 'research',
      stateRevisionBefore: Math.max(0, existing.revision - 1),
      stateRevisionAfter: existing.revision,
      publicSummary: existing.text,
    });
  }
  const stateRevisionBefore = iterableCount(ctx.db.partnerResearchClue.petId.filter(currentPet.id));
  const revision = stateRevisionBefore + 1;
  ctx.db.partnerResearchClue.insert({
    id: outcome.id,
    instanceId: instance.id,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    formSequence: currentFormSequence(ctx, currentPet),
    revision,
    clueKey: definition.clueKey,
    text: definition.text,
    occurredAt: ctx.timestamp,
    contentRelease: instance.contentRelease,
    rulesetVersion: instance.rulesetVersion,
  });
  return Object.freeze({
    stateDomain: 'research',
    stateRevisionBefore,
    stateRevisionAfter: revision,
    publicSummary: definition.text,
  });
}

function growthStateId(currentPet: StoredPet, formSequence: number): string {
  return `${currentPet.id.toString()}:${formSequence}`;
}

function ensurePartnerGrowthState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredPartnerGrowthState {
  const formSequence = currentFormSequence(ctx, currentPet);
  const id = growthStateId(currentPet, formSequence);
  const existing = ctx.db.partnerGrowthState.id.find(id);
  if (existing) return existing;
  return ctx.db.partnerGrowthState.insert({
    id,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    formSequence,
    stateRevision: 0,
    elapsedSecondsDelta: 0,
    updatedAt: ctx.timestamp,
    contentRelease: currentPet.contentRelease,
    rulesetVersion: currentPet.rulesetVersion,
  });
}

function recordGrowthTimingDelta(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  instance: StoredRandomEventInstance,
  outcome: StoredRandomEventInstanceOutcome,
  requestedSecondsDelta: number,
): StateRevisionApplication {
  const existing = ctx.db.partnerGrowthEvent.id.find(outcome.id);
  if (existing) {
    return Object.freeze({
      stateDomain: 'growth_timer',
      stateRevisionBefore: existing.stateRevisionBefore,
      stateRevisionAfter: existing.stateRevisionAfter,
      publicSummary: 'The event changed this form’s growth timing.',
    });
  }
  const state = ensurePartnerGrowthState(ctx, currentPlayer, currentPet);
  const application = applyGrowthTimingDelta({
    currentSecondsDelta: state.elapsedSecondsDelta,
    requestedSecondsDelta,
    perEventLimitSeconds: 3_600,
    cumulativeLimitSeconds: 86_400,
  });
  const nextRevision = state.stateRevision + 1;
  ctx.db.partnerGrowthState.id.update({
    ...state,
    stateRevision: nextRevision,
    elapsedSecondsDelta: application.nextValue,
    updatedAt: ctx.timestamp,
  });
  ctx.db.partnerGrowthEvent.insert({
    id: outcome.id,
    instanceId: instance.id,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    formSequence: state.formSequence,
    requestedSecondsDelta,
    appliedSecondsDelta: application.appliedDelta,
    elapsedSecondsDeltaBefore: state.elapsedSecondsDelta,
    elapsedSecondsDeltaAfter: application.nextValue,
    stateRevisionBefore: state.stateRevision,
    stateRevisionAfter: nextRevision,
    occurredAt: ctx.timestamp,
    contentRelease: instance.contentRelease,
    rulesetVersion: instance.rulesetVersion,
  });
  return Object.freeze({
    stateDomain: 'growth_timer',
    stateRevisionBefore: state.stateRevision,
    stateRevisionAfter: nextRevision,
    publicSummary:
      application.appliedDelta > 0
        ? 'The partner moved slightly closer to its next growth threshold.'
        : application.appliedDelta < 0
          ? 'The partner’s current growth phase lengthened slightly.'
          : 'The partner’s growth timing remained at its safe limit.',
  });
}

function evolutionEvidenceStateId(
  currentPet: StoredPet,
  formSequence: number,
  evidenceKey: string,
): string {
  return `${currentPet.id.toString()}:${formSequence}:${evidenceKey}`;
}

function ensurePartnerEvolutionEvidenceState(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  evidenceKey: string,
): StoredPartnerEvolutionEvidenceState {
  const formSequence = currentFormSequence(ctx, currentPet);
  const id = evolutionEvidenceStateId(currentPet, formSequence, evidenceKey);
  const existing = ctx.db.partnerEvolutionEvidenceState.id.find(id);
  if (existing) return existing;
  return ctx.db.partnerEvolutionEvidenceState.insert({
    id,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    formSequence,
    evidenceKey,
    value: 0,
    stateRevision: 0,
    updatedAt: ctx.timestamp,
    contentRelease: currentPet.contentRelease,
    rulesetVersion: currentPet.rulesetVersion,
  });
}

function recordEvolutionEvidenceDelta(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  instance: StoredRandomEventInstance,
  outcome: StoredRandomEventInstanceOutcome,
  evidenceKey: string,
  requestedDelta: number,
): StateRevisionApplication {
  const existing = ctx.db.partnerEvolutionEvidenceEvent.id.find(outcome.id);
  if (existing) {
    return Object.freeze({
      stateDomain: 'evolution',
      stateRevisionBefore: existing.stateRevisionBefore,
      stateRevisionAfter: existing.stateRevisionAfter,
      publicSummary: 'The event left a lasting growth memory.',
    });
  }
  const state = ensurePartnerEvolutionEvidenceState(ctx, currentPlayer, currentPet, evidenceKey);
  const application = applyEvolutionEvidenceDelta({
    currentValue: state.value,
    requestedDelta,
    perEventLimit: 100,
    valueLimit: 1_000,
  });
  const nextRevision = state.stateRevision + 1;
  ctx.db.partnerEvolutionEvidenceState.id.update({
    ...state,
    value: application.nextValue,
    stateRevision: nextRevision,
    updatedAt: ctx.timestamp,
  });
  ctx.db.partnerEvolutionEvidenceEvent.insert({
    id: outcome.id,
    instanceId: instance.id,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    formSequence: state.formSequence,
    evidenceKey,
    requestedDelta,
    appliedDelta: application.appliedDelta,
    valueBefore: state.value,
    valueAfter: application.nextValue,
    stateRevisionBefore: state.stateRevision,
    stateRevisionAfter: nextRevision,
    occurredAt: ctx.timestamp,
    contentRelease: instance.contentRelease,
    rulesetVersion: instance.rulesetVersion,
  });
  return Object.freeze({
    stateDomain: 'evolution',
    stateRevisionBefore: state.stateRevision,
    stateRevisionAfter: nextRevision,
    publicSummary: 'The event left a lasting growth memory.',
  });
}

function applyRandomEventOutcome(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  instance: StoredRandomEventInstance,
  outcome: StoredRandomEventInstanceOutcome,
): StateRevisionApplication {
  const definition = outcomeDefinitionFromRow(outcome);
  switch (definition.operator) {
    case 'journal_observation':
      return recordJournalObservation(
        ctx,
        currentPlayer,
        currentPet,
        instance,
        outcome,
        definition,
      );
    case 'research_clue':
      return recordResearchClue(ctx, currentPlayer, currentPet, instance, outcome, definition);
    case 'care_delta': {
      const latestPet = ctx.db.pet.id.find(currentPet.id);
      if (!latestPet) throw new Error('random_event.outcome.pet_missing');
      const currentCare = calculateCurrentCare(ctx, latestPet, ctx.timestamp);
      const nextSnapshot = applyCareEffect(currentCare.snapshot, {
        satiety: definition.satiety,
        energy: definition.energy,
        hygiene: definition.hygiene,
        mood: definition.mood,
      });
      const updatedPet = persistCurrentCare(
        ctx,
        latestPet,
        { snapshot: nextSnapshot, remainders: currentCare.remainders },
        1,
      );
      return Object.freeze({
        stateDomain: 'care',
        stateRevisionBefore: latestPet.stateRevision,
        stateRevisionAfter: updatedPet.stateRevision,
        publicSummary: 'The event gently adjusted the partner’s care state.',
      });
    }
    case 'personality_impulse': {
      const application = recordPersonalityImpulse(
        ctx,
        currentPlayer,
        currentPet,
        outcome.id,
        outcome.id,
        'random_event',
        instance.eventKey,
        definition.impulseKey,
      );
      if (!application) throw new Error('random_event.outcome.personality_not_applied');
      return Object.freeze({
        ...application,
        publicSummary: `A personality tendency developed: ${application.publicSummary}.`,
      });
    }
    case 'bond_event': {
      const application = recordBondEvent(
        ctx,
        currentPlayer,
        currentPet,
        outcome.id,
        definition.eventKey,
      );
      return Object.freeze({
        ...application,
        publicSummary: `A shared memory strengthened the bond: ${application.publicSummary}.`,
      });
    }
    case 'environment_exposure': {
      const application = recordEnvironmentExposure(
        ctx,
        currentPlayer,
        currentPet,
        outcome.id,
        outcome.id,
        definition.exposureKey,
        'random_event',
      );
      return Object.freeze({
        ...application,
        publicSummary: `An environmental affinity shifted: ${application.publicSummary}.`,
      });
    }
    case 'evolution_evidence':
      return recordEvolutionEvidenceDelta(
        ctx,
        currentPlayer,
        currentPet,
        instance,
        outcome,
        definition.evidenceKey,
        definition.delta,
      );
    case 'growth_timer_delta':
      return recordGrowthTimingDelta(
        ctx,
        currentPlayer,
        currentPet,
        instance,
        outcome,
        definition.secondsDelta,
      );
    case 'item_grant':
    case 'health_condition':
    case 'injury':
    case 'lifespan_delta':
      reducerError(
        'random_event.outcome.capability_unavailable',
        `Outcome operator ${definition.operator} is reserved for a later capability`,
      );
  }
}

function applyResolvedRandomEventOutcomes(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  instance: StoredRandomEventInstance,
): void {
  if (instance.status !== 'resolved' && instance.status !== 'expired') return;
  const outcomes = randomEventOutcomesForResolution(ctx, instance);
  if (outcomes.length === 0) return;
  const selection = ctx.db.randomEventSelection.id.find(instance.selectionId);
  if (!selection || selection.formSequence !== currentFormSequence(ctx, currentPet)) {
    reducerError(
      'random_event.outcome.form_stale',
      'The random event no longer belongs to the active partner form',
    );
  }
  try {
    validateRandomEventOutcomes(outcomes.map(outcomeDefinitionFromRow));
  } catch (error) {
    if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
    throw error;
  }
  const resolutionSource = instance.resolutionSource;
  if (!resolutionSource) throw new Error('random_event.outcome.resolution_source_missing');
  for (const outcome of outcomes) {
    if (ctx.db.randomEventOutcomeEvidence.outcomeId.find(outcome.id)) continue;
    const application = applyRandomEventOutcome(ctx, currentPlayer, currentPet, instance, outcome);
    ctx.db.randomEventOutcomeEvidence.insert({
      id: `${outcome.id}:evidence`,
      outcomeId: outcome.id,
      instanceId: instance.id,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      eventKey: instance.eventKey,
      definitionVersion: instance.definitionVersion,
      choiceKey: outcome.choiceKey,
      resolutionSource,
      operator: outcome.operator,
      referenceKey: outcome.referenceKey,
      stateDomain: application.stateDomain,
      stateRevisionBefore: application.stateRevisionBefore,
      stateRevisionAfter: application.stateRevisionAfter,
      publicSummary: application.publicSummary,
      appliedAt: ctx.timestamp,
      contentRelease: instance.contentRelease,
      rulesetVersion: instance.rulesetVersion,
    });
  }
}

function activeRandomEventInstance(
  ctx: GameReducerContext,
  currentPet: StoredPet,
): StoredRandomEventInstance | null {
  let active: StoredRandomEventInstance | null = null;
  for (const instance of ctx.db.randomEventInstance.petId.filter(currentPet.id)) {
    if (instance.status === 'dismissed') continue;
    if (!active || instance.offeredAt.toMillis() > active.offeredAt.toMillis()) active = instance;
  }
  return active;
}

function reconcileRandomEventExpiry(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): StoredRandomEventInstance | null {
  const rest = ctx.db.partnerRestState.petId.find(currentPet.id);
  if (rest && rest.state !== 'awake') return activeRandomEventInstance(ctx, currentPet);
  const instance = activeRandomEventInstance(ctx, currentPet);
  if (
    !instance ||
    instance.status !== 'offered' ||
    instance.shape !== 'timed_choice' ||
    !instance.responseDeadline ||
    ctx.timestamp.toMillis() < instance.responseDeadline.toMillis()
  ) {
    return instance;
  }
  try {
    const expired = persistRandomEventLifecycle(
      ctx,
      instance,
      expireRandomEventInstance({
        lifecycle: randomEventLifecycleFromRow(instance),
        nowMilliseconds: Number(ctx.timestamp.toMillis()),
      }),
    );
    applyResolvedRandomEventOutcomes(ctx, currentPlayer, currentPet, expired);
    return expired;
  } catch (error) {
    if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
    throw error;
  }
}

function materializeRandomEventInstance(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  selectionId: string,
  definition: (typeof pulseglassRandomEventCatalog.events)[number],
): StoredRandomEventInstance {
  const existing = ctx.db.randomEventInstance.id.find(selectionId);
  if (existing) return existing;
  const lifecycle = createRandomEventInstanceLifecycle({
    definition: {
      shape: definition.shape,
      choiceKeys: definition.choices.map((choice) => choice.key),
      responseWindowSeconds: definition.responseWindowSeconds,
      defaultChoiceKey: definition.defaultChoiceKey,
    },
    offeredAtMilliseconds: Number(ctx.timestamp.toMillis()),
  });
  const instance = ctx.db.randomEventInstance.insert({
    id: selectionId,
    selectionId,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    eventKey: definition.key,
    definitionVersion: definition.definitionVersion,
    shape: definition.shape,
    status: lifecycle.status,
    displayName: definition.displayName,
    summary: definition.summary,
    offeredAt: ctx.timestamp,
    responseDeadline:
      lifecycle.responseDeadlineMilliseconds === null
        ? undefined
        : timestampFromMilliseconds(lifecycle.responseDeadlineMilliseconds),
    defaultChoiceKey: lifecycle.defaultChoiceKey ?? undefined,
    resolvedChoiceKey: lifecycle.resolvedChoiceKey ?? undefined,
    resolutionSource: lifecycle.resolutionSource ?? undefined,
    resolvedAt:
      lifecycle.resolvedAtMilliseconds === null
        ? undefined
        : timestampFromMilliseconds(lifecycle.resolvedAtMilliseconds),
    dismissedAt: undefined,
    contentRelease: pulseglassRandomEventCatalog.contentRelease,
    rulesetVersion: pulseglassRandomEventCatalog.rulesetVersion,
  });
  definition.choices.forEach((choice, ordinal) => {
    ctx.db.randomEventInstanceChoice.insert({
      id: `${selectionId}:${choice.key}`,
      instanceId: selectionId,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      choiceKey: choice.key,
      displayName: choice.displayName,
      summary: choice.summary,
      ordinal,
      isDefault: choice.key === definition.defaultChoiceKey,
    });
    snapshotRandomEventOutcomes(
      ctx,
      currentPlayer,
      currentPet,
      selectionId,
      choice.key,
      choice.outcomes,
    );
  });
  if (definition.shape === 'automatic') {
    snapshotRandomEventOutcomes(
      ctx,
      currentPlayer,
      currentPet,
      selectionId,
      null,
      definition.automaticOutcomes,
    );
    applyResolvedRandomEventOutcomes(ctx, currentPlayer, currentPet, instance);
  }
  return instance;
}

function selectRandomEventForFormTransition(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  commandKey: string,
  triggerReason: string,
): void {
  const formSequence = currentFormSequence(ctx, currentPet);
  const selectionId = `${commandKey}:random_event:${formSequence}`;
  if (ctx.db.randomEventSelection.id.find(selectionId)) return;
  if (reconcileRandomEventExpiry(ctx, currentPlayer, currentPet)) return;

  const provenance = ensurePartnerProvenance(ctx, currentPlayer, currentPet, 'migration_backfill');
  const currentCare = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
  const bond = ensurePartnerBondState(ctx, currentPlayer, currentPet);
  const personality = ensurePartnerPersonalityState(ctx, currentPlayer, currentPet);
  const environment = ensurePartnerEnvironmentState(ctx, currentPlayer, currentPet);
  const formHistory = Array.from(ctx.db.petFormHistory.petId.filter(currentPet.id)).sort(
    (left, right) => left.sequence - right.sequence,
  );
  const routeHistory = formHistory.flatMap((row) =>
    row.enteredViaRouteKey ? [row.enteredViaRouteKey] : [],
  );
  const previousSelections = priorRandomEventSelections(ctx, currentPet);
  const result = selectRandomEvent({
    definitions: pulseglassRandomEventCatalog.events,
    scopeBudgets: pulseglassRandomEventCatalog.scopeBudgets,
    context: {
      nowMilliseconds: Number(ctx.timestamp.toMillis()),
      speciesKey: currentPet.speciesKey,
      stage: currentPet.stage,
      originLineKey: provenance.originLineKey,
      formSequence,
      ageSeconds: Math.max(
        0,
        Math.floor(Number(ctx.timestamp.toMillis() - currentPet.bornAt.toMillis()) / 1000),
      ),
      routeHistory,
      priorSelections: previousSelections.map((selection) => ({
        eventKey: selection.selectedEventKey,
        selectedAtMilliseconds: Number(selection.selectedAt.toMillis()),
      })),
      care: currentCare.snapshot,
      bond: {
        experience: bond.experience,
        levelKey: bond.levelKey,
      },
      personality: personalityAxesFromState(personality),
      environment: environmentValuesFromState(environment),
      context: {
        habitatKey: null,
        regionKey: null,
        seasonKey: null,
        expeditionState: null,
        healthState: null,
      },
    },
    random: {
      nextFloat: () => ctx.random(),
      nextInteger: (maxExclusive) => ctx.random.integerInRange(0, maxExclusive - 1),
    },
  });
  const selected = result.selectedDefinition;
  if (
    !selected ||
    result.selectedScope === null ||
    result.scopeRoll === null ||
    result.eventRoll === null
  ) {
    return;
  }

  ctx.db.randomEventSelection.insert({
    id: selectionId,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    triggerReason,
    triggerRef: commandKey,
    formSequence,
    originLineKey: provenance.originLineKey,
    catalogKey: pulseglassRandomEventCatalog.catalogKey,
    catalogVersion: pulseglassRandomEventCatalog.catalogVersion,
    eligibleCount: result.candidates.length,
    selectedEventKey: selected.key,
    selectedDefinitionVersion: selected.definitionVersion,
    selectedScope: result.selectedScope,
    scopeRoll: result.scopeRoll,
    scopeTotalWeight: result.scopeTotalWeight,
    eventRoll: result.eventRoll,
    eventTotalWeight: result.eventTotalWeight,
    randomSeedAt: ctx.timestamp,
    selectedAt: ctx.timestamp,
    contentRelease: pulseglassRandomEventCatalog.contentRelease,
    rulesetVersion: pulseglassRandomEventCatalog.rulesetVersion,
  });
  for (const candidate of result.candidates) {
    ctx.db.randomEventSelectionCandidate.insert({
      id: `${selectionId}:${candidate.eventKey}`,
      selectionId,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      eventKey: candidate.eventKey,
      definitionVersion: candidate.definitionVersion,
      primaryScope: candidate.primaryScope,
      rarityWeight: candidate.rarityWeight,
      scopeBudget: candidate.scopeBudget,
      selected: candidate.eventKey === selected.key,
    });
  }
  materializeRandomEventInstance(ctx, currentPlayer, currentPet, selectionId, selected);
}

function currentFormSequence(ctx: GameReducerContext, currentPet: StoredPet): number {
  return currentPetFormHistory(ctx, currentPet)?.sequence ?? 0;
}

type TrainingProgram = (typeof pulseglassCareRuleset.trainingPrograms)[number];

function requireTrainingProgram(programKey: string): TrainingProgram {
  const program = pulseglassCareRuleset.trainingPrograms.find(
    (candidate) => candidate.key === programKey,
  );
  if (!program)
    reducerError('care.training_program_unknown', 'The training program is unavailable');
  return program;
}

function trainingProgressUnitsForDrill(
  db: GameReducerContext['db'],
  currentPet: StoredPet,
  formSequence: number,
  drillKey: string,
): number {
  const legacyCount = Array.from(db.careEvidenceEvent.petId.filter(currentPet.id)).filter(
    (event) =>
      event.formSequence === formSequence && event.kind === 'train' && event.actionKey === drillKey,
  ).length;
  const sessionUnits = Array.from(db.trainingSession.petId.filter(currentPet.id))
    .filter(
      (session) =>
        session.formSequence === formSequence &&
        session.status === 'completed' &&
        session.drillKey === drillKey,
    )
    .reduce((total, session) => total + session.progressUnits, 0);
  return legacyCount + sessionUnits;
}

function selectTrainingDrillForPartner(
  ctx: GameReducerContext,
  currentPet: StoredPet,
  program: TrainingProgram,
): string {
  const formSequence = currentFormSequence(ctx, currentPet);
  const environmentExposureKeys = new Set(
    Array.from(ctx.db.partnerEnvironmentEvent.petId.filter(currentPet.id))
      .filter((event) => event.formSequence === formSequence)
      .map((event) => event.exposureKey),
  );
  const conditionHistoryKeys = new Set(
    Array.from(ctx.db.partnerHealthEvent.petId.filter(currentPet.id))
      .filter(
        (event) => event.eventType === 'condition_started' && event.conditionKey !== undefined,
      )
      .map((event) => event.conditionKey as string),
  );
  return selectTrainingDrill({
    speciesKey: currentPet.speciesKey,
    programKey: program.key,
    defaultDrillKey: program.defaultDrillKey,
    environmentExposureKeys,
    conditionHistoryKeys,
    pools: pulseglassCareRuleset.trainingDrillPools,
  });
}

function reconcileActiveTrainingSession(
  ctx: GameReducerContext,
  currentPet: StoredPet,
): StoredTrainingSession | null {
  const formSequence = currentFormSequence(ctx, currentPet);
  const active = Array.from(ctx.db.trainingSession.petId.filter(currentPet.id))
    .filter((session) => session.formSequence === formSequence && session.status === 'active')
    .sort((left, right) => Number(right.startedAt.toMillis() - left.startedAt.toMillis()))[0];
  if (!active) return null;
  if (active.expiresAt.toMillis() > ctx.timestamp.toMillis()) return active;
  ctx.db.trainingSession.id.update({ ...active, status: 'expired' });
  return null;
}

function recordCareEvidence(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  commandKey: string,
  commandId: string,
  kind: CareEvidenceKind,
  actionKey: string | null,
  stateRevisionAfter: number,
): void {
  ctx.db.careEvidenceEvent.insert({
    id: commandKey,
    petId: currentPet.id,
    playerId: currentPlayer.id,
    commandId: commandId.trim().toLowerCase(),
    formSequence: currentFormSequence(ctx, currentPet),
    kind,
    actionKey: actionKey ?? undefined,
    stateRevisionBefore: currentPet.stateRevision,
    stateRevisionAfter,
    occurredAt: ctx.timestamp,
    contentRelease: currentPet.contentRelease,
    rulesetVersion: currentPet.rulesetVersion,
  });
}

function blinkseedPollenEvaluation(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  evaluationAtMilliseconds = Number(ctx.timestamp.toMillis()),
) {
  const originEgg = ctx.db.ownedEgg.id.find(currentPet.originEggId);
  const enteredAt = currentFormEnteredAt(ctx, currentPet);
  const freeze = ensurePartnerTimeFreeze(ctx, currentPlayer, currentPet);
  const frozenMilliseconds = currentFormFrozenMillisecondsFromRow(freeze, evaluationAtMilliseconds);
  const elapsedSeconds = Math.max(
    0,
    Math.floor(
      (evaluationAtMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000,
    ),
  );
  return evaluateEvolutionRequirements(blinkseedPollenRequirementSet, {
    'lifecycle.stage_elapsed_seconds': elapsedSeconds,
    'onboarding.acknowledgement_completed': originEgg?.acknowledgementCompletedAt != null,
    'lifecycle.is_active': currentPet.status === 'active',
  });
}

type PollenRookiePolicy = typeof pollenCinderlynPolicy | typeof pollenMirebitPolicy;

const pollenRookiePolicies = Object.freeze<PollenRookiePolicy[]>([
  pollenCinderlynPolicy,
  pollenMirebitPolicy,
]);

function pollenRookiePolicyForRoute(routeKey: string): PollenRookiePolicy | undefined {
  return pollenRookiePolicies.find((policy) => policy.routeKey === routeKey);
}

interface PollenRookieEvaluationResult {
  readonly selection: EvolutionRouteSelection;
  readonly maturityReadyAt: Timestamp;
  readonly careCallSummary: ReturnType<typeof summarizeCareCalls>;
  readonly metrics: EvolutionMetricSnapshot;
}

type ChampionEvolutionPolicy =
  | typeof cinderlynGravemawPolicy
  | typeof cinderlynKilnkinPolicy
  | typeof cinderlynVeilwingPolicy
  | typeof cinderlynRampartuskPolicy
  | typeof cinderlynPatchmirePolicy
  | typeof mirebitPatchmirePolicy
  | typeof mirebitSkyribbonPolicy
  | typeof mirebitTidecoilPolicy
  | typeof mirebitKilnkinPolicy
  | typeof mirebitVeilwingPolicy;

type ChampionRequirementSet =
  | typeof cinderlynGravemawRequirementSet
  | typeof cinderlynKilnkinRequirementSet
  | typeof cinderlynVeilwingRequirementSet
  | typeof cinderlynRampartuskRequirementSet
  | typeof cinderlynPatchmireRequirementSet
  | typeof mirebitPatchmireRequirementSet
  | typeof mirebitSkyribbonRequirementSet
  | typeof mirebitTidecoilRequirementSet
  | typeof mirebitKilnkinRequirementSet
  | typeof mirebitVeilwingRequirementSet;

type BastioraEvolutionPolicy =
  typeof rampartuskBastioraPolicy | typeof veilwingBastioraPolicy | typeof skyribbonBastioraPolicy;

type KernoxEvolutionPolicy =
  typeof gravemawKernoxPolicy | typeof kilnkinKernoxPolicy | typeof tidecoilKernoxPolicy;

type HearthloomEvolutionPolicy = typeof patchmireHearthloomPolicy;

type UltimateEvolutionPolicy =
  BastioraEvolutionPolicy | KernoxEvolutionPolicy | HearthloomEvolutionPolicy;

type MegaEvolutionPolicy = typeof bastioraAuralithSovereignPolicy | typeof kernoxKinetarchPolicy;

type HigherEvolutionPolicy = UltimateEvolutionPolicy | MegaEvolutionPolicy;

type EvolutionTransitionPolicy =
  | typeof blinkseedPollenPolicy
  | PollenRookiePolicy
  | ChampionEvolutionPolicy
  | UltimateEvolutionPolicy
  | MegaEvolutionPolicy;

type BastioraRequirementSet =
  | typeof rampartuskBastioraRequirementSet
  | typeof veilwingBastioraRequirementSet
  | typeof skyribbonBastioraRequirementSet;

type KernoxRequirementSet =
  | typeof gravemawKernoxRequirementSet
  | typeof kilnkinKernoxRequirementSet
  | typeof tidecoilKernoxRequirementSet;

type HearthloomRequirementSet = typeof patchmireHearthloomRequirementSet;

type MegaRequirementSet =
  typeof bastioraAuralithSovereignRequirementSet | typeof kernoxKinetarchRequirementSet;

interface ChampionRouteEvaluationResult {
  readonly policy: ChampionEvolutionPolicy;
  readonly requirementSet: ChampionRequirementSet;
  readonly evaluation: ReturnType<typeof evaluateEvolutionRequirements>;
  readonly maturityReadyAt: Timestamp;
  readonly metrics: EvolutionMetricSnapshot;
  readonly currentLevel: number;
  readonly practiceBattleCount: number;
  readonly guardianInterceptCount: number;
  readonly healthReady: boolean;
  readonly fallbackRoute: boolean;
  readonly instabilitySignalCount: number;
  readonly requiredInstabilitySignalCount: number;
  readonly higherPriorityRouteReady: boolean;
  readonly recoverySignalReady: boolean;
  readonly specializedTrainingCount: number;
  readonly requiredSpecializedTrainingCount: number;
  readonly environmentAffinityMilli: number;
  readonly requiredEnvironmentAffinityMilli: number;
  readonly identitySignalMilli: number;
  readonly requiredIdentitySignalMilli: number;
  readonly careActionCount?: number;
  readonly requiredCareActionCount?: number;
  readonly careStateMilli?: number;
  readonly requiredCareStateMilli?: number;
}

interface RookieChampionEvaluationResult {
  readonly candidates: readonly ChampionRouteEvaluationResult[];
  readonly selected: ChampionRouteEvaluationResult | null;
  readonly displayed: ChampionRouteEvaluationResult;
}

interface UltimateRouteEvaluationResult {
  readonly policy: BastioraEvolutionPolicy;
  readonly requirementSet: BastioraRequirementSet;
  readonly evaluation: ReturnType<typeof evaluateEvolutionRequirements>;
  readonly maturityReadyAt: Timestamp;
  readonly metrics: EvolutionMetricSnapshot;
  readonly currentLevel: number;
  readonly practiceBattleCount: number;
  readonly perimeterCoordinationCount: number;
  readonly routeMasteryTechniqueUseCount: number;
  readonly settlementCorridorExposureCount: number;
  readonly bondMilli: number;
  readonly healthReady: boolean;
  readonly inheritedTechniqueKey: string;
}

interface KernoxRouteEvaluationResult {
  readonly policy: KernoxEvolutionPolicy;
  readonly requirementSet: KernoxRequirementSet;
  readonly evaluation: ReturnType<typeof evaluateEvolutionRequirements>;
  readonly maturityReadyAt: Timestamp;
  readonly metrics: EvolutionMetricSnapshot;
  readonly currentLevel: number;
  readonly practiceBattleCount: number;
  readonly precisionReleaseCount: number;
  readonly dualTechniqueBattleCount: number;
  readonly routeMasteryTechniqueUseCount: number;
  readonly triCoreCalibrationCount: number;
  readonly bondMilli: number;
  readonly healthReady: boolean;
  readonly inheritedTechniqueKey: string;
}

interface HearthloomRouteEvaluationResult {
  readonly policy: HearthloomEvolutionPolicy;
  readonly requirementSet: HearthloomRequirementSet;
  readonly evaluation: ReturnType<typeof evaluateEvolutionRequirements>;
  readonly maturityReadyAt: Timestamp;
  readonly metrics: EvolutionMetricSnapshot;
  readonly currentLevel: number;
  readonly practiceBattleCount: number;
  readonly restorativeWeavingCount: number;
  readonly recoveryTechniqueUseCount: number;
  readonly communityRepairProjectCount: number;
  readonly recoveredMemoryCount: number;
  readonly bondMilli: number;
  readonly careStabilityMilli: number;
  readonly healthReady: boolean;
}

interface MegaRouteEvaluationResult {
  readonly policy: MegaEvolutionPolicy;
  readonly requirementSet: MegaRequirementSet;
  readonly evaluation: ReturnType<typeof evaluateEvolutionRequirements>;
  readonly maturityReadyAt: Timestamp;
  readonly metrics: EvolutionMetricSnapshot;
  readonly currentLevel: number;
  readonly practiceBattleCount: number;
  readonly primaryTechniqueUseCount: number;
  readonly secondaryTechniqueUseCount: number;
  readonly trainingCount: number;
  readonly environmentExposureCount: number;
  readonly distinctBattleKindCount: number;
  readonly bondMilli: number;
  readonly careMistakeCount: number;
  readonly healthReady: boolean;
}

function careMistakeMetricsForForm(
  db: GameReducerContext['db'],
  currentPet: StoredPet,
  formSequence: number,
): EvolutionMetricSnapshot {
  const vpet = db.partnerVPetState.petId.find(currentPet.id);
  if (!vpet || vpet.formSequence !== formSequence) {
    return Object.freeze({
      'care.form_mistake_count': 0,
      'care.hunger_mistake_count': 0,
      'care.exhaustion_mistake_count': 0,
      'care.sleep_preparation_mistake_count': 0,
      'care.current_mistake_streak': 0,
      'care.longest_mistake_streak': 0,
      'care.successful_responses_since_mistake': 0,
      'care.recovery_after_mistake_count': 0,
    });
  }
  return Object.freeze({
    'care.form_mistake_count': vpet.careMistakes,
    'care.hunger_mistake_count': vpet.hungerMistakes,
    'care.exhaustion_mistake_count': vpet.exhaustionMistakes,
    'care.sleep_preparation_mistake_count': vpet.sleepPreparationMistakes,
    'care.current_mistake_streak': vpet.consecutiveMistakes,
    'care.longest_mistake_streak': vpet.longestMistakeStreak,
    'care.successful_responses_since_mistake': vpet.successfulResponsesSinceLastMistake,
    'care.recovery_after_mistake_count': vpet.recoveryAfterMistakeCount,
  });
}

function pollenRookieEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number | null,
): PollenRookieEvaluationResult {
  const currentForm = openPetFormHistory(db.petFormHistory.petId.filter(currentPet.id));
  const formSequence = currentForm?.sequence ?? 0;
  const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
  const careCalls = Array.from(db.partnerCareCall.petId.filter(currentPet.id))
    .filter((row) => row.formSequence === formSequence)
    .map((row) =>
      nowMilliseconds === null
        ? careCallLifecycleFromRow(row)
        : reconcileCareCallLifecycle(careCallLifecycleFromRow(row), nowMilliseconds),
    );
  const careCallSummary = summarizeCareCalls(
    careCalls.filter((call) => {
      const row = db.partnerCareCall.id.find(careCallId(currentPet, formSequence, call.callKey));
      return row?.trigger === 'form_entered';
    }),
  );
  const currentFormCareEvidence = Array.from(
    db.careEvidenceEvent.petId.filter(currentPet.id),
  ).filter((event) => event.formSequence === formSequence);
  const balancedMealCount = currentFormCareEvidence.filter(
    (event) => event.actionKey === 'food.balanced_meal',
  ).length;
  const pulseFocusCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    'training.pulse_focus',
  );
  const currentFormEnvironmentEvents = Array.from(
    db.partnerEnvironmentEvent.petId.filter(currentPet.id),
  ).filter((event) => event.formSequence === formSequence);
  const distinctEnvironmentExposureCount = new Set(
    currentFormEnvironmentEvents.map((event) => event.exposureKey),
  ).size;
  const bondState = db.partnerBondState.petId.find(currentPet.id);
  const personalityState = db.partnerPersonalityState.petId.find(currentPet.id);
  const environmentState = db.partnerEnvironmentState.petId.find(currentPet.id);
  const comparisonEvidence = db.partnerEvolutionEvidenceState.id.find(
    evolutionEvidenceStateId(currentPet, formSequence, 'evidence.pollen.response_consistency'),
  );
  const adaptiveListeningEvidence = db.partnerEvolutionEvidenceState.id.find(
    evolutionEvidenceStateId(currentPet, formSequence, 'evidence.pollen.adaptive_listening'),
  );
  const growthState = db.partnerGrowthState.id.find(growthStateId(currentPet, formSequence));
  const growthSecondsDelta = growthState?.elapsedSecondsDelta ?? 0;
  const freeze = db.partnerTimeFreeze.petId.find(currentPet.id);
  const frozenMilliseconds =
    freeze && nowMilliseconds !== null
      ? currentFormFrozenMillisecondsFromRow(freeze, nowMilliseconds)
      : freeze
        ? Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart)
        : 0;
  const elapsedSeconds = Math.max(
    0,
    nowMilliseconds === null
      ? pollenCinderlynPolicy.minimumStageElapsedSeconds
      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +
          growthSecondsDelta,
  );
  const requiredSeconds = Math.max(
    0,
    pollenCinderlynPolicy.minimumStageElapsedSeconds - growthSecondsDelta,
  );
  const maturityReadyAt = Timestamp.fromDate(
    new Date(Number(enteredAt.toMillis()) + requiredSeconds * 1000 + frozenMilliseconds),
  );
  const axisScale = pulseglassPersonalityRuleset.axisScale;
  const affinityScale = pulseglassEnvironmentRuleset.affinityScale;
  const metrics = Object.freeze({
    ...careMistakeMetricsForForm(db, currentPet, formSequence),
    'lifecycle.stage_elapsed_seconds': elapsedSeconds,
    'lifecycle.is_active': currentPet.status === 'active',
    'care.response_consistency': careCallSummary.responseConsistency,
    'care.unresolved_calls': careCallSummary.unresolvedCount,
    'care.expired_call_count': careCallSummary.expiredCount,
    'care.balanced_meal_count': balancedMealCount,
    'care.pulse_focus_count': pulseFocusCount,
    'bond.experience_normalized': Math.min(1, (bondState?.experience ?? 0) / 1_000),
    'environment.warmth_affinity': Math.min(1, (environmentState?.warmth ?? 0) / affinityScale),
    'environment.moisture_affinity': Math.min(1, (environmentState?.moisture ?? 0) / affinityScale),
    'environment.exploration_affinity': Math.min(
      1,
      (environmentState?.exploration ?? 0) / affinityScale,
    ),
    'environment.distinct_exposure_count': distinctEnvironmentExposureCount,
    'personality.open_expression': Math.min(
      1,
      (Math.max(0, personalityState?.courage ?? 0) +
        Math.max(0, personalityState?.sociability ?? 0) +
        Math.max(0, personalityState?.playfulness ?? 0)) /
        3 /
        axisScale,
    ),
    'personality.patient_adaptation': Math.min(
      1,
      (Math.max(0, personalityState?.patience ?? 0) +
        Math.max(0, personalityState?.resilience ?? 0) +
        Math.max(0, personalityState?.curiosity ?? 0)) /
        3 /
        axisScale,
    ),
    'wellbeing.mood': currentPet.moodMilli / 100_000,
    'evolution.evidence.response_consistency': comparisonEvidence?.value ?? 0,
    'evolution.evidence.adaptive_listening': adaptiveListeningEvidence?.value ?? 0,
  } satisfies EvolutionMetricSnapshot);
  const selection = selectEvolutionRoute(
    [
      {
        definition: pollenCinderlynRequirementSet,
        priority: pollenCinderlynRequirementSet.tieBreak.priority,
      },
      {
        definition: pollenMirebitRequirementSet,
        priority: pollenMirebitRequirementSet.tieBreak.priority,
      },
    ],
    metrics,
  );
  return Object.freeze({ selection, maturityReadyAt, careCallSummary, metrics });
}

function cinderlynRampartuskEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number | null,
): ChampionRouteEvaluationResult {
  const currentForm = openPetFormHistory(db.petFormHistory.petId.filter(currentPet.id));
  const formSequence = currentForm?.sequence ?? 0;
  const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
  const growthState = db.partnerGrowthState.id.find(growthStateId(currentPet, formSequence));
  const growthSecondsDelta = growthState?.elapsedSecondsDelta ?? 0;
  const freeze = db.partnerTimeFreeze.petId.find(currentPet.id);
  const frozenMilliseconds =
    freeze && nowMilliseconds !== null
      ? currentFormFrozenMillisecondsFromRow(freeze, nowMilliseconds)
      : freeze
        ? Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart)
        : 0;
  const elapsedSeconds = Math.max(
    0,
    nowMilliseconds === null
      ? cinderlynRampartuskPolicy.minimumStageElapsedSeconds
      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +
          growthSecondsDelta,
  );
  const requiredSeconds = Math.max(
    0,
    cinderlynRampartuskPolicy.minimumStageElapsedSeconds - growthSecondsDelta,
  );
  const maturityReadyAt = Timestamp.fromDate(
    new Date(Number(enteredAt.toMillis()) + requiredSeconds * 1000 + frozenMilliseconds),
  );
  const currentFormCareEvidence = Array.from(
    db.careEvidenceEvent.petId.filter(currentPet.id),
  ).filter((event) => event.formSequence === formSequence);
  const guardianInterceptCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    'training.guardian_intercept',
  );
  const balancedMealCount = currentFormCareEvidence.filter(
    (event) => event.actionKey === 'food.balanced_meal',
  ).length;
  const practiceBattleCount = Array.from(db.practiceBattle.petId.filter(currentPet.id)).filter(
    (battle) =>
      battle.playerSpeciesKey === cinderlynRampartuskPolicy.fromSpeciesKey &&
      battle.createdAt.toMillis() >= enteredAt.toMillis(),
  ).length;
  const progression = db.partnerProgressionState.petId.find(currentPet.id);
  const currentLevel = progression?.level ?? 1;
  const health = db.partnerHealthState.petId.find(currentPet.id);
  const healthReady = health?.status === 'healthy';
  const personality = db.partnerPersonalityState.petId.find(currentPet.id);
  const bond = db.partnerBondState.petId.find(currentPet.id);
  const axisScale = pulseglassPersonalityRuleset.axisScale;
  const metrics = Object.freeze({
    ...careMistakeMetricsForForm(db, currentPet, formSequence),
    'lifecycle.stage_elapsed_seconds': elapsedSeconds,
    'lifecycle.is_active': currentPet.status === 'active',
    'progression.level': currentLevel,
    'combat.practice_battle_count': practiceBattleCount,
    'training.guardian_intercept_count': guardianInterceptCount,
    'health.is_healthy': healthReady,
    'personality.discipline': Math.min(1, Math.max(0, personality?.discipline ?? 0) / axisScale),
    'personality.protective': Math.min(1, Math.max(0, personality?.sociability ?? 0) / axisScale),
    'bond.experience_normalized': Math.min(1, (bond?.experience ?? 0) / 1_000),
    'care.balanced_meal_count': balancedMealCount,
  } satisfies EvolutionMetricSnapshot);
  return Object.freeze({
    policy: cinderlynRampartuskPolicy,
    requirementSet: cinderlynRampartuskRequirementSet,
    evaluation: evaluateEvolutionRequirements(cinderlynRampartuskRequirementSet, metrics),
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    guardianInterceptCount,
    healthReady,
    fallbackRoute: false,
    instabilitySignalCount: 0,
    requiredInstabilitySignalCount: 0,
    higherPriorityRouteReady: false,
    recoverySignalReady: false,
    specializedTrainingCount: guardianInterceptCount,
    requiredSpecializedTrainingCount: cinderlynRampartuskPolicy.minimumGuardianIntercepts,
    environmentAffinityMilli: 0,
    requiredEnvironmentAffinityMilli: 0,
    identitySignalMilli: 0,
    requiredIdentitySignalMilli: 0,
  });
}

function cinderlynGravemawEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number | null,
): ChampionRouteEvaluationResult {
  const currentForm = openPetFormHistory(db.petFormHistory.petId.filter(currentPet.id));
  const formSequence = currentForm?.sequence ?? 0;
  const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
  const growthState = db.partnerGrowthState.id.find(growthStateId(currentPet, formSequence));
  const growthSecondsDelta = growthState?.elapsedSecondsDelta ?? 0;
  const freeze = db.partnerTimeFreeze.petId.find(currentPet.id);
  const frozenMilliseconds =
    freeze && nowMilliseconds !== null
      ? currentFormFrozenMillisecondsFromRow(freeze, nowMilliseconds)
      : freeze
        ? Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart)
        : 0;
  const elapsedSeconds = Math.max(
    0,
    nowMilliseconds === null
      ? cinderlynGravemawPolicy.minimumStageElapsedSeconds
      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +
          growthSecondsDelta,
  );
  const gravemawRequiredSeconds = Math.max(
    0,
    cinderlynGravemawPolicy.minimumStageElapsedSeconds - growthSecondsDelta,
  );
  const maturityReadyAt = Timestamp.fromDate(
    new Date(Number(enteredAt.toMillis()) + gravemawRequiredSeconds * 1000 + frozenMilliseconds),
  );
  const currentFormCareEvidence = Array.from(
    db.careEvidenceEvent.petId.filter(currentPet.id),
  ).filter((event) => event.formSequence === formSequence);
  const controlledImpactCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    'training.controlled_impact',
  );
  const denseRationCount = currentFormCareEvidence.filter(
    (event) => event.actionKey === 'food.dense_training_ration',
  ).length;
  const trainingCount = currentFormCareEvidence.filter((event) => event.kind === 'train').length;
  const practiceBattleCount = Array.from(db.practiceBattle.petId.filter(currentPet.id)).filter(
    (battle) =>
      battle.playerSpeciesKey === cinderlynGravemawPolicy.fromSpeciesKey &&
      battle.createdAt.toMillis() >= enteredAt.toMillis(),
  ).length;
  const quarryImpactExposureCount = Array.from(
    db.partnerEnvironmentEvent.petId.filter(currentPet.id),
  ).filter(
    (event) =>
      event.formSequence === formSequence && event.exposureKey === 'environment.quarry_impact_zone',
  ).length;
  const progression = db.partnerProgressionState.petId.find(currentPet.id);
  const currentLevel = progression?.level ?? 1;
  const health = db.partnerHealthState.petId.find(currentPet.id);
  const healthReady = health?.status === 'healthy';
  const personality = db.partnerPersonalityState.petId.find(currentPet.id);
  const bond = db.partnerBondState.petId.find(currentPet.id);
  const axisScale = pulseglassPersonalityRuleset.axisScale;
  const powerExpression = Math.min(
    1,
    (Math.max(0, personality?.courage ?? 0) +
      Math.max(0, personality?.aggression ?? 0) +
      Math.max(0, personality?.resilience ?? 0)) /
      3 /
      axisScale,
  );
  const currentSatiety =
    nowMilliseconds === null
      ? currentPet.satietyMilli
      : calculateCurrentCareFromDb(db, currentPet, Timestamp.fromDate(new Date(nowMilliseconds)))
          .snapshot.satiety;
  const metrics = Object.freeze({
    ...careMistakeMetricsForForm(db, currentPet, formSequence),
    'lifecycle.stage_elapsed_seconds': elapsedSeconds,
    'lifecycle.is_active': currentPet.status === 'active',
    'progression.level': currentLevel,
    'combat.practice_battle_count': practiceBattleCount,
    'training.controlled_impact_count': controlledImpactCount,
    'training.current_form_count': trainingCount,
    'care.dense_ration_count': denseRationCount,
    'wellbeing.satiety': currentSatiety / 100_000,
    'personality.power_expression': powerExpression,
    'environment.quarry_impact_exposure_count': quarryImpactExposureCount,
    'health.is_healthy': healthReady,
    'bond.experience_normalized': Math.min(1, (bond?.experience ?? 0) / 1_000),
  } satisfies EvolutionMetricSnapshot);
  const gravemawRequirementEvaluation = evaluateEvolutionRequirements(
    cinderlynGravemawRequirementSet,
    metrics,
  );
  return Object.freeze({
    policy: cinderlynGravemawPolicy,
    requirementSet: cinderlynGravemawRequirementSet,
    evaluation: gravemawRequirementEvaluation,
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    guardianInterceptCount: 0,
    healthReady,
    fallbackRoute: false,
    instabilitySignalCount: 0,
    requiredInstabilitySignalCount: 0,
    higherPriorityRouteReady: false,
    recoverySignalReady: false,
    specializedTrainingCount: controlledImpactCount,
    requiredSpecializedTrainingCount: cinderlynGravemawPolicy.minimumControlledImpact,
    environmentAffinityMilli: 0,
    requiredEnvironmentAffinityMilli: 0,
    identitySignalMilli: Math.round(powerExpression * 1_000),
    requiredIdentitySignalMilli: Math.round(cinderlynGravemawPolicy.minimumPowerExpression * 1_000),
    careActionCount: denseRationCount,
    requiredCareActionCount: cinderlynGravemawPolicy.minimumDenseRations,
    careStateMilli: Math.round((currentSatiety / 100_000) * 1_000),
    requiredCareStateMilli: Math.round(cinderlynGravemawPolicy.minimumSatiety * 1_000),
  });
}

function patchmireEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number | null,
  policy: typeof cinderlynPatchmirePolicy | typeof mirebitPatchmirePolicy,
  requirementSet: typeof cinderlynPatchmireRequirementSet | typeof mirebitPatchmireRequirementSet,
  higherPriorityRouteReady: boolean,
): ChampionRouteEvaluationResult {
  const currentForm = openPetFormHistory(db.petFormHistory.petId.filter(currentPet.id));
  const formSequence = currentForm?.sequence ?? 0;
  const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
  const growthState = db.partnerGrowthState.id.find(growthStateId(currentPet, formSequence));
  const growthSecondsDelta = growthState?.elapsedSecondsDelta ?? 0;
  const freeze = db.partnerTimeFreeze.petId.find(currentPet.id);
  const frozenMilliseconds =
    freeze && nowMilliseconds !== null
      ? currentFormFrozenMillisecondsFromRow(freeze, nowMilliseconds)
      : freeze
        ? Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart)
        : 0;
  const elapsedSeconds = Math.max(
    0,
    nowMilliseconds === null
      ? policy.minimumStageElapsedSeconds
      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +
          growthSecondsDelta,
  );
  const requiredSeconds = Math.max(
    0,
    policy.minimumStageElapsedSeconds - (growthSecondsDelta ?? 0),
  );
  const maturityReadyAt = Timestamp.fromDate(
    new Date(Number(enteredAt.toMillis()) + requiredSeconds * 1000 + frozenMilliseconds),
  );
  const currentFormCareEvidence = Array.from(
    db.careEvidenceEvent.petId.filter(currentPet.id),
  ).filter((event) => event.formSequence === formSequence);
  const trainingCount = currentFormCareEvidence.filter((event) => event.kind === 'train').length;
  const overclockSprintCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    'training.overclock_sprint',
  );
  const practiceBattleCount = Array.from(db.practiceBattle.petId.filter(currentPet.id)).filter(
    (battle) =>
      battle.playerSpeciesKey === policy.fromSpeciesKey &&
      battle.createdAt.toMillis() >= enteredAt.toMillis(),
  ).length;
  const signalStrainCount = Array.from(db.partnerHealthEvent.petId.filter(currentPet.id)).filter(
    (event) =>
      event.eventType === 'condition_started' &&
      event.conditionKey === 'health_condition.signal_strain' &&
      event.occurredAt.toMillis() >= enteredAt.toMillis(),
  ).length;
  const progression = db.partnerProgressionState.petId.find(currentPet.id);
  const currentLevel = progression?.level ?? 1;
  const health = db.partnerHealthState.petId.find(currentPet.id);
  const healthReady = health?.status === 'healthy';
  const personality = db.partnerPersonalityState.petId.find(currentPet.id);
  const axisScale = pulseglassPersonalityRuleset.axisScale;
  const normalizedResilience = Math.min(1, Math.max(0, personality?.resilience ?? 0) / axisScale);
  const recoverySignalReady =
    signalStrainCount >= 1 || overclockSprintCount >= 2 || normalizedResilience >= 0.15;
  const metrics = Object.freeze({
    ...careMistakeMetricsForForm(db, currentPet, formSequence),
    'lifecycle.stage_elapsed_seconds': elapsedSeconds,
    'lifecycle.is_active': currentPet.status === 'active',
    'progression.level': currentLevel,
    'combat.practice_battle_count': practiceBattleCount,
    'training.current_form_count': trainingCount,
    'training.overclock_sprint_count': overclockSprintCount,
    'health.is_healthy': healthReady,
    'health.signal_strain_count': signalStrainCount,
    'personality.resilience': normalizedResilience,
    'evolution.higher_priority_route_ready': higherPriorityRouteReady,
    'evolution.patchmire_recovery_signal_ready': recoverySignalReady,
  } satisfies EvolutionMetricSnapshot);
  const evaluation = evaluateEvolutionRequirements(requirementSet, metrics);
  return Object.freeze({
    policy,
    requirementSet,
    evaluation,
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    guardianInterceptCount: 0,
    healthReady,
    fallbackRoute: true,
    instabilitySignalCount: evaluation.matchedSignalIds.length,
    requiredInstabilitySignalCount: policy.requiredInstabilitySignals,
    higherPriorityRouteReady,
    recoverySignalReady,
    specializedTrainingCount: 0,
    requiredSpecializedTrainingCount: 0,
    environmentAffinityMilli: 0,
    requiredEnvironmentAffinityMilli: 0,
    identitySignalMilli: 0,
    requiredIdentitySignalMilli: 0,
  });
}

function mirebitTidecoilEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number | null,
): ChampionRouteEvaluationResult {
  const currentForm = openPetFormHistory(db.petFormHistory.petId.filter(currentPet.id));
  const formSequence = currentForm?.sequence ?? 0;
  const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
  const growthState = db.partnerGrowthState.id.find(growthStateId(currentPet, formSequence));
  const growthSecondsDelta = growthState?.elapsedSecondsDelta ?? 0;
  const freeze = db.partnerTimeFreeze.petId.find(currentPet.id);
  const frozenMilliseconds =
    freeze && nowMilliseconds !== null
      ? currentFormFrozenMillisecondsFromRow(freeze, nowMilliseconds)
      : freeze
        ? Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart)
        : 0;
  const elapsedSeconds = Math.max(
    0,
    nowMilliseconds === null
      ? mirebitTidecoilPolicy.minimumStageElapsedSeconds
      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +
          growthSecondsDelta,
  );
  const requiredSeconds = Math.max(
    0,
    mirebitTidecoilPolicy.minimumStageElapsedSeconds - growthSecondsDelta,
  );
  const maturityReadyAt = Timestamp.fromDate(
    new Date(Number(enteredAt.toMillis()) + requiredSeconds * 1000 + frozenMilliseconds),
  );
  const currentFormCareEvidence = Array.from(
    db.careEvidenceEvent.petId.filter(currentPet.id),
  ).filter((event) => event.formSequence === formSequence);
  const pressureEnduranceCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    'training.pressure_endurance',
  );
  const balancedMealCount = currentFormCareEvidence.filter(
    (event) => event.actionKey === 'food.balanced_meal',
  ).length;
  const practiceBattleCount = Array.from(db.practiceBattle.petId.filter(currentPet.id)).filter(
    (battle) =>
      battle.playerSpeciesKey === mirebitTidecoilPolicy.fromSpeciesKey &&
      battle.createdAt.toMillis() >= enteredAt.toMillis(),
  ).length;
  const progression = db.partnerProgressionState.petId.find(currentPet.id);
  const currentLevel = progression?.level ?? 1;
  const health = db.partnerHealthState.petId.find(currentPet.id);
  const healthReady = health?.status === 'healthy';
  const personality = db.partnerPersonalityState.petId.find(currentPet.id);
  const bond = db.partnerBondState.petId.find(currentPet.id);
  const environment = db.partnerEnvironmentState.petId.find(currentPet.id);
  const axisScale = pulseglassPersonalityRuleset.axisScale;
  const affinityScale = pulseglassEnvironmentRuleset.affinityScale;
  const moistureAffinity = Math.min(1, Math.max(0, environment?.moisture ?? 0) / affinityScale);
  const patientAdaptation = Math.min(
    1,
    (Math.max(0, personality?.patience ?? 0) +
      Math.max(0, personality?.resilience ?? 0) +
      Math.max(0, personality?.curiosity ?? 0)) /
      3 /
      axisScale,
  );
  const metrics = Object.freeze({
    ...careMistakeMetricsForForm(db, currentPet, formSequence),
    'lifecycle.stage_elapsed_seconds': elapsedSeconds,
    'lifecycle.is_active': currentPet.status === 'active',
    'progression.level': currentLevel,
    'combat.practice_battle_count': practiceBattleCount,
    'training.pressure_endurance_count': pressureEnduranceCount,
    'environment.moisture_affinity': moistureAffinity,
    'health.is_healthy': healthReady,
    'personality.patient_adaptation': patientAdaptation,
    'care.balanced_meal_count': balancedMealCount,
    'bond.experience_normalized': Math.min(1, (bond?.experience ?? 0) / 1_000),
  } satisfies EvolutionMetricSnapshot);
  return Object.freeze({
    policy: mirebitTidecoilPolicy,
    requirementSet: mirebitTidecoilRequirementSet,
    evaluation: evaluateEvolutionRequirements(mirebitTidecoilRequirementSet, metrics),
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    guardianInterceptCount: 0,
    healthReady,
    fallbackRoute: false,
    instabilitySignalCount: 0,
    requiredInstabilitySignalCount: 0,
    higherPriorityRouteReady: false,
    recoverySignalReady: false,
    specializedTrainingCount: pressureEnduranceCount,
    requiredSpecializedTrainingCount: mirebitTidecoilPolicy.minimumPressureEndurance,
    environmentAffinityMilli: Math.round(moistureAffinity * 1_000),
    requiredEnvironmentAffinityMilli: Math.round(
      mirebitTidecoilPolicy.minimumMoistureAffinity * 1_000,
    ),
    identitySignalMilli: 0,
    requiredIdentitySignalMilli: 0,
  });
}

function mirebitSkyribbonEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number | null,
): ChampionRouteEvaluationResult {
  const currentForm = openPetFormHistory(db.petFormHistory.petId.filter(currentPet.id));
  const formSequence = currentForm?.sequence ?? 0;
  const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
  const growthState = db.partnerGrowthState.id.find(growthStateId(currentPet, formSequence));
  const growthSecondsDelta = growthState?.elapsedSecondsDelta ?? 0;
  const freeze = db.partnerTimeFreeze.petId.find(currentPet.id);
  const frozenMilliseconds =
    freeze && nowMilliseconds !== null
      ? currentFormFrozenMillisecondsFromRow(freeze, nowMilliseconds)
      : freeze
        ? Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart)
        : 0;
  const elapsedSeconds = Math.max(
    0,
    nowMilliseconds === null
      ? mirebitSkyribbonPolicy.minimumStageElapsedSeconds
      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +
          growthSecondsDelta,
  );
  const skyribbonRequiredSeconds = Math.max(
    0,
    mirebitSkyribbonPolicy.minimumStageElapsedSeconds - growthSecondsDelta,
  );
  const maturityReadyAt = Timestamp.fromDate(
    new Date(Number(enteredAt.toMillis()) + skyribbonRequiredSeconds * 1000 + frozenMilliseconds),
  );
  const currentFormCareEvidence = Array.from(
    db.careEvidenceEvent.petId.filter(currentPet.id),
  ).filter((event) => event.formSequence === formSequence);
  const crosswindBalanceCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    'training.crosswind_balance',
  );
  const lightExplorerMealCount = currentFormCareEvidence.filter(
    (event) => event.actionKey === 'food.light_explorer_meal',
  ).length;
  const trainingCount = currentFormCareEvidence.filter((event) => event.kind === 'train').length;
  const practiceBattleCount = Array.from(db.practiceBattle.petId.filter(currentPet.id)).filter(
    (battle) =>
      battle.playerSpeciesKey === mirebitSkyribbonPolicy.fromSpeciesKey &&
      battle.createdAt.toMillis() >= enteredAt.toMillis(),
  ).length;
  const openAirCurrentExposureCount = Array.from(
    db.partnerEnvironmentEvent.petId.filter(currentPet.id),
  ).filter(
    (event) =>
      event.formSequence === formSequence && event.exposureKey === 'environment.open_air_current',
  ).length;
  const progression = db.partnerProgressionState.petId.find(currentPet.id);
  const currentLevel = progression?.level ?? 1;
  const health = db.partnerHealthState.petId.find(currentPet.id);
  const healthReady = health?.status === 'healthy';
  const personality = db.partnerPersonalityState.petId.find(currentPet.id);
  const bond = db.partnerBondState.petId.find(currentPet.id);
  const axisScale = pulseglassPersonalityRuleset.axisScale;
  const curiousCalmExpression = Math.min(
    1,
    (Math.max(0, personality?.curiosity ?? 0) +
      Math.max(0, personality?.patience ?? 0) +
      Math.max(0, personality?.discipline ?? 0)) /
      3 /
      axisScale,
  );
  const currentSatiety =
    nowMilliseconds === null
      ? currentPet.satietyMilli
      : calculateCurrentCareFromDb(db, currentPet, Timestamp.fromDate(new Date(nowMilliseconds)))
          .snapshot.satiety;
  const metrics = Object.freeze({
    ...careMistakeMetricsForForm(db, currentPet, formSequence),
    'lifecycle.stage_elapsed_seconds': elapsedSeconds,
    'lifecycle.is_active': currentPet.status === 'active',
    'progression.level': currentLevel,
    'combat.practice_battle_count': practiceBattleCount,
    'training.crosswind_balance_count': crosswindBalanceCount,
    'training.current_form_count': trainingCount,
    'environment.open_air_current_exposure_count': openAirCurrentExposureCount,
    'care.light_explorer_meal_count': lightExplorerMealCount,
    'wellbeing.satiety': currentSatiety / 100_000,
    'personality.curious_calm_expression': curiousCalmExpression,
    'health.is_healthy': healthReady,
    'bond.experience_normalized': Math.min(1, (bond?.experience ?? 0) / 1_000),
  } satisfies EvolutionMetricSnapshot);
  const skyribbonRequirementEvaluation = evaluateEvolutionRequirements(
    mirebitSkyribbonRequirementSet,
    metrics,
  );
  return Object.freeze({
    policy: mirebitSkyribbonPolicy,
    requirementSet: mirebitSkyribbonRequirementSet,
    evaluation: skyribbonRequirementEvaluation,
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    guardianInterceptCount: 0,
    healthReady,
    fallbackRoute: false,
    instabilitySignalCount: 0,
    requiredInstabilitySignalCount: 0,
    higherPriorityRouteReady: false,
    recoverySignalReady: false,
    specializedTrainingCount: crosswindBalanceCount,
    requiredSpecializedTrainingCount: mirebitSkyribbonPolicy.minimumCrosswindBalance,
    environmentAffinityMilli: openAirCurrentExposureCount,
    requiredEnvironmentAffinityMilli: mirebitSkyribbonPolicy.minimumOpenAirCurrentExposure,
    identitySignalMilli: Math.round(curiousCalmExpression * 1_000),
    requiredIdentitySignalMilli: Math.round(
      mirebitSkyribbonPolicy.minimumCuriousCalmExpression * 1_000,
    ),
    careActionCount: lightExplorerMealCount,
    requiredCareActionCount: mirebitSkyribbonPolicy.minimumLightExplorerMeals,
    careStateMilli: Math.round((currentSatiety / 100_000) * 1_000),
    requiredCareStateMilli: Math.round(mirebitSkyribbonPolicy.maximumSatiety * 1_000),
  });
}

function veilwingEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number | null,
  policy: typeof cinderlynVeilwingPolicy | typeof mirebitVeilwingPolicy,
  requirementSet: typeof cinderlynVeilwingRequirementSet | typeof mirebitVeilwingRequirementSet,
): ChampionRouteEvaluationResult {
  const currentForm = openPetFormHistory(db.petFormHistory.petId.filter(currentPet.id));
  const formSequence = currentForm?.sequence ?? 0;
  const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
  const growthState = db.partnerGrowthState.id.find(growthStateId(currentPet, formSequence));
  const growthSecondsDelta = growthState?.elapsedSecondsDelta ?? 0;
  const freeze = db.partnerTimeFreeze.petId.find(currentPet.id);
  const frozenMilliseconds =
    freeze && nowMilliseconds !== null
      ? currentFormFrozenMillisecondsFromRow(freeze, nowMilliseconds)
      : freeze
        ? Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart)
        : 0;
  const elapsedSeconds = Math.max(
    0,
    nowMilliseconds === null
      ? policy.minimumStageElapsedSeconds
      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +
          growthSecondsDelta,
  );
  const veilwingRequiredSeconds = Math.max(
    0,
    policy.minimumStageElapsedSeconds - growthSecondsDelta,
  );
  const maturityReadyAt = Timestamp.fromDate(
    new Date(Number(enteredAt.toMillis()) + veilwingRequiredSeconds * 1000 + frozenMilliseconds),
  );
  const threatIdentificationCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    'training.threat_identification',
  );
  const pulseFocusCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    'training.pulse_focus',
  );
  const practiceBattleCount = Array.from(db.practiceBattle.petId.filter(currentPet.id)).filter(
    (battle) =>
      battle.playerSpeciesKey === policy.fromSpeciesKey &&
      battle.createdAt.toMillis() >= enteredAt.toMillis(),
  ).length;
  const lowLightExposureCount = Array.from(
    db.partnerEnvironmentEvent.petId.filter(currentPet.id),
  ).filter(
    (event) =>
      event.formSequence === formSequence &&
      event.exposureKey === 'environment.low_light_listening_post',
  ).length;
  const progression = db.partnerProgressionState.petId.find(currentPet.id);
  const currentLevel = progression?.level ?? 1;
  const health = db.partnerHealthState.petId.find(currentPet.id);
  const healthReady = health?.status === 'healthy';
  const personality = db.partnerPersonalityState.petId.find(currentPet.id);
  const bond = db.partnerBondState.petId.find(currentPet.id);
  const axisScale = pulseglassPersonalityRuleset.axisScale;
  const discipline = Math.min(1, Math.max(0, personality?.discipline ?? 0) / axisScale);
  const protectiveRestraint = Math.min(
    1,
    (Math.max(0, personality?.discipline ?? 0) +
      Math.max(0, personality?.patience ?? 0) +
      Math.max(0, personality?.resilience ?? 0)) /
      3 /
      axisScale,
  );
  const patientAdaptation = Math.min(
    1,
    (Math.max(0, personality?.patience ?? 0) +
      Math.max(0, personality?.resilience ?? 0) +
      Math.max(0, personality?.curiosity ?? 0)) /
      3 /
      axisScale,
  );
  const metrics = Object.freeze({
    ...careMistakeMetricsForForm(db, currentPet, formSequence),
    'lifecycle.stage_elapsed_seconds': elapsedSeconds,
    'lifecycle.is_active': currentPet.status === 'active',
    'progression.level': currentLevel,
    'combat.practice_battle_count': practiceBattleCount,
    'training.threat_identification_count': threatIdentificationCount,
    'personality.protective_restraint': protectiveRestraint,
    'personality.discipline': discipline,
    'personality.patient_adaptation': patientAdaptation,
    'environment.low_light_exposure_count': lowLightExposureCount,
    'health.is_healthy': healthReady,
    'care.pulse_focus_count': pulseFocusCount,
    'bond.experience_normalized': Math.min(1, (bond?.experience ?? 0) / 1_000),
  } satisfies EvolutionMetricSnapshot);
  return Object.freeze({
    policy,
    requirementSet,
    evaluation: evaluateEvolutionRequirements(requirementSet, metrics),
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    guardianInterceptCount: 0,
    healthReady,
    fallbackRoute: false,
    instabilitySignalCount: 0,
    requiredInstabilitySignalCount: 0,
    higherPriorityRouteReady: false,
    recoverySignalReady: false,
    specializedTrainingCount: threatIdentificationCount,
    requiredSpecializedTrainingCount: policy.minimumThreatIdentification,
    environmentAffinityMilli: 0,
    requiredEnvironmentAffinityMilli: 0,
    identitySignalMilli: Math.round(protectiveRestraint * 1_000),
    requiredIdentitySignalMilli: Math.round(policy.minimumProtectiveRestraint * 1_000),
  });
}

function kilnkinEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number | null,
  policy: typeof cinderlynKilnkinPolicy | typeof mirebitKilnkinPolicy,
  requirementSet: typeof cinderlynKilnkinRequirementSet | typeof mirebitKilnkinRequirementSet,
): ChampionRouteEvaluationResult {
  const currentForm = openPetFormHistory(db.petFormHistory.petId.filter(currentPet.id));
  const formSequence = currentForm?.sequence ?? 0;
  const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
  const growthState = db.partnerGrowthState.id.find(growthStateId(currentPet, formSequence));
  const growthSecondsDelta = growthState?.elapsedSecondsDelta ?? 0;
  const freeze = db.partnerTimeFreeze.petId.find(currentPet.id);
  const frozenMilliseconds =
    freeze && nowMilliseconds !== null
      ? currentFormFrozenMillisecondsFromRow(freeze, nowMilliseconds)
      : freeze
        ? Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart)
        : 0;
  const elapsedSeconds = Math.max(
    0,
    nowMilliseconds === null
      ? policy.minimumStageElapsedSeconds
      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +
          growthSecondsDelta,
  );
  const kilnkinRequiredSeconds = Math.max(
    0,
    policy.minimumStageElapsedSeconds - growthSecondsDelta,
  );
  const maturityReadyAt = Timestamp.fromDate(
    new Date(Number(enteredAt.toMillis()) + kilnkinRequiredSeconds * 1000 + frozenMilliseconds),
  );
  const rhythmVentCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    'training.rhythm_vent',
  );
  const overclockSprintCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    'training.overclock_sprint',
  );
  const practiceBattleCount = Array.from(db.practiceBattle.petId.filter(currentPet.id)).filter(
    (battle) =>
      battle.playerSpeciesKey === policy.fromSpeciesKey &&
      battle.createdAt.toMillis() >= enteredAt.toMillis(),
  ).length;
  const progression = db.partnerProgressionState.petId.find(currentPet.id);
  const currentLevel = progression?.level ?? 1;
  const health = db.partnerHealthState.petId.find(currentPet.id);
  const healthReady = health?.status === 'healthy';
  const personality = db.partnerPersonalityState.petId.find(currentPet.id);
  const environment = db.partnerEnvironmentState.petId.find(currentPet.id);
  const bond = db.partnerBondState.petId.find(currentPet.id);
  const axisScale = pulseglassPersonalityRuleset.axisScale;
  const affinityScale = pulseglassEnvironmentRuleset.affinityScale;
  const energeticExpression = Math.min(
    1,
    (Math.max(0, personality?.courage ?? 0) +
      Math.max(0, personality?.aggression ?? 0) +
      Math.max(0, personality?.playfulness ?? 0)) /
      3 /
      axisScale,
  );
  const patientAdaptation = Math.min(
    1,
    (Math.max(0, personality?.patience ?? 0) +
      Math.max(0, personality?.resilience ?? 0) +
      Math.max(0, personality?.curiosity ?? 0)) /
      3 /
      axisScale,
  );
  const warmthAffinity = Math.min(1, Math.max(0, environment?.warmth ?? 0) / affinityScale);
  const currentEnergy =
    nowMilliseconds === null
      ? currentPet.energyMilli
      : calculateCurrentCareFromDb(db, currentPet, Timestamp.fromDate(new Date(nowMilliseconds)))
          .snapshot.energy;
  const metrics = Object.freeze({
    ...careMistakeMetricsForForm(db, currentPet, formSequence),
    'lifecycle.stage_elapsed_seconds': elapsedSeconds,
    'lifecycle.is_active': currentPet.status === 'active',
    'progression.level': currentLevel,
    'combat.practice_battle_count': practiceBattleCount,
    'training.rhythm_vent_count': rhythmVentCount,
    'training.overclock_sprint_count': overclockSprintCount,
    'environment.warmth_affinity': warmthAffinity,
    'personality.energetic_expression': energeticExpression,
    'personality.patient_adaptation': patientAdaptation,
    'wellbeing.energy': currentEnergy / 100_000,
    'health.is_healthy': healthReady,
    'bond.experience_normalized': Math.min(1, (bond?.experience ?? 0) / 1_000),
  } satisfies EvolutionMetricSnapshot);
  const kilnkinRequirementEvaluation = evaluateEvolutionRequirements(requirementSet, metrics);
  return Object.freeze({
    policy,
    requirementSet,
    evaluation: kilnkinRequirementEvaluation,
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    guardianInterceptCount: 0,
    healthReady,
    fallbackRoute: false,
    instabilitySignalCount: 0,
    requiredInstabilitySignalCount: 0,
    higherPriorityRouteReady: false,
    recoverySignalReady: false,
    specializedTrainingCount: rhythmVentCount,
    requiredSpecializedTrainingCount: policy.minimumRhythmVent,
    environmentAffinityMilli: Math.round(warmthAffinity * 1_000),
    requiredEnvironmentAffinityMilli: Math.round(policy.minimumWarmthAffinity * 1_000),
    identitySignalMilli: Math.round(energeticExpression * 1_000),
    requiredIdentitySignalMilli: Math.round(policy.minimumEnergeticExpression * 1_000),
  });
}

function rookieChampionEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number | null,
): RookieChampionEvaluationResult {
  if (currentPet.speciesKey === cinderlynRampartuskPolicy.fromSpeciesKey) {
    const rampartusk = cinderlynRampartuskEvaluation(
      db,
      currentPlayer,
      currentPet,
      nowMilliseconds,
    );
    const gravemaw = cinderlynGravemawEvaluation(db, currentPlayer, currentPet, nowMilliseconds);
    const veilwing = veilwingEvaluation(
      db,
      currentPlayer,
      currentPet,
      nowMilliseconds,
      cinderlynVeilwingPolicy,
      cinderlynVeilwingRequirementSet,
    );
    const kilnkin = kilnkinEvaluation(
      db,
      currentPlayer,
      currentPet,
      nowMilliseconds,
      cinderlynKilnkinPolicy,
      cinderlynKilnkinRequirementSet,
    );
    const patchmire = patchmireEvaluation(
      db,
      currentPlayer,
      currentPet,
      nowMilliseconds,
      cinderlynPatchmirePolicy,
      cinderlynPatchmireRequirementSet,
      rampartusk.evaluation.ready ||
        gravemaw.evaluation.ready ||
        veilwing.evaluation.ready ||
        kilnkin.evaluation.ready,
    );
    const selected = rampartusk.evaluation.ready
      ? rampartusk
      : gravemaw.evaluation.ready
        ? gravemaw
        : veilwing.evaluation.ready
          ? veilwing
          : kilnkin.evaluation.ready
            ? kilnkin
            : patchmire.evaluation.ready
              ? patchmire
              : null;
    return Object.freeze({
      candidates: Object.freeze([rampartusk, gravemaw, veilwing, kilnkin, patchmire]),
      selected,
      displayed: selected ?? rampartusk,
    });
  }
  if (currentPet.speciesKey === mirebitPatchmirePolicy.fromSpeciesKey) {
    const tidecoil = mirebitTidecoilEvaluation(db, currentPlayer, currentPet, nowMilliseconds);
    const skyribbon = mirebitSkyribbonEvaluation(db, currentPlayer, currentPet, nowMilliseconds);
    const veilwing = veilwingEvaluation(
      db,
      currentPlayer,
      currentPet,
      nowMilliseconds,
      mirebitVeilwingPolicy,
      mirebitVeilwingRequirementSet,
    );
    const kilnkin = kilnkinEvaluation(
      db,
      currentPlayer,
      currentPet,
      nowMilliseconds,
      mirebitKilnkinPolicy,
      mirebitKilnkinRequirementSet,
    );
    const patchmire = patchmireEvaluation(
      db,
      currentPlayer,
      currentPet,
      nowMilliseconds,
      mirebitPatchmirePolicy,
      mirebitPatchmireRequirementSet,
      tidecoil.evaluation.ready ||
        skyribbon.evaluation.ready ||
        veilwing.evaluation.ready ||
        kilnkin.evaluation.ready,
    );
    const selected = tidecoil.evaluation.ready
      ? tidecoil
      : skyribbon.evaluation.ready
        ? skyribbon
        : veilwing.evaluation.ready
          ? veilwing
          : kilnkin.evaluation.ready
            ? kilnkin
            : patchmire.evaluation.ready
              ? patchmire
              : null;
    return Object.freeze({
      candidates: Object.freeze([tidecoil, skyribbon, veilwing, kilnkin, patchmire]),
      selected,
      displayed: selected ?? tidecoil,
    });
  }
  throw new Error(`champion_route.source_unsupported: ${currentPet.speciesKey}`);
}

function championPolicyForRoute(routeKey: string): ChampionEvolutionPolicy | undefined {
  return [
    cinderlynRampartuskPolicy,
    cinderlynGravemawPolicy,
    cinderlynVeilwingPolicy,
    cinderlynKilnkinPolicy,
    cinderlynPatchmirePolicy,
    mirebitTidecoilPolicy,
    mirebitSkyribbonPolicy,
    mirebitVeilwingPolicy,
    mirebitKilnkinPolicy,
    mirebitPatchmirePolicy,
  ].find((policy) => policy.routeKey === routeKey);
}

interface BastioraRouteDefinition {
  readonly policy: BastioraEvolutionPolicy;
  readonly requirementSet: BastioraRequirementSet;
}

const bastioraRoutes = Object.freeze<BastioraRouteDefinition[]>([
  {
    policy: rampartuskBastioraPolicy,
    requirementSet: rampartuskBastioraRequirementSet,
  },
  {
    policy: veilwingBastioraPolicy,
    requirementSet: veilwingBastioraRequirementSet,
  },
  {
    policy: skyribbonBastioraPolicy,
    requirementSet: skyribbonBastioraRequirementSet,
  },
]);

function bastioraRouteForSource(speciesKey: string): BastioraRouteDefinition | undefined {
  return bastioraRoutes.find((route) => route.policy.fromSpeciesKey === speciesKey);
}

function bastioraRouteForRoute(routeKey: string): BastioraRouteDefinition | undefined {
  return bastioraRoutes.find((route) => route.policy.routeKey === routeKey);
}

interface KernoxRouteDefinition {
  readonly policy:
    typeof gravemawKernoxPolicy | typeof kilnkinKernoxPolicy | typeof tidecoilKernoxPolicy;
  readonly requirementSet:
    | typeof gravemawKernoxRequirementSet
    | typeof kilnkinKernoxRequirementSet
    | typeof tidecoilKernoxRequirementSet;
}

const kernoxRoutes = Object.freeze<KernoxRouteDefinition[]>([
  {
    policy: gravemawKernoxPolicy,
    requirementSet: gravemawKernoxRequirementSet,
  },
  {
    policy: kilnkinKernoxPolicy,
    requirementSet: kilnkinKernoxRequirementSet,
  },
  {
    policy: tidecoilKernoxPolicy,
    requirementSet: tidecoilKernoxRequirementSet,
  },
]);

function kernoxRouteForSource(speciesKey: string): KernoxRouteDefinition | undefined {
  return kernoxRoutes.find((route) => route.policy.fromSpeciesKey === speciesKey);
}

function kernoxRouteForRoute(routeKey: string): KernoxRouteDefinition | undefined {
  return kernoxRoutes.find((route) => route.policy.routeKey === routeKey);
}

function hearthloomRouteForSource(speciesKey: string): HearthloomEvolutionPolicy | undefined {
  return patchmireHearthloomPolicy.fromSpeciesKey === speciesKey
    ? patchmireHearthloomPolicy
    : undefined;
}

function hearthloomRouteForRoute(routeKey: string): HearthloomEvolutionPolicy | undefined {
  return patchmireHearthloomPolicy.routeKey === routeKey ? patchmireHearthloomPolicy : undefined;
}

function megaRouteForSource(speciesKey: string): MegaEvolutionPolicy | undefined {
  if (bastioraAuralithSovereignPolicy.fromSpeciesKey === speciesKey) {
    return bastioraAuralithSovereignPolicy;
  }
  if (kernoxKinetarchPolicy.fromSpeciesKey === speciesKey) {
    return kernoxKinetarchPolicy;
  }
  return undefined;
}

function routeInheritedTechniqueKey(
  targetSpeciesKey: string,
  routeKey: string,
  routeFamily: string,
): string {
  const profile = pulseglassCombatRuleset.combatantProfiles.find(
    (candidate) => candidate.speciesKey === targetSpeciesKey,
  );
  const routeTechniqueInheritance =
    profile && 'routeTechniqueInheritance' in profile
      ? profile.routeTechniqueInheritance
      : undefined;
  const techniqueKeys = routeTechniqueInheritance?.find(
    (inheritance) => inheritance.routeKey === routeKey,
  )?.techniqueKeys;
  if (!techniqueKeys || techniqueKeys.length !== 1) {
    throw new Error(`${routeFamily}.route_inheritance_missing: ${routeKey}`);
  }
  return techniqueKeys[0]!;
}

function bastioraInheritedTechniqueKey(routeKey: string): string {
  return routeInheritedTechniqueKey(
    rampartuskBastioraPolicy.targetSpeciesKey,
    routeKey,
    'bastiora',
  );
}

function kernoxInheritedTechniqueKey(routeKey: string): string {
  return routeInheritedTechniqueKey(gravemawKernoxPolicy.targetSpeciesKey, routeKey, 'kernox');
}

function championRouteMasteryTechniqueUseCount(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  enteredAt: Timestamp,
): number {
  const sourceProfile = pulseglassCombatRuleset.combatantProfiles.find(
    (candidate) => candidate.speciesKey === currentPet.speciesKey,
  );
  if (!sourceProfile) return 0;
  const routeTechniqueKeys = new Set<string>(sourceProfile.initialTechniqueKeys);
  const battleIds = new Set(
    Array.from(db.practiceBattle.petId.filter(currentPet.id))
      .filter(
        (battle) =>
          battle.playerSpeciesKey === currentPet.speciesKey &&
          battle.createdAt.toMillis() >= enteredAt.toMillis(),
      )
      .map((battle) => battle.id),
  );
  let useCount = 0;
  for (const event of db.practiceBattleEvent.playerId.filter(currentPlayer.id)) {
    if (!battleIds.has(event.battleId) || event.kind !== 'technique_used') continue;
    try {
      const parsed = JSON.parse(event.eventJson) as Partial<BattleEvent>;
      if (
        parsed.kind === 'technique_used' &&
        parsed.actorId === `pet:${currentPet.id.toString()}` &&
        typeof parsed.techniqueKey === 'string' &&
        routeTechniqueKeys.has(parsed.techniqueKey)
      ) {
        useCount += 1;
      }
    } catch {
      continue;
    }
  }
  return useCount;
}

function championDualTechniqueBattleCount(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  enteredAt: Timestamp,
): number {
  const sourceProfile = pulseglassCombatRuleset.combatantProfiles.find(
    (candidate) => candidate.speciesKey === currentPet.speciesKey,
  );
  if (!sourceProfile || sourceProfile.initialTechniqueKeys.length < 2) return 0;
  const routeTechniqueKeys = new Set<string>(sourceProfile.initialTechniqueKeys);
  const battleIds = new Set(
    Array.from(db.practiceBattle.petId.filter(currentPet.id))
      .filter(
        (battle) =>
          battle.playerSpeciesKey === currentPet.speciesKey &&
          battle.createdAt.toMillis() >= enteredAt.toMillis(),
      )
      .map((battle) => battle.id),
  );
  const usedByBattle = new Map<string, Set<string>>();
  for (const event of db.practiceBattleEvent.playerId.filter(currentPlayer.id)) {
    if (!battleIds.has(event.battleId) || event.kind !== 'technique_used') continue;
    try {
      const parsed = JSON.parse(event.eventJson) as Partial<BattleEvent>;
      if (
        parsed.kind !== 'technique_used' ||
        parsed.actorId !== `pet:${currentPet.id.toString()}` ||
        typeof parsed.techniqueKey !== 'string' ||
        !routeTechniqueKeys.has(parsed.techniqueKey)
      ) {
        continue;
      }
      const used = usedByBattle.get(event.battleId) ?? new Set<string>();
      used.add(parsed.techniqueKey);
      usedByBattle.set(event.battleId, used);
    } catch {
      continue;
    }
  }
  return [...usedByBattle.values()].filter((techniques) => techniques.size >= 2).length;
}

function currentFormTechniqueUseCountByTag(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  enteredAt: Timestamp,
  tag: string,
): number {
  const sourceProfile = pulseglassCombatRuleset.combatantProfiles.find(
    (candidate) => candidate.speciesKey === currentPet.speciesKey,
  );
  if (!sourceProfile) return 0;
  const taggedTechniqueKeys = new Set<string>(
    (sourceProfile.techniqueKeys as readonly string[]).filter((techniqueKey) =>
      pulseglassCombatRuleset.techniques
        .find((technique) => technique.key === techniqueKey)
        ?.tags.some((techniqueTag) => techniqueTag === tag),
    ),
  );
  if (taggedTechniqueKeys.size === 0) return 0;
  const battleIds = new Set(
    Array.from(db.practiceBattle.petId.filter(currentPet.id))
      .filter(
        (battle) =>
          battle.playerSpeciesKey === currentPet.speciesKey &&
          battle.createdAt.toMillis() >= enteredAt.toMillis(),
      )
      .map((battle) => battle.id),
  );
  let useCount = 0;
  for (const event of db.practiceBattleEvent.playerId.filter(currentPlayer.id)) {
    if (!battleIds.has(event.battleId) || event.kind !== 'technique_used') continue;
    try {
      const parsed = JSON.parse(event.eventJson) as Partial<BattleEvent>;
      if (
        parsed.kind === 'technique_used' &&
        parsed.actorId === `pet:${currentPet.id.toString()}` &&
        typeof parsed.techniqueKey === 'string' &&
        taggedTechniqueKeys.has(parsed.techniqueKey)
      ) {
        useCount += 1;
      }
    } catch {
      continue;
    }
  }
  return useCount;
}

function bastioraEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number | null,
): UltimateRouteEvaluationResult {
  const route = bastioraRouteForSource(currentPet.speciesKey);
  if (!route) throw new Error(`ultimate_route.source_unsupported: ${currentPet.speciesKey}`);
  const { policy, requirementSet } = route;
  const currentForm = openPetFormHistory(db.petFormHistory.petId.filter(currentPet.id));
  const formSequence = currentForm?.sequence ?? 0;
  const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
  const growthState = db.partnerGrowthState.id.find(growthStateId(currentPet, formSequence));
  const growthSecondsDelta = growthState?.elapsedSecondsDelta ?? 0;
  const freeze = db.partnerTimeFreeze.petId.find(currentPet.id);
  const frozenMilliseconds =
    freeze && nowMilliseconds !== null
      ? currentFormFrozenMillisecondsFromRow(freeze, nowMilliseconds)
      : freeze
        ? Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart)
        : 0;
  const elapsedSeconds = Math.max(
    0,
    nowMilliseconds === null
      ? policy.minimumStageElapsedSeconds
      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +
          growthSecondsDelta,
  );
  const megaRequiredSeconds = Math.max(0, policy.minimumStageElapsedSeconds - growthSecondsDelta);
  const maturityReadyAt = Timestamp.fromDate(
    new Date(Number(enteredAt.toMillis()) + megaRequiredSeconds * 1000 + frozenMilliseconds),
  );
  const currentFormCareEvidence = Array.from(
    db.careEvidenceEvent.petId.filter(currentPet.id),
  ).filter((event) => event.formSequence === formSequence);
  const perimeterCoordinationCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    'training.perimeter_coordination',
  );
  const trainingCount = currentFormCareEvidence.filter((event) => event.kind === 'train').length;
  const battleRecord = db.partnerBattleRecord.petId.find(currentPet.id);
  const practiceBattleCount =
    battleRecord?.formSequence === formSequence
      ? battleRecord.currentFormBattles
      : Array.from(db.practiceBattle.petId.filter(currentPet.id)).filter(
          (battle) =>
            battle.playerSpeciesKey === currentPet.speciesKey &&
            battle.createdAt.toMillis() >= enteredAt.toMillis(),
        ).length;
  const routeMasteryTechniqueUseCount = championRouteMasteryTechniqueUseCount(
    db,
    currentPlayer,
    currentPet,
    enteredAt,
  );
  const settlementCorridorExposureCount = Array.from(
    db.partnerEnvironmentEvent.petId.filter(currentPet.id),
  ).filter(
    (event) =>
      event.formSequence === formSequence &&
      event.exposureKey === 'environment.settlement_evacuation_corridor',
  ).length;
  const progression = db.partnerProgressionState.petId.find(currentPet.id);
  const currentLevel = progression?.level ?? 1;
  const health = db.partnerHealthState.petId.find(currentPet.id);
  const healthReady = health?.status === 'healthy';
  const bond = db.partnerBondState.petId.find(currentPet.id);
  const normalizedBond = Math.min(1, (bond?.experience ?? 0) / 1_000);
  const metrics = Object.freeze({
    ...careMistakeMetricsForForm(db, currentPet, formSequence),
    'lifecycle.stage_elapsed_seconds': elapsedSeconds,
    'lifecycle.is_active': currentPet.status === 'active',
    'progression.level': currentLevel,
    'combat.practice_battle_count': practiceBattleCount,
    'combat.route_mastery_technique_use_count': routeMasteryTechniqueUseCount,
    'training.perimeter_coordination_count': perimeterCoordinationCount,
    'training.current_form_count': trainingCount,
    'environment.settlement_corridor_exposure_count': settlementCorridorExposureCount,
    'bond.experience_normalized': normalizedBond,
    'health.is_healthy': healthReady,
  } satisfies EvolutionMetricSnapshot);
  return Object.freeze({
    policy,
    requirementSet,
    evaluation: evaluateEvolutionRequirements(requirementSet, metrics),
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    perimeterCoordinationCount,
    routeMasteryTechniqueUseCount,
    settlementCorridorExposureCount,
    bondMilli: Math.round(normalizedBond * 1_000),
    healthReady,
    inheritedTechniqueKey: bastioraInheritedTechniqueKey(policy.routeKey),
  });
}

function kernoxEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number | null,
): KernoxRouteEvaluationResult {
  const route = kernoxRouteForSource(currentPet.speciesKey);
  if (!route) throw new Error(`kernox_route.source_unsupported: ${currentPet.speciesKey}`);
  const { policy, requirementSet } = route;
  const currentForm = openPetFormHistory(db.petFormHistory.petId.filter(currentPet.id));
  const formSequence = currentForm?.sequence ?? 0;
  const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
  const growthState = db.partnerGrowthState.id.find(growthStateId(currentPet, formSequence));
  const growthSecondsDelta = growthState?.elapsedSecondsDelta ?? 0;
  const freeze = db.partnerTimeFreeze.petId.find(currentPet.id);
  const frozenMilliseconds =
    freeze && nowMilliseconds !== null
      ? currentFormFrozenMillisecondsFromRow(freeze, nowMilliseconds)
      : freeze
        ? Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart)
        : 0;
  const elapsedSeconds = Math.max(
    0,
    nowMilliseconds === null
      ? policy.minimumStageElapsedSeconds
      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +
          growthSecondsDelta,
  );
  const kernoxRequiredSeconds = Math.max(0, policy.minimumStageElapsedSeconds - growthSecondsDelta);
  const maturityReadyAt = Timestamp.fromDate(
    new Date(Number(enteredAt.toMillis()) + kernoxRequiredSeconds * 1000 + frozenMilliseconds),
  );
  const precisionReleaseCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    'training.precision_release',
  );
  const battleRecord = db.partnerBattleRecord.petId.find(currentPet.id);
  const practiceBattleCount =
    battleRecord?.formSequence === formSequence
      ? battleRecord.currentFormBattles
      : Array.from(db.practiceBattle.petId.filter(currentPet.id)).filter(
          (battle) =>
            battle.playerSpeciesKey === currentPet.speciesKey &&
            battle.createdAt.toMillis() >= enteredAt.toMillis(),
        ).length;
  const routeMasteryTechniqueUseCount = championRouteMasteryTechniqueUseCount(
    db,
    currentPlayer,
    currentPet,
    enteredAt,
  );
  const dualTechniqueBattleCount = championDualTechniqueBattleCount(
    db,
    currentPlayer,
    currentPet,
    enteredAt,
  );
  const triCoreCalibrationCount = Array.from(
    db.partnerEnvironmentEvent.petId.filter(currentPet.id),
  ).filter(
    (event) =>
      event.formSequence === formSequence &&
      event.exposureKey === 'environment.tri_core_calibration_platform',
  ).length;
  const progression = db.partnerProgressionState.petId.find(currentPet.id);
  const currentLevel = progression?.level ?? 1;
  const health = db.partnerHealthState.petId.find(currentPet.id);
  const healthReady = health?.status === 'healthy';
  const bond = db.partnerBondState.petId.find(currentPet.id);
  const normalizedBond = Math.min(1, (bond?.experience ?? 0) / 1_000);
  const metrics = Object.freeze({
    ...careMistakeMetricsForForm(db, currentPet, formSequence),
    'lifecycle.stage_elapsed_seconds': elapsedSeconds,
    'lifecycle.is_active': currentPet.status === 'active',
    'progression.level': currentLevel,
    'combat.practice_battle_count': practiceBattleCount,
    'combat.dual_technique_battle_count': dualTechniqueBattleCount,
    'combat.route_mastery_technique_use_count': routeMasteryTechniqueUseCount,
    'training.precision_release_count': precisionReleaseCount,
    'environment.tri_core_calibration_exposure_count': triCoreCalibrationCount,
    'bond.experience_normalized': normalizedBond,
    'health.is_healthy': healthReady,
  } satisfies EvolutionMetricSnapshot);
  return Object.freeze({
    policy,
    requirementSet,
    evaluation: evaluateEvolutionRequirements(requirementSet, metrics),
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    precisionReleaseCount,
    dualTechniqueBattleCount,
    routeMasteryTechniqueUseCount,
    triCoreCalibrationCount,
    bondMilli: Math.round(normalizedBond * 1_000),
    healthReady,
    inheritedTechniqueKey: kernoxInheritedTechniqueKey(policy.routeKey),
  });
}

function hearthloomEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number | null,
): HearthloomRouteEvaluationResult {
  const policy = hearthloomRouteForSource(currentPet.speciesKey);
  if (!policy) throw new Error(`hearthloom_route.source_unsupported: ${currentPet.speciesKey}`);
  const requirementSet = patchmireHearthloomRequirementSet;
  const currentForm = openPetFormHistory(db.petFormHistory.petId.filter(currentPet.id));
  const formSequence = currentForm?.sequence ?? 0;
  const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
  const growthState = db.partnerGrowthState.id.find(growthStateId(currentPet, formSequence));
  const growthSecondsDelta = growthState?.elapsedSecondsDelta ?? 0;
  const freeze = db.partnerTimeFreeze.petId.find(currentPet.id);
  const frozenMilliseconds =
    freeze && nowMilliseconds !== null
      ? currentFormFrozenMillisecondsFromRow(freeze, nowMilliseconds)
      : freeze
        ? Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart)
        : 0;
  const elapsedSeconds = Math.max(
    0,
    nowMilliseconds === null
      ? policy.minimumStageElapsedSeconds
      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +
          growthSecondsDelta,
  );
  const hearthloomRequiredSeconds = Math.max(
    0,
    policy.minimumStageElapsedSeconds - growthSecondsDelta,
  );
  const maturityReadyAt = Timestamp.fromDate(
    new Date(Number(enteredAt.toMillis()) + hearthloomRequiredSeconds * 1000 + frozenMilliseconds),
  );
  const restorativeWeavingCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    'training.restorative_weaving',
  );
  const battleRecord = db.partnerBattleRecord.petId.find(currentPet.id);
  const practiceBattleCount =
    battleRecord?.formSequence === formSequence
      ? battleRecord.currentFormBattles
      : Array.from(db.practiceBattle.petId.filter(currentPet.id)).filter(
          (battle) =>
            battle.playerSpeciesKey === currentPet.speciesKey &&
            battle.createdAt.toMillis() >= enteredAt.toMillis(),
        ).length;
  const recoveryTechniqueUseCount = currentFormTechniqueUseCountByTag(
    db,
    currentPlayer,
    currentPet,
    enteredAt,
    'recovery',
  );
  const communityRepairProjectCount = Array.from(
    db.partnerEnvironmentEvent.petId.filter(currentPet.id),
  ).filter(
    (event) =>
      event.formSequence === formSequence &&
      event.exposureKey === 'environment.community_repair_project',
  ).length;
  const recoveredMemoryCount = Array.from(db.partnerHealthEvent.petId.filter(currentPet.id)).filter(
    (event) => event.eventType === 'recovered',
  ).length;
  const progression = db.partnerProgressionState.petId.find(currentPet.id);
  const currentLevel = progression?.level ?? 1;
  const health = db.partnerHealthState.petId.find(currentPet.id);
  const healthReady = health?.status === 'healthy';
  const bond = db.partnerBondState.petId.find(currentPet.id);
  const normalizedBond = Math.min(1, (bond?.experience ?? 0) / 1_000);
  const careSnapshot =
    nowMilliseconds === null
      ? {
          satiety: currentPet.satietyMilli,
          energy: currentPet.energyMilli,
          hygiene: currentPet.hygieneMilli,
          mood: currentPet.moodMilli,
        }
      : calculateCurrentCareFromDb(db, currentPet, Timestamp.fromDate(new Date(nowMilliseconds)))
          .snapshot;
  const careStability =
    Math.min(careSnapshot.satiety, careSnapshot.energy, careSnapshot.hygiene, careSnapshot.mood) /
    100_000;
  const metrics = Object.freeze({
    ...careMistakeMetricsForForm(db, currentPet, formSequence),
    'lifecycle.stage_elapsed_seconds': elapsedSeconds,
    'lifecycle.is_active': currentPet.status === 'active',
    'progression.level': currentLevel,
    'combat.practice_battle_count': practiceBattleCount,
    'combat.recovery_technique_use_count': recoveryTechniqueUseCount,
    'training.restorative_weaving_count': restorativeWeavingCount,
    'environment.community_repair_project_count': communityRepairProjectCount,
    'health.recovered_memory_count': recoveredMemoryCount,
    'bond.experience_normalized': normalizedBond,
    'wellbeing.care_stability': careStability,
    'health.is_healthy': healthReady,
  } satisfies EvolutionMetricSnapshot);
  return Object.freeze({
    policy,
    requirementSet,
    evaluation: evaluateEvolutionRequirements(requirementSet, metrics),
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    restorativeWeavingCount,
    recoveryTechniqueUseCount,
    communityRepairProjectCount,
    recoveredMemoryCount,
    bondMilli: Math.round(normalizedBond * 1_000),
    careStabilityMilli: Math.round(careStability * 1_000),
    healthReady,
  });
}

function megaEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number | null,
): MegaRouteEvaluationResult {
  const policy = megaRouteForSource(currentPet.speciesKey);
  if (!policy) throw new Error(`mega_route.source_unsupported: ${currentPet.speciesKey}`);
  const requirementSet =
    policy.routeKey === bastioraAuralithSovereignPolicy.routeKey
      ? bastioraAuralithSovereignRequirementSet
      : kernoxKinetarchRequirementSet;
  const currentForm = openPetFormHistory(db.petFormHistory.petId.filter(currentPet.id));
  const formSequence = currentForm?.sequence ?? 0;
  const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
  const growthState = db.partnerGrowthState.id.find(growthStateId(currentPet, formSequence));
  const growthSecondsDelta = growthState?.elapsedSecondsDelta ?? 0;
  const freeze = db.partnerTimeFreeze.petId.find(currentPet.id);
  const frozenMilliseconds =
    freeze && nowMilliseconds !== null
      ? currentFormFrozenMillisecondsFromRow(freeze, nowMilliseconds)
      : freeze
        ? Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart)
        : 0;
  const elapsedSeconds = Math.max(
    0,
    nowMilliseconds === null
      ? policy.minimumStageElapsedSeconds
      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +
          growthSecondsDelta,
  );
  const requiredSeconds = Math.max(0, policy.minimumStageElapsedSeconds - growthSecondsDelta);
  const maturityReadyAt = Timestamp.fromDate(
    new Date(Number(enteredAt.toMillis()) + requiredSeconds * 1000 + frozenMilliseconds),
  );
  const battleRecord = db.partnerBattleRecord.petId.find(currentPet.id);
  const practiceBattleCount =
    battleRecord?.formSequence === formSequence
      ? battleRecord.currentFormBattles
      : Array.from(db.practiceBattle.petId.filter(currentPet.id)).filter(
          (battle) =>
            battle.playerSpeciesKey === currentPet.speciesKey &&
            battle.createdAt.toMillis() >= enteredAt.toMillis(),
        ).length;
  const currentFormBattleEvents = Array.from(
    db.partnerBattleRecordEvent.petId.filter(currentPet.id),
  ).filter((event) => event.formSequence === formSequence);
  const distinctBattleKindCount = new Set(currentFormBattleEvents.map((event) => event.battleKind))
    .size;
  const primaryTechniqueUseCount = currentFormTechniqueUseCountByTag(
    db,
    currentPlayer,
    currentPet,
    enteredAt,
    policy.routeKey === bastioraAuralithSovereignPolicy.routeKey ? 'protection' : 'compression',
  );
  const secondaryTechniqueUseCount =
    policy.routeKey === kernoxKinetarchPolicy.routeKey
      ? currentFormTechniqueUseCountByTag(db, currentPlayer, currentPet, enteredAt, 'release')
      : currentFormTechniqueUseCountByTag(db, currentPlayer, currentPet, enteredAt, 'interception');
  const trainingCount = trainingProgressUnitsForDrill(
    db,
    currentPet,
    formSequence,
    policy.routeKey === bastioraAuralithSovereignPolicy.routeKey
      ? 'training.perimeter_coordination'
      : 'training.precision_release',
  );
  const expectedEnvironmentExposureKey =
    policy.routeKey === bastioraAuralithSovereignPolicy.routeKey
      ? 'environment.settlement_evacuation_corridor'
      : 'environment.tri_core_calibration_platform';
  const environmentExposureCount = Array.from(
    db.partnerEnvironmentEvent.petId.filter(currentPet.id),
  ).filter(
    (event) =>
      event.formSequence === formSequence && event.exposureKey === expectedEnvironmentExposureKey,
  ).length;
  const progression = db.partnerProgressionState.petId.find(currentPet.id);
  const currentLevel = progression?.level ?? 1;
  const health = db.partnerHealthState.petId.find(currentPet.id);
  const healthReady = health?.status === 'healthy';
  const bond = db.partnerBondState.petId.find(currentPet.id);
  const normalizedBond = Math.min(1, (bond?.experience ?? 0) / 1_000);
  const vpet = db.partnerVPetState.petId.find(currentPet.id);
  const careMistakeCount = vpet?.formSequence === formSequence ? vpet.careMistakes : 0;
  const metrics = Object.freeze(
    policy.routeKey === bastioraAuralithSovereignPolicy.routeKey
      ? {
          'lifecycle.stage_elapsed_seconds': elapsedSeconds,
          'lifecycle.is_active': currentPet.status === 'active',
          'progression.level': currentLevel,
          'combat.practice_battle_count': practiceBattleCount,
          'combat.protection_technique_use_count': primaryTechniqueUseCount,
          'training.perimeter_coordination_count': trainingCount,
          'environment.settlement_corridor_exposure_count': environmentExposureCount,
          'bond.experience_normalized': normalizedBond,
          'care.form_mistake_count': careMistakeCount,
          'health.is_healthy': healthReady,
        }
      : {
          'lifecycle.stage_elapsed_seconds': elapsedSeconds,
          'lifecycle.is_active': currentPet.status === 'active',
          'progression.level': currentLevel,
          'combat.practice_battle_count': practiceBattleCount,
          'combat.compression_technique_use_count': primaryTechniqueUseCount,
          'combat.release_technique_use_count': secondaryTechniqueUseCount,
          'combat.distinct_battle_kind_count': distinctBattleKindCount,
          'training.precision_release_count': trainingCount,
          'environment.tri_core_calibration_exposure_count': environmentExposureCount,
          'bond.experience_normalized': normalizedBond,
          'care.form_mistake_count': careMistakeCount,
          'health.is_healthy': healthReady,
        },
  ) satisfies EvolutionMetricSnapshot;
  const effectiveMegaRequirementSet = requirementSet;
  return Object.freeze({
    policy,
    requirementSet: effectiveMegaRequirementSet,
    evaluation: evaluateEvolutionRequirements(effectiveMegaRequirementSet, metrics),
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    primaryTechniqueUseCount,
    secondaryTechniqueUseCount,
    trainingCount,
    environmentExposureCount,
    distinctBattleKindCount,
    bondMilli: Math.round(normalizedBond * 1_000),
    careMistakeCount,
    healthReady,
  });
}

function recordPartnerEvolutionDecision(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  commandKey: string,
  commandId: string,
  evaluation: ReturnType<typeof evaluateEvolutionRequirements>,
  metrics: EvolutionMetricSnapshot,
  policy: EvolutionTransitionPolicy,
): void {
  if (ctx.db.partnerEvolutionDecision.id.find(commandKey)) return;
  ctx.db.partnerEvolutionDecision.insert({
    id: commandKey,
    commandId: commandId.trim().toLowerCase(),
    playerId: currentPlayer.id,
    petId: currentPet.id,
    formSequence: currentFormSequence(ctx, currentPet),
    routeKey: evaluation.routeKey,
    requirementSetKey: evaluation.requirementSetKey,
    sourceSpeciesKey: currentPet.speciesKey,
    sourceStage: currentPet.stage,
    targetSpeciesKey: policy.targetSpeciesKey,
    targetStage: policy.targetStage,
    score: evaluation.score,
    resonanceThreshold: evaluation.resonanceThreshold,
    matchedSignalIdsJson: JSON.stringify(evaluation.matchedSignalIds),
    metricSnapshotJson: JSON.stringify(metrics),
    occurredAt: ctx.timestamp,
    contentRelease: policy.contentRelease,
    rulesetVersion: policy.rulesetVersion,
  });
}

function closeCurrentFormAndEnterEvolution(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  policy: {
    readonly routeKey: string;
    readonly requirementSetKey: string;
    readonly targetSpeciesKey: string;
    readonly targetStage: string;
    readonly contentRelease: string;
    readonly rulesetVersion: string;
  },
  transitionAt = ctx.timestamp,
): void {
  deletePartnerCareCallSchedules(ctx, currentPet);
  const current = currentPetFormHistory(ctx, currentPet);
  let nextSequence = 1;
  if (current) {
    ctx.db.petFormHistory.id.update({ ...current, exitedAt: transitionAt });
    nextSequence = current.sequence + 1;
  } else {
    ctx.db.petFormHistory.insert({
      id: petFormHistoryId(currentPet.id, 0),
      petId: currentPet.id,
      playerId: currentPlayer.id,
      sequence: 0,
      speciesKey: currentPet.speciesKey,
      stage: currentPet.stage,
      enteredAt: currentPet.bornAt,
      exitedAt: transitionAt,
      enteredViaRouteKey: pulseglassHatchPolicy.hatchRouteKey,
      requirementSetKey: pulseglassHatchPolicy.requirementSetKey,
      contentRelease: currentPet.contentRelease,
      rulesetVersion: currentPet.rulesetVersion,
    });
  }

  ctx.db.petFormHistory.insert({
    id: petFormHistoryId(currentPet.id, nextSequence),
    petId: currentPet.id,
    playerId: currentPlayer.id,
    sequence: nextSequence,
    speciesKey: policy.targetSpeciesKey,
    stage: policy.targetStage,
    enteredAt: transitionAt,
    exitedAt: undefined,
    enteredViaRouteKey: policy.routeKey,
    requirementSetKey: policy.requirementSetKey,
    contentRelease: policy.contentRelease,
    rulesetVersion: policy.rulesetVersion,
  });
}

function currentCareWithoutAdvancement(currentPet: StoredPet) {
  return Object.freeze({
    snapshot: Object.freeze({
      satiety: currentPet.satietyMilli,
      energy: currentPet.energyMilli,
      hygiene: currentPet.hygieneMilli,
      mood: currentPet.moodMilli,
      asleep: currentPet.asleep,
    }),
    remainders: Object.freeze({
      satiety: currentPet.satietyRemainder,
      energy: currentPet.energyRemainder,
      hygiene: currentPet.hygieneRemainder,
      mood: currentPet.moodRemainder,
    }),
  });
}

interface AutomaticEvolutionCandidateSnapshot {
  readonly routeKey: string;
  readonly targetSpeciesKey: string;
  readonly ready: boolean;
  readonly score: number;
  readonly blockers: readonly unknown[];
}

function applyAutomaticEvolutionTransition(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  transitionAt: Timestamp,
  triggerRef: string,
  input: {
    readonly policy: EvolutionTransitionPolicy;
    readonly evaluation: ReturnType<typeof evaluateEvolutionRequirements>;
    readonly metrics: EvolutionMetricSnapshot;
    readonly selectionReason: string;
    readonly candidates: readonly AutomaticEvolutionCandidateSnapshot[];
    readonly recordDecision: boolean;
  },
): StoredPet {
  const formSequence = currentFormSequence(ctx, currentPet);
  const resultId = evolutionWindowId(currentPet, formSequence);
  const existingResult = ctx.db.partnerEvolutionWindowResult.id.find(resultId);
  if (existingResult) return ctx.db.pet.id.find(currentPet.id) ?? currentPet;

  const transitionMilliseconds = Number(transitionAt.toMillis());
  const careAtTransition =
    transitionMilliseconds > Number(currentPet.lastStateAt.toMillis())
      ? calculateCurrentCare(ctx, currentPet, transitionAt)
      : currentCareWithoutAdvancement(currentPet);
  const petAtTransition: StoredPet = {
    ...currentPet,
    speciesKey: input.policy.targetSpeciesKey,
    stage: input.policy.targetStage,
    contentRelease: input.policy.contentRelease,
    rulesetVersion: input.policy.rulesetVersion,
    lastStateAt: transitionAt,
    satietyMilli: careAtTransition.snapshot.satiety,
    energyMilli: careAtTransition.snapshot.energy,
    hygieneMilli: careAtTransition.snapshot.hygiene,
    moodMilli: careAtTransition.snapshot.mood,
    satietyRemainder: careAtTransition.remainders.satiety,
    energyRemainder: careAtTransition.remainders.energy,
    hygieneRemainder: careAtTransition.remainders.hygiene,
    moodRemainder: careAtTransition.remainders.mood,
    asleep: careAtTransition.snapshot.asleep,
  };
  const careAtResolution =
    Number(ctx.timestamp.toMillis()) > transitionMilliseconds
      ? calculateCurrentCare(ctx, petAtTransition, ctx.timestamp)
      : careAtTransition;

  ctx.db.partnerEvolutionWindowResult.insert({
    id: resultId,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    formSequence,
    sourceSpeciesKey: currentPet.speciesKey,
    sourceStage: currentPet.stage,
    outcome: 'evolved',
    selectedRouteKey: input.policy.routeKey,
    targetSpeciesKey: input.policy.targetSpeciesKey,
    selectionReason: input.selectionReason,
    scheduledFor: transitionAt,
    resolvedAt: ctx.timestamp,
    metricSnapshotJson: JSON.stringify(input.metrics),
    candidateSnapshotJson: JSON.stringify(input.candidates),
    contentRelease: input.policy.contentRelease,
    rulesetVersion: input.policy.rulesetVersion,
  });
  if (input.recordDecision) {
    recordPartnerEvolutionDecision(
      ctx,
      currentPlayer,
      currentPet,
      `${resultId}:decision`,
      triggerRef,
      input.evaluation,
      input.metrics,
      input.policy,
    );
  }

  closeCurrentFormAndEnterEvolution(ctx, currentPlayer, currentPet, input.policy, transitionAt);
  const evolvedPet = ctx.db.pet.id.update({
    ...petAtTransition,
    lastStateAt: ctx.timestamp,
    stateRevision: currentPet.stateRevision + 1,
    satietyMilli: careAtResolution.snapshot.satiety,
    energyMilli: careAtResolution.snapshot.energy,
    hygieneMilli: careAtResolution.snapshot.hygiene,
    moodMilli: careAtResolution.snapshot.mood,
    satietyRemainder: careAtResolution.remainders.satiety,
    energyRemainder: careAtResolution.remainders.energy,
    hygieneRemainder: careAtResolution.remainders.hygiene,
    moodRemainder: careAtResolution.remainders.mood,
    asleep: careAtResolution.snapshot.asleep,
  });
  updateFreezeBaselineForCurrentForm(ctx, currentPlayer, evolvedPet);
  const updatedPlayer = ctx.db.player.id.update({
    ...currentPlayer,
    tutorialStep: Math.max(
      currentPlayer.tutorialStep,
      input.policy.routeKey === blinkseedPollenPolicy.routeKey ? 4 : 5,
    ),
    updatedAt: ctx.timestamp,
    lastSeenAt: ctx.timestamp,
  });
  ensureAutomaticLibraryMilestones(ctx, updatedPlayer);
  recordBondEvent(
    ctx,
    currentPlayer,
    evolvedPet,
    `automatic-${currentPet.id.toString()}-${formSequence}`,
    'bond.memory.evolution',
  );
  ensurePartnerVPetState(ctx, currentPlayer, evolvedPet, 'evolution');
  ensurePartnerBattleRecord(ctx, currentPlayer, evolvedPet);
  preparePartnerCareCalls(ctx, currentPlayer, evolvedPet, 'evolution');
  ensurePartnerCombatState(ctx, currentPlayer, evolvedPet, 'evolution', input.policy.routeKey);
  ensurePartnerProgressionState(ctx, currentPlayer, evolvedPet);
  reconcilePartnerTechniqueUnlocks(ctx, currentPlayer, evolvedPet);
  selectRandomEventForFormTransition(
    ctx,
    currentPlayer,
    evolvedPet,
    triggerRef,
    'evolution.entered_form',
  );
  ensurePartnerEvolutionClock(ctx, currentPlayer, evolvedPet, 'evolution');
  refreshPartnerLifecycleRateAfterEvolution(ctx, currentPlayer, evolvedPet);
  reconcilePlayerJournalState(ctx, updatedPlayer);
  return evolvedPet;
}

function applyAutomaticBlinkseedTransition(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  transitionAt: Timestamp,
  triggerRef: string,
): StoredPet {
  const formSequence = currentFormSequence(ctx, currentPet);
  const resultId = evolutionWindowId(currentPet, formSequence);
  const existingResult = ctx.db.partnerEvolutionWindowResult.id.find(resultId);
  if (existingResult) return ctx.db.pet.id.find(currentPet.id) ?? currentPet;
  if (currentPet.speciesKey !== blinkseedPollenPolicy.fromSpeciesKey) {
    return currentPet;
  }

  const transitionMilliseconds = Number(transitionAt.toMillis());
  const evaluation = blinkseedPollenEvaluation(
    ctx,
    currentPlayer,
    currentPet,
    transitionMilliseconds,
  );
  if (!evaluation.ready) {
    return currentPet;
  }

  const careAtTransition =
    transitionMilliseconds > Number(currentPet.lastStateAt.toMillis())
      ? calculateCurrentCare(ctx, currentPet, transitionAt)
      : currentCareWithoutAdvancement(currentPet);
  const petAtTransition: StoredPet = {
    ...currentPet,
    speciesKey: blinkseedPollenPolicy.targetSpeciesKey,
    stage: blinkseedPollenPolicy.targetStage,
    contentRelease: blinkseedPollenPolicy.contentRelease,
    rulesetVersion: blinkseedPollenPolicy.rulesetVersion,
    lastStateAt: transitionAt,
    satietyMilli: careAtTransition.snapshot.satiety,
    energyMilli: careAtTransition.snapshot.energy,
    hygieneMilli: careAtTransition.snapshot.hygiene,
    moodMilli: careAtTransition.snapshot.mood,
    satietyRemainder: careAtTransition.remainders.satiety,
    energyRemainder: careAtTransition.remainders.energy,
    hygieneRemainder: careAtTransition.remainders.hygiene,
    moodRemainder: careAtTransition.remainders.mood,
    asleep: careAtTransition.snapshot.asleep,
  };
  const careAtResolution =
    Number(ctx.timestamp.toMillis()) > transitionMilliseconds
      ? calculateCurrentCare(ctx, petAtTransition, ctx.timestamp)
      : careAtTransition;

  ctx.db.partnerEvolutionWindowResult.insert({
    id: resultId,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    formSequence,
    sourceSpeciesKey: currentPet.speciesKey,
    sourceStage: currentPet.stage,
    outcome: 'evolved',
    selectedRouteKey: blinkseedPollenPolicy.routeKey,
    targetSpeciesKey: blinkseedPollenPolicy.targetSpeciesKey,
    selectionReason: 'single_route_due',
    scheduledFor: transitionAt,
    resolvedAt: ctx.timestamp,
    metricSnapshotJson: JSON.stringify({
      stageElapsedSeconds: Math.max(
        0,
        Math.floor(
          (transitionMilliseconds - Number(currentFormEnteredAt(ctx, currentPet).toMillis())) /
            1_000,
        ),
      ),
      active: currentPet.status === 'active',
      acknowledgementCompleted: true,
    }),
    candidateSnapshotJson: JSON.stringify([
      {
        routeKey: blinkseedPollenPolicy.routeKey,
        targetSpeciesKey: blinkseedPollenPolicy.targetSpeciesKey,
        ready: evaluation.ready,
        score: evaluation.score,
        blockers: evaluation.blockers,
      },
    ]),
    contentRelease: blinkseedPollenPolicy.contentRelease,
    rulesetVersion: blinkseedPollenPolicy.rulesetVersion,
  });

  closeCurrentFormAndEnterEvolution(
    ctx,
    currentPlayer,
    currentPet,
    blinkseedPollenPolicy,
    transitionAt,
  );
  const evolvedPet = ctx.db.pet.id.update({
    ...petAtTransition,
    lastStateAt: ctx.timestamp,
    stateRevision: currentPet.stateRevision + 1,
    satietyMilli: careAtResolution.snapshot.satiety,
    energyMilli: careAtResolution.snapshot.energy,
    hygieneMilli: careAtResolution.snapshot.hygiene,
    moodMilli: careAtResolution.snapshot.mood,
    satietyRemainder: careAtResolution.remainders.satiety,
    energyRemainder: careAtResolution.remainders.energy,
    hygieneRemainder: careAtResolution.remainders.hygiene,
    moodRemainder: careAtResolution.remainders.mood,
    asleep: careAtResolution.snapshot.asleep,
  });
  updateFreezeBaselineForCurrentForm(ctx, currentPlayer, evolvedPet);
  const updatedPlayer = ctx.db.player.id.update({
    ...currentPlayer,
    tutorialStep: Math.max(currentPlayer.tutorialStep, 4),
    updatedAt: ctx.timestamp,
    lastSeenAt: ctx.timestamp,
  });
  ensureAutomaticLibraryMilestones(ctx, updatedPlayer);
  recordBondEvent(
    ctx,
    currentPlayer,
    evolvedPet,
    `automatic-${currentPet.id.toString()}-${formSequence}`,
    'bond.memory.evolution',
  );
  ensurePartnerVPetState(ctx, currentPlayer, evolvedPet, 'evolution');
  ensurePartnerBattleRecord(ctx, currentPlayer, evolvedPet);
  preparePartnerCareCalls(ctx, currentPlayer, evolvedPet, 'evolution');
  ensurePartnerCombatState(
    ctx,
    currentPlayer,
    evolvedPet,
    'evolution',
    blinkseedPollenPolicy.routeKey,
  );
  ensurePartnerProgressionState(ctx, currentPlayer, evolvedPet);
  reconcilePartnerTechniqueUnlocks(ctx, currentPlayer, evolvedPet);
  selectRandomEventForFormTransition(
    ctx,
    currentPlayer,
    evolvedPet,
    triggerRef,
    'evolution.entered_form',
  );
  ensurePartnerEvolutionClock(ctx, currentPlayer, evolvedPet, 'evolution');
  refreshPartnerLifecycleRateAfterEvolution(ctx, currentPlayer, evolvedPet);
  return evolvedPet;
}

function applyAutomaticPollenTransition(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  transitionAt: Timestamp,
  triggerRef: string,
): StoredPet {
  if (currentPet.speciesKey !== pollenCinderlynPolicy.fromSpeciesKey) return currentPet;
  const result = pollenRookieEvaluation(
    ctx.db,
    currentPlayer,
    currentPet,
    Number(transitionAt.toMillis()),
  );
  const selection = result.selection.selected
    ? result.selection
    : selectEvolutionRouteAtDeadline(
        [
          {
            definition: pollenCinderlynRequirementSet,
            priority: pollenCinderlynRequirementSet.tieBreak.priority,
          },
          {
            definition: pollenMirebitRequirementSet,
            priority: pollenMirebitRequirementSet.tieBreak.priority,
          },
        ],
        result.metrics,
      );
  const selected = selection.selected;
  if (!selected) return currentPet;
  const policy = pollenRookiePolicyForRoute(selected.routeKey);
  if (!policy) throw new Error(`automatic_rookie.policy_missing: ${selected.routeKey}`);
  return applyAutomaticEvolutionTransition(
    ctx,
    currentPlayer,
    currentPet,
    transitionAt,
    triggerRef,
    {
      policy,
      evaluation: selected.evaluation,
      metrics: result.metrics,
      selectionReason: selection.selectionReason ?? 'deadline_stable_route_key',
      candidates: selection.entries.map((entry) => ({
        routeKey: entry.routeKey,
        targetSpeciesKey:
          pollenRookiePolicyForRoute(entry.routeKey)?.targetSpeciesKey ?? 'species.unknown',
        ready: entry.evaluation.ready,
        score: entry.evaluation.score,
        blockers: entry.evaluation.blockers,
      })),
      recordDecision: false,
    },
  );
}

function applyAutomaticRookieTransition(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  transitionAt: Timestamp,
  triggerRef: string,
): StoredPet {
  if (
    currentPet.speciesKey !== cinderlynRampartuskPolicy.fromSpeciesKey &&
    currentPet.speciesKey !== mirebitPatchmirePolicy.fromSpeciesKey
  ) {
    return currentPet;
  }
  reconcilePartnerHealthState(ctx, currentPlayer, currentPet);
  const result = rookieChampionEvaluation(
    ctx.db,
    currentPlayer,
    currentPet,
    Number(transitionAt.toMillis()),
  );
  const fallbackRouteKey =
    evolutionGrowthFormForSpecies(currentPet.speciesKey)?.fallbackRouteKey ??
    (currentPet.speciesKey === cinderlynRampartuskPolicy.fromSpeciesKey
      ? cinderlynPatchmirePolicy.routeKey
      : mirebitPatchmirePolicy.routeKey);
  const selected =
    result.selected ??
    result.candidates.find((candidate) => candidate.policy.routeKey === fallbackRouteKey) ??
    null;
  if (!selected) return currentPet;
  return applyAutomaticEvolutionTransition(
    ctx,
    currentPlayer,
    currentPet,
    transitionAt,
    triggerRef,
    {
      policy: selected.policy,
      evaluation: selected.evaluation,
      metrics: selected.metrics,
      selectionReason: result.selected ? 'ready_route_due' : 'fallback_route_due',
      candidates: result.candidates.map((candidate) => ({
        routeKey: candidate.policy.routeKey,
        targetSpeciesKey: candidate.policy.targetSpeciesKey,
        ready: candidate.evaluation.ready,
        score: candidate.evaluation.score,
        blockers: candidate.evaluation.blockers,
      })),
      recordDecision: true,
    },
  );
}

type AutomaticUltimateEvaluationResult =
  UltimateRouteEvaluationResult | KernoxRouteEvaluationResult | HearthloomRouteEvaluationResult;

function automaticUltimateEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number,
): AutomaticUltimateEvaluationResult | null {
  if (bastioraRouteForSource(currentPet.speciesKey)) {
    return bastioraEvaluation(db, currentPlayer, currentPet, nowMilliseconds);
  }
  if (kernoxRouteForSource(currentPet.speciesKey)) {
    return kernoxEvaluation(db, currentPlayer, currentPet, nowMilliseconds);
  }
  if (hearthloomRouteForSource(currentPet.speciesKey)) {
    return hearthloomEvaluation(db, currentPlayer, currentPet, nowMilliseconds);
  }
  return null;
}

function automaticMegaEvaluation(
  db: GameReducerContext['db'],
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  nowMilliseconds: number,
): MegaRouteEvaluationResult | null {
  return megaRouteForSource(currentPet.speciesKey)
    ? megaEvaluation(db, currentPlayer, currentPet, nowMilliseconds)
    : null;
}

function closeAutomaticEvolutionWindowAsFailed(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  transitionAt: Timestamp,
  input: {
    readonly policy: HigherEvolutionPolicy;
    readonly metrics: EvolutionMetricSnapshot;
    readonly selectionReason: string;
    readonly candidateSnapshot: unknown;
  },
): void {
  const formSequence = currentFormSequence(ctx, currentPet);
  const resultId = evolutionWindowId(currentPet, formSequence);
  if (ctx.db.partnerEvolutionWindowResult.id.find(resultId)) return;
  ctx.db.partnerEvolutionWindowResult.insert({
    id: resultId,
    playerId: currentPlayer.id,
    petId: currentPet.id,
    formSequence,
    sourceSpeciesKey: currentPet.speciesKey,
    sourceStage: currentPet.stage,
    outcome: 'failed',
    selectedRouteKey: input.policy.routeKey,
    targetSpeciesKey: input.policy.targetSpeciesKey,
    selectionReason: input.selectionReason,
    scheduledFor: transitionAt,
    resolvedAt: ctx.timestamp,
    metricSnapshotJson: JSON.stringify(input.metrics),
    candidateSnapshotJson: JSON.stringify([input.candidateSnapshot]),
    contentRelease: input.policy.contentRelease,
    rulesetVersion: input.policy.rulesetVersion,
  });
  const clock = ctx.db.partnerEvolutionClock.petId.find(currentPet.id);
  if (clock && clock.formSequence === formSequence) {
    ctx.db.partnerEvolutionClock.petId.update({
      ...clock,
      state: 'failed',
      evaluationDueAt: undefined,
      remainingMilliseconds: 0n,
      naturalEvolutionAvailable: false,
      revision: clock.revision + 1,
      updatedAt: ctx.timestamp,
    });
  }
  deletePartnerEvolutionSchedule(ctx, currentPet, formSequence);
}

function applyAutomaticChampionTransition(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  transitionAt: Timestamp,
  triggerRef: string,
): StoredPet {
  const evaluationResult = automaticUltimateEvaluation(
    ctx.db,
    currentPlayer,
    currentPet,
    Number(transitionAt.toMillis()),
  );
  if (!evaluationResult) return currentPet;
  const battleRecord = ensurePartnerBattleRecord(ctx, currentPlayer, currentPet);
  const battleSnapshot = battleRecordSnapshotFromRow(battleRecord);
  const battleAssessment = assessHigherEvolutionBattleRecord(
    battleSnapshot,
    HIGHER_EVOLUTION_MINIMUM_CURRENT_FORM_BATTLES,
  );
  const randomRollRequired =
    evaluationResult.evaluation.ready &&
    battleAssessment.chancePermille > 0 &&
    battleAssessment.chancePermille < 1_000;
  const rollPermille = randomRollRequired ? ctx.random.integerInRange(0, 999) : null;
  const battleRoll = evaluationResult.evaluation.ready
    ? resolveHigherEvolutionBattleRoll(battleAssessment, rollPermille)
    : Object.freeze({
        outcome: 'blocked' as const,
        chancePermille: battleAssessment.chancePermille,
        rollPermille: null,
        succeeded: false,
      });
  const metrics = Object.freeze({
    ...evaluationResult.metrics,
    'combat.current_form_battle_count': battleSnapshot.currentFormBattles,
    'combat.lifetime_battle_count': battleSnapshot.lifetimeBattles,
    'combat.lifetime_win_ratio': battleAssessment.lifetimeWinRatioPermille / 1_000,
    'evolution.battle_chance_permille': battleAssessment.chancePermille,
    'evolution.battle_roll_permille': battleRoll.rollPermille,
  } satisfies EvolutionMetricSnapshot);
  const candidateSnapshot = Object.freeze({
    routeKey: evaluationResult.policy.routeKey,
    targetSpeciesKey: evaluationResult.policy.targetSpeciesKey,
    ready: evaluationResult.evaluation.ready,
    score: evaluationResult.evaluation.score,
    blockers: evaluationResult.evaluation.blockers,
    battleBand: battleAssessment.band,
    minimumCurrentFormBattles: battleAssessment.minimumCurrentFormBattles,
    currentFormBattles: battleSnapshot.currentFormBattles,
    lifetimeWinRatioPermille: battleAssessment.lifetimeWinRatioPermille,
    chancePermille: battleAssessment.chancePermille,
    rollPermille: battleRoll.rollPermille,
  });
  if (!evaluationResult.evaluation.ready) {
    closeAutomaticEvolutionWindowAsFailed(ctx, currentPlayer, currentPet, transitionAt, {
      policy: evaluationResult.policy,
      metrics,
      selectionReason: 'route_requirements_failed',
      candidateSnapshot,
    });
    return currentPet;
  }
  if (!battleRoll.succeeded) {
    closeAutomaticEvolutionWindowAsFailed(ctx, currentPlayer, currentPet, transitionAt, {
      policy: evaluationResult.policy,
      metrics,
      selectionReason:
        battleAssessment.band === 'insufficient_battles'
          ? 'battle_minimum_incomplete'
          : battleAssessment.band === 'blocked'
            ? 'battle_win_ratio_blocked'
            : 'battle_roll_failed',
      candidateSnapshot,
    });
    return currentPet;
  }
  return applyAutomaticEvolutionTransition(
    ctx,
    currentPlayer,
    currentPet,
    transitionAt,
    triggerRef,
    {
      policy: evaluationResult.policy,
      evaluation: evaluationResult.evaluation,
      metrics,
      selectionReason:
        battleAssessment.band === 'guaranteed' ? 'battle_band_guaranteed' : 'battle_roll_succeeded',
      candidates: [candidateSnapshot],
      recordDecision: true,
    },
  );
}

function applyAutomaticUltimateTransition(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  transitionAt: Timestamp,
  triggerRef: string,
): StoredPet {
  const evaluationResult = automaticMegaEvaluation(
    ctx.db,
    currentPlayer,
    currentPet,
    Number(transitionAt.toMillis()),
  );
  if (!evaluationResult) return currentPet;
  const battleRecord = ensurePartnerBattleRecord(ctx, currentPlayer, currentPet);
  const battleSnapshot = battleRecordSnapshotFromRow(battleRecord);
  const megaBattleAssessment = assessHigherEvolutionBattleRecord(
    battleSnapshot,
    HIGHER_EVOLUTION_MINIMUM_CURRENT_FORM_BATTLES,
  );
  const megaRandomRollRequired =
    evaluationResult.evaluation.ready &&
    megaBattleAssessment.chancePermille > 0 &&
    megaBattleAssessment.chancePermille < 1_000;
  const megaRollPermille = megaRandomRollRequired ? ctx.random.integerInRange(0, 999) : null;
  const megaBattleRoll = evaluationResult.evaluation.ready
    ? resolveHigherEvolutionBattleRoll(megaBattleAssessment, megaRollPermille)
    : Object.freeze({
        outcome: 'blocked' as const,
        chancePermille: megaBattleAssessment.chancePermille,
        rollPermille: null,
        succeeded: false,
      });
  const metrics = Object.freeze({
    ...evaluationResult.metrics,
    'combat.current_form_battle_count': battleSnapshot.currentFormBattles,
    'combat.lifetime_battle_count': battleSnapshot.lifetimeBattles,
    'combat.lifetime_win_ratio': megaBattleAssessment.lifetimeWinRatioPermille / 1_000,
    'evolution.battle_chance_permille': megaBattleAssessment.chancePermille,
    'evolution.battle_roll_permille': megaBattleRoll.rollPermille,
  } satisfies EvolutionMetricSnapshot);
  const candidateSnapshot = Object.freeze({
    routeKey: evaluationResult.policy.routeKey,
    targetSpeciesKey: evaluationResult.policy.targetSpeciesKey,
    ready: evaluationResult.evaluation.ready,
    score: evaluationResult.evaluation.score,
    blockers: evaluationResult.evaluation.blockers,
    battleBand: megaBattleAssessment.band,
    minimumCurrentFormBattles: megaBattleAssessment.minimumCurrentFormBattles,
    currentFormBattles: battleSnapshot.currentFormBattles,
    lifetimeWinRatioPermille: megaBattleAssessment.lifetimeWinRatioPermille,
    chancePermille: megaBattleAssessment.chancePermille,
    rollPermille: megaBattleRoll.rollPermille,
  });
  if (!evaluationResult.evaluation.ready) {
    closeAutomaticEvolutionWindowAsFailed(ctx, currentPlayer, currentPet, transitionAt, {
      policy: evaluationResult.policy,
      metrics,
      selectionReason: 'route_requirements_failed',
      candidateSnapshot,
    });
    return currentPet;
  }
  if (!megaBattleRoll.succeeded) {
    closeAutomaticEvolutionWindowAsFailed(ctx, currentPlayer, currentPet, transitionAt, {
      policy: evaluationResult.policy,
      metrics,
      selectionReason:
        megaBattleAssessment.band === 'insufficient_battles'
          ? 'battle_minimum_incomplete'
          : megaBattleAssessment.band === 'blocked'
            ? 'battle_win_ratio_blocked'
            : 'battle_roll_failed',
      candidateSnapshot,
    });
    return currentPet;
  }
  return applyAutomaticEvolutionTransition(
    ctx,
    currentPlayer,
    currentPet,
    transitionAt,
    triggerRef,
    {
      policy: evaluationResult.policy,
      evaluation: evaluationResult.evaluation,
      metrics,
      selectionReason:
        megaBattleAssessment.band === 'guaranteed'
          ? 'battle_band_guaranteed'
          : 'battle_roll_succeeded',
      candidates: [candidateSnapshot],
      recordDecision: true,
    },
  );
}

function resolveAutomaticEvolutionSchedule(
  ctx: GameReducerContext,
  row: StoredPartnerEvolutionSchedule,
): void {
  const persistedSchedule = ctx.db.partnerEvolutionSchedule.scheduleKey.find(row.scheduleKey);
  if (
    !persistedSchedule ||
    persistedSchedule.scheduledId !== row.scheduledId ||
    persistedSchedule.petId.toString() !== row.petId.toString() ||
    persistedSchedule.playerId.toString() !== row.playerId.toString() ||
    persistedSchedule.formSequence !== row.formSequence ||
    persistedSchedule.expectedClockRevision !== row.expectedClockRevision ||
    persistedSchedule.scheduledFor.toMillis() !== row.scheduledFor.toMillis()
  ) {
    return;
  }
  const currentPet = ctx.db.pet.id.find(row.petId);
  const currentPlayer = ctx.db.player.id.find(row.playerId);
  const clock = ctx.db.partnerEvolutionClock.petId.find(row.petId);
  if (!currentPet || !currentPlayer || !clock) return;
  if (
    clock.formSequence !== row.formSequence ||
    clock.revision !== row.expectedClockRevision ||
    clock.sourceSpeciesKey !== currentPet.speciesKey ||
    clock.state !== 'growing' ||
    currentFormSequence(ctx, currentPet) !== row.formSequence
  ) {
    return;
  }
  if (currentPet.status !== 'active') {
    pausePartnerEvolutionWindow(ctx, currentPlayer, currentPet);
    return;
  }
  if (Number(ctx.timestamp.toMillis()) < Number(row.scheduledFor.toMillis())) return;
  preparePartnerCareCalls(ctx, currentPlayer, currentPet, 'migration_backfill');
  if (currentPet.speciesKey === blinkseedPollenPolicy.fromSpeciesKey) {
    applyAutomaticBlinkseedTransition(
      ctx,
      currentPlayer,
      currentPet,
      row.scheduledFor,
      row.scheduleKey,
    );
  } else if (currentPet.speciesKey === pollenCinderlynPolicy.fromSpeciesKey) {
    applyAutomaticPollenTransition(
      ctx,
      currentPlayer,
      currentPet,
      row.scheduledFor,
      row.scheduleKey,
    );
  } else if (
    currentPet.speciesKey === cinderlynRampartuskPolicy.fromSpeciesKey ||
    currentPet.speciesKey === mirebitPatchmirePolicy.fromSpeciesKey
  ) {
    applyAutomaticRookieTransition(
      ctx,
      currentPlayer,
      currentPet,
      row.scheduledFor,
      row.scheduleKey,
    );
  } else if (currentPet.stage === 'Champion') {
    applyAutomaticChampionTransition(
      ctx,
      currentPlayer,
      currentPet,
      row.scheduledFor,
      row.scheduleKey,
    );
  } else if (currentPet.stage === 'Ultimate') {
    applyAutomaticUltimateTransition(
      ctx,
      currentPlayer,
      currentPet,
      row.scheduledFor,
      row.scheduleKey,
    );
  }
}

function resolveAutomaticCareCallSchedule(
  ctx: GameReducerContext,
  row: StoredPartnerCareCallSchedule,
): void {
  const persistedSchedule = ctx.db.partnerCareCallSchedule.scheduleKey.find(row.scheduleKey);
  if (
    !persistedSchedule ||
    persistedSchedule.scheduledId !== row.scheduledId ||
    persistedSchedule.callId !== row.callId ||
    persistedSchedule.petId.toString() !== row.petId.toString() ||
    persistedSchedule.playerId.toString() !== row.playerId.toString() ||
    persistedSchedule.formSequence !== row.formSequence ||
    persistedSchedule.graceDeadline.toMillis() !== row.graceDeadline.toMillis()
  ) {
    return;
  }
  const currentPet = ctx.db.pet.id.find(row.petId);
  const currentPlayer = ctx.db.player.id.find(row.playerId);
  const storedCall = ctx.db.partnerCareCall.id.find(row.callId);
  if (!currentPet || !currentPlayer || !storedCall) return;
  const call = normalizePartnerCareCall(ctx, currentPlayer, currentPet, storedCall);
  if (call.trigger !== 'daily_rest_preparation') {
    const rest = reconcilePartnerRestState(ctx, currentPlayer, currentPet, 'scheduled_care_call');
    if (rest.state !== 'awake') return;
  }
  if (
    currentPet.status !== 'active' ||
    currentFormSequence(ctx, currentPet) !== row.formSequence ||
    call.formSequence !== row.formSequence ||
    call.status === 'resolved' ||
    call.status === 'expired'
  ) {
    return;
  }
  const lifecycle = reconcileCareCallLifecycle(
    careCallLifecycleFromRow(call),
    Number(ctx.timestamp.toMillis()),
  );
  if (lifecycle.status !== 'expired') return;
  const expired = persistCareCallLifecycle(ctx, call, lifecycle);
  if (expired.canGenerateCareMistake) {
    recordPartnerVPetCareMistake(ctx, currentPlayer, currentPet, expired);
  }
  if (expired.trigger === 'stat_depleted') {
    ensureStatDepletionCareCalls(
      ctx,
      currentPlayer,
      currentPet,
      calculateCurrentCare(ctx, currentPet, ctx.timestamp),
    );
  }
}

function resolveAutomaticMortalitySchedule(
  ctx: GameReducerContext,
  row: StoredPartnerMortalitySchedule,
): void {
  const persisted = ctx.db.partnerMortalitySchedule.scheduleKey.find(row.scheduleKey);
  if (
    !persisted ||
    persisted.scheduledId !== row.scheduledId ||
    persisted.petId.toString() !== row.petId.toString() ||
    persisted.playerId.toString() !== row.playerId.toString() ||
    persisted.kind !== row.kind ||
    persisted.expectedRevision !== row.expectedRevision ||
    persisted.scheduledFor.toMillis() !== row.scheduledFor.toMillis()
  ) {
    return;
  }
  const currentPet = ctx.db.pet.id.find(row.petId);
  const currentPlayer = ctx.db.player.id.find(row.playerId);
  const lifecycle = ctx.db.partnerLifecycleState.petId.find(row.petId);
  if (!currentPet || !currentPlayer || !lifecycle || currentPet.status === 'deceased') return;
  if (lifecycle.revision !== row.expectedRevision) {
    refreshPartnerMortalitySchedules(ctx, currentPlayer, currentPet, lifecycle);
    return;
  }
  reconcilePartnerLifecycleState(ctx, currentPlayer, currentPet, 'scheduled_mortality', row.kind);
}

function resolveAutomaticPartnerRestSchedule(
  ctx: GameReducerContext,
  row: StoredPartnerRestSchedule,
): void {
  const persisted = ctx.db.partnerRestSchedule.scheduleKey.find(row.scheduleKey);
  if (
    !persisted ||
    persisted.scheduledId !== row.scheduledId ||
    persisted.petId.toString() !== row.petId.toString() ||
    persisted.playerId.toString() !== row.playerId.toString() ||
    persisted.expectedScheduleRevision !== row.expectedScheduleRevision ||
    persisted.scheduledFor.toMillis() !== row.scheduledFor.toMillis()
  ) {
    return;
  }
  const currentPlayer = ctx.db.player.id.find(row.playerId);
  if (!currentPlayer) return;
  activatePendingDailyRoutineIfDue(ctx, currentPlayer);
  const currentPet = ctx.db.pet.id.find(row.petId);
  const rest = ctx.db.partnerRestState.petId.find(row.petId);
  if (!currentPet || !rest || currentPet.status !== 'active') return;
  if (rest.scheduleRevision !== row.expectedScheduleRevision) {
    persistPartnerRestSchedule(ctx, currentPlayer, currentPet, rest);
    return;
  }
  const lifecycle = ctx.db.partnerLifecycleState.petId.find(currentPet.id);
  if (lifecycle && lifecycle.mortalityStatus !== 'stable') {
    deletePartnerRestSchedule(ctx, currentPet);
    return;
  }
  const care = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
  const materialized = persistCurrentCare(ctx, currentPet, care, 1);
  reconcilePartnerRestState(ctx, currentPlayer, materialized, 'scheduled_rest');
}

function resolveAutomaticWasteSchedule(
  ctx: GameReducerContext,
  row: StoredPartnerWasteSchedule,
): void {
  const persisted = ctx.db.partnerWasteSchedule.scheduleKey.find(row.scheduleKey);
  if (
    !persisted ||
    persisted.scheduledId !== row.scheduledId ||
    persisted.petId.toString() !== row.petId.toString() ||
    persisted.playerId.toString() !== row.playerId.toString() ||
    persisted.scheduledFor.toMillis() !== row.scheduledFor.toMillis()
  ) {
    return;
  }
  if (Number(ctx.timestamp.toMillis()) < Number(row.scheduledFor.toMillis())) return;
  const currentPet = ctx.db.pet.id.find(row.petId);
  const currentPlayer = ctx.db.player.id.find(row.playerId);
  const digestive = ctx.db.partnerDigestiveState.petId.find(row.petId);
  if (!currentPet || !currentPlayer || !digestive) return;
  deletePartnerWasteSchedule(ctx, currentPet);
  if (currentPet.status !== 'active') {
    ctx.db.partnerDigestiveState.petId.update({
      ...digestive,
      nextWasteAt: undefined,
      updatedAt: ctx.timestamp,
    });
    return;
  }
  const lifecycle = reconcilePartnerLifecycleState(
    ctx,
    currentPlayer,
    currentPet,
    'scheduled_waste',
    row.scheduleKey,
  );
  if (lifecycle.mortalityStatus !== 'stable') {
    ctx.db.partnerDigestiveState.petId.update({
      ...digestive,
      nextWasteAt: undefined,
      updatedAt: ctx.timestamp,
    });
    return;
  }

  const care = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
  persistCurrentCare(ctx, currentPet, care, 1);
  const activeBefore = activeWasteItemsFromDb(ctx.db, currentPet).length;
  const before = digestiveSnapshotFromRow(digestive);
  const result = resolveWasteSpawn(before, activeBefore, partnerWasteRules);
  const updated = persistPartnerDigestiveSnapshot(ctx, digestive, result.snapshot, undefined);
  let wasteItemId: string | undefined;
  if (result.spawned && result.sequence !== null) {
    const definition = pulseglassSanitationRuleset.wasteKinds[0];
    if (!definition) throw new Error('sanitation.waste_kind_missing: no waste kind configured');
    wasteItemId = `${currentPet.id.toString()}:waste:${result.sequence}`;
    const spawnedAt = ctx.timestamp;
    const insertedWasteItem = ctx.db.partnerWasteItem.insert({
      id: wasteItemId,
      petId: currentPet.id,
      playerId: currentPlayer.id,
      sequence: result.sequence,
      wasteKey: definition.key,
      freshness: 'fresh',
      spawnedAt,
      staleAt: Timestamp.fromDate(
        new Date(Number(spawnedAt.toMillis()) + partnerWasteRules.staleAfterSeconds * 1000),
      ),
      decomposingAt: Timestamp.fromDate(
        new Date(Number(spawnedAt.toMillis()) + partnerWasteRules.decomposingAfterSeconds * 1000),
      ),
      positionXMilli: ctx.random.integerInRange(100, 900),
      positionYMilli: ctx.random.integerInRange(620, 900),
      visualVariant: ctx.random.integerInRange(0, definition.visualVariantCount - 1),
      removedAt: undefined,
      removedByCommandId: undefined,
      contentRelease: pulseglassSanitationRuleset.contentRelease,
      rulesetVersion: pulseglassSanitationRuleset.rulesetVersion,
    });
    scheduleNextWasteAgeTransition(ctx, insertedWasteItem);
  }
  ctx.db.partnerWasteEvent.insert({
    id: `${currentPet.id.toString()}:waste-resolution:${result.snapshot.revision}`,
    petId: currentPet.id,
    playerId: currentPlayer.id,
    eventType: result.spawned ? 'spawned' : 'overflowed',
    wasteItemId,
    activeWasteCount: Math.min(
      partnerWasteRules.maximumVisibleWasteItems,
      activeBefore + (result.spawned ? 1 : 0),
    ),
    overflowPressureBefore: before.overflowPressure,
    overflowPressureAfter: result.snapshot.overflowPressure,
    sourceRef: row.scheduleKey,
    commandId: undefined,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassSanitationRuleset.contentRelease,
    rulesetVersion: pulseglassSanitationRuleset.rulesetVersion,
  });
  maybeOfferSanitationCall(ctx, currentPlayer, currentPet);
  if (updated.pendingWasteCount > 0) {
    schedulePendingPartnerWaste(ctx, currentPlayer, currentPet, updated);
  }
}

function resolveAutomaticWasteAgeSchedule(
  ctx: GameReducerContext,
  row: StoredPartnerWasteAgeSchedule,
): void {
  const persisted = ctx.db.partnerWasteAgeSchedule.scheduleKey.find(row.scheduleKey);
  if (
    !persisted ||
    persisted.scheduledId !== row.scheduledId ||
    persisted.wasteItemId !== row.wasteItemId ||
    persisted.petId.toString() !== row.petId.toString() ||
    persisted.playerId.toString() !== row.playerId.toString() ||
    persisted.targetFreshness !== row.targetFreshness ||
    persisted.scheduledFor.toMillis() !== row.scheduledFor.toMillis()
  ) {
    return;
  }
  if (Number(ctx.timestamp.toMillis()) < Number(row.scheduledFor.toMillis())) return;
  ctx.db.partnerWasteAgeSchedule.delete(persisted);

  const item = ctx.db.partnerWasteItem.id.find(row.wasteItemId);
  const currentPet = ctx.db.pet.id.find(row.petId);
  const currentPlayer = ctx.db.player.id.find(row.playerId);
  if (!item || item.removedAt !== undefined || !currentPet || !currentPlayer) return;
  if (currentPet.status !== 'active') return;
  const lifecycle = reconcilePartnerLifecycleState(
    ctx,
    currentPlayer,
    currentPet,
    'scheduled_waste_age',
    row.scheduleKey,
  );
  if (lifecycle.mortalityStatus !== 'stable') return;

  const targetFreshness = row.targetFreshness as WasteFreshness;
  const validTransition =
    (item.freshness === 'fresh' && targetFreshness === 'stale') ||
    (item.freshness === 'stale' && targetFreshness === 'decomposing');
  if (!validTransition) return;

  const care = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
  persistCurrentCare(ctx, currentPet, care, 1);
  const updatedItem = ctx.db.partnerWasteItem.id.update({
    ...item,
    freshness: targetFreshness,
  });
  const digestive = ensurePartnerDigestiveState(ctx, currentPlayer, currentPet);
  ctx.db.partnerWasteEvent.insert({
    id: `${item.id}:aged:${targetFreshness}`,
    petId: currentPet.id,
    playerId: currentPlayer.id,
    eventType: 'aged',
    wasteItemId: item.id,
    activeWasteCount: Math.min(
      partnerWasteRules.maximumVisibleWasteItems,
      activeWasteItemsFromDb(ctx.db, currentPet).length,
    ),
    overflowPressureBefore: digestive.overflowPressure,
    overflowPressureAfter: digestive.overflowPressure,
    sourceRef: targetFreshness,
    commandId: undefined,
    occurredAt: ctx.timestamp,
    contentRelease: pulseglassSanitationRuleset.contentRelease,
    rulesetVersion: pulseglassSanitationRuleset.rulesetVersion,
  });
  maybeOfferSanitationCall(ctx, currentPlayer, currentPet);
  scheduleNextWasteAgeTransition(ctx, updatedItem);
}

export const resolveScheduledCareCall = spacetimedb.reducer(
  { arg: partnerCareCallSchedule.rowType },
  (ctx, { arg }) => {
    resolveAutomaticCareCallSchedule(ctx, arg);
  },
);

export const resolveScheduledEvolution = spacetimedb.reducer(
  { arg: partnerEvolutionSchedule.rowType },
  (ctx, { arg }) => {
    resolveAutomaticEvolutionSchedule(ctx, arg);
  },
);

export const resolveScheduledMortality = spacetimedb.reducer(
  { arg: partnerMortalitySchedule.rowType },
  (ctx, { arg }) => {
    resolveAutomaticMortalitySchedule(ctx, arg);
  },
);

export const resolveScheduledPartnerRest = spacetimedb.reducer(
  { arg: partnerRestSchedule.rowType },
  (ctx, { arg }) => {
    resolveAutomaticPartnerRestSchedule(ctx, arg);
  },
);

export const resolveScheduledWaste = spacetimedb.reducer(
  { arg: partnerWasteSchedule.rowType },
  (ctx, { arg }) => {
    resolveAutomaticWasteSchedule(ctx, arg);
  },
);

export const resolveScheduledWasteAge = spacetimedb.reducer(
  { arg: partnerWasteAgeSchedule.rowType },
  (ctx, { arg }) => {
    resolveAutomaticWasteAgeSchedule(ctx, arg);
  },
);

export const resolveScheduledExpedition = spacetimedb.reducer(
  { arg: expeditionSchedule.rowType },
  (ctx, { arg }) => {
    resolveAutomaticExpeditionSchedule(ctx, arg);
  },
);

export const resolveScheduledExpeditionWeather = spacetimedb.reducer(
  { arg: expeditionWeatherSchedule.rowType },
  (ctx, { arg }) => {
    resolveAutomaticExpeditionWeatherSchedule(ctx, arg);
  },
);

export const resolveScheduledWorldCalendar = spacetimedb.reducer(
  { arg: worldCalendarSchedule.rowType },
  (ctx, { arg }) => {
    resolveAutomaticWorldCalendarSchedule(ctx, arg);
  },
);

function normalizeRegistration(input: {
  readonly username: string;
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
}) {
  try {
    return normalizePlayerRegistration(input);
  } catch (error) {
    if (error instanceof PlayerProfileValidationError) {
      return reducerError(error.code, error.message);
    }
    throw error;
  }
}

function normalizeProfileUpdate(input: {
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
}) {
  try {
    return normalizePlayerProfileUpdate(input);
  } catch (error) {
    if (error instanceof PlayerProfileValidationError) {
      return reducerError(error.code, error.message);
    }
    throw error;
  }
}

export const registerPlayer = spacetimedb.reducer(
  {
    username: t.string(),
    displayName: t.string(),
    timezone: t.string(),
    locale: t.string(),
  },
  (ctx, input) => {
    if (ctx.db.player.identity.find(ctx.sender)) {
      reducerError('player.already_registered', 'This identity already has a player profile');
    }

    const profile = normalizeRegistration(input);
    if (ctx.db.player.username.find(profile.username)) {
      reducerError('player.username_unavailable', 'This username is already in use');
    }

    const inserted = ctx.db.player.insert({
      id: ctx.newUuidV7(),
      identity: ctx.sender,
      username: profile.username,
      displayName: profile.displayName,
      timezone: profile.timezone,
      locale: profile.locale,
      status: 'active',
      tutorialStep: 0,
      createdAt: ctx.timestamp,
      updatedAt: ctx.timestamp,
      lastSeenAt: ctx.timestamp,
    });
    ensurePlayerDailyRoutine(ctx, inserted);
    ensurePlayerExpeditionWallet(ctx, inserted);
    ensurePlayerExpeditionSupply(ctx, inserted);
    reconcilePlayerJournalState(ctx, inserted);
  },
);

export const updatePlayerProfile = spacetimedb.reducer(
  {
    displayName: t.string(),
    timezone: t.string(),
    locale: t.string(),
  },
  (ctx, input) => {
    const current = ctx.db.player.identity.find(ctx.sender);
    if (!current) {
      reducerError('player.not_registered', 'Register a player profile before updating it');
    }

    const profile = normalizeProfileUpdate(input);
    activatePendingDailyRoutineIfDue(ctx, current);
    const activePets = Array.from(ctx.db.pet.playerId.filter(current.id)).filter(
      (pet) => pet.status === 'active',
    );
    for (const currentPet of activePets) {
      const care = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
      persistCurrentCare(ctx, currentPet, care, 1);
      const rest = ctx.db.partnerRestState.petId.find(currentPet.id);
      if (rest) ctx.db.partnerRestState.petId.update({ ...rest, updatedAt: ctx.timestamp });
    }
    const updatedPlayer = ctx.db.player.id.update({
      ...current,
      displayName: profile.displayName,
      timezone: profile.timezone,
      locale: profile.locale,
      updatedAt: ctx.timestamp,
      lastSeenAt: ctx.timestamp,
    });
    const routine = ensurePlayerDailyRoutine(ctx, current);
    ctx.db.playerDailyRoutine.playerId.update({
      ...routine,
      timezone: profile.timezone,
      pendingWakeLocalMinute: undefined,
      pendingEffectiveAt: undefined,
      effectiveFrom: ctx.timestamp,
      lastChangedAt: ctx.timestamp,
      revision: routine.revision + 1,
      updatedAt: ctx.timestamp,
    });
    for (const currentPet of activePets) {
      const latestPet = ctx.db.pet.id.find(currentPet.id) ?? currentPet;
      reconcilePartnerRestState(ctx, updatedPlayer, latestPet, 'timezone_changed');
    }
  },
);

export const myPlayer = spacetimedb.view(
  { name: 'my_player', public: true },
  t.option(myPlayerRow),
  (ctx) => {
    const current = ctx.db.player.identity.find(ctx.sender);
    if (!current) return undefined;

    return {
      playerId: current.id,
      username: current.username,
      displayName: current.displayName,
      timezone: current.timezone,
      locale: current.locale,
      status: current.status,
      tutorialStep: current.tutorialStep,
      createdAt: current.createdAt,
      updatedAt: current.updatedAt,
    };
  },
);

export const myDailyRoutine = spacetimedb.view(
  { name: 'my_daily_routine', public: true },
  t.option(myDailyRoutineRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const routine = ctx.db.playerDailyRoutine.playerId.find(currentPlayer.id);
    if (!routine) return undefined;
    return {
      playerId: routine.playerId,
      timezone: routine.timezone,
      wakeLocalMinute: routine.wakeLocalMinute,
      wakeLocalTime: formatLocalMinute(routine.wakeLocalMinute),
      activeDurationMinutes: routine.activeDurationMinutes,
      restDurationMinutes: routine.restDurationMinutes,
      pendingWakeLocalMinute: routine.pendingWakeLocalMinute,
      pendingWakeLocalTime:
        routine.pendingWakeLocalMinute === undefined
          ? undefined
          : formatLocalMinute(routine.pendingWakeLocalMinute),
      pendingEffectiveAt: routine.pendingEffectiveAt,
      effectiveFrom: routine.effectiveFrom,
      canChangeAt: Timestamp.fromDate(
        new Date(
          Number(routine.lastChangedAt.toMillis()) +
            pulseglassRestRuleset.routineChangeCooldownSeconds * 1_000,
        ),
      ),
      revision: routine.revision,
      updatedAt: routine.updatedAt,
    };
  },
);

export const myPartnerRestStates = spacetimedb.view(
  { name: 'my_partner_rest_states', public: true },
  t.array(myPartnerRestStateRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const routine = routineConfigFromRow(
      currentPlayer,
      ctx.db.playerDailyRoutine.playerId.find(currentPlayer.id),
    );
    return Array.from(ctx.db.partnerRestState.playerId.filter(currentPlayer.id)).map((rest) => {
      const transitionAt = Number(rest.nextTransitionAt.toMillis());
      const routineOffsetMilliseconds = Number(rest.routineOffsetMilliseconds);
      const afterTransition = resolveDailyRoutineWindow(
        transitionAt - routineOffsetMilliseconds,
        routine,
      );
      const asleep = rest.state !== 'awake';
      return {
        petId: rest.petId,
        state: rest.state,
        asleep,
        stateEnteredAt: rest.stateEnteredAt,
        sleepStartedAt: rest.sleepStartedAt,
        nextTransitionAt: rest.nextTransitionAt,
        nextWakeAt: asleep
          ? rest.nextTransitionAt
          : Timestamp.fromDate(new Date(afterTransition.endsAt + routineOffsetMilliseconds)),
        nextRestAt: asleep
          ? Timestamp.fromDate(new Date(afterTransition.endsAt + routineOffsetMilliseconds))
          : rest.nextTransitionAt,
        scheduleRevision: rest.scheduleRevision,
        updatedAt: rest.updatedAt,
      };
    });
  },
);

export const updateDailyRoutine = spacetimedb.reducer(
  { commandId: t.string(), wakeLocalMinute: t.u16() },
  (ctx, { commandId, wakeLocalMinute }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'update_daily_routine');
    if (command.duplicate) return;
    if (wakeLocalMinute >= 1_440) {
      reducerError('routine.wake_time_invalid', 'Wake time must be a minute within the local day');
    }
    let routine = activatePendingDailyRoutineIfDue(ctx, currentPlayer);
    const now = Number(ctx.timestamp.toMillis());
    const canChangeAt =
      Number(routine.lastChangedAt.toMillis()) +
      pulseglassRestRuleset.routineChangeCooldownSeconds * 1_000;
    if (routine.revision > 1 && now < canChangeAt) {
      reducerError(
        'routine.change_cooldown',
        'The daily routine can be changed once every 24 hours',
      );
    }
    if (
      routine.wakeLocalMinute === wakeLocalMinute &&
      routine.pendingWakeLocalMinute === undefined
    ) {
      reducerError('routine.unchanged', 'The requested wake time is already active');
    }
    const effectiveAt = resolveDailyRoutineWindow(
      now,
      routineConfigFromRow(currentPlayer, routine),
    ).nextWakeAt;
    routine = ctx.db.playerDailyRoutine.playerId.update({
      ...routine,
      pendingWakeLocalMinute: wakeLocalMinute,
      pendingEffectiveAt: Timestamp.fromDate(new Date(effectiveAt)),
      lastChangedAt: ctx.timestamp,
      revision: routine.revision + 1,
      updatedAt: ctx.timestamp,
    });
    for (const currentPet of ctx.db.pet.playerId.filter(currentPlayer.id)) {
      if (currentPet.status !== 'active') continue;
      const rest = reconcilePartnerRestState(ctx, currentPlayer, currentPet, 'routine_updated');
      persistPartnerRestSchedule(ctx, currentPlayer, currentPet, rest);
    }
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'update_daily_routine',
      `${routine.playerId.toString()}:${routine.revision}`,
    );
  },
);

export const chooseStarterEgg = spacetimedb.reducer(
  { starterKey: t.string() },
  (ctx, { starterKey }) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) {
      reducerError('player.not_registered', 'Register a player profile before choosing a starter');
    }
    if (ctx.db.starterSelection.playerId.find(currentPlayer.id)) {
      reducerError('starter.already_chosen', 'This player has already chosen a starter Egg');
    }

    const starter = pulseglassFoundationStarterCatalog.starters.find(
      (candidate) => candidate.key === starterKey,
    );
    if (!starter || starter.availability !== 'launch') {
      reducerError('starter.unavailable', 'The requested starter is not available');
    }

    const eggId = ctx.newUuidV7();
    const startedAtMilliseconds = Number(ctx.timestamp.toMillis());
    const readyAtMilliseconds = calculateIncubationReadyAt(
      startedAtMilliseconds,
      pulseglassHatchPolicy.minimumElapsedSeconds,
    );
    const readyAt = Timestamp.fromDate(new Date(readyAtMilliseconds));

    ctx.db.ownedEgg.insert({
      id: eggId,
      playerId: currentPlayer.id,
      starterKey: starter.key,
      eggKey: starter.eggKey,
      targetSpeciesKey: starter.initialSpeciesKey,
      requirementSetKey: starter.requirementSetKey,
      contentRelease: pulseglassFoundationStarterCatalog.contentRelease,
      rulesetVersion: pulseglassFoundationStarterCatalog.rulesetVersion,
      status: 'incubating',
      incubationStartedAt: ctx.timestamp,
      readyAt,
      acknowledgementCompletedAt: undefined,
      hatchedAt: undefined,
    });
    ctx.db.starterSelection.insert({
      playerId: currentPlayer.id,
      eggId,
      starterKey: starter.key,
      selectedAt: ctx.timestamp,
    });
    ctx.db.player.id.update({
      ...currentPlayer,
      tutorialStep: Math.max(currentPlayer.tutorialStep, 1),
      updatedAt: ctx.timestamp,
      lastSeenAt: ctx.timestamp,
    });
  },
);

export const claimTutorialCompanionEgg = spacetimedb.reducer(
  { commandId: t.string() },
  (ctx, { commandId }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      currentPlayer,
      commandId,
      'claim_tutorial_companion_egg',
    );
    if (command.duplicate) return;
    ensureAutomaticLibraryMilestones(ctx, currentPlayer);
    const reward = pulseglassLibraryRuleset.tutorialCompanionEgg;
    const milestoneId = libraryMilestoneGrantId(currentPlayer, reward.milestoneKey);
    if (!ctx.db.playerLibraryMilestoneGrant.id.find(milestoneId)) {
      reducerError(
        'library.tutorial_incomplete',
        'Complete the tutorial before claiming the companion Egg',
      );
    }
    const claimId = libraryRewardClaimId(currentPlayer, reward.rewardKey);
    if (ctx.db.playerLibraryRewardClaim.id.find(claimId)) {
      reducerError('library.reward.claimed', 'The tutorial companion Egg was already claimed');
    }
    const capacity = libraryCapacityForPlayer(ctx, currentPlayer);
    try {
      assertCanAddPartner(currentPartnerCount(ctx, currentPlayer), capacity.librarySlots);
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }
    const starter = pulseglassFoundationStarterCatalog.starters.find(
      (candidate) => candidate.key === reward.starterKey,
    );
    if (!starter) {
      reducerError('starter.unavailable', 'The tutorial companion starter is unavailable');
    }
    const eggId = ctx.newUuidV7();
    const readyAt = Timestamp.fromDate(
      new Date(
        Number(ctx.timestamp.toMillis()) + pulseglassHatchPolicy.minimumElapsedSeconds * 1000,
      ),
    );
    ctx.db.ownedEgg.insert({
      id: eggId,
      playerId: currentPlayer.id,
      starterKey: starter.key,
      eggKey: starter.eggKey,
      targetSpeciesKey: starter.initialSpeciesKey,
      requirementSetKey: starter.requirementSetKey,
      contentRelease: pulseglassFoundationStarterCatalog.contentRelease,
      rulesetVersion: pulseglassFoundationStarterCatalog.rulesetVersion,
      status: 'incubating',
      incubationStartedAt: ctx.timestamp,
      readyAt,
      acknowledgementCompletedAt: undefined,
      hatchedAt: undefined,
    });
    ctx.db.playerLibraryRewardClaim.insert({
      id: claimId,
      playerId: currentPlayer.id,
      rewardKey: reward.rewardKey,
      resultRef: eggId.toString(),
      claimedAt: ctx.timestamp,
      contentRelease: pulseglassLibraryRuleset.contentRelease,
      rulesetVersion: pulseglassLibraryRuleset.rulesetVersion,
    });
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'claim_tutorial_companion_egg',
      eggId.toString(),
    );
  },
);

export const acknowledgeEgg = spacetimedb.reducer({ eggId: t.uuid() }, (ctx, { eggId }) => {
  const currentPlayer = ctx.db.player.identity.find(ctx.sender);
  if (!currentPlayer) {
    reducerError('player.not_registered', 'Register a player profile before acknowledging an Egg');
  }

  const egg = ctx.db.ownedEgg.id.find(eggId);
  if (!egg || egg.playerId.toString() !== currentPlayer.id.toString()) {
    reducerError('egg.not_found', 'The requested Egg does not belong to this player');
  }
  if (egg.status === 'hatched') {
    reducerError('egg.already_hatched', 'The requested Egg has already hatched');
  }
  if (egg.acknowledgementCompletedAt) return;

  ctx.db.ownedEgg.id.update({
    ...egg,
    acknowledgementCompletedAt: ctx.timestamp,
  });
  ctx.db.player.id.update({
    ...currentPlayer,
    tutorialStep: Math.max(currentPlayer.tutorialStep, 2),
    updatedAt: ctx.timestamp,
    lastSeenAt: ctx.timestamp,
  });
  reconcilePlayerJournalState(ctx, ctx.db.player.id.find(currentPlayer.id) ?? currentPlayer);
});

export const myEggs = spacetimedb.view(
  { name: 'my_eggs', public: true },
  t.array(myEggRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];

    return Array.from(ctx.db.ownedEgg.playerId.filter(currentPlayer.id)).map((egg) => ({
      eggId: egg.id,
      starterKey: egg.starterKey,
      eggKey: egg.eggKey,
      targetSpeciesKey: egg.targetSpeciesKey,
      requirementSetKey: egg.requirementSetKey,
      contentRelease: egg.contentRelease,
      rulesetVersion: egg.rulesetVersion,
      status: egg.status,
      incubationStartedAt: egg.incubationStartedAt,
      readyAt: egg.readyAt,
      acknowledgementCompletedAt: egg.acknowledgementCompletedAt,
      hatchedAt: egg.hatchedAt,
    }));
  },
);

export const hatchEgg = spacetimedb.reducer({ eggId: t.uuid() }, (ctx, { eggId }) => {
  const currentPlayer = ctx.db.player.identity.find(ctx.sender);
  if (!currentPlayer) {
    reducerError('player.not_registered', 'Register a player profile before hatching an Egg');
  }

  const egg = ctx.db.ownedEgg.id.find(eggId);
  if (!egg || egg.playerId.toString() !== currentPlayer.id.toString()) {
    reducerError('egg.not_found', 'The requested Egg does not belong to this player');
  }

  const readiness = evaluateHatchReadiness({
    status: egg.status === 'hatched' ? 'hatched' : 'incubating',
    now: Number(ctx.timestamp.toMillis()),
    readyAt: Number(egg.readyAt.toMillis()),
    acknowledgementCompletedAt: egg.acknowledgementCompletedAt
      ? Number(egg.acknowledgementCompletedAt.toMillis())
      : null,
    acknowledgementRequired: pulseglassHatchPolicy.acknowledgementRequired,
  });
  const blocker = readiness.blockers[0];
  if (blocker) {
    const messages: Record<typeof blocker, string> = {
      'egg.already_hatched': 'The requested Egg has already hatched',
      'egg.not_mature': 'The Egg has not reached its authoritative ready-at time',
      'egg.acknowledgement_missing': 'Complete the acknowledgement loop before hatching',
    };
    reducerError(blocker, messages[blocker]);
  }
  ensureAutomaticLibraryMilestones(ctx, currentPlayer);
  const capacity = libraryCapacityForPlayer(ctx, currentPlayer);
  try {
    assertCanAddPartner(currentPartnerCount(ctx, currentPlayer), capacity.librarySlots);
    assertCanActivatePartner(
      currentRaisingPartners(ctx, currentPlayer).length,
      capacity.raisingSlots,
    );
  } catch (error) {
    if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
    throw error;
  }

  const petId = ctx.newUuidV7();
  const insertedPet = ctx.db.pet.insert({
    id: petId,
    playerId: currentPlayer.id,
    originEggId: egg.id,
    speciesKey: egg.targetSpeciesKey,
    stage: 'Fresh',
    status: 'active',
    nickname: undefined,
    bornAt: ctx.timestamp,
    contentRelease: egg.contentRelease,
    rulesetVersion: egg.rulesetVersion,
    lastStateAt: ctx.timestamp,
    stateRevision: 1,
    satietyMilli: pulseglassCareRuleset.initialState.satiety,
    energyMilli: pulseglassCareRuleset.initialState.energy,
    hygieneMilli: pulseglassCareRuleset.initialState.hygiene,
    moodMilli: pulseglassCareRuleset.initialState.mood,
    satietyRemainder: 0n,
    energyRemainder: 0n,
    hygieneRemainder: 0n,
    moodRemainder: 0n,
    asleep: false,
  });
  const companionClaim = ctx.db.playerLibraryRewardClaim.id.find(
    libraryRewardClaimId(currentPlayer, pulseglassLibraryRuleset.tutorialCompanionEgg.rewardKey),
  );
  const legacyRecord = Array.from(
    ctx.db.partnerLegacyRecord.playerId.filter(currentPlayer.id),
  ).find((record) => record.eligible && record.eggId?.toString() === egg.id.toString());
  ensurePartnerProvenance(
    ctx,
    currentPlayer,
    insertedPet,
    legacyRecord
      ? 'legacy_hatch'
      : companionClaim?.resultRef === egg.id.toString()
        ? 'tutorial_companion_hatch'
        : 'hatch',
  );
  ensurePartnerHealthState(ctx, currentPlayer, insertedPet);
  ensurePartnerInjuryState(ctx, currentPlayer, insertedPet);
  ensurePartnerDigestiveState(ctx, currentPlayer, insertedPet);
  ensurePartnerProgressionState(ctx, currentPlayer, insertedPet);
  if (legacyRecord) applyLegacyProgressionBonus(ctx, currentPlayer, insertedPet, legacyRecord);
  ctx.db.petFormHistory.insert({
    id: petFormHistoryId(petId, 0),
    petId,
    playerId: currentPlayer.id,
    sequence: 0,
    speciesKey: egg.targetSpeciesKey,
    stage: 'Fresh',
    enteredAt: ctx.timestamp,
    exitedAt: undefined,
    enteredViaRouteKey: pulseglassHatchPolicy.hatchRouteKey,
    requirementSetKey: pulseglassHatchPolicy.requirementSetKey,
    contentRelease: egg.contentRelease,
    rulesetVersion: egg.rulesetVersion,
  });
  const initialBond = resolveBondProgress(
    legacyRecord ? pulseglassLifecycleRuleset.legacy.startingBondExperience : 0,
    pulseglassBondRuleset.levels,
  );
  ctx.db.partnerBondState.insert({
    petId,
    playerId: currentPlayer.id,
    experience: initialBond.experience,
    levelKey: initialBond.levelKey,
    normalizedLevel: initialBond.normalizedLevel,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassBondRuleset.contentRelease,
    rulesetVersion: pulseglassBondRuleset.rulesetVersion,
  });
  ctx.db.partnerPersonalityState.insert({
    petId,
    playerId: currentPlayer.id,
    courage: pulseglassPersonalityRuleset.initialState.courage,
    discipline: pulseglassPersonalityRuleset.initialState.discipline,
    curiosity: pulseglassPersonalityRuleset.initialState.curiosity,
    sociability: pulseglassPersonalityRuleset.initialState.sociability,
    patience: pulseglassPersonalityRuleset.initialState.patience,
    aggression: pulseglassPersonalityRuleset.initialState.aggression,
    playfulness: pulseglassPersonalityRuleset.initialState.playfulness,
    resilience: pulseglassPersonalityRuleset.initialState.resilience,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassPersonalityRuleset.contentRelease,
    rulesetVersion: pulseglassPersonalityRuleset.rulesetVersion,
  });
  ctx.db.partnerEnvironmentState.insert({
    petId,
    playerId: currentPlayer.id,
    stateRevision: 0,
    warmth: pulseglassEnvironmentRuleset.initialState.warmth,
    moisture: pulseglassEnvironmentRuleset.initialState.moisture,
    exploration: pulseglassEnvironmentRuleset.initialState.exploration,
    updatedAt: ctx.timestamp,
    contentRelease: pulseglassEnvironmentRuleset.contentRelease,
    rulesetVersion: pulseglassEnvironmentRuleset.rulesetVersion,
  });
  ensurePartnerTimeFreeze(ctx, currentPlayer, insertedPet);
  ensurePartnerVPetState(ctx, currentPlayer, insertedPet, 'hatch');
  ensurePartnerLifecycleState(ctx, currentPlayer, insertedPet, 'hatch');
  ensurePlayerDailyRoutine(ctx, currentPlayer);
  const initialRest = reconcilePartnerRestState(ctx, currentPlayer, insertedPet, 'hatch');
  ensurePartnerBattleRecord(ctx, currentPlayer, insertedPet);
  preparePartnerCareCalls(ctx, currentPlayer, insertedPet, 'hatch');
  if (initialRest.state !== 'awake') {
    recordPartnerRestTransition(
      ctx,
      currentPlayer,
      insertedPet,
      'rest_initialized',
      'awake',
      initialRest.state as PartnerRestStateName,
      Number(ctx.timestamp.toMillis()),
      'hatch',
      initialRest.scheduleRevision,
      Number(initialRest.nextTransitionAt.toMillis()),
    );
  }
  ensurePartnerEvolutionClock(ctx, currentPlayer, insertedPet, 'hatch');
  if (!ctx.db.activePartner.playerId.find(currentPlayer.id)) {
    ctx.db.activePartner.insert({
      playerId: currentPlayer.id,
      petId,
      selectedAt: ctx.timestamp,
    });
  }
  ctx.db.ownedEgg.id.update({
    ...egg,
    status: 'hatched',
    hatchedAt: ctx.timestamp,
  });
  ctx.db.player.id.update({
    ...currentPlayer,
    tutorialStep: Math.max(currentPlayer.tutorialStep, 3),
    updatedAt: ctx.timestamp,
    lastSeenAt: ctx.timestamp,
  });
  reconcilePlayerJournalState(ctx, ctx.db.player.id.find(currentPlayer.id) ?? currentPlayer);
});

export const myActivePartner = spacetimedb.view(
  { name: 'my_active_partner', public: true },
  t.option(myActivePartnerRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return undefined;
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return undefined;
    const isBlinkseed = currentPet.speciesKey === blinkseedPollenPolicy.fromSpeciesKey;
    const isPollen = currentPet.speciesKey === pollenCinderlynPolicy.fromSpeciesKey;
    const isChampionSource =
      currentPet.speciesKey === cinderlynRampartuskPolicy.fromSpeciesKey ||
      currentPet.speciesKey === mirebitPatchmirePolicy.fromSpeciesKey;
    const currentForm = openPetFormHistory(ctx.db.petFormHistory.petId.filter(currentPet.id));
    const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
    const freeze = ctx.db.partnerTimeFreeze.petId.find(currentPet.id);
    const frozenMilliseconds = freeze
      ? Number(freeze.accumulatedFrozenMilliseconds - freeze.frozenMillisecondsAtFormStart)
      : 0;
    const blinkseedReadyAt = Timestamp.fromDate(
      new Date(
        Number(enteredAt.toMillis()) +
          blinkseedPollenPolicy.minimumStageElapsedSeconds * 1000 +
          frozenMilliseconds,
      ),
    );
    const rookieResult = isPollen
      ? pollenRookieEvaluation(
          ctx.db as unknown as GameReducerContext['db'],
          currentPlayer,
          currentPet,
          null,
        )
      : null;
    const selectedRookiePolicy = rookieResult?.selection.selected
      ? pollenRookiePolicyForRoute(rookieResult.selection.selected.routeKey)
      : undefined;
    const selectedRookieRequirement = rookieResult?.selection.selected
      ? rookieResult.selection.selected.routeKey === pollenCinderlynPolicy.routeKey
        ? pollenCinderlynRequirementSet
        : pollenMirebitRequirementSet
      : undefined;
    const championResult = isChampionSource
      ? rookieChampionEvaluation(
          ctx.db as unknown as GameReducerContext['db'],
          currentPlayer,
          currentPet,
          null,
        )
      : null;
    const displayedChampion = championResult?.displayed ?? null;
    const selectedChampion = championResult?.selected ?? null;
    const ultimateResult = bastioraRouteForSource(currentPet.speciesKey)
      ? bastioraEvaluation(
          ctx.db as unknown as GameReducerContext['db'],
          currentPlayer,
          currentPet,
          null,
        )
      : kernoxRouteForSource(currentPet.speciesKey)
        ? kernoxEvaluation(
            ctx.db as unknown as GameReducerContext['db'],
            currentPlayer,
            currentPet,
            null,
          )
        : hearthloomRouteForSource(currentPet.speciesKey)
          ? hearthloomEvaluation(
              ctx.db as unknown as GameReducerContext['db'],
              currentPlayer,
              currentPet,
              null,
            )
          : null;

    return {
      petId: currentPet.id,
      originEggId: currentPet.originEggId,
      speciesKey: currentPet.speciesKey,
      stage: currentPet.stage,
      status: currentPet.status,
      nickname: currentPet.nickname,
      bornAt: currentPet.bornAt,
      contentRelease: currentPet.contentRelease,
      rulesetVersion: currentPet.rulesetVersion,
      lastStateAt: currentPet.lastStateAt,
      stateRevision: currentPet.stateRevision,
      satiety: carePercent(currentPet.satietyMilli),
      energy: carePercent(currentPet.energyMilli),
      hygiene: carePercent(currentPet.hygieneMilli),
      mood: carePercent(currentPet.moodMilli),
      asleep: currentPet.asleep,
      evolutionRouteKey: isBlinkseed
        ? blinkseedPollenPolicy.routeKey
        : (selectedRookiePolicy?.routeKey ??
          displayedChampion?.policy.routeKey ??
          ultimateResult?.policy.routeKey),
      evolutionRequirementSetKey: isBlinkseed
        ? blinkseedPollenPolicy.requirementSetKey
        : (selectedRookiePolicy?.requirementSetKey ??
          displayedChampion?.policy.requirementSetKey ??
          ultimateResult?.policy.requirementSetKey),
      evolutionTargetSpeciesKey: isBlinkseed
        ? blinkseedPollenPolicy.targetSpeciesKey
        : (selectedRookiePolicy?.targetSpeciesKey ??
          displayedChampion?.policy.targetSpeciesKey ??
          ultimateResult?.policy.targetSpeciesKey),
      evolutionTargetDisplayName: isBlinkseed
        ? blinkseedPollenPolicy.targetDisplayName
        : (selectedRookiePolicy?.targetDisplayName ??
          displayedChampion?.policy.targetDisplayName ??
          ultimateResult?.policy.targetDisplayName),
      evolutionTargetStage: isBlinkseed
        ? blinkseedPollenPolicy.targetStage
        : (selectedRookiePolicy?.targetStage ??
          displayedChampion?.policy.targetStage ??
          ultimateResult?.policy.targetStage),
      evolutionReadyAt: isBlinkseed
        ? blinkseedReadyAt
        : selectedRookiePolicy
          ? rookieResult?.maturityReadyAt
          : (displayedChampion?.maturityReadyAt ?? ultimateResult?.maturityReadyAt),
      evolutionReady: isBlinkseed
        ? true
        : selectedRookiePolicy
          ? (rookieResult?.selection.selected?.evaluation.ready ?? false)
          : selectedChampion !== null || (ultimateResult?.evaluation.ready ?? false),
      evolutionHint: isBlinkseed
        ? blinkseedPollenRequirementSet.publicHints.recognized
        : (selectedRookieRequirement?.publicHints.recognized ??
          displayedChampion?.requirementSet.publicHints.recognized ??
          ultimateResult?.requirementSet.publicHints.recognized),
    };
  },
);

export const myPartnerEvolutionClocks = spacetimedb.view(
  { name: 'my_partner_evolution_clocks', public: true },
  t.array(myPartnerEvolutionClockRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.partnerEvolutionClock.playerId.filter(currentPlayer.id))
      .sort((left, right) => left.petId.toString().localeCompare(right.petId.toString()))
      .map((clock) => {
        const growthForm = evolutionGrowthFormForSpecies(clock.sourceSpeciesKey);
        return {
          petId: clock.petId,
          formSequence: clock.formSequence,
          sourceSpeciesKey: clock.sourceSpeciesKey,
          sourceStage: clock.sourceStage,
          state: clock.state,
          evolutionWindowAt: clock.evaluationDueAt,
          remainingSeconds: Math.max(0, Math.ceil(Number(clock.remainingMilliseconds) / 1_000)),
          paused: clock.state === 'paused',
          naturalEvolutionAvailable: clock.naturalEvolutionAvailable,
          automatic: growthForm?.enabled ?? false,
          publicHint:
            clock.state === 'failed'
              ? 'This form did not complete its natural higher evolution. It will remain stable in its current stage.'
              : clock.sourceStage === 'Champion'
                ? 'Route mastery, care, and at least fifteen battles shape one automatic higher-evolution attempt. Lifetime win ratio determines the final battle tier.'
                : clock.sourceStage === 'Ultimate'
                  ? 'Ultimate mastery, stable care, and at least fifteen battles shape one automatic Mega attempt. Lifetime win ratio determines the final battle tier.'
                  : clock.sourceSpeciesKey === blinkseedPollenPolicy.fromSpeciesKey
                    ? blinkseedPollenRequirementSet.publicHints.recognized
                    : undefined,
        };
      });
  },
);

export const myPartnerFormHistory = spacetimedb.view(
  { name: 'my_partner_form_history', public: true },
  t.array(myPartnerFormHistoryRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.petFormHistory.playerId.filter(currentPlayer.id))
      .sort((left, right) => left.sequence - right.sequence)
      .map((row) => ({
        id: row.id,
        petId: row.petId,
        sequence: row.sequence,
        speciesKey: row.speciesKey,
        stage: row.stage,
        enteredAt: row.enteredAt,
        exitedAt: row.exitedAt,
        enteredViaRouteKey: row.enteredViaRouteKey,
        requirementSetKey: row.requirementSetKey,
        contentRelease: row.contentRelease,
        rulesetVersion: row.rulesetVersion,
      }));
  },
);

export const myEvolutionDecisions = spacetimedb.view(
  { name: 'my_evolution_decisions', public: true },
  t.array(myEvolutionDecisionRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.partnerEvolutionDecision.playerId.filter(currentPlayer.id))
      .sort((left, right) => Number(left.occurredAt.toMillis() - right.occurredAt.toMillis()))
      .map((decision) => {
        const matchedSignalCount = (() => {
          try {
            const parsed = JSON.parse(decision.matchedSignalIdsJson) as unknown;
            return Array.isArray(parsed) ? parsed.length : 0;
          } catch {
            return 0;
          }
        })();
        return {
          id: decision.id,
          petId: decision.petId,
          formSequence: decision.formSequence,
          routeKey: decision.routeKey,
          requirementSetKey: decision.requirementSetKey,
          sourceSpeciesKey: decision.sourceSpeciesKey,
          sourceStage: decision.sourceStage,
          targetSpeciesKey: decision.targetSpeciesKey,
          targetDisplayName: speciesPublicDisplayName(decision.targetSpeciesKey),
          targetStage: decision.targetStage,
          matchedSignalCount,
          occurredAt: decision.occurredAt,
        };
      });
  },
);

export const myChampionReadiness = spacetimedb.view(
  { name: 'my_champion_readiness', public: true },
  t.option(myChampionReadinessRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return undefined;
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (
      !currentPet ||
      (currentPet.speciesKey !== cinderlynRampartuskPolicy.fromSpeciesKey &&
        currentPet.speciesKey !== mirebitPatchmirePolicy.fromSpeciesKey)
    ) {
      return undefined;
    }
    const result = rookieChampionEvaluation(
      ctx.db as unknown as GameReducerContext['db'],
      currentPlayer,
      currentPet,
      null,
    );
    const displayed = result.displayed;
    const isSelected = result.selected?.policy.routeKey === displayed.policy.routeKey;
    return {
      petId: currentPet.id,
      routeKey: displayed.policy.routeKey,
      requirementSetKey: displayed.policy.requirementSetKey,
      targetSpeciesKey: displayed.policy.targetSpeciesKey,
      targetDisplayName: displayed.policy.targetDisplayName,
      targetStage: displayed.policy.targetStage,
      ready: isSelected,
      resonanceReady: displayed.evaluation.resonanceReady,
      maturityReadyAt: displayed.maturityReadyAt,
      recognizedHint: displayed.requirementSet.publicHints.recognized,
      observedHint: displayed.requirementSet.publicHints.observed,
      currentLevel: displayed.currentLevel,
      requiredLevel:
        displayed.fallbackRoute || !('minimumLevel' in displayed.policy)
          ? 0
          : displayed.policy.minimumLevel,
      practiceBattleCount: Math.min(0xffff, displayed.practiceBattleCount),
      requiredPracticeBattleCount: displayed.fallbackRoute
        ? 0
        : 'minimumPracticeBattles' in displayed.policy
          ? displayed.policy.minimumPracticeBattles
          : 0,
      guardianInterceptCount: Math.min(0xffff, displayed.guardianInterceptCount),
      requiredGuardianInterceptCount: displayed.fallbackRoute
        ? 0
        : displayed.policy.routeKey === cinderlynRampartuskPolicy.routeKey
          ? cinderlynRampartuskPolicy.minimumGuardianIntercepts
          : 0,
      healthReady: displayed.healthReady,
      fallbackRoute: displayed.fallbackRoute,
      instabilitySignalCount: Math.min(0xffff, displayed.instabilitySignalCount),
      requiredInstabilitySignalCount: displayed.requiredInstabilitySignalCount,
      higherPriorityRouteReady: displayed.higherPriorityRouteReady,
      recoverySignalReady: displayed.recoverySignalReady,
      specializedTrainingCount: Math.min(0xffff, displayed.specializedTrainingCount),
      requiredSpecializedTrainingCount: Math.min(
        0xffff,
        displayed.requiredSpecializedTrainingCount,
      ),
      environmentAffinityMilli: Math.min(1_000, displayed.environmentAffinityMilli),
      requiredEnvironmentAffinityMilli: Math.min(1_000, displayed.requiredEnvironmentAffinityMilli),
      identitySignalMilli: Math.min(1_000, displayed.identitySignalMilli),
      requiredIdentitySignalMilli: Math.min(1_000, displayed.requiredIdentitySignalMilli),
      careActionCount: Math.min(0xffff, displayed.careActionCount ?? 0),
      requiredCareActionCount: Math.min(0xffff, displayed.requiredCareActionCount ?? 0),
      careStateMilli: Math.min(1_000, displayed.careStateMilli ?? 0),
      requiredCareStateMilli: Math.min(1_000, displayed.requiredCareStateMilli ?? 0),
    };
  },
);

export const myUltimateReadiness = spacetimedb.view(
  { name: 'my_ultimate_readiness', public: true },
  t.option(myUltimateReadinessRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return undefined;
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet || !bastioraRouteForSource(currentPet.speciesKey)) return undefined;
    const result = bastioraEvaluation(
      ctx.db as unknown as GameReducerContext['db'],
      currentPlayer,
      currentPet,
      null,
    );
    const inheritedTechnique = combatTechnique(result.inheritedTechniqueKey);
    if (!inheritedTechnique) {
      throw new Error(`bastiora.inherited_technique_missing: ${result.inheritedTechniqueKey}`);
    }
    return {
      petId: currentPet.id,
      routeKey: result.policy.routeKey,
      requirementSetKey: result.policy.requirementSetKey,
      targetSpeciesKey: result.policy.targetSpeciesKey,
      targetDisplayName: result.policy.targetDisplayName,
      targetStage: result.policy.targetStage,
      ready: result.evaluation.ready,
      resonanceReady: result.evaluation.resonanceReady,
      maturityReadyAt: result.maturityReadyAt,
      recognizedHint: result.requirementSet.publicHints.recognized,
      observedHint: result.requirementSet.publicHints.observed,
      currentLevel: result.currentLevel,
      requiredLevel: result.policy.minimumLevel,
      practiceBattleCount: Math.min(0xffff, result.practiceBattleCount),
      requiredPracticeBattleCount: result.policy.minimumPracticeBattles,
      perimeterCoordinationCount: Math.min(0xffff, result.perimeterCoordinationCount),
      requiredPerimeterCoordinationCount: result.policy.minimumPerimeterCoordination,
      routeMasteryTechniqueUseCount: Math.min(0xffff, result.routeMasteryTechniqueUseCount),
      requiredRouteMasteryTechniqueUseCount: result.policy.minimumRouteMasteryUses,
      settlementCorridorExposureCount: Math.min(0xffff, result.settlementCorridorExposureCount),
      requiredSettlementCorridorExposureCount: result.policy.minimumSettlementCorridorExposures,
      bondMilli: Math.min(1_000, result.bondMilli),
      requiredBondMilli: Math.round(result.policy.minimumBond * 1_000),
      healthReady: result.healthReady,
      inheritedTechniqueKey: result.inheritedTechniqueKey,
      inheritedTechniqueDisplayName: inheritedTechnique.displayName,
    };
  },
);

export const myKernoxReadiness = spacetimedb.view(
  { name: 'my_kernox_readiness', public: true },
  t.option(myKernoxReadinessRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return undefined;
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet || !kernoxRouteForSource(currentPet.speciesKey)) return undefined;
    const result = kernoxEvaluation(
      ctx.db as unknown as GameReducerContext['db'],
      currentPlayer,
      currentPet,
      null,
    );
    const inheritedTechnique = combatTechnique(result.inheritedTechniqueKey);
    if (!inheritedTechnique) {
      throw new Error(`kernox.inherited_technique_missing: ${result.inheritedTechniqueKey}`);
    }
    return {
      petId: currentPet.id,
      routeKey: result.policy.routeKey,
      requirementSetKey: result.policy.requirementSetKey,
      targetSpeciesKey: result.policy.targetSpeciesKey,
      targetDisplayName: result.policy.targetDisplayName,
      targetStage: result.policy.targetStage,
      ready: result.evaluation.ready,
      resonanceReady: result.evaluation.resonanceReady,
      maturityReadyAt: result.maturityReadyAt,
      recognizedHint: result.requirementSet.publicHints.recognized,
      observedHint: result.requirementSet.publicHints.observed,
      currentLevel: result.currentLevel,
      requiredLevel: result.policy.minimumLevel,
      practiceBattleCount: Math.min(0xffff, result.practiceBattleCount),
      requiredPracticeBattleCount: result.policy.minimumPracticeBattles,
      precisionReleaseCount: Math.min(0xffff, result.precisionReleaseCount),
      requiredPrecisionReleaseCount: result.policy.minimumPrecisionReleaseTraining,
      dualTechniqueBattleCount: Math.min(0xffff, result.dualTechniqueBattleCount),
      requiredDualTechniqueBattleCount: result.policy.minimumDualTechniqueBattles,
      routeMasteryTechniqueUseCount: Math.min(0xffff, result.routeMasteryTechniqueUseCount),
      requiredRouteMasteryTechniqueUseCount: result.policy.minimumRouteMasteryUses,
      triCoreCalibrationCount: Math.min(0xffff, result.triCoreCalibrationCount),
      requiredTriCoreCalibrationCount: result.policy.minimumTriCoreCalibrationExposures,
      bondMilli: Math.min(1_000, result.bondMilli),
      requiredBondMilli: Math.round(result.policy.minimumBond * 1_000),
      healthReady: result.healthReady,
      inheritedTechniqueKey: result.inheritedTechniqueKey,
      inheritedTechniqueDisplayName: inheritedTechnique.displayName,
    };
  },
);

export const myHearthloomReadiness = spacetimedb.view(
  { name: 'my_hearthloom_readiness', public: true },
  t.option(myHearthloomReadinessRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return undefined;
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet || !hearthloomRouteForSource(currentPet.speciesKey)) return undefined;
    const result = hearthloomEvaluation(
      ctx.db as unknown as GameReducerContext['db'],
      currentPlayer,
      currentPet,
      null,
    );
    return {
      petId: currentPet.id,
      routeKey: result.policy.routeKey,
      requirementSetKey: result.policy.requirementSetKey,
      targetSpeciesKey: result.policy.targetSpeciesKey,
      targetDisplayName: result.policy.targetDisplayName,
      targetStage: result.policy.targetStage,
      ready: result.evaluation.ready,
      resonanceReady: result.evaluation.resonanceReady,
      maturityReadyAt: result.maturityReadyAt,
      recognizedHint: result.requirementSet.publicHints.recognized,
      observedHint: result.requirementSet.publicHints.observed,
      currentLevel: result.currentLevel,
      requiredLevel: result.policy.minimumLevel,
      practiceBattleCount: Math.min(0xffff, result.practiceBattleCount),
      requiredPracticeBattleCount: result.policy.minimumPracticeBattles,
      restorativeWeavingCount: Math.min(0xffff, result.restorativeWeavingCount),
      requiredRestorativeWeavingCount: result.policy.minimumRestorativeWeaving,
      recoveryTechniqueUseCount: Math.min(0xffff, result.recoveryTechniqueUseCount),
      requiredRecoveryTechniqueUseCount: result.policy.minimumRecoveryTechniqueUses,
      communityRepairProjectCount: Math.min(0xffff, result.communityRepairProjectCount),
      requiredCommunityRepairProjectCount: result.policy.minimumCommunityRepairProjects,
      recoveredMemoryCount: Math.min(0xffff, result.recoveredMemoryCount),
      requiredRecoveredMemoryCount: result.policy.minimumRecoveryMemories,
      bondMilli: Math.min(1_000, result.bondMilli),
      requiredBondMilli: Math.round(result.policy.minimumBond * 1_000),
      careStabilityMilli: Math.min(1_000, result.careStabilityMilli),
      requiredCareStabilityMilli: Math.round(result.policy.minimumCareStability * 1_000),
      healthReady: result.healthReady,
    };
  },
);

export const myCareEvidenceSummary = spacetimedb.view(
  { name: 'my_care_evidence_summary', public: true },
  t.option(myCareEvidenceSummaryRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return undefined;
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return undefined;

    const currentForm = openPetFormHistory(ctx.db.petFormHistory.petId.filter(currentPet.id));
    const formSequence = currentForm?.sequence ?? 0;
    const summary = summarizeCareEvidence(
      Array.from(ctx.db.careEvidenceEvent.petId.filter(currentPet.id)).map((event) => ({
        id: event.id,
        formSequence: event.formSequence,
        kind: event.kind as CareEvidenceKind,
        actionKey: event.actionKey ?? null,
        occurredAt: Number(event.occurredAt.toMillis()),
      })),
      formSequence,
    );

    return {
      petId: currentPet.id,
      currentFormSequence: formSequence,
      lifetimeActionCount: summary.lifetimeActionCount,
      currentFormActionCount: summary.currentFormActionCount,
      currentFormFeedCount: summary.currentFormFeedCount,
      currentFormTrainingCount: summary.currentFormTrainingCount,
      currentFormCleaningCount: summary.currentFormCleaningCount,
      currentFormSleepCount: summary.currentFormSleepCount,
      currentFormWakeCount: summary.currentFormWakeCount,
      currentFormDistinctActionCount: summary.currentFormDistinctActionCount,
      lastActionKind: summary.lastActionKind ?? undefined,
      lastActionKey: summary.lastActionKey ?? undefined,
      lastActionAt:
        summary.lastActionAt === null
          ? undefined
          : Timestamp.fromDate(new Date(summary.lastActionAt)),
    };
  },
);

export const myTrainingSessions = spacetimedb.view(
  { name: 'my_training_sessions', public: true },
  t.array(myTrainingSessionRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return [];
    const formSequence = currentFormSequence(ctx as unknown as GameReducerContext, currentPet);
    return Array.from(ctx.db.trainingSession.petId.filter(currentPet.id))
      .filter((session) => session.formSequence === formSequence)
      .sort((left, right) => Number(right.startedAt.toMillis() - left.startedAt.toMillis()))
      .slice(0, 5)
      .map((session) => ({
        id: session.id,
        petId: session.petId,
        programKey: session.programKey,
        intensity: session.intensity,
        status: session.status,
        cycleDurationMilliseconds: session.cycleDurationMilliseconds,
        motionPattern: session.motionPattern,
        motionPlanJson: session.motionPlanJson,
        startedAt: session.startedAt,
        expiresAt: session.expiresAt,
        completedAt: session.completedAt,
        stopElapsedMilliseconds: session.stopElapsedMilliseconds,
        stopPositionMilli: session.stopPositionMilli,
        scoreMilli: session.scoreMilli,
        grade: session.grade,
        progressUnits: session.progressUnits,
        riskChancePermille: session.riskChancePermille,
        conditionApplied: session.conditionApplied,
      }));
  },
);

export const myCareCalls = spacetimedb.view(
  { name: 'my_care_calls', public: true },
  t.array(myCareCallRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return [];
    const currentForm = openPetFormHistory(ctx.db.petFormHistory.petId.filter(currentPet.id));
    const formSequence = currentForm?.sequence ?? 0;
    return Array.from(ctx.db.partnerCareCall.petId.filter(currentPet.id))
      .filter((row) => row.formSequence === formSequence)
      .sort(
        (left, right) =>
          Number(left.availableAt.toMillis() - right.availableAt.toMillis()) ||
          left.callKey.localeCompare(right.callKey),
      )
      .map((row) => ({
        id: row.id,
        petId: row.petId,
        callKey: row.callKey,
        definitionKey: row.definitionKey,
        status: row.status,
        displayName: row.displayName,
        summary: row.summary,
        severity: row.severity,
        mistakeKind: row.mistakeKind,
        repeatPolicy: row.repeatPolicy,
        episodeNumber: row.episodeNumber,
        activeWindowStartedAt: row.activeWindowStartedAt,
        availableAt: row.availableAt,
        graceDeadline: row.graceDeadline,
        resolvedAt: row.resolvedAt,
        resolutionKind: row.resolutionKind,
      }));
  },
);

export const myPartnerVPetStatus = spacetimedb.view(
  { name: 'my_partner_vpet_status', public: true },
  t.option(myPartnerVPetStatusRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return undefined;
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return undefined;
    const status = ctx.db.partnerVPetState.petId.find(currentPet.id);
    const formSequence = currentFormSequence(ctx as unknown as GameReducerContext, currentPet);
    if (!status || status.formSequence !== formSequence) return undefined;
    const remainder = status.completedTrainings % vpetTrainingsPerEffortHeart;
    return {
      petId: currentPet.id,
      formSequence: status.formSequence,
      conditionHearts: status.conditionHearts,
      maximumConditionHearts: status.maximumConditionHearts,
      careMistakes: status.careMistakes,
      hungerMistakes: status.hungerMistakes,
      exhaustionMistakes: status.exhaustionMistakes,
      sleepPreparationMistakes: status.sleepPreparationMistakes,
      consecutiveMistakes: status.consecutiveMistakes,
      longestMistakeStreak: status.longestMistakeStreak,
      successfulResponsesSinceLastMistake: status.successfulResponsesSinceLastMistake,
      recoveryAfterMistakeCount: status.recoveryAfterMistakeCount,
      stableCareStartedAt: status.stableCareStartedAt,
      completedTrainings: status.completedTrainings,
      effortHearts: status.effortHearts,
      maximumEffortHearts: vpetMaximumEffortHearts,
      trainingsPerEffortHeart: vpetTrainingsPerEffortHeart,
      trainingsUntilNextEffortHeart:
        status.effortHearts >= vpetMaximumEffortHearts
          ? 0
          : vpetTrainingsPerEffortHeart - remainder,
      updatedAt: status.updatedAt,
    };
  },
);

export const myCareMistakeEvents = spacetimedb.view(
  { name: 'my_care_mistake_events', public: true },
  t.array(myCareMistakeEventRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return [];
    const formSequence = currentFormSequence(ctx as unknown as GameReducerContext, currentPet);
    return Array.from(ctx.db.partnerCareMistakeEvent.petId.filter(currentPet.id))
      .filter((event) => event.formSequence === formSequence)
      .sort((left, right) => Number(left.occurredAt.toMillis() - right.occurredAt.toMillis()))
      .map((event) => ({
        id: event.id,
        petId: event.petId,
        callId: event.callId,
        callKey: event.callKey,
        mistakeKind: event.mistakeKind,
        severity: event.severity,
        needValueAtExpiry: event.needValueAtExpiry,
        conditionHeartsBefore: event.conditionHeartsBefore,
        conditionHeartsAfter: event.conditionHeartsAfter,
        totalMistakesAfter: event.totalMistakesAfter,
        consecutiveMistakesAfter: event.consecutiveMistakesAfter,
        occurredAt: event.occurredAt,
      }));
  },
);

export const myPartnerBattleRecord = spacetimedb.view(
  { name: 'my_partner_battle_record', public: true },
  t.option(myPartnerBattleRecordRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return undefined;
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return undefined;
    const record = ctx.db.partnerBattleRecord.petId.find(currentPet.id);
    const formSequence = currentFormSequence(ctx as unknown as GameReducerContext, currentPet);
    if (!record || record.formSequence !== formSequence) return undefined;
    const snapshot = battleRecordSnapshotFromRow(record);
    const assessment = assessHigherEvolutionBattleRecord(
      snapshot,
      HIGHER_EVOLUTION_MINIMUM_CURRENT_FORM_BATTLES,
    );
    return {
      petId: currentPet.id,
      formSequence: record.formSequence,
      currentFormBattles: record.currentFormBattles,
      currentFormWins: record.currentFormWins,
      currentFormLosses: record.currentFormLosses,
      currentFormDraws: record.currentFormDraws,
      lifetimeBattles: record.lifetimeBattles,
      lifetimeWins: record.lifetimeWins,
      lifetimeLosses: record.lifetimeLosses,
      lifetimeDraws: record.lifetimeDraws,
      lifetimeWinRatioPermille: Math.min(1_000, partnerLifetimeWinRatioPermille(snapshot)),
      minimumCurrentFormBattles: assessment.minimumCurrentFormBattles,
      currentFormBattlesReady: assessment.currentFormBattlesReady,
      higherEvolutionBand: assessment.band,
      higherEvolutionChancePermille: assessment.chancePermille,
      updatedAt: record.updatedAt,
    };
  },
);

export const myPollenCinderlynReadiness = spacetimedb.view(
  { name: 'my_pollen_cinderlyn_readiness', public: true },
  t.option(myPollenCinderlynReadinessRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return undefined;
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet || currentPet.speciesKey !== pollenCinderlynPolicy.fromSpeciesKey) {
      return undefined;
    }
    const result = pollenRookieEvaluation(
      ctx.db as unknown as GameReducerContext['db'],
      currentPlayer,
      currentPet,
      null,
    );
    const evaluation = result.selection.entries.find(
      (entry) => entry.routeKey === pollenCinderlynPolicy.routeKey,
    )?.evaluation;
    if (!evaluation) return undefined;

    return {
      petId: currentPet.id,
      routeKey: pollenCinderlynPolicy.routeKey,
      requirementSetKey: pollenCinderlynPolicy.requirementSetKey,
      targetSpeciesKey: pollenCinderlynPolicy.targetSpeciesKey,
      targetDisplayName: pollenCinderlynPolicy.targetDisplayName,
      targetStage: pollenCinderlynPolicy.targetStage,
      resonanceState: evaluation.resonanceReady
        ? 'ready'
        : result.careCallSummary.resolvedCount > 0
          ? 'responding'
          : 'forming',
      resonanceReady: evaluation.resonanceReady,
      maturityReadyAt: result.maturityReadyAt,
      recognizedHint: pollenCinderlynRequirementSet.publicHints.recognized,
      resolvedCareCalls: result.careCallSummary.resolvedCount,
      totalCareCalls: result.careCallSummary.totalCount,
    };
  },
);

export const myPollenRookieRoutes = spacetimedb.view(
  { name: 'my_pollen_rookie_routes', public: true },
  t.array(myPollenRookieRouteRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const active = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!active) return [];
    const currentPet = ctx.db.pet.id.find(active.petId);
    if (!currentPet || currentPet.speciesKey !== pollenCinderlynPolicy.fromSpeciesKey) return [];
    const result = pollenRookieEvaluation(
      ctx.db as unknown as GameReducerContext['db'],
      currentPlayer,
      currentPet,
      null,
    );
    return result.selection.entries.map((entry) => {
      const policy = pollenRookiePolicyForRoute(entry.routeKey);
      const requirement =
        entry.routeKey === pollenCinderlynPolicy.routeKey
          ? pollenCinderlynRequirementSet
          : pollenMirebitRequirementSet;
      if (!policy) throw new Error(`rookie_route.policy_missing: ${entry.routeKey}`);
      return {
        id: entry.routeKey,
        petId: currentPet.id,
        routeKey: entry.routeKey,
        requirementSetKey: entry.requirementSetKey,
        targetSpeciesKey: policy.targetSpeciesKey,
        targetDisplayName: policy.targetDisplayName,
        targetStage: policy.targetStage,
        resonanceState: entry.evaluation.ready
          ? 'ready'
          : entry.evaluation.matchedSignalIds.length > 0
            ? 'responding'
            : 'forming',
        resonanceReady: entry.evaluation.resonanceReady,
        selected: result.selection.selected?.routeKey === entry.routeKey,
        maturityReadyAt: result.maturityReadyAt,
        recognizedHint: requirement.publicHints.recognized,
      };
    });
  },
);

export const myPartnerBond = spacetimedb.view(
  { name: 'my_partner_bond', public: true },
  t.option(myPartnerBondRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return undefined;
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return undefined;
    const state = ctx.db.partnerBondState.petId.find(currentPet.id);
    if (!state) return undefined;

    const progress = resolveBondProgress(state.experience, pulseglassBondRuleset.levels);
    let lastEvent: StoredPartnerBondEvent | undefined;
    for (const event of ctx.db.partnerBondEvent.petId.filter(currentPet.id)) {
      if (!lastEvent || event.occurredAt.toMillis() > lastEvent.occurredAt.toMillis()) {
        lastEvent = event;
      }
    }

    return {
      petId: currentPet.id,
      experience: progress.experience,
      levelKey: progress.levelKey,
      levelDisplayName: progress.levelDisplayName,
      normalizedLevel: progress.normalizedLevel,
      nextLevelKey: progress.nextLevelKey ?? undefined,
      nextLevelDisplayName: progress.nextLevelDisplayName ?? undefined,
      nextLevelMinimumExperience: progress.nextLevelMinimumExperience ?? undefined,
      experienceIntoLevel: progress.experienceIntoLevel,
      experienceForNextLevel: progress.experienceForNextLevel ?? undefined,
      lastEventKey: lastEvent?.eventKey,
      lastEventAt: lastEvent?.occurredAt,
      updatedAt: state.updatedAt,
      contentRelease: state.contentRelease,
      rulesetVersion: state.rulesetVersion,
    };
  },
);

export const myPartnerPersonality = spacetimedb.view(
  { name: 'my_partner_personality', public: true },
  t.option(myPartnerPersonalityRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return undefined;
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return undefined;
    const state = ctx.db.partnerPersonalityState.petId.find(currentPet.id);
    if (!state) return undefined;

    const tendencies = derivePersonalityTendencies({
      axes: personalityAxesFromState(state),
      axisScale: pulseglassPersonalityRuleset.axisScale,
      stableLabelThreshold: pulseglassPersonalityRuleset.stableLabelThreshold,
      definitions: personalityLabelDefinitions,
    });
    let lastEvent: StoredPartnerPersonalityEvent | undefined;
    let eventCount = 0;
    for (const event of ctx.db.partnerPersonalityEvent.petId.filter(currentPet.id)) {
      eventCount += 1;
      if (!lastEvent || event.occurredAt.toMillis() > lastEvent.occurredAt.toMillis()) {
        lastEvent = event;
      }
    }
    const labelsVisible = currentPet.speciesKey !== blinkseedPollenPolicy.fromSpeciesKey;
    const lastImpulse = lastEvent
      ? pulseglassPersonalityRuleset.impulses.find(
          (impulse) => impulse.key === lastEvent?.impulseKey,
        )
      : undefined;

    return {
      petId: currentPet.id,
      developmentState: labelsVisible ? tendencies.developmentState : 'forming',
      eventCount,
      primaryLabelKey: labelsVisible ? tendencies.primary?.key : undefined,
      primaryDisplayName: labelsVisible ? tendencies.primary?.displayName : undefined,
      secondaryLabelKey: labelsVisible ? tendencies.secondary?.key : undefined,
      secondaryDisplayName: labelsVisible ? tendencies.secondary?.displayName : undefined,
      lastImpulseKey: lastEvent?.impulseKey,
      lastImpulseDisplayName: lastImpulse?.displayName,
      lastActionKey: lastEvent?.sourceActionKey,
      lastImpulseAt: lastEvent?.occurredAt,
      updatedAt: state.updatedAt,
      contentRelease: state.contentRelease,
      rulesetVersion: state.rulesetVersion,
    };
  },
);

export const myPartnerEnvironment = spacetimedb.view(
  { name: 'my_partner_environment', public: true },
  t.option(myPartnerEnvironmentRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return undefined;
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return undefined;
    const state = ctx.db.partnerEnvironmentState.petId.find(currentPet.id);
    if (!state) return undefined;

    const affinities = deriveEnvironmentAffinities({
      values: environmentValuesFromState(state),
      affinityScale: pulseglassEnvironmentRuleset.affinityScale,
      stableLabelThreshold: pulseglassEnvironmentRuleset.stableLabelThreshold,
      definitions: environmentAffinityDefinitions,
    });
    let lastEvent: StoredPartnerEnvironmentEvent | undefined;
    let eventCount = 0;
    for (const event of ctx.db.partnerEnvironmentEvent.petId.filter(currentPet.id)) {
      eventCount += 1;
      if (!lastEvent || event.occurredAt.toMillis() > lastEvent.occurredAt.toMillis()) {
        lastEvent = event;
      }
    }
    const labelsVisible = currentPet.speciesKey !== blinkseedPollenPolicy.fromSpeciesKey;
    const lastExposure = lastEvent
      ? pulseglassEnvironmentRuleset.exposures.find(
          (exposure) => exposure.key === lastEvent?.exposureKey,
        )
      : undefined;

    return {
      petId: currentPet.id,
      stateRevision: state.stateRevision,
      developmentState: labelsVisible ? affinities.developmentState : 'forming',
      eventCount,
      primaryAffinityKey: labelsVisible ? affinities.primary?.key : undefined,
      primaryDisplayName: labelsVisible ? affinities.primary?.displayName : undefined,
      secondaryAffinityKey: labelsVisible ? affinities.secondary?.key : undefined,
      secondaryDisplayName: labelsVisible ? affinities.secondary?.displayName : undefined,
      lastExposureKey: lastEvent?.exposureKey,
      lastExposureDisplayName: lastExposure?.displayName,
      lastExposureAt: lastEvent?.occurredAt,
      updatedAt: state.updatedAt,
      contentRelease: state.contentRelease,
      rulesetVersion: state.rulesetVersion,
    };
  },
);

export const myPartnerTerrariums = spacetimedb.view(
  { name: 'my_partner_terrariums', public: true },
  t.array(myPartnerTerrariumRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    return Array.from(ctx.db.pet.playerId.filter(currentPlayer.id))
      .filter((currentPet) => currentPet.status !== 'deceased')
      .sort(
        (left, right) =>
          Number(left.bornAt.toMillis() - right.bornAt.toMillis()) ||
          left.id.toString().localeCompare(right.id.toString()),
      )
      .map((currentPet) => {
        const state = ctx.db.partnerTerrariumState.petId.find(currentPet.id);
        const digestive = ctx.db.partnerDigestiveState.petId.find(currentPet.id);
        const sanitation = deriveSanitationSnapshotFromFreshness(
          Array.from(ctx.db.partnerWasteItem.petId.filter(currentPet.id))
            .filter((item) => item.removedAt === undefined)
            .map((item) => item.freshness as WasteFreshness),
          digestive?.overflowPressure ?? 0,
          partnerWasteRules,
        );
        const snapshot = derivePartnerTerrariumSnapshot(
          currentPet as StoredPet,
          state as StoredPartnerTerrariumState | undefined,
        );
        const temperature = terrariumDecorationForSlot(state ?? undefined, 'temperature');
        const humidity = terrariumDecorationForSlot(state ?? undefined, 'humidity');
        const lighting = terrariumDecorationForSlot(state ?? undefined, 'lighting');
        const water = terrariumDecorationForSlot(state ?? undefined, 'water');
        return {
          petId: currentPet.id,
          partnerStatus: currentPet.status,
          selected: selection?.petId.toString() === currentPet.id.toString(),
          stateRevision: state?.stateRevision ?? 0,
          backgroundKey: state?.backgroundKey ?? DEFAULT_TERRARIUM_BACKGROUND_KEY,
          preferenceKey: snapshot.preferenceKey ?? undefined,
          preferenceDisplayName: snapshot.preferenceDisplayName,
          temperatureControlKey: temperature?.key,
          temperatureControlDisplayName: temperature?.displayName,
          humidityControlKey: humidity?.key,
          humidityControlDisplayName: humidity?.displayName,
          lightingControlKey: lighting?.key,
          lightingControlDisplayName: lighting?.displayName,
          waterControlKey: water?.key,
          waterControlDisplayName: water?.displayName,
          installedDecorationCount: [temperature, humidity, lighting, water].filter(Boolean).length,
          temperature: snapshot.conditions.temperature,
          humidity: snapshot.conditions.humidity,
          light: snapshot.conditions.light,
          water: snapshot.conditions.water,
          comfortState: snapshot.comfortState,
          comfortMilli: snapshot.comfortMilli,
          biologicalAgeRateMilli: snapshot.biologicalAgeRateMilli,
          effectsPaused: currentPet.status !== 'active',
          sanitationState: sanitation.state,
          activeWasteCount: sanitation.activeWasteCount,
          freshWasteCount: sanitation.freshWasteCount,
          staleWasteCount: sanitation.staleWasteCount,
          decomposingWasteCount: sanitation.decomposingWasteCount,
          overflowPressure: sanitation.overflowPressure,
          hygieneDecayMultiplierMilli: sanitation.hygieneDecayMultiplierMilli,
          sanitationMoodDecayPerHour: sanitation.moodDecayPerHour,
          needsCleaning: sanitation.needsCleaning,
          nextWasteAt: digestive?.nextWasteAt,
          updatedAt: state?.updatedAt ?? currentPet.bornAt,
          contentRelease: state?.contentRelease ?? pulseglassEnvironmentRuleset.contentRelease,
          rulesetVersion: state?.rulesetVersion ?? pulseglassEnvironmentRuleset.rulesetVersion,
        };
      });
  },
);

export const myPartnerWasteItems = spacetimedb.view(
  { name: 'my_partner_waste_items', public: true },
  t.array(myPartnerWasteItemRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.partnerWasteItem.playerId.filter(currentPlayer.id))
      .filter((item) => item.removedAt === undefined)
      .sort(
        (left, right) =>
          Number(left.spawnedAt.toMillis() - right.spawnedAt.toMillis()) ||
          left.id.localeCompare(right.id),
      )
      .map((item) => {
        const definition = pulseglassSanitationRuleset.wasteKinds.find(
          (candidate) => candidate.key === item.wasteKey,
        );
        return {
          id: item.id,
          petId: item.petId,
          sequence: item.sequence,
          wasteKey: item.wasteKey,
          displayName: definition?.displayName ?? item.wasteKey,
          freshness: item.freshness,
          spawnedAt: item.spawnedAt,
          staleAt: item.staleAt,
          decomposingAt: item.decomposingAt,
          positionXMilli: item.positionXMilli,
          positionYMilli: item.positionYMilli,
          visualVariant: item.visualVariant,
        };
      });
  },
);

export const mySanitationCalls = spacetimedb.view(
  { name: 'my_sanitation_calls', public: true },
  t.array(mySanitationCallRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.partnerSanitationCall.playerId.filter(currentPlayer.id))
      .sort(
        (left, right) =>
          Number(right.createdAt.toMillis() - left.createdAt.toMillis()) ||
          left.id.localeCompare(right.id),
      )
      .map((call) => ({
        id: call.id,
        petId: call.petId,
        status: call.status,
        displayName: call.displayName,
        summary: call.summary,
        createdAt: call.createdAt,
        graceDeadline: call.graceDeadline,
        canGenerateCareMistake: call.canGenerateCareMistake,
        resolvedAt: call.resolvedAt,
      }));
  },
);

export const myRandomEvent = spacetimedb.view(
  { name: 'my_random_event', public: true },
  t.option(myRandomEventRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return undefined;
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return undefined;
    let instance: StoredRandomEventInstance | undefined;
    for (const candidate of ctx.db.randomEventInstance.petId.filter(currentPet.id)) {
      if (candidate.status === 'dismissed') continue;
      if (!instance || candidate.offeredAt.toMillis() > instance.offeredAt.toMillis()) {
        instance = candidate;
      }
    }
    if (!instance) return undefined;
    const resolvedChoice = instance.resolvedChoiceKey
      ? Array.from(ctx.db.randomEventInstanceChoice.instanceId.filter(instance.id)).find(
          (choice) => choice.choiceKey === instance.resolvedChoiceKey,
        )
      : undefined;

    return {
      id: instance.id,
      petId: instance.petId,
      eventKey: instance.eventKey,
      definitionVersion: instance.definitionVersion,
      shape: instance.shape,
      status: instance.status,
      displayName: instance.displayName,
      summary: instance.summary,
      offeredAt: instance.offeredAt,
      responseDeadline: instance.responseDeadline,
      resolvedChoiceKey: instance.resolvedChoiceKey,
      resolvedChoiceDisplayName: resolvedChoice?.displayName,
      resolutionSource: instance.resolutionSource,
      resolvedAt: instance.resolvedAt,
      canResolve: instance.status === 'offered',
      canDismiss: instance.status === 'resolved' || instance.status === 'expired',
      contentRelease: instance.contentRelease,
      rulesetVersion: instance.rulesetVersion,
    };
  },
);

export const myRandomEventChoices = spacetimedb.view(
  { name: 'my_random_event_choices', public: true },
  t.array(myRandomEventChoiceRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return [];
    let instance: StoredRandomEventInstance | undefined;
    for (const candidate of ctx.db.randomEventInstance.petId.filter(currentPet.id)) {
      if (candidate.status === 'dismissed') continue;
      if (!instance || candidate.offeredAt.toMillis() > instance.offeredAt.toMillis()) {
        instance = candidate;
      }
    }
    if (!instance || instance.status !== 'offered') return [];
    return Array.from(ctx.db.randomEventInstanceChoice.instanceId.filter(instance.id))
      .sort((left, right) => left.ordinal - right.ordinal)
      .map((choice) => ({
        id: choice.id,
        instanceId: choice.instanceId,
        choiceKey: choice.choiceKey,
        displayName: choice.displayName,
        summary: choice.summary,
        ordinal: choice.ordinal,
        isDefault: choice.isDefault,
      }));
  },
);

export const myRandomEventOutcomes = spacetimedb.view(
  { name: 'my_random_event_outcomes', public: true },
  t.array(myRandomEventOutcomeRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return [];
    let instance: StoredRandomEventInstance | undefined;
    for (const candidate of ctx.db.randomEventInstance.petId.filter(currentPet.id)) {
      if (!instance || candidate.offeredAt.toMillis() > instance.offeredAt.toMillis()) {
        instance = candidate;
      }
    }
    if (!instance) return [];
    return Array.from(ctx.db.randomEventOutcomeEvidence.instanceId.filter(instance.id))
      .sort((left, right) => {
        const timeOrder = Number(left.appliedAt.toMillis() - right.appliedAt.toMillis());
        return timeOrder !== 0 ? timeOrder : left.id.localeCompare(right.id);
      })
      .map((evidence) => ({
        id: evidence.id,
        instanceId: evidence.instanceId,
        operator: evidence.operator,
        stateDomain: evidence.stateDomain,
        publicSummary: evidence.publicSummary,
        stateRevisionAfter: evidence.stateRevisionAfter,
        appliedAt: evidence.appliedAt,
      }));
  },
);

export const myPracticeBattles = spacetimedb.view(
  { name: 'my_practice_battles', public: true },
  t.array(myPracticeBattleRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.practiceBattle.playerId.filter(currentPlayer.id))
      .sort((left, right) => {
        const timeOrder = Number(right.createdAt.toMillis() - left.createdAt.toMillis());
        return timeOrder !== 0 ? timeOrder : right.id.localeCompare(left.id);
      })
      .map((battle) => ({
        id: battle.id,
        petId: battle.petId,
        encounterKey: battle.encounterKey,
        encounterDisplayName: battle.encounterDisplayName,
        encounterSummary: battle.encounterSummary,
        playerSpeciesKey: battle.playerSpeciesKey,
        playerDisplayName: battle.playerDisplayName,
        opponentDisplayName: battle.opponentDisplayName,
        status: battle.status,
        winnerSide: battle.winnerSide,
        reason: battle.reason,
        roundsCompleted: battle.roundsCompleted,
        eventCount: battle.eventCount,
        playerMaximumHealth: battle.playerMaximumHealth,
        playerFinalHealth: battle.playerFinalHealth,
        playerFinalEnergy: battle.playerFinalEnergy,
        playerFinalBarrier: battle.playerFinalBarrier,
        opponentMaximumHealth: battle.opponentMaximumHealth,
        opponentFinalHealth: battle.opponentFinalHealth,
        opponentFinalEnergy: battle.opponentFinalEnergy,
        opponentFinalBarrier: battle.opponentFinalBarrier,
        contentRelease: battle.contentRelease,
        rulesetVersion: battle.rulesetVersion,
        createdAt: battle.createdAt,
      }));
  },
);

export const myPracticeEncounters = spacetimedb.view(
  { name: 'my_practice_encounters', public: true },
  t.array(myPracticeEncounterRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet || currentPet.status !== 'active') return [];

    return pulseglassCombatRuleset.practiceEncounters
      .filter(
        (encounter) =>
          encounter.eligibleSpeciesKeys.some(
            (speciesKey) => speciesKey === currentPet.speciesKey,
          ) && encounter.eligibleStages.some((stage) => stage === currentPet.stage),
      )
      .map((encounter) => ({
        encounterKey: encounter.key,
        displayName: encounter.displayName,
        summary: encounter.summary,
        opponentDisplayName: requireCombatProfile(encounter.opponentProfileKey).displayName,
        rewardPolicy: encounter.rewardPolicy,
      }));
  },
);

export const myPracticeBattleEvents = spacetimedb.view(
  { name: 'my_practice_battle_events', public: true },
  t.array(myPracticeBattleEventRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.practiceBattleEvent.playerId.filter(currentPlayer.id))
      .sort((left, right) => {
        const battleOrder = left.battleId.localeCompare(right.battleId);
        return battleOrder !== 0 ? battleOrder : left.sequence - right.sequence;
      })
      .map((event) => ({
        id: event.id,
        battleId: event.battleId,
        sequence: event.sequence,
        kind: event.kind,
        round: event.round,
        eventJson: event.eventJson,
        occurredAt: event.occurredAt,
      }));
  },
);

export const myRichPracticeBattles = spacetimedb.view(
  { name: 'my_rich_practice_battles', public: true },
  t.array(myRichPracticeBattleRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.richPracticeBattle.playerId.filter(currentPlayer.id))
      .sort((left, right) => {
        const timeOrder = Number(right.createdAt.toMillis() - left.createdAt.toMillis());
        return timeOrder !== 0 ? timeOrder : right.id.localeCompare(left.id);
      })
      .map((battle) => ({
        id: battle.id,
        petId: battle.petId,
        techniqueKey: battle.techniqueKey,
        techniqueDisplayName:
          richCombatTechnique(battle.techniqueKey)?.displayName ?? battle.techniqueKey,
        playerSpeciesKey: battle.playerSpeciesKey,
        playerDisplayName: battle.playerDisplayName,
        opponentDisplayName: battle.opponentDisplayName,
        status: battle.status,
        winnerSide: battle.winnerSide,
        reason: battle.reason,
        roundsCompleted: battle.roundsCompleted,
        eventCount: battle.eventCount,
        randomRollsConsumed: battle.randomRollsConsumed,
        playerMaximumHealth: battle.playerMaximumHealth,
        playerFinalHealth: battle.playerFinalHealth,
        playerFinalEnergy: battle.playerFinalEnergy,
        playerFinalBarrier: battle.playerFinalBarrier,
        opponentMaximumHealth: battle.opponentMaximumHealth,
        opponentFinalHealth: battle.opponentFinalHealth,
        opponentFinalEnergy: battle.opponentFinalEnergy,
        opponentFinalBarrier: battle.opponentFinalBarrier,
        contentRelease: battle.contentRelease,
        rulesetVersion: battle.rulesetVersion,
        createdAt: battle.createdAt,
      }));
  },
);

export const myRichPracticeBattleEvents = spacetimedb.view(
  { name: 'my_rich_practice_battle_events', public: true },
  t.array(myRichPracticeBattleEventRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.richPracticeBattleEvent.playerId.filter(currentPlayer.id))
      .sort((left, right) => {
        const battleOrder = left.battleId.localeCompare(right.battleId);
        return battleOrder !== 0 ? battleOrder : left.sequence - right.sequence;
      })
      .map((event) => ({
        id: event.id,
        battleId: event.battleId,
        sequence: event.sequence,
        kind: event.kind,
        round: event.round,
        eventJson: event.eventJson,
        occurredAt: event.occurredAt,
      }));
  },
);

export const myTeamBattles = spacetimedb.view(
  { name: 'my_team_battles', public: true },
  t.array(myTeamBattleRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const battles = [];
    for (const participant of ctx.db.teamBattleParticipant.playerId.filter(currentPlayer.id)) {
      const battle = ctx.db.teamBattle.id.find(participant.battleId);
      if (battle) battles.push(battle);
    }
    return battles
      .sort((left, right) => {
        const timeOrder = Number(right.createdAt.toMillis() - left.createdAt.toMillis());
        return timeOrder !== 0 ? timeOrder : right.id.localeCompare(left.id);
      })
      .map((battle) => ({
        id: battle.id,
        mode: battle.mode,
        encounterKey: battle.encounterKey,
        encounterDisplayName: battle.encounterDisplayName,
        status: battle.status,
        winnerSide: battle.winnerSide,
        reason: battle.reason,
        roundsCompleted: battle.roundsCompleted,
        eventCount: battle.eventCount,
        randomRollsConsumed: battle.randomRollsConsumed,
        alphaController: battle.alphaController,
        alphaOwnerId: battle.alphaOwnerId,
        betaController: battle.betaController,
        betaOwnerId: battle.betaOwnerId,
        alphaCombatantCount: battle.alphaCombatantCount,
        betaCombatantCount: battle.betaCombatantCount,
        contentRelease: battle.contentRelease,
        rulesetVersion: battle.rulesetVersion,
        createdAt: battle.createdAt,
      }));
  },
);

export const myTeamBattleCombatants = spacetimedb.view(
  { name: 'my_team_battle_combatants', public: true },
  t.array(myTeamBattleCombatantRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const rows = [];
    for (const participant of ctx.db.teamBattleParticipant.playerId.filter(currentPlayer.id)) {
      for (const combatant of ctx.db.teamBattleCombatant.battleId.filter(participant.battleId)) {
        rows.push(combatant);
      }
    }
    return rows
      .sort(
        (left, right) =>
          left.battleId.localeCompare(right.battleId) ||
          left.side.localeCompare(right.side) ||
          left.ordinal - right.ordinal ||
          left.combatantId.localeCompare(right.combatantId),
      )
      .map((combatant) => ({
        id: combatant.id,
        battleId: combatant.battleId,
        side: combatant.side,
        controller: combatant.controller,
        ownerId: combatant.ownerId,
        combatantId: combatant.combatantId,
        petId: combatant.petId,
        speciesKey: combatant.speciesKey,
        displayName: combatant.displayName,
        ordinal: combatant.ordinal,
        maximumHealth: combatant.maximumHealth,
        finalHealth: combatant.finalHealth,
        finalEnergy: combatant.finalEnergy,
        finalBarrier: combatant.finalBarrier,
        defeated: combatant.defeated,
      }));
  },
);

export const myTeamBattleEvents = spacetimedb.view(
  { name: 'my_team_battle_events', public: true },
  t.array(myTeamBattleEventRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const rows = [];
    for (const participant of ctx.db.teamBattleParticipant.playerId.filter(currentPlayer.id)) {
      for (const event of ctx.db.teamBattleEvent.battleId.filter(participant.battleId)) {
        rows.push(event);
      }
    }
    return rows
      .sort(
        (left, right) =>
          left.battleId.localeCompare(right.battleId) || left.sequence - right.sequence,
      )
      .map((event) => ({
        id: event.id,
        battleId: event.battleId,
        sequence: event.sequence,
        kind: event.kind,
        round: event.round,
        eventJson: event.eventJson,
        occurredAt: event.occurredAt,
      }));
  },
);

export const myDungeonOptions = spacetimedb.view(
  { name: 'my_dungeon_options', public: true },
  t.array(myDungeonOptionRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return DUNGEON_DEFINITIONS.map((dungeon) => {
      const progress = ctx.db.playerDungeonProgress.id.find(
        `${currentPlayer.id.toString()}:${dungeon.key}`,
      );
      const prerequisite = dungeon.unlockDungeonKey
        ? DUNGEON_DEFINITIONS.find((candidate) => candidate.key === dungeon.unlockDungeonKey)
        : null;
      const prerequisiteProgress = dungeon.unlockDungeonKey
        ? ctx.db.playerDungeonProgress.id.find(
            `${currentPlayer.id.toString()}:${dungeon.unlockDungeonKey}`,
          )
        : undefined;
      const unlocked =
        dungeon.unlockDungeonKey === null || prerequisiteProgress?.firstClearCompleted;
      const rebuilding =
        unlocked === true &&
        progress?.status === 'rebuilding' &&
        progress.rebuildReadyAt !== undefined;
      const inProgress =
        unlocked === true && !rebuilding && progress !== null && progress.nextFloorOrdinal > 1;
      const status = !unlocked
        ? 'locked'
        : rebuilding
          ? 'rebuilding'
          : inProgress
            ? 'in_progress'
            : 'ready';
      const firstClearCompleted = progress?.firstClearCompleted ?? false;
      const selectedReward = dungeonRewardForClear(dungeon, firstClearCompleted);
      return {
        dungeonKey: dungeon.key,
        regionKey: dungeon.regionKey,
        displayName: dungeon.displayName,
        subtitle: dungeon.subtitle,
        summary: dungeon.summary,
        difficulty: dungeon.difficulty,
        totalFloors: dungeon.floors.length,
        nextFloorOrdinal: inProgress ? (progress?.nextFloorOrdinal ?? 1) : 1,
        highestFloorCompleted: inProgress ? (progress?.highestFloorCompleted ?? 0) : 0,
        attemptNumber: progress?.attemptNumber ?? 1,
        clearCount: progress?.clearCount ?? 0,
        firstClearCompleted,
        status,
        unlocked: unlocked === true,
        canEnter: unlocked === true && !rebuilding,
        lockedReason:
          unlocked === true
            ? undefined
            : `Complete ${prerequisite?.displayName ?? 'the preceding dungeon'} first.`,
        rebuildReadyAt: rebuilding ? progress?.rebuildReadyAt : undefined,
        rebuildSeconds: dungeon.rebuildSeconds,
        lastBattleId: progress?.lastBattleId,
        rewardCurrency: selectedReward.currency,
        rewardPartnerExperience: selectedReward.partnerExperience,
        rewardOrganicMatter: dungeonMaterialRewardAmount(selectedReward, 'organic_matter'),
        rewardMineralFragments: dungeonMaterialRewardAmount(selectedReward, 'mineral_fragments'),
        rewardSalvagedComponents: dungeonMaterialRewardAmount(
          selectedReward,
          'salvaged_components',
        ),
        rewardMedicinalSamples: dungeonMaterialRewardAmount(selectedReward, 'medicinal_samples'),
        rewardLivingCultures: dungeonMaterialRewardAmount(selectedReward, 'living_cultures'),
        rewardAnomalousResidue: dungeonMaterialRewardAmount(selectedReward, 'anomalous_residue'),
      };
    });
  },
);

export const myDungeonFloors = spacetimedb.view(
  { name: 'my_dungeon_floors', public: true },
  t.array(myDungeonFloorRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return DUNGEON_DEFINITIONS.flatMap((dungeon) => {
      const progress = ctx.db.playerDungeonProgress.id.find(
        `${currentPlayer.id.toString()}:${dungeon.key}`,
      );
      const rebuilding = progress?.status === 'rebuilding' && progress.rebuildReadyAt !== undefined;
      const activeAttempt = !rebuilding && progress !== null && progress.nextFloorOrdinal > 1;
      const nextFloorOrdinal = activeAttempt ? (progress?.nextFloorOrdinal ?? 1) : 1;
      return dungeon.floors.map((floorDefinition) => ({
        id: `${dungeon.key}:floor:${floorDefinition.ordinal}`,
        dungeonKey: dungeon.key,
        floorOrdinal: floorDefinition.ordinal,
        displayName: floorDefinition.displayName,
        summary: floorDefinition.summary,
        formatLabel: dungeonFormatLabel(floorDefinition),
        playerCombatantCount: floorDefinition.playerCombatantCount,
        enemyCombatantCount: floorDefinition.enemies.length,
        current: floorDefinition.ordinal === nextFloorOrdinal,
        completedInAttempt: activeAttempt && floorDefinition.ordinal < nextFloorOrdinal,
        enemyRosterJson: JSON.stringify(
          floorDefinition.enemies.map((enemy, index) => ({
            ordinal: index,
            speciesKey: enemy.speciesKey,
            displayName: enemy.displayName,
            fieldFauna: enemy.fieldFauna,
            boss: enemy.boss,
            maximumHealth: enemy.maximumHealth,
            attack: enemy.attack,
            defence: enemy.defence,
            speed: enemy.speed,
            behaviorProfileKey: enemy.behaviorProfileKey,
            techniqueKeys: enemy.techniqueKeys,
          })),
        ),
      }));
    });
  },
);

export const myDungeonFloorResults = spacetimedb.view(
  { name: 'my_dungeon_floor_results', public: true },
  t.array(myDungeonFloorResultRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.dungeonFloorResult.playerId.filter(currentPlayer.id))
      .sort((left, right) => {
        const timeOrder = Number(right.occurredAt.toMillis() - left.occurredAt.toMillis());
        return timeOrder !== 0 ? timeOrder : right.id.localeCompare(left.id);
      })
      .map((result) => ({
        id: result.id,
        dungeonKey: result.dungeonKey,
        dungeonDisplayName: result.dungeonDisplayName,
        attemptNumber: result.attemptNumber,
        floorOrdinal: result.floorOrdinal,
        floorDisplayName: result.floorDisplayName,
        battleId: result.battleId,
        won: result.won,
        dungeonCompleted: result.dungeonCompleted,
        progressReset: result.progressReset,
        occurredAt: result.occurredAt,
      }));
  },
);

export const myTeamBattleChallenges = spacetimedb.view(
  { name: 'my_team_battle_challenges', public: true },
  t.array(myTeamBattleChallengeRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const byId = new Map<string, ReturnType<typeof ctx.db.teamBattleChallenge.id.find>>();
    for (const challenge of ctx.db.teamBattleChallenge.challengerPlayerId.filter(
      currentPlayer.id,
    )) {
      byId.set(challenge.id, challenge);
    }
    for (const challenge of ctx.db.teamBattleChallenge.opponentPlayerId.filter(currentPlayer.id)) {
      byId.set(challenge.id, challenge);
    }
    return [...byId.values()]
      .filter((challenge): challenge is NonNullable<typeof challenge> => challenge !== undefined)
      .sort((left, right) => {
        const timeOrder = Number(right.createdAt.toMillis() - left.createdAt.toMillis());
        return timeOrder !== 0 ? timeOrder : right.id.localeCompare(left.id);
      })
      .map((challenge) => {
        const outgoing = challenge.challengerPlayerId.toString() === currentPlayer.id.toString();
        const status = challenge.status;
        return {
          id: challenge.id,
          direction: outgoing ? 'outgoing' : 'incoming',
          challengerUsername: challenge.challengerUsername,
          challengerDisplayName: challenge.challengerDisplayName,
          opponentUsername: challenge.opponentUsername,
          opponentDisplayName: challenge.opponentDisplayName,
          status,
          challengerCombatantCount: challenge.challengerCombatantCount,
          opponentCombatantCount: challenge.opponentCombatantCount,
          battleId: challenge.battleId,
          createdAt: challenge.createdAt,
          expiresAt: challenge.expiresAt,
          respondedAt: challenge.respondedAt,
          canAccept: !outgoing && status === 'offered',
          canDecline: !outgoing && status === 'offered',
          canCancel: outgoing && status === 'offered',
        };
      });
  },
);

export const myRichTechniqueCatalog = spacetimedb.view(
  { name: 'my_rich_technique_catalog', public: true },
  t.array(myRichTechniqueCatalogRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return [];
    const compatible = compatibleRichSharedTechniqueKeys(currentPet.speciesKey);
    const knowledge = new Set(
      Array.from(ctx.db.partnerTechniqueKnowledge.petId.filter(currentPet.id)).map(
        (row) => row.techniqueKey,
      ),
    );
    return pulseglassRichCombatSlice.techniques.map((technique) => {
      const shared = sharedTechnique(technique.key);
      if (!shared) {
        reducerError(
          'combat.v2.catalog_invalid',
          `Rich technique ${technique.key} is missing canonical shared content`,
        );
      }
      const damage = shared.effects.find((effect) => effect.kind === 'deal_damage');
      const barrier = shared.effects.find((effect) => effect.kind === 'add_barrier');
      const statusEffect = shared.effects.find((effect) => effect.kind === 'apply_status');
      const statusDefinition = statusEffect?.statusKey
        ? pulseglassRichCombatSlice.statuses.find(
            (candidate) => candidate.key === statusEffect.statusKey,
          )
        : undefined;
      const contactReaction = statusDefinition?.contactReactions[0];
      const contactReactionStatusEffect = contactReaction?.effects.find(
        (effect) => effect.kind === 'apply_status',
      );
      const contactReactionStatusDefinition =
        contactReactionStatusEffect?.kind === 'apply_status'
          ? pulseglassRichCombatSlice.statuses.find(
              (candidate) => candidate.key === contactReactionStatusEffect.statusKey,
            )
          : undefined;
      return {
        id: `${currentPet.id.toString()}:${technique.key}`,
        petId: currentPet.id,
        techniqueKey: technique.key,
        displayName: shared.displayName,
        summary: shared.summary,
        school: shared.school,
        category: shared.category,
        targetPattern: shared.targetPattern,
        energyCost: shared.energyCost,
        accuracyBasisPoints: shared.accuracyBasisPoints,
        cooldownRounds: shared.cooldownRounds,
        power: damage?.power,
        barrierAmount: barrier?.amount,
        statusKey: statusEffect?.statusKey,
        statusDisplayName: statusDefinition?.displayName,
        statusChanceBasisPoints: statusEffect
          ? 'chanceBasisPoints' in statusEffect
            ? (statusEffect.chanceBasisPoints ?? 10000)
            : 10000
          : undefined,
        contactReactionStatusKey:
          contactReactionStatusEffect?.kind === 'apply_status'
            ? contactReactionStatusEffect.statusKey
            : undefined,
        contactReactionStatusDisplayName: contactReactionStatusDefinition?.displayName,
        contactReactionChanceBasisPoints: contactReaction?.chanceBasisPoints,
        compatible: compatible.has(technique.key),
        known: knowledge.has(technique.key),
      };
    });
  },
);

export const myKnownTechniques = spacetimedb.view(
  { name: 'my_known_techniques', public: true },
  t.array(myKnownTechniqueRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    return Array.from(ctx.db.partnerTechniqueKnowledge.petId.filter(selection.petId))
      .map((entry) => {
        const technique = combatTechnique(entry.techniqueKey);
        if (!technique) return null;
        return {
          id: entry.id,
          petId: entry.petId,
          techniqueKey: entry.techniqueKey,
          displayName: technique.displayName,
          summary: technique.summary,
          category: technique.category,
          source: entry.source,
          sourceRef: entry.sourceRef,
          unlockLevel: entry.unlockLevel,
          learnedAt: entry.learnedAt,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
      .sort((left, right) => left.techniqueKey.localeCompare(right.techniqueKey));
  },
);

export const myTechniqueLibrary = spacetimedb.view(
  { name: 'my_technique_library', public: true },
  t.array(myTechniqueLibraryRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.playerTechniqueUnlock.playerId.filter(currentPlayer.id))
      .map((unlock) => {
        const technique = sharedTechnique(unlock.techniqueKey);
        if (!technique) return null;
        const compatibleSpeciesCount = pulseglassSharedTechniqueCompatibility.filter((entry) =>
          (entry.techniqueKeys as readonly string[]).includes(technique.key),
        ).length;
        return {
          id: unlock.id,
          techniqueKey: unlock.techniqueKey,
          displayName: technique.displayName,
          summary: technique.summary,
          school: technique.school,
          category: technique.category,
          targetPattern: technique.targetPattern,
          minimumStage: technique.minimumStage,
          accuracyBasisPoints: technique.accuracyBasisPoints,
          energyCost: technique.energyCost,
          cooldownRounds: technique.cooldownRounds,
          priority: technique.priority,
          source: unlock.source,
          sourceRef: unlock.sourceRef,
          unlockedAt: unlock.unlockedAt,
          compatibleSpeciesCount,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
      .sort((left, right) => left.techniqueKey.localeCompare(right.techniqueKey));
  },
);

export const myPartnerTechniqueAvailability = spacetimedb.view(
  { name: 'my_partner_technique_availability', public: true },
  t.array(myPartnerTechniqueAvailabilityRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return [];
    const loadout = ctx.db.partnerCombatLoadout.petId.find(currentPet.id);
    const equipped = new Set(loadout ? combatLoadoutSlots(loadout) : []);
    const knowledge = new Map(
      Array.from(ctx.db.partnerTechniqueKnowledge.petId.filter(currentPet.id)).map((entry) => [
        entry.techniqueKey,
        entry,
      ]),
    );
    const unlocks = new Map(
      Array.from(ctx.db.playerTechniqueUnlock.playerId.filter(currentPlayer.id)).map((entry) => [
        entry.techniqueKey,
        entry,
      ]),
    );
    const techniqueKeys = new Set([...knowledge.keys(), ...unlocks.keys()]);
    const compatibleShared = compatibleReleasedSharedTechniqueKeys(currentPet.speciesKey);
    const compatibleRichShared = compatibleRichSharedTechniqueKeys(currentPet.speciesKey);
    const compatibleTeamShared = compatibleTeamSharedTechniqueKeys(currentPet.speciesKey);
    const releasedShared = releasedSharedTechniqueKeys();
    const releasedRichShared = richReleasedSharedTechniqueKeys();
    const releasedTeamShared = teamReleasedSharedTechniqueKeys();
    const combatProfile = pulseglassCombatRuleset.combatantProfiles.find(
      (candidate) => candidate.speciesKey === currentPet.speciesKey,
    );
    const eligibleTechniques = new Set([
      ...(combatProfile?.techniqueKeys ?? []),
      ...compatibleShared,
    ]);

    return [...techniqueKeys]
      .map((techniqueKey) => {
        const known = knowledge.get(techniqueKey);
        const unlock = unlocks.get(techniqueKey);
        const shared = sharedTechnique(techniqueKey);
        const runtime = combatTechnique(techniqueKey);
        if (shared) {
          const richReleased =
            releasedRichShared.has(techniqueKey) && richCombatTechnique(techniqueKey) !== null;
          const teamReleased =
            releasedTeamShared.has(techniqueKey) &&
            pulseglassTeamCombatSlice.techniques.some(
              (candidate) => candidate.key === techniqueKey,
            );
          const compatible =
            compatibleShared.has(techniqueKey) ||
            compatibleRichShared.has(techniqueKey) ||
            compatibleTeamShared.has(techniqueKey);
          const decision = resolveSharedTechniqueAvailability({
            definitionReleased:
              (releasedShared.has(techniqueKey) && runtime !== null) ||
              richReleased ||
              teamReleased,
            accountUnlocked: unlock !== undefined,
            partnerKnows: known !== undefined,
            compatible,
            equipped: equipped.has(techniqueKey),
            formatAllowed:
              !richReleased &&
              !teamReleased &&
              (shared.targetPattern === 'self' || shared.targetPattern === 'single_enemy'),
          });
          return {
            id: `${currentPet.id.toString()}:${techniqueKey}`,
            petId: currentPet.id,
            techniqueKey,
            displayName: shared.displayName,
            summary: shared.summary,
            techniqueKind: 'shared',
            school: shared.school,
            category: shared.category,
            targetPattern: shared.targetPattern,
            minimumStage: shared.minimumStage,
            accuracyBasisPoints: shared.accuracyBasisPoints,
            energyCost: shared.energyCost,
            cooldownRounds: shared.cooldownRounds,
            availabilityState: decision.state,
            compatible,
            known: known !== undefined,
            equipped: equipped.has(techniqueKey),
            source: known?.source ?? unlock?.source,
            sourceRef: known?.sourceRef ?? unlock?.sourceRef,
          };
        }
        if (!runtime || !known) return null;
        const compatible = eligibleTechniques.has(techniqueKey);
        const targetPattern = runtime.effects.every((effect) => effect.target === 'self')
          ? 'self'
          : 'single_enemy';
        return {
          id: known.id,
          petId: currentPet.id,
          techniqueKey,
          displayName: runtime.displayName,
          summary: runtime.summary,
          techniqueKind: 'signature',
          school: undefined,
          category: runtime.category,
          targetPattern,
          minimumStage: currentPet.stage,
          accuracyBasisPoints: runtime.accuracyBasisPoints,
          energyCost: runtime.energyCost,
          cooldownRounds: runtime.cooldownRounds,
          availabilityState: !compatible
            ? 'dormant'
            : equipped.has(techniqueKey)
              ? 'equipped'
              : 'known',
          compatible,
          known: true,
          equipped: equipped.has(techniqueKey),
          source: known.source,
          sourceRef: known.sourceRef,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
      .sort((left, right) => left.techniqueKey.localeCompare(right.techniqueKey));
  },
);

export const myCombatLoadout = spacetimedb.view(
  { name: 'my_combat_loadout', public: true },
  t.array(myCombatLoadoutRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    const loadout = ctx.db.partnerCombatLoadout.petId.find(selection.petId);
    if (!loadout) return [];
    return [
      {
        petId: loadout.petId,
        revision: loadout.revision,
        slotOne: loadout.slotOne,
        slotTwo: loadout.slotTwo,
        slotThree: loadout.slotThree,
        slotFour: loadout.slotFour,
        strategyOne: loadout.strategyOne,
        strategyTwo: loadout.strategyTwo,
        strategyThree: loadout.strategyThree,
        strategyFour: loadout.strategyFour,
        updatedAt: loadout.updatedAt,
      },
    ];
  },
);

export const myCombatLoadoutStatus = spacetimedb.view(
  { name: 'my_combat_loadout_status', public: true },
  t.array(myCombatLoadoutStatusRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    const currentPet = ctx.db.pet.id.find(selection.petId);
    if (!currentPet) return [];
    const loadout = ctx.db.partnerCombatLoadout.petId.find(currentPet.id);
    if (!loadout) return [];
    const incompatibleTechniqueKeys = incompatibleCombatLoadoutTechniqueKeys(
      currentPet,
      loadout,
      new Set(
        Array.from(ctx.db.partnerTechniqueKnowledge.petId.filter(currentPet.id)).map(
          (entry) => entry.techniqueKey,
        ),
      ),
    );
    return [
      {
        petId: currentPet.id,
        state: incompatibleTechniqueKeys.length === 0 ? 'valid' : 'repair_required',
        incompatibleTechniqueKeysJson: JSON.stringify(incompatibleTechniqueKeys),
      },
    ];
  },
);

export const myPartnerHealth = spacetimedb.view(
  { name: 'my_partner_health', public: true },
  t.array(myPartnerHealthRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    const state = ctx.db.partnerHealthState.petId.find(selection.petId);
    if (!state) return [];
    const condition = healthCondition(state.conditionKey ?? null);
    const recommendedTreatmentKey = state.treatmentKey ?? condition?.treatmentKeys[0];
    const treatment = recommendedTreatmentKey ? healthTreatment(recommendedTreatmentKey) : null;
    return [
      {
        petId: state.petId,
        revision: state.revision,
        status: state.status,
        conditionKey: state.conditionKey,
        conditionDisplayName: condition?.displayName,
        conditionSummary: condition?.summary,
        symptomSummary: condition?.symptomSummary,
        severity: state.severity,
        severityKey: condition?.severity,
        treatmentKey: recommendedTreatmentKey,
        treatmentDisplayName: treatment?.displayName,
        treatmentSummary: treatment?.summary,
        recoveryReadyAt: state.recoveryReadyAt,
        updatedAt: state.updatedAt,
      },
    ];
  },
);

export const myHealthEvents = spacetimedb.view(
  { name: 'my_health_events', public: true },
  t.array(myHealthEventRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    return Array.from(ctx.db.partnerHealthEvent.petId.filter(selection.petId))
      .sort((left, right) => Number(left.occurredAt.toMillis() - right.occurredAt.toMillis()))
      .map((event) => ({
        id: event.id,
        petId: event.petId,
        eventType: event.eventType,
        conditionKey: event.conditionKey,
        conditionDisplayName: healthCondition(event.conditionKey ?? null)?.displayName,
        treatmentKey: event.treatmentKey,
        treatmentDisplayName: event.treatmentKey
          ? healthTreatment(event.treatmentKey)?.displayName
          : undefined,
        statusBefore: event.statusBefore,
        statusAfter: event.statusAfter,
        revisionBefore: event.revisionBefore,
        revisionAfter: event.revisionAfter,
        occurredAt: event.occurredAt,
      }));
  },
);

export const myHealthCalls = spacetimedb.view(
  { name: 'my_health_calls', public: true },
  t.array(myHealthCallRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    return Array.from(ctx.db.partnerHealthCall.petId.filter(selection.petId))
      .sort((left, right) => Number(left.createdAt.toMillis() - right.createdAt.toMillis()))
      .map((call) => ({
        id: call.id,
        petId: call.petId,
        conditionKey: call.conditionKey,
        status: call.status,
        displayName: call.displayName,
        summary: call.summary,
        createdAt: call.createdAt,
        graceDeadline: call.graceDeadline,
        canGenerateCareMistake: call.canGenerateCareMistake,
        resolvedAt: call.resolvedAt,
        treatmentKey: call.treatmentKey,
      }));
  },
);

export const myPartnerInjuries = spacetimedb.view(
  { name: 'my_partner_injuries', public: true },
  t.array(myPartnerInjuryRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.partnerInjuryState.playerId.filter(currentPlayer.id))
      .sort((left, right) => left.petId.toString().localeCompare(right.petId.toString()))
      .map((state) => {
        const definition = injuryDefinition(state.injuryKey ?? null);
        const recommendedTreatmentKey = state.treatmentKey ?? definition?.treatmentKeys[0];
        const treatment = recommendedTreatmentKey ? injuryTreatment(recommendedTreatmentKey) : null;
        return {
          petId: state.petId,
          revision: state.revision,
          status: state.status,
          injuryKey: state.injuryKey,
          injuryDisplayName: definition?.displayName,
          injurySummary: definition?.summary,
          symptomSummary: definition?.symptomSummary,
          severity: state.severity,
          bodyRegion: state.bodyRegion,
          sourceKind: state.sourceKind,
          sourceRef: state.sourceRef,
          treatmentKey: recommendedTreatmentKey,
          treatmentDisplayName: treatment?.displayName,
          treatmentSummary: treatment?.summary,
          recoveryReadyAt: state.recoveryReadyAt,
          permanentCandidate: state.permanentCandidate,
          canStartTreatment: state.status === 'untreated' && treatment !== null,
          updatedAt: state.updatedAt,
        };
      });
  },
);

export const myInjuryEvents = spacetimedb.view(
  { name: 'my_injury_events', public: true },
  t.array(myInjuryEventRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.partnerInjuryEvent.playerId.filter(currentPlayer.id))
      .sort((left, right) => Number(left.occurredAt.toMillis() - right.occurredAt.toMillis()))
      .map((event) => ({
        id: event.id,
        petId: event.petId,
        eventType: event.eventType,
        injuryKey: event.injuryKey,
        injuryDisplayName: injuryDefinition(event.injuryKey ?? null)?.displayName,
        treatmentKey: event.treatmentKey,
        treatmentDisplayName: event.treatmentKey
          ? injuryTreatment(event.treatmentKey)?.displayName
          : undefined,
        permanentWoundKey: event.permanentWoundKey,
        permanentWoundDisplayName: permanentWoundDefinition(event.permanentWoundKey ?? null)
          ?.displayName,
        bodyRegion: event.bodyRegion,
        statusBefore: event.statusBefore,
        statusAfter: event.statusAfter,
        revisionBefore: event.revisionBefore,
        revisionAfter: event.revisionAfter,
        sourceKind: event.sourceKind,
        sourceRef: event.sourceRef,
        occurredAt: event.occurredAt,
      }));
  },
);

export const myInjuryCalls = spacetimedb.view(
  { name: 'my_injury_calls', public: true },
  t.array(myInjuryCallRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.partnerInjuryCall.playerId.filter(currentPlayer.id))
      .sort((left, right) => Number(left.createdAt.toMillis() - right.createdAt.toMillis()))
      .map((call) => ({
        id: call.id,
        petId: call.petId,
        injuryKey: call.injuryKey,
        status: call.status,
        displayName: call.displayName,
        summary: call.summary,
        createdAt: call.createdAt,
        graceDeadline: call.graceDeadline,
        canGenerateCareMistake: call.canGenerateCareMistake,
        resolvedAt: call.resolvedAt,
        treatmentKey: call.treatmentKey,
      }));
  },
);

export const myPermanentWounds = spacetimedb.view(
  { name: 'my_permanent_wounds', public: true },
  t.array(myPermanentWoundRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.partnerPermanentWound.playerId.filter(currentPlayer.id))
      .sort((left, right) => Number(left.recordedAt.toMillis() - right.recordedAt.toMillis()))
      .flatMap((row) => {
        const wound = permanentWoundDefinition(row.woundKey);
        const source = injuryDefinition(row.sourceInjuryKey);
        if (!wound || !source) return [];
        return [
          {
            petId: row.petId,
            woundKey: row.woundKey,
            displayName: wound.displayName,
            summary: wound.summary,
            sourceInjuryKey: row.sourceInjuryKey,
            sourceInjuryDisplayName: source.displayName,
            bodyRegion: row.bodyRegion,
            sourceBattleId: row.sourceBattleId,
            stat: row.stat,
            multiplierMilli: row.multiplierMilli,
            recordedAt: row.recordedAt,
          },
        ];
      });
  },
);

export const myPvpInjuryRolls = spacetimedb.view(
  { name: 'my_pvp_injury_rolls', public: true },
  t.array(myPvpInjuryRollRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.partnerPvpInjuryRoll.playerId.filter(currentPlayer.id))
      .sort((left, right) => Number(left.occurredAt.toMillis() - right.occurredAt.toMillis()))
      .map((row) => ({
        id: row.id,
        battleId: row.battleId,
        petId: row.petId,
        opponentPlayerId: row.opponentPlayerId,
        eligibilityReason: row.eligibilityReason,
        eligible: row.eligible,
        injuryChancePermille: row.injuryChancePermille,
        injuryRollPermille: row.injuryRollPermille,
        permanentChancePermille: row.permanentChancePermille,
        permanentRollPermille: row.permanentRollPermille,
        injuryApplied: row.injuryApplied,
        permanentApplied: row.permanentApplied,
        injuryKey: row.injuryKey,
        injuryDisplayName: injuryDefinition(row.injuryKey ?? null)?.displayName,
        bodyRegion: row.bodyRegion,
        occurredAt: row.occurredAt,
      }));
  },
);

export const myPartnerProgression = spacetimedb.view(
  { name: 'my_partner_progression', public: true },
  t.array(myPartnerProgressionRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    const state = ctx.db.partnerProgressionState.petId.find(selection.petId);
    if (!state) return [];
    const progress = resolvePartnerProgression(
      state.experience,
      pulseglassProgressionRuleset.levels,
    );
    const currentPet = ctx.db.pet.id.find(selection.petId);
    const nextUnlock = currentPet
      ? [...pulseglassProgressionRuleset.techniqueUnlocks]
          .filter(
            (unlock) =>
              unlock.speciesKey === currentPet.speciesKey && unlock.requiredLevel > progress.level,
          )
          .sort(
            (left, right) =>
              left.requiredLevel - right.requiredLevel || left.key.localeCompare(right.key),
          )[0]
      : undefined;
    return [
      {
        petId: state.petId,
        revision: state.revision,
        experience: state.experience,
        level: progress.level,
        levelDisplayName: progress.levelDisplayName,
        currentLevelMinimumExperience: progress.currentLevelMinimumExperience,
        nextLevel: progress.nextLevel ?? undefined,
        nextLevelDisplayName: progress.nextLevelDisplayName ?? undefined,
        nextLevelMinimumExperience: progress.nextLevelMinimumExperience ?? undefined,
        experienceIntoLevel: progress.experienceIntoLevel,
        experienceForNextLevel: progress.experienceForNextLevel ?? undefined,
        nextTechniqueUnlockLevel: nextUnlock?.requiredLevel,
        nextTechniqueUnlockDisplayName: nextUnlock?.displayName,
        updatedAt: state.updatedAt,
      },
    ];
  },
);

export const myProgressionEvents = spacetimedb.view(
  { name: 'my_progression_events', public: true },
  t.array(myProgressionEventRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (!selection) return [];
    return Array.from(ctx.db.partnerProgressionEvent.petId.filter(selection.petId))
      .sort((left, right) => Number(left.occurredAt.toMillis() - right.occurredAt.toMillis()))
      .map((event) => ({
        id: event.id,
        petId: event.petId,
        sourceKind: event.sourceKind,
        sourceRef: event.sourceRef,
        rewardKey: event.rewardKey,
        rewardDisplayName: event.rewardDisplayName,
        experienceDelta: event.experienceDelta,
        experienceBefore: event.experienceBefore,
        experienceAfter: event.experienceAfter,
        levelBefore: event.levelBefore,
        levelAfter: event.levelAfter,
        revisionBefore: event.revisionBefore,
        revisionAfter: event.revisionAfter,
        occurredAt: event.occurredAt,
      }));
  },
);

export const myAccountProgression = spacetimedb.view(
  { name: 'my_account_progression', public: true },
  t.array(myAccountProgressionRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const state = ctx.db.playerAccountProgression.playerId.find(currentPlayer.id);
    if (!state) return [];
    const progress = resolveAccountProgression(state.experience);
    return [
      {
        playerId: currentPlayer.id,
        revision: state.revision,
        experience: progress.experience,
        level: progress.level,
        title: progress.title,
        currentLevelMinimumExperience: progress.currentLevelMinimumExperience,
        nextLevel: progress.nextLevel ?? undefined,
        nextLevelMinimumExperience: progress.nextLevelMinimumExperience ?? undefined,
        experienceIntoLevel: progress.experienceIntoLevel,
        experienceForNextLevel: progress.experienceForNextLevel ?? undefined,
        updatedAt: state.updatedAt,
      },
    ];
  },
);

export const myAccountProgressionEvents = spacetimedb.view(
  { name: 'my_account_progression_events', public: true },
  t.array(myAccountProgressionEventRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.playerAccountProgressionEvent.playerId.filter(currentPlayer.id))
      .sort(
        (left, right) =>
          Number(left.occurredAt.toMillis() - right.occurredAt.toMillis()) ||
          left.id.localeCompare(right.id),
      )
      .map((event) => ({
        id: event.id,
        sourceKind: event.sourceKind,
        sourceRef: event.sourceRef,
        experienceDelta: event.experienceDelta,
        experienceBefore: event.experienceBefore,
        experienceAfter: event.experienceAfter,
        levelBefore: event.levelBefore,
        levelAfter: event.levelAfter,
        occurredAt: event.occurredAt,
      }));
  },
);

export const mySpeciesResearch = spacetimedb.view(
  { name: 'my_species_research', public: true },
  t.array(mySpeciesResearchRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.playerSpeciesResearch.playerId.filter(currentPlayer.id))
      .sort(
        (left, right) =>
          Number(left.firstRecognizedAt.toMillis() - right.firstRecognizedAt.toMillis()) ||
          left.speciesKey.localeCompare(right.speciesKey),
      )
      .map((entry) => {
        const next = nextResearchProgress(entry.points);
        return {
          speciesKey: entry.speciesKey,
          displayName: speciesPublicDisplayName(entry.speciesKey),
          state: entry.state,
          points: entry.points,
          nextState: next.nextState ?? undefined,
          nextStateThreshold: next.threshold ?? undefined,
          pointsToNextState: next.pointsToNext ?? undefined,
          formCount: entry.formCount,
          observationCount: entry.observationCount,
          clueCount: entry.clueCount,
          battleCount: entry.battleCount,
          missionCount: entry.missionCount,
          firstRecognizedAt: entry.firstRecognizedAt,
          lastAdvancedAt: entry.lastAdvancedAt,
          updatedAt: entry.updatedAt,
        };
      });
  },
);

export const myResearchClues = spacetimedb.view(
  { name: 'my_research_clues', public: true },
  t.array(myResearchClueRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.partnerResearchClue.playerId.filter(currentPlayer.id))
      .sort(
        (left, right) =>
          Number(left.occurredAt.toMillis() - right.occurredAt.toMillis()) ||
          left.id.localeCompare(right.id),
      )
      .flatMap((clue) => {
        const speciesKey = speciesKeyForPetFormSequence(
          ctx.db.petFormHistory.petId.filter(clue.petId),
          clue.formSequence,
        );
        if (!speciesKey) return [];
        return [
          {
            id: clue.id,
            petId: clue.petId,
            speciesKey,
            speciesDisplayName: speciesPublicDisplayName(speciesKey),
            clueKey: clue.clueKey,
            text: clue.text,
            formSequence: clue.formSequence,
            occurredAt: clue.occurredAt,
          },
        ];
      });
  },
);

export const myMissionUnlocks = spacetimedb.view(
  { name: 'my_mission_unlocks', public: true },
  t.array(myMissionUnlockRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.playerMissionUnlock.playerId.filter(currentPlayer.id))
      .sort(
        (left, right) =>
          Number(left.unlockedAt.toMillis() - right.unlockedAt.toMillis()) ||
          left.unlockKey.localeCompare(right.unlockKey),
      )
      .map((unlock) => ({
        unlockKey: unlock.unlockKey,
        missionKey: unlock.missionKey,
        unlockType: unlock.unlockType,
        displayName: unlock.displayName,
        summary: unlock.summary,
        sourceRef: unlock.sourceRef,
        unlockedAt: unlock.unlockedAt,
      }));
  },
);

export const myAchievements = spacetimedb.view(
  { name: 'my_achievements', public: true },
  t.array(myAchievementRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.playerAchievement.playerId.filter(currentPlayer.id))
      .sort((left, right) => left.achievementKey.localeCompare(right.achievementKey))
      .map((achievement) => ({
        achievementKey: achievement.achievementKey,
        displayName: achievement.displayName,
        summary: achievement.summary,
        category: achievement.category,
        progress: achievement.progress,
        target: achievement.target,
        unlocked: achievement.unlockedAt !== undefined,
        unlockedAt: achievement.unlockedAt,
        updatedAt: achievement.updatedAt,
      }));
  },
);

export const myExpeditionRegionOptions = spacetimedb.view(
  { name: 'my_expedition_region_options', public: true },
  t.array(myExpeditionRegionOptionRow),
  (ctx) => {
    if (!ctx.db.player.identity.find(ctx.sender)) return [];
    return EXPEDITION_REGIONS.flatMap((region) =>
      EXPEDITION_DURATION_PROFILES.map((duration) => ({
        optionId: `${region.key}:${duration.durationMinutes}`,
        regionKey: region.key,
        displayName: region.displayName,
        summary: region.summary,
        difficulty: region.difficulty,
        durationMinutes: duration.durationMinutes,
        durationDisplayName: duration.displayName,
        eventCount: duration.eventCount,
        baseCurrencyReward: duration.baseCurrencyReward,
        basePartnerExperienceReward: duration.basePartnerExperienceReward,
      })),
    );
  },
);

export const myExpeditionPreparationOptions = spacetimedb.view(
  { name: 'my_expedition_preparation_options', public: true },
  t.array(myExpeditionPreparationOptionRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const supply = ctx.db.playerExpeditionSupply.playerId.find(currentPlayer.id);
    const provisionRows = EXPEDITION_PROVISIONS.map((provision) => ({
      itemKey: provision.key,
      itemKind: 'provision',
      displayName: provision.displayName,
      summary: provision.summary,
      quantity:
        provision.key === 'provision.field_rations'
          ? (supply?.fieldRations ?? 0)
          : (supply?.medicalKits ?? 0),
      durability: undefined,
      maxDurability: undefined,
      organicMatterCost: materialCostForView(provision.costs, 'organic_matter'),
      mineralFragmentsCost: materialCostForView(provision.costs, 'mineral_fragments'),
      salvagedComponentsCost: materialCostForView(provision.costs, 'salvaged_components'),
      medicinalSamplesCost: materialCostForView(provision.costs, 'medicinal_samples'),
      livingCulturesCost: materialCostForView(provision.costs, 'living_cultures'),
      anomalousResidueCost: materialCostForView(provision.costs, 'anomalous_residue'),
      effectSummary: expeditionPreparationEffectSummary(provision.key),
    }));
    const equipmentRows = EXPEDITION_EQUIPMENT.map((equipment) => {
      const owned = ctx.db.playerExpeditionEquipment.id.find(
        expeditionEquipmentId(currentPlayer, equipment.key),
      );
      const activeCosts = owned ? equipment.repairCosts : equipment.costs;
      return {
        itemKey: equipment.key,
        itemKind: 'equipment',
        displayName: equipment.displayName,
        summary: equipment.summary,
        quantity: owned ? 1 : 0,
        durability: owned?.durability,
        maxDurability: equipment.maxDurability,
        organicMatterCost: materialCostForView(activeCosts, 'organic_matter'),
        mineralFragmentsCost: materialCostForView(activeCosts, 'mineral_fragments'),
        salvagedComponentsCost: materialCostForView(activeCosts, 'salvaged_components'),
        medicinalSamplesCost: materialCostForView(activeCosts, 'medicinal_samples'),
        livingCulturesCost: materialCostForView(activeCosts, 'living_cultures'),
        anomalousResidueCost: materialCostForView(activeCosts, 'anomalous_residue'),
        effectSummary: expeditionPreparationEffectSummary(equipment.key),
      };
    });
    return [...provisionRows, ...equipmentRows];
  },
);

export const worldCalendar = spacetimedb.view(
  { name: 'world_calendar', public: true },
  t.array(worldCalendarViewRow),
  (ctx) => {
    const state = ctx.db.worldCalendarState.id.find(1);
    if (!state) return [];
    return [
      {
        id: state.id,
        dateKey: state.dateKey,
        displayName: state.displayName,
        year: state.year,
        gregorianDate: state.gregorianDate,
        dayOfYear: state.dayOfYear,
        leapYear: state.leapYear,
        monthKey: state.monthKey,
        monthDisplayName: state.monthDisplayName,
        monthOrdinal: state.monthOrdinal,
        dayOfMonth: state.dayOfMonth,
        weekOfMonth: state.weekOfMonth,
        weekdayKey: state.weekdayKey,
        weekdayDisplayName: state.weekdayDisplayName,
        phaseKey: state.phaseKey,
        phaseDisplayName: state.phaseDisplayName,
        seasonKey: state.seasonKey,
        seasonDisplayName: state.seasonDisplayName,
        seasonSummary: state.seasonSummary,
        specialDayKey: state.specialDayKey,
        specialDayDisplayName: state.specialDayDisplayName,
        dayStartedAt: state.dayStartedAt,
        dayEndsAt: state.dayEndsAt,
      },
    ];
  },
);

export const worldRegionSeasons = spacetimedb.view(
  { name: 'world_region_seasons', public: true },
  t.array(worldRegionSeasonRow),
  (ctx) => {
    const state = ctx.db.worldCalendarState.id.find(1);
    if (!state) return [];
    return FIRST_REACH_LOCATIONS.map((location) => {
      const expression = regionalSeasonExpression(location.key, state.seasonKey as WorldSeasonKey);
      return {
        expressionKey: expression.expressionKey,
        locationKey: expression.locationKey,
        locationKind: location.kind,
        locationDisplayName: expression.locationDisplayName,
        seasonKey: expression.seasonKey,
        seasonDisplayName: expression.seasonDisplayName,
        displayName: expression.displayName,
        summary: expression.summary,
        positionXMilli: location.positionXMilli,
        positionYMilli: location.positionYMilli,
        elevationMilli: location.elevationMilli,
        lockedContinuation: location.lockedContinuation,
        temperatureModifierMilli: expression.temperatureModifierMilli,
        moistureModifierMilli: expression.moistureModifierMilli,
        windModifierMilli: expression.windModifierMilli,
        instabilityModifierMilli: expression.instabilityModifierMilli,
        biologicalActivityModifierMilli: expression.biologicalActivityModifierMilli,
      };
    });
  },
);

export const myExpeditionWeatherForecast = spacetimedb.view(
  { name: 'my_expedition_weather_forecast', public: true },
  t.array(myExpeditionWeatherForecastRow),
  (ctx) => {
    if (!ctx.db.player.identity.find(ctx.sender)) return [];
    return EXPEDITION_REGIONS.flatMap((region) => {
      const state = ctx.db.expeditionRegionWeatherState.regionKey.find(region.key);
      const atMilliseconds = state ? Number(state.windowStartedAt.toMillis()) : 0;
      return expeditionWeatherForecast({
        regionKey: region.key,
        atMilliseconds,
        periods: EXPEDITION_WEATHER_FORECAST_PERIODS,
      }).map((window, periodIndex) => ({
        forecastId: `${region.key}:${window.sequence}`,
        regionKey: region.key,
        regionDisplayName: region.displayName,
        periodIndex,
        current: periodIndex === 0,
        weatherKey: window.weather.key,
        weatherDisplayName: window.weather.displayName,
        weatherSummary: window.weather.summary,
        severity: window.weather.severity,
        riskSummary: expeditionWeatherRiskSummary(window.weather),
        resourceSummary: expeditionWeatherResourceSummary(window.weather),
        startsAt: Timestamp.fromDate(new Date(window.startsAtMilliseconds)),
        endsAt: Timestamp.fromDate(new Date(window.endsAtMilliseconds)),
      }));
    });
  },
);

export const myExpeditionRuns = spacetimedb.view(
  { name: 'my_expedition_runs', public: true },
  t.array(myExpeditionRunRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.expeditionRun.playerId.filter(currentPlayer.id))
      .sort(
        (left, right) =>
          Number(right.startedAt.toMillis() - left.startedAt.toMillis()) ||
          left.id.localeCompare(right.id),
      )
      .map((run) => {
        const completed = run.status === 'completed';
        const weather = ctx.db.expeditionRunWeather.runId.find(run.id);
        const revealedEvents = completed
          ? []
          : Array.from(ctx.db.expeditionTimelineEvent.runId.filter(run.id)).filter(
              (event) => event.revealedAt !== undefined,
            );
        return {
          runId: run.id,
          petId: run.petId,
          petDisplayName: run.petDisplayName,
          speciesKey: run.speciesKey,
          speciesDisplayName: run.speciesDisplayName,
          regionKey: run.regionKey,
          regionDisplayName: run.regionDisplayName,
          durationMinutes: run.durationMinutes,
          status: run.status,
          fieldRationsPacked: run.fieldRationsPacked,
          medicalKitPacked: run.medicalKitPacked,
          equipmentKey: run.equipmentKey,
          departureWeatherKey: weather?.weatherKey,
          departureWeatherDisplayName: weather?.weatherDisplayName,
          departureWeatherSummary: weather?.weatherSummary,
          departureWeatherSeverity: weather?.severity,
          eventCount: run.eventCount,
          revealedEventCount: run.revealedEventCount,
          conditionOutcomeCount: completed
            ? run.conditionOutcomeCount
            : revealedEvents.filter((event) => event.adverseOutcome === 'condition').length,
          injuryOutcomeCount: completed
            ? run.injuryOutcomeCount
            : revealedEvents.filter((event) => event.adverseOutcome === 'injury').length,
          mitigatedRiskCount: completed
            ? run.mitigatedRiskCount
            : revealedEvents.filter((event) => event.mitigationKey !== undefined).length,
          currencyReward: completed ? run.currencyReward : undefined,
          partnerExperienceReward: completed ? run.partnerExperienceReward : undefined,
          organicMatterReward: completed ? run.organicMatterReward : undefined,
          mineralFragmentsReward: completed ? run.mineralFragmentsReward : undefined,
          salvagedComponentsReward: completed ? run.salvagedComponentsReward : undefined,
          medicinalSamplesReward: completed ? run.medicinalSamplesReward : undefined,
          livingCulturesReward: completed ? run.livingCulturesReward : undefined,
          anomalousResidueReward: completed ? run.anomalousResidueReward : undefined,
          startedAt: run.startedAt,
          endsAt: run.endsAt,
          completedAt: run.completedAt,
          rewardsAwardedAt: run.rewardsAwardedAt,
        };
      });
  },
);

export const myExpeditionTimelineEvents = spacetimedb.view(
  { name: 'my_expedition_timeline_events', public: true },
  t.array(myExpeditionTimelineEventRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.expeditionTimelineEvent.playerId.filter(currentPlayer.id))
      .sort((left, right) => left.runId.localeCompare(right.runId) || left.ordinal - right.ordinal)
      .map((event) => {
        const revealed = event.revealedAt !== undefined;
        const weather = ctx.db.expeditionEventWeather.eventId.find(event.id);
        return {
          eventId: event.id,
          runId: event.runId,
          ordinal: event.ordinal,
          revealAt: event.revealAt,
          revealed,
          revealedAt: event.revealedAt,
          tone: revealed ? event.tone : 'pending',
          title: revealed ? event.title : 'Unresolved route event',
          summary: revealed
            ? event.summary
            : 'The team has not reached this part of the route yet.',
          currencyReward: revealed ? event.currencyReward : undefined,
          materialKind: revealed ? event.materialKind : undefined,
          materialAmount: revealed ? event.materialAmount : undefined,
          partnerExperienceReward: revealed ? event.partnerExperienceReward : undefined,
          hazardKind: revealed ? event.hazardKind : undefined,
          adverseOutcome: revealed ? event.adverseOutcome : undefined,
          mitigationKey: revealed ? event.mitigationKey : undefined,
          weatherKey: weather?.weatherKey,
          weatherDisplayName: weather?.weatherDisplayName,
          weatherSummary: weather?.weatherSummary,
          weatherSeverity: weather?.severity,
          consequenceKey: revealed ? event.consequenceKey : undefined,
          consequenceDisplayName: revealed ? event.consequenceDisplayName : undefined,
          consequenceSummary: revealed ? event.consequenceSummary : undefined,
        };
      });
  },
);

export const myExpeditionWallet = spacetimedb.view(
  { name: 'my_expedition_wallet', public: true },
  t.array(myExpeditionWalletRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const wallet = ctx.db.playerExpeditionWallet.playerId.find(currentPlayer.id);
    return [
      {
        playerId: currentPlayer.id,
        revision: wallet?.revision ?? 0,
        currency: wallet?.currency ?? 0,
        organicMatter: wallet?.organicMatter ?? 0,
        mineralFragments: wallet?.mineralFragments ?? 0,
        salvagedComponents: wallet?.salvagedComponents ?? 0,
        medicinalSamples: wallet?.medicinalSamples ?? 0,
        livingCultures: wallet?.livingCultures ?? 0,
        anomalousResidue: wallet?.anomalousResidue ?? 0,
        updatedAt: wallet?.updatedAt ?? currentPlayer.createdAt,
      },
    ];
  },
);

export const myEvolutionTreeNodes = spacetimedb.view(
  { name: 'my_evolution_tree_nodes', public: true },
  t.array(myEvolutionTreeNodeRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return safeEvolutionTreesForPlayer({
      forms: Array.from(ctx.db.petFormHistory.playerId.filter(currentPlayer.id)),
      research: Array.from(ctx.db.playerSpeciesResearch.playerId.filter(currentPlayer.id)),
    }).flatMap((line) =>
      line.nodes.map((node) => ({
        lineKey: line.lineKey,
        nodeId: node.nodeId,
        speciesKey: node.speciesKey ?? undefined,
        displayName: node.displayName,
        stage: node.stage,
        visibility: node.visibility,
        researchState: node.researchState ?? undefined,
      })),
    );
  },
);

export const myEvolutionTreeEdges = spacetimedb.view(
  { name: 'my_evolution_tree_edges', public: true },
  t.array(myEvolutionTreeEdgeRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return safeEvolutionTreesForPlayer({
      forms: Array.from(ctx.db.petFormHistory.playerId.filter(currentPlayer.id)),
      research: Array.from(ctx.db.playerSpeciesResearch.playerId.filter(currentPlayer.id)),
    }).flatMap((line) =>
      line.edges.map((edge) => ({
        lineKey: line.lineKey,
        edgeId: edge.edgeId,
        sourceNodeId: edge.sourceNodeId,
        targetNodeId: edge.targetNodeId,
        routeKey: edge.routeKey ?? undefined,
        status: edge.status,
        publicHint: edge.publicHint ?? undefined,
      })),
    );
  },
);

export const mySpeciesJournal = spacetimedb.view(
  { name: 'my_species_journal', public: true },
  t.array(mySpeciesJournalRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const pets = Array.from(ctx.db.pet.playerId.filter(currentPlayer.id));
    const entries = buildSpeciesJournal(
      Array.from(ctx.db.petFormHistory.playerId.filter(currentPlayer.id)).map((form) => ({
        id: form.id,
        petId: form.petId.toString(),
        sequence: form.sequence,
        speciesKey: form.speciesKey,
        stage: form.stage,
        enteredAt: Number(form.enteredAt.toMillis()),
        exitedAt: form.exitedAt ? Number(form.exitedAt.toMillis()) : null,
        enteredViaRouteKey: form.enteredViaRouteKey ?? null,
      })),
      pets.map((currentPet) => ({
        petId: currentPet.id.toString(),
        nickname: currentPet.nickname ?? null,
        speciesKey: currentPet.speciesKey,
        stage: currentPet.stage,
        status: currentPet.status,
        bornAt: Number(currentPet.bornAt.toMillis()),
        active: currentPet.status === 'active',
      })),
    );
    return entries.map((entry) => {
      const research = ctx.db.playerSpeciesResearch.id.find(
        playerSpeciesResearchId(currentPlayer, entry.speciesKey),
      );
      const researchPoints = research?.points ?? SPECIES_RESEARCH_THRESHOLDS.recognized;
      const researchState = research?.state ?? resolveSpeciesResearchState(researchPoints);
      const next = nextResearchProgress(researchPoints);
      return {
        speciesKey: entry.speciesKey,
        displayName: speciesPublicDisplayName(entry.speciesKey),
        stage: entry.stage,
        discoveryState: entry.discoveryState,
        firstDiscoveredAt: Timestamp.fromDate(new Date(entry.firstDiscoveredAt)),
        lastDiscoveredAt: Timestamp.fromDate(new Date(entry.lastDiscoveredAt)),
        formVisitCount: entry.formVisitCount,
        raisedPartnerCount: entry.raisedPartnerCount,
        currentPartnerCount: entry.currentPartnerCount,
        discoveredRouteCount: entry.discoveredRouteKeys.length,
        latestRouteKey: entry.discoveredRouteKeys.at(-1),
        researchState,
        researchPoints,
        nextResearchState: next.nextState ?? undefined,
        pointsToNextResearchState: next.pointsToNext ?? undefined,
      };
    });
  },
);

export const myTechniqueJournal = spacetimedb.view(
  { name: 'my_technique_journal', public: true },
  t.array(myTechniqueJournalRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    const activePetId = selection?.petId.toString() ?? null;
    const loadout = selection ? ctx.db.partnerCombatLoadout.petId.find(selection.petId) : undefined;
    const equipped = new Set(loadout ? combatLoadoutSlots(loadout) : []);
    return buildTechniqueJournal(
      Array.from(ctx.db.partnerTechniqueKnowledge.playerId.filter(currentPlayer.id)).map(
        (entry) => ({
          id: entry.id,
          petId: entry.petId.toString(),
          techniqueKey: entry.techniqueKey,
          source: entry.source as 'evolution' | 'level_unlock' | 'migration_backfill',
          unlockLevel: entry.unlockLevel ?? null,
          learnedAt: Number(entry.learnedAt.toMillis()),
        }),
      ),
      activePetId,
    ).flatMap((entry) => {
      const technique = combatTechnique(entry.techniqueKey);
      if (!technique) return [];
      return [
        {
          techniqueKey: entry.techniqueKey,
          displayName: technique.displayName,
          summary: technique.summary,
          category: technique.category,
          firstLearnedAt: Timestamp.fromDate(new Date(entry.firstLearnedAt)),
          lastLearnedAt: Timestamp.fromDate(new Date(entry.lastLearnedAt)),
          knownPartnerCount: entry.knownPartnerCount,
          activePartnerKnows: entry.activePartnerKnows,
          currentlyEquipped: entry.activePartnerKnows && equipped.has(entry.techniqueKey),
          learnedViaEvolution: entry.learnedViaEvolution,
          learnedViaLevel: entry.learnedViaLevel,
          learnedViaBackfill: entry.learnedViaBackfill,
          earliestUnlockLevel: entry.earliestUnlockLevel ?? undefined,
        },
      ];
    });
  },
);

export const myPartnerArchive = spacetimedb.view(
  { name: 'my_partner_archive', public: true },
  t.array(myPartnerArchiveRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    const pets = Array.from(ctx.db.pet.playerId.filter(currentPlayer.id));
    const petIds = new Map(pets.map((currentPet) => [currentPet.id.toString(), currentPet.id]));
    return buildPartnerArchive({
      pets: pets.map((currentPet) => ({
        petId: currentPet.id.toString(),
        nickname: currentPet.nickname ?? null,
        speciesKey: currentPet.speciesKey,
        stage: currentPet.stage,
        status: currentPet.status,
        bornAt: Number(currentPet.bornAt.toMillis()),
        active: selection?.petId.toString() === currentPet.id.toString(),
      })),
      forms: Array.from(ctx.db.petFormHistory.playerId.filter(currentPlayer.id)).map((form) => ({
        id: form.id,
        petId: form.petId.toString(),
        sequence: form.sequence,
        speciesKey: form.speciesKey,
        stage: form.stage,
        enteredAt: Number(form.enteredAt.toMillis()),
        exitedAt: form.exitedAt ? Number(form.exitedAt.toMillis()) : null,
        enteredViaRouteKey: form.enteredViaRouteKey ?? null,
      })),
      techniques: Array.from(
        ctx.db.partnerTechniqueKnowledge.playerId.filter(currentPlayer.id),
      ).map((entry) => ({
        id: entry.id,
        petId: entry.petId.toString(),
        techniqueKey: entry.techniqueKey,
        source: entry.source as 'evolution' | 'level_unlock' | 'migration_backfill',
        unlockLevel: entry.unlockLevel ?? null,
        learnedAt: Number(entry.learnedAt.toMillis()),
      })),
      progression: Array.from(ctx.db.partnerProgressionState.playerId.filter(currentPlayer.id)).map(
        (entry) => ({
          petId: entry.petId.toString(),
          experience: entry.experience,
          level: entry.level,
        }),
      ),
      battles: Array.from(ctx.db.practiceBattle.playerId.filter(currentPlayer.id)).map(
        (battle) => ({
          id: battle.id,
          petId: battle.petId.toString(),
        }),
      ),
    }).flatMap((entry) => {
      const petId = petIds.get(entry.petId);
      if (!petId) return [];
      return [
        {
          petId,
          nickname: entry.nickname ?? undefined,
          speciesKey: entry.speciesKey,
          displayName: speciesPublicDisplayName(entry.speciesKey),
          stage: entry.stage,
          status: entry.status,
          bornAt: Timestamp.fromDate(new Date(entry.bornAt)),
          active: entry.active,
          firstFormAt: Timestamp.fromDate(new Date(entry.firstFormAt)),
          lastFormAt: Timestamp.fromDate(new Date(entry.lastFormAt)),
          formCount: entry.formCount,
          discoveredRouteCount: entry.discoveredRouteCount,
          knownTechniqueCount: entry.knownTechniqueCount,
          practiceBattleCount: entry.practiceBattleCount,
          experience: entry.experience,
          level: entry.level,
        },
      ];
    });
  },
);

export const myPartnerLifecycles = spacetimedb.view(
  { name: 'my_partner_lifecycles', public: true },
  t.array(myPartnerLifecycleRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const rules = mortalityRulesForPlayer(currentPlayer);
    return Array.from(ctx.db.partnerLifecycleState.playerId.filter(currentPlayer.id))
      .sort((left, right) => left.petId.toString().localeCompare(right.petId.toString()))
      .map((lifecycle) => ({
        petId: lifecycle.petId,
        biologicalAgeSeconds: Math.min(
          0xffff_ffff,
          Math.floor(Number(lifecycle.biologicalAgeMilliseconds) / 1000),
        ),
        biologicalAgeRateMilli: lifecycle.biologicalAgeRateMilli,
        lifeStage: lifecycle.lifeStage,
        mortalityStatus: lifecycle.mortalityStatus,
        mortalityCause: lifecycle.mortalityCause,
        criticalTriggeredAt: lifecycle.criticalTriggeredAt,
        rescueDeadlineAt: lifecycle.rescueDeadlineAt,
        absoluteDeadlineAt: lifecycle.absoluteDeadlineAt,
        rescuePoints: lifecycle.rescuePoints,
        rescueRequiredPoints: rules.rescueRequiredPoints,
        rescueCount: lifecycle.rescueCount,
        canAcknowledgeNotice: lifecycle.mortalityStatus === 'critical_pending_notice',
        canRescue: lifecycle.mortalityStatus === 'critical',
        updatedAt: lifecycle.updatedAt,
      }));
  },
);

export const myLifecycleEvents = spacetimedb.view(
  { name: 'my_lifecycle_events', public: true },
  t.array(myLifecycleEventRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.partnerLifecycleEvent.playerId.filter(currentPlayer.id))
      .sort(
        (left, right) =>
          Number(right.occurredAt.toMillis() - left.occurredAt.toMillis()) ||
          left.id.localeCompare(right.id),
      )
      .map((event) => ({
        id: event.id,
        petId: event.petId,
        eventType: event.eventType,
        mortalityCause: event.mortalityCause,
        mortalityStatusBefore: event.mortalityStatusBefore,
        mortalityStatusAfter: event.mortalityStatusAfter,
        lifeStageBefore: event.lifeStageBefore,
        lifeStageAfter: event.lifeStageAfter,
        biologicalAgeSeconds: Math.min(
          0xffff_ffff,
          Math.floor(Number(event.biologicalAgeMilliseconds) / 1000),
        ),
        rescuePoints: event.rescuePoints,
        occurredAt: event.occurredAt,
      }));
  },
);

export const myLegacyRecords = spacetimedb.view(
  { name: 'my_legacy_records', public: true },
  t.array(myLegacyRecordRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    return Array.from(ctx.db.partnerLegacyRecord.playerId.filter(currentPlayer.id))
      .sort((left, right) => Number(right.diedAt.toMillis() - left.diedAt.toMillis()))
      .map((record) => ({
        sourcePetId: record.sourcePetId,
        eggId: record.eggId,
        eligible: record.eligible,
        traitKey: record.traitKey,
        displayName: record.displayName,
        summary: record.summary,
        generation: record.generation,
        finalFormEnteredAt: record.finalFormEnteredAt,
        diedAt: record.diedAt,
      }));
  },
);

export const myPartnerLibraryCapacity = spacetimedb.view(
  { name: 'my_partner_library_capacity', public: true },
  t.option(myPartnerLibraryCapacityRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return undefined;
    const capacity = libraryCapacityForPlayer(
      ctx as unknown as GameReducerContext,
      currentPlayer as StoredPlayer,
    );
    const pets = Array.from(ctx.db.pet.playerId.filter(currentPlayer.id));
    const livingPets = pets.filter((currentPet) => currentPet.status !== 'deceased');
    const raisingCount = livingPets.filter((currentPet) => currentPet.status === 'active').length;
    const restingCount = livingPets.filter((currentPet) => currentPet.status === 'resting').length;
    const claimId = libraryRewardClaimId(
      currentPlayer as StoredPlayer,
      pulseglassLibraryRuleset.tutorialCompanionEgg.rewardKey,
    );
    const milestoneId = libraryMilestoneGrantId(
      currentPlayer as StoredPlayer,
      pulseglassLibraryRuleset.tutorialCompanionEgg.milestoneKey,
    );
    const claimed = ctx.db.playerLibraryRewardClaim.id.find(claimId) != null;
    const tutorialUnlocked = ctx.db.playerLibraryMilestoneGrant.id.find(milestoneId) != null;
    return {
      playerId: currentPlayer.id,
      raisingSlots: capacity.raisingSlots,
      librarySlots: capacity.librarySlots,
      raisingCount,
      restingCount,
      partnerCount: livingPets.length,
      availableRaisingSlots: Math.max(0, capacity.raisingSlots - raisingCount),
      availableLibrarySlots: Math.max(0, capacity.librarySlots - livingPets.length),
      tutorialCompanionEggClaimed: claimed,
      tutorialCompanionEggAvailable:
        tutorialUnlocked && !claimed && livingPets.length < capacity.librarySlots,
    };
  },
);

export const myPartnerLibrary = spacetimedb.view(
  { name: 'my_partner_library', public: true },
  t.array(myPartnerLibraryEntryRow),
  (ctx) => {
    const currentPlayer = ctx.db.player.identity.find(ctx.sender);
    if (!currentPlayer) return [];
    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    return Array.from(ctx.db.pet.playerId.filter(currentPlayer.id))
      .sort(
        (left, right) =>
          Number(left.bornAt.toMillis() - right.bornAt.toMillis()) ||
          left.id.toString().localeCompare(right.id.toString()),
      )
      .map((currentPet) => {
        const freeze = ctx.db.partnerTimeFreeze.petId.find(currentPet.id);
        const progression = ctx.db.partnerProgressionState.petId.find(currentPet.id);
        const health = ctx.db.partnerHealthState.petId.find(currentPet.id);
        const injury = ctx.db.partnerInjuryState.petId.find(currentPet.id);
        const lifecycle = ctx.db.partnerLifecycleState.petId.find(currentPet.id);
        const storageEligibility = partnerLibraryStorageEligibility(
          ctx as unknown as GameReducerContext,
          currentPet as StoredPet,
        );
        const knownTechniqueCount = Array.from(
          ctx.db.partnerTechniqueKnowledge.petId.filter(currentPet.id),
        ).length;
        return {
          petId: currentPet.id,
          nickname: currentPet.nickname,
          speciesKey: currentPet.speciesKey,
          displayName: speciesPublicDisplayName(currentPet.speciesKey),
          stage: currentPet.stage,
          status: currentPet.status,
          selected: selection?.petId.toString() === currentPet.id.toString(),
          frozenAt: freeze?.frozenAt,
          accumulatedFrozenSeconds: Math.min(
            0xffff_ffff,
            Math.floor(Number(freeze?.accumulatedFrozenMilliseconds ?? 0n) / 1000),
          ),
          experience: progression?.experience ?? 0,
          level: progression?.level ?? 1,
          healthStatus: health?.status ?? 'healthy',
          injuryStatus: injury?.status ?? 'healthy',
          mortalityStatus: lifecycle?.mortalityStatus ?? 'stable',
          canMoveToLibrary: storageEligibility.eligible,
          libraryBlockedReason: storageEligibility.blockedReason ?? undefined,
          knownTechniqueCount,
          bornAt: currentPet.bornAt,
        };
      });
  },
);

export const selectPartner = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid() },
  (ctx, { commandId, petId }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'select_partner');
    if (command.duplicate) return;
    const currentPet = ctx.db.pet.id.find(petId);
    if (!currentPet || currentPet.playerId.toString() !== currentPlayer.id.toString()) {
      reducerError('partner.not_found', 'The requested partner does not belong to this player');
    }
    if (currentPet.status === 'deceased') {
      reducerError('partner.deceased', 'A deceased partner remains in the Memorial');
    }
    assertPartnerNotOnExpedition(ctx, currentPet);
    assertPartnerLifecycleActionAllowed(ctx, currentPlayer, currentPet);
    if (currentPet.status !== 'active') {
      reducerError('partner.resting', 'Move the partner into a raising slot before selecting it');
    }
    const freeze = ensurePartnerTimeFreeze(ctx, currentPlayer, currentPet);
    ensurePartnerEvolutionClock(ctx, currentPlayer, currentPet, 'migration_backfill');
    if (freeze.frozenAt) {
      reducerError('partner.clock_frozen', 'A resting partner cannot be selected');
    }

    let materializedPet = currentPet;
    const elapsed = Number(ctx.timestamp.toMillis() - currentPet.lastStateAt.toMillis());
    if (elapsed > 0) {
      materializedPet = persistCurrentCare(
        ctx,
        currentPet,
        calculateCurrentCare(ctx, currentPet, ctx.timestamp),
        1,
      );
    }
    ensurePartnerBondState(ctx, currentPlayer, materializedPet);
    ensurePartnerPersonalityState(ctx, currentPlayer, materializedPet);
    ensurePartnerEnvironmentState(ctx, currentPlayer, materializedPet);
    ensurePartnerProvenance(ctx, currentPlayer, materializedPet, 'migration_backfill');
    preparePartnerCareCalls(ctx, currentPlayer, materializedPet, 'migration_backfill');
    ensurePartnerCombatState(ctx, currentPlayer, materializedPet, 'migration_backfill');
    reconcilePartnerHealthState(ctx, currentPlayer, materializedPet);
    ensurePartnerProgressionState(ctx, currentPlayer, materializedPet);
    reconcilePartnerTechniqueUnlocks(ctx, currentPlayer, materializedPet);
    reconcileRandomEventExpiry(ctx, currentPlayer, materializedPet);

    const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
    if (selection) {
      ctx.db.activePartner.playerId.update({
        ...selection,
        petId: materializedPet.id,
        selectedAt: ctx.timestamp,
      });
    } else {
      ctx.db.activePartner.insert({
        playerId: currentPlayer.id,
        petId: materializedPet.id,
        selectedAt: ctx.timestamp,
      });
    }
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'select_partner',
      materializedPet.id.toString(),
    );
  },
);

export const setPartnerLibraryState = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid(), desiredState: t.string() },
  (ctx, { commandId, petId, desiredState }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      currentPlayer,
      commandId,
      'set_partner_library_state',
    );
    if (command.duplicate) return;
    if (desiredState !== 'raising' && desiredState !== 'resting') {
      reducerError('library.state.invalid', 'Partner state must be raising or resting');
    }
    ensureAutomaticLibraryMilestones(ctx, currentPlayer);
    const currentPet = ctx.db.pet.id.find(petId);
    if (!currentPet || currentPet.playerId.toString() !== currentPlayer.id.toString()) {
      reducerError('partner.not_found', 'The requested partner does not belong to this player');
    }
    assertPartnerNotOnExpedition(ctx, currentPet);
    const targetStatus = desiredState === 'raising' ? 'active' : 'resting';
    if (currentPet.status === targetStatus) {
      recordProcessedCommand(
        ctx,
        currentPlayer,
        command.key,
        commandId,
        'set_partner_library_state',
        currentPet.id.toString(),
      );
      return;
    }

    const capacity = libraryCapacityForPlayer(ctx, currentPlayer);
    if (targetStatus === 'resting') {
      const raisingPartners = currentRaisingPartners(ctx, currentPlayer);
      let materializedPet = currentPet;
      const elapsed = Number(ctx.timestamp.toMillis() - currentPet.lastStateAt.toMillis());
      if (elapsed > 0) {
        materializedPet = persistCurrentCare(
          ctx,
          currentPet,
          calculateCurrentCare(ctx, currentPet, ctx.timestamp),
          1,
        );
      }
      const health = reconcilePartnerHealthState(ctx, currentPlayer, materializedPet);
      const injury = reconcilePartnerInjuryState(ctx, currentPlayer, materializedPet);
      const lifecycle = reconcilePartnerLifecycleState(
        ctx,
        currentPlayer,
        materializedPet,
        'library_storage_eligibility',
      );
      try {
        assertPartnerCanEnterLibrary({
          stage: materializedPet.stage,
          partnerStatus: materializedPet.status,
          healthStatus: health.status,
          injuryStatus: injury.status,
          mortalityStatus: lifecycle.mortalityStatus,
        });
      } catch (error) {
        if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
        throw error;
      }
      setPartnerLifecycleRate(ctx, currentPlayer, materializedPet, 0, 'library_rest');
      preparePartnerCareCalls(ctx, currentPlayer, materializedPet, 'migration_backfill');
      reconcileRandomEventExpiry(ctx, currentPlayer, materializedPet);
      deletePartnerCareCallSchedules(ctx, materializedPet);
      deletePartnerWasteSchedule(ctx, materializedPet);
      deletePartnerWasteAgeSchedules(ctx, materializedPet);
      const rest = ensurePartnerRestState(ctx, currentPlayer, materializedPet);
      ctx.db.partnerRestState.petId.update({ ...rest, updatedAt: ctx.timestamp });
      deletePartnerRestSchedule(ctx, materializedPet);
      pausePartnerEvolutionWindow(ctx, currentPlayer, materializedPet);

      const freeze = ensurePartnerTimeFreeze(ctx, currentPlayer, materializedPet);
      const frozen = beginPartnerFreeze(
        {
          frozenAt: freeze.frozenAt ? Number(freeze.frozenAt.toMillis()) : null,
          accumulatedFrozenMilliseconds: Number(freeze.accumulatedFrozenMilliseconds),
        },
        Number(ctx.timestamp.toMillis()),
      );
      ctx.db.partnerTimeFreeze.petId.update({
        ...freeze,
        frozenAt:
          frozen.frozenAt === null ? undefined : Timestamp.fromDate(new Date(frozen.frozenAt)),
        accumulatedFrozenMilliseconds: BigInt(frozen.accumulatedFrozenMilliseconds),
        updatedAt: ctx.timestamp,
      });
      ctx.db.pet.id.update({
        ...materializedPet,
        status: 'resting',
        lastStateAt: ctx.timestamp,
        stateRevision: materializedPet.stateRevision + 1,
      });

      const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
      if (selection?.petId.toString() === materializedPet.id.toString()) {
        const fallback = raisingPartners.find(
          (candidate) => candidate.id.toString() !== materializedPet.id.toString(),
        );
        if (fallback) {
          ctx.db.activePartner.playerId.update({
            ...selection,
            petId: fallback.id,
            selectedAt: ctx.timestamp,
          });
        } else {
          ctx.db.activePartner.delete(selection);
        }
      }
    } else {
      try {
        assertCanActivatePartner(
          currentRaisingPartners(ctx, currentPlayer).length,
          capacity.raisingSlots,
        );
      } catch (error) {
        if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
        throw error;
      }
      const freeze = ensurePartnerTimeFreeze(ctx, currentPlayer, currentPet);
      const resumed = endPartnerFreeze(
        {
          frozenAt: freeze.frozenAt ? Number(freeze.frozenAt.toMillis()) : null,
          accumulatedFrozenMilliseconds: Number(freeze.accumulatedFrozenMilliseconds),
        },
        Number(ctx.timestamp.toMillis()),
      );
      shiftPartnerFrozenTimers(ctx, currentPet, resumed.frozenDurationMilliseconds);
      ctx.db.partnerTimeFreeze.petId.update({
        ...freeze,
        frozenAt: undefined,
        accumulatedFrozenMilliseconds: BigInt(resumed.snapshot.accumulatedFrozenMilliseconds),
        updatedAt: ctx.timestamp,
      });
      const activatedPet = ctx.db.pet.id.update({
        ...currentPet,
        status: 'active',
        lastStateAt: ctx.timestamp,
        stateRevision: currentPet.stateRevision + 1,
      });
      const digestive = ensurePartnerDigestiveState(ctx, currentPlayer, activatedPet);
      reconcilePartnerInjuryState(ctx, currentPlayer, activatedPet);
      const previousRest = ensurePartnerRestState(ctx, currentPlayer, activatedPet);
      ctx.db.partnerRestState.petId.update({ ...previousRest, updatedAt: ctx.timestamp });
      setPartnerLifecycleRate(
        ctx,
        currentPlayer,
        activatedPet,
        derivePartnerTerrariumSnapshot(
          activatedPet,
          ctx.db.partnerTerrariumState.petId.find(activatedPet.id) ?? undefined,
        ).biologicalAgeRateMilli,
        'library_resume',
      );
      resumePartnerEvolutionWindow(ctx, currentPlayer, activatedPet);
      const resumedRest = reconcilePartnerRestState(
        ctx,
        currentPlayer,
        activatedPet,
        'library_resume',
      );
      if (resumedRest.state !== 'awake' && previousRest.state === 'awake') {
        recordPartnerRestTransition(
          ctx,
          currentPlayer,
          activatedPet,
          'scheduled_rest_started',
          'awake',
          resumedRest.state as PartnerRestStateName,
          Number(ctx.timestamp.toMillis()),
          'library_resume',
          resumedRest.scheduleRevision,
          Number(resumedRest.nextTransitionAt.toMillis()),
        );
      }
      for (const call of careCallsForCurrentForm(ctx, activatedPet)) {
        persistPartnerCareCallSchedule(ctx, currentPlayer, activatedPet, call);
      }
      schedulePendingPartnerWaste(ctx, currentPlayer, activatedPet, digestive);
      for (const item of activeWasteItemsFromDb(ctx.db, activatedPet)) {
        scheduleNextWasteAgeTransition(ctx, item);
      }
      if (!ctx.db.activePartner.playerId.find(currentPlayer.id)) {
        ctx.db.activePartner.insert({
          playerId: currentPlayer.id,
          petId: currentPet.id,
          selectedAt: ctx.timestamp,
        });
      }
    }

    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'set_partner_library_state',
      currentPet.id.toString(),
    );
  },
);

export const onClientConnected = spacetimedb.clientConnected((ctx) => {
  const moduleInfo = ctx.db.moduleInfo.id.find(1);
  if (
    moduleInfo &&
    (moduleInfo.moduleName !== MODULE_NAME ||
      moduleInfo.moduleVersion !== MODULE_VERSION ||
      moduleInfo.schemaVersion !== SCHEMA_VERSION)
  ) {
    ctx.db.moduleInfo.id.update({
      ...moduleInfo,
      moduleName: MODULE_NAME,
      moduleVersion: MODULE_VERSION,
      schemaVersion: SCHEMA_VERSION,
    });
  }
  ensureWorldCalendarState(ctx);
  ensureExpeditionWeatherStates(ctx);
  const currentPlayer = ctx.db.player.identity.find(ctx.sender);
  if (!currentPlayer) return;
  ensurePlayerDailyRoutine(ctx, currentPlayer);
  ensurePlayerExpeditionWallet(ctx, currentPlayer);
  ensurePlayerExpeditionSupply(ctx, currentPlayer);
  activatePendingDailyRoutineIfDue(ctx, currentPlayer);
  ensureAutomaticLibraryMilestones(ctx, currentPlayer);
  const pets = Array.from(ctx.db.pet.playerId.filter(currentPlayer.id));
  for (const currentPet of pets) {
    ensurePartnerTimeFreeze(ctx, currentPlayer, currentPet);
    if (currentPet.status === 'deceased') continue;
    ensurePartnerVPetState(ctx, currentPlayer, currentPet, 'migration_backfill');
    const digestive = ensurePartnerDigestiveState(ctx, currentPlayer, currentPet);
    ensurePartnerInjuryState(ctx, currentPlayer, currentPet);
    const lifecycle = ensurePartnerLifecycleState(
      ctx,
      currentPlayer,
      currentPet,
      'migration_backfill',
    );
    reconcilePartnerLifecycleState(ctx, currentPlayer, currentPet, 'client_connected');
    const refreshedPet = ctx.db.pet.id.find(currentPet.id);
    if (
      !refreshedPet ||
      refreshedPet.status === 'deceased' ||
      lifecycle.mortalityStatus === 'deceased'
    ) {
      continue;
    }
    reconcilePartnerInjuryState(ctx, currentPlayer, refreshedPet);
    if (refreshedPet.status === 'active' && !activeExpeditionForPet(ctx, refreshedPet.id)) {
      reconcilePartnerRestState(ctx, currentPlayer, refreshedPet, 'client_connected');
      schedulePendingPartnerWaste(ctx, currentPlayer, refreshedPet, digestive);
      for (const item of activeWasteItemsFromDb(ctx.db, refreshedPet)) {
        scheduleNextWasteAgeTransition(ctx, item);
      }
    }
    ensurePartnerEvolutionClock(ctx, currentPlayer, currentPet, 'migration_backfill');
    ensurePartnerBattleRecord(ctx, currentPlayer, currentPet);
    if (sharedTechniqueCompatibilityForSpecies(currentPet.speciesKey)) {
      ensurePilotSharedTechniqueGrant(ctx, currentPlayer, currentPet);
    }
  }
  for (const currentPet of pets.filter((candidate) => candidate.status !== 'deceased')) {
    if (sharedTechniqueCompatibilityForSpecies(currentPet.speciesKey)) {
      materializeOwnedSharedTechniquesForPartner(ctx, currentPlayer, currentPet);
    }
  }
  reconcilePlayerJournalState(ctx, currentPlayer);

  const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
  let currentPet = selection ? ctx.db.pet.id.find(selection.petId) : undefined;
  if (!currentPet || currentPet.status !== 'active') {
    const fallback = currentRaisingPartners(ctx, currentPlayer)[0];
    if (!fallback) {
      ctx.db.player.id.update({
        ...currentPlayer,
        lastSeenAt: ctx.timestamp,
      });
      return;
    }
    if (selection) {
      ctx.db.activePartner.playerId.update({
        ...selection,
        petId: fallback.id,
        selectedAt: ctx.timestamp,
      });
    } else {
      ctx.db.activePartner.insert({
        playerId: currentPlayer.id,
        petId: fallback.id,
        selectedAt: ctx.timestamp,
      });
    }
    currentPet = fallback;
  }
  if (!currentPet) return;

  if (activeExpeditionForPet(ctx, currentPet.id)) {
    ctx.db.player.id.update({
      ...currentPlayer,
      lastSeenAt: ctx.timestamp,
    });
    return;
  }

  const lifecycle = reconcilePartnerLifecycleState(
    ctx,
    currentPlayer,
    currentPet,
    'client_connected',
  );
  if (lifecycle.mortalityStatus !== 'stable') {
    ctx.db.player.id.update({
      ...currentPlayer,
      lastSeenAt: ctx.timestamp,
    });
    return;
  }

  const elapsed = Number(ctx.timestamp.toMillis() - currentPet.lastStateAt.toMillis());
  if (elapsed > 0) {
    const care = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
    currentPet = persistCurrentCare(ctx, currentPet, care, 1);
  }

  ensurePartnerBondState(ctx, currentPlayer, currentPet);
  ensurePartnerPersonalityState(ctx, currentPlayer, currentPet);
  ensurePartnerEnvironmentState(ctx, currentPlayer, currentPet);
  ensurePartnerProvenance(ctx, currentPlayer, currentPet, 'migration_backfill');
  preparePartnerCareCalls(ctx, currentPlayer, currentPet, 'migration_backfill');
  ensurePartnerCombatState(ctx, currentPlayer, currentPet, 'migration_backfill');
  reconcilePartnerHealthState(ctx, currentPlayer, currentPet);
  reconcilePartnerInjuryState(ctx, currentPlayer, currentPet);
  ensurePartnerProgressionState(ctx, currentPlayer, currentPet);
  reconcilePartnerTechniqueUnlocks(ctx, currentPlayer, currentPet);
  reconcileRandomEventExpiry(ctx, currentPlayer, currentPet);
  ctx.db.player.id.update({
    ...currentPlayer,
    lastSeenAt: ctx.timestamp,
  });
});

export const craftExpeditionItem = spacetimedb.reducer(
  { commandId: t.string(), itemKey: t.string(), quantity: t.u16() },
  (ctx, { commandId, itemKey, quantity }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'craft_expedition_item');
    if (command.duplicate) return;
    if (quantity < 1 || quantity > 10) {
      reducerError('expedition.crafting.quantity_invalid', 'Craft between 1 and 10 items at once');
    }
    const provision = EXPEDITION_PROVISIONS.find((candidate) => candidate.key === itemKey);
    if (provision) {
      const supply = ensurePlayerExpeditionSupply(ctx, currentPlayer);
      const currentQuantity =
        provision.key === 'provision.field_rations' ? supply.fieldRations : supply.medicalKits;
      if (currentQuantity + quantity > 0xffff) {
        reducerError(
          'expedition.crafting.storage_full',
          'The expedition supply storage cannot hold more of this item',
        );
      }
      spendExpeditionMaterials(ctx, currentPlayer, provision.costs, quantity);
      ctx.db.playerExpeditionSupply.playerId.update({
        ...supply,
        revision: supply.revision + 1,
        fieldRations:
          provision.key === 'provision.field_rations'
            ? supply.fieldRations + quantity
            : supply.fieldRations,
        medicalKits:
          provision.key === 'provision.medical_kit'
            ? supply.medicalKits + quantity
            : supply.medicalKits,
        updatedAt: ctx.timestamp,
      });
      recordProcessedCommand(
        ctx,
        currentPlayer,
        command.key,
        commandId,
        'craft_expedition_item',
        provision.key,
      );
      return;
    }
    const equipment = EXPEDITION_EQUIPMENT.find((candidate) => candidate.key === itemKey);
    if (!equipment) {
      reducerError(
        'expedition.crafting.item_unknown',
        'The requested preparation item is unavailable',
      );
      return;
    }
    if (quantity !== 1) {
      reducerError(
        'expedition.crafting.equipment_quantity_invalid',
        'Equipment is crafted or repaired one durability point at a time',
      );
    }
    const existing = expeditionEquipmentForPlayer(ctx, currentPlayer, equipment.key);
    if (existing && existing.durability === existing.maxDurability) {
      reducerError(
        'expedition.equipment.full_durability',
        'This equipment is already fully repaired',
      );
    }
    spendExpeditionMaterials(
      ctx,
      currentPlayer,
      existing ? equipment.repairCosts : equipment.costs,
      1,
    );
    if (existing) {
      ctx.db.playerExpeditionEquipment.id.update({
        ...existing,
        durability: Math.min(existing.maxDurability, existing.durability + 1),
        updatedAt: ctx.timestamp,
      });
    } else {
      ctx.db.playerExpeditionEquipment.insert({
        id: expeditionEquipmentId(currentPlayer, equipment.key),
        playerId: currentPlayer.id,
        equipmentKey: equipment.key,
        displayName: equipment.displayName,
        durability: equipment.maxDurability,
        maxDurability: equipment.maxDurability,
        acquiredAt: ctx.timestamp,
        updatedAt: ctx.timestamp,
      });
    }
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'craft_expedition_item',
      equipment.key,
    );
  },
);

export const startExpedition = spacetimedb.reducer(
  {
    commandId: t.string(),
    petId: t.uuid(),
    regionKey: t.string(),
    durationMinutes: t.u16(),
    fieldRationsPacked: t.bool(),
    medicalKitPacked: t.bool(),
    equipmentKey: t.string(),
  },
  (
    ctx,
    {
      commandId,
      petId,
      regionKey,
      durationMinutes,
      fieldRationsPacked,
      medicalKitPacked,
      equipmentKey,
    },
  ) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'start_expedition');
    if (command.duplicate) return;
    if (activeExpeditionForPlayer(ctx, currentPlayer)) {
      reducerError(
        'expedition.capacity_reached',
        'The current Expedition Lodge supports one active expedition at a time',
      );
    }
    const currentPet = requireOwnedRaisingPet(ctx, currentPlayer, petId);
    const rest = reconcilePartnerRestState(ctx, currentPlayer, currentPet, 'interactive_command');
    if (rest.state !== 'awake') {
      reducerError('expedition.partner_asleep', 'Wake this partner before starting an expedition');
    }
    const health = reconcilePartnerHealthState(ctx, currentPlayer, currentPet);
    if (health.status !== 'healthy') {
      reducerError(
        'expedition.partner_unhealthy',
        'Complete the recommended recovery before starting an expedition',
      );
    }
    const injury = reconcilePartnerInjuryState(ctx, currentPlayer, currentPet);
    if (injury.status !== 'healthy') {
      reducerError(
        'expedition.partner_injured',
        'Treat the current injury before starting an expedition',
      );
    }
    if (reconcileActiveTrainingSession(ctx, currentPet)) {
      reducerError(
        'expedition.partner_training',
        'Complete or abandon the active training session before starting an expedition',
      );
    }

    let region: ReturnType<typeof requireExpeditionRegion>;
    let duration: ReturnType<typeof requireExpeditionDuration>;
    try {
      region = requireExpeditionRegion(regionKey);
      duration = requireExpeditionDuration(durationMinutes);
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }

    const supply = ensurePlayerExpeditionSupply(ctx, currentPlayer);
    if (fieldRationsPacked && supply.fieldRations < 1) {
      reducerError('expedition.provision.rations_missing', 'No field rations remain in storage');
    }
    if (medicalKitPacked && supply.medicalKits < 1) {
      reducerError('expedition.provision.medical_kit_missing', 'No field medical kit remains');
    }
    const normalizedEquipmentKey = equipmentKey.trim();
    const equipment = (() => {
      try {
        return normalizedEquipmentKey ? requireExpeditionEquipment(normalizedEquipmentKey) : null;
      } catch (error) {
        if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
        throw error;
      }
    })();
    const ownedEquipment = equipment
      ? expeditionEquipmentForPlayer(ctx, currentPlayer, equipment.key)
      : null;
    if (equipment && (!ownedEquipment || ownedEquipment.durability < 1)) {
      reducerError(
        'expedition.equipment.unavailable',
        'Craft or repair this equipment before packing it',
      );
    }
    if (fieldRationsPacked || medicalKitPacked) {
      ctx.db.playerExpeditionSupply.playerId.update({
        ...supply,
        revision: supply.revision + 1,
        fieldRations: supply.fieldRations - (fieldRationsPacked ? 1 : 0),
        medicalKits: supply.medicalKits - (medicalKitPacked ? 1 : 0),
        updatedAt: ctx.timestamp,
      });
    }
    if (ownedEquipment) {
      ctx.db.playerExpeditionEquipment.id.update({
        ...ownedEquipment,
        durability: ownedEquipment.durability - 1,
        updatedAt: ctx.timestamp,
      });
    }
    const provisionKeys: ExpeditionProvisionKey[] = [];
    if (fieldRationsPacked)
      provisionKeys.push(requireExpeditionProvision('provision.field_rations').key);
    if (medicalKitPacked)
      provisionKeys.push(requireExpeditionProvision('provision.medical_kit').key);

    const expeditionPet = freezePartnerForExpedition(ctx, currentPlayer, currentPet);
    ensureExpeditionRegionWeatherState(ctx, region.key);

    const runId = `${command.key}:expedition`;
    const startedAtMilliseconds = Number(ctx.timestamp.toMillis());
    const endsAt = Timestamp.fromDate(
      new Date(startedAtMilliseconds + duration.durationMinutes * 60_000),
    );
    const timeline = generateExpeditionTimeline({
      seed: `${runId}:${ctx.timestamp.microsSinceUnixEpoch.toString()}:${expeditionPet.speciesKey}`,
      regionKey: region.key,
      durationMinutes: duration.durationMinutes,
      preparation: {
        provisionKeys,
        equipmentKey: equipment?.key ?? null,
      },
      startedAtMilliseconds,
    });
    const materialRewards = timeline.materialRewards;
    const insertedRun = ctx.db.expeditionRun.insert({
      id: runId,
      playerId: currentPlayer.id,
      petId: expeditionPet.id,
      petDisplayName: expeditionPet.nickname ?? speciesPublicDisplayName(expeditionPet.speciesKey),
      speciesKey: expeditionPet.speciesKey,
      speciesDisplayName: speciesPublicDisplayName(expeditionPet.speciesKey),
      regionKey: region.key,
      regionDisplayName: region.displayName,
      durationMinutes: duration.durationMinutes,
      status: 'active',
      fieldRationsPacked,
      medicalKitPacked,
      equipmentKey: equipment?.key,
      eventCount: timeline.events.length,
      revealedEventCount: 0,
      positiveEventCount: timeline.events.filter((event) => event.tone === 'positive').length,
      negativeEventCount: timeline.events.filter((event) => event.tone === 'negative').length,
      neutralEventCount: timeline.events.filter((event) => event.tone === 'neutral').length,
      conditionOutcomeCount: timeline.conditionOutcomeCount,
      injuryOutcomeCount: timeline.injuryOutcomeCount,
      mitigatedRiskCount: timeline.mitigatedRiskCount,
      currencyReward: timeline.totalCurrencyReward,
      partnerExperienceReward: timeline.totalPartnerExperienceReward,
      organicMatterReward: materialRewards.organic_matter,
      mineralFragmentsReward: materialRewards.mineral_fragments,
      salvagedComponentsReward: materialRewards.salvaged_components,
      medicinalSamplesReward: materialRewards.medicinal_samples,
      livingCulturesReward: materialRewards.living_cultures,
      anomalousResidueReward: materialRewards.anomalous_residue,
      startedAt: ctx.timestamp,
      endsAt,
      completedAt: undefined,
      rewardsAwardedAt: undefined,
      contentRelease: EXPEDITION_CONTENT_RELEASE,
      rulesetVersion: EXPEDITION_RULESET_VERSION,
    });
    ctx.db.expeditionRunWeather.insert({
      runId,
      playerId: currentPlayer.id,
      regionKey: region.key,
      weatherKey: timeline.departureWeather.weather.key,
      weatherDisplayName: timeline.departureWeather.weather.displayName,
      weatherSummary: timeline.departureWeather.weather.summary,
      severity: timeline.departureWeather.weather.severity,
      windowStartedAt: Timestamp.fromDate(new Date(timeline.departureWeather.startsAtMilliseconds)),
      windowEndsAt: Timestamp.fromDate(new Date(timeline.departureWeather.endsAtMilliseconds)),
    });

    for (const generatedEvent of timeline.events) {
      const eventId = `${runId}:event:${generatedEvent.ordinal}`;
      const revealAt = Timestamp.fromDate(
        new Date(startedAtMilliseconds + generatedEvent.revealOffsetMilliseconds),
      );
      ctx.db.expeditionTimelineEvent.insert({
        id: eventId,
        runId,
        playerId: currentPlayer.id,
        petId: expeditionPet.id,
        ordinal: generatedEvent.ordinal,
        eventKey: generatedEvent.eventKey,
        tone: generatedEvent.tone,
        title: generatedEvent.title,
        summary: generatedEvent.summary,
        currencyReward: generatedEvent.currencyReward,
        materialKind: generatedEvent.materialKind ?? undefined,
        materialAmount: generatedEvent.materialAmount,
        partnerExperienceReward: generatedEvent.partnerExperienceReward,
        hazardKind: generatedEvent.hazardKind ?? undefined,
        rawRiskChancePermille: generatedEvent.rawRiskChancePermille,
        riskChancePermille: generatedEvent.riskChancePermille,
        riskRollPermille: generatedEvent.riskRollPermille,
        adverseOutcome: generatedEvent.adverseOutcome,
        mitigationKey: generatedEvent.mitigationKey ?? undefined,
        consequenceAppliedAt: undefined,
        consequenceKey: undefined,
        consequenceDisplayName: undefined,
        consequenceSummary: undefined,
        revealAt,
        revealedAt: undefined,
      });
      ctx.db.expeditionEventWeather.insert({
        eventId,
        runId,
        playerId: currentPlayer.id,
        regionKey: region.key,
        weatherKey: generatedEvent.weatherKey,
        weatherDisplayName: generatedEvent.weatherDisplayName,
        weatherSummary: generatedEvent.weatherSummary,
        severity: generatedEvent.weatherSeverity,
        windowStartedAt: Timestamp.fromDate(
          new Date(generatedEvent.weatherWindowStartsAtMilliseconds),
        ),
        windowEndsAt: Timestamp.fromDate(new Date(generatedEvent.weatherWindowEndsAtMilliseconds)),
      });
      ctx.db.expeditionSchedule.insert({
        scheduledId: 0n,
        scheduledAt: ScheduleAt.time(revealAt.microsSinceUnixEpoch),
        scheduleKey: `${eventId}:reveal`,
        runId,
        playerId: currentPlayer.id,
        eventId,
        kind: 'event',
        scheduledFor: revealAt,
      });
    }
    ctx.db.expeditionSchedule.insert({
      scheduledId: 0n,
      scheduledAt: ScheduleAt.time(endsAt.microsSinceUnixEpoch),
      scheduleKey: `${runId}:complete`,
      runId,
      playerId: currentPlayer.id,
      eventId: undefined,
      kind: 'complete',
      scheduledFor: endsAt,
    });
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'start_expedition',
      insertedRun.id,
    );
  },
);

export const acknowledgeMortalityNotice = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid() },
  (ctx, { commandId, petId }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      currentPlayer,
      commandId,
      'acknowledge_mortality_notice',
    );
    if (command.duplicate) return;
    const currentPet = ctx.db.pet.id.find(petId);
    if (!currentPet || currentPet.playerId.toString() !== currentPlayer.id.toString()) {
      reducerError('partner.not_found', 'The requested partner does not belong to this player');
    }
    if (currentPet.status === 'deceased') {
      reducerError('partner.deceased', 'This partner is already preserved in the Memorial');
    }
    let lifecycle = reconcilePartnerLifecycleState(
      ctx,
      currentPlayer,
      currentPet,
      'mortality_notice',
      command.key,
    );
    const before = partnerMortalitySnapshotFromRow(lifecycle);
    let after: PartnerMortalitySnapshot;
    const rules = mortalityRulesForPlayer(currentPlayer);
    try {
      after = acknowledgeCriticalNotice(before, Number(ctx.timestamp.toMillis()), rules);
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }
    lifecycle = persistPartnerLifecycleSnapshot(ctx, lifecycle, after, 0);
    recordPartnerLifecycleEvent(
      ctx,
      currentPlayer,
      currentPet,
      after.mortalityStatus === 'deceased' ? 'partner_died' : 'critical_notice_acknowledged',
      before,
      after,
      'player_rescue',
      command.key,
    );
    if (after.mortalityStatus === 'deceased') {
      finalizePartnerDeathSideEffects(ctx, currentPlayer, currentPet, lifecycle);
    } else {
      refreshPartnerMortalitySchedules(ctx, currentPlayer, currentPet, lifecycle);
    }
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'acknowledge_mortality_notice',
      currentPet.id.toString(),
    );
  },
);

export const submitMortalityRescueInput = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid(), points: t.u8() },
  (ctx, { commandId, petId, points }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      currentPlayer,
      commandId,
      'submit_mortality_rescue_input',
    );
    if (command.duplicate) return;
    if (points < 1 || points > pulseglassLifecycleRuleset.rescue.maximumPointsPerInput) {
      reducerError(
        'mortality.rescue.invalid_batch',
        `Rescue input must contain 1–${pulseglassLifecycleRuleset.rescue.maximumPointsPerInput} points`,
      );
    }
    const currentPet = ctx.db.pet.id.find(petId);
    if (!currentPet || currentPet.playerId.toString() !== currentPlayer.id.toString()) {
      reducerError('partner.not_found', 'The requested partner does not belong to this player');
    }
    if (currentPet.status === 'deceased') {
      reducerError('partner.deceased', 'This partner is already preserved in the Memorial');
    }
    let lifecycle = reconcilePartnerLifecycleState(
      ctx,
      currentPlayer,
      currentPet,
      'rescue_input',
      command.key,
    );
    const now = Number(ctx.timestamp.toMillis());
    if (
      lifecycle.lastRescueInputAt &&
      now - Number(lifecycle.lastRescueInputAt.toMillis()) <
        pulseglassLifecycleRuleset.rescue.minimumInputIntervalMilliseconds
    ) {
      reducerError(
        'mortality.rescue.rate_limited',
        'Rescue input arrived too quickly; continue with a steady rhythm',
      );
    }
    const before = partnerMortalitySnapshotFromRow(lifecycle);
    const rules = mortalityRulesForPlayer(currentPlayer);
    let result;
    try {
      result = addRescuePoints(before, points, now, rules);
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }
    const vpet = ctx.db.partnerVPetState.petId.find(currentPet.id);
    const after: PartnerMortalitySnapshot = result.rescued
      ? Object.freeze({
          ...result.snapshot,
          careMistakeBaseline: vpet?.careMistakes ?? 0,
          conditionEpisodeBaseline: result.snapshot.conditionEpisodeCount,
          injuryEpisodeBaseline: result.snapshot.injuryEpisodeCount,
        })
      : result.snapshot;
    if (result.rescued && before.criticalTriggeredAt !== null) {
      shiftPartnerFrozenTimers(ctx, currentPet, Math.max(0, now - before.criticalTriggeredAt));
    }
    const resumedRate = result.rescued
      ? derivePartnerTerrariumSnapshot(
          currentPet,
          ctx.db.partnerTerrariumState.petId.find(currentPet.id) ?? undefined,
        ).biologicalAgeRateMilli
      : 0;
    lifecycle = persistPartnerLifecycleSnapshot(ctx, lifecycle, after, resumedRate, ctx.timestamp);
    ctx.db.partnerRescueInput.insert({
      id: command.key,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      points,
      pointsBefore: before.rescuePoints,
      pointsAfter: after.rescuePoints,
      acceptedAt: ctx.timestamp,
      contentRelease: pulseglassLifecycleRuleset.contentRelease,
      rulesetVersion: pulseglassLifecycleRuleset.rulesetVersion,
    });
    recordPartnerLifecycleEvent(
      ctx,
      currentPlayer,
      currentPet,
      result.rescued
        ? 'partner_rescued'
        : after.mortalityStatus === 'deceased'
          ? 'partner_died'
          : 'rescue_progress',
      before,
      after,
      'player_rescue',
      command.key,
    );
    if (after.mortalityStatus === 'deceased') {
      finalizePartnerDeathSideEffects(ctx, currentPlayer, currentPet, lifecycle);
    } else if (result.rescued) {
      clearPartnerHealthAfterMortalityRescue(ctx, currentPlayer, currentPet);
      clearPartnerInjuryAfterMortalityRescue(ctx, currentPlayer, currentPet);
      ensurePartnerEvolutionClock(ctx, currentPlayer, currentPet, 'migration_backfill');
      const previousRest = ensurePartnerRestState(ctx, currentPlayer, currentPet);
      ctx.db.partnerRestState.petId.update({ ...previousRest, updatedAt: ctx.timestamp });
      const resumedRest = reconcilePartnerRestState(
        ctx,
        currentPlayer,
        currentPet,
        'mortality_rescue',
      );
      if (previousRest.state === 'awake' && resumedRest.state !== 'awake') {
        recordPartnerRestTransition(
          ctx,
          currentPlayer,
          currentPet,
          'scheduled_rest_started',
          'awake',
          resumedRest.state as PartnerRestStateName,
          Number(ctx.timestamp.toMillis()),
          'mortality_rescue',
          resumedRest.scheduleRevision,
          Number(resumedRest.nextTransitionAt.toMillis()),
        );
      }
      for (const call of careCallsForCurrentForm(ctx, currentPet)) {
        persistPartnerCareCallSchedule(ctx, currentPlayer, currentPet, call);
      }
      refreshPartnerMortalitySchedules(ctx, currentPlayer, currentPet, lifecycle);
    } else {
      refreshPartnerMortalitySchedules(ctx, currentPlayer, currentPet, lifecycle);
    }
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'submit_mortality_rescue_input',
      currentPet.id.toString(),
    );
  },
);

export const startHealthTreatment = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid(), treatmentKey: t.string() },
  (ctx, { commandId, petId, treatmentKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      currentPlayer,
      commandId,
      'start_health_treatment',
    );
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    const treatment = healthTreatment(treatmentKey);
    if (!treatment) {
      reducerError('health.treatment.unknown', 'The requested treatment is unavailable');
    }
    const current = reconcilePartnerHealthState(ctx, currentPlayer, currentPet);
    const before = healthSnapshotFromRow(current);
    let after: PartnerHealthSnapshot;
    try {
      after = beginHealthTreatment(before, treatment, Number(ctx.timestamp.toMillis()));
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }
    persistPartnerHealthSnapshot(ctx, current, after);
    recordPartnerHealthEvent(
      ctx,
      currentPlayer,
      currentPet,
      `${command.key}:health-treatment`,
      commandId,
      'treatment_started',
      before,
      after,
      'treatment',
      treatment.key,
    );
    resolveHealthCallForTreatment(ctx, currentPet, commandId, treatment.key);
    reconcilePartnerLifecycleState(
      ctx,
      currentPlayer,
      currentPet,
      'health_treatment',
      treatment.key,
    );
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'start_health_treatment',
      currentPet.id.toString(),
    );
  },
);

export const startInjuryTreatment = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid(), treatmentKey: t.string() },
  (ctx, { commandId, petId, treatmentKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      currentPlayer,
      commandId,
      'start_injury_treatment',
    );
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    const treatment = injuryTreatment(treatmentKey);
    if (!treatment) {
      reducerError('injury.treatment.unknown', 'The requested injury treatment is unavailable');
    }
    const current = reconcilePartnerInjuryState(ctx, currentPlayer, currentPet);
    const before = injurySnapshotFromRow(current);
    const definition = injuryDefinition(before.injuryKey);
    if (!definition) {
      reducerError('injury.definition_missing', 'The active injury definition is unavailable');
    }
    let after: PartnerInjurySnapshot;
    try {
      after = beginInjuryTreatment(before, definition, treatment, Number(ctx.timestamp.toMillis()));
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }
    persistPartnerInjurySnapshot(ctx, current, after);
    recordPartnerInjuryEvent(
      ctx,
      currentPlayer,
      currentPet,
      `${command.key}:injury-treatment`,
      'treatment_started',
      before,
      after,
      'treatment',
      treatment.key,
      commandId.trim().toLowerCase(),
    );
    resolveInjuryCallForTreatment(ctx, currentPet, commandId, treatment.key);
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'start_injury_treatment',
      currentPet.id.toString(),
    );
  },
);

export const updateCombatLoadout = spacetimedb.reducer(
  {
    commandId: t.string(),
    petId: t.uuid(),
    expectedRevision: t.u32(),
    slotOne: t.option(t.string()),
    slotTwo: t.option(t.string()),
    slotThree: t.option(t.string()),
    slotFour: t.option(t.string()),
    strategyOne: t.option(t.string()),
    strategyTwo: t.option(t.string()),
    strategyThree: t.option(t.string()),
    strategyFour: t.option(t.string()),
  },
  (
    ctx,
    {
      commandId,
      petId,
      expectedRevision,
      slotOne,
      slotTwo,
      slotThree,
      slotFour,
      strategyOne,
      strategyTwo,
      strategyThree,
      strategyFour,
    },
  ) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'update_combat_loadout');
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    requirePartnerCombatProfile(currentPet);
    const current = ensurePartnerCombatState(ctx, currentPlayer, currentPet, 'migration_backfill');
    if (!current) reducerError('combat.loadout.missing', 'The partner has no combat loadout');
    if (current.revision !== expectedRevision) {
      reducerError(
        'combat.loadout.revision_conflict',
        'The combat loadout changed; refresh and retry',
      );
    }
    validateCombatLoadoutUpdate(
      ctx,
      currentPet,
      [slotOne, slotTwo, slotThree, slotFour],
      [strategyOne, strategyTwo, strategyThree, strategyFour],
    );
    ctx.db.partnerCombatLoadout.petId.update({
      ...current,
      revision: current.revision + 1,
      slotOne,
      slotTwo,
      slotThree,
      slotFour,
      strategyOne,
      strategyTwo,
      strategyThree,
      strategyFour,
      updatedAt: ctx.timestamp,
      contentRelease: pulseglassCombatRuleset.contentRelease,
      rulesetVersion: pulseglassCombatRuleset.rulesetVersion,
    });
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'update_combat_loadout',
      currentPet.id.toString(),
    );
  },
);

export const startPracticeBattle = spacetimedb.reducer(
  { commandId: t.string(), encounterKey: t.string() },
  (ctx, { commandId, encounterKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'start_practice_battle');
    if (command.duplicate) return;

    const currentPet = requireActivePet(ctx, currentPlayer);
    assertHealthActionAllowedForPet(ctx, currentPlayer, currentPet, 'battle');
    if (currentPet.status !== 'active') {
      reducerError(
        'combat.partner.ineligible',
        'Practice battles require an active eligible partner',
      );
    }
    const encounter = requirePracticeEncounter(encounterKey);
    if (
      !encounter.eligibleSpeciesKeys.some((speciesKey) => speciesKey === currentPet.speciesKey) ||
      !encounter.eligibleStages.some((stage) => stage === currentPet.stage)
    ) {
      reducerError(
        'combat.encounter.ineligible',
        'This partner cannot enter the practice encounter',
      );
    }
    if (encounter.rewardPolicy !== 'none') {
      reducerError('combat.encounter.invalid_reward', 'Practice encounters cannot grant rewards');
    }

    const playerProfile = permanentWoundAdjustedProfile(
      ctx,
      currentPet,
      requirePartnerCombatProfile(currentPet),
    );
    const loadout = ensurePartnerCombatState(ctx, currentPlayer, currentPet, 'migration_backfill');
    if (!loadout) {
      reducerError('combat.loadout.missing', 'The active partner has no combat loadout');
    }
    const equippedTechniqueKeys = combatLoadoutSlots(loadout);
    const strategyTechniqueKeys = combatStrategySlots(loadout);
    const incompatibleTechniqueKeys = incompatibleCombatLoadoutTechniqueKeys(
      currentPet,
      loadout,
      new Set(
        Array.from(ctx.db.partnerTechniqueKnowledge.petId.filter(currentPet.id)).map(
          (entry) => entry.techniqueKey,
        ),
      ),
    );
    if (incompatibleTechniqueKeys.length > 0) {
      reducerError(
        'combat.loadout.repair_required',
        `Repair the combat loadout before battle: ${incompatibleTechniqueKeys.join(', ')}`,
      );
    }
    validateCombatLoadoutUpdate(
      ctx,
      currentPet,
      [loadout.slotOne, loadout.slotTwo, loadout.slotThree, loadout.slotFour],
      [loadout.strategyOne, loadout.strategyTwo, loadout.strategyThree, loadout.strategyFour],
    );
    const opponentProfile = requireCombatProfile(encounter.opponentProfileKey);
    const playerSnapshot = combatantSnapshot(
      playerProfile,
      `pet:${currentPet.id.toString()}`,
      'player',
      equippedTechniqueKeys,
      strategyTechniqueKeys,
    );
    const opponentSnapshot = combatantSnapshot(
      opponentProfile,
      `practice:${opponentProfile.key}`,
      'opponent',
    );
    const seed = practiceBattleSeed(ctx);
    const battleId = `${command.key}:practice`;

    let result: ReturnType<typeof resolveDeterministicBattle>;
    try {
      result = resolveDeterministicBattle({
        battleId,
        seed,
        ruleset: pulseglassCombatRuleset,
        techniques: pulseglassCombatRuleset.techniques,
        statuses: pulseglassCombatRuleset.statuses,
        player: playerSnapshot,
        opponent: opponentSnapshot,
      });
    } catch (error) {
      if (error instanceof DomainInvariantError) {
        reducerError(error.code, error.message);
      }
      throw error;
    }

    const playerResult = result.combatants.find((combatant) => combatant.side === 'player');
    const opponentResult = result.combatants.find((combatant) => combatant.side === 'opponent');
    if (!playerResult || !opponentResult) {
      reducerError('combat.result.invalid', 'The resolved battle is missing a combatant result');
    }

    ctx.db.practiceBattle.insert({
      id: battleId,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      commandId: commandId.trim().toLowerCase(),
      encounterKey: encounter.key,
      encounterDisplayName: encounter.displayName,
      encounterSummary: encounter.summary,
      playerCombatantId: playerSnapshot.combatantId,
      playerSpeciesKey: currentPet.speciesKey,
      playerDisplayName: playerSnapshot.displayName,
      opponentCombatantId: opponentSnapshot.combatantId,
      opponentDisplayName: opponentSnapshot.displayName,
      seed,
      status: 'completed',
      winnerSide: result.winnerSide ?? undefined,
      reason: result.reason,
      roundsCompleted: result.roundsCompleted,
      eventCount: result.events.length,
      playerMaximumHealth: playerSnapshot.maximumHealth,
      playerFinalHealth: playerResult.health,
      playerFinalEnergy: playerResult.energy,
      playerFinalBarrier: playerResult.barrier,
      opponentMaximumHealth: opponentSnapshot.maximumHealth,
      opponentFinalHealth: opponentResult.health,
      opponentFinalEnergy: opponentResult.energy,
      opponentFinalBarrier: opponentResult.barrier,
      rulesetSnapshotJson: JSON.stringify({
        rulesetVersion: pulseglassCombatRuleset.rulesetVersion,
        statScale: pulseglassCombatRuleset.statScale,
        accuracyScale: pulseglassCombatRuleset.accuracyScale,
        maximumEnergy: pulseglassCombatRuleset.maximumEnergy,
        initialEnergy: pulseglassCombatRuleset.initialEnergy,
        energyPerRound: pulseglassCombatRuleset.energyPerRound,
        maximumBarrier: pulseglassCombatRuleset.maximumBarrier,
        maximumRounds: pulseglassCombatRuleset.maximumRounds,
        maximumEffectsPerTechnique: pulseglassCombatRuleset.maximumEffectsPerTechnique,
        maximumStatusesPerCombatant: pulseglassCombatRuleset.maximumStatusesPerCombatant,
        balance: pulseglassCombatRuleset.balance,
      }),
      statusesSnapshotJson: JSON.stringify(pulseglassCombatRuleset.statuses),
      techniquesSnapshotJson: JSON.stringify(
        pulseglassCombatRuleset.techniques.filter(
          (technique) =>
            playerSnapshot.techniqueKeys.includes(technique.key) ||
            opponentSnapshot.techniqueKeys.includes(technique.key),
        ),
      ),
      playerSnapshotJson: JSON.stringify(playerSnapshot),
      opponentSnapshotJson: JSON.stringify(opponentSnapshot),
      resultSnapshotJson: JSON.stringify(result),
      contentRelease: pulseglassCombatRuleset.contentRelease,
      rulesetVersion: pulseglassCombatRuleset.rulesetVersion,
      createdAt: ctx.timestamp,
    });

    for (const event of result.events) {
      ctx.db.practiceBattleEvent.insert({
        id: `${battleId}:${event.sequence}`,
        battleId,
        playerId: currentPlayer.id,
        sequence: event.sequence,
        kind: event.kind,
        round: eventRound(event),
        eventJson: JSON.stringify(event),
        occurredAt: ctx.timestamp,
      });
    }

    recordResolvedPartnerBattle(ctx, currentPlayer, currentPet, {
      battleId,
      battleKind: 'practice',
      participantSide: 'player',
      winnerSide: result.winnerSide ?? undefined,
      occurredAt: ctx.timestamp,
      contentRelease: pulseglassCombatRuleset.contentRelease,
      rulesetVersion: pulseglassCombatRuleset.rulesetVersion,
    });

    awardPracticeBattleProgression(ctx, currentPlayer, currentPet, battleId, encounter.key);

    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'start_practice_battle',
      battleId,
    );
  },
);

export const startRichPracticeBattle = spacetimedb.reducer(
  { commandId: t.string(), techniqueKey: t.string() },
  (ctx, { commandId, techniqueKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      currentPlayer,
      commandId,
      'start_rich_practice_battle',
    );
    if (command.duplicate) return;

    const currentPet = requireActivePet(ctx, currentPlayer);
    assertHealthActionAllowedForPet(ctx, currentPlayer, currentPet, 'battle');
    ensureSharedTechniqueStateForPartner(ctx, currentPlayer, currentPet);
    const normalizedTechniqueKey = techniqueKey.trim().toLowerCase();
    const technique = richCombatTechnique(normalizedTechniqueKey);
    if (!technique || !richReleasedSharedTechniqueKeys().has(normalizedTechniqueKey)) {
      reducerError(
        'combat.v2.technique_unavailable',
        'The requested rich technique is unavailable',
      );
    }
    if (!compatibleRichSharedTechniqueKeys(currentPet.speciesKey).has(normalizedTechniqueKey)) {
      reducerError(
        'combat.v2.technique_incompatible',
        'The active partner is not compatible with this rich technique',
      );
    }
    const unlockId = `${currentPlayer.id.toString()}:${normalizedTechniqueKey}`;
    if (!ctx.db.playerTechniqueUnlock.id.find(unlockId)) {
      reducerError(
        'combat.v2.technique_not_owned',
        'The player account does not own this rich technique',
      );
    }
    const knowledgeId = `${currentPet.id.toString()}:${normalizedTechniqueKey}`;
    if (!ctx.db.partnerTechniqueKnowledge.id.find(knowledgeId)) {
      reducerError(
        'combat.v2.technique_not_known',
        'The active partner has not materialized this rich technique',
      );
    }

    const playerProfile = permanentWoundAdjustedProfile(
      ctx,
      currentPet,
      requirePartnerCombatProfile(currentPet),
    );
    const opponentProfile = requireCombatProfile('combatant.practice.signal_droid');
    const opponentTechniqueKey = 'technique.shared.body.quick_claw';
    if (!richCombatTechnique(opponentTechniqueKey)) {
      reducerError('combat.v2.opponent_invalid', 'The rich practice opponent is unavailable');
    }
    const playerSnapshot = richCombatantSnapshot(
      playerProfile,
      `pet:${currentPet.id.toString()}:rich`,
      'player',
      normalizedTechniqueKey,
    );
    const opponentSnapshot = richCombatantSnapshot(
      opponentProfile,
      `practice:${opponentProfile.key}:rich`,
      'opponent',
      opponentTechniqueKey,
    );
    const seed = practiceBattleSeed(ctx);
    const battleId = `${command.key}:rich-practice`;

    let result: ReturnType<typeof resolveRichDeterministicBattle>;
    try {
      result = resolveRichDeterministicBattle({
        battleId,
        seed,
        rulesetVersion: pulseglassSharedRichStatusCatalog.rulesetVersion,
        maximumRounds: pulseglassCombatRuleset.maximumRounds,
        energyPerRound: pulseglassCombatRuleset.energyPerRound,
        rules: pulseglassRichCombatSlice.rules,
        balance: pulseglassCombatRuleset.balance,
        techniques: pulseglassRichCombatSlice.techniques,
        statuses: pulseglassRichCombatSlice.statuses,
        player: playerSnapshot,
        opponent: opponentSnapshot,
      });
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }

    const [playerResult, opponentResult] = result.combatants;
    ctx.db.richPracticeBattle.insert({
      id: battleId,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      commandId: commandId.trim().toLowerCase(),
      techniqueKey: normalizedTechniqueKey,
      playerCombatantId: playerSnapshot.combatantId,
      playerSpeciesKey: currentPet.speciesKey,
      playerDisplayName: playerProfile.displayName,
      opponentCombatantId: opponentSnapshot.combatantId,
      opponentDisplayName: opponentProfile.displayName,
      seed,
      status: 'completed',
      winnerSide: result.winnerSide ?? undefined,
      reason: result.reason,
      roundsCompleted: result.roundsCompleted,
      eventCount: result.events.length,
      randomRollsConsumed: result.randomRollsConsumed,
      playerMaximumHealth: playerSnapshot.maximumHealth,
      playerFinalHealth: playerResult.health,
      playerFinalEnergy: playerResult.energy,
      playerFinalBarrier: playerResult.barrier,
      opponentMaximumHealth: opponentSnapshot.maximumHealth,
      opponentFinalHealth: opponentResult.health,
      opponentFinalEnergy: opponentResult.energy,
      opponentFinalBarrier: opponentResult.barrier,
      rulesSnapshotJson: JSON.stringify({
        ...pulseglassRichCombatSlice.rules,
        maximumRounds: pulseglassCombatRuleset.maximumRounds,
        energyPerRound: pulseglassCombatRuleset.energyPerRound,
        balance: pulseglassCombatRuleset.balance,
      }),
      statusesSnapshotJson: JSON.stringify(pulseglassRichCombatSlice.statuses),
      techniquesSnapshotJson: JSON.stringify(
        pulseglassRichCombatSlice.techniques.filter(
          (candidate) =>
            candidate.key === normalizedTechniqueKey || candidate.key === opponentTechniqueKey,
        ),
      ),
      playerSnapshotJson: JSON.stringify(playerSnapshot),
      opponentSnapshotJson: JSON.stringify(opponentSnapshot),
      resultSnapshotJson: JSON.stringify(result),
      contentRelease: pulseglassSharedRichStatusCatalog.contentRelease,
      rulesetVersion: pulseglassSharedRichStatusCatalog.rulesetVersion,
      createdAt: ctx.timestamp,
    });

    for (const event of result.events) {
      ctx.db.richPracticeBattleEvent.insert({
        id: `${battleId}:${event.sequence}`,
        battleId,
        playerId: currentPlayer.id,
        sequence: event.sequence,
        kind: event.kind,
        round: richEventRound(event),
        eventJson: JSON.stringify(event),
        occurredAt: ctx.timestamp,
      });
    }

    recordResolvedPartnerBattle(ctx, currentPlayer, currentPet, {
      battleId,
      battleKind: 'rich_practice',
      participantSide: 'player',
      winnerSide: result.winnerSide ?? undefined,
      occurredAt: ctx.timestamp,
      contentRelease: pulseglassSharedRichStatusCatalog.contentRelease,
      rulesetVersion: pulseglassSharedRichStatusCatalog.rulesetVersion,
    });

    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'start_rich_practice_battle',
      battleId,
    );
  },
);

export const startTeamPracticeBattle = spacetimedb.reducer(
  {
    commandId: t.string(),
    petIds: t.array(t.uuid()),
    tacticKey: t.string(),
    deploymentSlots: t.array(t.string()),
    computerCount: t.u8(),
  },
  (ctx, { commandId, petIds, tacticKey, deploymentSlots, computerCount }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      currentPlayer,
      commandId,
      'start_team_practice_battle',
    );
    if (command.duplicate) return;

    if (
      computerCount === 0 ||
      computerCount > pulseglassTeamCombatSlice.rules.maximumComputerCombatantsPerTeam
    ) {
      reducerError(
        'combat.team.computer_roster_invalid',
        `Computer encounters support between 1 and ${pulseglassTeamCombatSlice.rules.maximumComputerCombatantsPerTeam} opponents`,
      );
    }
    if (petIds.length + computerCount > pulseglassTeamCombatSlice.rules.maximumTotalCombatants) {
      reducerError(
        'combat.team.total_roster_invalid',
        `The encounter cannot exceed ${pulseglassTeamCombatSlice.rules.maximumTotalCombatants} combatants`,
      );
    }

    const playerTacticKey = requireTeamTacticKey(tacticKey);
    const playerEntries = preparePlayerTeamEntries(
      ctx,
      currentPlayer,
      petIds,
      'alpha',
      playerTacticKey,
      deploymentSlots,
      'pve',
    );
    const opponentProfile = requireCombatProfile('combatant.practice.signal_droid');
    const opponentTechniqueKey = 'technique.shared.body.tail_sweep';
    if (!pulseglassTeamCombatSlice.techniques.some((entry) => entry.key === opponentTechniqueKey)) {
      reducerError(
        'combat.team.opponent_invalid',
        'The bounded-team practice opponent is unavailable',
      );
    }
    const computerEntries = Array.from({ length: computerCount }, (_, index) =>
      Object.freeze({
        ordinal: index,
        snapshot: teamComputerCombatantSnapshot(opponentProfile, index, opponentTechniqueKey),
      }),
    );
    const teams = Object.freeze([
      Object.freeze({
        side: 'alpha' as const,
        controller: 'player' as const,
        ownerId: currentPlayer.id.toString(),
        tacticKey: playerTacticKey,
      }),
      Object.freeze({
        side: 'beta' as const,
        controller: 'computer' as const,
        ownerId: `encounter:signal_horde:${computerCount}`,
        tacticKey: 'balanced' as const,
      }),
    ]);
    const roster = Object.freeze([
      ...playerEntries.map((entry) => entry.snapshot),
      ...computerEntries.map((entry) => entry.snapshot),
    ]);
    const battlefield = teamBattlefieldForRoster(roster);
    const battlefieldObstacles = pulseglassTeamBattlefieldObstaclesFor(battlefield);
    const seed = practiceBattleSeed(ctx);
    const battleId = `${command.key}:team-practice`;
    let result: ReturnType<typeof resolveDeterministicTeamBattle>;
    try {
      result = resolveDeterministicTeamBattle({
        battleId,
        seed,
        rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
        mode: 'pve',
        teams,
        rules: pulseglassBalancedTeamCombatRules,
        balance: pulseglassCombatRuleset.balance,
        techniques: pulseglassTeamCombatSlice.techniques,
        statuses: pulseglassTeamCombatSlice.statuses,
        combatants: roster,
        battlefield,
        obstacles: battlefieldObstacles,
      });
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }

    const alphaOwnerId = currentPlayer.id.toString();
    const betaOwnerId = `encounter:signal_horde:${computerCount}`;
    ctx.db.teamBattle.insert({
      id: battleId,
      createdByPlayerId: currentPlayer.id,
      commandId: commandId.trim().toLowerCase(),
      mode: 'pve',
      encounterKey: 'encounter.team.signal_horde',
      encounterDisplayName: `Signal Horde ${computerCount}`,
      seed,
      status: 'completed',
      winnerSide: result.winnerSide ?? undefined,
      reason: result.reason,
      roundsCompleted: result.roundsCompleted,
      eventCount: result.events.length,
      randomRollsConsumed: result.randomRollsConsumed,
      alphaController: 'player',
      alphaOwnerId,
      betaController: 'computer',
      betaOwnerId,
      alphaCombatantCount: playerEntries.length,
      betaCombatantCount: computerEntries.length,
      rulesSnapshotJson: JSON.stringify({
        ...pulseglassBalancedTeamCombatRules,
        balance: pulseglassCombatRuleset.balance,
        battlefield,
        obstacles: battlefieldObstacles,
      }),
      teamsSnapshotJson: JSON.stringify(teams),
      rosterSnapshotJson: JSON.stringify(roster),
      statusesSnapshotJson: JSON.stringify(pulseglassTeamCombatSlice.statuses),
      techniquesSnapshotJson: JSON.stringify(pulseglassTeamCombatSlice.techniques),
      resultSnapshotJson: JSON.stringify(result),
      contentRelease: pulseglassSharedTeamEffectCatalog.contentRelease,
      rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
      createdAt: ctx.timestamp,
    });
    ctx.db.teamBattleParticipant.insert({
      id: `${battleId}:${currentPlayer.id.toString()}`,
      battleId,
      playerId: currentPlayer.id,
      side: 'alpha',
      role: 'owner',
      joinedAt: ctx.timestamp,
    });

    const resultByCombatantId = new Map(
      result.combatants.map((combatant) => [combatant.combatantId, combatant]),
    );
    for (const entry of playerEntries) {
      const combatantResult = resultByCombatantId.get(entry.snapshot.combatantId);
      if (!combatantResult) {
        reducerError('combat.team.result_invalid', 'A player combatant result is missing');
      }
      ctx.db.teamBattleCombatant.insert({
        id: `${battleId}:${entry.snapshot.combatantId}`,
        battleId,
        side: 'alpha',
        controller: 'player',
        ownerId: alphaOwnerId,
        combatantId: entry.snapshot.combatantId,
        petId: entry.currentPet.id,
        speciesKey: entry.currentPet.speciesKey,
        displayName: entry.snapshot.displayName,
        ordinal: entry.ordinal,
        maximumHealth: entry.snapshot.maximumHealth,
        finalHealth: combatantResult.health,
        finalEnergy: combatantResult.energy,
        finalBarrier: combatantResult.barrier,
        defeated: combatantResult.defeated,
        snapshotJson: JSON.stringify(entry.snapshot),
        resultJson: JSON.stringify(combatantResult),
      });
    }
    for (const entry of computerEntries) {
      const combatantResult = resultByCombatantId.get(entry.snapshot.combatantId);
      if (!combatantResult) {
        reducerError('combat.team.result_invalid', 'A computer combatant result is missing');
      }
      ctx.db.teamBattleCombatant.insert({
        id: `${battleId}:${entry.snapshot.combatantId}`,
        battleId,
        side: 'beta',
        controller: 'computer',
        ownerId: betaOwnerId,
        combatantId: entry.snapshot.combatantId,
        petId: undefined,
        speciesKey: 'practice.signal_drone',
        displayName: entry.snapshot.displayName,
        ordinal: entry.ordinal,
        maximumHealth: entry.snapshot.maximumHealth,
        finalHealth: combatantResult.health,
        finalEnergy: combatantResult.energy,
        finalBarrier: combatantResult.barrier,
        defeated: combatantResult.defeated,
        snapshotJson: JSON.stringify(entry.snapshot),
        resultJson: JSON.stringify(combatantResult),
      });
    }
    for (const event of result.events) {
      ctx.db.teamBattleEvent.insert({
        id: `${battleId}:${event.sequence}`,
        battleId,
        sequence: event.sequence,
        kind: event.kind,
        round: teamEventRound(event),
        eventJson: JSON.stringify(event),
        occurredAt: ctx.timestamp,
      });
    }

    for (const entry of playerEntries) {
      recordResolvedPartnerBattle(ctx, currentPlayer, entry.currentPet, {
        battleId,
        battleKind: 'team_pve',
        participantSide: 'alpha',
        winnerSide: result.winnerSide ?? undefined,
        occurredAt: ctx.timestamp,
        contentRelease: pulseglassSharedTeamEffectCatalog.contentRelease,
        rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
      });
    }

    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'start_team_practice_battle',
      battleId,
    );
  },
);

export const startDungeonFloor = spacetimedb.reducer(
  {
    commandId: t.string(),
    dungeonKey: t.string(),
    expectedAttemptNumber: t.u32(),
    expectedFloorOrdinal: t.u16(),
    petIds: t.array(t.uuid()),
    tacticKey: t.string(),
    deploymentSlots: t.array(t.string()),
  },
  (
    ctx,
    {
      commandId,
      dungeonKey,
      expectedAttemptNumber,
      expectedFloorOrdinal,
      petIds,
      tacticKey,
      deploymentSlots,
    },
  ) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'start_dungeon_floor');
    if (command.duplicate) return;

    let dungeon: ReturnType<typeof requireDungeonDefinition>;
    try {
      dungeon = requireDungeonDefinition(dungeonKey.trim());
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }
    if (!dungeonUnlockedForPlayer(ctx, currentPlayer, dungeon.key)) {
      reducerError('dungeon.locked', 'Complete the preceding dungeon before entering this route');
    }
    const progress = reconcileDungeonProgressForEntry(ctx, currentPlayer, dungeon.key);
    if (
      progress.status === 'rebuilding' &&
      progress.rebuildReadyAt &&
      Number(progress.rebuildReadyAt.toMillis()) > Number(ctx.timestamp.toMillis())
    ) {
      reducerError('dungeon.rebuilding', 'This dungeon is still rebuilding after the last clear');
    }
    if (
      progress.attemptNumber !== expectedAttemptNumber ||
      progress.nextFloorOrdinal !== expectedFloorOrdinal
    ) {
      reducerError(
        'dungeon.checkpoint_stale',
        'The dungeon checkpoint changed before this floor could start',
      );
    }

    let floorDefinition: ReturnType<typeof requireDungeonFloor>;
    try {
      floorDefinition = requireDungeonFloor(dungeon.key, progress.nextFloorOrdinal);
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }
    if (petIds.length !== floorDefinition.playerCombatantCount) {
      reducerError(
        'dungeon.roster_size_invalid',
        `${floorDefinition.displayName} requires exactly ${floorDefinition.playerCombatantCount} raising partner${floorDefinition.playerCombatantCount === 1 ? '' : 's'}`,
      );
    }
    if (
      petIds.length + floorDefinition.enemies.length >
      pulseglassTeamCombatSlice.rules.maximumTotalCombatants
    ) {
      reducerError(
        'dungeon.total_roster_invalid',
        'The dungeon encounter exceeds the supported combatant limit',
      );
    }

    const playerTacticKey = requireTeamTacticKey(tacticKey);
    const playerEntries = preparePlayerTeamEntries(
      ctx,
      currentPlayer,
      petIds,
      'alpha',
      playerTacticKey,
      deploymentSlots,
      'pve',
    );
    if (
      dungeon.difficulty === 'tutorial' &&
      playerEntries.some((entry) => !['Rookie', 'Champion'].includes(entry.currentPet.stage))
    ) {
      reducerError(
        'dungeon.tutorial_stage_invalid',
        'The tutorial dungeon accepts only Rookie and Champion partners',
      );
    }
    const enemyOwnerId = `dungeon:${dungeon.key}:attempt:${progress.attemptNumber}:floor:${floorDefinition.ordinal}`;
    const enemyEntries = floorDefinition.enemies.map((enemy, index) =>
      Object.freeze({
        enemy,
        ordinal: index,
        snapshot: dungeonEnemyCombatantSnapshot(dungeon.key, floorDefinition.ordinal, enemy, index),
      }),
    );
    const teams = Object.freeze([
      Object.freeze({
        side: 'alpha' as const,
        controller: 'player' as const,
        ownerId: currentPlayer.id.toString(),
        tacticKey: playerTacticKey,
      }),
      Object.freeze({
        side: 'beta' as const,
        controller: 'computer' as const,
        ownerId: enemyOwnerId,
        tacticKey: 'controlled_advance' as const,
      }),
    ] as const);
    const roster = Object.freeze([
      ...playerEntries.map((entry) => entry.snapshot),
      ...enemyEntries.map((entry) => entry.snapshot),
    ]);
    const battlefield = teamBattlefieldForRoster(roster);
    const battlefieldObstacles =
      dungeon.difficulty === 'tutorial'
        ? Object.freeze([])
        : pulseglassTeamBattlefieldObstaclesFor(battlefield);
    const seed = practiceBattleSeed(ctx);
    const battleId = `${command.key}:dungeon:${dungeon.key}:floor:${floorDefinition.ordinal}`;
    let result: ReturnType<typeof resolveDeterministicTeamBattle>;
    try {
      result = resolveDeterministicTeamBattle({
        battleId,
        seed,
        rulesetVersion: DUNGEON_RULESET_VERSION,
        mode: 'pve',
        teams,
        rules: pulseglassBalancedTeamCombatRules,
        balance: pulseglassCombatRuleset.balance,
        techniques: pulseglassTeamCombatSlice.techniques,
        statuses: pulseglassTeamCombatSlice.statuses,
        combatants: roster,
        battlefield,
        obstacles: battlefieldObstacles,
      });
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }

    const persistedRoster: readonly PersistedTeamCombatantInput[] = Object.freeze([
      ...playerEntries.map((entry) =>
        Object.freeze({
          snapshot: entry.snapshot,
          petId: entry.currentPet.id,
          speciesKey: entry.currentPet.speciesKey,
          controller: 'player' as const,
          ownerId: currentPlayer.id.toString(),
          ordinal: entry.ordinal,
        }),
      ),
      ...enemyEntries.map((entry) =>
        Object.freeze({
          snapshot: entry.snapshot,
          speciesKey: entry.enemy.speciesKey,
          controller: 'computer' as const,
          ownerId: enemyOwnerId,
          ordinal: entry.ordinal,
        }),
      ),
    ]);
    persistResolvedTeamBattle(ctx, {
      battleId,
      commandId,
      createdByPlayer: currentPlayer,
      mode: 'pve',
      encounterKey: `${dungeon.key}.floor.${floorDefinition.ordinal}`,
      encounterDisplayName: `${dungeon.displayName} · Floor ${floorDefinition.ordinal}: ${floorDefinition.displayName}`,
      teams,
      roster: persistedRoster,
      participants: Object.freeze([
        Object.freeze({ player: currentPlayer, side: 'alpha' as const, role: 'owner' as const }),
      ]),
      battlefield,
      obstacles: battlefieldObstacles,
      result,
    });

    const won = result.winnerSide === 'alpha';
    let resolution: ReturnType<typeof resolveDungeonAttemptAfterFloor>;
    try {
      resolution = resolveDungeonAttemptAfterFloor(
        dungeon,
        {
          attemptNumber: progress.attemptNumber,
          nextFloorOrdinal: progress.nextFloorOrdinal,
          highestFloorCompleted: progress.highestFloorCompleted,
          clearCount: progress.clearCount,
          firstClearCompleted: progress.firstClearCompleted,
        },
        floorDefinition.ordinal,
        won,
      );
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }
    const rebuildReadyAt = resolution.completed
      ? Timestamp.fromDate(
          new Date(Number(ctx.timestamp.toMillis()) + dungeon.rebuildSeconds * 1000),
        )
      : undefined;
    ctx.db.playerDungeonProgress.id.update({
      ...progress,
      status: resolution.completed ? 'rebuilding' : resolution.won ? 'in_progress' : 'ready',
      attemptNumber: resolution.attemptNumber,
      nextFloorOrdinal: resolution.nextFloorOrdinal,
      highestFloorCompleted: resolution.highestFloorCompleted,
      clearCount: resolution.clearCount,
      firstClearCompleted: resolution.firstClearCompleted,
      rebuildReadyAt,
      lastBattleId: battleId,
      updatedAt: ctx.timestamp,
      contentRelease: DUNGEON_CONTENT_RELEASE,
      rulesetVersion: DUNGEON_RULESET_VERSION,
    });
    ctx.db.dungeonFloorResult.insert({
      id: `${battleId}:floor-result`,
      playerId: currentPlayer.id,
      dungeonKey: dungeon.key,
      dungeonDisplayName: dungeon.displayName,
      attemptNumber: progress.attemptNumber,
      floorOrdinal: floorDefinition.ordinal,
      floorDisplayName: floorDefinition.displayName,
      battleId,
      won: resolution.won,
      dungeonCompleted: resolution.completed,
      progressReset: resolution.reset,
      occurredAt: ctx.timestamp,
      contentRelease: DUNGEON_CONTENT_RELEASE,
      rulesetVersion: DUNGEON_RULESET_VERSION,
    });
    if (resolution.completed) {
      const reward = dungeonRewardForClear(dungeon, progress.firstClearCompleted);
      awardDungeonRewards(
        ctx,
        currentPlayer,
        dungeon,
        reward,
        resolution.clearCount,
        !progress.firstClearCompleted,
        battleId,
        playerEntries,
      );
    }

    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'start_dungeon_floor',
      battleId,
    );
  },
);

export const createTeamBattleChallenge = spacetimedb.reducer(
  {
    commandId: t.string(),
    opponentUsername: t.string(),
    petIds: t.array(t.uuid()),
    tacticKey: t.string(),
    deploymentSlots: t.array(t.string()),
  },
  (ctx, { commandId, opponentUsername, petIds, tacticKey, deploymentSlots }) => {
    const challenger = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      challenger,
      commandId,
      'create_team_battle_challenge',
    );
    if (command.duplicate) return;

    const normalizedOpponentUsername = opponentUsername.trim().toLowerCase();
    if (!normalizedOpponentUsername) {
      reducerError('combat.team.challenge_opponent_required', 'Enter an opponent username');
    }
    const opponent = ctx.db.player.username.find(normalizedOpponentUsername);
    if (!opponent || opponent.status !== 'active') {
      reducerError('combat.team.challenge_opponent_not_found', 'That active player was not found');
    }
    if (opponent.id.toString() === challenger.id.toString()) {
      reducerError('combat.team.challenge_self', 'You cannot challenge your own account');
    }
    for (const existing of ctx.db.teamBattleChallenge.challengerPlayerId.filter(challenger.id)) {
      if (
        existing.opponentPlayerId.toString() === opponent.id.toString() &&
        existing.status === 'offered' &&
        existing.expiresAt.toMillis() > ctx.timestamp.toMillis()
      ) {
        reducerError(
          'combat.team.challenge_already_offered',
          'An active challenge to this player already exists',
        );
      }
    }

    const challengerTacticKey = requireTeamTacticKey(tacticKey);
    const challengerEntries = preparePlayerTeamEntries(
      ctx,
      challenger,
      petIds,
      'alpha',
      challengerTacticKey,
      deploymentSlots,
      'pvp',
    );
    const challengeId = `${command.key}:team-pvp-challenge`;
    const expiresAt = Timestamp.fromDate(
      new Date(Number(ctx.timestamp.toMillis()) + 10 * 60 * 1000),
    );
    ctx.db.teamBattleChallenge.insert({
      id: challengeId,
      challengerPlayerId: challenger.id,
      opponentPlayerId: opponent.id,
      challengerUsername: challenger.username,
      challengerDisplayName: challenger.displayName,
      opponentUsername: opponent.username,
      opponentDisplayName: opponent.displayName,
      status: 'offered',
      challengerPetIdsJson: JSON.stringify(
        challengerEntries.map((entry) => entry.currentPet.id.toString()),
      ),
      challengerRosterJson: JSON.stringify(challengerEntries.map((entry) => entry.snapshot)),
      challengerCombatantCount: challengerEntries.length,
      opponentPetIdsJson: undefined,
      opponentRosterJson: undefined,
      opponentCombatantCount: 0,
      battleId: undefined,
      createdAt: ctx.timestamp,
      expiresAt,
      respondedAt: undefined,
      contentRelease: pulseglassSharedTeamEffectCatalog.contentRelease,
      rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
    });
    recordProcessedCommand(
      ctx,
      challenger,
      command.key,
      commandId,
      'create_team_battle_challenge',
      challengeId,
    );
  },
);

export const respondTeamBattleChallenge = spacetimedb.reducer(
  {
    commandId: t.string(),
    challengeId: t.string(),
    accept: t.bool(),
    petIds: t.array(t.uuid()),
    tacticKey: t.string(),
    deploymentSlots: t.array(t.string()),
  },
  (ctx, { commandId, challengeId, accept, petIds, tacticKey, deploymentSlots }) => {
    const opponent = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      opponent,
      commandId,
      'respond_team_battle_challenge',
    );
    if (command.duplicate) return;

    const challenge = ctx.db.teamBattleChallenge.id.find(challengeId.trim());
    if (!challenge) {
      reducerError('combat.team.challenge_not_found', 'The team challenge no longer exists');
    }
    if (challenge.opponentPlayerId.toString() !== opponent.id.toString()) {
      reducerError('combat.team.challenge_forbidden', 'Only the challenged player may respond');
    }
    if (challenge.status !== 'offered') {
      reducerError('combat.team.challenge_closed', 'The team challenge is already closed');
    }
    if (challenge.expiresAt.toMillis() <= ctx.timestamp.toMillis()) {
      reducerError('combat.team.challenge_expired', 'The team challenge has expired');
    }

    if (!accept) {
      ctx.db.teamBattleChallenge.id.update({
        ...challenge,
        status: 'declined',
        respondedAt: ctx.timestamp,
      });
      recordProcessedCommand(
        ctx,
        opponent,
        command.key,
        commandId,
        'respond_team_battle_challenge',
        challenge.id,
      );
      return;
    }

    const challenger = ctx.db.player.id.find(challenge.challengerPlayerId);
    if (!challenger || challenger.status !== 'active') {
      reducerError('combat.team.challenge_challenger_unavailable', 'The challenger is unavailable');
    }
    const challengerPetIds = parseTeamPetIds(challenge.challengerPetIdsJson);
    const storedChallengerRoster = parseTeamRosterSnapshot(challenge.challengerRosterJson);
    const challengerTacticKey = tacticFromStoredTeamRoster(storedChallengerRoster);
    const challengerDeploymentSlots = deploymentSlotsFromStoredTeamRoster(
      challengerPetIds,
      storedChallengerRoster,
    );
    const challengerTargetPreferenceOverrides = targetPreferenceOverridesFromStoredTeamRoster(
      challengerPetIds,
      storedChallengerRoster,
    );
    const challengerEntries = preparePlayerTeamEntries(
      ctx,
      challenger,
      challengerPetIds,
      'alpha',
      challengerTacticKey,
      challengerDeploymentSlots,
      'pvp',
      challengerTargetPreferenceOverrides,
    );
    if (
      !storedTeamRosterMatches(
        storedChallengerRoster,
        challengerEntries.map((entry) => entry.snapshot),
      )
    ) {
      reducerError(
        'combat.team.challenge_roster_changed',
        'The challenger roster changed after the challenge was created',
      );
    }
    const opponentTacticKey = requireTeamTacticKey(tacticKey);
    const opponentEntries = preparePlayerTeamEntries(
      ctx,
      opponent,
      petIds,
      'beta',
      opponentTacticKey,
      deploymentSlots,
      'pvp',
    );

    const teams = Object.freeze([
      Object.freeze({
        side: 'alpha' as const,
        controller: 'player' as const,
        ownerId: challenger.id.toString(),
        tacticKey: challengerTacticKey,
      }),
      Object.freeze({
        side: 'beta' as const,
        controller: 'player' as const,
        ownerId: opponent.id.toString(),
        tacticKey: opponentTacticKey,
      }),
    ] as const);
    const roster = Object.freeze([
      ...challengerEntries.map((entry) => entry.snapshot),
      ...opponentEntries.map((entry) => entry.snapshot),
    ]);
    const battlefield = teamBattlefieldForRoster(roster);
    const battlefieldObstacles = pulseglassTeamBattlefieldObstaclesFor(battlefield);
    const seed = practiceBattleSeed(ctx);
    const battleId = `${challenge.id}:battle`;
    let result: ReturnType<typeof resolveDeterministicTeamBattle>;
    try {
      result = resolveDeterministicTeamBattle({
        battleId,
        seed,
        rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
        mode: 'pvp',
        teams,
        rules: pulseglassBalancedTeamCombatRules,
        balance: pulseglassCombatRuleset.balance,
        techniques: pulseglassTeamCombatSlice.techniques,
        statuses: pulseglassTeamCombatSlice.statuses,
        combatants: roster,
        battlefield,
        obstacles: battlefieldObstacles,
      });
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }

    persistResolvedTeamBattle(ctx, {
      battleId,
      commandId,
      createdByPlayer: challenger,
      mode: 'pvp',
      encounterKey: 'encounter.team.player_challenge',
      encounterDisplayName: `${challenger.displayName} vs ${opponent.displayName}`,
      teams,
      battlefield,
      obstacles: battlefieldObstacles,
      roster: [
        ...challengerEntries.map((entry) => ({
          snapshot: entry.snapshot,
          petId: entry.currentPet.id,
          speciesKey: entry.currentPet.speciesKey,
          controller: 'player' as const,
          ownerId: challenger.id.toString(),
          ordinal: entry.ordinal,
        })),
        ...opponentEntries.map((entry) => ({
          snapshot: entry.snapshot,
          petId: entry.currentPet.id,
          speciesKey: entry.currentPet.speciesKey,
          controller: 'player' as const,
          ownerId: opponent.id.toString(),
          ordinal: entry.ordinal,
        })),
      ],
      participants: [
        { player: challenger, side: 'alpha', role: 'owner' },
        { player: opponent, side: 'beta', role: 'opponent' },
      ],
      result,
    });
    ctx.db.teamBattleChallenge.id.update({
      ...challenge,
      status: 'resolved',
      opponentPetIdsJson: JSON.stringify(
        opponentEntries.map((entry) => entry.currentPet.id.toString()),
      ),
      opponentRosterJson: JSON.stringify(opponentEntries.map((entry) => entry.snapshot)),
      opponentCombatantCount: opponentEntries.length,
      battleId,
      respondedAt: ctx.timestamp,
    });
    recordProcessedCommand(
      ctx,
      opponent,
      command.key,
      commandId,
      'respond_team_battle_challenge',
      battleId,
    );
  },
);

export const cancelTeamBattleChallenge = spacetimedb.reducer(
  { commandId: t.string(), challengeId: t.string() },
  (ctx, { commandId, challengeId }) => {
    const challenger = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      challenger,
      commandId,
      'cancel_team_battle_challenge',
    );
    if (command.duplicate) return;
    const challenge = ctx.db.teamBattleChallenge.id.find(challengeId.trim());
    if (!challenge) {
      reducerError('combat.team.challenge_not_found', 'The team challenge no longer exists');
    }
    if (challenge.challengerPlayerId.toString() !== challenger.id.toString()) {
      reducerError(
        'combat.team.challenge_forbidden',
        'Only the challenger may cancel this challenge',
      );
    }
    if (
      challenge.status !== 'offered' ||
      challenge.expiresAt.toMillis() <= ctx.timestamp.toMillis()
    ) {
      reducerError('combat.team.challenge_closed', 'The team challenge is already closed');
    }
    ctx.db.teamBattleChallenge.id.update({
      ...challenge,
      status: 'cancelled',
      respondedAt: ctx.timestamp,
    });
    recordProcessedCommand(
      ctx,
      challenger,
      command.key,
      commandId,
      'cancel_team_battle_challenge',
      challenge.id,
    );
  },
);

export const evolvePartner = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid(), routeKey: t.string() },
  (ctx, { commandId, petId, routeKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'evolve_partner');
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    if (evolutionGrowthFormForSpecies(currentPet.speciesKey)?.enabled) {
      reducerError(
        'evolution.automatic_only',
        'This form resolves its evolution automatically when the active growth window closes',
      );
    }
    if (currentPet.speciesKey === blinkseedPollenPolicy.fromSpeciesKey) {
      if (routeKey !== blinkseedPollenPolicy.routeKey) {
        reducerError('evolution.route.unknown', 'The requested evolution route is not available');
      }
      const evaluation = blinkseedPollenEvaluation(ctx, currentPlayer, currentPet);
      const blocker = evaluation.blockers[0];
      if (blocker) {
        const messages: Record<string, string> = {
          'evolution.route.not_mature': 'The partner has not reached the required stage maturity',
          'evolution.route.acknowledgement_missing': 'The original acknowledgement loop is missing',
          'evolution.route.partner_unavailable':
            'The partner must remain in a raising slot to evolve',
        };
        reducerError(
          blocker.failureCode,
          messages[blocker.failureCode] ?? 'Evolution requirements failed',
        );
      }
      applyAutomaticBlinkseedTransition(ctx, currentPlayer, currentPet, ctx.timestamp, command.key);
      ensureAutomaticLibraryMilestones(
        ctx,
        ctx.db.player.id.find(currentPlayer.id) ?? currentPlayer,
      );
      recordProcessedCommand(
        ctx,
        currentPlayer,
        command.key,
        commandId,
        'evolve_partner',
        currentPet.id.toString(),
      );
      return;
    }
    let policy:
      | typeof blinkseedPollenPolicy
      | typeof pollenCinderlynPolicy
      | typeof pollenMirebitPolicy
      | ChampionEvolutionPolicy
      | UltimateEvolutionPolicy;
    let evolutionDecision:
      | ChampionRouteEvaluationResult
      | UltimateRouteEvaluationResult
      | KernoxRouteEvaluationResult
      | HearthloomRouteEvaluationResult
      | null = null;
    if (currentPet.speciesKey === blinkseedPollenPolicy.fromSpeciesKey) {
      if (routeKey !== blinkseedPollenPolicy.routeKey) {
        reducerError('evolution.route.unknown', 'The requested evolution route is not available');
      }
      const evaluation = blinkseedPollenEvaluation(ctx, currentPlayer, currentPet);
      const blocker = evaluation.blockers[0];
      if (blocker) {
        const messages: Record<string, string> = {
          'evolution.route.not_mature': 'The partner has not reached the required stage maturity',
          'evolution.route.acknowledgement_missing': 'The original acknowledgement loop is missing',
          'evolution.route.partner_unavailable': 'The partner must remain active to evolve',
        };
        reducerError(
          blocker.failureCode,
          messages[blocker.failureCode] ?? 'Evolution requirements failed',
        );
      }
      policy = blinkseedPollenPolicy;
    } else if (currentPet.speciesKey === pollenCinderlynPolicy.fromSpeciesKey) {
      if (!pollenRookiePolicyForRoute(routeKey)) {
        reducerError('evolution.route.unknown', 'The requested evolution route is not available');
      }
      preparePartnerCareCalls(ctx, currentPlayer, currentPet, 'migration_backfill');
      const result = pollenRookieEvaluation(
        ctx.db,
        currentPlayer,
        currentPet,
        Number(ctx.timestamp.toMillis()),
      );
      const selected = result.selection.selected;
      if (!selected) {
        const blocker = result.selection.entries.flatMap((entry) => entry.evaluation.blockers)[0];
        if (blocker) {
          reducerError(
            blocker.failureCode,
            blocker.failureCode === 'evolution.route.not_mature'
              ? 'Pollen has not reached Rookie maturity'
              : 'The partner must remain active to evolve',
          );
        }
        reducerError(
          'evolution.route.resonance_incomplete',
          'No Rookie route has reached stable resonance yet',
        );
      }
      if (routeKey !== selected.routeKey) {
        reducerError(
          'evolution.route.selection_mismatch',
          'The requested route no longer matches the authoritative Rookie selection',
        );
      }
      const selectedPolicy = pollenRookiePolicyForRoute(selected.routeKey);
      if (!selectedPolicy) throw new Error(`rookie_route.policy_missing: ${selected.routeKey}`);
      policy = selectedPolicy;
    } else if (
      currentPet.speciesKey === cinderlynRampartuskPolicy.fromSpeciesKey ||
      currentPet.speciesKey === mirebitPatchmirePolicy.fromSpeciesKey
    ) {
      const requestedPolicy = championPolicyForRoute(routeKey);
      if (!requestedPolicy || requestedPolicy.fromSpeciesKey !== currentPet.speciesKey) {
        reducerError('evolution.route.unknown', 'The requested Champion route is not available');
      }
      reconcilePartnerHealthState(ctx, currentPlayer, currentPet);
      const result = rookieChampionEvaluation(
        ctx.db,
        currentPlayer,
        currentPet,
        Number(ctx.timestamp.toMillis()),
      );
      const requested = result.candidates.find(
        (candidate) => candidate.policy.routeKey === routeKey,
      );
      if (!requested) {
        reducerError('evolution.route.unknown', 'The requested Champion route is not available');
      }
      if (!result.selected) {
        const blocker = requested.evaluation.blockers[0];
        if (!blocker) {
          reducerError(
            'evolution.route.resonance_incomplete',
            `${requested.policy.targetDisplayName} resonance has not stabilized yet`,
          );
        }
        const messages: Record<string, string> = {
          'evolution.route.not_mature': 'The Rookie partner has not reached Champion maturity',
          'evolution.route.partner_unavailable':
            'The Rookie partner must be raised and focused to evolve',
          'evolution.route.level_incomplete': 'The partner has not reached the required level',
          'evolution.route.practice_incomplete':
            'The partner needs more completed Signal Calibration practices',
          'evolution.route.training_incomplete':
            requested.policy.routeKey === mirebitTidecoilPolicy.routeKey
              ? 'Mirebit needs more Pressure Endurance training'
              : requested.policy.routeKey === mirebitSkyribbonPolicy.routeKey
                ? 'Mirebit needs more Crosswind Balance training'
                : requested.policy.routeKey === cinderlynGravemawPolicy.routeKey
                  ? 'Cinderlyn needs more Controlled Impact training'
                  : requested.policy.routeKey === cinderlynVeilwingPolicy.routeKey ||
                      requested.policy.routeKey === mirebitVeilwingPolicy.routeKey
                    ? 'The partner needs more Threat Identification training'
                    : requested.policy.routeKey === cinderlynKilnkinPolicy.routeKey ||
                        requested.policy.routeKey === mirebitKilnkinPolicy.routeKey
                      ? 'The partner needs more Rhythm Vent training'
                      : 'The partner needs more Guardian Intercept training',
          'evolution.route.identity_incomplete':
            requested.policy.routeKey === mirebitSkyribbonPolicy.routeKey
              ? 'Mirebit needs stronger calm curiosity before this route can stabilize'
              : requested.policy.routeKey === cinderlynGravemawPolicy.routeKey
                ? 'Cinderlyn needs stronger power expression before this route can stabilize'
                : requested.policy.routeKey === cinderlynKilnkinPolicy.routeKey ||
                    requested.policy.routeKey === mirebitKilnkinPolicy.routeKey
                  ? 'The partner needs stronger energetic expression before this route can stabilize'
                  : 'The partner needs stronger protective restraint before this route can stabilize',
          'evolution.route.care_incomplete':
            requested.policy.routeKey === mirebitSkyribbonPolicy.routeKey
              ? 'Mirebit needs more confirmed Light Explorer Meals before this route can stabilize'
              : 'Cinderlyn needs more confirmed Dense Training Rations before this route can stabilize',
          'evolution.route.care_state_incomplete':
            requested.policy.routeKey === mirebitSkyribbonPolicy.routeKey
              ? 'Mirebit needs a lighter controlled-satiety state before this route can stabilize'
              : 'Cinderlyn needs a stronger stored-satiety state before this route can stabilize',
          'evolution.route.environment_incomplete':
            requested.policy.routeKey === mirebitSkyribbonPolicy.routeKey
              ? 'Mirebit needs more open-air current exposure before this route can stabilize'
              : requested.policy.routeKey === cinderlynKilnkinPolicy.routeKey ||
                  requested.policy.routeKey === mirebitKilnkinPolicy.routeKey
                ? 'The partner needs stronger warmth affinity before this route can stabilize'
                : 'Mirebit needs stronger aquatic affinity before this route can stabilize',
          'evolution.route.health_blocked':
            'The partner must return to a healthy persistent state before evolving',
          'evolution.route.higher_priority_ready':
            'A stable higher-priority Champion route is already ready',
          'evolution.route.recovery_signal_missing':
            'Patchmire requires genuine recovery, unsuitable pressure, or adaptive resilience',
        };
        reducerError(
          blocker!.failureCode,
          messages[blocker!.failureCode] ?? 'Champion evolution requirements failed',
        );
      }
      if (routeKey !== result.selected.policy.routeKey) {
        const priorityBlocker = requested.evaluation.blockers.find(
          (blocker) => blocker.failureCode === 'evolution.route.higher_priority_ready',
        );
        if (priorityBlocker) {
          reducerError(
            priorityBlocker.failureCode,
            'A stable higher-priority Champion route is already ready',
          );
        }
        reducerError(
          'evolution.route.selection_mismatch',
          'The requested route no longer matches the authoritative Champion selection',
        );
      }
      evolutionDecision = result.selected;
      policy = result.selected.policy;
    } else if (bastioraRouteForSource(currentPet.speciesKey)) {
      const requestedRoute = bastioraRouteForRoute(routeKey);
      if (!requestedRoute || requestedRoute.policy.fromSpeciesKey !== currentPet.speciesKey) {
        reducerError('evolution.route.unknown', 'The requested Ultimate route is not available');
      }
      reconcilePartnerHealthState(ctx, currentPlayer, currentPet);
      const result = bastioraEvaluation(
        ctx.db,
        currentPlayer,
        currentPet,
        Number(ctx.timestamp.toMillis()),
      );
      if (!result.evaluation.ready) {
        const blocker = result.evaluation.blockers[0];
        if (!blocker) {
          reducerError(
            'evolution.route.resonance_incomplete',
            'Bastiora resonance has not stabilized yet',
          );
        }
        const messages: Record<string, string> = {
          'evolution.route.not_mature': 'The Champion partner has not reached Ultimate maturity',
          'evolution.route.partner_unavailable':
            'The Champion partner must be raised and focused to evolve',
          'evolution.route.level_incomplete':
            'The Champion partner has not reached maximum foundation level',
          'evolution.route.practice_incomplete':
            'The Champion partner needs more completed Signal Calibration practices',
          'evolution.route.training_incomplete':
            'The Champion partner needs more Perimeter Coordination training',
          'evolution.route.combat_mastery_incomplete':
            'The Champion partner needs more proven use of its route-defining techniques',
          'evolution.route.environment_incomplete':
            'The Champion partner needs more settlement evacuation corridor experience',
          'evolution.route.bond_incomplete':
            'The Champion partner needs a stronger protective bond before this doctrine can stabilize',
          'evolution.route.health_blocked':
            'The Champion partner must return to a healthy persistent state before evolving',
        };
        reducerError(
          blocker!.failureCode,
          messages[blocker!.failureCode] ?? 'Ultimate evolution requirements failed',
        );
      }
      evolutionDecision = result;
      policy = result.policy;
    } else if (kernoxRouteForSource(currentPet.speciesKey)) {
      const requestedRoute = kernoxRouteForRoute(routeKey);
      if (!requestedRoute || requestedRoute.policy.fromSpeciesKey !== currentPet.speciesKey) {
        reducerError('evolution.route.unknown', 'The requested Ultimate route is not available');
      }
      reconcilePartnerHealthState(ctx, currentPlayer, currentPet);
      const result = kernoxEvaluation(
        ctx.db,
        currentPlayer,
        currentPet,
        Number(ctx.timestamp.toMillis()),
      );
      if (!result.evaluation.ready) {
        const blocker = result.evaluation.blockers[0];
        if (!blocker) {
          reducerError(
            'evolution.route.resonance_incomplete',
            'Kernox resonance has not stabilized yet',
          );
        }
        const messages: Record<string, string> = {
          'evolution.route.not_mature': 'The Champion partner has not reached Ultimate maturity',
          'evolution.route.partner_unavailable':
            'The Champion partner must be raised and focused to evolve',
          'evolution.route.level_incomplete':
            'The Champion partner has not reached maximum foundation level',
          'evolution.route.practice_incomplete':
            'The Champion partner needs more completed Signal Calibration practices',
          'evolution.route.training_incomplete':
            'The Champion partner needs more Precision Release training',
          'evolution.route.sequence_mastery_incomplete':
            'The Champion partner needs more battles using both route-defining techniques',
          'evolution.route.combat_mastery_incomplete':
            'The Champion partner needs more proven use of its route-defining techniques',
          'evolution.route.environment_incomplete':
            'The Champion partner needs more three-core workshop calibration experience',
          'evolution.route.bond_incomplete':
            'The Champion partner needs a stronger judgment bond before this doctrine can stabilize',
          'evolution.route.health_blocked':
            'The Champion partner must return to a healthy persistent state before evolving',
        };
        reducerError(
          blocker!.failureCode,
          messages[blocker!.failureCode] ?? 'Ultimate evolution requirements failed',
        );
      }
      evolutionDecision = result;
      policy = result.policy;
    } else if (hearthloomRouteForSource(currentPet.speciesKey)) {
      const requestedPolicy = hearthloomRouteForRoute(routeKey);
      if (!requestedPolicy || requestedPolicy.fromSpeciesKey !== currentPet.speciesKey) {
        reducerError('evolution.route.unknown', 'The requested Ultimate route is not available');
      }
      reconcilePartnerHealthState(ctx, currentPlayer, currentPet);
      const result = hearthloomEvaluation(
        ctx.db,
        currentPlayer,
        currentPet,
        Number(ctx.timestamp.toMillis()),
      );
      if (!result.evaluation.ready) {
        const blocker = result.evaluation.blockers[0];
        if (!blocker) {
          reducerError(
            'evolution.route.resonance_incomplete',
            'Hearthloom resonance has not stabilized yet',
          );
        }
        const messages: Record<string, string> = {
          'evolution.route.not_mature': 'Patchmire has not reached Ultimate maturity',
          'evolution.route.partner_unavailable':
            'Patchmire must remain active and focused to become a sanctuary',
          'evolution.route.level_incomplete':
            'Patchmire has not reached maximum foundation development',
          'evolution.route.practice_incomplete':
            'Patchmire needs more completed support practice battles',
          'evolution.route.training_incomplete':
            'Patchmire needs more Restorative Weaving training',
          'evolution.route.support_mastery_incomplete':
            'Patchmire needs more proven use of recovery-oriented techniques',
          'evolution.route.environment_incomplete':
            'Patchmire needs more community repair project experience',
          'evolution.route.recovery_memory_incomplete':
            'Patchmire needs a genuine remembered recovery before it can shelter others',
          'evolution.route.bond_incomplete':
            'Patchmire needs a closer support bond before this doctrine can stabilize',
          'evolution.route.care_state_incomplete':
            'Patchmire needs balanced internal care instead of repairing only its surroundings',
          'evolution.route.health_blocked':
            'Patchmire must return to a healthy persistent state before evolving',
        };
        reducerError(
          blocker!.failureCode,
          messages[blocker!.failureCode] ?? 'Hearthloom evolution requirements failed',
        );
      }
      evolutionDecision = result;
      policy = result.policy;
    } else {
      reducerError('evolution.route.source_mismatch', 'The active partner cannot use this route');
    }

    const currentCare = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
    if (evolutionDecision) {
      recordPartnerEvolutionDecision(
        ctx,
        currentPlayer,
        currentPet,
        command.key,
        commandId,
        evolutionDecision.evaluation,
        evolutionDecision.metrics,
        evolutionDecision.policy,
      );
    }
    closeCurrentFormAndEnterEvolution(ctx, currentPlayer, currentPet, policy);
    const evolvedPet = ctx.db.pet.id.update({
      ...currentPet,
      speciesKey: policy.targetSpeciesKey,
      stage: policy.targetStage,
      contentRelease: policy.contentRelease,
      rulesetVersion: policy.rulesetVersion,
      lastStateAt: ctx.timestamp,
      stateRevision: currentPet.stateRevision + 1,
      satietyMilli: currentCare.snapshot.satiety,
      energyMilli: currentCare.snapshot.energy,
      hygieneMilli: currentCare.snapshot.hygiene,
      moodMilli: currentCare.snapshot.mood,
      satietyRemainder: currentCare.remainders.satiety,
      energyRemainder: currentCare.remainders.energy,
      hygieneRemainder: currentCare.remainders.hygiene,
      moodRemainder: currentCare.remainders.mood,
      asleep: currentCare.snapshot.asleep,
    });
    updateFreezeBaselineForCurrentForm(ctx, currentPlayer, evolvedPet);
    const updatedPlayer = ctx.db.player.id.update({
      ...currentPlayer,
      tutorialStep: Math.max(
        currentPlayer.tutorialStep,
        policy.routeKey === blinkseedPollenPolicy.routeKey ? 4 : 5,
      ),
      updatedAt: ctx.timestamp,
      lastSeenAt: ctx.timestamp,
    });
    ensureAutomaticLibraryMilestones(ctx, updatedPlayer);
    recordBondEvent(ctx, currentPlayer, currentPet, commandId, 'bond.memory.evolution');
    ensurePartnerVPetState(ctx, currentPlayer, evolvedPet, 'evolution');
    ensurePartnerBattleRecord(ctx, currentPlayer, evolvedPet);
    preparePartnerCareCalls(ctx, currentPlayer, evolvedPet, 'evolution');
    ensurePartnerCombatState(ctx, currentPlayer, evolvedPet, 'evolution', policy.routeKey);
    selectRandomEventForFormTransition(
      ctx,
      currentPlayer,
      evolvedPet,
      command.key,
      'evolution.entered_form',
    );
    ensurePartnerEvolutionClock(ctx, currentPlayer, evolvedPet, 'evolution');
    refreshPartnerLifecycleRateAfterEvolution(ctx, currentPlayer, evolvedPet);
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'evolve_partner',
      currentPet.id.toString(),
    );
  },
);

export const resolveRandomEvent = spacetimedb.reducer(
  { commandId: t.string(), instanceId: t.string(), choiceKey: t.string() },
  (ctx, { commandId, instanceId, choiceKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'resolve_random_event');
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    let instance = ctx.db.randomEventInstance.id.find(instanceId);
    if (
      !instance ||
      instance.playerId.toString() !== currentPlayer.id.toString() ||
      instance.petId.toString() !== currentPet.id.toString()
    ) {
      reducerError('random_event.instance.not_found', 'The active random event could not be found');
    }
    const activeInstance = reconcileRandomEventExpiry(ctx, currentPlayer, currentPet);
    if (!activeInstance || activeInstance.id !== instance.id) {
      reducerError('random_event.instance.not_active', 'The random event is no longer active');
    }
    instance = activeInstance;
    if (instance.status === 'expired') {
      recordProcessedCommand(
        ctx,
        currentPlayer,
        command.key,
        commandId,
        'resolve_random_event',
        instance.id,
      );
      return;
    }
    try {
      const resolved = persistRandomEventLifecycle(
        ctx,
        instance,
        resolveRandomEventInstance({
          lifecycle: randomEventLifecycleFromRow(instance),
          legalChoiceKeys: randomEventChoicesForInstance(ctx, instance).map(
            (choice) => choice.choiceKey,
          ),
          requestedChoiceKey: choiceKey,
          nowMilliseconds: Number(ctx.timestamp.toMillis()),
        }),
      );
      applyResolvedRandomEventOutcomes(ctx, currentPlayer, currentPet, resolved);
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'resolve_random_event',
      instance.id,
    );
  },
);

export const dismissRandomEvent = spacetimedb.reducer(
  { commandId: t.string(), instanceId: t.string() },
  (ctx, { commandId, instanceId }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'dismiss_random_event');
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    const activeInstance = reconcileRandomEventExpiry(ctx, currentPlayer, currentPet);
    if (
      !activeInstance ||
      activeInstance.id !== instanceId ||
      activeInstance.playerId.toString() !== currentPlayer.id.toString()
    ) {
      reducerError('random_event.instance.not_active', 'The random event is no longer active');
    }
    applyResolvedRandomEventOutcomes(ctx, currentPlayer, currentPet, activeInstance);
    try {
      persistRandomEventLifecycle(
        ctx,
        activeInstance,
        dismissRandomEventInstance({
          lifecycle: randomEventLifecycleFromRow(activeInstance),
          nowMilliseconds: Number(ctx.timestamp.toMillis()),
        }),
      );
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'dismiss_random_event',
      activeInstance.id,
    );
  },
);

export const setTerrariumControl = spacetimedb.reducer(
  {
    commandId: t.string(),
    petId: t.uuid(),
    slotKey: t.string(),
    controlKey: t.option(t.string()),
  },
  (ctx, { commandId, petId, slotKey, controlKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'set_terrarium_control');
    if (command.duplicate) return;
    const currentPet = requireOwnedRaisingPet(ctx, currentPlayer, petId);
    const resolvedSlotKey = resolveTerrariumSlotKey(slotKey);
    const slot = pulseglassEnvironmentRuleset.terrarium.slots.find(
      (candidate) => candidate.key === resolvedSlotKey,
    );
    if (!slot) {
      reducerError('terrarium.slot_unknown', 'The requested terrarium control is unavailable');
    }

    const normalizedControlKey = controlKey?.trim().toLowerCase() || undefined;
    const control = normalizedControlKey
      ? pulseglassEnvironmentRuleset.terrarium.decorations.find(
          (candidate) => candidate.key === normalizedControlKey,
        )
      : undefined;
    if (normalizedControlKey && !control) {
      reducerError(
        'terrarium.decoration_unknown',
        'The requested terrarium control is unavailable',
      );
    }
    if (control && control.slot !== slot.key) {
      reducerError(
        'terrarium.slot_incompatible',
        'This control cannot be installed in the requested environmental slot',
      );
    }

    const currentState = ensurePartnerTerrariumState(ctx, currentPlayer, currentPet);
    const currentControlKey = terrariumDecorationKeyForSlot(currentState, slot.key);
    if (currentControlKey === normalizedControlKey) {
      recordProcessedCommand(
        ctx,
        currentPlayer,
        command.key,
        commandId,
        'set_terrarium_control',
        currentPet.id.toString(),
      );
      return;
    }

    persistTerrariumConfiguration(
      ctx,
      currentPlayer,
      currentPet,
      currentState,
      command.key,
      commandId,
      normalizedControlKey ? 'place' : 'remove',
      slot.key,
      normalizedControlKey,
    );
    if (control) {
      const exposureKey = firstEligibleTerrariumExposureKey(currentPet, control.exposureKeys);
      if (exposureKey) {
        const evidenceKey = `${currentPet.id.toString()}:terrarium:${currentFormSequence(ctx, currentPet)}:${control.key}`;
        recordEnvironmentExposure(
          ctx,
          currentPlayer,
          currentPet,
          evidenceKey,
          commandId,
          exposureKey,
          'habitat_interaction',
        );
        resolvePartnerCareCallForAction(
          ctx,
          currentPlayer,
          currentPet,
          commandId,
          'environment',
          exposureKey,
        );
      }
    }
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'set_terrarium_control',
      currentPet.id.toString(),
    );
  },
);

export const placeTerrariumDecoration = spacetimedb.reducer(
  {
    commandId: t.string(),
    petId: t.uuid(),
    slotKey: t.string(),
    decorationKey: t.string(),
  },
  (ctx, { commandId, petId, slotKey, decorationKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      currentPlayer,
      commandId,
      'place_terrarium_decoration',
    );
    if (command.duplicate) return;
    const currentPet = requireOwnedRaisingPet(ctx, currentPlayer, petId);
    const normalizedDecorationKey = decorationKey.trim().toLowerCase();
    const legacyReplacement =
      LEGACY_TERRARIUM_CONTROL_REPLACEMENTS[
        normalizedDecorationKey as keyof typeof LEGACY_TERRARIUM_CONTROL_REPLACEMENTS
      ];
    const resolvedSlotKey = legacyReplacement?.slot ?? resolveTerrariumSlotKey(slotKey);
    const resolvedDecorationKey = legacyReplacement?.key ?? normalizedDecorationKey;
    const slot = pulseglassEnvironmentRuleset.terrarium.slots.find(
      (candidate) => candidate.key === resolvedSlotKey,
    );
    if (!slot)
      reducerError('terrarium.slot_unknown', 'The requested terrarium slot is unavailable');
    const decoration = pulseglassEnvironmentRuleset.terrarium.decorations.find(
      (candidate) => candidate.key === resolvedDecorationKey,
    );
    if (!decoration) {
      reducerError(
        'terrarium.decoration_unknown',
        'The requested functional decoration is unavailable',
      );
    }
    if (decoration.slot !== slot.key) {
      reducerError(
        'terrarium.slot_incompatible',
        'This functional decoration cannot be installed in the requested slot',
      );
    }
    const currentState = ensurePartnerTerrariumState(ctx, currentPlayer, currentPet);
    if (terrariumDecorationKeyForSlot(currentState, slot.key) === decoration.key) {
      reducerError(
        'terrarium.decoration_already_installed',
        'This functional decoration is already installed',
      );
    }

    persistTerrariumConfiguration(
      ctx,
      currentPlayer,
      currentPet,
      currentState,
      command.key,
      commandId,
      'place',
      slot.key,
      decoration.key,
    );
    const exposureKey = firstEligibleTerrariumExposureKey(currentPet, decoration.exposureKeys);
    if (exposureKey) {
      const evidenceKey = `${currentPet.id.toString()}:terrarium:${currentFormSequence(ctx, currentPet)}:${decoration.key}`;
      recordEnvironmentExposure(
        ctx,
        currentPlayer,
        currentPet,
        evidenceKey,
        commandId,
        exposureKey,
        'habitat_interaction',
      );
      resolvePartnerCareCallForAction(
        ctx,
        currentPlayer,
        currentPet,
        commandId,
        'environment',
        exposureKey,
      );
    }
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'place_terrarium_decoration',
      currentPet.id.toString(),
    );
  },
);

export const removeTerrariumDecoration = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid(), slotKey: t.string() },
  (ctx, { commandId, petId, slotKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      currentPlayer,
      commandId,
      'remove_terrarium_decoration',
    );
    if (command.duplicate) return;
    const currentPet = requireOwnedRaisingPet(ctx, currentPlayer, petId);
    const resolvedSlotKey = resolveTerrariumSlotKey(slotKey);
    const slot = pulseglassEnvironmentRuleset.terrarium.slots.find(
      (candidate) => candidate.key === resolvedSlotKey,
    );
    if (!slot)
      reducerError('terrarium.slot_unknown', 'The requested terrarium slot is unavailable');
    const currentState = ensurePartnerTerrariumState(ctx, currentPlayer, currentPet);
    if (!terrariumDecorationKeyForSlot(currentState, slot.key)) {
      reducerError('terrarium.slot_empty', 'This terrarium slot is already empty');
    }
    persistTerrariumConfiguration(
      ctx,
      currentPlayer,
      currentPet,
      currentState,
      command.key,
      commandId,
      'remove',
      slot.key,
      undefined,
    );
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'remove_terrarium_decoration',
      currentPet.id.toString(),
    );
  },
);

export const setTerrariumBackground = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid(), backgroundKey: t.string() },
  (ctx, { commandId, petId, backgroundKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      currentPlayer,
      commandId,
      'set_terrarium_background',
    );
    if (command.duplicate) return;
    const currentPet = requireOwnedRaisingPet(ctx, currentPlayer, petId);
    const nextBackgroundKey = resolveTerrariumBackgroundKey(backgroundKey);
    const currentState = ensurePartnerTerrariumState(ctx, currentPlayer, currentPet);
    const currentBackgroundKey = currentState.backgroundKey ?? DEFAULT_TERRARIUM_BACKGROUND_KEY;
    if (currentBackgroundKey === nextBackgroundKey) {
      reducerError(
        'terrarium.background_already_selected',
        'This terrarium background is already selected',
      );
    }
    const nextRevision = currentState.stateRevision + 1;
    ctx.db.partnerTerrariumState.petId.update({
      ...currentState,
      stateRevision: nextRevision,
      backgroundKey: nextBackgroundKey,
      updatedAt: ctx.timestamp,
      contentRelease: pulseglassEnvironmentRuleset.contentRelease,
      rulesetVersion: pulseglassEnvironmentRuleset.rulesetVersion,
    });
    ctx.db.partnerTerrariumAppearanceEvent.insert({
      id: `${command.key}:terrarium-appearance`,
      petId: currentPet.id,
      playerId: currentPlayer.id,
      commandId: commandId.trim().toLowerCase(),
      backgroundKeyBefore: currentBackgroundKey,
      backgroundKeyAfter: nextBackgroundKey,
      stateRevisionBefore: currentState.stateRevision,
      stateRevisionAfter: nextRevision,
      occurredAt: ctx.timestamp,
      contentRelease: pulseglassEnvironmentRuleset.contentRelease,
      rulesetVersion: pulseglassEnvironmentRuleset.rulesetVersion,
    });
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'set_terrarium_background',
      currentPet.id.toString(),
    );
  },
);

export const interactWithEnvironment = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid(), exposureKey: t.string() },
  (ctx, { commandId, petId, exposureKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(
      ctx,
      currentPlayer,
      commandId,
      'interact_with_environment',
    );
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }

    const currentCare = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
    if (currentCare.snapshot.asleep) {
      reducerError('partner.asleep', 'Wake the partner before an environment interaction');
    }
    persistCurrentCare(ctx, currentPet, currentCare, 1);
    recordEnvironmentExposure(
      ctx,
      currentPlayer,
      currentPet,
      command.key,
      commandId,
      exposureKey,
      'habitat_interaction',
    );
    resolvePartnerCareCallForAction(
      ctx,
      currentPlayer,
      currentPet,
      commandId,
      'environment',
      exposureKey,
    );
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'interact_with_environment',
      currentPet.id.toString(),
    );
  },
);

export const feedPartner = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid(), foodKey: t.string() },
  (ctx, { commandId, petId, foodKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'feed_partner');
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    assertHealthActionAllowedForPet(ctx, currentPlayer, currentPet, 'feed');
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    const food = pulseglassCareRuleset.foods.find((candidate) => candidate.key === foodKey);
    if (!food) reducerError('care.food_unknown', 'The requested food is not available');

    const currentCare = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
    let nextSnapshot;
    try {
      nextSnapshot = applyCareAction(currentCare.snapshot, {
        satiety: food.satietyDelta,
        energy: food.energyDelta,
        hygiene: food.hygieneDelta,
        mood: food.moodDelta,
      });
    } catch (error) {
      careReducerError(error);
    }
    const updatedPet = persistCurrentCare(
      ctx,
      currentPet,
      { snapshot: nextSnapshot, remainders: currentCare.remainders },
      1,
    );
    recordCareEvidence(
      ctx,
      currentPlayer,
      currentPet,
      command.key,
      commandId,
      'feed',
      food.key,
      updatedPet.stateRevision,
    );
    applyFoodDigestion(ctx, currentPlayer, updatedPet, food.key);
    resolvePartnerCareCallForAction(ctx, currentPlayer, updatedPet, commandId, 'feed', food.key);
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'feed_partner',
      currentPet.id.toString(),
    );
  },
);

export const startTraining = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid(), programKey: t.string() },
  (ctx, { commandId, petId, programKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'start_training');
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    assertHealthActionAllowedForPet(ctx, currentPlayer, currentPet, 'train');
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    if (reconcileActiveTrainingSession(ctx, currentPet)) {
      reducerError('training.session_active', 'Finish the current training minigame first');
    }
    const program = requireTrainingProgram(programKey);
    if (program.intensity === 'extreme') {
      assertInjuryActionAllowedForPet(ctx, currentPlayer, currentPet, 'train_extreme');
    }
    const currentCare = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
    try {
      applyCareAction(currentCare.snapshot, {
        satiety: program.satietyDelta,
        energy: program.energyDelta,
        hygiene: program.hygieneDelta,
        mood: program.moodDelta,
      });
    } catch (error) {
      careReducerError(error);
    }
    const motionPattern =
      program.motionPatterns[
        ctx.random.integerInRange(0, Math.max(0, program.motionPatterns.length - 1))
      ];
    if (!motionPattern) {
      reducerError('training.motion_pattern_missing', 'The training program has no motion pattern');
    }
    const motionPlan = createTrainingMotionPlan({
      pattern: motionPattern,
      cycleDurationMilliseconds: program.cycleDurationMilliseconds,
      goodRadiusMilli: program.goodRadiusMilli,
      excellentRadiusMilli: program.excellentRadiusMilli,
      seed: ctx.random.integerInRange(1, 0x7fffffff),
    });
    const initialMotionFrame = evaluateTrainingMotionPlan(motionPlan, 0);
    const sessionId = command.key;
    ctx.db.trainingSession.insert({
      id: sessionId,
      playerId: currentPlayer.id,
      petId: currentPet.id,
      formSequence: currentFormSequence(ctx, currentPet),
      startCommandId: commandId.trim().toLowerCase(),
      completeCommandId: undefined,
      programKey: program.key,
      intensity: program.intensity,
      drillKey: selectTrainingDrillForPartner(ctx, currentPet, program),
      status: 'active',
      cycleDurationMilliseconds: program.cycleDurationMilliseconds,
      motionPattern,
      motionPlanJson: JSON.stringify(motionPlan),
      targetPositionMilli: initialMotionFrame.excellentCenterPositionMilli,
      excellentRadiusMilli: program.excellentRadiusMilli,
      goodRadiusMilli: program.goodRadiusMilli,
      startedAt: ctx.timestamp,
      expiresAt: Timestamp.fromDate(
        new Date(Number(ctx.timestamp.toMillis()) + program.sessionDurationSeconds * 1000),
      ),
      completedAt: undefined,
      stopElapsedMilliseconds: undefined,
      receivedElapsedMilliseconds: undefined,
      timingSkewMilliseconds: undefined,
      stopPositionMilli: undefined,
      goodCenterPositionMilli: undefined,
      excellentCenterPositionMilli: undefined,
      goodRadiusAtStopMilli: undefined,
      excellentRadiusAtStopMilli: undefined,
      scoreMilli: undefined,
      grade: undefined,
      progressUnits: 0,
      positiveEffectMultiplierMilli: 0,
      personalityMultiplierMilli: 0,
      riskConditionKey: program.riskConditionKey ?? undefined,
      riskChancePermille: 0,
      riskRollPermille: undefined,
      conditionApplied: false,
      stateRevisionBefore: currentPet.stateRevision,
      stateRevisionAfter: undefined,
      contentRelease: pulseglassCareRuleset.contentRelease,
      rulesetVersion: pulseglassCareRuleset.rulesetVersion,
    });
    recordProcessedCommand(ctx, currentPlayer, command.key, commandId, 'start_training', sessionId);
  },
);

export const completeTraining = spacetimedb.reducer(
  { commandId: t.string(), trainingSessionId: t.string(), stopElapsedMilliseconds: t.u32() },
  (ctx, { commandId, trainingSessionId, stopElapsedMilliseconds }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'complete_training');
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    assertHealthActionAllowedForPet(ctx, currentPlayer, currentPet, 'train');
    const activeSession = reconcileActiveTrainingSession(ctx, currentPet);
    if (
      !activeSession ||
      activeSession.id !== trainingSessionId ||
      activeSession.playerId.toString() !== currentPlayer.id.toString()
    ) {
      reducerError('training.session_not_active', 'The training minigame is no longer active');
    }
    const program = requireTrainingProgram(activeSession.programKey);
    if (program.intensity === 'extreme') {
      assertInjuryActionAllowedForPet(ctx, currentPlayer, currentPet, 'train_extreme');
    }
    const receivedElapsedMilliseconds = Math.max(
      0,
      Number(ctx.timestamp.toMillis() - activeSession.startedAt.toMillis()),
    );
    const sessionDurationMilliseconds = Number(
      activeSession.expiresAt.toMillis() - activeSession.startedAt.toMillis(),
    );
    let timingValidation;
    try {
      timingValidation = validateTrainingStopTiming({
        stopElapsedMilliseconds,
        receivedElapsedMilliseconds,
        sessionDurationMilliseconds,
        minimumInteractionMilliseconds: MINIMUM_TRAINING_INTERACTION_MILLISECONDS,
        futureToleranceMilliseconds: TRAINING_STOP_FUTURE_TOLERANCE_MILLISECONDS,
        maximumTransportDelayMilliseconds: TRAINING_STOP_MAX_TRANSPORT_DELAY_MILLISECONDS,
      });
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      throw error;
    }
    let result;
    try {
      const motionPlan = JSON.parse(activeSession.motionPlanJson) as TrainingMotionPlan;
      result = resolveTrainingMinigameAtElapsed(stopElapsedMilliseconds, motionPlan);
    } catch (error) {
      if (error instanceof DomainInvariantError) reducerError(error.code, error.message);
      if (error instanceof SyntaxError) {
        reducerError('training.motion_plan_invalid', 'The training motion plan is invalid');
      }
      throw error;
    }
    const outcome = program.outcomes.find((candidate) => candidate.grade === result.grade);
    if (!outcome) {
      reducerError('training.outcome_missing', 'The training result grade is not configured');
    }
    const currentCare = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
    const deltas = applyTrainingQuality(
      {
        satiety: program.satietyDelta,
        energy: program.energyDelta,
        hygiene: program.hygieneDelta,
        mood: program.moodDelta,
      },
      outcome.positiveEffectMultiplierMilli,
    );
    let nextSnapshot;
    try {
      nextSnapshot = applyCareAction(currentCare.snapshot, deltas);
    } catch (error) {
      careReducerError(error);
    }
    const updatedPet = persistCurrentCare(
      ctx,
      currentPet,
      { snapshot: nextSnapshot, remainders: currentCare.remainders },
      1,
    );
    recordPersonalityImpulse(
      ctx,
      currentPlayer,
      currentPet,
      command.key,
      commandId,
      'train',
      activeSession.drillKey,
      undefined,
      outcome.personalityMultiplierMilli,
    );
    recordCareEvidence(
      ctx,
      currentPlayer,
      currentPet,
      command.key,
      commandId,
      'train',
      program.key,
      updatedPet.stateRevision,
    );
    recordPartnerVPetTrainingCompletion(
      ctx,
      currentPlayer,
      currentPet,
      command.key,
      activeSession.id,
    );
    const risk = applyTrainingRiskCondition(
      ctx,
      currentPlayer,
      currentPet,
      command.key,
      commandId,
      activeSession.drillKey,
      program.riskConditionKey,
      outcome.conditionChancePermille,
    );
    ctx.db.trainingSession.id.update({
      ...activeSession,
      completeCommandId: commandId.trim().toLowerCase(),
      status: 'completed',
      completedAt: ctx.timestamp,
      stopElapsedMilliseconds: result.stopElapsedMilliseconds ?? stopElapsedMilliseconds,
      receivedElapsedMilliseconds,
      timingSkewMilliseconds: Math.min(0xffff, timingValidation.timingSkewMilliseconds),
      stopPositionMilli: result.stopPositionMilli,
      goodCenterPositionMilli: result.goodCenterPositionMilli,
      excellentCenterPositionMilli: result.excellentCenterPositionMilli,
      goodRadiusAtStopMilli: result.goodRadiusMilli,
      excellentRadiusAtStopMilli: result.excellentRadiusMilli,
      scoreMilli: result.scoreMilli,
      grade: result.grade,
      progressUnits: outcome.progressUnits,
      positiveEffectMultiplierMilli: outcome.positiveEffectMultiplierMilli,
      personalityMultiplierMilli: outcome.personalityMultiplierMilli,
      riskChancePermille: outcome.conditionChancePermille,
      riskRollPermille: risk.rollPermille ?? undefined,
      conditionApplied: risk.conditionApplied,
      stateRevisionAfter: updatedPet.stateRevision,
    });
    resolvePartnerCareCallForAction(
      ctx,
      currentPlayer,
      updatedPet,
      commandId,
      'train',
      program.key,
    );
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'complete_training',
      activeSession.id,
    );
  },
);

export const trainPartner = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid(), trainingKey: t.string() },
  (ctx, { commandId, petId, trainingKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'train_partner');
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    assertHealthActionAllowedForPet(ctx, currentPlayer, currentPet, 'train');
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    const training = pulseglassCareRuleset.trainingActivities.find(
      (candidate) => candidate.key === trainingKey,
    );
    if (!training) reducerError('care.training_unknown', 'The requested training is not available');
    if (training.key === 'training.overclock_sprint') {
      assertInjuryActionAllowedForPet(ctx, currentPlayer, currentPet, 'train_extreme');
    }

    const currentCare = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
    let nextSnapshot;
    try {
      nextSnapshot = applyCareAction(currentCare.snapshot, {
        satiety: training.satietyDelta,
        energy: training.energyDelta,
        hygiene: training.hygieneDelta,
        mood: training.moodDelta,
      });
    } catch (error) {
      careReducerError(error);
    }
    const updatedPet = persistCurrentCare(
      ctx,
      currentPet,
      { snapshot: nextSnapshot, remainders: currentCare.remainders },
      1,
    );
    recordPersonalityImpulse(
      ctx,
      currentPlayer,
      currentPet,
      command.key,
      commandId,
      'train',
      training.key,
    );
    recordCareEvidence(
      ctx,
      currentPlayer,
      currentPet,
      command.key,
      commandId,
      'train',
      training.key,
      updatedPet.stateRevision,
    );
    recordPartnerVPetTrainingCompletion(ctx, currentPlayer, currentPet, command.key, training.key);
    maybeApplyHealthConditionAfterCareAction(
      ctx,
      currentPlayer,
      currentPet,
      command.key,
      commandId,
      'train',
      training.key,
    );
    resolvePartnerCareCallForAction(
      ctx,
      currentPlayer,
      updatedPet,
      commandId,
      'train',
      training.key,
    );
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'train_partner',
      currentPet.id.toString(),
    );
  },
);

export const cleanPartner = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid() },
  (ctx, { commandId, petId }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'clean_partner');
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    assertHealthActionAllowedForPet(ctx, currentPlayer, currentPet, 'clean');
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    const currentCare = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
    let nextSnapshot;
    try {
      nextSnapshot = applyCleaning(
        currentCare.snapshot,
        pulseglassCareRuleset.cleaning.hygieneTarget,
        pulseglassCareRuleset.cleaning.moodDelta,
      );
    } catch (error) {
      careReducerError(error);
    }
    const updatedPet = persistCurrentCare(
      ctx,
      currentPet,
      { snapshot: nextSnapshot, remainders: currentCare.remainders },
      1,
    );
    cleanPartnerAndTerrariumWaste(ctx, currentPlayer, updatedPet, commandId);
    recordCareEvidence(
      ctx,
      currentPlayer,
      currentPet,
      command.key,
      commandId,
      'clean',
      null,
      updatedPet.stateRevision,
    );
    resolvePartnerCareCallForAction(ctx, currentPlayer, updatedPet, commandId, 'clean', null);
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'clean_partner',
      currentPet.id.toString(),
    );
  },
);

export const putPartnerToSleep = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid() },
  (ctx, { commandId, petId }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'put_partner_to_sleep');
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    assertHealthActionAllowedForPet(ctx, currentPlayer, currentPet, 'sleep');
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    const rest = reconcilePartnerRestState(ctx, currentPlayer, currentPet, 'early_rest_requested');
    if (rest.state !== 'awake') {
      reducerError('partner.already_asleep', 'The partner is already resting');
    }
    const now = Number(ctx.timestamp.toMillis());
    const window = resolvePartnerDailyRoutineWindow(
      ctx.db,
      currentPet,
      now,
      dailyRoutineForPlayer(ctx, currentPlayer),
    );
    const remainingUntilRest = window.nextRestAt - now;
    if (
      remainingUntilRest < 0 ||
      remainingUntilRest > pulseglassRestRuleset.earlySleepLeadMinutes * 60_000
    ) {
      reducerError(
        'routine.early_rest_unavailable',
        `Early rest is available during the final ${pulseglassRestRuleset.earlySleepLeadMinutes} minutes of the active window`,
      );
    }
    resolvePartnerCareCallForAction(
      ctx,
      currentPlayer,
      currentPet,
      commandId,
      'sleep',
      'routine.prepare_for_sleep',
    );
    const currentCare = calculateCurrentCare(ctx, currentPet, ctx.timestamp);
    let nextSnapshot;
    try {
      nextSnapshot = setPartnerSleepState(currentCare.snapshot, true);
    } catch (error) {
      careReducerError(error);
    }
    const updatedPet = persistCurrentCare(
      ctx,
      currentPet,
      { snapshot: nextSnapshot, remainders: currentCare.remainders },
      1,
    );
    const updatedRest = ctx.db.partnerRestState.petId.update({
      ...rest,
      state: 'early_rest',
      stateEnteredAt: ctx.timestamp,
      sleepStartedAt: ctx.timestamp,
      nextTransitionAt: Timestamp.fromDate(new Date(window.nextWakeAt)),
      scheduleRevision: rest.scheduleRevision + 1,
      updatedAt: ctx.timestamp,
    });
    recordPartnerRestTransition(
      ctx,
      currentPlayer,
      updatedPet,
      'early_rest_started',
      'awake',
      'early_rest',
      now,
      'player_command',
      updatedRest.scheduleRevision,
      window.nextWakeAt,
    );
    persistPartnerRestSchedule(ctx, currentPlayer, updatedPet, updatedRest);
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'put_partner_to_sleep',
      currentPet.id.toString(),
    );
  },
);

export const wakePartner = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid() },
  (ctx, { commandId, petId }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'wake_partner');
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    const rest = reconcilePartnerRestState(ctx, currentPlayer, currentPet, 'wake_requested');
    reducerError(
      rest.state === 'awake' ? 'partner.already_awake' : 'routine.automatic_wake',
      rest.state === 'awake'
        ? 'The partner is already awake'
        : `The partner will wake automatically at ${rest.nextTransitionAt.toDate().toISOString()}`,
    );
  },
);
