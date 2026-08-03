export const evolutionStages = [
  'Egg',
  'Fresh',
  'In-Training',
  'Rookie',
  'Champion',
  'Ultimate',
  'Mega',
] as const;

export type EvolutionStage = (typeof evolutionStages)[number];
export type ContentStatus = 'concept' | 'review' | 'approved' | 'production' | 'released';
export const combatBehaviorProfileKeys = [
  'balanced',
  'support',
  'guardian',
  'striker',
  'controller',
  'artillery',
  'skirmisher',
  'terrain_specialist',
  'bruiser',
  'setup_striker',
] as const;
export type CombatBehaviorProfileKey = (typeof combatBehaviorProfileKeys)[number];
export type LaunchAvailability = 'available' | 'hidden' | 'future';
export type RouteAvailability = 'launch' | 'hidden' | 'future';
export type RouteMethod =
  | 'standard'
  | 'care'
  | 'personality'
  | 'combat'
  | 'environment'
  | 'recovery'
  | 'fusion'
  | 'mode'
  | 'lateral'
  | 'awakening'
  | 'corruption';

export interface EvolutionNode {
  readonly key: string;
  readonly displayName: string;
  readonly stage: EvolutionStage;
  readonly alignment: string | null;
  readonly primaryRole: string | null;
  readonly secondaryRoles: readonly string[];
  readonly document: string;
  readonly assetDirectory: string;
  readonly launchAvailability: LaunchAvailability;
}

export interface EvolutionRoute {
  readonly key: string;
  readonly from: string;
  readonly to: string;
  readonly method: RouteMethod;
  readonly availability: RouteAvailability;
  readonly hintSummary: string;
  readonly requirementSetKey: string | null;
  readonly inherits: readonly string[];
}

export interface EvolutionLineManifest {
  readonly schemaVersion: string;
  readonly lineKey: string;
  readonly displayName: string;
  readonly status: ContentStatus;
  readonly starterLine: boolean;
  readonly contentRelease: string | null;
  readonly summary: string;
  readonly primaryConcept: string;
  readonly secondaryConcept: string;
  readonly recurringMotifs: readonly string[];
  readonly stages: readonly EvolutionStage[];
  readonly nodes: readonly EvolutionNode[];
  readonly routes: readonly EvolutionRoute[];
}

export type ConditionOperator =
  | 'eq'
  | 'neq'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'in'
  | 'not_in'
  | 'between'
  | 'exists'
  | 'not_exists';

export type ConditionPrimitive = string | number | boolean | null;
export type ConditionValue = ConditionPrimitive | readonly Exclude<ConditionPrimitive, null>[];

export interface EvolutionCondition {
  readonly metric: string;
  readonly operator: ConditionOperator;
  readonly value?: ConditionValue;
  readonly secondValue?: ConditionValue;
}

export interface HardGate {
  readonly id: string;
  readonly condition: EvolutionCondition;
  readonly failureCode: string;
  readonly evidenceKey: string;
  readonly publicCategory: string | null;
}

export interface WeightedSignal {
  readonly id: string;
  readonly condition: EvolutionCondition;
  readonly weight: number;
  readonly cap: number | null;
  readonly group: string | null;
  readonly evidenceKey: string;
}

export interface EvolutionTieBreak {
  readonly strategy: 'highest_score' | 'route_priority' | 'stable_key';
  readonly priority: number;
  readonly fallbackRouteKey: string | null;
}

export interface EvolutionPublicHints {
  readonly recognized: string;
  readonly observed: string;
  readonly researched: string;
  readonly mastered: string;
}

export interface EvolutionEvidenceDescriptor {
  readonly key: string;
  readonly metric: string;
  readonly visibility: 'hidden' | 'category' | 'approximate' | 'exact';
  readonly aggregation:
    'latest' | 'count' | 'sum' | 'average' | 'minimum' | 'maximum' | 'band' | 'boolean';
  readonly labelKey: string | null;
}

export interface EvolutionRequirementSet {
  readonly schemaVersion: string;
  readonly requirementSetKey: string;
  readonly rulesetVersion: string;
  readonly routeKey: string;
  readonly evaluationVisibility: 'server_private';
  readonly hardGates: readonly HardGate[];
  readonly weightedSignals: readonly WeightedSignal[];
  readonly resonanceThreshold: number;
  readonly tieBreak: EvolutionTieBreak;
  readonly publicHints: EvolutionPublicHints;
  readonly evidence: readonly EvolutionEvidenceDescriptor[];
}

export type EvolutionGrowthResolutionMode =
  | 'single_route'
  | 'best_candidate_at_deadline'
  | 'eligible_then_fallback'
  | 'eligible_or_fail'
  | 'none';

export interface EvolutionGrowthFormDefinition {
  readonly sourceSpeciesKey: string;
  readonly stage: Exclude<EvolutionStage, 'Egg'>;
  readonly evaluationAfterSeconds: number;
  readonly resolutionMode: EvolutionGrowthResolutionMode;
  readonly fallbackRouteKey: string | null;
  readonly enabled: boolean;
}

