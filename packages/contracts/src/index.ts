declare const brand: unique symbol;

/** Compile-time brand. The brand does not exist in serialized output. */
export type Brand<Value, Name extends string> = Value & {
  readonly [brand]: Name;
};

export type Identifier<Name extends string> = Brand<string, Name>;
export type CommandId = Identifier<'CommandId'>;
export type IdempotencyKey = Identifier<'IdempotencyKey'>;
export type PlayerId = Identifier<'PlayerId'>;
export type EggId = Identifier<'EggId'>;
export type PetId = Identifier<'PetId'>;
export type PracticeBattleId = Identifier<'PracticeBattleId'>;
export type RichPracticeBattleId = Identifier<'RichPracticeBattleId'>;
export type TeamBattleId = Identifier<'TeamBattleId'>;
export type RandomEventInstanceId = Identifier<'RandomEventInstanceId'>;
export type TrainingSessionId = Identifier<'TrainingSessionId'>;
export type ExpeditionRunId = Identifier<'ExpeditionRunId'>;
export type ContentReleaseVersion = Brand<string, 'ContentReleaseVersion'>;
export type RulesetVersion = Brand<string, 'RulesetVersion'>;

export type PlayerStatus = 'active' | 'restricted' | 'disabled';

export interface RegisterPlayerInput {
  readonly username: string;
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
}

export interface UpdatePlayerProfileInput {
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
}

export interface UpdateDailyRoutineInput {
  readonly commandId: CommandId;
  readonly wakeLocalMinute: number;
}

export interface MyDailyRoutine {
  readonly playerId: PlayerId;
  readonly timezone: string;
  readonly wakeLocalMinute: number;
  readonly wakeLocalTime: string;
  readonly activeDurationMinutes: number;
  readonly restDurationMinutes: number;
  readonly pendingWakeLocalMinute: number | null;
  readonly pendingWakeLocalTime: string | null;
  readonly pendingEffectiveAt: string | null;
  readonly effectiveFrom: string;
  readonly canChangeAt: string;
  readonly revision: number;
  readonly updatedAt: string;
}

export type PartnerRestState = 'awake' | 'scheduled_rest' | 'early_rest';

export interface MyPartnerRestState {
  readonly petId: PetId;
  readonly state: PartnerRestState;
  readonly asleep: boolean;
  readonly stateEnteredAt: string;
  readonly sleepStartedAt: string | null;
  readonly nextTransitionAt: string;
  readonly nextWakeAt: string;
  readonly nextRestAt: string;
  readonly scheduleRevision: number;
  readonly updatedAt: string;
}

