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
  readonly tieBreak: EvolutionTieBreak;
  readonly publicHints: EvolutionPublicHints;
  readonly evidence: readonly EvolutionEvidenceDescriptor[];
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
  readonly trainingActivities: readonly CareOptionDefinition[];
  readonly cleaning: CleaningDefinition;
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
  readonly sourceKind: 'train';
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

export interface EnvironmentAffinityDefinition {
  readonly key: EnvironmentAffinityKey;
  readonly labelKey: string;
  readonly displayName: string;
}

export interface EnvironmentExposureDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly sourceKind: 'habitat_interaction';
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
}