export interface EvolutionGrowthRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly pauseWhileResting: boolean;
  readonly migrationGraceSeconds: number;
  readonly forms: readonly EvolutionGrowthFormDefinition[];
}

export interface ContentReleaseMetadata {
  readonly version: string;
  readonly activatedAt: string | null;
  readonly lineKeys: readonly string[];
  readonly rulesetVersions: readonly string[];
}

export type StarterAvailability = 'launch' | 'hidden' | 'future';

export interface StarterDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly lineKey: string;
  readonly eggKey: string;
  readonly hatchRouteKey: string;
  readonly requirementSetKey: string;
  readonly initialSpeciesKey: string;
  readonly availability: StarterAvailability;
  readonly sortOrder: number;
}

export interface StarterCatalog {
  readonly schemaVersion: string;
  readonly catalogKey: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly status: ContentStatus;
  readonly starters: readonly StarterDefinition[];
}

export interface CareStatBlock {
  readonly satiety: number;
  readonly energy: number;
  readonly hygiene: number;
  readonly mood: number;
}

export interface CareOptionDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly satietyDelta: number;
  readonly energyDelta: number;
  readonly hygieneDelta: number;
  readonly moodDelta: number;
}

export interface ConditionHeartStageProfile {
  readonly stage: Exclude<EvolutionStage, 'Egg'>;
  readonly maximumConditionHearts: number;
}

export interface ConditionHeartSpeciesOverride {
  readonly speciesKey: string;
  readonly maximumConditionHearts: number;
}

export type TrainingIntensity = 'calm' | 'normal' | 'extreme';
export type TrainingResultGrade = 'basic' | 'good' | 'excellent';
export type TrainingMotionPattern = 'drift' | 'crossing' | 'pulse' | 'orbit';

export interface TrainingOutcomeDefinition {
  readonly grade: TrainingResultGrade;
  readonly positiveEffectMultiplierMilli: number;
  readonly personalityMultiplierMilli: number;
  readonly progressUnits: number;
  readonly conditionChancePermille: number;
}

export interface TrainingProgramDefinition extends CareOptionDefinition {
  readonly intensity: TrainingIntensity;
  readonly defaultDrillKey: string;
  readonly motionPatterns: readonly TrainingMotionPattern[];
  readonly cycleDurationMilliseconds: number;
  readonly sessionDurationSeconds: number;
  readonly excellentRadiusMilli: number;
  readonly goodRadiusMilli: number;
  readonly riskConditionKey: string | null;
  readonly outcomes: readonly TrainingOutcomeDefinition[];
}

export interface TrainingDrillPoolDefinition {
  readonly speciesKeys: readonly string[];
  readonly programKey: string;
  readonly drillKeys: readonly string[];
  readonly requiredEnvironmentExposureKeys: readonly string[];
  readonly requiredConditionHistoryKeys: readonly string[];
}

export interface CleaningDefinition {
  readonly hygieneTarget: number;
  readonly moodDelta: number;
}

export interface CareRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly statScale: 1000;
  readonly initialState: CareStatBlock;
  readonly awakeRatesPerHour: CareStatBlock;
  readonly asleepRatesPerHour: CareStatBlock;
  readonly foods: readonly CareOptionDefinition[];
  readonly trainingPrograms: readonly TrainingProgramDefinition[];
  readonly trainingDrillPools: readonly TrainingDrillPoolDefinition[];
  readonly trainingActivities: readonly CareOptionDefinition[];
  readonly conditionHeartProfiles: {
    readonly stages: readonly ConditionHeartStageProfile[];
    readonly speciesOverrides: readonly ConditionHeartSpeciesOverride[];
  };
  readonly cleaning: CleaningDefinition;
}

export type CareCallResolutionKind = 'feed' | 'train' | 'clean' | 'sleep' | 'wake' | 'environment';
export type CareCallScope = 'species' | 'universal';
export type CareCallTrigger = 'form_entered' | 'stat_depleted' | 'daily_rest_preparation';
export type CareCallTriggerStat = 'satiety' | 'energy';
export type CareMistakeKind = 'hunger' | 'exhaustion' | 'sleep_preparation';
export type CareCallRepeatPolicy = 'none' | 'while_need_unresolved' | 'daily';

export interface CareCallDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly scope: CareCallScope;
  readonly eligibleSpeciesKeys: readonly string[];
  readonly eligibleStages: readonly EvolutionStage[];
  readonly trigger: CareCallTrigger;
  readonly triggerStat: CareCallTriggerStat | null;
  readonly availableAfterSeconds: number;
  readonly graceSeconds: number;
  readonly severity: 'gentle' | 'normal' | 'urgent';
  readonly resolutionKinds: readonly CareCallResolutionKind[];
  readonly resolutionActionKeys: readonly string[];
  readonly bondEventKey: string;
  readonly canGenerateCareMistake: boolean;
  readonly mistakeKind: CareMistakeKind | null;
  readonly repeatPolicy: CareCallRepeatPolicy;
  readonly repeatAfterSeconds: number;
  readonly maximumMistakesPerActiveWindow: number;
  readonly routineLeadSeconds: number;
}