export interface MyPlayerProfile {
  readonly playerId: PlayerId;
  readonly username: string;
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
  readonly status: PlayerStatus;
  readonly tutorialStep: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export type OwnedEggStatus = 'incubating' | 'hatched';

export interface MyOwnedEgg {
  readonly eggId: EggId;
  readonly starterKey: string;
  readonly eggKey: string;
  readonly targetSpeciesKey: string;
  readonly requirementSetKey: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly status: OwnedEggStatus;
  readonly incubationStartedAt: string;
  readonly readyAt: string;
  readonly acknowledgementCompletedAt: string | null;
  readonly hatchedAt: string | null;
}

export interface ChooseStarterEggInput {
  readonly starterKey: string;
}

export interface AcknowledgeEggInput {
  readonly eggId: EggId;
}

export interface HatchEggInput {
  readonly eggId: EggId;
}

export interface MyActivePartner {
  readonly petId: PetId;
  readonly originEggId: EggId;
  readonly speciesKey: string;
  readonly stage: string;
  readonly status: 'active';
  readonly nickname: string | null;
  readonly bornAt: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly lastStateAt: string;
  readonly stateRevision: number;
  readonly satiety: number;
  readonly energy: number;
  readonly hygiene: number;
  readonly mood: number;
  readonly asleep: boolean;
  readonly evolutionRouteKey: string | null;
  readonly evolutionRequirementSetKey: string | null;
  readonly evolutionTargetSpeciesKey: string | null;
  readonly evolutionTargetDisplayName: string | null;
  readonly evolutionTargetStage: string | null;
  readonly evolutionReadyAt: string | null;
  readonly evolutionReady: boolean;
  readonly evolutionHint: string | null;
}

export type EvolutionClockState =
  'growing' | 'paused' | 'resolved' | 'failed' | 'locked' | 'not_applicable';

export interface MyPartnerEvolutionClock {
  readonly petId: PetId;
  readonly formSequence: number;
  readonly sourceSpeciesKey: string;
  readonly sourceStage: string;
  readonly state: EvolutionClockState;
  readonly evolutionWindowAt: string | null;
  readonly remainingSeconds: number;
  readonly paused: boolean;
  readonly naturalEvolutionAvailable: boolean;
  readonly automatic: boolean;
  readonly publicHint: string | null;
}

export interface MyChampionReadiness {
  readonly petId: PetId;
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: 'Champion';
  readonly ready: boolean;
  readonly resonanceReady: boolean;
  readonly maturityReadyAt: string;
  readonly recognizedHint: string;
  readonly observedHint: string;
  readonly currentLevel: number;
  readonly requiredLevel: number;
  readonly practiceBattleCount: number;
  readonly requiredPracticeBattleCount: number;
  readonly guardianInterceptCount: number;
  readonly requiredGuardianInterceptCount: number;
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
  readonly careActionCount: number;
  readonly requiredCareActionCount: number;
  readonly careStateMilli: number;
  readonly requiredCareStateMilli: number;
}

export interface MyUltimateReadiness {
  readonly petId: PetId;
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: 'Ultimate';
  readonly ready: boolean;
  readonly resonanceReady: boolean;
  readonly maturityReadyAt: string;
  readonly recognizedHint: string;
  readonly observedHint: string;
  readonly currentLevel: number;
  readonly requiredLevel: number;
  readonly practiceBattleCount: number;
  readonly requiredPracticeBattleCount: number;
  readonly perimeterCoordinationCount: number;
  readonly requiredPerimeterCoordinationCount: number;
  readonly routeMasteryTechniqueUseCount: number;
  readonly requiredRouteMasteryTechniqueUseCount: number;
  readonly settlementCorridorExposureCount: number;
  readonly requiredSettlementCorridorExposureCount: number;
  readonly bondMilli: number;
  readonly requiredBondMilli: number;
  readonly healthReady: boolean;
  readonly inheritedTechniqueKey: string;
  readonly inheritedTechniqueDisplayName: string;
}

export interface MyKernoxReadiness {
  readonly petId: PetId;
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: 'Ultimate';
  readonly ready: boolean;
  readonly resonanceReady: boolean;
  readonly maturityReadyAt: string;
  readonly recognizedHint: string;
  readonly observedHint: string;
  readonly currentLevel: number;
  readonly requiredLevel: number;
  readonly practiceBattleCount: number;
  readonly requiredPracticeBattleCount: number;
  readonly precisionReleaseCount: number;
  readonly requiredPrecisionReleaseCount: number;
  readonly dualTechniqueBattleCount: number;
  readonly requiredDualTechniqueBattleCount: number;
  readonly routeMasteryTechniqueUseCount: number;
  readonly requiredRouteMasteryTechniqueUseCount: number;
  readonly triCoreCalibrationCount: number;
  readonly requiredTriCoreCalibrationCount: number;
  readonly bondMilli: number;
  readonly requiredBondMilli: number;
  readonly healthReady: boolean;
  readonly inheritedTechniqueKey: string;
  readonly inheritedTechniqueDisplayName: string;
}

export interface MyHearthloomReadiness {
  readonly petId: PetId;
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: 'Ultimate';
  readonly ready: boolean;
  readonly resonanceReady: boolean;
  readonly maturityReadyAt: string;
  readonly recognizedHint: string;
  readonly observedHint: string;
  readonly currentLevel: number;
  readonly requiredLevel: number;
  readonly practiceBattleCount: number;
  readonly requiredPracticeBattleCount: number;
  readonly restorativeWeavingCount: number;
  readonly requiredRestorativeWeavingCount: number;
  readonly recoveryTechniqueUseCount: number;
  readonly requiredRecoveryTechniqueUseCount: number;
  readonly communityRepairProjectCount: number;
  readonly requiredCommunityRepairProjectCount: number;
  readonly recoveredMemoryCount: number;
  readonly requiredRecoveredMemoryCount: number;
  readonly bondMilli: number;
  readonly requiredBondMilli: number;
  readonly careStabilityMilli: number;
  readonly requiredCareStabilityMilli: number;
  readonly healthReady: boolean;
}

export interface MyEvolutionDecision {
  readonly id: string;
  readonly petId: PetId;
  readonly formSequence: number;
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly sourceSpeciesKey: string;
  readonly sourceStage: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: string;
  readonly matchedSignalCount: number;
  readonly occurredAt: string;
}

export interface PartnerFormHistoryEntry {
  readonly id: string;
  readonly petId: PetId;
  readonly sequence: number;
  readonly speciesKey: string;
  readonly stage: string;
  readonly enteredAt: string;
  readonly exitedAt: string | null;
  readonly enteredViaRouteKey: string | null;
  readonly requirementSetKey: string | null;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
}

export type CareEvidenceKind = 'feed' | 'train' | 'clean' | 'sleep' | 'wake';

export interface MyCareEvidenceSummary {
  readonly petId: PetId;
  readonly currentFormSequence: number;
  readonly lifetimeActionCount: number;
  readonly currentFormActionCount: number;
  readonly currentFormFeedCount: number;
  readonly currentFormTrainingCount: number;
  readonly currentFormCleaningCount: number;
  readonly currentFormSleepCount: number;
  readonly currentFormWakeCount: number;
  readonly currentFormDistinctActionCount: number;
  readonly lastActionKind: CareEvidenceKind | null;
  readonly lastActionKey: string | null;
  readonly lastActionAt: string | null;
}

export type TrainingIntensity = 'calm' | 'normal' | 'extreme';
export type TrainingSessionStatus = 'active' | 'completed' | 'expired';
export type TrainingResultGrade = 'basic' | 'good' | 'excellent';
export type TrainingMotionPattern = 'drift' | 'crossing' | 'pulse' | 'orbit';

export interface TrainingMotionKeyframe {
  readonly atMilliseconds: number;
  readonly valueMilli: number;
}

export interface TrainingMotionPlan {
  readonly version: 1;
  readonly pattern: TrainingMotionPattern;
  readonly cycleDurationMilliseconds: number;
  readonly markerPosition: readonly TrainingMotionKeyframe[];
  readonly goodCenter: readonly TrainingMotionKeyframe[];
  readonly excellentOffset: readonly TrainingMotionKeyframe[];
  readonly goodRadius: readonly TrainingMotionKeyframe[];
  readonly excellentRadius: readonly TrainingMotionKeyframe[];
}

export interface MyTrainingSession {
  readonly id: TrainingSessionId;
  readonly petId: PetId;
  readonly programKey: string;
  readonly intensity: TrainingIntensity;
  readonly status: TrainingSessionStatus;
  readonly cycleDurationMilliseconds: number;
  readonly motionPattern: TrainingMotionPattern;
  readonly motionPlan: TrainingMotionPlan;
  readonly startedAt: string;
  readonly expiresAt: string;
  readonly completedAt: string | null;
  readonly stopElapsedMilliseconds: number | null;
  readonly stopPositionMilli: number | null;
  readonly scoreMilli: number | null;
  readonly grade: TrainingResultGrade | null;
  readonly progressUnits: number;
  readonly riskChancePermille: number;
  readonly conditionApplied: boolean;
}

export type CareCallStatus = 'scheduled' | 'offered' | 'resolved' | 'expired';
export type CareCallResolutionKind = 'feed' | 'train' | 'clean' | 'sleep' | 'wake' | 'environment';
export type CareMistakeKind = 'hunger' | 'exhaustion' | 'sleep_preparation';
export type CareCallRepeatPolicy = 'none' | 'while_need_unresolved' | 'daily';

export interface MyCareCall {
  readonly id: string;
  readonly petId: PetId;
  readonly callKey: string;
  readonly definitionKey: string;
  readonly status: CareCallStatus;
  readonly displayName: string;
  readonly summary: string;
  readonly severity: 'gentle' | 'normal' | 'urgent';
  readonly mistakeKind: CareMistakeKind | null;
  readonly repeatPolicy: CareCallRepeatPolicy;
  readonly episodeNumber: number;
  readonly activeWindowStartedAt: string | null;
  readonly availableAt: string;
  readonly graceDeadline: string;
  readonly resolvedAt: string | null;
  readonly resolutionKind: CareCallResolutionKind | null;
}

export interface MyPartnerVPetStatus {
  readonly petId: PetId;
  readonly formSequence: number;
  readonly conditionHearts: number;
  readonly maximumConditionHearts: number;
  readonly careMistakes: number;
  readonly hungerMistakes: number;
  readonly exhaustionMistakes: number;
  readonly sleepPreparationMistakes: number;
  readonly consecutiveMistakes: number;
  readonly longestMistakeStreak: number;
  readonly successfulResponsesSinceLastMistake: number;
  readonly recoveryAfterMistakeCount: number;
  readonly stableCareStartedAt: string;
  readonly completedTrainings: number;
  readonly effortHearts: number;
  readonly maximumEffortHearts: number;
  readonly trainingsPerEffortHeart: number;
  readonly trainingsUntilNextEffortHeart: number;
  readonly updatedAt: string;
}

export interface MyCareMistakeEvent {
  readonly id: string;
  readonly petId: PetId;
  readonly callId: string;
  readonly callKey: string;
  readonly mistakeKind: CareMistakeKind;
  readonly severity: 'gentle' | 'normal' | 'urgent';
  readonly needValueAtExpiry: number;
  readonly conditionHeartsBefore: number;
  readonly conditionHeartsAfter: number;
  readonly totalMistakesAfter: number;
  readonly consecutiveMistakesAfter: number;
  readonly occurredAt: string;
}

export type HigherEvolutionBattleBand =
  'insufficient_battles' | 'blocked' | 'possible' | 'elevated' | 'guaranteed';

export interface MyPartnerBattleRecord {
  readonly petId: PetId;
  readonly formSequence: number;
  readonly currentFormBattles: number;
  readonly currentFormWins: number;
  readonly currentFormLosses: number;
  readonly currentFormDraws: number;
  readonly lifetimeBattles: number;
  readonly lifetimeWins: number;
  readonly lifetimeLosses: number;
  readonly lifetimeDraws: number;
  readonly lifetimeWinRatioPermille: number;
  readonly minimumCurrentFormBattles: number;
  readonly currentFormBattlesReady: boolean;
  readonly higherEvolutionBand: HigherEvolutionBattleBand;
  readonly higherEvolutionChancePermille: number;
  readonly updatedAt: string;
}

export type CinderlynResonanceState = 'forming' | 'responding' | 'ready';

export interface MyPollenCinderlynReadiness {
  readonly petId: PetId;
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: string;
  readonly resonanceState: CinderlynResonanceState;
  readonly resonanceReady: boolean;
  readonly maturityReadyAt: string;
  readonly recognizedHint: string;
  readonly resolvedCareCalls: number;
  readonly totalCareCalls: number;
}

export type RookieRouteResonanceState = 'forming' | 'responding' | 'ready';

export interface MyPollenRookieRoute {
  readonly id: string;
  readonly petId: PetId;
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: string;
  readonly resonanceState: RookieRouteResonanceState;
  readonly resonanceReady: boolean;
  readonly selected: boolean;
  readonly maturityReadyAt: string;
  readonly recognizedHint: string;
}

export interface MyPartnerBond {
  readonly petId: PetId;
  readonly experience: number;
  readonly levelKey: string;
  readonly levelDisplayName: string;
  readonly normalizedLevel: number;
  readonly nextLevelKey: string | null;
  readonly nextLevelDisplayName: string | null;
  readonly nextLevelMinimumExperience: number | null;
  readonly experienceIntoLevel: number;
  readonly experienceForNextLevel: number | null;
  readonly lastEventKey: string | null;
  readonly lastEventAt: string | null;
  readonly updatedAt: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
}

export type PersonalityDevelopmentState = 'forming' | 'emerging' | 'stable';

export interface MyPartnerPersonality {
  readonly petId: PetId;
  readonly developmentState: PersonalityDevelopmentState;
  readonly eventCount: number;
  readonly primaryLabelKey: string | null;
  readonly primaryDisplayName: string | null;
  readonly secondaryLabelKey: string | null;
  readonly secondaryDisplayName: string | null;
  readonly lastImpulseKey: string | null;
  readonly lastImpulseDisplayName: string | null;
  readonly lastActionKey: string | null;
  readonly lastImpulseAt: string | null;
  readonly updatedAt: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
}

export type EnvironmentDevelopmentState = 'forming' | 'emerging' | 'stable';

export interface MyPartnerEnvironment {
  readonly petId: PetId;
  readonly stateRevision: number;
  readonly developmentState: EnvironmentDevelopmentState;
  readonly eventCount: number;
  readonly primaryAffinityKey: string | null;
  readonly primaryDisplayName: string | null;
  readonly secondaryAffinityKey: string | null;
  readonly secondaryDisplayName: string | null;
  readonly lastExposureKey: string | null;
  readonly lastExposureDisplayName: string | null;
  readonly lastExposureAt: string | null;
  readonly updatedAt: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
}

export type TerrariumSlotKey = 'temperature' | 'humidity' | 'lighting' | 'water';
export type TerrariumComfortState = 'thriving' | 'comfortable' | 'unsettled' | 'distressed';
export type SanitationState = 'clean' | 'watch' | 'dirty' | 'hazardous';
export type WasteFreshness = 'fresh' | 'stale' | 'decomposing';
export const TERRARIUM_BACKGROUND_KEYS = [
  'background.wetland_grotto',
  'background.crystal_hollow',
  'background.sunscar_basin',
  'background.frost_canopy',
] as const;
export type TerrariumBackgroundKey = (typeof TERRARIUM_BACKGROUND_KEYS)[number];

export interface MyPartnerTerrarium {
  readonly petId: PetId;
  readonly partnerStatus: PartnerLibraryStatus;
  readonly selected: boolean;
  readonly stateRevision: number;
  readonly backgroundKey: TerrariumBackgroundKey;
  readonly preferenceKey: string | null;
  readonly preferenceDisplayName: string;
  readonly temperatureControlKey: string | null;
  readonly temperatureControlDisplayName: string | null;
  readonly humidityControlKey: string | null;
  readonly humidityControlDisplayName: string | null;
  readonly lightingControlKey: string | null;
  readonly lightingControlDisplayName: string | null;
  readonly waterControlKey: string | null;
  readonly waterControlDisplayName: string | null;
  readonly installedDecorationCount: number;
  readonly temperature: number;
  readonly humidity: number;
  readonly light: number;
  readonly water: number;
  readonly comfortState: TerrariumComfortState;
  readonly comfortMilli: number;
  readonly biologicalAgeRateMilli: number;
  readonly effectsPaused: boolean;
  readonly sanitationState: SanitationState;
  readonly activeWasteCount: number;
  readonly freshWasteCount: number;
  readonly staleWasteCount: number;
  readonly decomposingWasteCount: number;
  readonly overflowPressure: number;
  readonly hygieneDecayMultiplierMilli: number;
  readonly sanitationMoodDecayPerHour: number;
  readonly needsCleaning: boolean;
  readonly nextWasteAt: string | null;
  readonly updatedAt: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
}

export interface MyPartnerWasteItem {
  readonly id: string;
  readonly petId: PetId;
  readonly sequence: number;
  readonly wasteKey: string;
  readonly displayName: string;
  readonly freshness: WasteFreshness;
  readonly spawnedAt: string;
  readonly staleAt: string;
  readonly decomposingAt: string;
  readonly positionXMilli: number;
  readonly positionYMilli: number;
  readonly visualVariant: number;
}

export interface MySanitationCall {
  readonly id: string;
  readonly petId: PetId;
  readonly status: 'offered' | 'resolved';
  readonly displayName: string;
  readonly summary: string;
  readonly createdAt: string;
  readonly graceDeadline: string;
  readonly canGenerateCareMistake: false;
  readonly resolvedAt: string | null;
}

export type RandomEventInstanceShape = 'automatic' | 'choice' | 'timed_choice';
export type RandomEventInstanceStatus = 'offered' | 'resolved' | 'expired';
export type RandomEventResolutionSource = 'automatic' | 'player' | 'expiry_default';
export type RandomEventOutcomeOperator =
  | 'journal_observation'
  | 'research_clue'
  | 'care_delta'
  | 'personality_impulse'
  | 'bond_event'
  | 'environment_exposure'
  | 'evolution_evidence'
  | 'growth_timer_delta';

export interface MyRandomEvent {
  readonly id: RandomEventInstanceId;
  readonly petId: PetId;
  readonly eventKey: string;
  readonly definitionVersion: string;
  readonly shape: RandomEventInstanceShape;
  readonly status: RandomEventInstanceStatus;
  readonly displayName: string;
  readonly summary: string;
  readonly offeredAt: string;
  readonly responseDeadline: string | null;
  readonly resolvedChoiceKey: string | null;
  readonly resolvedChoiceDisplayName: string | null;
  readonly resolutionSource: RandomEventResolutionSource | null;
  readonly resolvedAt: string | null;
  readonly canResolve: boolean;
  readonly canDismiss: boolean;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
}

export interface MyRandomEventChoice {
  readonly id: string;
  readonly instanceId: RandomEventInstanceId;
  readonly choiceKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly ordinal: number;
  readonly isDefault: boolean;
}

export interface MyRandomEventOutcome {
  readonly id: string;
  readonly instanceId: RandomEventInstanceId;
  readonly operator: RandomEventOutcomeOperator;
  readonly stateDomain: string;
  readonly publicSummary: string;
  readonly stateRevisionAfter: number;
  readonly appliedAt: string;
}

export type PracticeBattleWinnerSide = 'player' | 'opponent';
export type PracticeBattleReason = 'combatant_defeated' | 'decision' | 'maximum_rounds';
export type PracticeBattleEventKind =
  | 'battle_started'
  | 'round_started'
  | 'energy_changed'
  | 'technique_used'
  | 'combatant_waited'
  | 'damage_applied'
  | 'barrier_changed'
  | 'health_changed'
  | 'status_changed'
  | 'battle_finished';

export interface MyPracticeBattle {
  readonly id: PracticeBattleId;
  readonly petId: PetId;
  readonly encounterKey: string;
  readonly encounterDisplayName: string;
  readonly encounterSummary: string;
  readonly playerSpeciesKey: string;
  readonly playerDisplayName: string;
  readonly opponentDisplayName: string;
  readonly status: 'completed';
  readonly winnerSide: PracticeBattleWinnerSide | null;
  readonly reason: PracticeBattleReason;
  readonly roundsCompleted: number;
  readonly eventCount: number;
  readonly playerMaximumHealth: number;
  readonly playerFinalHealth: number;
  readonly playerFinalEnergy: number;
  readonly playerFinalBarrier: number;
  readonly opponentMaximumHealth: number;
  readonly opponentFinalHealth: number;
  readonly opponentFinalEnergy: number;
  readonly opponentFinalBarrier: number;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly createdAt: string;
}

export type RichPracticeBattleEventKind =
  | PracticeBattleEventKind
  | 'effect_roll'
  | 'conditional_checked'
  | 'modifier_changed'
  | 'field_changed'
  | 'reaction_triggered'
  | 'reaction_suppressed';

export interface MyRichPracticeBattle {
  readonly id: RichPracticeBattleId;
  readonly petId: PetId;
  readonly techniqueKey: string;
  readonly techniqueDisplayName: string;
  readonly playerSpeciesKey: string;
  readonly playerDisplayName: string;
  readonly opponentDisplayName: string;
  readonly status: 'completed';
  readonly winnerSide: PracticeBattleWinnerSide | null;
  readonly reason: PracticeBattleReason;
  readonly roundsCompleted: number;
  readonly eventCount: number;
  readonly randomRollsConsumed: number;
  readonly playerMaximumHealth: number;
  readonly playerFinalHealth: number;
  readonly playerFinalEnergy: number;
  readonly playerFinalBarrier: number;
  readonly opponentMaximumHealth: number;
  readonly opponentFinalHealth: number;
  readonly opponentFinalEnergy: number;
  readonly opponentFinalBarrier: number;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly createdAt: string;
}

export interface MyRichPracticeBattleEvent {
  readonly id: string;
  readonly battleId: RichPracticeBattleId;
  readonly sequence: number;
  readonly kind: RichPracticeBattleEventKind;
  readonly round: number | null;
  readonly eventJson: string;
  readonly occurredAt: string;
}

export type TeamBattleMode = 'pvp' | 'pve';
export type TeamBattleSide = 'alpha' | 'beta';
export type TeamBattleController = 'player' | 'computer';
export type TeamBattleReason = 'team_defeated' | 'decision' | 'maximum_rounds';
export type TeamBattleTargetPreference = 'lowest_health' | 'highest_health' | 'lowest_id';
export type TeamBattleTacticKey =
  'balanced' | 'focus_fire' | 'break_frontline' | 'controlled_advance';
export type TeamBattleDeploymentSlotKey =
  'front_1' | 'front_2' | 'front_3' | 'front_4' | 'back_1' | 'back_2' | 'back_3' | 'back_4';
export type TeamBattleEventKind =
  | 'battle_started'
  | 'round_started'
  | 'energy_changed'
  | 'combatant_moved'
  | 'movement_replanned'
  | 'movement_interrupted'
  | 'forced_movement_applied'
  | 'collision_damage_applied'
  | 'terrain_created'
  | 'terrain_damaged'
  | 'terrain_repaired'
  | 'terrain_reinforced'
  | 'field_effect_applied'
  | 'terrain_removed'
  | 'cast_started'
  | 'cast_interrupted'
  | 'projectile_launched'
  | 'projectile_travelled'
  | 'projectile_collided'
  | 'projectile_impacted'
  | 'combatant_waited'
  | 'technique_used'
  | 'recovery_completed'
  | 'target_roll'
  | 'status_roll'
  | 'damage_applied'
  | 'health_changed'
  | 'barrier_changed'
  | 'status_changed'
  | 'combatant_defeated'
  | 'battle_finished';

export type DungeonDifficulty = 'tutorial' | 'gentle' | 'standard' | 'demanding';
export type DungeonProgressStatus = 'ready' | 'in_progress' | 'rebuilding' | 'locked';

export interface DungeonEnemyPreview {
  readonly ordinal: number;
  readonly speciesKey: string;
  readonly displayName: string;
  readonly fieldFauna: boolean;
  readonly boss: boolean;
  readonly maximumHealth: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
  readonly behaviorProfileKey: string;
  readonly techniqueKeys: readonly string[];
}

export interface DungeonRewardPreview {
  readonly currency: number;
  readonly partnerExperience: number;
  readonly organicMatter: number;
  readonly mineralFragments: number;
  readonly salvagedComponents: number;
  readonly medicinalSamples: number;
  readonly livingCultures: number;
  readonly anomalousResidue: number;
}

export interface MyDungeonOption {
  readonly dungeonKey: string;
  readonly regionKey: string;
  readonly displayName: string;
  readonly subtitle: string;
  readonly summary: string;
  readonly difficulty: DungeonDifficulty;
  readonly totalFloors: number;
  readonly nextFloorOrdinal: number;
  readonly highestFloorCompleted: number;
  readonly attemptNumber: number;
  readonly clearCount: number;
  readonly firstClearCompleted: boolean;
  readonly status: DungeonProgressStatus;
  readonly unlocked: boolean;
  readonly canEnter: boolean;
  readonly lockedReason: string | null;
  readonly rebuildReadyAt: string | null;
  readonly rebuildSeconds: number;
  readonly lastBattleId: TeamBattleId | null;
  readonly nextReward: DungeonRewardPreview;
}

export interface MyDungeonFloor {
  readonly id: string;
  readonly dungeonKey: string;
  readonly floorOrdinal: number;
  readonly displayName: string;
  readonly summary: string;
  readonly formatLabel: string;
  readonly playerCombatantCount: number;
  readonly enemyCombatantCount: number;
  readonly current: boolean;
  readonly completedInAttempt: boolean;
  readonly enemies: readonly DungeonEnemyPreview[];
}

export interface MyDungeonFloorResult {
  readonly id: string;
  readonly dungeonKey: string;
  readonly dungeonDisplayName: string;
  readonly attemptNumber: number;
  readonly floorOrdinal: number;
  readonly floorDisplayName: string;
  readonly battleId: TeamBattleId;
  readonly won: boolean;
  readonly dungeonCompleted: boolean;
  readonly progressReset: boolean;
  readonly occurredAt: string;
}

export interface MyTeamBattle {
  readonly id: TeamBattleId;
  readonly mode: TeamBattleMode;
  readonly encounterKey: string;
  readonly encounterDisplayName: string;
  readonly status: 'completed';
  readonly winnerSide: TeamBattleSide | null;
  readonly reason: TeamBattleReason;
  readonly roundsCompleted: number;
  readonly eventCount: number;
  readonly randomRollsConsumed: number;
  readonly alphaController: TeamBattleController;
  readonly alphaOwnerId: string;
  readonly betaController: TeamBattleController;
  readonly betaOwnerId: string;
  readonly alphaCombatantCount: number;
  readonly betaCombatantCount: number;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly createdAt: string;
}

export interface MyTeamBattleCombatant {
  readonly id: string;
  readonly battleId: TeamBattleId;
  readonly side: TeamBattleSide;
  readonly controller: TeamBattleController;
  readonly ownerId: string;
  readonly combatantId: string;
  readonly petId: PetId | null;
  readonly speciesKey: string;
  readonly displayName: string;
  readonly ordinal: number;
  readonly maximumHealth: number;
  readonly finalHealth: number;
  readonly finalEnergy: number;
  readonly finalBarrier: number;
  readonly defeated: boolean;
}

export interface MyTeamBattleEvent {
  readonly id: string;
  readonly battleId: TeamBattleId;
  readonly sequence: number;
  readonly kind: TeamBattleEventKind;
  readonly round: number | null;
  readonly eventJson: string;
  readonly occurredAt: string;
}

export type TeamBattleChallengeDirection = 'incoming' | 'outgoing';
export type TeamBattleChallengeStatus =
  'offered' | 'declined' | 'cancelled' | 'resolved' | 'expired';

export interface MyTeamBattleChallenge {
  readonly id: string;
  readonly direction: TeamBattleChallengeDirection;
  readonly challengerUsername: string;
  readonly challengerDisplayName: string;
  readonly opponentUsername: string;
  readonly opponentDisplayName: string;
  readonly status: TeamBattleChallengeStatus;
  readonly challengerCombatantCount: number;
  readonly opponentCombatantCount: number;
  readonly battleId: TeamBattleId | null;
  readonly createdAt: string;
  readonly expiresAt: string;
  readonly respondedAt: string | null;
  readonly canAccept: boolean;
  readonly canDecline: boolean;
  readonly canCancel: boolean;
}

export interface MyRichTechniqueCatalogEntry {
  readonly id: string;
  readonly petId: PetId;
  readonly techniqueKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly school: SharedTechniqueSchool;
  readonly category: SharedTechniqueCategory;
  readonly targetPattern: SharedTechniqueTargetPattern;
  readonly energyCost: number;
  readonly accuracyBasisPoints: number;
  readonly cooldownRounds: number;
  readonly power: number | null;
  readonly barrierAmount: number | null;
  readonly statusKey: string | null;
  readonly statusDisplayName: string | null;
  readonly statusChanceBasisPoints: number | null;
  readonly contactReactionStatusKey: string | null;
  readonly contactReactionStatusDisplayName: string | null;
  readonly contactReactionChanceBasisPoints: number | null;
  readonly compatible: boolean;
  readonly known: boolean;
}

export interface MyPracticeEncounter {
  readonly encounterKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly opponentDisplayName: string;
  readonly rewardPolicy: 'none';
}

export type CombatTechniqueCategory = 'attack' | 'defence' | 'support' | 'control';
export type SharedTechniqueTargetPattern =
  | 'self'
  | 'single_enemy'
  | 'single_ally'
  | 'all_enemies'
  | 'all_party_allies'
  | 'all_allies'
  | 'all_combatants'
  | 'all_other_combatants'
  | 'battlefield';

export type SharedTechniqueSchool =
  'body' | 'ember' | 'current' | 'gale' | 'stone' | 'bloom' | 'venom' | 'resonance';

export type SharedTechniqueCategory = CombatTechniqueCategory;
export type SharedTechniqueAvailabilityState =
  'locked' | 'available_to_learn' | 'known' | 'dormant' | 'equipped' | 'format_restricted';
export type TechniqueKnowledgeSource =
  | 'evolution'
  | 'level_unlock'
  | 'migration_backfill'
  | 'species_mastery_backfill'
  | 'account_unlock';

export interface MyKnownTechnique {
  readonly id: string;
  readonly petId: PetId;
  readonly techniqueKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly category: CombatTechniqueCategory;
  readonly source: TechniqueKnowledgeSource;
  readonly sourceRef: string | null;
  readonly unlockLevel: number | null;
  readonly learnedAt: string;
}

export interface MyCombatLoadout {
  readonly petId: PetId;
  readonly revision: number;
  readonly equippedTechniqueKeys: readonly string[];
  readonly strategyTechniqueKeys: readonly string[];
  readonly updatedAt: string;
}

export interface MyTechniqueLibraryEntry {
  readonly id: string;
  readonly techniqueKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly school: string;
  readonly category: CombatTechniqueCategory;
  readonly targetPattern: SharedTechniqueTargetPattern;
  readonly minimumStage: string;
  readonly accuracyBasisPoints: number;
  readonly energyCost: number;
  readonly cooldownRounds: number;
  readonly priority: number;
  readonly source: 'species_mastery_backfill' | 'account_unlock';
  readonly sourceRef: string;
  readonly unlockedAt: string;
  readonly compatibleSpeciesCount: number;
}

export interface MyPartnerTechniqueAvailability {
  readonly id: string;
  readonly petId: PetId;
  readonly techniqueKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly techniqueKind: 'signature' | 'shared';
  readonly school: string | null;
  readonly category: CombatTechniqueCategory;
  readonly targetPattern: SharedTechniqueTargetPattern;
  readonly minimumStage: string;
  readonly accuracyBasisPoints: number;
  readonly energyCost: number;
  readonly cooldownRounds: number;
  readonly availabilityState: SharedTechniqueAvailabilityState;
  readonly compatible: boolean;
  readonly known: boolean;
  readonly equipped: boolean;
  readonly source: TechniqueKnowledgeSource | null;
  readonly sourceRef: string | null;
}

export interface MyCombatLoadoutStatus {
  readonly petId: PetId;
  readonly state: 'valid' | 'repair_required';
  readonly incompatibleTechniqueKeys: readonly string[];
}

export type PartnerHealthStatus = 'healthy' | 'condition' | 'recovering';
export type HealthConditionSeverity = 'mild' | 'moderate' | 'severe';
export type HealthEventType = 'condition_started' | 'treatment_started' | 'recovered';

export interface MyPartnerHealth {
  readonly petId: PetId;
  readonly revision: number;
  readonly status: PartnerHealthStatus;
  readonly conditionKey: string | null;
  readonly conditionDisplayName: string | null;
  readonly conditionSummary: string | null;
  readonly symptomSummary: string | null;
  readonly severity: number;
  readonly severityKey: HealthConditionSeverity | null;
  readonly treatmentKey: string | null;
  readonly treatmentDisplayName: string | null;
  readonly treatmentSummary: string | null;
  readonly recoveryReadyAt: string | null;
  readonly updatedAt: string;
}

export interface MyHealthEvent {
  readonly id: string;
  readonly petId: PetId;
  readonly eventType: HealthEventType;
  readonly conditionKey: string | null;
  readonly conditionDisplayName: string | null;
  readonly treatmentKey: string | null;
  readonly treatmentDisplayName: string | null;
  readonly statusBefore: PartnerHealthStatus;
  readonly statusAfter: PartnerHealthStatus;
  readonly revisionBefore: number;
  readonly revisionAfter: number;
  readonly occurredAt: string;
}

export interface MyHealthCall {
  readonly id: string;
  readonly petId: PetId;
  readonly conditionKey: string;
  readonly status: 'offered' | 'resolved';
  readonly displayName: string;
  readonly summary: string;
  readonly createdAt: string;
  readonly graceDeadline: string;
  readonly canGenerateCareMistake: false;
  readonly resolvedAt: string | null;
  readonly treatmentKey: string | null;
}

export type PartnerInjuryStatus = 'healthy' | 'untreated' | 'recovering';
export type InjurySeverity = 'minor' | 'moderate' | 'severe';
export type InjuryBodyRegion =
  'head' | 'torso' | 'forelimb' | 'hindlimb' | 'tail' | 'plate' | 'membrane';
export type InjuryEventType =
  'injury_started' | 'treatment_started' | 'recovered' | 'permanent_wound_recorded';
export type PermanentWoundStat = 'maximumHealth' | 'attack' | 'defence' | 'speed';

export interface MyPartnerInjury {
  readonly petId: PetId;
  readonly revision: number;
  readonly status: PartnerInjuryStatus;
  readonly injuryKey: string | null;
  readonly injuryDisplayName: string | null;
  readonly injurySummary: string | null;
  readonly symptomSummary: string | null;
  readonly severity: InjurySeverity | null;
  readonly bodyRegion: InjuryBodyRegion | null;
  readonly sourceKind: string | null;
  readonly sourceRef: string | null;
  readonly treatmentKey: string | null;
  readonly treatmentDisplayName: string | null;
  readonly treatmentSummary: string | null;
  readonly recoveryReadyAt: string | null;
  readonly permanentCandidate: boolean;
  readonly canStartTreatment: boolean;
  readonly updatedAt: string;
}

export interface MyInjuryEvent {
  readonly id: string;
  readonly petId: PetId;
  readonly eventType: InjuryEventType;
  readonly injuryKey: string | null;
  readonly injuryDisplayName: string | null;
  readonly treatmentKey: string | null;
  readonly treatmentDisplayName: string | null;
  readonly permanentWoundKey: string | null;
  readonly permanentWoundDisplayName: string | null;
  readonly bodyRegion: InjuryBodyRegion | null;
  readonly statusBefore: PartnerInjuryStatus;
  readonly statusAfter: PartnerInjuryStatus;
  readonly revisionBefore: number;
  readonly revisionAfter: number;
  readonly sourceKind: string;
  readonly sourceRef: string | null;
  readonly occurredAt: string;
}

export interface MyInjuryCall {
  readonly id: string;
  readonly petId: PetId;
  readonly injuryKey: string;
  readonly status: 'offered' | 'resolved';
  readonly displayName: string;
  readonly summary: string;
  readonly createdAt: string;
  readonly graceDeadline: string;
  readonly canGenerateCareMistake: false;
  readonly resolvedAt: string | null;
  readonly treatmentKey: string | null;
}

export interface MyPermanentWound {
  readonly petId: PetId;
  readonly woundKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly sourceInjuryKey: string;
  readonly sourceInjuryDisplayName: string;
  readonly bodyRegion: InjuryBodyRegion;
  readonly sourceBattleId: string;
  readonly stat: PermanentWoundStat;
  readonly multiplierMilli: number;
  readonly recordedAt: string;
}

export interface MyPvpInjuryRoll {
  readonly id: string;
  readonly battleId: string;
  readonly petId: PetId;
  readonly opponentPlayerId: PlayerId;
  readonly eligibilityReason: string;
  readonly eligible: boolean;
  readonly injuryChancePermille: number;
  readonly injuryRollPermille: number;
  readonly permanentChancePermille: number;
  readonly permanentRollPermille: number;
  readonly injuryApplied: boolean;
  readonly permanentApplied: boolean;
  readonly injuryKey: string | null;
  readonly injuryDisplayName: string | null;
  readonly bodyRegion: InjuryBodyRegion | null;
  readonly occurredAt: string;
}

export interface MyPartnerProgression {
  readonly petId: PetId;
  readonly revision: number;
  readonly experience: number;
  readonly level: number;
  readonly levelDisplayName: string;
  readonly currentLevelMinimumExperience: number;
  readonly nextLevel: number | null;
  readonly nextLevelDisplayName: string | null;
  readonly nextLevelMinimumExperience: number | null;
  readonly experienceIntoLevel: number;
  readonly experienceForNextLevel: number | null;
  readonly nextTechniqueUnlockLevel: number | null;
  readonly nextTechniqueUnlockDisplayName: string | null;
  readonly updatedAt: string;
}

export interface MyProgressionEvent {
  readonly id: string;
  readonly petId: PetId;
  readonly sourceKind: 'practice_battle' | 'legacy_egg' | 'expedition' | 'dungeon';
  readonly sourceRef: string;
  readonly rewardKey: string;
  readonly rewardDisplayName: string;
  readonly experienceDelta: number;
  readonly experienceBefore: number;
  readonly experienceAfter: number;
  readonly levelBefore: number;
  readonly levelAfter: number;
  readonly revisionBefore: number;
  readonly revisionAfter: number;
  readonly occurredAt: string;
}

export type SpeciesJournalDiscoveryState = 'hatched' | 'evolved';
export type SpeciesResearchState = 'recognized' | 'observed' | 'researched' | 'mastered';

export type AccountProgressionSourceKind =
  | 'hatch'
  | 'evolution'
  | 'technique_unlock'
  | 'practice_battle'
  | 'rich_practice_battle'
  | 'team_battle'
  | 'journal_observation'
  | 'research_clue';

export interface MyAccountProgression {
  readonly playerId: PlayerId;
  readonly revision: number;
  readonly experience: number;
  readonly level: number;
  readonly title: string;
  readonly currentLevelMinimumExperience: number;
  readonly nextLevel: number | null;
  readonly nextLevelMinimumExperience: number | null;
  readonly experienceIntoLevel: number;
  readonly experienceForNextLevel: number | null;
  readonly updatedAt: string;
}

export interface MyAccountProgressionEvent {
  readonly id: string;
  readonly sourceKind: AccountProgressionSourceKind;
  readonly sourceRef: string;
  readonly experienceDelta: number;
  readonly experienceBefore: number;
  readonly experienceAfter: number;
  readonly levelBefore: number;
  readonly levelAfter: number;
  readonly occurredAt: string;
}

export interface MySpeciesResearch {
  readonly speciesKey: string;
  readonly displayName: string;
  readonly state: SpeciesResearchState;
  readonly points: number;
  readonly nextState: SpeciesResearchState | null;
  readonly nextStateThreshold: number | null;
  readonly pointsToNextState: number | null;
  readonly formCount: number;
  readonly observationCount: number;
  readonly clueCount: number;
  readonly battleCount: number;
  readonly missionCount: number;
  readonly firstRecognizedAt: string;
  readonly lastAdvancedAt: string;
  readonly updatedAt: string;
}

export interface MyResearchClue {
  readonly id: string;
  readonly petId: PetId;
  readonly speciesKey: string;
  readonly speciesDisplayName: string;
  readonly clueKey: string;
  readonly text: string;
  readonly formSequence: number;
  readonly occurredAt: string;
}

export interface MyMissionUnlock {
  readonly unlockKey: string;
  readonly missionKey: string;
  readonly unlockType: string;
  readonly displayName: string;
  readonly summary: string;
  readonly sourceRef: string;
  readonly unlockedAt: string;
}

export interface MyAchievement {
  readonly achievementKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly category: string;
  readonly progress: number;
  readonly target: number;
  readonly unlocked: boolean;
  readonly unlockedAt: string | null;
  readonly updatedAt: string;
}

export type WorldMonthKey =
  | 'month.brumel'
  | 'month.rivia'
  | 'month.viren'
  | 'month.floren'
  | 'month.aureth'
  | 'month.celes'
  | 'month.sol'
  | 'month.zephra'
  | 'month.fructa'
  | 'month.vesper'
  | 'month.nivara'
  | 'month.umbrin'
  | 'month.stillara';
export type WorldWeekdayKey =
  | 'weekday.luma'
  | 'weekday.terra'
  | 'weekday.virida'
  | 'weekday.caela'
  | 'weekday.fera'
  | 'weekday.vespera'
  | 'weekday.noctis';
export type WorldMonthPhaseKey = 'phase.opening' | 'phase.rising' | 'phase.crest' | 'phase.turning';
export type WorldSeasonKey =
  | 'season.rootwake'
  | 'season.bloomreach'
  | 'season.high_sol'
  | 'season.driftfall'
  | 'season.deepquiet';
export type WorldSpecialDayKey = 'special_day.leap_day' | 'special_day.year_day';
export type FirstReachLocationKind = 'settlement' | 'expedition_region';

export const WORLD_MONTH_CATALOG: readonly Readonly<{
  key: WorldMonthKey;
  displayName: string;
  ordinal: number;
  seasonKey: WorldSeasonKey;
}>[] = Object.freeze([
  { key: 'month.brumel', displayName: 'Brumel', ordinal: 1, seasonKey: 'season.rootwake' },
  { key: 'month.rivia', displayName: 'Rivia', ordinal: 2, seasonKey: 'season.rootwake' },
  { key: 'month.viren', displayName: 'Viren', ordinal: 3, seasonKey: 'season.rootwake' },
  { key: 'month.floren', displayName: 'Floren', ordinal: 4, seasonKey: 'season.bloomreach' },
  { key: 'month.aureth', displayName: 'Aureth', ordinal: 5, seasonKey: 'season.bloomreach' },
  { key: 'month.celes', displayName: 'Celes', ordinal: 6, seasonKey: 'season.bloomreach' },
  { key: 'month.sol', displayName: 'Sol', ordinal: 7, seasonKey: 'season.high_sol' },
  { key: 'month.zephra', displayName: 'Zephra', ordinal: 8, seasonKey: 'season.driftfall' },
  { key: 'month.fructa', displayName: 'Fructa', ordinal: 9, seasonKey: 'season.driftfall' },
  { key: 'month.vesper', displayName: 'Vesper', ordinal: 10, seasonKey: 'season.driftfall' },
  { key: 'month.nivara', displayName: 'Nivara', ordinal: 11, seasonKey: 'season.deepquiet' },
  { key: 'month.umbrin', displayName: 'Umbrin', ordinal: 12, seasonKey: 'season.deepquiet' },
  { key: 'month.stillara', displayName: 'Stillara', ordinal: 13, seasonKey: 'season.deepquiet' },
]);

export const WORLD_WEEKDAY_CATALOG: readonly Readonly<{
  key: WorldWeekdayKey;
  displayName: string;
  ordinal: number;
}>[] = Object.freeze([
  { key: 'weekday.luma', displayName: 'Luma', ordinal: 1 },
  { key: 'weekday.terra', displayName: 'Terra', ordinal: 2 },
  { key: 'weekday.virida', displayName: 'Virida', ordinal: 3 },
  { key: 'weekday.caela', displayName: 'Caela', ordinal: 4 },
  { key: 'weekday.fera', displayName: 'Fera', ordinal: 5 },
  { key: 'weekday.vespera', displayName: 'Vespera', ordinal: 6 },
  { key: 'weekday.noctis', displayName: 'Noctis', ordinal: 7 },
]);

export const WORLD_SEASON_CATALOG: readonly Readonly<{
  key: WorldSeasonKey;
  displayName: string;
  summary: string;
}>[] = Object.freeze([
  {
    key: 'season.rootwake',
    displayName: 'Rootwake',
    summary: 'Thaw, emergence, and first migrations.',
  },
  {
    key: 'season.bloomreach',
    displayName: 'Bloomreach',
    summary: 'Growth, nesting, and medicinal abundance.',
  },
  {
    key: 'season.high_sol',
    displayName: 'High Sol',
    summary: 'Heat, storms, flowering, and anomalies.',
  },
  {
    key: 'season.driftfall',
    displayName: 'Driftfall',
    summary: 'Seed dispersal, harvest, and long migrations.',
  },
  {
    key: 'season.deepquiet',
    displayName: 'Deepquiet',
    summary: 'Dormancy, cold clarity, and preserved traces.',
  },
]);

export interface WorldCalendarState {
  readonly dateKey: string;
  readonly displayName: string;
  readonly year: number;
  readonly gregorianDate: string;
  readonly dayOfYear: number;
  readonly leapYear: boolean;
  readonly monthKey: WorldMonthKey | null;
  readonly monthDisplayName: string | null;
  readonly monthOrdinal: number | null;
  readonly dayOfMonth: number | null;
  readonly weekOfMonth: number | null;
  readonly weekdayKey: WorldWeekdayKey | null;
  readonly weekdayDisplayName: string | null;
  readonly phaseKey: WorldMonthPhaseKey | null;
  readonly phaseDisplayName: string | null;
  readonly seasonKey: WorldSeasonKey;
  readonly seasonDisplayName: string;
  readonly seasonSummary: string;
  readonly specialDayKey: WorldSpecialDayKey | null;
  readonly specialDayDisplayName: string | null;
  readonly dayStartedAt: string;
  readonly dayEndsAt: string;
}

export interface WorldRegionSeason {
  readonly expressionKey: string;
  readonly locationKey: string;
  readonly locationKind: FirstReachLocationKind;
  readonly locationDisplayName: string;
  readonly seasonKey: WorldSeasonKey;
  readonly seasonDisplayName: string;
  readonly displayName: string;
  readonly summary: string;
  readonly positionXMilli: number;
  readonly positionYMilli: number;
  readonly elevationMilli: number;
  readonly lockedContinuation: string;
  readonly temperatureModifierMilli: number;
  readonly moistureModifierMilli: number;
  readonly windModifierMilli: number;
  readonly instabilityModifierMilli: number;
  readonly biologicalActivityModifierMilli: number;
}

export type ExpeditionDifficulty = 'gentle' | 'standard' | 'demanding';
export type ExpeditionRunStatus = 'active' | 'completed';
export type ExpeditionEventTone = 'pending' | 'positive' | 'negative' | 'neutral';
export type ExpeditionHazardKind = 'terrain' | 'weather' | 'exertion' | 'contamination';
export type ExpeditionAdverseOutcome = 'none' | 'condition' | 'injury';
export type ExpeditionWeatherKey =
  | 'weather.clear_skies'
  | 'weather.soft_rain'
  | 'weather.heavy_rain'
  | 'weather.low_fog'
  | 'weather.strong_wind'
  | 'weather.dry_heat'
  | 'weather.cold_snap'
  | 'weather.thunderstorm';
export type ExpeditionWeatherSeverity = 'calm' | 'mild' | 'harsh' | 'severe';
export type ExpeditionMaterialKind =
  | 'organic_matter'
  | 'mineral_fragments'
  | 'salvaged_components'
  | 'medicinal_samples'
  | 'living_cultures'
  | 'anomalous_residue';
export type ExpeditionProvisionKey = 'provision.field_rations' | 'provision.medical_kit';
export type ExpeditionEquipmentKey =
  'equipment.weather_cloak' | 'equipment.climbing_harness' | 'equipment.sample_case';
export type ExpeditionPreparationItemKind = 'provision' | 'equipment';

export interface StartExpeditionInput {
  readonly commandId: CommandId;
  readonly petId: PetId;
  readonly regionKey: string;
  readonly durationMinutes: number;
  readonly fieldRationsPacked: boolean;
  readonly medicalKitPacked: boolean;
  readonly equipmentKey: ExpeditionEquipmentKey | null;
}

export interface CraftExpeditionItemInput {
  readonly commandId: CommandId;
  readonly itemKey: ExpeditionProvisionKey | ExpeditionEquipmentKey;
  readonly quantity: number;
}

export interface MyExpeditionRegionOption {
  readonly optionId: string;
  readonly regionKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly difficulty: ExpeditionDifficulty;
  readonly durationMinutes: number;
  readonly durationDisplayName: string;
  readonly eventCount: number;
  readonly baseCurrencyReward: number;
  readonly basePartnerExperienceReward: number;
}

export interface MyExpeditionPreparationOption {
  readonly itemKey: ExpeditionProvisionKey | ExpeditionEquipmentKey;
  readonly itemKind: ExpeditionPreparationItemKind;
  readonly displayName: string;
  readonly summary: string;
  readonly quantity: number;
  readonly durability: number | null;
  readonly maxDurability: number | null;
  readonly organicMatterCost: number;
  readonly mineralFragmentsCost: number;
  readonly salvagedComponentsCost: number;
  readonly medicinalSamplesCost: number;
  readonly livingCulturesCost: number;
  readonly anomalousResidueCost: number;
  readonly effectSummary: string;
}

export interface MyExpeditionWeatherForecast {
  readonly forecastId: string;
  readonly regionKey: string;
  readonly regionDisplayName: string;
  readonly periodIndex: number;
  readonly current: boolean;
  readonly weatherKey: ExpeditionWeatherKey;
  readonly weatherDisplayName: string;
  readonly weatherSummary: string;
  readonly severity: ExpeditionWeatherSeverity;
  readonly riskSummary: string;
  readonly resourceSummary: string;
  readonly startsAt: string;
  readonly endsAt: string;
}

export interface MyExpeditionRun {
  readonly runId: ExpeditionRunId;
  readonly petId: PetId;
  readonly petDisplayName: string;
  readonly speciesKey: string;
  readonly speciesDisplayName: string;
  readonly regionKey: string;
  readonly regionDisplayName: string;
  readonly durationMinutes: number;
  readonly status: ExpeditionRunStatus;
  readonly fieldRationsPacked: boolean;
  readonly medicalKitPacked: boolean;
  readonly equipmentKey: ExpeditionEquipmentKey | null;
  readonly departureWeatherKey: ExpeditionWeatherKey | null;
  readonly departureWeatherDisplayName: string | null;
  readonly departureWeatherSummary: string | null;
  readonly departureWeatherSeverity: ExpeditionWeatherSeverity | null;
  readonly eventCount: number;
  readonly revealedEventCount: number;
  readonly conditionOutcomeCount: number;
  readonly injuryOutcomeCount: number;
  readonly mitigatedRiskCount: number;
  readonly currencyReward: number | null;
  readonly partnerExperienceReward: number | null;
  readonly organicMatterReward: number | null;
  readonly mineralFragmentsReward: number | null;
  readonly salvagedComponentsReward: number | null;
  readonly medicinalSamplesReward: number | null;
  readonly livingCulturesReward: number | null;
  readonly anomalousResidueReward: number | null;
  readonly startedAt: string;
  readonly endsAt: string;
  readonly completedAt: string | null;
  readonly rewardsAwardedAt: string | null;
}

export interface MyExpeditionTimelineEvent {
  readonly eventId: string;
  readonly runId: ExpeditionRunId;
  readonly ordinal: number;
  readonly revealAt: string;
  readonly revealed: boolean;
  readonly revealedAt: string | null;
  readonly tone: ExpeditionEventTone;
  readonly title: string;
  readonly summary: string;
  readonly currencyReward: number | null;
  readonly materialKind: ExpeditionMaterialKind | null;
  readonly materialAmount: number | null;
  readonly partnerExperienceReward: number | null;
  readonly hazardKind: ExpeditionHazardKind | null;
  readonly adverseOutcome: ExpeditionAdverseOutcome | null;
  readonly mitigationKey: ExpeditionProvisionKey | ExpeditionEquipmentKey | null;
  readonly weatherKey: ExpeditionWeatherKey | null;
  readonly weatherDisplayName: string | null;
  readonly weatherSummary: string | null;
  readonly weatherSeverity: ExpeditionWeatherSeverity | null;
  readonly consequenceKey: string | null;
  readonly consequenceDisplayName: string | null;
  readonly consequenceSummary: string | null;
}

export interface MyExpeditionWallet {
  readonly playerId: PlayerId;
  readonly revision: number;
  readonly currency: number;
  readonly organicMatter: number;
  readonly mineralFragments: number;
  readonly salvagedComponents: number;
  readonly medicinalSamples: number;
  readonly livingCultures: number;
  readonly anomalousResidue: number;
  readonly updatedAt: string;
}

export type EvolutionTreeNodeVisibility = 'discovered' | 'hinted' | 'unknown';
export type EvolutionTreeEdgeStatus = 'discovered' | 'hinted' | 'unknown';

export interface MyEvolutionTreeNode {
  readonly lineKey: string;
  readonly nodeId: string;
  readonly speciesKey: string | null;
  readonly displayName: string;
  readonly stage: string;
  readonly visibility: EvolutionTreeNodeVisibility;
  readonly researchState: SpeciesResearchState | null;
}

export interface MyEvolutionTreeEdge {
  readonly lineKey: string;
  readonly edgeId: string;
  readonly sourceNodeId: string;
  readonly targetNodeId: string;
  readonly routeKey: string | null;
  readonly status: EvolutionTreeEdgeStatus;
  readonly publicHint: string | null;
}

export interface MySpeciesJournalEntry {
  readonly speciesKey: string;
  readonly displayName: string;
  readonly stage: string;
  readonly discoveryState: SpeciesJournalDiscoveryState;
  readonly firstDiscoveredAt: string;
  readonly lastDiscoveredAt: string;
  readonly formVisitCount: number;
  readonly raisedPartnerCount: number;
  readonly currentPartnerCount: number;
  readonly discoveredRouteCount: number;
  readonly latestRouteKey: string | null;
  readonly researchState: SpeciesResearchState;
  readonly researchPoints: number;
  readonly nextResearchState: SpeciesResearchState | null;
  readonly pointsToNextResearchState: number | null;
}

export interface MyTechniqueJournalEntry {
  readonly techniqueKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly category: CombatTechniqueCategory;
  readonly firstLearnedAt: string;
  readonly lastLearnedAt: string;
  readonly knownPartnerCount: number;
  readonly activePartnerKnows: boolean;
  readonly currentlyEquipped: boolean;
  readonly learnedViaEvolution: boolean;
  readonly learnedViaLevel: boolean;
  readonly learnedViaBackfill: boolean;
  readonly earliestUnlockLevel: number | null;
}

export interface MyPartnerArchiveEntry {
  readonly petId: PetId;
  readonly nickname: string | null;
  readonly speciesKey: string;
  readonly displayName: string;
  readonly stage: string;
  readonly status: string;
  readonly bornAt: string;
  readonly active: boolean;
  readonly firstFormAt: string;
  readonly lastFormAt: string;
  readonly formCount: number;
  readonly discoveredRouteCount: number;
  readonly knownTechniqueCount: number;
  readonly practiceBattleCount: number;
  readonly experience: number;
  readonly level: number;
}

export interface MyPartnerLibraryCapacity {
  readonly playerId: PlayerId;
  readonly raisingSlots: number;
  readonly librarySlots: number;
  readonly raisingCount: number;
  readonly restingCount: number;
  readonly partnerCount: number;
  readonly availableRaisingSlots: number;
  readonly availableLibrarySlots: number;
  readonly tutorialCompanionEggClaimed: boolean;
  readonly tutorialCompanionEggAvailable: boolean;
}

export type PartnerLibraryStatus = 'active' | 'resting' | 'deceased';
export type PartnerLibraryStorageBlockReason =
  'not_raising' | 'egg' | 'health_condition' | 'injury' | 'mortality_restriction';

export type PartnerLifeStage = 'young' | 'mature' | 'senior' | 'frail';
export type PartnerMortalityStatus = 'stable' | 'critical_pending_notice' | 'critical' | 'deceased';
export type PartnerMortalityCause =
  | 'mortality.natural_age'
  | 'mortality.care_mistakes'
  | 'mortality.frail_care_mistakes'
  | 'mortality.condition_episodes'
  | 'mortality.injury_episodes'
  | 'mortality.untreated_condition';

export interface MyPartnerLifecycle {
  readonly petId: PetId;
  readonly biologicalAgeSeconds: number;
  readonly biologicalAgeRateMilli: number;
  readonly lifeStage: PartnerLifeStage;
  readonly mortalityStatus: PartnerMortalityStatus;
  readonly mortalityCause: PartnerMortalityCause | null;
  readonly criticalTriggeredAt: string | null;
  readonly rescueDeadlineAt: string | null;
  readonly absoluteDeadlineAt: string | null;
  readonly rescuePoints: number;
  readonly rescueRequiredPoints: number;
  readonly rescueCount: number;
  readonly canAcknowledgeNotice: boolean;
  readonly canRescue: boolean;
  readonly updatedAt: string;
}

export interface MyLifecycleEvent {
  readonly id: string;
  readonly petId: PetId;
  readonly eventType: string;
  readonly mortalityCause: PartnerMortalityCause | null;
  readonly mortalityStatusBefore: PartnerMortalityStatus;
  readonly mortalityStatusAfter: PartnerMortalityStatus;
  readonly lifeStageBefore: PartnerLifeStage;
  readonly lifeStageAfter: PartnerLifeStage;
  readonly biologicalAgeSeconds: number;
  readonly rescuePoints: number;
  readonly occurredAt: string;
}

export interface MyLegacyRecord {
  readonly sourcePetId: PetId;
  readonly eggId: EggId | null;
  readonly eligible: boolean;
  readonly traitKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly generation: number;
  readonly finalFormEnteredAt: string;
  readonly diedAt: string;
}

export interface MyPartnerLibraryEntry {
  readonly petId: PetId;
  readonly nickname: string | null;
  readonly speciesKey: string;
  readonly displayName: string;
  readonly stage: string;
  readonly status: PartnerLibraryStatus;
  readonly selected: boolean;
  readonly frozenAt: string | null;
  readonly accumulatedFrozenSeconds: number;
  readonly experience: number;
  readonly level: number;
  readonly healthStatus: PartnerHealthStatus;
  readonly injuryStatus: PartnerInjuryStatus;
  readonly mortalityStatus: PartnerMortalityStatus;
  readonly canMoveToLibrary: boolean;
  readonly libraryBlockedReason: PartnerLibraryStorageBlockReason | null;
  readonly knownTechniqueCount: number;
  readonly bornAt: string;
}

export interface MyPracticeBattleEvent {
  readonly id: string;
  readonly battleId: PracticeBattleId;
  readonly sequence: number;
  readonly kind: PracticeBattleEventKind;
  readonly round: number | null;
  readonly eventJson: string;
  readonly occurredAt: string;
}

export interface PartnerCommandInput {
  readonly commandId: CommandId;
  readonly petId: PetId;
}

export interface ClaimTutorialCompanionEggInput {
  readonly commandId: CommandId;
}

export type SelectPartnerInput = PartnerCommandInput;

export interface SetPartnerLibraryStateInput extends PartnerCommandInput {
  readonly desiredState: 'raising' | 'resting';
}

export type AcknowledgeMortalityNoticeInput = PartnerCommandInput;

export interface SubmitMortalityRescueInput extends PartnerCommandInput {
  readonly points: number;
}

export interface PlaceTerrariumDecorationInput extends PartnerCommandInput {
  readonly slotKey: TerrariumSlotKey;
  readonly decorationKey: string;
}

export interface RemoveTerrariumDecorationInput extends PartnerCommandInput {
  readonly slotKey: TerrariumSlotKey;
}

export interface SetTerrariumControlInput extends PartnerCommandInput {
  readonly slotKey: TerrariumSlotKey;
  readonly controlKey: string | null;
}

export interface SetTerrariumBackgroundInput extends PartnerCommandInput {
  readonly backgroundKey: TerrariumBackgroundKey;
}

export interface FeedPartnerInput extends PartnerCommandInput {
  readonly foodKey: string;
}

export interface TrainPartnerInput extends PartnerCommandInput {
  readonly trainingKey: string;
}

export interface StartTrainingInput extends PartnerCommandInput {
  readonly programKey: string;
}

export interface CompleteTrainingInput {
  readonly commandId: CommandId;
  readonly trainingSessionId: TrainingSessionId;
  readonly stopElapsedMilliseconds: number;
}

export type CleanPartnerInput = PartnerCommandInput;
export type PutPartnerToSleepInput = PartnerCommandInput;
export type WakePartnerInput = PartnerCommandInput;

export interface EvolvePartnerInput extends PartnerCommandInput {
  readonly routeKey: string;
}

export interface InteractWithEnvironmentInput extends PartnerCommandInput {
  readonly exposureKey: string;
}

export interface ResolveRandomEventInput {
  readonly commandId: CommandId;
  readonly instanceId: RandomEventInstanceId;
  readonly choiceKey: string;
}

export interface DismissRandomEventInput {
  readonly commandId: CommandId;
  readonly instanceId: RandomEventInstanceId;
}

export interface StartPracticeBattleInput {
  readonly commandId: CommandId;
  readonly encounterKey: string;
}

export interface StartRichPracticeBattleInput {
  readonly commandId: CommandId;
  readonly techniqueKey: string;
}

export interface StartTeamPracticeBattleInput {
  readonly commandId: CommandId;
  readonly petIds: readonly PetId[];
  readonly tacticKey: TeamBattleTacticKey;
  readonly deploymentSlots: readonly TeamBattleDeploymentSlotKey[];
  readonly computerCount: number;
}

export interface StartDungeonFloorInput {
  readonly commandId: CommandId;
  readonly dungeonKey: string;
  readonly expectedAttemptNumber: number;
  readonly expectedFloorOrdinal: number;
  readonly petIds: readonly PetId[];
  readonly tacticKey: TeamBattleTacticKey;
  readonly deploymentSlots: readonly TeamBattleDeploymentSlotKey[];
}

export interface CreateTeamBattleChallengeInput {
  readonly commandId: CommandId;
  readonly opponentUsername: string;
  readonly petIds: readonly PetId[];
  readonly tacticKey: TeamBattleTacticKey;
  readonly deploymentSlots: readonly TeamBattleDeploymentSlotKey[];
}

export interface RespondTeamBattleChallengeInput {
  readonly commandId: CommandId;
  readonly challengeId: string;
  readonly accept: boolean;
  readonly petIds: readonly PetId[];
  readonly tacticKey: TeamBattleTacticKey;
  readonly deploymentSlots: readonly TeamBattleDeploymentSlotKey[];
}

export interface CancelTeamBattleChallengeInput {
  readonly commandId: CommandId;
  readonly challengeId: string;
}

export interface UpdateCombatLoadoutInput {
  readonly commandId: CommandId;
  readonly petId: PetId;
  readonly expectedRevision: number;
  readonly equippedTechniqueKeys: readonly string[];
  readonly strategyTechniqueKeys: readonly string[];
}

export interface StartHealthTreatmentInput {
  readonly commandId: CommandId;
  readonly petId: PetId;
  readonly treatmentKey: string;
}

export interface StartInjuryTreatmentInput {
  readonly commandId: CommandId;
  readonly petId: PetId;
  readonly treatmentKey: string;
}

export type ConnectionStatus =
  | 'initializing'
  | 'unauthenticated'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'offline-readonly'
  | 'fatal-error';

export interface CommandMetadata {
  readonly commandId: CommandId;
  readonly idempotencyKey: IdempotencyKey;
  readonly issuedAt: string;
  readonly rulesetVersion: RulesetVersion;
  readonly contentReleaseVersion: ContentReleaseVersion;
}

export interface ErrorEnvelope<Code extends string = string, Details = unknown> {
  readonly code: Code;
  readonly message: string;
  readonly retryable: boolean;
  readonly details?: Details;
}

export type Result<Value, Failure extends ErrorEnvelope = ErrorEnvelope> =
  | {
      readonly ok: true;
      readonly value: Value;
    }
  | {
      readonly ok: false;
      readonly error: Failure;
    };

export function success<Value>(value: Value): Result<Value, never> {
  return { ok: true, value };
}

export function failure<Failure extends ErrorEnvelope>(error: Failure): Result<never, Failure> {
  return { ok: false, error };
}

export function isSuccess<Value, Failure extends ErrorEnvelope>(
  result: Result<Value, Failure>,
): result is { readonly ok: true; readonly value: Value } {
  return result.ok;
}

export function isFailure<Value, Failure extends ErrorEnvelope>(
  result: Result<Value, Failure>,
): result is { readonly ok: false; readonly error: Failure } {
  return !result.ok;
}

export interface CursorPage<T> {
  readonly items: readonly T[];
  readonly nextCursor: string | null;
}

export type PublicProjection<T extends object> = Readonly<T> & {
  readonly projectionVisibility: 'public';
};

export function publicProjection<T extends object>(value: T): PublicProjection<T> {
  return Object.freeze({ ...value, projectionVisibility: 'public' as const });
}