export interface CareCallRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly calls: readonly CareCallDefinition[];
}

export interface BondLevelDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly minimumExperience: number;
  readonly normalizedLevel: number;
}

export interface BondEventDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly experienceDelta: number;
}

export interface BondRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly normalizedScale: 1000;
  readonly levels: readonly BondLevelDefinition[];
  readonly events: readonly BondEventDefinition[];
}

export const personalityAxisKeys = [
  'courage',
  'discipline',
  'curiosity',
  'sociability',
  'patience',
  'aggression',
  'playfulness',
  'resilience',
] as const;

export type PersonalityAxisKey = (typeof personalityAxisKeys)[number];
export type PersonalityAxisValues = Readonly<Record<PersonalityAxisKey, number>>;

export interface PersonalityAxisDefinition {
  readonly key: PersonalityAxisKey;
  readonly positiveLabelKey: string;
  readonly positiveDisplayName: string;
  readonly negativeLabelKey: string | null;
  readonly negativeDisplayName: string | null;
}

export interface PersonalityImpulseDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly sourceKind: 'train' | 'random_event';
  readonly sourceActionKey: string;
  readonly deltas: PersonalityAxisValues;
}

export interface PersonalityRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly axisScale: 1000;
  readonly stableLabelThreshold: number;
  readonly repetitionMultipliers: readonly number[];
  readonly axes: readonly PersonalityAxisDefinition[];
  readonly initialState: PersonalityAxisValues;
  readonly impulses: readonly PersonalityImpulseDefinition[];
}

export const environmentAffinityKeys = ['warmth', 'moisture', 'exploration'] as const;

export type EnvironmentAffinityKey = (typeof environmentAffinityKeys)[number];
export type EnvironmentAffinityValues = Readonly<Record<EnvironmentAffinityKey, number>>;

export const terrariumConditionKeys = ['temperature', 'humidity', 'light', 'water'] as const;
export const terrariumSlotKeys = ['temperature', 'humidity', 'lighting', 'water'] as const;

export type TerrariumConditionKey = (typeof terrariumConditionKeys)[number];
export type TerrariumConditionValues = Readonly<Record<TerrariumConditionKey, number>>;
export type TerrariumSlotKey = (typeof terrariumSlotKeys)[number];

export interface TerrariumSlotDefinition {
  readonly key: TerrariumSlotKey;
  readonly displayName: string;
  readonly summary: string;
}

export interface TerrariumDecorationDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly slot: TerrariumSlotKey;
  readonly effects: TerrariumConditionValues;
  readonly exposureKeys: readonly string[];
}

export interface TerrariumPreferredRange {
  readonly minimum: number;
  readonly maximum: number;
}

export type TerrariumPreferredRanges = Readonly<
  Record<TerrariumConditionKey, TerrariumPreferredRange>
>;

export interface TerrariumPreferenceProfile {
  readonly key: string;
  readonly displayName: string;
  readonly speciesKeys: readonly string[];
  readonly preferredRanges: TerrariumPreferredRanges;
}

export interface TerrariumComfortThresholds {
  readonly thriving: number;
  readonly comfortable: number;
  readonly unsettled: number;
}

export interface TerrariumBiologicalAgeRates {
  readonly thriving: number;
  readonly comfortable: number;
  readonly unsettled: number;
  readonly distressed: number;
}

export interface TerrariumRuleset {
  readonly conditionScale: 1000;
  readonly baseConditions: TerrariumConditionValues;
  readonly slots: readonly TerrariumSlotDefinition[];
  readonly decorations: readonly TerrariumDecorationDefinition[];
  readonly defaultPreferenceDisplayName: string;
  readonly defaultPreferredRanges: TerrariumPreferredRanges;
  readonly preferenceProfiles: readonly TerrariumPreferenceProfile[];
  readonly comfortThresholds: TerrariumComfortThresholds;
  readonly biologicalAgeRates: TerrariumBiologicalAgeRates;
  readonly moodDeltaPerComfortPoint: number;
  readonly maximumMoodDelta: number;
}

export interface EnvironmentAffinityDefinition {
  readonly key: EnvironmentAffinityKey;
  readonly labelKey: string;
  readonly displayName: string;
}

export interface EnvironmentExposureDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly sourceKind: 'habitat_interaction' | 'random_event';
  readonly eligibleSpeciesKeys: readonly string[];
  readonly eligibleStages: readonly EvolutionStage[];
  readonly deltas: EnvironmentAffinityValues;
}

export interface EnvironmentRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly affinityScale: 1000;
  readonly stableLabelThreshold: number;
  readonly repetitionMultipliers: readonly number[];
  readonly affinities: readonly EnvironmentAffinityDefinition[];
  readonly initialState: EnvironmentAffinityValues;
  readonly exposures: readonly EnvironmentExposureDefinition[];
  readonly terrarium: TerrariumRuleset;
}

export const randomEventScopeKeys = [
  'universal',
  'stage',
  'origin_line',
  'species',
  'route_history',
  'contextual',
] as const;

export type RandomEventScope = (typeof randomEventScopeKeys)[number];
export type RandomEventScopeBudgets = Readonly<Record<RandomEventScope, number>>;

export const randomEventShapeKeys = [
  'automatic',
  'choice',
  'timed_choice',
  'chain',
  'milestone',
] as const;

export type RandomEventShape = (typeof randomEventShapeKeys)[number];

export const randomEventOutcomeCapabilities = [
  'care',
  'personality',
  'bond',
  'environment',
  'evolution',
  'growth_timer',
  'journal',
  'research',
  'inventory',
  'health',
  'lifespan',
] as const;

export type RandomEventOutcomeCapability = (typeof randomEventOutcomeCapabilities)[number];

export interface RandomEventNumericRange {
  readonly minimum: number | null;
  readonly maximum: number | null;
}

export interface RandomEventCareEligibility {
  readonly asleep: boolean | null;
  readonly satiety: RandomEventNumericRange;
  readonly energy: RandomEventNumericRange;
  readonly hygiene: RandomEventNumericRange;
  readonly mood: RandomEventNumericRange;
}

export interface RandomEventAxisEligibility<Key extends string = string> {
  readonly key: Key;
  readonly minimum: number | null;
  readonly maximum: number | null;
}

export interface RandomEventContextEligibility {
  readonly habitatKeys: readonly string[];
  readonly regionKeys: readonly string[];
  readonly seasonKeys: readonly string[];
  readonly expeditionStates: readonly string[];
  readonly healthStates: readonly string[];
}

export interface RandomEventEligibility {
  readonly stages: readonly EvolutionStage[];
  readonly speciesKeys: readonly string[];
  readonly originLineKeys: readonly string[];
  readonly requiredRouteKeys: readonly string[];
  readonly minimumFormSequence: number | null;
  readonly maximumFormSequence: number | null;
  readonly minimumAgeSeconds: number | null;
  readonly maximumAgeSeconds: number | null;
  readonly care: RandomEventCareEligibility;
  readonly minimumBondExperience: number | null;
  readonly maximumBondExperience: number | null;
  readonly bondLevelKeys: readonly string[];
  readonly personalityAxes: readonly RandomEventAxisEligibility<PersonalityAxisKey>[];
  readonly environmentAffinities: readonly RandomEventAxisEligibility<EnvironmentAffinityKey>[];
  readonly requiredPriorEventKeys: readonly string[];
  readonly excludedPriorEventKeys: readonly string[];
  readonly context: RandomEventContextEligibility;
}

export type RandomEventOutcome =
  | {
      readonly operator: 'journal_observation';
      readonly observationKey: string;
      readonly text: string;
    }
  | {
      readonly operator: 'research_clue';
      readonly clueKey: string;
      readonly text: string;
    }
  | {
      readonly operator: 'care_delta';
      readonly satiety: number;
      readonly energy: number;
      readonly hygiene: number;
      readonly mood: number;
    }
  | {
      readonly operator: 'personality_impulse';
      readonly impulseKey: string;
    }
  | {
      readonly operator: 'bond_event';
      readonly eventKey: string;
    }
  | {
      readonly operator: 'environment_exposure';
      readonly exposureKey: string;
    }
  | {
      readonly operator: 'evolution_evidence';
      readonly evidenceKey: string;
      readonly delta: number;
    }
  | {
      readonly operator: 'growth_timer_delta';
      readonly secondsDelta: number;
    }
  | {
      readonly operator: 'item_grant';
      readonly itemKey: string;
      readonly quantity: number;
    }
  | {
      readonly operator: 'health_condition';
      readonly conditionKey: string;
    }
  | {
      readonly operator: 'injury';
      readonly injuryKey: string;
    }
  | {
      readonly operator: 'lifespan_delta';
      readonly secondsDelta: number;
    };

export interface RandomEventChoiceDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly outcomes: readonly RandomEventOutcome[];
}

export interface RandomEventDefinition {
  readonly key: string;
  readonly definitionVersion: string;
  readonly displayName: string;
  readonly summary: string;
  readonly primaryScope: RandomEventScope;
  readonly shape: RandomEventShape;
  readonly rarityKey: string;
  readonly rarityWeight: number;
  readonly cooldownSeconds: number;
  readonly eligibility: RandomEventEligibility;
  readonly automaticOutcomes: readonly RandomEventOutcome[];
  readonly choices: readonly RandomEventChoiceDefinition[];
  readonly responseWindowSeconds: number | null;
  readonly defaultChoiceKey: string | null;
}

export interface RandomEventCatalog {
  readonly schemaVersion: string;
  readonly catalogKey: string;
  readonly catalogVersion: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly status: ContentStatus;
  readonly scopeBudgets: RandomEventScopeBudgets;
  readonly enabledOutcomeCapabilities: readonly RandomEventOutcomeCapability[];
  readonly events: readonly RandomEventDefinition[];
}

export const combatTechniqueCategories = ['attack', 'defence', 'support', 'control'] as const;
export type CombatTechniqueCategory = (typeof combatTechniqueCategories)[number];
export type CombatEffectTarget = 'self' | 'opponent';

export type CombatEffectDefinition =
  | {
      readonly kind: 'deal_damage';
      readonly target: 'opponent';
      readonly power: number;
    }
  | {
      readonly kind: 'add_barrier';
      readonly target: CombatEffectTarget;
      readonly amount: number;
    }
  | {
      readonly kind: 'modify_energy';
      readonly target: CombatEffectTarget;
      readonly amount: number;
    }
  | {
      readonly kind: 'restore_health';
      readonly target: CombatEffectTarget;
      readonly amount: number;
    }
  | {
      readonly kind: 'cleanse_to_barrier';
      readonly target: CombatEffectTarget;
      readonly classification: 'beneficial' | 'harmful' | 'neutral';
      readonly maximumStatuses: number;
      readonly barrierPerStatus: number;
    }
  | {
      readonly kind: 'apply_status';
      readonly target: CombatEffectTarget;
      readonly statusKey: string;
    };

export interface CombatStatusDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly classification: 'beneficial' | 'harmful' | 'neutral';
  readonly durationRounds: number;
  readonly maximumStacks: number;
  readonly stackingMode: 'refresh';
  readonly attackDelta: number;
  readonly defenceDelta: number;
  readonly speedDelta: number;
}

export interface CombatTechniqueDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly category: CombatTechniqueCategory;
  readonly tags: readonly string[];
  readonly energyCost: number;
  readonly cooldownRounds: number;
  readonly priority: number;
  readonly accuracyBasisPoints: number;
  readonly effects: readonly CombatEffectDefinition[];
}

export interface RouteTechniqueInheritanceDefinition {
  readonly routeKey: string;
  readonly techniqueKeys: readonly string[];
}

export interface CombatantProfileDefinition {
  readonly key: string;
  readonly speciesKey: string | null;
  readonly displayName: string;
  readonly maximumHealth: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
  readonly initialTechniqueKeys: readonly string[];
  readonly techniqueKeys: readonly string[];
  readonly strategyTechniqueKeys: readonly string[];
  readonly routeTechniqueInheritance?: readonly RouteTechniqueInheritanceDefinition[];
}

export interface PracticeEncounterDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly opponentProfileKey: string;
  readonly eligibleSpeciesKeys: readonly string[];
  readonly eligibleStages: readonly EvolutionStage[];
  readonly rewardPolicy: 'none';
}

export interface CombatBalanceDefinition {
  readonly model: 'global_balance_v2';
  readonly defenceConstant: number;
  readonly minimumDamagePermille: number;
  readonly pressureStartRound: number;
  readonly pressureDamageStepPermille: number;
  readonly pressureDamageMaximumPermille: number;
  readonly pressureRecoveryStepPermille: number;
  readonly pressureRecoveryMinimumPermille: number;
  readonly barrierCapBasisPoints: number;
  readonly barrierDecayPermille: number;
}

export interface CombatRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly statScale: 1000;
  readonly accuracyScale: 10000;
  readonly maximumEnergy: number;
  readonly initialEnergy: number;
  readonly energyPerRound: number;
  readonly maximumBarrier: number;
  readonly maximumRounds: number;
  readonly maximumEffectsPerTechnique: number;
  readonly maximumStatusesPerCombatant: number;
  readonly balance?: CombatBalanceDefinition;
  readonly statuses: readonly CombatStatusDefinition[];
  readonly techniques: readonly CombatTechniqueDefinition[];
  readonly combatantProfiles: readonly CombatantProfileDefinition[];
  readonly practiceEncounters: readonly PracticeEncounterDefinition[];
}

export const sharedTechniqueSchools = [
  'body',
  'ember',
  'current',
  'gale',
  'stone',
  'bloom',
  'venom',
  'resonance',
] as const;

export type SharedTechniqueSchool = (typeof sharedTechniqueSchools)[number];

export const sharedTechniqueTargetPatterns = [
  'self',
  'single_enemy',
  'single_ally',
  'all_enemies',
  'all_party_allies',
  'all_allies',
  'all_combatants',
  'all_other_combatants',
  'battlefield',
] as const;

export type SharedTechniqueTargetPattern = (typeof sharedTechniqueTargetPatterns)[number];
export type SharedTechniqueActivationState = 'planned' | 'approved' | 'pilot';
export type SharedTechniqueSpatialTargeting =
  'self' | 'unit' | 'ground' | 'direction' | 'battlefield';
export type SharedTechniqueSpatialShape =
  'single' | 'circle' | 'cone' | 'line' | 'ring' | 'battlefield';
export type SharedTechniqueMovementProfile = 'engage' | 'hold' | 'kite';
export type SharedTechniqueProjectileCollision = 'target_only' | 'first_enemy';

export interface SharedTechniqueSpatialProfile {
  readonly targeting: SharedTechniqueSpatialTargeting;
  readonly shape: SharedTechniqueSpatialShape;
  readonly minimumRangeMilliTiles: number;
  readonly maximumRangeMilliTiles: number;
  readonly radiusMilliTiles: number;
  readonly widthMilliTiles: number;
  readonly maximumTargets: number;
  readonly movement: SharedTechniqueMovementProfile;
  readonly castTicks: number;
  readonly recoveryTicks: number;
  readonly requiresLineOfSight: boolean;
  readonly friendlyFire: boolean;
  readonly projectileSpeedMilliTilesPerTick?: number;
  readonly projectileRadiusMilliTiles?: number;
  readonly projectileCollision?: SharedTechniqueProjectileCollision;
}

export interface SharedTechniqueCompatibilityRequirements {
  readonly requiredAll: readonly string[];
  readonly requiredAny: readonly string[];
  readonly forbidden: readonly string[];
}

export interface SharedTechniqueEffectDefinition {
  readonly kind:
    | 'deal_damage'
    | 'add_barrier'
    | 'modify_energy'
    | 'apply_status'
    | 'heal'
    | 'remove_status'
    | 'modify_stat'
    | 'set_field'
    | 'clear_field'
    | 'damage_obstacle'
    | 'repair_obstacle'
    | 'reinforce_obstacle'
    | 'force_movement';
  readonly targetPattern: SharedTechniqueTargetPattern;
  readonly power?: number;
  readonly amount?: number;
  readonly statusKey?: string;
  readonly chanceBasisPoints?: number;
  readonly statKey?: string;
  readonly fieldKey?: string;
  readonly durationRounds?: number;
  readonly maximumTargets?: number;
  readonly armourPenetration?: number;
  readonly structuralTags?: readonly string[];
  readonly armourSteps?: number;
  readonly mode?: 'push' | 'pull' | 'dash';
  readonly distanceMilliTiles?: number;
}

export interface SharedTechniqueDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly school: SharedTechniqueSchool;
  readonly category: CombatTechniqueCategory;
  /** @deprecated Technique eligibility is based on capabilities, never evolution stage. */
  readonly minimumStage?: EvolutionStage;
  readonly targetPattern: SharedTechniqueTargetPattern;
  readonly power: number;
  readonly accuracyBasisPoints: number;
  readonly energyCost: number;
  readonly cooldownRounds: number;
  readonly priority: number;
  readonly tags: readonly string[];
  readonly compatibility: SharedTechniqueCompatibilityRequirements;
  readonly activationState: SharedTechniqueActivationState;
  readonly effects: readonly SharedTechniqueEffectDefinition[];
}

export interface SharedTechniqueCatalog {
  readonly schemaVersion: string;
  readonly catalogKey: string;
  readonly catalogVersion: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly status: ContentStatus;
  readonly statScale: 1000;
  readonly accuracyScale: 10000;
  readonly statusKeys: readonly string[];
  readonly spatialProfiles: Readonly<Record<string, SharedTechniqueSpatialProfile>>;
  readonly spatialAssignments: Readonly<Record<string, string>>;
  readonly techniques: readonly SharedTechniqueDefinition[];
}

export interface SharedRichCombatInterpreterRules {
  readonly statScale: 1000;
  readonly accuracyScale: 10000;
  readonly maximumEnergy: number;
  readonly maximumBarrier: number;
  readonly maximumStatusesPerCombatant: number;
  readonly maximumModifiersPerCombatant: number;
  readonly maximumEffectsPerAction: number;
  readonly maximumEffectDepth: number;
  readonly maximumReactionDepth: number;
  readonly maximumTriggeredEffects: number;
}

export interface SharedRichPeriodicEffectDefinition {
  readonly kind: 'damage' | 'restore_health' | 'modify_energy';
  readonly amount: number;
  readonly chanceBasisPoints: number;
}

export interface SharedRichContactReactionDefinition {
  readonly chanceBasisPoints: number;
  readonly effects: readonly SharedTechniqueEffectDefinition[];
}

export interface SharedRichStatusDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly classification: 'beneficial' | 'harmful' | 'neutral';
  readonly durationRounds: number;
  readonly maximumStacks: number;
  readonly stackingMode: 'refresh' | 'stack';
  readonly attackDelta: number;
  readonly defenceDelta: number;
  readonly speedDelta: number;
  readonly periodicEffects: readonly SharedRichPeriodicEffectDefinition[];
  readonly contactReactions: readonly SharedRichContactReactionDefinition[];
}

export interface SharedRichStatusCatalog {
  readonly schemaVersion: string;
  readonly catalogKey: string;
  readonly catalogVersion: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly status: ContentStatus;
  readonly interpreterRules: SharedRichCombatInterpreterRules;
  readonly activatedTechniqueKeys: readonly string[];
  readonly statuses: readonly SharedRichStatusDefinition[];
}

export interface SharedTeamCombatRules {
  readonly statScale: 1000;
  readonly accuracyScale: 10000;
  readonly maximumEnergy: number;
  readonly maximumBarrier: number;
  readonly maximumRounds: number;
  readonly energyPerRound: number;
  readonly maximumPlayerCombatantsPerTeam: number;
  readonly maximumComputerCombatantsPerTeam: number;
  readonly maximumTotalCombatants: number;
}

export interface SharedTeamStatusDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly durationRounds: number;
  readonly maximumStacks: number;
  readonly stackingMode: 'refresh' | 'stack';
  readonly attackDelta: number;
  readonly defenceDelta: number;
  readonly speedDelta: number;
  readonly accuracyDeltaBasisPoints: number;
  readonly periodicDamage: number;
  readonly periodicHealing: number;
  readonly fieldDamageResistanceBasisPoints?: number;
  readonly fieldMovementResistanceBasisPoints?: number;
  readonly interruptsCasting: boolean;
  readonly interruptsMovement: boolean;
}

export interface SharedTeamEffectCatalog {
  readonly schemaVersion: string;
  readonly catalogKey: string;
  readonly catalogVersion: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly status: ContentStatus;
  readonly teamRules: SharedTeamCombatRules;
  readonly activatedTechniqueKeys: readonly string[];
  readonly requiredSharedStatusKeys: readonly string[];
  readonly statuses: readonly SharedTeamStatusDefinition[];
}

export interface SpeciesTechniqueCapabilityProfile {
  readonly speciesKey: string;
  readonly stage: EvolutionStage;
  readonly combatMassMilliUnits: number;
  readonly behaviorProfileKey: CombatBehaviorProfileKey;
  readonly affinities: readonly string[];
  readonly anatomy: readonly string[];
  readonly forbidden: readonly string[];
  readonly expectedTechniqueKeys: readonly string[];
  readonly pilotGrantTechniqueKey: string;
}

export interface SpeciesTechniqueCapabilitiesCatalog {
  readonly schemaVersion: string;
  readonly catalogKey: string;
  readonly catalogVersion: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly status: ContentStatus;
  readonly profiles: readonly SpeciesTechniqueCapabilityProfile[];
}

export interface ResolvedSpeciesTechniqueCompatibility {
  readonly speciesKey: string;
  readonly techniqueKeys: readonly string[];
  readonly pilotGrantTechniqueKey: string;
}

export type HealthConditionSeverity = 'mild' | 'moderate' | 'severe';
export type PersistentHealthAction = 'feed' | 'train' | 'clean' | 'sleep' | 'wake' | 'battle';

export interface HealthConditionTriggerDefinition {
  readonly kind: 'consecutive_care_action';
  readonly careKind: 'train';
  readonly actionKey: string;
  readonly minimumCount: number;
  readonly eligibleStages: readonly EvolutionStage[];
}

export interface HealthConditionDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly symptomSummary: string;
  readonly severity: HealthConditionSeverity;
  readonly initialSeverity: number;
  readonly maximumSeverity: number;
  readonly causeCategory: string;
  readonly blockedActions: readonly PersistentHealthAction[];
  readonly trigger: HealthConditionTriggerDefinition;
  readonly treatmentKeys: readonly string[];
}

export interface HealthTreatmentDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly eligibleConditionKeys: readonly string[];
  readonly recoverySeconds: number;
}

export interface HealthCareCallDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly graceSeconds: number;
  readonly canGenerateCareMistake: false;
}

export interface HealthRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly severityScale: 1000;
  readonly conditions: readonly HealthConditionDefinition[];
  readonly treatments: readonly HealthTreatmentDefinition[];
  readonly careCall: HealthCareCallDefinition;
}

export type SanitationState = 'clean' | 'watch' | 'dirty' | 'hazardous';

export interface SanitationStateValues {
  readonly clean: number;
  readonly watch: number;
  readonly dirty: number;
  readonly hazardous: number;
}

export interface SanitationDigestionSourceDefinition {
  readonly foodKey: string;
  readonly digestionUnits: number;
}

export interface WasteKindDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly visualVariantCount: number;
}

export interface SanitationCareCallDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly minimumActiveWasteItems: number;
  readonly graceSeconds: number;
  readonly canGenerateCareMistake: false;
}

export interface SanitationRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly digestionThresholdUnits: number;
  readonly maximumVisibleWasteItems: number;
  readonly spawnDelayMinimumSeconds: number;
  readonly spawnDelayMaximumSeconds: number;
  readonly staleAfterSeconds: number;
  readonly decomposingAfterSeconds: number;
  readonly hygieneDecayMultiplierMilli: SanitationStateValues;
  readonly moodDecayPerHour: SanitationStateValues;
  readonly digestionSources: readonly SanitationDigestionSourceDefinition[];
  readonly wasteKinds: readonly WasteKindDefinition[];
  readonly careCall: SanitationCareCallDefinition;
}

export type InjurySeverity = 'minor' | 'moderate' | 'severe';
export type InjuryAction = 'train_extreme' | 'battle_pvp';
export type InjuryBodyRegion =
  'head' | 'torso' | 'forelimb' | 'hindlimb' | 'tail' | 'plate' | 'membrane';
export type PermanentWoundStat = 'maximumHealth' | 'attack' | 'defence' | 'speed';

export interface InjuryDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly symptomSummary: string;
  readonly severity: InjurySeverity;
  readonly eligibleBodyRegions: readonly InjuryBodyRegion[];
  readonly blockedActions: readonly InjuryAction[];
  readonly treatmentKeys: readonly string[];
  readonly permanentWoundKey: string;
}

export interface InjuryTreatmentDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly eligibleInjuryKeys: readonly string[];
  readonly recoverySeconds: number;
}

export interface PermanentWoundDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly sourceInjuryKeys: readonly string[];
  readonly stat: PermanentWoundStat;
  readonly multiplierMilli: number;
}

export interface InjuryAnatomyProfileDefinition {
  readonly key: string;
  readonly speciesKeys: readonly string[];
  readonly bodyRegions: readonly InjuryBodyRegion[];
}

export interface InjuryRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly pvp: {
    readonly minimumRounds: number;
    readonly pairCooldownSeconds: number;
    readonly defeatedChancePermille: number;
    readonly lowHealthThresholdPermille: number;
    readonly lowHealthChancePermille: number;
    readonly permanentChanceWithinInjuryPermille: number;
    readonly maximumPermanentWounds: number;
  };
  readonly injuries: readonly InjuryDefinition[];
  readonly treatments: readonly InjuryTreatmentDefinition[];
  readonly permanentWounds: readonly PermanentWoundDefinition[];
  readonly anatomyProfiles: readonly InjuryAnatomyProfileDefinition[];
  readonly careCall: HealthCareCallDefinition;
}

export interface LifecycleRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly biologicalAge: {
    readonly matureAgeSeconds: number;
    readonly seniorAgeSeconds: number;
    readonly frailAgeSeconds: number;
    readonly naturalDeathAgeSeconds: number;
    readonly migrationGraceSeconds: number;
  };
  readonly mortality: {
    readonly careMistakeThreshold: number;
    readonly frailCareMistakeThreshold: number;
    readonly conditionEpisodeThreshold: number;
    readonly injuryEpisodeThreshold: number;
    readonly untreatedConditionSeconds: number;
    readonly fatalConditionSeverities: readonly ('moderate' | 'severe')[];
  };
  readonly rescue: {
    readonly noticeMaximumSeconds: number;
    readonly windowSeconds: number;
    readonly requiredPoints: number;
    readonly maximumPointsPerInput: number;
    readonly minimumInputIntervalMilliseconds: number;
    readonly naturalLifeExtensionSeconds: number;
  };
  readonly legacy: {
    readonly minimumFinalFormSeconds: number;
    readonly traitKey: string;
    readonly displayName: string;
    readonly summary: string;
    readonly startingBondExperience: number;
    readonly startingExperience: number;
  };
}

export interface RestRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly defaultWakeLocalMinute: number;
  readonly activeDurationMinutes: number;
  readonly restDurationMinutes: number;
  readonly earlySleepLeadMinutes: number;
  readonly routineChangeCooldownSeconds: number;
  readonly pauseCareCallsDuringRest: boolean;
  readonly pauseRandomEventDeadlinesDuringRest: boolean;
  readonly continueBiologicalAgeDuringRest: boolean;
  readonly continueEvolutionDuringRest: boolean;
}

export interface PartnerLevelDefinition {
  readonly level: number;
  readonly displayName: string;
  readonly minimumExperience: number;
}

export interface ProgressionRewardDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly sourceKind: 'practice_battle';
  readonly sourceKey: string;
  readonly experienceDelta: number;
  readonly outcomePolicy: 'completion';
}

export interface ProgressionTechniqueUnlockDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly speciesKey: string;
  readonly requiredLevel: number;
  readonly techniqueKey: string;
}

export interface ProgressionRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly maximumLevel: number;
  readonly levels: readonly PartnerLevelDefinition[];
  readonly rewards: readonly ProgressionRewardDefinition[];
  readonly techniqueUnlocks: readonly ProgressionTechniqueUnlockDefinition[];
}

export interface LibraryMilestoneDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly raisingSlotsDelta: number;
  readonly librarySlotsDelta: number;
  readonly triggerKind: 'tutorial_step' | 'partner_stage' | 'external_grant';
  readonly minimumTutorialStep?: number;
  readonly stage?: string;
}

export interface LibraryRuleset {
  readonly schemaVersion: string;
  readonly rulesetKey: string;
  readonly rulesetVersion: string;
  readonly contentRelease: string;
  readonly status: ContentStatus;
  readonly baseRaisingSlots: number;
  readonly baseLibrarySlots: number;
  readonly maximumRaisingSlots: number;
  readonly maximumLibrarySlots: number;
  readonly milestones: readonly LibraryMilestoneDefinition[];
  readonly tutorialCompanionEgg: Readonly<{
    rewardKey: string;
    milestoneKey: string;
    starterKey: string;
  }>;
}
