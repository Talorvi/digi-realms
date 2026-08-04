import { TERRARIUM_BACKGROUND_KEYS } from '@digital-realms/contracts';
import type {
  AcknowledgeEggInput,
  AcknowledgeMortalityNoticeInput,
  CareCallRepeatPolicy,
  CareCallResolutionKind,
  CareCallStatus,
  CareMistakeKind,
  CareEvidenceKind,
  CancelTeamBattleChallengeInput,
  ClaimTutorialCompanionEggInput,
  CinderlynResonanceState,
  CleanPartnerInput,
  CompleteTrainingInput,
  CreateTeamBattleChallengeInput,
  CombatTechniqueCategory,
  ChooseStarterEggInput,
  DismissRandomEventInput,
  EggId,
  EnvironmentDevelopmentState,
  EvolvePartnerInput,
  FeedPartnerInput,
  HatchEggInput,
  HealthConditionSeverity,
  HealthEventType,
  InteractWithEnvironmentInput,
  MyActivePartner,
  MyAccountProgression,
  MyAccountProgressionEvent,
  MyAchievement,
  MyDailyRoutine,
  MyDungeonFloor,
  MyDungeonFloorResult,
  MyDungeonOption,
  MyCareCall,
  MyCareMistakeEvent,
  MyCareEvidenceSummary,
  MyTrainingSession,
  MyChampionReadiness,
  MyCombatLoadout,
  MyCombatLoadoutStatus,
  MyEvolutionDecision,
  MyEvolutionTreeEdge,
  MyEvolutionTreeNode,
  MyExpeditionPreparationOption,
  MyExpeditionRegionOption,
  MyExpeditionRun,
  MyExpeditionTimelineEvent,
  MyExpeditionWallet,
  MyExpeditionWeatherForecast,
  MyHearthloomReadiness,
  MyLegacyRecord,
  MyLifecycleEvent,
  MyKnownTechnique,
  MyKernoxReadiness,
  MyHealthCall,
  MyHealthEvent,
  MyOwnedEgg,
  MyPartnerBond,
  MyPartnerEnvironment,
  MyPartnerEvolutionClock,
  MyPartnerHealth,
  MyPartnerInjury,
  MyPartnerWasteItem,
  MySanitationCall,
  MyInjuryEvent,
  MyInjuryCall,
  MyPermanentWound,
  MyPvpInjuryRoll,
  MyPartnerLibraryCapacity,
  MyPartnerLibraryEntry,
  MyPartnerLifecycle,
  MyPartnerRestState,
  MyPartnerProgression,
  MyPartnerTechniqueAvailability,
  MyPartnerArchiveEntry,
  MyPartnerTerrarium,
  MyPartnerPersonality,
  MyPartnerBattleRecord,
  MyPartnerVPetStatus,
  MyMissionUnlock,
  MyPracticeBattle,
  MyPracticeBattleEvent,
  MyPracticeEncounter,
  MyRichPracticeBattle,
  MyRichPracticeBattleEvent,
  MyRichTechniqueCatalogEntry,
  MyTeamBattle,
  MyTeamBattleChallenge,
  MyTeamBattleCombatant,
  MyTeamBattleEvent,
  MyProgressionEvent,
  MySpeciesJournalEntry,
  MySpeciesResearch,
  MyResearchClue,
  MyTechniqueJournalEntry,
  MyTechniqueLibraryEntry,
  MyUltimateReadiness,
  MyRandomEvent,
  MyRandomEventChoice,
  MyRandomEventOutcome,
  PersonalityDevelopmentState,
  AccountProgressionSourceKind,
  MyPlayerProfile,
  MyPollenCinderlynReadiness,
  MyPollenRookieRoute,
  OwnedEggStatus,
  PartnerFormHistoryEntry,
  PartnerHealthStatus,
  PartnerLibraryStorageBlockReason,
  PartnerLifeStage,
  PartnerMortalityCause,
  PartnerMortalityStatus,
  PartnerRestState,
  PetId,
  PlaceTerrariumDecorationInput,
  PlayerId,
  PlayerStatus,
  PracticeBattleEventKind,
  PracticeBattleId,
  PracticeBattleReason,
  PracticeBattleWinnerSide,
  RichPracticeBattleEventKind,
  RichPracticeBattleId,
  TeamBattleChallengeDirection,
  TeamBattleChallengeStatus,
  TeamBattleController,
  TeamBattleEventKind,
  TeamBattleId,
  TeamBattleMode,
  TeamBattleReason,
  TeamBattleSide,
  PutPartnerToSleepInput,
  RandomEventInstanceId,
  RandomEventInstanceShape,
  RandomEventInstanceStatus,
  RandomEventResolutionSource,
  RandomEventOutcomeOperator,
  RookieRouteResonanceState,
  SpeciesResearchState,
  RegisterPlayerInput,
  RemoveTerrariumDecorationInput,
  RespondTeamBattleChallengeInput,
  ResolveRandomEventInput,
  SelectPartnerInput,
  SetTerrariumControlInput,
  SetTerrariumBackgroundInput,
  SetPartnerLibraryStateInput,
  StartPracticeBattleInput,
  StartDungeonFloorInput,
  StartRichPracticeBattleInput,
  StartTeamPracticeBattleInput,
  StartHealthTreatmentInput,
  CraftExpeditionItemInput,
  StartExpeditionInput,
  StartInjuryTreatmentInput,
  InjuryBodyRegion,
  InjuryEventType,
  InjurySeverity,
  PartnerInjuryStatus,
  PermanentWoundStat,
  SanitationState,
  WasteFreshness,
  SubmitMortalityRescueInput,
  TerrariumComfortState,
  TerrariumBackgroundKey,
  StartTrainingInput,
  TrainingIntensity,
  TrainingMotionPattern,
  TrainingResultGrade,
  TrainingSessionId,
  TrainingSessionStatus,
  TechniqueKnowledgeSource,
  TrainPartnerInput,
  UpdatePlayerProfileInput,
  UpdateDailyRoutineInput,
  UpdateCombatLoadoutInput,
  WakePartnerInput,
  WorldCalendarState,
  WorldRegionSeason,
} from '@digital-realms/contracts';
import { Uuid } from 'spacetimedb';

import { parseTrainingMotionPlanJson } from '../../features/training/training-motion';
import { DbConnection, type SubscriptionHandle } from './module-bindings';
import {
  checkFoundationContract,
  type FoundationModuleInfo,
  reconnectDelayMilliseconds,
} from './foundation-contract';
import type { SpacetimeTokenStore } from './token-store';

export type FoundationConnectionState =
  | 'idle'
  | 'connecting'
  | 'subscribing'
  | 'ready'
  | 'reconnecting'
  | 'connection-error'
  | 'schema-mismatch'
  | 'disconnected';

export interface FoundationClientConfig {
  readonly uri: string;
  readonly database: string;
  readonly token?: string;
  readonly tokenStore?: SpacetimeTokenStore;
}

export interface FoundationClientSnapshot {
  readonly state: FoundationConnectionState;
  readonly message: string | null;
  readonly identity: string | null;
  readonly moduleInfo: FoundationModuleInfo | null;
  readonly player: MyPlayerProfile | null;
  readonly dailyRoutine: MyDailyRoutine | null;
  readonly eggs: readonly MyOwnedEgg[];
  readonly activePartner: MyActivePartner | null;
  readonly restStates: readonly MyPartnerRestState[];
  readonly partnerEvolutionClocks: readonly MyPartnerEvolutionClock[];
  readonly partnerFormHistory: readonly PartnerFormHistoryEntry[];
  readonly championReadiness: MyChampionReadiness | null;
  readonly ultimateReadiness: MyUltimateReadiness | null;
  readonly kernoxReadiness: MyKernoxReadiness | null;
  readonly hearthloomReadiness: MyHearthloomReadiness | null;
  readonly evolutionDecisions: readonly MyEvolutionDecision[];
  readonly careEvidenceSummary: MyCareEvidenceSummary | null;
  readonly trainingSessions: readonly MyTrainingSession[];
  readonly careCalls: readonly MyCareCall[];
  readonly careMistakeEvents: readonly MyCareMistakeEvent[];
  readonly partnerBattleRecord: MyPartnerBattleRecord | null;
  readonly partnerVPetStatus: MyPartnerVPetStatus | null;
  readonly pollenCinderlynReadiness: MyPollenCinderlynReadiness | null;
  readonly pollenRookieRoutes: readonly MyPollenRookieRoute[];
  readonly partnerBond: MyPartnerBond | null;
  readonly partnerPersonality: MyPartnerPersonality | null;
  readonly partnerEnvironment: MyPartnerEnvironment | null;
  readonly partnerTerrariums: readonly MyPartnerTerrarium[];
  readonly partnerWasteItems: readonly MyPartnerWasteItem[];
  readonly sanitationCalls: readonly MySanitationCall[];
  readonly randomEvent: MyRandomEvent | null;
  readonly randomEventChoices: readonly MyRandomEventChoice[];
  readonly randomEventOutcomes: readonly MyRandomEventOutcome[];
  readonly practiceBattles: readonly MyPracticeBattle[];
  readonly practiceBattleEvents: readonly MyPracticeBattleEvent[];
  readonly richPracticeBattles: readonly MyRichPracticeBattle[];
  readonly richPracticeBattleEvents: readonly MyRichPracticeBattleEvent[];
  readonly richTechniqueCatalog: readonly MyRichTechniqueCatalogEntry[];
  readonly teamBattles: readonly MyTeamBattle[];
  readonly teamBattleChallenges: readonly MyTeamBattleChallenge[];
  readonly teamBattleCombatants: readonly MyTeamBattleCombatant[];
  readonly teamBattleEvents: readonly MyTeamBattleEvent[];
  readonly dungeonOptions: readonly MyDungeonOption[];
  readonly dungeonFloors: readonly MyDungeonFloor[];
  readonly dungeonFloorResults: readonly MyDungeonFloorResult[];
  readonly practiceEncounters: readonly MyPracticeEncounter[];
  readonly knownTechniques: readonly MyKnownTechnique[];
  readonly techniqueLibrary: readonly MyTechniqueLibraryEntry[];
  readonly partnerTechniqueAvailability: readonly MyPartnerTechniqueAvailability[];
  readonly combatLoadout: MyCombatLoadout | null;
  readonly combatLoadoutStatus: MyCombatLoadoutStatus | null;
  readonly partnerHealth: MyPartnerHealth | null;
  readonly healthEvents: readonly MyHealthEvent[];
  readonly healthCalls: readonly MyHealthCall[];
  readonly partnerInjuries: readonly MyPartnerInjury[];
  readonly injuryEvents: readonly MyInjuryEvent[];
  readonly injuryCalls: readonly MyInjuryCall[];
  readonly permanentWounds: readonly MyPermanentWound[];
  readonly pvpInjuryRolls: readonly MyPvpInjuryRoll[];
  readonly partnerLifecycles: readonly MyPartnerLifecycle[];
  readonly lifecycleEvents: readonly MyLifecycleEvent[];
  readonly legacyRecords: readonly MyLegacyRecord[];
  readonly partnerProgression: MyPartnerProgression | null;
  readonly progressionEvents: readonly MyProgressionEvent[];
  readonly accountProgression: MyAccountProgression | null;
  readonly accountProgressionEvents: readonly MyAccountProgressionEvent[];
  readonly speciesResearch: readonly MySpeciesResearch[];
  readonly researchClues: readonly MyResearchClue[];
  readonly missionUnlocks: readonly MyMissionUnlock[];
  readonly achievements: readonly MyAchievement[];
  readonly worldCalendar: WorldCalendarState | null;
  readonly worldRegionSeasons: readonly WorldRegionSeason[];
  readonly expeditionPreparationOptions: readonly MyExpeditionPreparationOption[];
  readonly expeditionRegionOptions: readonly MyExpeditionRegionOption[];
  readonly expeditionWeatherForecast: readonly MyExpeditionWeatherForecast[];
  readonly expeditionRuns: readonly MyExpeditionRun[];
  readonly expeditionTimelineEvents: readonly MyExpeditionTimelineEvent[];
  readonly expeditionWallet: MyExpeditionWallet | null;
  readonly evolutionTreeNodes: readonly MyEvolutionTreeNode[];
  readonly evolutionTreeEdges: readonly MyEvolutionTreeEdge[];
  readonly speciesJournal: readonly MySpeciesJournalEntry[];
  readonly techniqueJournal: readonly MyTechniqueJournalEntry[];
  readonly partnerArchive: readonly MyPartnerArchiveEntry[];
  readonly partnerLibraryCapacity: MyPartnerLibraryCapacity | null;
  readonly partnerLibrary: readonly MyPartnerLibraryEntry[];
}

interface MyPlayerRowLike {
  readonly playerId: { toString(): string };
  readonly username: string;
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
  readonly status: string;
  readonly tutorialStep: number;
  readonly createdAt: { toISOString(): string };
  readonly updatedAt: { toISOString(): string };
}

interface MyDailyRoutineRowLike {
  readonly playerId: { toString(): string };
  readonly timezone: string;
  readonly wakeLocalMinute: number;
  readonly wakeLocalTime: string;
  readonly activeDurationMinutes: number;
  readonly restDurationMinutes: number;
  readonly pendingWakeLocalMinute: number | undefined;
  readonly pendingWakeLocalTime: string | undefined;
  readonly pendingEffectiveAt: { toISOString(): string } | undefined;
  readonly effectiveFrom: { toISOString(): string };
  readonly canChangeAt: { toISOString(): string };
  readonly revision: number;
  readonly updatedAt: { toISOString(): string };
}

interface MyPartnerRestStateRowLike {
  readonly petId: { toString(): string };
  readonly state: string;
  readonly asleep: boolean;
  readonly stateEnteredAt: { toISOString(): string };
  readonly sleepStartedAt: { toISOString(): string } | undefined;
  readonly nextTransitionAt: { toISOString(): string };
  readonly nextWakeAt: { toISOString(): string };
  readonly nextRestAt: { toISOString(): string };
  readonly scheduleRevision: number;
  readonly updatedAt: { toISOString(): string };
}

interface MyEggRowLike {
  readonly eggId: { toString(): string };
  readonly starterKey: string;
  readonly eggKey: string;
  readonly targetSpeciesKey: string;
  readonly requirementSetKey: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly status: string;
  readonly incubationStartedAt: { toISOString(): string };
  readonly readyAt: { toISOString(): string };
  readonly acknowledgementCompletedAt: { toISOString(): string } | undefined;
  readonly hatchedAt: { toISOString(): string } | undefined;
}

interface MyActivePartnerRowLike {
  readonly petId: { toString(): string };
  readonly originEggId: { toString(): string };
  readonly speciesKey: string;
  readonly stage: string;
  readonly status: string;
  readonly nickname: string | undefined;
  readonly bornAt: { toISOString(): string };
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly lastStateAt: { toISOString(): string };
  readonly stateRevision: number;
  readonly satiety: number;
  readonly energy: number;
  readonly hygiene: number;
  readonly mood: number;
  readonly asleep: boolean;
  readonly evolutionRouteKey: string | undefined;
  readonly evolutionRequirementSetKey: string | undefined;
  readonly evolutionTargetSpeciesKey: string | undefined;
  readonly evolutionTargetDisplayName: string | undefined;
  readonly evolutionTargetStage: string | undefined;
  readonly evolutionReadyAt: { toISOString(): string } | undefined;
  readonly evolutionReady: boolean;
  readonly evolutionHint: string | undefined;
}

interface MyChampionReadinessRowLike {
  readonly petId: { toString(): string };
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: string;
  readonly ready: boolean;
  readonly resonanceReady: boolean;
  readonly maturityReadyAt: { toISOString(): string };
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

interface MyUltimateReadinessRowLike {
  readonly petId: { toString(): string };
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: string;
  readonly ready: boolean;
  readonly resonanceReady: boolean;
  readonly maturityReadyAt: { toISOString(): string };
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

interface MyKernoxReadinessRowLike {
  readonly petId: { toString(): string };
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: string;
  readonly ready: boolean;
  readonly resonanceReady: boolean;
  readonly maturityReadyAt: { toISOString(): string };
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

interface MyHearthloomReadinessRowLike {
  readonly petId: { toString(): string };
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: string;
  readonly ready: boolean;
  readonly resonanceReady: boolean;
  readonly maturityReadyAt: { toISOString(): string };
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

interface MyEvolutionDecisionRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly formSequence: number;
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly sourceSpeciesKey: string;
  readonly sourceStage: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: string;
  readonly matchedSignalCount: number;
  readonly occurredAt: { toISOString(): string };
}

interface MyPartnerFormHistoryRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly sequence: number;
  readonly speciesKey: string;
  readonly stage: string;
  readonly enteredAt: { toISOString(): string };
  readonly exitedAt: { toISOString(): string } | undefined;
  readonly enteredViaRouteKey: string | undefined;
  readonly requirementSetKey: string | undefined;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
}

interface MyPartnerEvolutionClockRowLike {
  readonly petId: { toString(): string };
  readonly formSequence: number;
  readonly sourceSpeciesKey: string;
  readonly sourceStage: string;
  readonly state: string;
  readonly evolutionWindowAt: { toISOString(): string } | undefined;
  readonly remainingSeconds: number;
  readonly paused: boolean;
  readonly naturalEvolutionAvailable: boolean;
  readonly automatic: boolean;
  readonly publicHint: string | undefined;
}

interface MyCareEvidenceSummaryRowLike {
  readonly petId: { toString(): string };
  readonly currentFormSequence: number;
  readonly lifetimeActionCount: number;
  readonly currentFormActionCount: number;
  readonly currentFormFeedCount: number;
  readonly currentFormTrainingCount: number;
  readonly currentFormCleaningCount: number;
  readonly currentFormSleepCount: number;
  readonly currentFormWakeCount: number;
  readonly currentFormDistinctActionCount: number;
  readonly lastActionKind: string | undefined;
  readonly lastActionKey: string | undefined;
  readonly lastActionAt: { toISOString(): string } | undefined;
}

interface MyTrainingSessionRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly programKey: string;
  readonly intensity: string;
  readonly status: string;
  readonly cycleDurationMilliseconds: number;
  readonly motionPattern: string;
  readonly motionPlanJson: string;
  readonly startedAt: { toISOString(): string };
  readonly expiresAt: { toISOString(): string };
  readonly completedAt: { toISOString(): string } | undefined;
  readonly stopElapsedMilliseconds: number | undefined;
  readonly stopPositionMilli: number | undefined;
  readonly scoreMilli: number | undefined;
  readonly grade: string | undefined;
  readonly progressUnits: number;
  readonly riskChancePermille: number;
  readonly conditionApplied: boolean;
}

interface MyCareCallRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly callKey: string;
  readonly definitionKey: string;
  readonly status: string;
  readonly displayName: string;
  readonly summary: string;
  readonly severity: string;
  readonly mistakeKind: string | undefined;
  readonly repeatPolicy: string;
  readonly episodeNumber: number;
  readonly activeWindowStartedAt: { toISOString(): string } | undefined;
  readonly availableAt: { toISOString(): string };
  readonly graceDeadline: { toISOString(): string };
  readonly resolvedAt: { toISOString(): string } | undefined;
  readonly resolutionKind: string | undefined;
}

interface MyPartnerVPetStatusRowLike {
  readonly petId: { toString(): string };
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
  readonly stableCareStartedAt: { toISOString(): string };
  readonly completedTrainings: number;
  readonly effortHearts: number;
  readonly maximumEffortHearts: number;
  readonly trainingsPerEffortHeart: number;
  readonly trainingsUntilNextEffortHeart: number;
  readonly updatedAt: { toISOString(): string };
}

interface MyCareMistakeEventRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly callId: string;
  readonly callKey: string;
  readonly mistakeKind: string;
  readonly severity: string;
  readonly needValueAtExpiry: number;
  readonly conditionHeartsBefore: number;
  readonly conditionHeartsAfter: number;
  readonly totalMistakesAfter: number;
  readonly consecutiveMistakesAfter: number;
  readonly occurredAt: { toISOString(): string };
}

interface MyPartnerBattleRecordRowLike {
  readonly petId: { toString(): string };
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
  readonly higherEvolutionBand: string;
  readonly higherEvolutionChancePermille: number;
  readonly updatedAt: { toISOString(): string };
}

interface MyPollenCinderlynReadinessRowLike {
  readonly petId: { toString(): string };
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: string;
  readonly resonanceState: string;
  readonly resonanceReady: boolean;
  readonly maturityReadyAt: { toISOString(): string };
  readonly recognizedHint: string;
  readonly resolvedCareCalls: number;
  readonly totalCareCalls: number;
}

interface MyPollenRookieRouteRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly routeKey: string;
  readonly requirementSetKey: string;
  readonly targetSpeciesKey: string;
  readonly targetDisplayName: string;
  readonly targetStage: string;
  readonly resonanceState: string;
  readonly resonanceReady: boolean;
  readonly selected: boolean;
  readonly maturityReadyAt: { toISOString(): string };
  readonly recognizedHint: string;
}

interface MyPartnerBondRowLike {
  readonly petId: { toString(): string };
  readonly experience: number;
  readonly levelKey: string;
  readonly levelDisplayName: string;
  readonly normalizedLevel: number;
  readonly nextLevelKey: string | undefined;
  readonly nextLevelDisplayName: string | undefined;
  readonly nextLevelMinimumExperience: number | undefined;
  readonly experienceIntoLevel: number;
  readonly experienceForNextLevel: number | undefined;
  readonly lastEventKey: string | undefined;
  readonly lastEventAt: { toISOString(): string } | undefined;
  readonly updatedAt: { toISOString(): string };
  readonly contentRelease: string;
  readonly rulesetVersion: string;
}

interface MyPartnerPersonalityRowLike {
  readonly petId: { toString(): string };
  readonly developmentState: string;
  readonly eventCount: number;
  readonly primaryLabelKey: string | undefined;
  readonly primaryDisplayName: string | undefined;
  readonly secondaryLabelKey: string | undefined;
  readonly secondaryDisplayName: string | undefined;
  readonly lastImpulseKey: string | undefined;
  readonly lastImpulseDisplayName: string | undefined;
  readonly lastActionKey: string | undefined;
  readonly lastImpulseAt: { toISOString(): string } | undefined;
  readonly updatedAt: { toISOString(): string };
  readonly contentRelease: string;
  readonly rulesetVersion: string;
}

interface MyPartnerEnvironmentRowLike {
  readonly petId: { toString(): string };
  readonly stateRevision: number;
  readonly developmentState: string;
  readonly eventCount: number;
  readonly primaryAffinityKey: string | undefined;
  readonly primaryDisplayName: string | undefined;
  readonly secondaryAffinityKey: string | undefined;
  readonly secondaryDisplayName: string | undefined;
  readonly lastExposureKey: string | undefined;
  readonly lastExposureDisplayName: string | undefined;
  readonly lastExposureAt: { toISOString(): string } | undefined;
  readonly updatedAt: { toISOString(): string };
  readonly contentRelease: string;
  readonly rulesetVersion: string;
}

interface MyPartnerTerrariumRowLike {
  readonly petId: { toString(): string };
  readonly partnerStatus: string;
  readonly selected: boolean;
  readonly stateRevision: number;
  readonly backgroundKey: string;
  readonly preferenceKey: string | undefined;
  readonly preferenceDisplayName: string;
  readonly temperatureControlKey: string | undefined;
  readonly temperatureControlDisplayName: string | undefined;
  readonly humidityControlKey: string | undefined;
  readonly humidityControlDisplayName: string | undefined;
  readonly lightingControlKey: string | undefined;
  readonly lightingControlDisplayName: string | undefined;
  readonly waterControlKey: string | undefined;
  readonly waterControlDisplayName: string | undefined;
  readonly installedDecorationCount: number;
  readonly temperature: number;
  readonly humidity: number;
  readonly light: number;
  readonly water: number;
  readonly comfortState: string;
  readonly comfortMilli: number;
  readonly biologicalAgeRateMilli: number;
  readonly effectsPaused: boolean;
  readonly sanitationState: string;
  readonly activeWasteCount: number;
  readonly freshWasteCount: number;
  readonly staleWasteCount: number;
  readonly decomposingWasteCount: number;
  readonly overflowPressure: number;
  readonly hygieneDecayMultiplierMilli: number;
  readonly sanitationMoodDecayPerHour: number;
  readonly needsCleaning: boolean;
  readonly nextWasteAt: { toISOString(): string } | undefined;
  readonly updatedAt: { toISOString(): string };
  readonly contentRelease: string;
  readonly rulesetVersion: string;
}

interface MyPartnerWasteItemRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly sequence: number;
  readonly wasteKey: string;
  readonly displayName: string;
  readonly freshness: string;
  readonly spawnedAt: { toISOString(): string };
  readonly staleAt: { toISOString(): string };
  readonly decomposingAt: { toISOString(): string };
  readonly positionXMilli: number;
  readonly positionYMilli: number;
  readonly visualVariant: number;
}

interface MySanitationCallRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly status: string;
  readonly displayName: string;
  readonly summary: string;
  readonly createdAt: { toISOString(): string };
  readonly graceDeadline: { toISOString(): string };
  readonly canGenerateCareMistake: boolean;
  readonly resolvedAt: { toISOString(): string } | undefined;
}

interface MyRandomEventRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly eventKey: string;
  readonly definitionVersion: string;
  readonly shape: string;
  readonly status: string;
  readonly displayName: string;
  readonly summary: string;
  readonly offeredAt: { toISOString(): string };
  readonly responseDeadline: { toISOString(): string } | undefined;
  readonly resolvedChoiceKey: string | undefined;
  readonly resolvedChoiceDisplayName: string | undefined;
  readonly resolutionSource: string | undefined;
  readonly resolvedAt: { toISOString(): string } | undefined;
  readonly canResolve: boolean;
  readonly canDismiss: boolean;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
}

interface MyRandomEventChoiceRowLike {
  readonly id: string;
  readonly instanceId: string;
  readonly choiceKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly ordinal: number;
  readonly isDefault: boolean;
}

interface MyRandomEventOutcomeRowLike {
  readonly id: string;
  readonly instanceId: string;
  readonly operator: string;
  readonly stateDomain: string;
  readonly publicSummary: string;
  readonly stateRevisionAfter: number;
  readonly appliedAt: { toISOString(): string };
}

interface MyPracticeBattleRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly encounterKey: string;
  readonly encounterDisplayName: string;
  readonly encounterSummary: string;
  readonly playerSpeciesKey: string;
  readonly playerDisplayName: string;
  readonly opponentDisplayName: string;
  readonly status: string;
  readonly winnerSide: string | undefined;
  readonly reason: string;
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
  readonly createdAt: { toISOString(): string };
}

interface MyPracticeBattleEventRowLike {
  readonly id: string;
  readonly battleId: string;
  readonly sequence: number;
  readonly kind: string;
  readonly round: number | undefined;
  readonly eventJson: string;
  readonly occurredAt: { toISOString(): string };
}

interface MyRichPracticeBattleRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly techniqueKey: string;
  readonly techniqueDisplayName: string;
  readonly playerSpeciesKey: string;
  readonly playerDisplayName: string;
  readonly opponentDisplayName: string;
  readonly status: string;
  readonly winnerSide: string | undefined;
  readonly reason: string;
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
  readonly createdAt: { toISOString(): string };
}

interface MyRichPracticeBattleEventRowLike {
  readonly id: string;
  readonly battleId: string;
  readonly sequence: number;
  readonly kind: string;
  readonly round: number | undefined;
  readonly eventJson: string;
  readonly occurredAt: { toISOString(): string };
}

interface MyTeamBattleRowLike {
  readonly id: string;
  readonly mode: string;
  readonly encounterKey: string;
  readonly encounterDisplayName: string;
  readonly status: string;
  readonly winnerSide: string | undefined;
  readonly reason: string;
  readonly roundsCompleted: number;
  readonly eventCount: number;
  readonly randomRollsConsumed: number;
  readonly alphaController: string;
  readonly alphaOwnerId: string;
  readonly betaController: string;
  readonly betaOwnerId: string;
  readonly alphaCombatantCount: number;
  readonly betaCombatantCount: number;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly createdAt: { toISOString(): string };
}

interface MyTeamBattleCombatantRowLike {
  readonly id: string;
  readonly battleId: string;
  readonly side: string;
  readonly controller: string;
  readonly ownerId: string;
  readonly combatantId: string;
  readonly petId: { toString(): string } | undefined;
  readonly speciesKey: string;
  readonly displayName: string;
  readonly ordinal: number;
  readonly maximumHealth: number;
  readonly finalHealth: number;
  readonly finalEnergy: number;
  readonly finalBarrier: number;
  readonly defeated: boolean;
}

interface MyTeamBattleEventRowLike {
  readonly id: string;
  readonly battleId: string;
  readonly sequence: number;
  readonly kind: string;
  readonly round: number | undefined;
  readonly eventJson: string;
  readonly occurredAt: { toISOString(): string };
}

interface MyDungeonOptionRowLike {
  readonly dungeonKey: string;
  readonly regionKey: string;
  readonly displayName: string;
  readonly subtitle: string;
  readonly summary: string;
  readonly difficulty: string;
  readonly totalFloors: number;
  readonly nextFloorOrdinal: number;
  readonly highestFloorCompleted: number;
  readonly attemptNumber: number;
  readonly clearCount: number;
  readonly firstClearCompleted: boolean;
  readonly status: string;
  readonly unlocked: boolean;
  readonly canEnter: boolean;
  readonly lockedReason: string | undefined;
  readonly rebuildReadyAt: { toISOString(): string } | undefined;
  readonly rebuildSeconds: number;
  readonly lastBattleId: string | undefined;
  readonly rewardCurrency: number;
  readonly rewardPartnerExperience: number;
  readonly rewardOrganicMatter: number;
  readonly rewardMineralFragments: number;
  readonly rewardSalvagedComponents: number;
  readonly rewardMedicinalSamples: number;
  readonly rewardLivingCultures: number;
  readonly rewardAnomalousResidue: number;
}

interface MyDungeonFloorRowLike {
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
  readonly enemyRosterJson: string;
}

interface MyDungeonFloorResultRowLike {
  readonly id: string;
  readonly dungeonKey: string;
  readonly dungeonDisplayName: string;
  readonly attemptNumber: number;
  readonly floorOrdinal: number;
  readonly floorDisplayName: string;
  readonly battleId: string;
  readonly won: boolean;
  readonly dungeonCompleted: boolean;
  readonly progressReset: boolean;
  readonly occurredAt: { toISOString(): string };
}

interface MyTeamBattleChallengeRowLike {
  readonly id: string;
  readonly direction: string;
  readonly challengerUsername: string;
  readonly challengerDisplayName: string;
  readonly opponentUsername: string;
  readonly opponentDisplayName: string;
  readonly status: string;
  readonly challengerCombatantCount: number;
  readonly opponentCombatantCount: number;
  readonly battleId: string | undefined;
  readonly createdAt: { toISOString(): string };
  readonly expiresAt: { toISOString(): string };
  readonly respondedAt: { toISOString(): string } | undefined;
  readonly canAccept: boolean;
  readonly canDecline: boolean;
  readonly canCancel: boolean;
}

interface MyRichTechniqueCatalogRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly techniqueKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly school: string;
  readonly category: string;
  readonly targetPattern: string;
  readonly energyCost: number;
  readonly accuracyBasisPoints: number;
  readonly cooldownRounds: number;
  readonly power: number | undefined;
  readonly barrierAmount: number | undefined;
  readonly statusKey: string | undefined;
  readonly statusDisplayName: string | undefined;
  readonly statusChanceBasisPoints: number | undefined;
  readonly contactReactionStatusKey: string | undefined;
  readonly contactReactionStatusDisplayName: string | undefined;
  readonly contactReactionChanceBasisPoints: number | undefined;
  readonly compatible: boolean;
  readonly known: boolean;
}

interface MyPracticeEncounterRowLike {
  readonly encounterKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly opponentDisplayName: string;
  readonly rewardPolicy: string;
}

interface MyKnownTechniqueRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly techniqueKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly category: string;
  readonly source: string;
  readonly sourceRef: string | undefined;
  readonly unlockLevel: number | undefined;
  readonly learnedAt: { toISOString(): string };
}

interface MyTechniqueLibraryRowLike {
  readonly id: string;
  readonly techniqueKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly school: string;
  readonly category: string;
  readonly targetPattern: string;
  readonly minimumStage: string;
  readonly accuracyBasisPoints: number;
  readonly energyCost: number;
  readonly cooldownRounds: number;
  readonly priority: number;
  readonly source: string;
  readonly sourceRef: string;
  readonly unlockedAt: { toISOString(): string };
  readonly compatibleSpeciesCount: number;
}

interface MyPartnerTechniqueAvailabilityRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly techniqueKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly techniqueKind: string;
  readonly school: string | undefined;
  readonly category: string;
  readonly targetPattern: string;
  readonly minimumStage: string;
  readonly accuracyBasisPoints: number;
  readonly energyCost: number;
  readonly cooldownRounds: number;
  readonly availabilityState: string;
  readonly compatible: boolean;
  readonly known: boolean;
  readonly equipped: boolean;
  readonly source: string | undefined;
  readonly sourceRef: string | undefined;
}

interface MyCombatLoadoutRowLike {
  readonly petId: { toString(): string };
  readonly revision: number;
  readonly slotOne: string | undefined;
  readonly slotTwo: string | undefined;
  readonly slotThree: string | undefined;
  readonly slotFour: string | undefined;
  readonly strategyOne: string | undefined;
  readonly strategyTwo: string | undefined;
  readonly strategyThree: string | undefined;
  readonly strategyFour: string | undefined;
  readonly updatedAt: { toISOString(): string };
}

interface MyCombatLoadoutStatusRowLike {
  readonly petId: { toString(): string };
  readonly state: string;
  readonly incompatibleTechniqueKeysJson: string;
}

interface MyPartnerHealthRowLike {
  readonly petId: { toString(): string };
  readonly revision: number;
  readonly status: string;
  readonly conditionKey: string | undefined;
  readonly conditionDisplayName: string | undefined;
  readonly conditionSummary: string | undefined;
  readonly symptomSummary: string | undefined;
  readonly severity: number;
  readonly severityKey: string | undefined;
  readonly treatmentKey: string | undefined;
  readonly treatmentDisplayName: string | undefined;
  readonly treatmentSummary: string | undefined;
  readonly recoveryReadyAt: { toISOString(): string } | undefined;
  readonly updatedAt: { toISOString(): string };
}

interface MyHealthEventRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly eventType: string;
  readonly conditionKey: string | undefined;
  readonly conditionDisplayName: string | undefined;
  readonly treatmentKey: string | undefined;
  readonly treatmentDisplayName: string | undefined;
  readonly statusBefore: string;
  readonly statusAfter: string;
  readonly revisionBefore: number;
  readonly revisionAfter: number;
  readonly occurredAt: { toISOString(): string };
}

interface MyHealthCallRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly conditionKey: string;
  readonly status: string;
  readonly displayName: string;
  readonly summary: string;
  readonly createdAt: { toISOString(): string };
  readonly graceDeadline: { toISOString(): string };
  readonly canGenerateCareMistake: boolean;
  readonly resolvedAt: { toISOString(): string } | undefined;
  readonly treatmentKey: string | undefined;
}

interface MyPartnerInjuryRowLike {
  readonly petId: { toString(): string };
  readonly revision: number;
  readonly status: string;
  readonly injuryKey: string | undefined;
  readonly injuryDisplayName: string | undefined;
  readonly injurySummary: string | undefined;
  readonly symptomSummary: string | undefined;
  readonly severity: string | undefined;
  readonly bodyRegion: string | undefined;
  readonly sourceKind: string | undefined;
  readonly sourceRef: string | undefined;
  readonly treatmentKey: string | undefined;
  readonly treatmentDisplayName: string | undefined;
  readonly treatmentSummary: string | undefined;
  readonly recoveryReadyAt: { toISOString(): string } | undefined;
  readonly permanentCandidate: boolean;
  readonly canStartTreatment: boolean;
  readonly updatedAt: { toISOString(): string };
}

interface MyInjuryEventRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly eventType: string;
  readonly injuryKey: string | undefined;
  readonly injuryDisplayName: string | undefined;
  readonly treatmentKey: string | undefined;
  readonly treatmentDisplayName: string | undefined;
  readonly permanentWoundKey: string | undefined;
  readonly permanentWoundDisplayName: string | undefined;
  readonly bodyRegion: string | undefined;
  readonly statusBefore: string;
  readonly statusAfter: string;
  readonly revisionBefore: number;
  readonly revisionAfter: number;
  readonly sourceKind: string;
  readonly sourceRef: string | undefined;
  readonly occurredAt: { toISOString(): string };
}

interface MyInjuryCallRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly injuryKey: string;
  readonly status: string;
  readonly displayName: string;
  readonly summary: string;
  readonly createdAt: { toISOString(): string };
  readonly graceDeadline: { toISOString(): string };
  readonly canGenerateCareMistake: boolean;
  readonly resolvedAt: { toISOString(): string } | undefined;
  readonly treatmentKey: string | undefined;
}

interface MyPermanentWoundRowLike {
  readonly petId: { toString(): string };
  readonly woundKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly sourceInjuryKey: string;
  readonly sourceInjuryDisplayName: string;
  readonly bodyRegion: string;
  readonly sourceBattleId: string;
  readonly stat: string;
  readonly multiplierMilli: number;
  readonly recordedAt: { toISOString(): string };
}

interface MyPvpInjuryRollRowLike {
  readonly id: string;
  readonly battleId: string;
  readonly petId: { toString(): string };
  readonly opponentPlayerId: { toString(): string };
  readonly eligibilityReason: string;
  readonly eligible: boolean;
  readonly injuryChancePermille: number;
  readonly injuryRollPermille: number;
  readonly permanentChancePermille: number;
  readonly permanentRollPermille: number;
  readonly injuryApplied: boolean;
  readonly permanentApplied: boolean;
  readonly injuryKey: string | undefined;
  readonly injuryDisplayName: string | undefined;
  readonly bodyRegion: string | undefined;
  readonly occurredAt: { toISOString(): string };
}

interface MyPartnerProgressionRowLike {
  readonly petId: { toString(): string };
  readonly revision: number;
  readonly experience: number;
  readonly level: number;
  readonly levelDisplayName: string;
  readonly currentLevelMinimumExperience: number;
  readonly nextLevel: number | undefined;
  readonly nextLevelDisplayName: string | undefined;
  readonly nextLevelMinimumExperience: number | undefined;
  readonly experienceIntoLevel: number;
  readonly experienceForNextLevel: number | undefined;
  readonly nextTechniqueUnlockLevel: number | undefined;
  readonly nextTechniqueUnlockDisplayName: string | undefined;
  readonly updatedAt: { toISOString(): string };
}

interface MyPartnerLifecycleRowLike {
  readonly petId: { toString(): string };
  readonly biologicalAgeSeconds: number;
  readonly biologicalAgeRateMilli: number;
  readonly lifeStage: string;
  readonly mortalityStatus: string;
  readonly mortalityCause: string | undefined;
  readonly criticalTriggeredAt: { toISOString(): string } | undefined;
  readonly rescueDeadlineAt: { toISOString(): string } | undefined;
  readonly absoluteDeadlineAt: { toISOString(): string } | undefined;
  readonly rescuePoints: number;
  readonly rescueRequiredPoints: number;
  readonly rescueCount: number;
  readonly canAcknowledgeNotice: boolean;
  readonly canRescue: boolean;
  readonly updatedAt: { toISOString(): string };
}

interface MyLifecycleEventRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly eventType: string;
  readonly mortalityCause: string | undefined;
  readonly mortalityStatusBefore: string;
  readonly mortalityStatusAfter: string;
  readonly lifeStageBefore: string;
  readonly lifeStageAfter: string;
  readonly biologicalAgeSeconds: number;
  readonly rescuePoints: number;
  readonly occurredAt: { toISOString(): string };
}

interface MyLegacyRecordRowLike {
  readonly sourcePetId: { toString(): string };
  readonly eggId: { toString(): string } | undefined;
  readonly eligible: boolean;
  readonly traitKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly generation: number;
  readonly finalFormEnteredAt: { toISOString(): string };
  readonly diedAt: { toISOString(): string };
}

interface MyProgressionEventRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly sourceKind: string;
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
  readonly occurredAt: { toISOString(): string };
}

interface MyAccountProgressionRowLike {
  readonly playerId: { toString(): string };
  readonly revision: number;
  readonly experience: number;
  readonly level: number;
  readonly title: string;
  readonly currentLevelMinimumExperience: number;
  readonly nextLevel: number | undefined;
  readonly nextLevelMinimumExperience: number | undefined;
  readonly experienceIntoLevel: number;
  readonly experienceForNextLevel: number | undefined;
  readonly updatedAt: { toISOString(): string };
}

interface MyAccountProgressionEventRowLike {
  readonly id: string;
  readonly sourceKind: string;
  readonly sourceRef: string;
  readonly experienceDelta: number;
  readonly experienceBefore: number;
  readonly experienceAfter: number;
  readonly levelBefore: number;
  readonly levelAfter: number;
  readonly occurredAt: { toISOString(): string };
}

interface MySpeciesResearchRowLike {
  readonly speciesKey: string;
  readonly displayName: string;
  readonly state: string;
  readonly points: number;
  readonly nextState: string | undefined;
  readonly nextStateThreshold: number | undefined;
  readonly pointsToNextState: number | undefined;
  readonly formCount: number;
  readonly observationCount: number;
  readonly clueCount: number;
  readonly battleCount: number;
  readonly missionCount: number;
  readonly firstRecognizedAt: { toISOString(): string };
  readonly lastAdvancedAt: { toISOString(): string };
  readonly updatedAt: { toISOString(): string };
}

interface MyResearchClueRowLike {
  readonly id: string;
  readonly petId: { toString(): string };
  readonly speciesKey: string;
  readonly speciesDisplayName: string;
  readonly clueKey: string;
  readonly text: string;
  readonly formSequence: number;
  readonly occurredAt: { toISOString(): string };
}

interface MyMissionUnlockRowLike {
  readonly unlockKey: string;
  readonly missionKey: string;
  readonly unlockType: string;
  readonly displayName: string;
  readonly summary: string;
  readonly sourceRef: string;
  readonly unlockedAt: { toISOString(): string };
}

interface MyAchievementRowLike {
  readonly achievementKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly category: string;
  readonly progress: number;
  readonly target: number;
  readonly unlocked: boolean;
  readonly unlockedAt: { toISOString(): string } | undefined;
  readonly updatedAt: { toISOString(): string };
}

interface MyExpeditionRegionOptionRowLike {
  readonly optionId: string;
  readonly regionKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly difficulty: string;
  readonly durationMinutes: number;
  readonly durationDisplayName: string;
  readonly eventCount: number;
  readonly baseCurrencyReward: number;
  readonly basePartnerExperienceReward: number;
}

interface MyExpeditionPreparationOptionRowLike {
  readonly itemKey: string;
  readonly itemKind: string;
  readonly displayName: string;
  readonly summary: string;
  readonly quantity: number;
  readonly durability: number | undefined;
  readonly maxDurability: number | undefined;
  readonly organicMatterCost: number;
  readonly mineralFragmentsCost: number;
  readonly salvagedComponentsCost: number;
  readonly medicinalSamplesCost: number;
  readonly livingCulturesCost: number;
  readonly anomalousResidueCost: number;
  readonly effectSummary: string;
}

interface MyExpeditionWeatherForecastRowLike {
  readonly forecastId: string;
  readonly regionKey: string;
  readonly regionDisplayName: string;
  readonly periodIndex: number;
  readonly current: boolean;
  readonly weatherKey: string;
  readonly weatherDisplayName: string;
  readonly weatherSummary: string;
  readonly severity: string;
  readonly riskSummary: string;
  readonly resourceSummary: string;
  readonly startsAt: { toISOString(): string };
  readonly endsAt: { toISOString(): string };
}

interface WorldCalendarRowLike {
  readonly dateKey: string;
  readonly displayName: string;
  readonly year: number;
  readonly gregorianDate: string;
  readonly dayOfYear: number;
  readonly leapYear: boolean;
  readonly monthKey: string | undefined;
  readonly monthDisplayName: string | undefined;
  readonly monthOrdinal: number | undefined;
  readonly dayOfMonth: number | undefined;
  readonly weekOfMonth: number | undefined;
  readonly weekdayKey: string | undefined;
  readonly weekdayDisplayName: string | undefined;
  readonly phaseKey: string | undefined;
  readonly phaseDisplayName: string | undefined;
  readonly seasonKey: string;
  readonly seasonDisplayName: string;
  readonly seasonSummary: string;
  readonly specialDayKey: string | undefined;
  readonly specialDayDisplayName: string | undefined;
  readonly dayStartedAt: { toISOString(): string };
  readonly dayEndsAt: { toISOString(): string };
}

interface WorldRegionSeasonRowLike {
  readonly expressionKey: string;
  readonly locationKey: string;
  readonly locationKind: string;
  readonly locationDisplayName: string;
  readonly seasonKey: string;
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

interface MyExpeditionRunRowLike {
  readonly runId: string;
  readonly petId: { toString(): string };
  readonly petDisplayName: string;
  readonly speciesKey: string;
  readonly speciesDisplayName: string;
  readonly regionKey: string;
  readonly regionDisplayName: string;
  readonly durationMinutes: number;
  readonly status: string;
  readonly fieldRationsPacked: boolean;
  readonly medicalKitPacked: boolean;
  readonly equipmentKey: string | undefined;
  readonly departureWeatherKey: string | undefined;
  readonly departureWeatherDisplayName: string | undefined;
  readonly departureWeatherSummary: string | undefined;
  readonly departureWeatherSeverity: string | undefined;
  readonly eventCount: number;
  readonly revealedEventCount: number;
  readonly conditionOutcomeCount: number;
  readonly injuryOutcomeCount: number;
  readonly mitigatedRiskCount: number;
  readonly currencyReward: number | undefined;
  readonly partnerExperienceReward: number | undefined;
  readonly organicMatterReward: number | undefined;
  readonly mineralFragmentsReward: number | undefined;
  readonly salvagedComponentsReward: number | undefined;
  readonly medicinalSamplesReward: number | undefined;
  readonly livingCulturesReward: number | undefined;
  readonly anomalousResidueReward: number | undefined;
  readonly startedAt: { toISOString(): string };
  readonly endsAt: { toISOString(): string };
  readonly completedAt: { toISOString(): string } | undefined;
  readonly rewardsAwardedAt: { toISOString(): string } | undefined;
}

interface MyExpeditionTimelineEventRowLike {
  readonly eventId: string;
  readonly runId: string;
  readonly ordinal: number;
  readonly revealAt: { toISOString(): string };
  readonly revealed: boolean;
  readonly revealedAt: { toISOString(): string } | undefined;
  readonly tone: string;
  readonly title: string;
  readonly summary: string;
  readonly currencyReward: number | undefined;
  readonly materialKind: string | undefined;
  readonly materialAmount: number | undefined;
  readonly partnerExperienceReward: number | undefined;
  readonly hazardKind: string | undefined;
  readonly adverseOutcome: string | undefined;
  readonly mitigationKey: string | undefined;
  readonly weatherKey: string | undefined;
  readonly weatherDisplayName: string | undefined;
  readonly weatherSummary: string | undefined;
  readonly weatherSeverity: string | undefined;
  readonly consequenceKey: string | undefined;
  readonly consequenceDisplayName: string | undefined;
  readonly consequenceSummary: string | undefined;
}

interface MyExpeditionWalletRowLike {
  readonly playerId: { toString(): string };
  readonly revision: number;
  readonly currency: number;
  readonly organicMatter: number;
  readonly mineralFragments: number;
  readonly salvagedComponents: number;
  readonly medicinalSamples: number;
  readonly livingCultures: number;
  readonly anomalousResidue: number;
  readonly updatedAt: { toISOString(): string };
}

interface MyEvolutionTreeNodeRowLike {
  readonly lineKey: string;
  readonly nodeId: string;
  readonly speciesKey: string | undefined;
  readonly displayName: string;
  readonly stage: string;
  readonly visibility: string;
  readonly researchState: string | undefined;
}

interface MyEvolutionTreeEdgeRowLike {
  readonly lineKey: string;
  readonly edgeId: string;
  readonly sourceNodeId: string;
  readonly targetNodeId: string;
  readonly routeKey: string | undefined;
  readonly status: string;
  readonly publicHint: string | undefined;
}

interface MySpeciesJournalRowLike {
  readonly speciesKey: string;
  readonly displayName: string;
  readonly stage: string;
  readonly discoveryState: string;
  readonly firstDiscoveredAt: { toISOString(): string };
  readonly lastDiscoveredAt: { toISOString(): string };
  readonly formVisitCount: number;
  readonly raisedPartnerCount: number;
  readonly currentPartnerCount: number;
  readonly discoveredRouteCount: number;
  readonly latestRouteKey: string | undefined;
  readonly researchState: string;
  readonly researchPoints: number;
  readonly nextResearchState: string | undefined;
  readonly pointsToNextResearchState: number | undefined;
}

interface MyTechniqueJournalRowLike {
  readonly techniqueKey: string;
  readonly displayName: string;
  readonly summary: string;
  readonly category: string;
  readonly firstLearnedAt: { toISOString(): string };
  readonly lastLearnedAt: { toISOString(): string };
  readonly knownPartnerCount: number;
  readonly activePartnerKnows: boolean;
  readonly currentlyEquipped: boolean;
  readonly learnedViaEvolution: boolean;
  readonly learnedViaLevel: boolean;
  readonly learnedViaBackfill: boolean;
  readonly earliestUnlockLevel: number | undefined;
}

interface MyPartnerArchiveRowLike {
  readonly petId: { toString(): string };
  readonly nickname: string | undefined;
  readonly speciesKey: string;
  readonly displayName: string;
  readonly stage: string;
  readonly status: string;
  readonly bornAt: { toISOString(): string };
  readonly active: boolean;
  readonly firstFormAt: { toISOString(): string };
  readonly lastFormAt: { toISOString(): string };
  readonly formCount: number;
  readonly discoveredRouteCount: number;
  readonly knownTechniqueCount: number;
  readonly practiceBattleCount: number;
  readonly experience: number;
  readonly level: number;
}

interface MyPartnerLibraryCapacityRowLike {
  readonly playerId: { toString(): string };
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

interface MyPartnerLibraryEntryRowLike {
  readonly petId: { toString(): string };
  readonly nickname: string | undefined;
  readonly speciesKey: string;
  readonly displayName: string;
  readonly stage: string;
  readonly status: string;
  readonly selected: boolean;
  readonly frozenAt: { toISOString(): string } | undefined;
  readonly accumulatedFrozenSeconds: number;
  readonly experience: number;
  readonly level: number;
  readonly healthStatus: string;
  readonly injuryStatus: string;
  readonly mortalityStatus: string;
  readonly canMoveToLibrary: boolean;
  readonly libraryBlockedReason: string | undefined;
  readonly knownTechniqueCount: number;
  readonly bornAt: { toISOString(): string };
}

export type FoundationClientListener = (snapshot: FoundationClientSnapshot) => void;

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export class FoundationSpacetimeClient {
  readonly #config: FoundationClientConfig;
  readonly #listener: FoundationClientListener;
  #connection: DbConnection | null = null;
  #subscription: SubscriptionHandle | null = null;
  #token: string | undefined;
  #identity: string | null = null;
  #moduleInfo: FoundationModuleInfo | null = null;
  #player: MyPlayerProfile | null = null;
  #dailyRoutine: MyDailyRoutine | null = null;
  #eggs: readonly MyOwnedEgg[] = Object.freeze([]);
  #activePartner: MyActivePartner | null = null;
  #partnerRestStates: readonly MyPartnerRestState[] = Object.freeze([]);
  #partnerEvolutionClocks: readonly MyPartnerEvolutionClock[] = Object.freeze([]);
  #partnerFormHistory: readonly PartnerFormHistoryEntry[] = Object.freeze([]);
  #championReadiness: MyChampionReadiness | null = null;
  #ultimateReadiness: MyUltimateReadiness | null = null;
  #kernoxReadiness: MyKernoxReadiness | null = null;
  #hearthloomReadiness: MyHearthloomReadiness | null = null;
  #evolutionDecisions: readonly MyEvolutionDecision[] = Object.freeze([]);
  #careEvidenceSummary: MyCareEvidenceSummary | null = null;
  #trainingSessions: readonly MyTrainingSession[] = Object.freeze([]);
  #careCalls: readonly MyCareCall[] = Object.freeze([]);
  #careMistakeEvents: readonly MyCareMistakeEvent[] = Object.freeze([]);
  #partnerBattleRecord: MyPartnerBattleRecord | null = null;
  #partnerVPetStatus: MyPartnerVPetStatus | null = null;
  #pollenCinderlynReadiness: MyPollenCinderlynReadiness | null = null;
  #pollenRookieRoutes: readonly MyPollenRookieRoute[] = Object.freeze([]);
  #partnerBond: MyPartnerBond | null = null;
  #partnerPersonality: MyPartnerPersonality | null = null;
  #partnerEnvironment: MyPartnerEnvironment | null = null;
  #partnerTerrariums: readonly MyPartnerTerrarium[] = Object.freeze([]);
  #partnerWasteItems: readonly MyPartnerWasteItem[] = Object.freeze([]);
  #sanitationCalls: readonly MySanitationCall[] = Object.freeze([]);
  #randomEvent: MyRandomEvent | null = null;
  #randomEventChoices: readonly MyRandomEventChoice[] = Object.freeze([]);
  #randomEventOutcomes: readonly MyRandomEventOutcome[] = Object.freeze([]);
  #practiceBattles: readonly MyPracticeBattle[] = Object.freeze([]);
  #practiceBattleEvents: readonly MyPracticeBattleEvent[] = Object.freeze([]);
  #richPracticeBattles: readonly MyRichPracticeBattle[] = Object.freeze([]);
  #richPracticeBattleEvents: readonly MyRichPracticeBattleEvent[] = Object.freeze([]);
  #richTechniqueCatalog: readonly MyRichTechniqueCatalogEntry[] = Object.freeze([]);
  #teamBattles: readonly MyTeamBattle[] = Object.freeze([]);
  #teamBattleChallenges: readonly MyTeamBattleChallenge[] = Object.freeze([]);
  #teamBattleCombatants: readonly MyTeamBattleCombatant[] = Object.freeze([]);
  #teamBattleEvents: readonly MyTeamBattleEvent[] = Object.freeze([]);
  #dungeonOptions: readonly MyDungeonOption[] = Object.freeze([]);
  #dungeonFloors: readonly MyDungeonFloor[] = Object.freeze([]);
  #dungeonFloorResults: readonly MyDungeonFloorResult[] = Object.freeze([]);
  #practiceEncounters: readonly MyPracticeEncounter[] = Object.freeze([]);
  #knownTechniques: readonly MyKnownTechnique[] = Object.freeze([]);
  #techniqueLibrary: readonly MyTechniqueLibraryEntry[] = Object.freeze([]);
  #partnerTechniqueAvailability: readonly MyPartnerTechniqueAvailability[] = Object.freeze([]);
  #combatLoadout: MyCombatLoadout | null = null;
  #combatLoadoutStatus: MyCombatLoadoutStatus | null = null;
  #partnerHealth: MyPartnerHealth | null = null;
  #healthEvents: readonly MyHealthEvent[] = Object.freeze([]);
  #healthCalls: readonly MyHealthCall[] = Object.freeze([]);
  #partnerInjuries: readonly MyPartnerInjury[] = Object.freeze([]);
  #injuryEvents: readonly MyInjuryEvent[] = Object.freeze([]);
  #injuryCalls: readonly MyInjuryCall[] = Object.freeze([]);
  #permanentWounds: readonly MyPermanentWound[] = Object.freeze([]);
  #pvpInjuryRolls: readonly MyPvpInjuryRoll[] = Object.freeze([]);
  #partnerLifecycles: readonly MyPartnerLifecycle[] = Object.freeze([]);
  #lifecycleEvents: readonly MyLifecycleEvent[] = Object.freeze([]);
  #legacyRecords: readonly MyLegacyRecord[] = Object.freeze([]);
  #partnerProgression: MyPartnerProgression | null = null;
  #progressionEvents: readonly MyProgressionEvent[] = Object.freeze([]);
  #accountProgression: MyAccountProgression | null = null;
  #accountProgressionEvents: readonly MyAccountProgressionEvent[] = Object.freeze([]);
  #speciesResearch: readonly MySpeciesResearch[] = Object.freeze([]);
  #researchClues: readonly MyResearchClue[] = Object.freeze([]);
  #missionUnlocks: readonly MyMissionUnlock[] = Object.freeze([]);
  #achievements: readonly MyAchievement[] = Object.freeze([]);
  #worldCalendar: WorldCalendarState | null = null;
  #worldRegionSeasons: readonly WorldRegionSeason[] = Object.freeze([]);
  #expeditionPreparationOptions: readonly MyExpeditionPreparationOption[] = Object.freeze([]);
  #expeditionRegionOptions: readonly MyExpeditionRegionOption[] = Object.freeze([]);
  #expeditionWeatherForecast: readonly MyExpeditionWeatherForecast[] = Object.freeze([]);
  #expeditionRuns: readonly MyExpeditionRun[] = Object.freeze([]);
  #expeditionTimelineEvents: readonly MyExpeditionTimelineEvent[] = Object.freeze([]);
  #expeditionWallet: MyExpeditionWallet | null = null;
  #evolutionTreeNodes: readonly MyEvolutionTreeNode[] = Object.freeze([]);
  #evolutionTreeEdges: readonly MyEvolutionTreeEdge[] = Object.freeze([]);
  #speciesJournal: readonly MySpeciesJournalEntry[] = Object.freeze([]);
  #techniqueJournal: readonly MyTechniqueJournalEntry[] = Object.freeze([]);
  #partnerArchive: readonly MyPartnerArchiveEntry[] = Object.freeze([]);
  #partnerLibraryCapacity: MyPartnerLibraryCapacity | null = null;
  #partnerLibrary: readonly MyPartnerLibraryEntry[] = Object.freeze([]);
  #state: FoundationConnectionState = 'idle';
  #message: string | null = null;
  #manualDisconnect = false;
  #reconnectAttempt = 0;
  #reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  #connectTimeout: ReturnType<typeof setTimeout> | null = null;
  #suppressNextDisconnect = false;

  public constructor(config: FoundationClientConfig, listener: FoundationClientListener) {
    this.#config = config;
    this.#listener = listener;
    this.#token = config.token ?? config.tokenStore?.load();
  }

  public connect(): void {
    if (this.#connection || this.#reconnectTimer) return;
    this.#manualDisconnect = false;
    this.#openConnection(false);
  }

  public disconnect(): void {
    this.#manualDisconnect = true;
    if (this.#reconnectTimer) {
      clearTimeout(this.#reconnectTimer);
      this.#reconnectTimer = null;
    }
    this.#clearConnectTimeout();
    if (this.#subscription?.isActive()) {
      this.#subscription.unsubscribe();
    }
    this.#subscription = null;
    this.#connection?.disconnect();
    this.#connection = null;
    this.#setState('disconnected', null);
  }

  public async ping(requestId: string): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB foundation connection is not ready');
    }
    if (!requestId.trim()) {
      throw new Error('Diagnostic request ID must not be empty');
    }

    // Intentionally no automatic retry. A caller may decide what to do after a
    // transport failure without risking a duplicate reducer execution.
    await this.#connection.reducers.developmentPing({ requestId });
  }

  public async registerPlayer(input: RegisterPlayerInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.registerPlayer(input);
  }

  public async updatePlayerProfile(input: UpdatePlayerProfileInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.updatePlayerProfile(input);
  }

  public async updateDailyRoutine(input: UpdateDailyRoutineInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.updateDailyRoutine({
      commandId: input.commandId,
      wakeLocalMinute: input.wakeLocalMinute,
    });
  }

  public async chooseStarterEgg(input: ChooseStarterEggInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.chooseStarterEgg(input);
  }

  public async claimTutorialCompanionEgg(input: ClaimTutorialCompanionEggInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.claimTutorialCompanionEgg(input);
  }

  public async acknowledgeEgg(input: AcknowledgeEggInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.acknowledgeEgg({ eggId: Uuid.parse(input.eggId) });
  }

  public async hatchEgg(input: HatchEggInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.hatchEgg({ eggId: Uuid.parse(input.eggId) });
  }

  public async startExpedition(input: StartExpeditionInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.startExpedition({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      regionKey: input.regionKey,
      durationMinutes: input.durationMinutes,
      fieldRationsPacked: input.fieldRationsPacked,
      medicalKitPacked: input.medicalKitPacked,
      equipmentKey: input.equipmentKey ?? '',
    });
  }

  public async craftExpeditionItem(input: CraftExpeditionItemInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.craftExpeditionItem({
      commandId: input.commandId,
      itemKey: input.itemKey,
      quantity: input.quantity,
    });
  }

  public async selectPartner(input: SelectPartnerInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.selectPartner({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
    });
  }

  public async setPartnerLibraryState(input: SetPartnerLibraryStateInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.setPartnerLibraryState({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      desiredState: input.desiredState,
    });
  }

  public async acknowledgeMortalityNotice(input: AcknowledgeMortalityNoticeInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.acknowledgeMortalityNotice({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
    });
  }

  public async submitMortalityRescueInput(input: SubmitMortalityRescueInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.submitMortalityRescueInput({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      points: input.points,
    });
  }

  public async evolvePartner(input: EvolvePartnerInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.evolvePartner({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      routeKey: input.routeKey,
    });
  }

  public async interactWithEnvironment(input: InteractWithEnvironmentInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.interactWithEnvironment({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      exposureKey: input.exposureKey,
    });
  }

  public async setTerrariumControl(input: SetTerrariumControlInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.setTerrariumControl({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      slotKey: input.slotKey,
      controlKey: input.controlKey ?? undefined,
    });
  }

  public async placeTerrariumDecoration(input: PlaceTerrariumDecorationInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.placeTerrariumDecoration({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      slotKey: input.slotKey,
      decorationKey: input.decorationKey,
    });
  }

  public async removeTerrariumDecoration(input: RemoveTerrariumDecorationInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.removeTerrariumDecoration({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      slotKey: input.slotKey,
    });
  }

  public async setTerrariumBackground(input: SetTerrariumBackgroundInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.setTerrariumBackground({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      backgroundKey: input.backgroundKey,
    });
  }

  public async feedPartner(input: FeedPartnerInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.feedPartner({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      foodKey: input.foodKey,
    });
  }

  public async trainPartner(input: TrainPartnerInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.trainPartner({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      trainingKey: input.trainingKey,
    });
  }

  public async startTraining(input: StartTrainingInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.startTraining({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      programKey: input.programKey,
    });
  }

  public async completeTraining(input: CompleteTrainingInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.completeTraining({
      commandId: input.commandId,
      trainingSessionId: input.trainingSessionId,
      stopElapsedMilliseconds: input.stopElapsedMilliseconds,
    });
  }

  public async cleanPartner(input: CleanPartnerInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.cleanPartner({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
    });
  }

  public async putPartnerToSleep(input: PutPartnerToSleepInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.putPartnerToSleep({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
    });
  }

  public async wakePartner(input: WakePartnerInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.wakePartner({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
    });
  }

  public async resolveRandomEvent(input: ResolveRandomEventInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.resolveRandomEvent({
      commandId: input.commandId,
      instanceId: input.instanceId,
      choiceKey: input.choiceKey,
    });
  }

  public async dismissRandomEvent(input: DismissRandomEventInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.dismissRandomEvent({
      commandId: input.commandId,
      instanceId: input.instanceId,
    });
  }

  public async startPracticeBattle(input: StartPracticeBattleInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.startPracticeBattle({
      commandId: input.commandId,
      encounterKey: input.encounterKey,
    });
  }

  public async startRichPracticeBattle(input: StartRichPracticeBattleInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.startRichPracticeBattle({
      commandId: input.commandId,
      techniqueKey: input.techniqueKey,
    });
  }

  public async startTeamPracticeBattle(input: StartTeamPracticeBattleInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.startTeamPracticeBattle({
      commandId: input.commandId,
      petIds: input.petIds.map((petId) => Uuid.parse(petId)),
      tacticKey: input.tacticKey,
      deploymentSlots: [...input.deploymentSlots],
      computerCount: input.computerCount,
    });
  }

  public async startDungeonFloor(input: StartDungeonFloorInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.startDungeonFloor({
      commandId: input.commandId,
      dungeonKey: input.dungeonKey,
      expectedAttemptNumber: input.expectedAttemptNumber,
      expectedFloorOrdinal: input.expectedFloorOrdinal,
      petIds: input.petIds.map((petId) => Uuid.parse(petId)),
      tacticKey: input.tacticKey,
      deploymentSlots: [...input.deploymentSlots],
    });
  }

  public async createTeamBattleChallenge(input: CreateTeamBattleChallengeInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.createTeamBattleChallenge({
      commandId: input.commandId,
      opponentUsername: input.opponentUsername,
      petIds: input.petIds.map((petId) => Uuid.parse(petId)),
      tacticKey: input.tacticKey,
      deploymentSlots: [...input.deploymentSlots],
    });
  }

  public async respondTeamBattleChallenge(input: RespondTeamBattleChallengeInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.respondTeamBattleChallenge({
      commandId: input.commandId,
      challengeId: input.challengeId,
      accept: input.accept,
      petIds: input.petIds.map((petId) => Uuid.parse(petId)),
      tacticKey: input.tacticKey,
      deploymentSlots: [...input.deploymentSlots],
    });
  }

  public async cancelTeamBattleChallenge(input: CancelTeamBattleChallengeInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.cancelTeamBattleChallenge({
      commandId: input.commandId,
      challengeId: input.challengeId,
    });
  }

  public async startHealthTreatment(input: StartHealthTreatmentInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.startHealthTreatment({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      treatmentKey: input.treatmentKey,
    });
  }

  public async startInjuryTreatment(input: StartInjuryTreatmentInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.startInjuryTreatment({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      treatmentKey: input.treatmentKey,
    });
  }

  public async updateCombatLoadout(input: UpdateCombatLoadoutInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    const slots = [...input.equippedTechniqueKeys, undefined, undefined, undefined, undefined];
    const strategy = [...input.strategyTechniqueKeys, undefined, undefined, undefined, undefined];
    await this.#connection.reducers.updateCombatLoadout({
      commandId: input.commandId,
      petId: Uuid.parse(input.petId),
      expectedRevision: input.expectedRevision,
      slotOne: slots[0],
      slotTwo: slots[1],
      slotThree: slots[2],
      slotFour: slots[3],
      strategyOne: strategy[0],
      strategyTwo: strategy[1],
      strategyThree: strategy[2],
      strategyFour: strategy[3],
    });
  }

  #openConnection(isReconnect: boolean): void {
    this.#setState(isReconnect ? 'reconnecting' : 'connecting', null);

    try {
      let builder = DbConnection.builder()
        .withUri(this.#config.uri)
        .withDatabaseName(this.#config.database)
        .withCompression('gzip')
        .withLightMode(true)
        .onConnect((connection, identity, token) => {
          this.#clearConnectTimeout();
          this.#connection = connection;
          this.#token = token;
          if (this.#config.tokenStore) this.#config.tokenStore.save(token);
          this.#identity = identity.toHexString();
          this.#setState('subscribing', null);
          this.#subscribe(connection);
        })
        .onConnectError((_context, error) => {
          this.#clearConnectTimeout();
          this.#connection = null;
          this.#setState(
            'connection-error',
            errorMessage(error, 'Unable to connect to SpaceTimeDB'),
          );
          this.#scheduleReconnect();
        })
        .onDisconnect((_context, error) => {
          this.#clearConnectTimeout();
          this.#connection = null;
          this.#subscription = null;
          if (this.#manualDisconnect || this.#suppressNextDisconnect) {
            this.#suppressNextDisconnect = false;
            return;
          }
          this.#setState(
            'reconnecting',
            errorMessage(error, 'SpaceTimeDB connection was interrupted'),
          );
          this.#scheduleReconnect();
        });

      if (this.#token) {
        builder = builder.withToken(this.#token);
      }

      this.#connection = builder.build();
      this.#connectTimeout = setTimeout(() => {
        const timedOutConnection = this.#connection;
        this.#connection = null;
        this.#suppressNextDisconnect = true;
        timedOutConnection?.disconnect();
        this.#setState('connection-error', 'SpaceTimeDB connection timed out');
        this.#scheduleReconnect();
      }, 5000);
    } catch (error) {
      this.#connection = null;
      this.#setState(
        'connection-error',
        errorMessage(error, 'Unable to create SpaceTimeDB client'),
      );
      this.#scheduleReconnect();
    }
  }

  #subscribe(connection: DbConnection): void {
    connection.db.moduleInfo.onInsert((_context, row) => this.#acceptModuleInfo(row));
    connection.db.moduleInfo.onUpdate((_context, _oldRow, row) => this.#acceptModuleInfo(row));
    connection.db.myPlayer.onInsert((_context, row) => this.#acceptPlayer(row));
    connection.db.myPlayer.onUpdate((_context, _oldRow, row) => this.#acceptPlayer(row));
    connection.db.myPlayer.onDelete(() => {
      this.#player = null;
      this.#emitSnapshot();
    });
    connection.db.myDailyRoutine.onInsert((_context, row) => this.#acceptDailyRoutine(row));
    connection.db.myDailyRoutine.onUpdate((_context, _oldRow, row) =>
      this.#acceptDailyRoutine(row),
    );
    connection.db.myDailyRoutine.onDelete(() => {
      this.#dailyRoutine = null;
      this.#emitSnapshot();
    });
    connection.db.myEggs.onInsert((_context, row) => this.#upsertEgg(row));
    connection.db.myEggs.onUpdate((_context, _oldRow, row) => this.#upsertEgg(row));
    connection.db.myEggs.onDelete((_context, row) => {
      this.#eggs = Object.freeze(this.#eggs.filter((egg) => egg.eggId !== row.eggId.toString()));
      this.#emitSnapshot();
    });
    connection.db.myActivePartner.onInsert((_context, row) => this.#acceptPartner(row));
    connection.db.myActivePartner.onUpdate((_context, _oldRow, row) => this.#acceptPartner(row));
    connection.db.myActivePartner.onDelete(() => {
      this.#activePartner = null;
      this.#emitSnapshot();
    });
    connection.db.myPartnerRestStates.onInsert((_context, row) =>
      this.#upsertPartnerRestState(row),
    );
    connection.db.myPartnerRestStates.onUpdate((_context, _oldRow, row) =>
      this.#upsertPartnerRestState(row),
    );
    connection.db.myPartnerRestStates.onDelete((_context, row) => {
      this.#partnerRestStates = Object.freeze(
        this.#partnerRestStates.filter((state) => state.petId !== row.petId.toString()),
      );
      this.#emitSnapshot();
    });
    connection.db.myPartnerEvolutionClocks.onInsert((_context, row) =>
      this.#upsertPartnerEvolutionClock(row),
    );
    connection.db.myPartnerEvolutionClocks.onUpdate((_context, _oldRow, row) =>
      this.#upsertPartnerEvolutionClock(row),
    );
    connection.db.myPartnerEvolutionClocks.onDelete((_context, row) => {
      this.#partnerEvolutionClocks = Object.freeze(
        this.#partnerEvolutionClocks.filter((clock) => clock.petId !== row.petId.toString()),
      );
      this.#emitSnapshot();
    });
    connection.db.myPartnerFormHistory.onInsert((_context, row) =>
      this.#upsertPartnerFormHistory(row),
    );
    connection.db.myPartnerFormHistory.onUpdate((_context, _oldRow, row) =>
      this.#upsertPartnerFormHistory(row),
    );
    connection.db.myPartnerFormHistory.onDelete((_context, row) => {
      this.#partnerFormHistory = Object.freeze(
        this.#partnerFormHistory.filter((entry) => entry.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myChampionReadiness.onInsert((_context, row) =>
      this.#acceptChampionReadiness(row),
    );
    connection.db.myChampionReadiness.onUpdate((_context, _oldRow, row) =>
      this.#acceptChampionReadiness(row),
    );
    connection.db.myChampionReadiness.onDelete(() => {
      this.#championReadiness = null;
      this.#emitSnapshot();
    });
    connection.db.myUltimateReadiness.onInsert((_context, row) =>
      this.#acceptUltimateReadiness(row),
    );
    connection.db.myUltimateReadiness.onUpdate((_context, _oldRow, row) =>
      this.#acceptUltimateReadiness(row),
    );
    connection.db.myUltimateReadiness.onDelete(() => {
      this.#ultimateReadiness = null;
      this.#emitSnapshot();
    });
    connection.db.myKernoxReadiness.onInsert((_context, row) => this.#acceptKernoxReadiness(row));
    connection.db.myKernoxReadiness.onUpdate((_context, _oldRow, row) =>
      this.#acceptKernoxReadiness(row),
    );
    connection.db.myKernoxReadiness.onDelete(() => {
      this.#kernoxReadiness = null;
      this.#emitSnapshot();
    });
    connection.db.myHearthloomReadiness.onInsert((_context, row) =>
      this.#acceptHearthloomReadiness(row),
    );
    connection.db.myHearthloomReadiness.onUpdate((_context, _oldRow, row) =>
      this.#acceptHearthloomReadiness(row),
    );
    connection.db.myHearthloomReadiness.onDelete(() => {
      this.#hearthloomReadiness = null;
      this.#emitSnapshot();
    });
    connection.db.myEvolutionDecisions.onInsert((_context, row) =>
      this.#upsertEvolutionDecision(row),
    );
    connection.db.myEvolutionDecisions.onUpdate((_context, _oldRow, row) =>
      this.#upsertEvolutionDecision(row),
    );
    connection.db.myEvolutionDecisions.onDelete((_context, row) => {
      this.#evolutionDecisions = Object.freeze(
        this.#evolutionDecisions.filter((decision) => decision.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myCareEvidenceSummary.onInsert((_context, row) =>
      this.#acceptCareEvidenceSummary(row),
    );
    connection.db.myCareEvidenceSummary.onUpdate((_context, _oldRow, row) =>
      this.#acceptCareEvidenceSummary(row),
    );
    connection.db.myCareEvidenceSummary.onDelete(() => {
      this.#careEvidenceSummary = null;
      this.#emitSnapshot();
    });
    connection.db.myTrainingSessions.onInsert((_context, row) => this.#upsertTrainingSession(row));
    connection.db.myTrainingSessions.onUpdate((_context, _oldRow, row) =>
      this.#upsertTrainingSession(row),
    );
    connection.db.myTrainingSessions.onDelete((_context, row) => {
      this.#trainingSessions = Object.freeze(
        this.#trainingSessions.filter((session) => session.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myCareCalls.onInsert((_context, row) => this.#upsertCareCall(row));
    connection.db.myCareCalls.onUpdate((_context, _oldRow, row) => this.#upsertCareCall(row));
    connection.db.myCareCalls.onDelete((_context, row) => {
      this.#careCalls = Object.freeze(this.#careCalls.filter((call) => call.id !== row.id));
      this.#emitSnapshot();
    });
    connection.db.myCareMistakeEvents.onInsert((_context, row) =>
      this.#upsertCareMistakeEvent(row),
    );
    connection.db.myCareMistakeEvents.onUpdate((_context, _oldRow, row) =>
      this.#upsertCareMistakeEvent(row),
    );
    connection.db.myCareMistakeEvents.onDelete((_context, row) => {
      this.#careMistakeEvents = Object.freeze(
        this.#careMistakeEvents.filter((event) => event.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myPartnerBattleRecord.onInsert((_context, row) =>
      this.#acceptPartnerBattleRecord(row),
    );
    connection.db.myPartnerBattleRecord.onUpdate((_context, _oldRow, row) =>
      this.#acceptPartnerBattleRecord(row),
    );
    connection.db.myPartnerBattleRecord.onDelete(() => {
      this.#partnerBattleRecord = null;
      this.#emitSnapshot();
    });
    connection.db.myPartnerVPetStatus.onInsert((_context, row) =>
      this.#acceptPartnerVPetStatus(row),
    );
    connection.db.myPartnerVPetStatus.onUpdate((_context, _oldRow, row) =>
      this.#acceptPartnerVPetStatus(row),
    );
    connection.db.myPartnerVPetStatus.onDelete(() => {
      this.#partnerVPetStatus = null;
      this.#emitSnapshot();
    });
    connection.db.myPollenCinderlynReadiness.onInsert((_context, row) =>
      this.#acceptPollenCinderlynReadiness(row),
    );
    connection.db.myPollenCinderlynReadiness.onUpdate((_context, _oldRow, row) =>
      this.#acceptPollenCinderlynReadiness(row),
    );
    connection.db.myPollenCinderlynReadiness.onDelete(() => {
      this.#pollenCinderlynReadiness = null;
      this.#emitSnapshot();
    });
    connection.db.myPollenRookieRoutes.onInsert((_context, row) =>
      this.#upsertPollenRookieRoute(row),
    );
    connection.db.myPollenRookieRoutes.onUpdate((_context, _oldRow, row) =>
      this.#upsertPollenRookieRoute(row),
    );
    connection.db.myPollenRookieRoutes.onDelete((_context, row) => {
      this.#pollenRookieRoutes = Object.freeze(
        this.#pollenRookieRoutes.filter((route) => route.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myPartnerBond.onInsert((_context, row) => this.#acceptPartnerBond(row));
    connection.db.myPartnerBond.onUpdate((_context, _oldRow, row) => this.#acceptPartnerBond(row));
    connection.db.myPartnerBond.onDelete(() => {
      this.#partnerBond = null;
      this.#emitSnapshot();
    });
    connection.db.myPartnerPersonality.onInsert((_context, row) =>
      this.#acceptPartnerPersonality(row),
    );
    connection.db.myPartnerPersonality.onUpdate((_context, _oldRow, row) =>
      this.#acceptPartnerPersonality(row),
    );
    connection.db.myPartnerPersonality.onDelete(() => {
      this.#partnerPersonality = null;
      this.#emitSnapshot();
    });
    connection.db.myPartnerEnvironment.onInsert((_context, row) =>
      this.#acceptPartnerEnvironment(row),
    );
    connection.db.myPartnerEnvironment.onUpdate((_context, _oldRow, row) =>
      this.#acceptPartnerEnvironment(row),
    );
    connection.db.myPartnerEnvironment.onDelete(() => {
      this.#partnerEnvironment = null;
      this.#emitSnapshot();
    });
    connection.db.myPartnerTerrariums.onInsert((_context, row) =>
      this.#upsertPartnerTerrarium(row),
    );
    connection.db.myPartnerTerrariums.onUpdate((_context, _oldRow, row) =>
      this.#upsertPartnerTerrarium(row),
    );
    connection.db.myPartnerTerrariums.onDelete((_context, row) => {
      this.#partnerTerrariums = Object.freeze(
        this.#partnerTerrariums.filter((terrarium) => terrarium.petId !== row.petId.toString()),
      );
      this.#emitSnapshot();
    });
    connection.db.myPartnerWasteItems.onInsert((_context, row) =>
      this.#upsertPartnerWasteItem(row),
    );
    connection.db.myPartnerWasteItems.onUpdate((_context, _oldRow, row) =>
      this.#upsertPartnerWasteItem(row),
    );
    connection.db.myPartnerWasteItems.onDelete((_context, row) => {
      this.#partnerWasteItems = Object.freeze(
        this.#partnerWasteItems.filter((item) => item.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.mySanitationCalls.onInsert((_context, row) => this.#upsertSanitationCall(row));
    connection.db.mySanitationCalls.onUpdate((_context, _oldRow, row) =>
      this.#upsertSanitationCall(row),
    );
    connection.db.mySanitationCalls.onDelete((_context, row) => {
      this.#sanitationCalls = Object.freeze(
        this.#sanitationCalls.filter((call) => call.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myRandomEvent.onInsert((_context, row) => this.#acceptRandomEvent(row));
    connection.db.myRandomEvent.onUpdate((_context, _oldRow, row) => this.#acceptRandomEvent(row));
    connection.db.myRandomEvent.onDelete(() => {
      this.#randomEvent = null;
      this.#randomEventChoices = Object.freeze([]);
      this.#emitSnapshot();
    });
    connection.db.myRandomEventChoices.onInsert((_context, row) =>
      this.#upsertRandomEventChoice(row),
    );
    connection.db.myRandomEventChoices.onUpdate((_context, _oldRow, row) =>
      this.#upsertRandomEventChoice(row),
    );
    connection.db.myRandomEventChoices.onDelete((_context, row) => {
      this.#randomEventChoices = Object.freeze(
        this.#randomEventChoices.filter((choice) => choice.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myRandomEventOutcomes.onInsert((_context, row) =>
      this.#upsertRandomEventOutcome(row),
    );
    connection.db.myRandomEventOutcomes.onUpdate((_context, _oldRow, row) =>
      this.#upsertRandomEventOutcome(row),
    );
    connection.db.myRandomEventOutcomes.onDelete((_context, row) => {
      this.#randomEventOutcomes = Object.freeze(
        this.#randomEventOutcomes.filter((outcome) => outcome.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myPracticeBattles.onInsert((_context, row) => this.#upsertPracticeBattle(row));
    connection.db.myPracticeBattles.onUpdate((_context, _oldRow, row) =>
      this.#upsertPracticeBattle(row),
    );
    connection.db.myPracticeBattles.onDelete((_context, row) => {
      this.#practiceBattles = Object.freeze(
        this.#practiceBattles.filter((battle) => battle.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myPracticeBattleEvents.onInsert((_context, row) =>
      this.#upsertPracticeBattleEvent(row),
    );
    connection.db.myPracticeBattleEvents.onUpdate((_context, _oldRow, row) =>
      this.#upsertPracticeBattleEvent(row),
    );
    connection.db.myPracticeBattleEvents.onDelete((_context, row) => {
      this.#practiceBattleEvents = Object.freeze(
        this.#practiceBattleEvents.filter((event) => event.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myRichPracticeBattles.onInsert((_context, row) =>
      this.#upsertRichPracticeBattle(row),
    );
    connection.db.myRichPracticeBattles.onUpdate((_context, _oldRow, row) =>
      this.#upsertRichPracticeBattle(row),
    );
    connection.db.myRichPracticeBattles.onDelete((_context, row) => {
      this.#richPracticeBattles = Object.freeze(
        this.#richPracticeBattles.filter((battle) => battle.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myRichPracticeBattleEvents.onInsert((_context, row) =>
      this.#upsertRichPracticeBattleEvent(row),
    );
    connection.db.myRichPracticeBattleEvents.onUpdate((_context, _oldRow, row) =>
      this.#upsertRichPracticeBattleEvent(row),
    );
    connection.db.myRichPracticeBattleEvents.onDelete((_context, row) => {
      this.#richPracticeBattleEvents = Object.freeze(
        this.#richPracticeBattleEvents.filter((event) => event.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myRichTechniqueCatalog.onInsert((_context, row) =>
      this.#upsertRichTechniqueCatalogEntry(row),
    );
    connection.db.myRichTechniqueCatalog.onUpdate((_context, _oldRow, row) =>
      this.#upsertRichTechniqueCatalogEntry(row),
    );
    connection.db.myRichTechniqueCatalog.onDelete((_context, row) => {
      this.#richTechniqueCatalog = Object.freeze(
        this.#richTechniqueCatalog.filter((technique) => technique.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myTeamBattles.onInsert((_context, row) => this.#upsertTeamBattle(row));
    connection.db.myTeamBattles.onUpdate((_context, _oldRow, row) => this.#upsertTeamBattle(row));
    connection.db.myTeamBattles.onDelete((_context, row) => {
      this.#teamBattles = Object.freeze(this.#teamBattles.filter((battle) => battle.id !== row.id));
      this.#emitSnapshot();
    });
    connection.db.myTeamBattleChallenges.onInsert((_context, row) =>
      this.#upsertTeamBattleChallenge(row),
    );
    connection.db.myTeamBattleChallenges.onUpdate((_context, _oldRow, row) =>
      this.#upsertTeamBattleChallenge(row),
    );
    connection.db.myTeamBattleChallenges.onDelete((_context, row) => {
      this.#teamBattleChallenges = Object.freeze(
        this.#teamBattleChallenges.filter((challenge) => challenge.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myTeamBattleCombatants.onInsert((_context, row) =>
      this.#upsertTeamBattleCombatant(row),
    );
    connection.db.myTeamBattleCombatants.onUpdate((_context, _oldRow, row) =>
      this.#upsertTeamBattleCombatant(row),
    );
    connection.db.myTeamBattleCombatants.onDelete((_context, row) => {
      this.#teamBattleCombatants = Object.freeze(
        this.#teamBattleCombatants.filter((combatant) => combatant.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myTeamBattleEvents.onInsert((_context, row) => this.#upsertTeamBattleEvent(row));
    connection.db.myTeamBattleEvents.onUpdate((_context, _oldRow, row) =>
      this.#upsertTeamBattleEvent(row),
    );
    connection.db.myTeamBattleEvents.onDelete((_context, row) => {
      this.#teamBattleEvents = Object.freeze(
        this.#teamBattleEvents.filter((event) => event.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myDungeonOptions.onInsert((_context, row) => this.#upsertDungeonOption(row));
    connection.db.myDungeonOptions.onUpdate((_context, _oldRow, row) =>
      this.#upsertDungeonOption(row),
    );
    connection.db.myDungeonOptions.onDelete((_context, row) => {
      this.#dungeonOptions = Object.freeze(
        this.#dungeonOptions.filter((option) => option.dungeonKey !== row.dungeonKey),
      );
      this.#emitSnapshot();
    });
    connection.db.myDungeonFloors.onInsert((_context, row) => this.#upsertDungeonFloor(row));
    connection.db.myDungeonFloors.onUpdate((_context, _oldRow, row) =>
      this.#upsertDungeonFloor(row),
    );
    connection.db.myDungeonFloors.onDelete((_context, row) => {
      this.#dungeonFloors = Object.freeze(
        this.#dungeonFloors.filter((floor) => floor.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myDungeonFloorResults.onInsert((_context, row) =>
      this.#upsertDungeonFloorResult(row),
    );
    connection.db.myDungeonFloorResults.onUpdate((_context, _oldRow, row) =>
      this.#upsertDungeonFloorResult(row),
    );
    connection.db.myDungeonFloorResults.onDelete((_context, row) => {
      this.#dungeonFloorResults = Object.freeze(
        this.#dungeonFloorResults.filter((result) => result.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myPracticeEncounters.onInsert((_context, row) =>
      this.#upsertPracticeEncounter(row),
    );
    connection.db.myPracticeEncounters.onUpdate((_context, _oldRow, row) =>
      this.#upsertPracticeEncounter(row),
    );
    connection.db.myPracticeEncounters.onDelete((_context, row) => {
      this.#practiceEncounters = Object.freeze(
        this.#practiceEncounters.filter((encounter) => encounter.encounterKey !== row.encounterKey),
      );
      this.#emitSnapshot();
    });
    connection.db.myKnownTechniques.onInsert((_context, row) => this.#upsertKnownTechnique(row));
    connection.db.myKnownTechniques.onUpdate((_context, _oldRow, row) =>
      this.#upsertKnownTechnique(row),
    );
    connection.db.myKnownTechniques.onDelete((_context, row) => {
      this.#knownTechniques = Object.freeze(
        this.#knownTechniques.filter((technique) => technique.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myTechniqueLibrary.onInsert((_context, row) =>
      this.#upsertTechniqueLibraryEntry(row),
    );
    connection.db.myTechniqueLibrary.onUpdate((_context, _oldRow, row) =>
      this.#upsertTechniqueLibraryEntry(row),
    );
    connection.db.myTechniqueLibrary.onDelete((_context, row) => {
      this.#techniqueLibrary = Object.freeze(
        this.#techniqueLibrary.filter((technique) => technique.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myPartnerTechniqueAvailability.onInsert((_context, row) =>
      this.#upsertPartnerTechniqueAvailability(row),
    );
    connection.db.myPartnerTechniqueAvailability.onUpdate((_context, _oldRow, row) =>
      this.#upsertPartnerTechniqueAvailability(row),
    );
    connection.db.myPartnerTechniqueAvailability.onDelete((_context, row) => {
      this.#partnerTechniqueAvailability = Object.freeze(
        this.#partnerTechniqueAvailability.filter((technique) => technique.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myCombatLoadout.onInsert((_context, row) => this.#setCombatLoadout(row));
    connection.db.myCombatLoadout.onUpdate((_context, _oldRow, row) => this.#setCombatLoadout(row));
    connection.db.myCombatLoadout.onDelete(() => {
      this.#combatLoadout = null;
      this.#emitSnapshot();
    });
    connection.db.myCombatLoadoutStatus.onInsert((_context, row) =>
      this.#setCombatLoadoutStatus(row),
    );
    connection.db.myCombatLoadoutStatus.onUpdate((_context, _oldRow, row) =>
      this.#setCombatLoadoutStatus(row),
    );
    connection.db.myCombatLoadoutStatus.onDelete(() => {
      this.#combatLoadoutStatus = null;
      this.#emitSnapshot();
    });
    connection.db.myPartnerHealth.onInsert((_context, row) => this.#setPartnerHealth(row));
    connection.db.myPartnerHealth.onUpdate((_context, _oldRow, row) => this.#setPartnerHealth(row));
    connection.db.myPartnerHealth.onDelete(() => {
      this.#partnerHealth = null;
      this.#emitSnapshot();
    });
    connection.db.myHealthEvents.onInsert((_context, row) => this.#upsertHealthEvent(row));
    connection.db.myHealthEvents.onUpdate((_context, _oldRow, row) => this.#upsertHealthEvent(row));
    connection.db.myHealthEvents.onDelete((_context, row) => {
      this.#healthEvents = Object.freeze(this.#healthEvents.filter((event) => event.id !== row.id));
      this.#emitSnapshot();
    });
    connection.db.myHealthCalls.onInsert((_context, row) => this.#upsertHealthCall(row));
    connection.db.myHealthCalls.onUpdate((_context, _oldRow, row) => this.#upsertHealthCall(row));
    connection.db.myHealthCalls.onDelete((_context, row) => {
      this.#healthCalls = Object.freeze(this.#healthCalls.filter((call) => call.id !== row.id));
      this.#emitSnapshot();
    });
    connection.db.myPartnerInjuries.onInsert((_context, row) => this.#upsertPartnerInjury(row));
    connection.db.myPartnerInjuries.onUpdate((_context, _oldRow, row) =>
      this.#upsertPartnerInjury(row),
    );
    connection.db.myPartnerInjuries.onDelete((_context, row) => {
      this.#partnerInjuries = Object.freeze(
        this.#partnerInjuries.filter((injury) => injury.petId !== row.petId.toString()),
      );
      this.#emitSnapshot();
    });
    connection.db.myInjuryEvents.onInsert((_context, row) => this.#upsertInjuryEvent(row));
    connection.db.myInjuryEvents.onUpdate((_context, _oldRow, row) => this.#upsertInjuryEvent(row));
    connection.db.myInjuryEvents.onDelete((_context, row) => {
      this.#injuryEvents = Object.freeze(this.#injuryEvents.filter((event) => event.id !== row.id));
      this.#emitSnapshot();
    });
    connection.db.myInjuryCalls.onInsert((_context, row) => this.#upsertInjuryCall(row));
    connection.db.myInjuryCalls.onUpdate((_context, _oldRow, row) => this.#upsertInjuryCall(row));
    connection.db.myInjuryCalls.onDelete((_context, row) => {
      this.#injuryCalls = Object.freeze(this.#injuryCalls.filter((call) => call.id !== row.id));
      this.#emitSnapshot();
    });
    connection.db.myPermanentWounds.onInsert((_context, row) => this.#upsertPermanentWound(row));
    connection.db.myPermanentWounds.onUpdate((_context, _oldRow, row) =>
      this.#upsertPermanentWound(row),
    );
    connection.db.myPermanentWounds.onDelete((_context, row) => {
      this.#permanentWounds = Object.freeze(
        this.#permanentWounds.filter((wound) => wound.petId !== row.petId.toString()),
      );
      this.#emitSnapshot();
    });
    connection.db.myPvpInjuryRolls.onInsert((_context, row) => this.#upsertPvpInjuryRoll(row));
    connection.db.myPvpInjuryRolls.onUpdate((_context, _oldRow, row) =>
      this.#upsertPvpInjuryRoll(row),
    );
    connection.db.myPvpInjuryRolls.onDelete((_context, row) => {
      this.#pvpInjuryRolls = Object.freeze(
        this.#pvpInjuryRolls.filter((roll) => roll.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myPartnerLifecycles.onInsert((_context, row) =>
      this.#upsertPartnerLifecycle(row),
    );
    connection.db.myPartnerLifecycles.onUpdate((_context, _oldRow, row) =>
      this.#upsertPartnerLifecycle(row),
    );
    connection.db.myPartnerLifecycles.onDelete((_context, row) => {
      this.#partnerLifecycles = Object.freeze(
        this.#partnerLifecycles.filter((lifecycle) => lifecycle.petId !== row.petId.toString()),
      );
      this.#emitSnapshot();
    });
    connection.db.myLifecycleEvents.onInsert((_context, row) => this.#upsertLifecycleEvent(row));
    connection.db.myLifecycleEvents.onUpdate((_context, _oldRow, row) =>
      this.#upsertLifecycleEvent(row),
    );
    connection.db.myLifecycleEvents.onDelete((_context, row) => {
      this.#lifecycleEvents = Object.freeze(
        this.#lifecycleEvents.filter((event) => event.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myLegacyRecords.onInsert((_context, row) => this.#upsertLegacyRecord(row));
    connection.db.myLegacyRecords.onUpdate((_context, _oldRow, row) =>
      this.#upsertLegacyRecord(row),
    );
    connection.db.myLegacyRecords.onDelete((_context, row) => {
      this.#legacyRecords = Object.freeze(
        this.#legacyRecords.filter((record) => record.sourcePetId !== row.sourcePetId.toString()),
      );
      this.#emitSnapshot();
    });
    connection.db.myPartnerProgression.onInsert((_context, row) =>
      this.#setPartnerProgression(row),
    );
    connection.db.myPartnerProgression.onUpdate((_context, _oldRow, row) =>
      this.#setPartnerProgression(row),
    );
    connection.db.myPartnerProgression.onDelete(() => {
      this.#partnerProgression = null;
      this.#emitSnapshot();
    });
    connection.db.myProgressionEvents.onInsert((_context, row) =>
      this.#upsertProgressionEvent(row),
    );
    connection.db.myProgressionEvents.onUpdate((_context, _oldRow, row) =>
      this.#upsertProgressionEvent(row),
    );
    connection.db.myProgressionEvents.onDelete((_context, row) => {
      this.#progressionEvents = Object.freeze(
        this.#progressionEvents.filter((event) => event.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myAccountProgression.onInsert((_context, row) =>
      this.#setAccountProgression(row),
    );
    connection.db.myAccountProgression.onUpdate((_context, _oldRow, row) =>
      this.#setAccountProgression(row),
    );
    connection.db.myAccountProgression.onDelete(() => {
      this.#accountProgression = null;
      this.#emitSnapshot();
    });
    connection.db.myAccountProgressionEvents.onInsert((_context, row) =>
      this.#upsertAccountProgressionEvent(row),
    );
    connection.db.myAccountProgressionEvents.onUpdate((_context, _oldRow, row) =>
      this.#upsertAccountProgressionEvent(row),
    );
    connection.db.myAccountProgressionEvents.onDelete((_context, row) => {
      this.#accountProgressionEvents = Object.freeze(
        this.#accountProgressionEvents.filter((event) => event.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.mySpeciesResearch.onInsert((_context, row) => this.#upsertSpeciesResearch(row));
    connection.db.mySpeciesResearch.onUpdate((_context, _oldRow, row) =>
      this.#upsertSpeciesResearch(row),
    );
    connection.db.mySpeciesResearch.onDelete((_context, row) => {
      this.#speciesResearch = Object.freeze(
        this.#speciesResearch.filter((entry) => entry.speciesKey !== row.speciesKey),
      );
      this.#emitSnapshot();
    });
    connection.db.myResearchClues.onInsert((_context, row) => this.#upsertResearchClue(row));
    connection.db.myResearchClues.onUpdate((_context, _oldRow, row) =>
      this.#upsertResearchClue(row),
    );
    connection.db.myResearchClues.onDelete((_context, row) => {
      this.#researchClues = Object.freeze(
        this.#researchClues.filter((entry) => entry.id !== row.id),
      );
      this.#emitSnapshot();
    });
    connection.db.myMissionUnlocks.onInsert((_context, row) => this.#upsertMissionUnlock(row));
    connection.db.myMissionUnlocks.onUpdate((_context, _oldRow, row) =>
      this.#upsertMissionUnlock(row),
    );
    connection.db.myMissionUnlocks.onDelete((_context, row) => {
      this.#missionUnlocks = Object.freeze(
        this.#missionUnlocks.filter((entry) => entry.unlockKey !== row.unlockKey),
      );
      this.#emitSnapshot();
    });
    connection.db.myAchievements.onInsert((_context, row) => this.#upsertAchievement(row));
    connection.db.myAchievements.onUpdate((_context, _oldRow, row) => this.#upsertAchievement(row));
    connection.db.myAchievements.onDelete((_context, row) => {
      this.#achievements = Object.freeze(
        this.#achievements.filter((entry) => entry.achievementKey !== row.achievementKey),
      );
      this.#emitSnapshot();
    });
    connection.db.worldCalendar.onInsert((_context, row) => this.#setWorldCalendar(row));
    connection.db.worldCalendar.onUpdate((_context, _oldRow, row) => this.#setWorldCalendar(row));
    connection.db.worldCalendar.onDelete(() => {
      this.#worldCalendar = null;
      this.#emitSnapshot();
    });
    connection.db.worldRegionSeasons.onInsert((_context, row) =>
      this.#upsertWorldRegionSeason(row),
    );
    connection.db.worldRegionSeasons.onUpdate((_context, _oldRow, row) =>
      this.#upsertWorldRegionSeason(row),
    );
    connection.db.worldRegionSeasons.onDelete((_context, row) => {
      this.#worldRegionSeasons = Object.freeze(
        this.#worldRegionSeasons.filter((entry) => entry.expressionKey !== row.expressionKey),
      );
      this.#emitSnapshot();
    });
    connection.db.myExpeditionPreparationOptions.onInsert((_context, row) =>
      this.#upsertExpeditionPreparationOption(row),
    );
    connection.db.myExpeditionPreparationOptions.onUpdate((_context, _oldRow, row) =>
      this.#upsertExpeditionPreparationOption(row),
    );
    connection.db.myExpeditionPreparationOptions.onDelete((_context, row) => {
      this.#expeditionPreparationOptions = Object.freeze(
        this.#expeditionPreparationOptions.filter((entry) => entry.itemKey !== row.itemKey),
      );
      this.#emitSnapshot();
    });
    connection.db.myExpeditionRegionOptions.onInsert((_context, row) =>
      this.#upsertExpeditionRegionOption(row),
    );
    connection.db.myExpeditionRegionOptions.onUpdate((_context, _oldRow, row) =>
      this.#upsertExpeditionRegionOption(row),
    );
    connection.db.myExpeditionRegionOptions.onDelete((_context, row) => {
      this.#expeditionRegionOptions = Object.freeze(
        this.#expeditionRegionOptions.filter((entry) => entry.optionId !== row.optionId),
      );
      this.#emitSnapshot();
    });
    connection.db.myExpeditionWeatherForecast.onInsert((_context, row) =>
      this.#upsertExpeditionWeatherForecast(row),
    );
    connection.db.myExpeditionWeatherForecast.onUpdate((_context, _oldRow, row) =>
      this.#upsertExpeditionWeatherForecast(row),
    );
    connection.db.myExpeditionWeatherForecast.onDelete((_context, row) => {
      this.#expeditionWeatherForecast = Object.freeze(
        this.#expeditionWeatherForecast.filter((entry) => entry.forecastId !== row.forecastId),
      );
      this.#emitSnapshot();
    });
    connection.db.myExpeditionRuns.onInsert((_context, row) => this.#upsertExpeditionRun(row));
    connection.db.myExpeditionRuns.onUpdate((_context, _oldRow, row) =>
      this.#upsertExpeditionRun(row),
    );
    connection.db.myExpeditionRuns.onDelete((_context, row) => {
      this.#expeditionRuns = Object.freeze(
        this.#expeditionRuns.filter((entry) => entry.runId !== row.runId),
      );
      this.#emitSnapshot();
    });
    connection.db.myExpeditionTimelineEvents.onInsert((_context, row) =>
      this.#upsertExpeditionTimelineEvent(row),
    );
    connection.db.myExpeditionTimelineEvents.onUpdate((_context, _oldRow, row) =>
      this.#upsertExpeditionTimelineEvent(row),
    );
    connection.db.myExpeditionTimelineEvents.onDelete((_context, row) => {
      this.#expeditionTimelineEvents = Object.freeze(
        this.#expeditionTimelineEvents.filter((entry) => entry.eventId !== row.eventId),
      );
      this.#emitSnapshot();
    });
    connection.db.myExpeditionWallet.onInsert((_context, row) => this.#setExpeditionWallet(row));
    connection.db.myExpeditionWallet.onUpdate((_context, _oldRow, row) =>
      this.#setExpeditionWallet(row),
    );
    connection.db.myExpeditionWallet.onDelete(() => {
      this.#expeditionWallet = null;
      this.#emitSnapshot();
    });
    connection.db.myEvolutionTreeNodes.onInsert((_context, row) =>
      this.#upsertEvolutionTreeNode(row),
    );
    connection.db.myEvolutionTreeNodes.onUpdate((_context, _oldRow, row) =>
      this.#upsertEvolutionTreeNode(row),
    );
    connection.db.myEvolutionTreeNodes.onDelete((_context, row) => {
      this.#evolutionTreeNodes = Object.freeze(
        this.#evolutionTreeNodes.filter((entry) => entry.nodeId !== row.nodeId),
      );
      this.#emitSnapshot();
    });
    connection.db.myEvolutionTreeEdges.onInsert((_context, row) =>
      this.#upsertEvolutionTreeEdge(row),
    );
    connection.db.myEvolutionTreeEdges.onUpdate((_context, _oldRow, row) =>
      this.#upsertEvolutionTreeEdge(row),
    );
    connection.db.myEvolutionTreeEdges.onDelete((_context, row) => {
      this.#evolutionTreeEdges = Object.freeze(
        this.#evolutionTreeEdges.filter((entry) => entry.edgeId !== row.edgeId),
      );
      this.#emitSnapshot();
    });
    connection.db.mySpeciesJournal.onInsert((_context, row) => this.#upsertSpeciesJournal(row));
    connection.db.mySpeciesJournal.onUpdate((_context, _oldRow, row) =>
      this.#upsertSpeciesJournal(row),
    );
    connection.db.mySpeciesJournal.onDelete((_context, row) => {
      this.#speciesJournal = Object.freeze(
        this.#speciesJournal.filter((entry) => entry.speciesKey !== row.speciesKey),
      );
      this.#emitSnapshot();
    });
    connection.db.myTechniqueJournal.onInsert((_context, row) => this.#upsertTechniqueJournal(row));
    connection.db.myTechniqueJournal.onUpdate((_context, _oldRow, row) =>
      this.#upsertTechniqueJournal(row),
    );
    connection.db.myTechniqueJournal.onDelete((_context, row) => {
      this.#techniqueJournal = Object.freeze(
        this.#techniqueJournal.filter((entry) => entry.techniqueKey !== row.techniqueKey),
      );
      this.#emitSnapshot();
    });
    connection.db.myPartnerArchive.onInsert((_context, row) => this.#upsertPartnerArchive(row));
    connection.db.myPartnerArchive.onUpdate((_context, _oldRow, row) =>
      this.#upsertPartnerArchive(row),
    );
    connection.db.myPartnerArchive.onDelete((_context, row) => {
      this.#partnerArchive = Object.freeze(
        this.#partnerArchive.filter((entry) => entry.petId !== row.petId.toString()),
      );
      this.#emitSnapshot();
    });
    connection.db.myPartnerLibraryCapacity.onInsert((_context, row) =>
      this.#setPartnerLibraryCapacity(row),
    );
    connection.db.myPartnerLibraryCapacity.onUpdate((_context, _oldRow, row) =>
      this.#setPartnerLibraryCapacity(row),
    );
    connection.db.myPartnerLibraryCapacity.onDelete(() => {
      this.#partnerLibraryCapacity = null;
      this.#emitSnapshot();
    });
    connection.db.myPartnerLibrary.onInsert((_context, row) => this.#upsertPartnerLibrary(row));
    connection.db.myPartnerLibrary.onUpdate((_context, _oldRow, row) =>
      this.#upsertPartnerLibrary(row),
    );
    connection.db.myPartnerLibrary.onDelete((_context, row) => {
      this.#partnerLibrary = Object.freeze(
        this.#partnerLibrary.filter((entry) => entry.petId !== row.petId.toString()),
      );
      this.#emitSnapshot();
    });

    this.#subscription = connection
      .subscriptionBuilder()
      .onApplied(() => {
        this.#reconnectAttempt = 0;
        const player = connection.db.myPlayer.iter().next().value;
        this.#player = player ? this.#mapPlayer(player) : null;
        const dailyRoutine = connection.db.myDailyRoutine.iter().next().value;
        this.#dailyRoutine = dailyRoutine ? this.#mapDailyRoutine(dailyRoutine) : null;
        this.#eggs = Object.freeze(
          Array.from(connection.db.myEggs.iter()).map((egg) => this.#mapEgg(egg)),
        );
        const activePartner = connection.db.myActivePartner.iter().next().value;
        this.#activePartner = activePartner ? this.#mapActivePartner(activePartner) : null;
        this.#partnerRestStates = Object.freeze(
          Array.from(connection.db.myPartnerRestStates.iter())
            .map((rest) => this.#mapPartnerRestState(rest))
            .sort((left, right) => left.petId.localeCompare(right.petId)),
        );
        this.#partnerEvolutionClocks = Object.freeze(
          Array.from(connection.db.myPartnerEvolutionClocks.iter())
            .map((clock) => this.#mapPartnerEvolutionClock(clock))
            .sort((left, right) => left.petId.localeCompare(right.petId)),
        );
        this.#partnerFormHistory = Object.freeze(
          Array.from(connection.db.myPartnerFormHistory.iter())
            .map((entry) => this.#mapPartnerFormHistory(entry))
            .sort((left, right) => left.sequence - right.sequence),
        );
        const championReadiness = connection.db.myChampionReadiness.iter().next().value;
        this.#championReadiness = championReadiness
          ? this.#mapChampionReadiness(championReadiness)
          : null;
        const ultimateReadiness = connection.db.myUltimateReadiness.iter().next().value;
        this.#ultimateReadiness = ultimateReadiness
          ? this.#mapUltimateReadiness(ultimateReadiness)
          : null;
        const kernoxReadiness = connection.db.myKernoxReadiness.iter().next().value;
        this.#kernoxReadiness = kernoxReadiness ? this.#mapKernoxReadiness(kernoxReadiness) : null;
        const hearthloomReadiness = connection.db.myHearthloomReadiness.iter().next().value;
        this.#hearthloomReadiness = hearthloomReadiness
          ? this.#mapHearthloomReadiness(hearthloomReadiness)
          : null;
        this.#evolutionDecisions = Object.freeze(
          Array.from(connection.db.myEvolutionDecisions.iter())
            .map((decision) => this.#mapEvolutionDecision(decision))
            .sort((left, right) => left.occurredAt.localeCompare(right.occurredAt)),
        );
        const careEvidenceSummary = connection.db.myCareEvidenceSummary.iter().next().value;
        this.#careEvidenceSummary = careEvidenceSummary
          ? this.#mapCareEvidenceSummary(careEvidenceSummary)
          : null;
        this.#trainingSessions = Object.freeze(
          Array.from(connection.db.myTrainingSessions.iter())
            .map((session) => this.#mapTrainingSession(session))
            .sort((left, right) => right.startedAt.localeCompare(left.startedAt)),
        );
        this.#careCalls = Object.freeze(
          Array.from(connection.db.myCareCalls.iter())
            .map((call) => this.#mapCareCall(call))
            .sort((left, right) => left.availableAt.localeCompare(right.availableAt)),
        );
        this.#careMistakeEvents = Object.freeze(
          Array.from(connection.db.myCareMistakeEvents.iter())
            .map((event) => this.#mapCareMistakeEvent(event))
            .sort((left, right) => left.occurredAt.localeCompare(right.occurredAt)),
        );
        const partnerBattleRecord = connection.db.myPartnerBattleRecord.iter().next().value;
        this.#partnerBattleRecord = partnerBattleRecord
          ? this.#mapPartnerBattleRecord(partnerBattleRecord)
          : null;
        const partnerVPetStatus = connection.db.myPartnerVPetStatus.iter().next().value;
        this.#partnerVPetStatus = partnerVPetStatus
          ? this.#mapPartnerVPetStatus(partnerVPetStatus)
          : null;
        const pollenCinderlynReadiness = connection.db.myPollenCinderlynReadiness
          .iter()
          .next().value;
        this.#pollenCinderlynReadiness = pollenCinderlynReadiness
          ? this.#mapPollenCinderlynReadiness(pollenCinderlynReadiness)
          : null;
        this.#pollenRookieRoutes = Object.freeze(
          Array.from(connection.db.myPollenRookieRoutes.iter())
            .map((route) => this.#mapPollenRookieRoute(route))
            .sort((left, right) => left.routeKey.localeCompare(right.routeKey)),
        );
        const partnerBond = connection.db.myPartnerBond.iter().next().value;
        this.#partnerBond = partnerBond ? this.#mapPartnerBond(partnerBond) : null;
        const partnerPersonality = connection.db.myPartnerPersonality.iter().next().value;
        this.#partnerPersonality = partnerPersonality
          ? this.#mapPartnerPersonality(partnerPersonality)
          : null;
        const partnerEnvironment = connection.db.myPartnerEnvironment.iter().next().value;
        this.#partnerEnvironment = partnerEnvironment
          ? this.#mapPartnerEnvironment(partnerEnvironment)
          : null;
        this.#partnerTerrariums = Object.freeze(
          Array.from(connection.db.myPartnerTerrariums.iter())
            .map((terrarium) => this.#mapPartnerTerrarium(terrarium))
            .sort((left, right) => left.petId.localeCompare(right.petId)),
        );
        this.#partnerWasteItems = Object.freeze(
          Array.from(connection.db.myPartnerWasteItems.iter())
            .map((item) => this.#mapPartnerWasteItem(item))
            .sort(
              (left, right) =>
                left.spawnedAt.localeCompare(right.spawnedAt) || left.id.localeCompare(right.id),
            ),
        );
        this.#sanitationCalls = Object.freeze(
          Array.from(connection.db.mySanitationCalls.iter())
            .map((call) => this.#mapSanitationCall(call))
            .sort((left, right) => left.createdAt.localeCompare(right.createdAt)),
        );
        const randomEvent = connection.db.myRandomEvent.iter().next().value;
        this.#randomEvent = randomEvent ? this.#mapRandomEvent(randomEvent) : null;
        this.#randomEventChoices = Object.freeze(
          Array.from(connection.db.myRandomEventChoices.iter())
            .map((choice) => this.#mapRandomEventChoice(choice))
            .sort((left, right) => left.ordinal - right.ordinal),
        );
        this.#randomEventOutcomes = Object.freeze(
          Array.from(connection.db.myRandomEventOutcomes.iter())
            .map((outcome) => this.#mapRandomEventOutcome(outcome))
            .sort((left, right) => left.appliedAt.localeCompare(right.appliedAt)),
        );
        this.#practiceBattles = Object.freeze(
          Array.from(connection.db.myPracticeBattles.iter())
            .map((battle) => this.#mapPracticeBattle(battle))
            .sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
        );
        this.#practiceBattleEvents = Object.freeze(
          Array.from(connection.db.myPracticeBattleEvents.iter())
            .map((event) => this.#mapPracticeBattleEvent(event))
            .sort(
              (left, right) =>
                left.battleId.localeCompare(right.battleId) || left.sequence - right.sequence,
            ),
        );
        this.#richPracticeBattles = Object.freeze(
          Array.from(connection.db.myRichPracticeBattles.iter())
            .map((battle) => this.#mapRichPracticeBattle(battle))
            .sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
        );
        this.#richPracticeBattleEvents = Object.freeze(
          Array.from(connection.db.myRichPracticeBattleEvents.iter())
            .map((event) => this.#mapRichPracticeBattleEvent(event))
            .sort(
              (left, right) =>
                left.battleId.localeCompare(right.battleId) || left.sequence - right.sequence,
            ),
        );
        this.#richTechniqueCatalog = Object.freeze(
          Array.from(connection.db.myRichTechniqueCatalog.iter())
            .map((technique) => this.#mapRichTechniqueCatalogEntry(technique))
            .sort((left, right) => left.techniqueKey.localeCompare(right.techniqueKey)),
        );
        this.#teamBattles = Object.freeze(
          Array.from(connection.db.myTeamBattles.iter())
            .map((battle) => this.#mapTeamBattle(battle))
            .sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
        );
        this.#teamBattleChallenges = Object.freeze(
          Array.from(connection.db.myTeamBattleChallenges.iter())
            .map((challenge) => this.#mapTeamBattleChallenge(challenge))
            .sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
        );
        this.#teamBattleCombatants = Object.freeze(
          Array.from(connection.db.myTeamBattleCombatants.iter())
            .map((combatant) => this.#mapTeamBattleCombatant(combatant))
            .sort(
              (left, right) =>
                left.battleId.localeCompare(right.battleId) ||
                left.side.localeCompare(right.side) ||
                left.ordinal - right.ordinal ||
                left.combatantId.localeCompare(right.combatantId),
            ),
        );
        this.#teamBattleEvents = Object.freeze(
          Array.from(connection.db.myTeamBattleEvents.iter())
            .map((event) => this.#mapTeamBattleEvent(event))
            .sort(
              (left, right) =>
                left.battleId.localeCompare(right.battleId) || left.sequence - right.sequence,
            ),
        );
        this.#dungeonOptions = Object.freeze(
          Array.from(connection.db.myDungeonOptions.iter())
            .map((option) => this.#mapDungeonOption(option))
            .sort((left, right) => left.dungeonKey.localeCompare(right.dungeonKey)),
        );
        this.#dungeonFloors = Object.freeze(
          Array.from(connection.db.myDungeonFloors.iter())
            .map((floor) => this.#mapDungeonFloor(floor))
            .sort(
              (left, right) =>
                left.dungeonKey.localeCompare(right.dungeonKey) ||
                left.floorOrdinal - right.floorOrdinal,
            ),
        );
        this.#dungeonFloorResults = Object.freeze(
          Array.from(connection.db.myDungeonFloorResults.iter())
            .map((result) => this.#mapDungeonFloorResult(result))
            .sort((left, right) => right.occurredAt.localeCompare(left.occurredAt)),
        );
        this.#practiceEncounters = Object.freeze(
          Array.from(connection.db.myPracticeEncounters.iter())
            .map((encounter) => this.#mapPracticeEncounter(encounter))
            .sort((left, right) => left.encounterKey.localeCompare(right.encounterKey)),
        );
        this.#knownTechniques = Object.freeze(
          Array.from(connection.db.myKnownTechniques.iter())
            .map((technique) => this.#mapKnownTechnique(technique))
            .sort((left, right) => left.techniqueKey.localeCompare(right.techniqueKey)),
        );
        this.#techniqueLibrary = Object.freeze(
          Array.from(connection.db.myTechniqueLibrary.iter())
            .map((technique) => this.#mapTechniqueLibraryEntry(technique))
            .sort((left, right) => left.techniqueKey.localeCompare(right.techniqueKey)),
        );
        this.#partnerTechniqueAvailability = Object.freeze(
          Array.from(connection.db.myPartnerTechniqueAvailability.iter())
            .map((technique) => this.#mapPartnerTechniqueAvailability(technique))
            .sort((left, right) => left.techniqueKey.localeCompare(right.techniqueKey)),
        );
        const combatLoadout = connection.db.myCombatLoadout.iter().next().value;
        this.#combatLoadout = combatLoadout ? this.#mapCombatLoadout(combatLoadout) : null;
        const combatLoadoutStatus = connection.db.myCombatLoadoutStatus.iter().next().value;
        this.#combatLoadoutStatus = combatLoadoutStatus
          ? this.#mapCombatLoadoutStatus(combatLoadoutStatus)
          : null;
        const partnerHealth = connection.db.myPartnerHealth.iter().next().value;
        this.#partnerHealth = partnerHealth ? this.#mapPartnerHealth(partnerHealth) : null;
        this.#healthEvents = Object.freeze(
          Array.from(connection.db.myHealthEvents.iter())
            .map((event) => this.#mapHealthEvent(event))
            .sort((left, right) => left.occurredAt.localeCompare(right.occurredAt)),
        );
        this.#healthCalls = Object.freeze(
          Array.from(connection.db.myHealthCalls.iter())
            .map((call) => this.#mapHealthCall(call))
            .sort((left, right) => left.createdAt.localeCompare(right.createdAt)),
        );
        this.#partnerInjuries = Object.freeze(
          Array.from(connection.db.myPartnerInjuries.iter())
            .map((injury) => this.#mapPartnerInjury(injury))
            .sort((left, right) => left.petId.localeCompare(right.petId)),
        );
        this.#injuryEvents = Object.freeze(
          Array.from(connection.db.myInjuryEvents.iter())
            .map((event) => this.#mapInjuryEvent(event))
            .sort((left, right) => left.occurredAt.localeCompare(right.occurredAt)),
        );
        this.#injuryCalls = Object.freeze(
          Array.from(connection.db.myInjuryCalls.iter())
            .map((call) => this.#mapInjuryCall(call))
            .sort((left, right) => left.createdAt.localeCompare(right.createdAt)),
        );
        this.#permanentWounds = Object.freeze(
          Array.from(connection.db.myPermanentWounds.iter())
            .map((wound) => this.#mapPermanentWound(wound))
            .sort((left, right) => left.recordedAt.localeCompare(right.recordedAt)),
        );
        this.#pvpInjuryRolls = Object.freeze(
          Array.from(connection.db.myPvpInjuryRolls.iter())
            .map((roll) => this.#mapPvpInjuryRoll(roll))
            .sort((left, right) => left.occurredAt.localeCompare(right.occurredAt)),
        );
        this.#partnerLifecycles = Object.freeze(
          Array.from(connection.db.myPartnerLifecycles.iter())
            .map((lifecycle) => this.#mapPartnerLifecycle(lifecycle))
            .sort((left, right) => left.petId.localeCompare(right.petId)),
        );
        this.#lifecycleEvents = Object.freeze(
          Array.from(connection.db.myLifecycleEvents.iter())
            .map((event) => this.#mapLifecycleEvent(event))
            .sort((left, right) => left.occurredAt.localeCompare(right.occurredAt)),
        );
        this.#legacyRecords = Object.freeze(
          Array.from(connection.db.myLegacyRecords.iter())
            .map((record) => this.#mapLegacyRecord(record))
            .sort((left, right) => right.diedAt.localeCompare(left.diedAt)),
        );
        const partnerProgression = connection.db.myPartnerProgression.iter().next().value;
        this.#partnerProgression = partnerProgression
          ? this.#mapPartnerProgression(partnerProgression)
          : null;
        this.#progressionEvents = Object.freeze(
          Array.from(connection.db.myProgressionEvents.iter())
            .map((event) => this.#mapProgressionEvent(event))
            .sort((left, right) => left.occurredAt.localeCompare(right.occurredAt)),
        );
        const accountProgression = connection.db.myAccountProgression.iter().next().value;
        this.#accountProgression = accountProgression
          ? this.#mapAccountProgression(accountProgression)
          : null;
        this.#accountProgressionEvents = Object.freeze(
          Array.from(connection.db.myAccountProgressionEvents.iter())
            .map((event) => this.#mapAccountProgressionEvent(event))
            .sort((left, right) => left.occurredAt.localeCompare(right.occurredAt)),
        );
        this.#speciesResearch = Object.freeze(
          Array.from(connection.db.mySpeciesResearch.iter())
            .map((entry) => this.#mapSpeciesResearch(entry))
            .sort((left, right) => left.firstRecognizedAt.localeCompare(right.firstRecognizedAt)),
        );
        this.#researchClues = Object.freeze(
          Array.from(connection.db.myResearchClues.iter())
            .map((entry) => this.#mapResearchClue(entry))
            .sort((left, right) => left.occurredAt.localeCompare(right.occurredAt)),
        );
        this.#missionUnlocks = Object.freeze(
          Array.from(connection.db.myMissionUnlocks.iter())
            .map((entry) => this.#mapMissionUnlock(entry))
            .sort((left, right) => left.unlockedAt.localeCompare(right.unlockedAt)),
        );
        this.#achievements = Object.freeze(
          Array.from(connection.db.myAchievements.iter())
            .map((entry) => this.#mapAchievement(entry))
            .sort((left, right) => left.achievementKey.localeCompare(right.achievementKey)),
        );
        const worldCalendar = connection.db.worldCalendar.iter().next().value;
        this.#worldCalendar = worldCalendar ? this.#mapWorldCalendar(worldCalendar) : null;
        this.#worldRegionSeasons = Object.freeze(
          Array.from(connection.db.worldRegionSeasons.iter())
            .map((entry) => this.#mapWorldRegionSeason(entry))
            .sort((left, right) =>
              left.locationDisplayName.localeCompare(right.locationDisplayName),
            ),
        );
        this.#expeditionPreparationOptions = Object.freeze(
          Array.from(connection.db.myExpeditionPreparationOptions.iter())
            .map((entry) => this.#mapExpeditionPreparationOption(entry))
            .sort(
              (left, right) =>
                left.itemKind.localeCompare(right.itemKind) ||
                left.displayName.localeCompare(right.displayName),
            ),
        );
        this.#expeditionRegionOptions = Object.freeze(
          Array.from(connection.db.myExpeditionRegionOptions.iter())
            .map((entry) => this.#mapExpeditionRegionOption(entry))
            .sort(
              (left, right) =>
                left.displayName.localeCompare(right.displayName) ||
                left.durationMinutes - right.durationMinutes,
            ),
        );
        this.#expeditionWeatherForecast = Object.freeze(
          Array.from(connection.db.myExpeditionWeatherForecast.iter())
            .map((entry) => this.#mapExpeditionWeatherForecast(entry))
            .sort(
              (left, right) =>
                left.regionDisplayName.localeCompare(right.regionDisplayName) ||
                left.periodIndex - right.periodIndex,
            ),
        );
        this.#expeditionRuns = Object.freeze(
          Array.from(connection.db.myExpeditionRuns.iter())
            .map((entry) => this.#mapExpeditionRun(entry))
            .sort((left, right) => right.startedAt.localeCompare(left.startedAt)),
        );
        this.#expeditionTimelineEvents = Object.freeze(
          Array.from(connection.db.myExpeditionTimelineEvents.iter())
            .map((entry) => this.#mapExpeditionTimelineEvent(entry))
            .sort(
              (left, right) =>
                left.runId.localeCompare(right.runId) || left.ordinal - right.ordinal,
            ),
        );
        const expeditionWallet = connection.db.myExpeditionWallet.iter().next().value;
        this.#expeditionWallet = expeditionWallet
          ? this.#mapExpeditionWallet(expeditionWallet)
          : null;
        this.#evolutionTreeNodes = Object.freeze(
          Array.from(connection.db.myEvolutionTreeNodes.iter()).map((entry) =>
            this.#mapEvolutionTreeNode(entry),
          ),
        );
        this.#evolutionTreeEdges = Object.freeze(
          Array.from(connection.db.myEvolutionTreeEdges.iter()).map((entry) =>
            this.#mapEvolutionTreeEdge(entry),
          ),
        );
        this.#speciesJournal = Object.freeze(
          Array.from(connection.db.mySpeciesJournal.iter())
            .map((entry) => this.#mapSpeciesJournal(entry))
            .sort((left, right) => left.firstDiscoveredAt.localeCompare(right.firstDiscoveredAt)),
        );
        this.#techniqueJournal = Object.freeze(
          Array.from(connection.db.myTechniqueJournal.iter())
            .map((entry) => this.#mapTechniqueJournal(entry))
            .sort((left, right) => left.firstLearnedAt.localeCompare(right.firstLearnedAt)),
        );
        this.#partnerArchive = Object.freeze(
          Array.from(connection.db.myPartnerArchive.iter())
            .map((entry) => this.#mapPartnerArchive(entry))
            .sort(
              (left, right) =>
                Number(right.active) - Number(left.active) ||
                left.bornAt.localeCompare(right.bornAt),
            ),
        );
        const partnerLibraryCapacity = connection.db.myPartnerLibraryCapacity.iter().next().value;
        this.#partnerLibraryCapacity = partnerLibraryCapacity
          ? this.#mapPartnerLibraryCapacity(partnerLibraryCapacity)
          : null;
        this.#partnerLibrary = Object.freeze(
          Array.from(connection.db.myPartnerLibrary.iter())
            .map((entry) => this.#mapPartnerLibrary(entry))
            .sort(
              (left, right) =>
                Number(right.selected) - Number(left.selected) ||
                ['active', 'resting', 'deceased'].indexOf(left.status) -
                  ['active', 'resting', 'deceased'].indexOf(right.status) ||
                left.bornAt.localeCompare(right.bornAt),
            ),
        );

        const row = connection.db.moduleInfo.iter().next().value;
        if (row) {
          this.#acceptModuleInfo(row);
        } else {
          this.#setState('connection-error', 'The module_info foundation row is missing');
          return;
        }
      })
      .onError(() => {
        this.#setState('connection-error', 'The module_info subscription was rejected');
      })
      .subscribe([
        'SELECT * FROM module_info',
        'SELECT * FROM my_player',
        'SELECT * FROM my_daily_routine',
        'SELECT * FROM my_eggs',
        'SELECT * FROM my_active_partner',
        'SELECT * FROM my_partner_rest_states',
        'SELECT * FROM my_partner_evolution_clocks',
        'SELECT * FROM my_partner_form_history',
        'SELECT * FROM my_champion_readiness',
        'SELECT * FROM my_ultimate_readiness',
        'SELECT * FROM my_kernox_readiness',
        'SELECT * FROM my_hearthloom_readiness',
        'SELECT * FROM my_evolution_decisions',
        'SELECT * FROM my_care_evidence_summary',
        'SELECT * FROM my_training_sessions',
        'SELECT * FROM my_care_calls',
        'SELECT * FROM my_care_mistake_events',
        'SELECT * FROM my_partner_battle_record',
        'SELECT * FROM my_partner_vpet_status',
        'SELECT * FROM my_pollen_cinderlyn_readiness',
        'SELECT * FROM my_pollen_rookie_routes',
        'SELECT * FROM my_partner_bond',
        'SELECT * FROM my_partner_personality',
        'SELECT * FROM my_partner_environment',
        'SELECT * FROM my_partner_terrariums',
        'SELECT * FROM my_partner_waste_items',
        'SELECT * FROM my_sanitation_calls',
        'SELECT * FROM my_random_event',
        'SELECT * FROM my_random_event_choices',
        'SELECT * FROM my_random_event_outcomes',
        'SELECT * FROM my_practice_battles',
        'SELECT * FROM my_practice_battle_events',
        'SELECT * FROM my_rich_practice_battles',
        'SELECT * FROM my_rich_practice_battle_events',
        'SELECT * FROM my_rich_technique_catalog',
        'SELECT * FROM my_team_battles',
        'SELECT * FROM my_team_battle_challenges',
        'SELECT * FROM my_team_battle_combatants',
        'SELECT * FROM my_team_battle_events',
        'SELECT * FROM my_practice_encounters',
        'SELECT * FROM my_known_techniques',
        'SELECT * FROM my_technique_library',
        'SELECT * FROM my_partner_technique_availability',
        'SELECT * FROM my_combat_loadout',
        'SELECT * FROM my_combat_loadout_status',
        'SELECT * FROM my_partner_health',
        'SELECT * FROM my_health_events',
        'SELECT * FROM my_health_calls',
        'SELECT * FROM my_partner_injuries',
        'SELECT * FROM my_injury_events',
        'SELECT * FROM my_injury_calls',
        'SELECT * FROM my_permanent_wounds',
        'SELECT * FROM my_pvp_injury_rolls',
        'SELECT * FROM my_partner_lifecycles',
        'SELECT * FROM my_lifecycle_events',
        'SELECT * FROM my_legacy_records',
        'SELECT * FROM my_partner_progression',
        'SELECT * FROM my_progression_events',
        'SELECT * FROM my_account_progression',
        'SELECT * FROM my_account_progression_events',
        'SELECT * FROM my_species_research',
        'SELECT * FROM my_research_clues',
        'SELECT * FROM my_mission_unlocks',
        'SELECT * FROM my_achievements',
        'SELECT * FROM world_calendar',
        'SELECT * FROM world_region_seasons',
        'SELECT * FROM my_expedition_preparation_options',
        'SELECT * FROM my_expedition_region_options',
        'SELECT * FROM my_expedition_weather_forecast',
        'SELECT * FROM my_expedition_runs',
        'SELECT * FROM my_expedition_timeline_events',
        'SELECT * FROM my_expedition_wallet',
        'SELECT * FROM my_evolution_tree_nodes',
        'SELECT * FROM my_evolution_tree_edges',
        'SELECT * FROM my_species_journal',
        'SELECT * FROM my_technique_journal',
        'SELECT * FROM my_partner_archive',
        'SELECT * FROM my_partner_library_capacity',
        'SELECT * FROM my_partner_library',
      ]);
  }

  #mapPartnerProgression(row: MyPartnerProgressionRowLike): MyPartnerProgression {
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      revision: row.revision,
      experience: row.experience,
      level: row.level,
      levelDisplayName: row.levelDisplayName,
      currentLevelMinimumExperience: row.currentLevelMinimumExperience,
      nextLevel: row.nextLevel ?? null,
      nextLevelDisplayName: row.nextLevelDisplayName ?? null,
      nextLevelMinimumExperience: row.nextLevelMinimumExperience ?? null,
      experienceIntoLevel: row.experienceIntoLevel,
      experienceForNextLevel: row.experienceForNextLevel ?? null,
      nextTechniqueUnlockLevel: row.nextTechniqueUnlockLevel ?? null,
      nextTechniqueUnlockDisplayName: row.nextTechniqueUnlockDisplayName ?? null,
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #setPartnerProgression(row: MyPartnerProgressionRowLike): void {
    this.#partnerProgression = this.#mapPartnerProgression(row);
    this.#emitSnapshot();
  }

  #mapProgressionEvent(row: MyProgressionEventRowLike): MyProgressionEvent {
    if (
      row.sourceKind !== 'practice_battle' &&
      row.sourceKind !== 'legacy_egg' &&
      row.sourceKind !== 'expedition'
    ) {
      throw new Error(`Unsupported progression source kind: ${row.sourceKind}`);
    }
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      sourceKind: row.sourceKind,
      sourceRef: row.sourceRef,
      rewardKey: row.rewardKey,
      rewardDisplayName: row.rewardDisplayName,
      experienceDelta: row.experienceDelta,
      experienceBefore: row.experienceBefore,
      experienceAfter: row.experienceAfter,
      levelBefore: row.levelBefore,
      levelAfter: row.levelAfter,
      revisionBefore: row.revisionBefore,
      revisionAfter: row.revisionAfter,
      occurredAt: row.occurredAt.toISOString(),
    });
  }

  #upsertProgressionEvent(row: MyProgressionEventRowLike): void {
    const event = this.#mapProgressionEvent(row);
    this.#progressionEvents = Object.freeze(
      [...this.#progressionEvents.filter((candidate) => candidate.id !== event.id), event].sort(
        (left, right) => left.occurredAt.localeCompare(right.occurredAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapAccountProgression(row: MyAccountProgressionRowLike): MyAccountProgression {
    return Object.freeze({
      playerId: row.playerId.toString() as PlayerId,
      revision: row.revision,
      experience: row.experience,
      level: row.level,
      title: row.title,
      currentLevelMinimumExperience: row.currentLevelMinimumExperience,
      nextLevel: row.nextLevel ?? null,
      nextLevelMinimumExperience: row.nextLevelMinimumExperience ?? null,
      experienceIntoLevel: row.experienceIntoLevel,
      experienceForNextLevel: row.experienceForNextLevel ?? null,
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #setAccountProgression(row: MyAccountProgressionRowLike): void {
    this.#accountProgression = this.#mapAccountProgression(row);
    this.#emitSnapshot();
  }

  #mapAccountProgressionEvent(row: MyAccountProgressionEventRowLike): MyAccountProgressionEvent {
    const sourceKinds: readonly AccountProgressionSourceKind[] = [
      'hatch',
      'evolution',
      'technique_unlock',
      'practice_battle',
      'rich_practice_battle',
      'team_battle',
      'journal_observation',
      'research_clue',
    ];
    if (!sourceKinds.includes(row.sourceKind as AccountProgressionSourceKind)) {
      throw new Error(`Unsupported account progression source kind: ${row.sourceKind}`);
    }
    return Object.freeze({
      id: row.id,
      sourceKind: row.sourceKind as AccountProgressionSourceKind,
      sourceRef: row.sourceRef,
      experienceDelta: row.experienceDelta,
      experienceBefore: row.experienceBefore,
      experienceAfter: row.experienceAfter,
      levelBefore: row.levelBefore,
      levelAfter: row.levelAfter,
      occurredAt: row.occurredAt.toISOString(),
    });
  }

  #upsertAccountProgressionEvent(row: MyAccountProgressionEventRowLike): void {
    const event = this.#mapAccountProgressionEvent(row);
    this.#accountProgressionEvents = Object.freeze(
      [
        ...this.#accountProgressionEvents.filter((candidate) => candidate.id !== event.id),
        event,
      ].sort((left, right) => left.occurredAt.localeCompare(right.occurredAt)),
    );
    this.#emitSnapshot();
  }

  #researchState(value: string): SpeciesResearchState {
    if (!['recognized', 'observed', 'researched', 'mastered'].includes(value)) {
      throw new Error(`Unsupported species research state: ${value}`);
    }
    return value as SpeciesResearchState;
  }

  #mapSpeciesResearch(row: MySpeciesResearchRowLike): MySpeciesResearch {
    return Object.freeze({
      speciesKey: row.speciesKey,
      displayName: row.displayName,
      state: this.#researchState(row.state),
      points: row.points,
      nextState: row.nextState ? this.#researchState(row.nextState) : null,
      nextStateThreshold: row.nextStateThreshold ?? null,
      pointsToNextState: row.pointsToNextState ?? null,
      formCount: row.formCount,
      observationCount: row.observationCount,
      clueCount: row.clueCount,
      battleCount: row.battleCount,
      missionCount: row.missionCount,
      firstRecognizedAt: row.firstRecognizedAt.toISOString(),
      lastAdvancedAt: row.lastAdvancedAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #upsertSpeciesResearch(row: MySpeciesResearchRowLike): void {
    const entry = this.#mapSpeciesResearch(row);
    this.#speciesResearch = Object.freeze(
      [
        ...this.#speciesResearch.filter((candidate) => candidate.speciesKey !== entry.speciesKey),
        entry,
      ].sort((left, right) => left.firstRecognizedAt.localeCompare(right.firstRecognizedAt)),
    );
    this.#emitSnapshot();
  }

  #mapResearchClue(row: MyResearchClueRowLike): MyResearchClue {
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      speciesKey: row.speciesKey,
      speciesDisplayName: row.speciesDisplayName,
      clueKey: row.clueKey,
      text: row.text,
      formSequence: row.formSequence,
      occurredAt: row.occurredAt.toISOString(),
    });
  }

  #upsertResearchClue(row: MyResearchClueRowLike): void {
    const entry = this.#mapResearchClue(row);
    this.#researchClues = Object.freeze(
      [...this.#researchClues.filter((candidate) => candidate.id !== entry.id), entry].sort(
        (left, right) => left.occurredAt.localeCompare(right.occurredAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapMissionUnlock(row: MyMissionUnlockRowLike): MyMissionUnlock {
    return Object.freeze({
      unlockKey: row.unlockKey,
      missionKey: row.missionKey,
      unlockType: row.unlockType,
      displayName: row.displayName,
      summary: row.summary,
      sourceRef: row.sourceRef,
      unlockedAt: row.unlockedAt.toISOString(),
    });
  }

  #upsertMissionUnlock(row: MyMissionUnlockRowLike): void {
    const entry = this.#mapMissionUnlock(row);
    this.#missionUnlocks = Object.freeze(
      [
        ...this.#missionUnlocks.filter((candidate) => candidate.unlockKey !== entry.unlockKey),
        entry,
      ].sort((left, right) => left.unlockedAt.localeCompare(right.unlockedAt)),
    );
    this.#emitSnapshot();
  }

  #mapAchievement(row: MyAchievementRowLike): MyAchievement {
    return Object.freeze({
      achievementKey: row.achievementKey,
      displayName: row.displayName,
      summary: row.summary,
      category: row.category,
      progress: row.progress,
      target: row.target,
      unlocked: row.unlocked,
      unlockedAt: row.unlockedAt?.toISOString() ?? null,
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #upsertAchievement(row: MyAchievementRowLike): void {
    const entry = this.#mapAchievement(row);
    this.#achievements = Object.freeze(
      [
        ...this.#achievements.filter(
          (candidate) => candidate.achievementKey !== entry.achievementKey,
        ),
        entry,
      ].sort((left, right) => left.achievementKey.localeCompare(right.achievementKey)),
    );
    this.#emitSnapshot();
  }

  #mapWorldCalendar(row: WorldCalendarRowLike): WorldCalendarState {
    const seasonKeys = [
      'season.rootwake',
      'season.bloomreach',
      'season.high_sol',
      'season.driftfall',
      'season.deepquiet',
    ] as const;
    if (!seasonKeys.includes(row.seasonKey as (typeof seasonKeys)[number])) {
      throw new Error(`Unsupported world season: ${row.seasonKey}`);
    }
    return Object.freeze({
      dateKey: row.dateKey,
      displayName: row.displayName,
      year: row.year,
      gregorianDate: row.gregorianDate,
      dayOfYear: row.dayOfYear,
      leapYear: row.leapYear,
      monthKey: (row.monthKey as WorldCalendarState['monthKey'] | undefined) ?? null,
      monthDisplayName: row.monthDisplayName ?? null,
      monthOrdinal: row.monthOrdinal ?? null,
      dayOfMonth: row.dayOfMonth ?? null,
      weekOfMonth: row.weekOfMonth ?? null,
      weekdayKey: (row.weekdayKey as WorldCalendarState['weekdayKey'] | undefined) ?? null,
      weekdayDisplayName: row.weekdayDisplayName ?? null,
      phaseKey: (row.phaseKey as WorldCalendarState['phaseKey'] | undefined) ?? null,
      phaseDisplayName: row.phaseDisplayName ?? null,
      seasonKey: row.seasonKey as WorldCalendarState['seasonKey'],
      seasonDisplayName: row.seasonDisplayName,
      seasonSummary: row.seasonSummary,
      specialDayKey: (row.specialDayKey as WorldCalendarState['specialDayKey'] | undefined) ?? null,
      specialDayDisplayName: row.specialDayDisplayName ?? null,
      dayStartedAt: row.dayStartedAt.toISOString(),
      dayEndsAt: row.dayEndsAt.toISOString(),
    });
  }

  #setWorldCalendar(row: WorldCalendarRowLike): void {
    this.#worldCalendar = this.#mapWorldCalendar(row);
    this.#emitSnapshot();
  }

  #mapWorldRegionSeason(row: WorldRegionSeasonRowLike): WorldRegionSeason {
    if (!['settlement', 'expedition_region'].includes(row.locationKind)) {
      throw new Error(`Unsupported First Reach location kind: ${row.locationKind}`);
    }
    return Object.freeze({
      expressionKey: row.expressionKey,
      locationKey: row.locationKey,
      locationKind: row.locationKind as WorldRegionSeason['locationKind'],
      locationDisplayName: row.locationDisplayName,
      seasonKey: row.seasonKey as WorldRegionSeason['seasonKey'],
      seasonDisplayName: row.seasonDisplayName,
      displayName: row.displayName,
      summary: row.summary,
      positionXMilli: row.positionXMilli,
      positionYMilli: row.positionYMilli,
      elevationMilli: row.elevationMilli,
      lockedContinuation: row.lockedContinuation,
      temperatureModifierMilli: row.temperatureModifierMilli,
      moistureModifierMilli: row.moistureModifierMilli,
      windModifierMilli: row.windModifierMilli,
      instabilityModifierMilli: row.instabilityModifierMilli,
      biologicalActivityModifierMilli: row.biologicalActivityModifierMilli,
    });
  }

  #upsertWorldRegionSeason(row: WorldRegionSeasonRowLike): void {
    const entry = this.#mapWorldRegionSeason(row);
    this.#worldRegionSeasons = Object.freeze(
      [
        ...this.#worldRegionSeasons.filter(
          (candidate) => candidate.expressionKey !== entry.expressionKey,
        ),
        entry,
      ].sort((left, right) => left.locationDisplayName.localeCompare(right.locationDisplayName)),
    );
    this.#emitSnapshot();
  }

  #mapExpeditionPreparationOption(
    row: MyExpeditionPreparationOptionRowLike,
  ): MyExpeditionPreparationOption {
    if (!['provision', 'equipment'].includes(row.itemKind)) {
      throw new Error(`Unsupported expedition preparation item kind: ${row.itemKind}`);
    }
    if (
      ![
        'provision.field_rations',
        'provision.medical_kit',
        'equipment.weather_cloak',
        'equipment.climbing_harness',
        'equipment.sample_case',
      ].includes(row.itemKey)
    ) {
      throw new Error(`Unsupported expedition preparation item: ${row.itemKey}`);
    }
    return Object.freeze({
      itemKey: row.itemKey as MyExpeditionPreparationOption['itemKey'],
      itemKind: row.itemKind as MyExpeditionPreparationOption['itemKind'],
      displayName: row.displayName,
      summary: row.summary,
      quantity: row.quantity,
      durability: row.durability ?? null,
      maxDurability: row.maxDurability ?? null,
      organicMatterCost: row.organicMatterCost,
      mineralFragmentsCost: row.mineralFragmentsCost,
      salvagedComponentsCost: row.salvagedComponentsCost,
      medicinalSamplesCost: row.medicinalSamplesCost,
      livingCulturesCost: row.livingCulturesCost,
      anomalousResidueCost: row.anomalousResidueCost,
      effectSummary: row.effectSummary,
    });
  }

  #upsertExpeditionPreparationOption(row: MyExpeditionPreparationOptionRowLike): void {
    const entry = this.#mapExpeditionPreparationOption(row);
    this.#expeditionPreparationOptions = Object.freeze(
      [
        ...this.#expeditionPreparationOptions.filter(
          (candidate) => candidate.itemKey !== entry.itemKey,
        ),
        entry,
      ].sort(
        (left, right) =>
          left.itemKind.localeCompare(right.itemKind) ||
          left.displayName.localeCompare(right.displayName),
      ),
    );
    this.#emitSnapshot();
  }

  #mapExpeditionRegionOption(row: MyExpeditionRegionOptionRowLike): MyExpeditionRegionOption {
    if (!['gentle', 'standard', 'demanding'].includes(row.difficulty)) {
      throw new Error(`Unsupported expedition difficulty: ${row.difficulty}`);
    }
    return Object.freeze({
      optionId: row.optionId,
      regionKey: row.regionKey,
      displayName: row.displayName,
      summary: row.summary,
      difficulty: row.difficulty as MyExpeditionRegionOption['difficulty'],
      durationMinutes: row.durationMinutes,
      durationDisplayName: row.durationDisplayName,
      eventCount: row.eventCount,
      baseCurrencyReward: row.baseCurrencyReward,
      basePartnerExperienceReward: row.basePartnerExperienceReward,
    });
  }

  #upsertExpeditionRegionOption(row: MyExpeditionRegionOptionRowLike): void {
    const entry = this.#mapExpeditionRegionOption(row);
    this.#expeditionRegionOptions = Object.freeze(
      [
        ...this.#expeditionRegionOptions.filter(
          (candidate) => candidate.optionId !== entry.optionId,
        ),
        entry,
      ].sort(
        (left, right) =>
          left.displayName.localeCompare(right.displayName) ||
          left.durationMinutes - right.durationMinutes,
      ),
    );
    this.#emitSnapshot();
  }

  #mapExpeditionWeatherForecast(
    row: MyExpeditionWeatherForecastRowLike,
  ): MyExpeditionWeatherForecast {
    const weatherKeys = [
      'weather.clear_skies',
      'weather.soft_rain',
      'weather.heavy_rain',
      'weather.low_fog',
      'weather.strong_wind',
      'weather.dry_heat',
      'weather.cold_snap',
      'weather.thunderstorm',
    ] as const;
    const severities = ['calm', 'mild', 'harsh', 'severe'] as const;
    if (!weatherKeys.includes(row.weatherKey as (typeof weatherKeys)[number])) {
      throw new Error(`Unsupported expedition weather: ${row.weatherKey}`);
    }
    if (!severities.includes(row.severity as (typeof severities)[number])) {
      throw new Error(`Unsupported expedition weather severity: ${row.severity}`);
    }
    return Object.freeze({
      forecastId: row.forecastId,
      regionKey: row.regionKey,
      regionDisplayName: row.regionDisplayName,
      periodIndex: row.periodIndex,
      current: row.current,
      weatherKey: row.weatherKey as MyExpeditionWeatherForecast['weatherKey'],
      weatherDisplayName: row.weatherDisplayName,
      weatherSummary: row.weatherSummary,
      severity: row.severity as MyExpeditionWeatherForecast['severity'],
      riskSummary: row.riskSummary,
      resourceSummary: row.resourceSummary,
      startsAt: row.startsAt.toISOString(),
      endsAt: row.endsAt.toISOString(),
    });
  }

  #upsertExpeditionWeatherForecast(row: MyExpeditionWeatherForecastRowLike): void {
    const entry = this.#mapExpeditionWeatherForecast(row);
    this.#expeditionWeatherForecast = Object.freeze(
      [
        ...this.#expeditionWeatherForecast.filter(
          (candidate) => candidate.forecastId !== entry.forecastId,
        ),
        entry,
      ].sort(
        (left, right) =>
          left.regionDisplayName.localeCompare(right.regionDisplayName) ||
          left.periodIndex - right.periodIndex,
      ),
    );
    this.#emitSnapshot();
  }

  #mapExpeditionRun(row: MyExpeditionRunRowLike): MyExpeditionRun {
    if (!['active', 'completed'].includes(row.status)) {
      throw new Error(`Unsupported expedition run status: ${row.status}`);
    }
    return Object.freeze({
      runId: row.runId as MyExpeditionRun['runId'],
      petId: row.petId.toString() as PetId,
      petDisplayName: row.petDisplayName,
      speciesKey: row.speciesKey,
      speciesDisplayName: row.speciesDisplayName,
      regionKey: row.regionKey,
      regionDisplayName: row.regionDisplayName,
      durationMinutes: row.durationMinutes,
      status: row.status as MyExpeditionRun['status'],
      fieldRationsPacked: row.fieldRationsPacked,
      medicalKitPacked: row.medicalKitPacked,
      equipmentKey: (row.equipmentKey as MyExpeditionRun['equipmentKey'] | undefined) ?? null,
      departureWeatherKey:
        (row.departureWeatherKey as MyExpeditionRun['departureWeatherKey'] | undefined) ?? null,
      departureWeatherDisplayName: row.departureWeatherDisplayName ?? null,
      departureWeatherSummary: row.departureWeatherSummary ?? null,
      departureWeatherSeverity:
        (row.departureWeatherSeverity as MyExpeditionRun['departureWeatherSeverity'] | undefined) ??
        null,
      eventCount: row.eventCount,
      revealedEventCount: row.revealedEventCount,
      conditionOutcomeCount: row.conditionOutcomeCount,
      injuryOutcomeCount: row.injuryOutcomeCount,
      mitigatedRiskCount: row.mitigatedRiskCount,
      currencyReward: row.currencyReward ?? null,
      partnerExperienceReward: row.partnerExperienceReward ?? null,
      organicMatterReward: row.organicMatterReward ?? null,
      mineralFragmentsReward: row.mineralFragmentsReward ?? null,
      salvagedComponentsReward: row.salvagedComponentsReward ?? null,
      medicinalSamplesReward: row.medicinalSamplesReward ?? null,
      livingCulturesReward: row.livingCulturesReward ?? null,
      anomalousResidueReward: row.anomalousResidueReward ?? null,
      startedAt: row.startedAt.toISOString(),
      endsAt: row.endsAt.toISOString(),
      completedAt: row.completedAt?.toISOString() ?? null,
      rewardsAwardedAt: row.rewardsAwardedAt?.toISOString() ?? null,
    });
  }

  #upsertExpeditionRun(row: MyExpeditionRunRowLike): void {
    const entry = this.#mapExpeditionRun(row);
    this.#expeditionRuns = Object.freeze(
      [...this.#expeditionRuns.filter((candidate) => candidate.runId !== entry.runId), entry].sort(
        (left, right) => right.startedAt.localeCompare(left.startedAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapExpeditionTimelineEvent(row: MyExpeditionTimelineEventRowLike): MyExpeditionTimelineEvent {
    if (!['pending', 'positive', 'negative', 'neutral'].includes(row.tone)) {
      throw new Error(`Unsupported expedition event tone: ${row.tone}`);
    }
    if (
      row.materialKind !== undefined &&
      ![
        'organic_matter',
        'mineral_fragments',
        'salvaged_components',
        'medicinal_samples',
        'living_cultures',
        'anomalous_residue',
      ].includes(row.materialKind)
    ) {
      throw new Error(`Unsupported expedition material kind: ${row.materialKind}`);
    }
    if (
      row.hazardKind !== undefined &&
      !['terrain', 'weather', 'exertion', 'contamination'].includes(row.hazardKind)
    ) {
      throw new Error(`Unsupported expedition hazard kind: ${row.hazardKind}`);
    }
    if (
      row.adverseOutcome !== undefined &&
      !['none', 'condition', 'injury'].includes(row.adverseOutcome)
    ) {
      throw new Error(`Unsupported expedition adverse outcome: ${row.adverseOutcome}`);
    }
    if (
      row.mitigationKey !== undefined &&
      ![
        'provision.field_rations',
        'provision.medical_kit',
        'equipment.weather_cloak',
        'equipment.climbing_harness',
        'equipment.sample_case',
      ].includes(row.mitigationKey)
    ) {
      throw new Error(`Unsupported expedition mitigation: ${row.mitigationKey}`);
    }
    return Object.freeze({
      eventId: row.eventId,
      runId: row.runId as MyExpeditionTimelineEvent['runId'],
      ordinal: row.ordinal,
      revealAt: row.revealAt.toISOString(),
      revealed: row.revealed,
      revealedAt: row.revealedAt?.toISOString() ?? null,
      tone: row.tone as MyExpeditionTimelineEvent['tone'],
      title: row.title,
      summary: row.summary,
      currencyReward: row.currencyReward ?? null,
      materialKind:
        (row.materialKind as MyExpeditionTimelineEvent['materialKind'] | undefined) ?? null,
      materialAmount: row.materialAmount ?? null,
      partnerExperienceReward: row.partnerExperienceReward ?? null,
      hazardKind: (row.hazardKind as MyExpeditionTimelineEvent['hazardKind'] | undefined) ?? null,
      adverseOutcome:
        (row.adverseOutcome as MyExpeditionTimelineEvent['adverseOutcome'] | undefined) ?? null,
      mitigationKey:
        (row.mitigationKey as MyExpeditionTimelineEvent['mitigationKey'] | undefined) ?? null,
      weatherKey: (row.weatherKey as MyExpeditionTimelineEvent['weatherKey'] | undefined) ?? null,
      weatherDisplayName: row.weatherDisplayName ?? null,
      weatherSummary: row.weatherSummary ?? null,
      weatherSeverity:
        (row.weatherSeverity as MyExpeditionTimelineEvent['weatherSeverity'] | undefined) ?? null,
      consequenceKey: row.consequenceKey ?? null,
      consequenceDisplayName: row.consequenceDisplayName ?? null,
      consequenceSummary: row.consequenceSummary ?? null,
    });
  }

  #upsertExpeditionTimelineEvent(row: MyExpeditionTimelineEventRowLike): void {
    const entry = this.#mapExpeditionTimelineEvent(row);
    this.#expeditionTimelineEvents = Object.freeze(
      [
        ...this.#expeditionTimelineEvents.filter(
          (candidate) => candidate.eventId !== entry.eventId,
        ),
        entry,
      ].sort(
        (left, right) => left.runId.localeCompare(right.runId) || left.ordinal - right.ordinal,
      ),
    );
    this.#emitSnapshot();
  }

  #mapExpeditionWallet(row: MyExpeditionWalletRowLike): MyExpeditionWallet {
    return Object.freeze({
      playerId: row.playerId.toString() as PlayerId,
      revision: row.revision,
      currency: row.currency,
      organicMatter: row.organicMatter,
      mineralFragments: row.mineralFragments,
      salvagedComponents: row.salvagedComponents,
      medicinalSamples: row.medicinalSamples,
      livingCultures: row.livingCultures,
      anomalousResidue: row.anomalousResidue,
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #setExpeditionWallet(row: MyExpeditionWalletRowLike): void {
    this.#expeditionWallet = this.#mapExpeditionWallet(row);
    this.#emitSnapshot();
  }

  #mapEvolutionTreeNode(row: MyEvolutionTreeNodeRowLike): MyEvolutionTreeNode {
    if (!['discovered', 'hinted', 'unknown'].includes(row.visibility)) {
      throw new Error(`Unsupported evolution tree node visibility: ${row.visibility}`);
    }
    return Object.freeze({
      lineKey: row.lineKey,
      nodeId: row.nodeId,
      speciesKey: row.speciesKey ?? null,
      displayName: row.displayName,
      stage: row.stage,
      visibility: row.visibility as MyEvolutionTreeNode['visibility'],
      researchState: row.researchState ? this.#researchState(row.researchState) : null,
    });
  }

  #upsertEvolutionTreeNode(row: MyEvolutionTreeNodeRowLike): void {
    const entry = this.#mapEvolutionTreeNode(row);
    this.#evolutionTreeNodes = Object.freeze([
      ...this.#evolutionTreeNodes.filter((candidate) => candidate.nodeId !== entry.nodeId),
      entry,
    ]);
    this.#emitSnapshot();
  }

  #mapEvolutionTreeEdge(row: MyEvolutionTreeEdgeRowLike): MyEvolutionTreeEdge {
    if (!['discovered', 'hinted', 'unknown'].includes(row.status)) {
      throw new Error(`Unsupported evolution tree edge status: ${row.status}`);
    }
    return Object.freeze({
      lineKey: row.lineKey,
      edgeId: row.edgeId,
      sourceNodeId: row.sourceNodeId,
      targetNodeId: row.targetNodeId,
      routeKey: row.routeKey ?? null,
      status: row.status as MyEvolutionTreeEdge['status'],
      publicHint: row.publicHint ?? null,
    });
  }

  #upsertEvolutionTreeEdge(row: MyEvolutionTreeEdgeRowLike): void {
    const entry = this.#mapEvolutionTreeEdge(row);
    this.#evolutionTreeEdges = Object.freeze([
      ...this.#evolutionTreeEdges.filter((candidate) => candidate.edgeId !== entry.edgeId),
      entry,
    ]);
    this.#emitSnapshot();
  }

  #mapSpeciesJournal(row: MySpeciesJournalRowLike): MySpeciesJournalEntry {
    if (!['hatched', 'evolved'].includes(row.discoveryState)) {
      throw new Error(`Unsupported species discovery state: ${row.discoveryState}`);
    }
    return Object.freeze({
      speciesKey: row.speciesKey,
      displayName: row.displayName,
      stage: row.stage,
      discoveryState: row.discoveryState as 'hatched' | 'evolved',
      firstDiscoveredAt: row.firstDiscoveredAt.toISOString(),
      lastDiscoveredAt: row.lastDiscoveredAt.toISOString(),
      formVisitCount: row.formVisitCount,
      raisedPartnerCount: row.raisedPartnerCount,
      currentPartnerCount: row.currentPartnerCount,
      discoveredRouteCount: row.discoveredRouteCount,
      latestRouteKey: row.latestRouteKey ?? null,
      researchState: this.#researchState(row.researchState),
      researchPoints: row.researchPoints,
      nextResearchState: row.nextResearchState ? this.#researchState(row.nextResearchState) : null,
      pointsToNextResearchState: row.pointsToNextResearchState ?? null,
    });
  }

  #upsertSpeciesJournal(row: MySpeciesJournalRowLike): void {
    const entry = this.#mapSpeciesJournal(row);
    this.#speciesJournal = Object.freeze(
      [
        ...this.#speciesJournal.filter((candidate) => candidate.speciesKey !== entry.speciesKey),
        entry,
      ].sort((left, right) => left.firstDiscoveredAt.localeCompare(right.firstDiscoveredAt)),
    );
    this.#emitSnapshot();
  }

  #mapTechniqueJournal(row: MyTechniqueJournalRowLike): MyTechniqueJournalEntry {
    const categories: readonly CombatTechniqueCategory[] = [
      'attack',
      'defence',
      'support',
      'control',
    ];
    if (!categories.includes(row.category as CombatTechniqueCategory)) {
      throw new Error(`Unsupported journal technique category: ${row.category}`);
    }
    return Object.freeze({
      techniqueKey: row.techniqueKey,
      displayName: row.displayName,
      summary: row.summary,
      category: row.category as CombatTechniqueCategory,
      firstLearnedAt: row.firstLearnedAt.toISOString(),
      lastLearnedAt: row.lastLearnedAt.toISOString(),
      knownPartnerCount: row.knownPartnerCount,
      activePartnerKnows: row.activePartnerKnows,
      currentlyEquipped: row.currentlyEquipped,
      learnedViaEvolution: row.learnedViaEvolution,
      learnedViaLevel: row.learnedViaLevel,
      learnedViaBackfill: row.learnedViaBackfill,
      earliestUnlockLevel: row.earliestUnlockLevel ?? null,
    });
  }

  #upsertTechniqueJournal(row: MyTechniqueJournalRowLike): void {
    const entry = this.#mapTechniqueJournal(row);
    this.#techniqueJournal = Object.freeze(
      [
        ...this.#techniqueJournal.filter(
          (candidate) => candidate.techniqueKey !== entry.techniqueKey,
        ),
        entry,
      ].sort((left, right) => left.firstLearnedAt.localeCompare(right.firstLearnedAt)),
    );
    this.#emitSnapshot();
  }

  #mapPartnerArchive(row: MyPartnerArchiveRowLike): MyPartnerArchiveEntry {
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      nickname: row.nickname ?? null,
      speciesKey: row.speciesKey,
      displayName: row.displayName,
      stage: row.stage,
      status: row.status,
      bornAt: row.bornAt.toISOString(),
      active: row.active,
      firstFormAt: row.firstFormAt.toISOString(),
      lastFormAt: row.lastFormAt.toISOString(),
      formCount: row.formCount,
      discoveredRouteCount: row.discoveredRouteCount,
      knownTechniqueCount: row.knownTechniqueCount,
      practiceBattleCount: row.practiceBattleCount,
      experience: row.experience,
      level: row.level,
    });
  }

  #upsertPartnerArchive(row: MyPartnerArchiveRowLike): void {
    const entry = this.#mapPartnerArchive(row);
    this.#partnerArchive = Object.freeze(
      [...this.#partnerArchive.filter((candidate) => candidate.petId !== entry.petId), entry].sort(
        (left, right) =>
          Number(right.active) - Number(left.active) || left.bornAt.localeCompare(right.bornAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapPartnerLibraryCapacity(row: MyPartnerLibraryCapacityRowLike): MyPartnerLibraryCapacity {
    return Object.freeze({
      playerId: row.playerId.toString() as PlayerId,
      raisingSlots: row.raisingSlots,
      librarySlots: row.librarySlots,
      raisingCount: row.raisingCount,
      restingCount: row.restingCount,
      partnerCount: row.partnerCount,
      availableRaisingSlots: row.availableRaisingSlots,
      availableLibrarySlots: row.availableLibrarySlots,
      tutorialCompanionEggClaimed: row.tutorialCompanionEggClaimed,
      tutorialCompanionEggAvailable: row.tutorialCompanionEggAvailable,
    });
  }

  #setPartnerLibraryCapacity(row: MyPartnerLibraryCapacityRowLike): void {
    this.#partnerLibraryCapacity = this.#mapPartnerLibraryCapacity(row);
    this.#emitSnapshot();
  }

  #mapPartnerLibrary(row: MyPartnerLibraryEntryRowLike): MyPartnerLibraryEntry {
    if (row.status !== 'active' && row.status !== 'resting' && row.status !== 'deceased') {
      throw new Error(`Unsupported partner library status: ${row.status}`);
    }
    const healthStatuses: readonly PartnerHealthStatus[] = ['healthy', 'condition', 'recovering'];
    if (!healthStatuses.includes(row.healthStatus as PartnerHealthStatus)) {
      throw new Error(`Unsupported partner health status: ${row.healthStatus}`);
    }
    const injuryStatuses: readonly PartnerInjuryStatus[] = ['healthy', 'untreated', 'recovering'];
    if (!injuryStatuses.includes(row.injuryStatus as PartnerInjuryStatus)) {
      throw new Error(`Unsupported partner injury status: ${row.injuryStatus}`);
    }
    const mortalityStatuses: readonly PartnerMortalityStatus[] = [
      'stable',
      'critical_pending_notice',
      'critical',
      'deceased',
    ];
    if (!mortalityStatuses.includes(row.mortalityStatus as PartnerMortalityStatus)) {
      throw new Error(`Unsupported partner mortality status: ${row.mortalityStatus}`);
    }
    const libraryBlockReasons: readonly PartnerLibraryStorageBlockReason[] = [
      'not_raising',
      'egg',
      'health_condition',
      'injury',
      'mortality_restriction',
    ];
    if (
      row.libraryBlockedReason !== undefined &&
      !libraryBlockReasons.includes(row.libraryBlockedReason as PartnerLibraryStorageBlockReason)
    ) {
      throw new Error(`Unsupported partner library block reason: ${row.libraryBlockedReason}`);
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      nickname: row.nickname ?? null,
      speciesKey: row.speciesKey,
      displayName: row.displayName,
      stage: row.stage,
      status: row.status,
      selected: row.selected,
      frozenAt: row.frozenAt?.toISOString() ?? null,
      accumulatedFrozenSeconds: row.accumulatedFrozenSeconds,
      experience: row.experience,
      level: row.level,
      healthStatus: row.healthStatus as PartnerHealthStatus,
      injuryStatus: row.injuryStatus as PartnerInjuryStatus,
      mortalityStatus: row.mortalityStatus as PartnerMortalityStatus,
      canMoveToLibrary: row.canMoveToLibrary,
      libraryBlockedReason:
        (row.libraryBlockedReason as PartnerLibraryStorageBlockReason | undefined) ?? null,
      knownTechniqueCount: row.knownTechniqueCount,
      bornAt: row.bornAt.toISOString(),
    });
  }

  #upsertPartnerLibrary(row: MyPartnerLibraryEntryRowLike): void {
    const entry = this.#mapPartnerLibrary(row);
    this.#partnerLibrary = Object.freeze(
      [...this.#partnerLibrary.filter((candidate) => candidate.petId !== entry.petId), entry].sort(
        (left, right) =>
          Number(right.selected) - Number(left.selected) ||
          ['active', 'resting', 'deceased'].indexOf(left.status) -
            ['active', 'resting', 'deceased'].indexOf(right.status) ||
          left.bornAt.localeCompare(right.bornAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapPartnerHealth(row: MyPartnerHealthRowLike): MyPartnerHealth {
    const statuses: readonly PartnerHealthStatus[] = ['healthy', 'condition', 'recovering'];
    const severities: readonly HealthConditionSeverity[] = ['mild', 'moderate', 'severe'];
    if (!statuses.includes(row.status as PartnerHealthStatus)) {
      throw new Error(`Unsupported partner health status: ${row.status}`);
    }
    if (row.severityKey && !severities.includes(row.severityKey as HealthConditionSeverity)) {
      throw new Error(`Unsupported health severity: ${row.severityKey}`);
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      revision: row.revision,
      status: row.status as PartnerHealthStatus,
      conditionKey: row.conditionKey ?? null,
      conditionDisplayName: row.conditionDisplayName ?? null,
      conditionSummary: row.conditionSummary ?? null,
      symptomSummary: row.symptomSummary ?? null,
      severity: row.severity,
      severityKey: (row.severityKey as HealthConditionSeverity | undefined) ?? null,
      treatmentKey: row.treatmentKey ?? null,
      treatmentDisplayName: row.treatmentDisplayName ?? null,
      treatmentSummary: row.treatmentSummary ?? null,
      recoveryReadyAt: row.recoveryReadyAt?.toISOString() ?? null,
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #setPartnerHealth(row: MyPartnerHealthRowLike): void {
    this.#partnerHealth = this.#mapPartnerHealth(row);
    this.#emitSnapshot();
  }

  #mapHealthEvent(row: MyHealthEventRowLike): MyHealthEvent {
    const eventTypes: readonly HealthEventType[] = [
      'condition_started',
      'treatment_started',
      'recovered',
    ];
    const statuses: readonly PartnerHealthStatus[] = ['healthy', 'condition', 'recovering'];
    if (!eventTypes.includes(row.eventType as HealthEventType)) {
      throw new Error(`Unsupported health event type: ${row.eventType}`);
    }
    if (
      !statuses.includes(row.statusBefore as PartnerHealthStatus) ||
      !statuses.includes(row.statusAfter as PartnerHealthStatus)
    ) {
      throw new Error('Unsupported health event status transition');
    }
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      eventType: row.eventType as HealthEventType,
      conditionKey: row.conditionKey ?? null,
      conditionDisplayName: row.conditionDisplayName ?? null,
      treatmentKey: row.treatmentKey ?? null,
      treatmentDisplayName: row.treatmentDisplayName ?? null,
      statusBefore: row.statusBefore as PartnerHealthStatus,
      statusAfter: row.statusAfter as PartnerHealthStatus,
      revisionBefore: row.revisionBefore,
      revisionAfter: row.revisionAfter,
      occurredAt: row.occurredAt.toISOString(),
    });
  }

  #upsertHealthEvent(row: MyHealthEventRowLike): void {
    const event = this.#mapHealthEvent(row);
    this.#healthEvents = Object.freeze(
      [...this.#healthEvents.filter((candidate) => candidate.id !== event.id), event].sort(
        (left, right) => left.occurredAt.localeCompare(right.occurredAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapHealthCall(row: MyHealthCallRowLike): MyHealthCall {
    if (!['offered', 'resolved'].includes(row.status)) {
      throw new Error(`Unsupported health call status: ${row.status}`);
    }
    if (row.canGenerateCareMistake) {
      throw new Error('Foundation health calls cannot generate care mistakes');
    }
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      conditionKey: row.conditionKey,
      status: row.status as 'offered' | 'resolved',
      displayName: row.displayName,
      summary: row.summary,
      createdAt: row.createdAt.toISOString(),
      graceDeadline: row.graceDeadline.toISOString(),
      canGenerateCareMistake: false,
      resolvedAt: row.resolvedAt?.toISOString() ?? null,
      treatmentKey: row.treatmentKey ?? null,
    });
  }

  #upsertHealthCall(row: MyHealthCallRowLike): void {
    const call = this.#mapHealthCall(row);
    this.#healthCalls = Object.freeze(
      [...this.#healthCalls.filter((candidate) => candidate.id !== call.id), call].sort(
        (left, right) => left.createdAt.localeCompare(right.createdAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapPartnerInjury(row: MyPartnerInjuryRowLike): MyPartnerInjury {
    const statuses: readonly PartnerInjuryStatus[] = ['healthy', 'untreated', 'recovering'];
    const severities: readonly InjurySeverity[] = ['minor', 'moderate', 'severe'];
    const bodyRegions: readonly InjuryBodyRegion[] = [
      'head',
      'torso',
      'forelimb',
      'hindlimb',
      'tail',
      'plate',
      'membrane',
    ];
    if (!statuses.includes(row.status as PartnerInjuryStatus)) {
      throw new Error(`Unsupported partner injury status: ${row.status}`);
    }
    if (row.severity && !severities.includes(row.severity as InjurySeverity)) {
      throw new Error(`Unsupported injury severity: ${row.severity}`);
    }
    if (row.bodyRegion && !bodyRegions.includes(row.bodyRegion as InjuryBodyRegion)) {
      throw new Error(`Unsupported injury body region: ${row.bodyRegion}`);
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      revision: row.revision,
      status: row.status as PartnerInjuryStatus,
      injuryKey: row.injuryKey ?? null,
      injuryDisplayName: row.injuryDisplayName ?? null,
      injurySummary: row.injurySummary ?? null,
      symptomSummary: row.symptomSummary ?? null,
      severity: (row.severity as InjurySeverity | undefined) ?? null,
      bodyRegion: (row.bodyRegion as InjuryBodyRegion | undefined) ?? null,
      sourceKind: row.sourceKind ?? null,
      sourceRef: row.sourceRef ?? null,
      treatmentKey: row.treatmentKey ?? null,
      treatmentDisplayName: row.treatmentDisplayName ?? null,
      treatmentSummary: row.treatmentSummary ?? null,
      recoveryReadyAt: row.recoveryReadyAt?.toISOString() ?? null,
      permanentCandidate: row.permanentCandidate,
      canStartTreatment: row.canStartTreatment,
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #upsertPartnerInjury(row: MyPartnerInjuryRowLike): void {
    const next = this.#mapPartnerInjury(row);
    this.#partnerInjuries = Object.freeze(
      [...this.#partnerInjuries.filter((injury) => injury.petId !== next.petId), next].sort(
        (left, right) => left.petId.localeCompare(right.petId),
      ),
    );
    this.#emitSnapshot();
  }

  #mapInjuryEvent(row: MyInjuryEventRowLike): MyInjuryEvent {
    const eventTypes: readonly InjuryEventType[] = [
      'injury_started',
      'treatment_started',
      'recovered',
      'permanent_wound_recorded',
    ];
    const statuses: readonly PartnerInjuryStatus[] = ['healthy', 'untreated', 'recovering'];
    const bodyRegions: readonly InjuryBodyRegion[] = [
      'head',
      'torso',
      'forelimb',
      'hindlimb',
      'tail',
      'plate',
      'membrane',
    ];
    if (!eventTypes.includes(row.eventType as InjuryEventType)) {
      throw new Error(`Unsupported injury event type: ${row.eventType}`);
    }
    if (
      !statuses.includes(row.statusBefore as PartnerInjuryStatus) ||
      !statuses.includes(row.statusAfter as PartnerInjuryStatus)
    ) {
      throw new Error('Unsupported injury event status transition');
    }
    if (row.bodyRegion && !bodyRegions.includes(row.bodyRegion as InjuryBodyRegion)) {
      throw new Error(`Unsupported injury body region: ${row.bodyRegion}`);
    }
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      eventType: row.eventType as InjuryEventType,
      injuryKey: row.injuryKey ?? null,
      injuryDisplayName: row.injuryDisplayName ?? null,
      treatmentKey: row.treatmentKey ?? null,
      treatmentDisplayName: row.treatmentDisplayName ?? null,
      permanentWoundKey: row.permanentWoundKey ?? null,
      permanentWoundDisplayName: row.permanentWoundDisplayName ?? null,
      bodyRegion: (row.bodyRegion as InjuryBodyRegion | undefined) ?? null,
      statusBefore: row.statusBefore as PartnerInjuryStatus,
      statusAfter: row.statusAfter as PartnerInjuryStatus,
      revisionBefore: row.revisionBefore,
      revisionAfter: row.revisionAfter,
      sourceKind: row.sourceKind,
      sourceRef: row.sourceRef ?? null,
      occurredAt: row.occurredAt.toISOString(),
    });
  }

  #upsertInjuryEvent(row: MyInjuryEventRowLike): void {
    const next = this.#mapInjuryEvent(row);
    this.#injuryEvents = Object.freeze(
      [...this.#injuryEvents.filter((event) => event.id !== next.id), next].sort((left, right) =>
        left.occurredAt.localeCompare(right.occurredAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapInjuryCall(row: MyInjuryCallRowLike): MyInjuryCall {
    if (row.status !== 'offered' && row.status !== 'resolved') {
      throw new Error(`Unsupported injury call status: ${row.status}`);
    }
    if (row.canGenerateCareMistake) {
      throw new Error('Injury calls cannot generate care mistakes');
    }
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      injuryKey: row.injuryKey,
      status: row.status,
      displayName: row.displayName,
      summary: row.summary,
      createdAt: row.createdAt.toISOString(),
      graceDeadline: row.graceDeadline.toISOString(),
      canGenerateCareMistake: false,
      resolvedAt: row.resolvedAt?.toISOString() ?? null,
      treatmentKey: row.treatmentKey ?? null,
    });
  }

  #upsertInjuryCall(row: MyInjuryCallRowLike): void {
    const next = this.#mapInjuryCall(row);
    this.#injuryCalls = Object.freeze(
      [...this.#injuryCalls.filter((call) => call.id !== next.id), next].sort((left, right) =>
        left.createdAt.localeCompare(right.createdAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapPermanentWound(row: MyPermanentWoundRowLike): MyPermanentWound {
    const bodyRegions: readonly InjuryBodyRegion[] = [
      'head',
      'torso',
      'forelimb',
      'hindlimb',
      'tail',
      'plate',
      'membrane',
    ];
    const stats: readonly PermanentWoundStat[] = ['maximumHealth', 'attack', 'defence', 'speed'];
    if (!bodyRegions.includes(row.bodyRegion as InjuryBodyRegion)) {
      throw new Error(`Unsupported permanent-wound body region: ${row.bodyRegion}`);
    }
    if (!stats.includes(row.stat as PermanentWoundStat)) {
      throw new Error(`Unsupported permanent-wound stat: ${row.stat}`);
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      woundKey: row.woundKey,
      displayName: row.displayName,
      summary: row.summary,
      sourceInjuryKey: row.sourceInjuryKey,
      sourceInjuryDisplayName: row.sourceInjuryDisplayName,
      bodyRegion: row.bodyRegion as InjuryBodyRegion,
      sourceBattleId: row.sourceBattleId,
      stat: row.stat as PermanentWoundStat,
      multiplierMilli: row.multiplierMilli,
      recordedAt: row.recordedAt.toISOString(),
    });
  }

  #upsertPermanentWound(row: MyPermanentWoundRowLike): void {
    const next = this.#mapPermanentWound(row);
    this.#permanentWounds = Object.freeze(
      [...this.#permanentWounds.filter((wound) => wound.petId !== next.petId), next].sort(
        (left, right) => left.recordedAt.localeCompare(right.recordedAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapPvpInjuryRoll(row: MyPvpInjuryRollRowLike): MyPvpInjuryRoll {
    const bodyRegions: readonly InjuryBodyRegion[] = [
      'head',
      'torso',
      'forelimb',
      'hindlimb',
      'tail',
      'plate',
      'membrane',
    ];
    if (row.bodyRegion && !bodyRegions.includes(row.bodyRegion as InjuryBodyRegion)) {
      throw new Error(`Unsupported PvP injury body region: ${row.bodyRegion}`);
    }
    return Object.freeze({
      id: row.id,
      battleId: row.battleId,
      petId: row.petId.toString() as PetId,
      opponentPlayerId: row.opponentPlayerId.toString() as PlayerId,
      eligibilityReason: row.eligibilityReason,
      eligible: row.eligible,
      injuryChancePermille: row.injuryChancePermille,
      injuryRollPermille: row.injuryRollPermille,
      permanentChancePermille: row.permanentChancePermille,
      permanentRollPermille: row.permanentRollPermille,
      injuryApplied: row.injuryApplied,
      permanentApplied: row.permanentApplied,
      injuryKey: row.injuryKey ?? null,
      injuryDisplayName: row.injuryDisplayName ?? null,
      bodyRegion: (row.bodyRegion as InjuryBodyRegion | undefined) ?? null,
      occurredAt: row.occurredAt.toISOString(),
    });
  }

  #upsertPvpInjuryRoll(row: MyPvpInjuryRollRowLike): void {
    const next = this.#mapPvpInjuryRoll(row);
    this.#pvpInjuryRolls = Object.freeze(
      [...this.#pvpInjuryRolls.filter((roll) => roll.id !== next.id), next].sort((left, right) =>
        left.occurredAt.localeCompare(right.occurredAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapPartnerLifecycle(row: MyPartnerLifecycleRowLike): MyPartnerLifecycle {
    const lifeStages: readonly PartnerLifeStage[] = ['young', 'mature', 'senior', 'frail'];
    const mortalityStatuses: readonly PartnerMortalityStatus[] = [
      'stable',
      'critical_pending_notice',
      'critical',
      'deceased',
    ];
    const mortalityCauses: readonly PartnerMortalityCause[] = [
      'mortality.natural_age',
      'mortality.care_mistakes',
      'mortality.frail_care_mistakes',
      'mortality.condition_episodes',
      'mortality.injury_episodes',
      'mortality.untreated_condition',
    ];
    if (!lifeStages.includes(row.lifeStage as PartnerLifeStage)) {
      throw new Error(`Unsupported partner life stage: ${row.lifeStage}`);
    }
    if (!mortalityStatuses.includes(row.mortalityStatus as PartnerMortalityStatus)) {
      throw new Error(`Unsupported partner mortality status: ${row.mortalityStatus}`);
    }
    if (
      row.mortalityCause &&
      !mortalityCauses.includes(row.mortalityCause as PartnerMortalityCause)
    ) {
      throw new Error(`Unsupported partner mortality cause: ${row.mortalityCause}`);
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      biologicalAgeSeconds: row.biologicalAgeSeconds,
      biologicalAgeRateMilli: row.biologicalAgeRateMilli,
      lifeStage: row.lifeStage as PartnerLifeStage,
      mortalityStatus: row.mortalityStatus as PartnerMortalityStatus,
      mortalityCause: (row.mortalityCause as PartnerMortalityCause | undefined) ?? null,
      criticalTriggeredAt: row.criticalTriggeredAt?.toISOString() ?? null,
      rescueDeadlineAt: row.rescueDeadlineAt?.toISOString() ?? null,
      absoluteDeadlineAt: row.absoluteDeadlineAt?.toISOString() ?? null,
      rescuePoints: row.rescuePoints,
      rescueRequiredPoints: row.rescueRequiredPoints,
      rescueCount: row.rescueCount,
      canAcknowledgeNotice: row.canAcknowledgeNotice,
      canRescue: row.canRescue,
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #upsertPartnerLifecycle(row: MyPartnerLifecycleRowLike): void {
    const lifecycle = this.#mapPartnerLifecycle(row);
    this.#partnerLifecycles = Object.freeze(
      [
        ...this.#partnerLifecycles.filter((candidate) => candidate.petId !== lifecycle.petId),
        lifecycle,
      ].sort((left, right) => left.petId.localeCompare(right.petId)),
    );
    this.#emitSnapshot();
  }

  #mapLifecycleEvent(row: MyLifecycleEventRowLike): MyLifecycleEvent {
    const lifecycle = this.#mapPartnerLifecycle({
      petId: row.petId,
      biologicalAgeSeconds: row.biologicalAgeSeconds,
      biologicalAgeRateMilli: 0,
      lifeStage: row.lifeStageAfter,
      mortalityStatus: row.mortalityStatusAfter,
      mortalityCause: row.mortalityCause,
      criticalTriggeredAt: undefined,
      rescueDeadlineAt: undefined,
      absoluteDeadlineAt: undefined,
      rescuePoints: row.rescuePoints,
      rescueRequiredPoints: 100,
      rescueCount: 0,
      canAcknowledgeNotice: false,
      canRescue: false,
      updatedAt: row.occurredAt,
    });
    const lifeStages: readonly PartnerLifeStage[] = ['young', 'mature', 'senior', 'frail'];
    const mortalityStatuses: readonly PartnerMortalityStatus[] = [
      'stable',
      'critical_pending_notice',
      'critical',
      'deceased',
    ];
    if (!lifeStages.includes(row.lifeStageBefore as PartnerLifeStage)) {
      throw new Error(`Unsupported lifecycle event life stage: ${row.lifeStageBefore}`);
    }
    if (!mortalityStatuses.includes(row.mortalityStatusBefore as PartnerMortalityStatus)) {
      throw new Error(`Unsupported lifecycle event status: ${row.mortalityStatusBefore}`);
    }
    return Object.freeze({
      id: row.id,
      petId: lifecycle.petId,
      eventType: row.eventType,
      mortalityCause: lifecycle.mortalityCause,
      mortalityStatusBefore: row.mortalityStatusBefore as PartnerMortalityStatus,
      mortalityStatusAfter: lifecycle.mortalityStatus,
      lifeStageBefore: row.lifeStageBefore as PartnerLifeStage,
      lifeStageAfter: lifecycle.lifeStage,
      biologicalAgeSeconds: row.biologicalAgeSeconds,
      rescuePoints: row.rescuePoints,
      occurredAt: row.occurredAt.toISOString(),
    });
  }

  #upsertLifecycleEvent(row: MyLifecycleEventRowLike): void {
    const event = this.#mapLifecycleEvent(row);
    this.#lifecycleEvents = Object.freeze(
      [...this.#lifecycleEvents.filter((candidate) => candidate.id !== event.id), event].sort(
        (left, right) => left.occurredAt.localeCompare(right.occurredAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapLegacyRecord(row: MyLegacyRecordRowLike): MyLegacyRecord {
    return Object.freeze({
      sourcePetId: row.sourcePetId.toString() as PetId,
      eggId: row.eggId?.toString() as MyLegacyRecord['eggId'],
      eligible: row.eligible,
      traitKey: row.traitKey,
      displayName: row.displayName,
      summary: row.summary,
      generation: row.generation,
      finalFormEnteredAt: row.finalFormEnteredAt.toISOString(),
      diedAt: row.diedAt.toISOString(),
    });
  }

  #upsertLegacyRecord(row: MyLegacyRecordRowLike): void {
    const record = this.#mapLegacyRecord(row);
    this.#legacyRecords = Object.freeze(
      [
        ...this.#legacyRecords.filter((candidate) => candidate.sourcePetId !== record.sourcePetId),
        record,
      ].sort((left, right) => right.diedAt.localeCompare(left.diedAt)),
    );
    this.#emitSnapshot();
  }

  #mapKnownTechnique(row: MyKnownTechniqueRowLike): MyKnownTechnique {
    const categories: readonly CombatTechniqueCategory[] = [
      'attack',
      'defence',
      'support',
      'control',
    ];
    if (!categories.includes(row.category as CombatTechniqueCategory)) {
      throw new Error(`Unsupported combat technique category: ${row.category}`);
    }
    const sources: readonly TechniqueKnowledgeSource[] = [
      'evolution',
      'level_unlock',
      'migration_backfill',
      'species_mastery_backfill',
      'account_unlock',
    ];
    if (!sources.includes(row.source as TechniqueKnowledgeSource)) {
      throw new Error(`Unsupported combat technique source: ${row.source}`);
    }
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      techniqueKey: row.techniqueKey,
      displayName: row.displayName,
      summary: row.summary,
      category: row.category as CombatTechniqueCategory,
      source: row.source as TechniqueKnowledgeSource,
      sourceRef: row.sourceRef ?? null,
      unlockLevel: row.unlockLevel ?? null,
      learnedAt: row.learnedAt.toISOString(),
    });
  }

  #upsertKnownTechnique(row: MyKnownTechniqueRowLike): void {
    const technique = this.#mapKnownTechnique(row);
    this.#knownTechniques = Object.freeze(
      [
        ...this.#knownTechniques.filter((candidate) => candidate.id !== technique.id),
        technique,
      ].sort((left, right) => left.techniqueKey.localeCompare(right.techniqueKey)),
    );
    this.#emitSnapshot();
  }

  #mapTechniqueLibraryEntry(row: MyTechniqueLibraryRowLike): MyTechniqueLibraryEntry {
    const categories: readonly CombatTechniqueCategory[] = [
      'attack',
      'defence',
      'support',
      'control',
    ];
    const targets: readonly MyTechniqueLibraryEntry['targetPattern'][] = [
      'self',
      'single_enemy',
      'single_ally',
      'all_enemies',
      'all_party_allies',
      'all_allies',
      'all_combatants',
      'all_other_combatants',
      'battlefield',
    ];
    if (!categories.includes(row.category as CombatTechniqueCategory)) {
      throw new Error(`Unsupported combat technique category: ${row.category}`);
    }
    if (!targets.includes(row.targetPattern as MyTechniqueLibraryEntry['targetPattern'])) {
      throw new Error(`Unsupported shared technique target: ${row.targetPattern}`);
    }
    if (!['species_mastery_backfill', 'account_unlock'].includes(row.source)) {
      throw new Error(`Unsupported shared technique unlock source: ${row.source}`);
    }
    return Object.freeze({
      id: row.id,
      techniqueKey: row.techniqueKey,
      displayName: row.displayName,
      summary: row.summary,
      school: row.school,
      category: row.category as CombatTechniqueCategory,
      targetPattern: row.targetPattern as MyTechniqueLibraryEntry['targetPattern'],
      minimumStage: row.minimumStage,
      accuracyBasisPoints: row.accuracyBasisPoints,
      energyCost: row.energyCost,
      cooldownRounds: row.cooldownRounds,
      priority: row.priority,
      source: row.source as MyTechniqueLibraryEntry['source'],
      sourceRef: row.sourceRef,
      unlockedAt: row.unlockedAt.toISOString(),
      compatibleSpeciesCount: row.compatibleSpeciesCount,
    });
  }

  #upsertTechniqueLibraryEntry(row: MyTechniqueLibraryRowLike): void {
    const technique = this.#mapTechniqueLibraryEntry(row);
    this.#techniqueLibrary = Object.freeze(
      [
        ...this.#techniqueLibrary.filter((candidate) => candidate.id !== technique.id),
        technique,
      ].sort((left, right) => left.techniqueKey.localeCompare(right.techniqueKey)),
    );
    this.#emitSnapshot();
  }

  #mapPartnerTechniqueAvailability(
    row: MyPartnerTechniqueAvailabilityRowLike,
  ): MyPartnerTechniqueAvailability {
    const categories: readonly CombatTechniqueCategory[] = [
      'attack',
      'defence',
      'support',
      'control',
    ];
    const targets: readonly MyPartnerTechniqueAvailability['targetPattern'][] = [
      'self',
      'single_enemy',
      'single_ally',
      'all_enemies',
      'all_party_allies',
      'all_allies',
      'all_combatants',
      'all_other_combatants',
      'battlefield',
    ];
    const states: readonly MyPartnerTechniqueAvailability['availabilityState'][] = [
      'locked',
      'available_to_learn',
      'known',
      'dormant',
      'equipped',
      'format_restricted',
    ];
    const sources: readonly TechniqueKnowledgeSource[] = [
      'evolution',
      'level_unlock',
      'migration_backfill',
      'species_mastery_backfill',
      'account_unlock',
    ];
    if (!categories.includes(row.category as CombatTechniqueCategory)) {
      throw new Error(`Unsupported combat technique category: ${row.category}`);
    }
    if (!targets.includes(row.targetPattern as MyPartnerTechniqueAvailability['targetPattern'])) {
      throw new Error(`Unsupported shared technique target: ${row.targetPattern}`);
    }
    if (
      !states.includes(row.availabilityState as MyPartnerTechniqueAvailability['availabilityState'])
    ) {
      throw new Error(`Unsupported technique availability state: ${row.availabilityState}`);
    }
    if (row.techniqueKind !== 'signature' && row.techniqueKind !== 'shared') {
      throw new Error(`Unsupported technique kind: ${row.techniqueKind}`);
    }
    if (row.source !== undefined && !sources.includes(row.source as TechniqueKnowledgeSource)) {
      throw new Error(`Unsupported combat technique source: ${row.source}`);
    }
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      techniqueKey: row.techniqueKey,
      displayName: row.displayName,
      summary: row.summary,
      techniqueKind: row.techniqueKind,
      school: row.school ?? null,
      category: row.category as CombatTechniqueCategory,
      targetPattern: row.targetPattern as MyPartnerTechniqueAvailability['targetPattern'],
      minimumStage: row.minimumStage,
      accuracyBasisPoints: row.accuracyBasisPoints,
      energyCost: row.energyCost,
      cooldownRounds: row.cooldownRounds,
      availabilityState:
        row.availabilityState as MyPartnerTechniqueAvailability['availabilityState'],
      compatible: row.compatible,
      known: row.known,
      equipped: row.equipped,
      source: (row.source as TechniqueKnowledgeSource | undefined) ?? null,
      sourceRef: row.sourceRef ?? null,
    });
  }

  #upsertPartnerTechniqueAvailability(row: MyPartnerTechniqueAvailabilityRowLike): void {
    const technique = this.#mapPartnerTechniqueAvailability(row);
    this.#partnerTechniqueAvailability = Object.freeze(
      [
        ...this.#partnerTechniqueAvailability.filter((candidate) => candidate.id !== technique.id),
        technique,
      ].sort((left, right) => left.techniqueKey.localeCompare(right.techniqueKey)),
    );
    this.#emitSnapshot();
  }

  #mapCombatLoadout(row: MyCombatLoadoutRowLike): MyCombatLoadout {
    const equippedTechniqueKeys = [row.slotOne, row.slotTwo, row.slotThree, row.slotFour].filter(
      (value): value is string => value !== undefined,
    );
    const strategyTechniqueKeys = [
      row.strategyOne,
      row.strategyTwo,
      row.strategyThree,
      row.strategyFour,
    ].filter((value): value is string => value !== undefined);
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      revision: row.revision,
      equippedTechniqueKeys: Object.freeze(equippedTechniqueKeys),
      strategyTechniqueKeys: Object.freeze(strategyTechniqueKeys),
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #setCombatLoadout(row: MyCombatLoadoutRowLike): void {
    this.#combatLoadout = this.#mapCombatLoadout(row);
    this.#emitSnapshot();
  }

  #mapCombatLoadoutStatus(row: MyCombatLoadoutStatusRowLike): MyCombatLoadoutStatus {
    if (row.state !== 'valid' && row.state !== 'repair_required') {
      throw new Error(`Unsupported combat loadout state: ${row.state}`);
    }
    let incompatibleTechniqueKeys: readonly string[];
    try {
      const parsed = JSON.parse(row.incompatibleTechniqueKeysJson) as unknown;
      if (!Array.isArray(parsed) || parsed.some((value) => typeof value !== 'string')) {
        throw new Error('invalid incompatible technique list');
      }
      incompatibleTechniqueKeys = Object.freeze([...parsed]);
    } catch {
      throw new Error('Combat loadout status contains invalid technique keys');
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      state: row.state,
      incompatibleTechniqueKeys,
    });
  }

  #setCombatLoadoutStatus(row: MyCombatLoadoutStatusRowLike): void {
    this.#combatLoadoutStatus = this.#mapCombatLoadoutStatus(row);
    this.#emitSnapshot();
  }

  #mapPracticeEncounter(row: MyPracticeEncounterRowLike): MyPracticeEncounter {
    if (row.rewardPolicy !== 'none') {
      throw new Error(`Unsupported practice reward policy: ${row.rewardPolicy}`);
    }
    return Object.freeze({
      encounterKey: row.encounterKey,
      displayName: row.displayName,
      summary: row.summary,
      opponentDisplayName: row.opponentDisplayName,
      rewardPolicy: 'none',
    });
  }

  #upsertPracticeEncounter(row: MyPracticeEncounterRowLike): void {
    const encounter = this.#mapPracticeEncounter(row);
    this.#practiceEncounters = Object.freeze(
      [
        ...this.#practiceEncounters.filter(
          (candidate) => candidate.encounterKey !== encounter.encounterKey,
        ),
        encounter,
      ].sort((left, right) => left.encounterKey.localeCompare(right.encounterKey)),
    );
    this.#emitSnapshot();
  }

  #mapPracticeBattle(row: MyPracticeBattleRowLike): MyPracticeBattle {
    const winnerSides: readonly PracticeBattleWinnerSide[] = ['player', 'opponent'];
    const reasons: readonly PracticeBattleReason[] = [
      'combatant_defeated',
      'decision',
      'maximum_rounds',
    ];
    if (row.status !== 'completed') {
      throw new Error(`Unsupported practice battle status: ${row.status}`);
    }
    if (row.winnerSide && !winnerSides.includes(row.winnerSide as PracticeBattleWinnerSide)) {
      throw new Error(`Unsupported practice battle winner side: ${row.winnerSide}`);
    }
    if (!reasons.includes(row.reason as PracticeBattleReason)) {
      throw new Error(`Unsupported practice battle reason: ${row.reason}`);
    }
    return Object.freeze({
      id: row.id as PracticeBattleId,
      petId: row.petId.toString() as PetId,
      encounterKey: row.encounterKey,
      encounterDisplayName: row.encounterDisplayName,
      encounterSummary: row.encounterSummary,
      playerSpeciesKey: row.playerSpeciesKey,
      playerDisplayName: row.playerDisplayName,
      opponentDisplayName: row.opponentDisplayName,
      status: 'completed',
      winnerSide: (row.winnerSide as PracticeBattleWinnerSide | undefined) ?? null,
      reason: row.reason as PracticeBattleReason,
      roundsCompleted: row.roundsCompleted,
      eventCount: row.eventCount,
      playerMaximumHealth: row.playerMaximumHealth,
      playerFinalHealth: row.playerFinalHealth,
      playerFinalEnergy: row.playerFinalEnergy,
      playerFinalBarrier: row.playerFinalBarrier,
      opponentMaximumHealth: row.opponentMaximumHealth,
      opponentFinalHealth: row.opponentFinalHealth,
      opponentFinalEnergy: row.opponentFinalEnergy,
      opponentFinalBarrier: row.opponentFinalBarrier,
      contentRelease: row.contentRelease,
      rulesetVersion: row.rulesetVersion,
      createdAt: row.createdAt.toISOString(),
    });
  }

  #upsertPracticeBattle(row: MyPracticeBattleRowLike): void {
    const battle = this.#mapPracticeBattle(row);
    this.#practiceBattles = Object.freeze(
      [...this.#practiceBattles.filter((candidate) => candidate.id !== battle.id), battle].sort(
        (left, right) => right.createdAt.localeCompare(left.createdAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapPracticeBattleEvent(row: MyPracticeBattleEventRowLike): MyPracticeBattleEvent {
    const kinds: readonly PracticeBattleEventKind[] = [
      'battle_started',
      'round_started',
      'energy_changed',
      'technique_used',
      'combatant_waited',
      'damage_applied',
      'barrier_changed',
      'health_changed',
      'status_changed',
      'battle_finished',
    ];
    if (!kinds.includes(row.kind as PracticeBattleEventKind)) {
      throw new Error(`Unsupported practice battle event kind: ${row.kind}`);
    }
    return Object.freeze({
      id: row.id,
      battleId: row.battleId as PracticeBattleId,
      sequence: row.sequence,
      kind: row.kind as PracticeBattleEventKind,
      round: row.round ?? null,
      eventJson: row.eventJson,
      occurredAt: row.occurredAt.toISOString(),
    });
  }

  #upsertPracticeBattleEvent(row: MyPracticeBattleEventRowLike): void {
    const event = this.#mapPracticeBattleEvent(row);
    this.#practiceBattleEvents = Object.freeze(
      [...this.#practiceBattleEvents.filter((candidate) => candidate.id !== event.id), event].sort(
        (left, right) =>
          left.battleId.localeCompare(right.battleId) || left.sequence - right.sequence,
      ),
    );
    this.#emitSnapshot();
  }

  #mapRichPracticeBattle(row: MyRichPracticeBattleRowLike): MyRichPracticeBattle {
    const winnerSides: readonly PracticeBattleWinnerSide[] = ['player', 'opponent'];
    const reasons: readonly PracticeBattleReason[] = [
      'combatant_defeated',
      'decision',
      'maximum_rounds',
    ];
    if (row.status !== 'completed') {
      throw new Error(`Unsupported rich practice battle status: ${row.status}`);
    }
    if (row.winnerSide && !winnerSides.includes(row.winnerSide as PracticeBattleWinnerSide)) {
      throw new Error(`Unsupported rich practice battle winner side: ${row.winnerSide}`);
    }
    if (!reasons.includes(row.reason as PracticeBattleReason)) {
      throw new Error(`Unsupported rich practice battle reason: ${row.reason}`);
    }
    return Object.freeze({
      id: row.id as RichPracticeBattleId,
      petId: row.petId.toString() as PetId,
      techniqueKey: row.techniqueKey,
      techniqueDisplayName: row.techniqueDisplayName,
      playerSpeciesKey: row.playerSpeciesKey,
      playerDisplayName: row.playerDisplayName,
      opponentDisplayName: row.opponentDisplayName,
      status: 'completed',
      winnerSide: (row.winnerSide as PracticeBattleWinnerSide | undefined) ?? null,
      reason: row.reason as PracticeBattleReason,
      roundsCompleted: row.roundsCompleted,
      eventCount: row.eventCount,
      randomRollsConsumed: row.randomRollsConsumed,
      playerMaximumHealth: row.playerMaximumHealth,
      playerFinalHealth: row.playerFinalHealth,
      playerFinalEnergy: row.playerFinalEnergy,
      playerFinalBarrier: row.playerFinalBarrier,
      opponentMaximumHealth: row.opponentMaximumHealth,
      opponentFinalHealth: row.opponentFinalHealth,
      opponentFinalEnergy: row.opponentFinalEnergy,
      opponentFinalBarrier: row.opponentFinalBarrier,
      contentRelease: row.contentRelease,
      rulesetVersion: row.rulesetVersion,
      createdAt: row.createdAt.toISOString(),
    });
  }

  #upsertRichPracticeBattle(row: MyRichPracticeBattleRowLike): void {
    const battle = this.#mapRichPracticeBattle(row);
    this.#richPracticeBattles = Object.freeze(
      [...this.#richPracticeBattles.filter((candidate) => candidate.id !== battle.id), battle].sort(
        (left, right) => right.createdAt.localeCompare(left.createdAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapRichPracticeBattleEvent(row: MyRichPracticeBattleEventRowLike): MyRichPracticeBattleEvent {
    const kinds: readonly RichPracticeBattleEventKind[] = [
      'battle_started',
      'round_started',
      'energy_changed',
      'technique_used',
      'combatant_waited',
      'damage_applied',
      'barrier_changed',
      'health_changed',
      'status_changed',
      'effect_roll',
      'conditional_checked',
      'modifier_changed',
      'field_changed',
      'reaction_triggered',
      'reaction_suppressed',
      'battle_finished',
    ];
    if (!kinds.includes(row.kind as RichPracticeBattleEventKind)) {
      throw new Error(`Unsupported rich practice battle event kind: ${row.kind}`);
    }
    return Object.freeze({
      id: row.id,
      battleId: row.battleId as RichPracticeBattleId,
      sequence: row.sequence,
      kind: row.kind as RichPracticeBattleEventKind,
      round: row.round ?? null,
      eventJson: row.eventJson,
      occurredAt: row.occurredAt.toISOString(),
    });
  }

  #upsertRichPracticeBattleEvent(row: MyRichPracticeBattleEventRowLike): void {
    const event = this.#mapRichPracticeBattleEvent(row);
    this.#richPracticeBattleEvents = Object.freeze(
      [
        ...this.#richPracticeBattleEvents.filter((candidate) => candidate.id !== event.id),
        event,
      ].sort(
        (left, right) =>
          left.battleId.localeCompare(right.battleId) || left.sequence - right.sequence,
      ),
    );
    this.#emitSnapshot();
  }

  #mapTeamBattle(row: MyTeamBattleRowLike): MyTeamBattle {
    const modes: readonly TeamBattleMode[] = ['pvp', 'pve'];
    const sides: readonly TeamBattleSide[] = ['alpha', 'beta'];
    const controllers: readonly TeamBattleController[] = ['player', 'computer'];
    const reasons: readonly TeamBattleReason[] = ['team_defeated', 'decision', 'maximum_rounds'];
    if (!modes.includes(row.mode as TeamBattleMode)) {
      throw new Error(`Unsupported team battle mode: ${row.mode}`);
    }
    if (row.status !== 'completed') {
      throw new Error(`Unsupported team battle status: ${row.status}`);
    }
    if (row.winnerSide && !sides.includes(row.winnerSide as TeamBattleSide)) {
      throw new Error(`Unsupported team battle winner side: ${row.winnerSide}`);
    }
    if (!reasons.includes(row.reason as TeamBattleReason)) {
      throw new Error(`Unsupported team battle reason: ${row.reason}`);
    }
    if (
      !controllers.includes(row.alphaController as TeamBattleController) ||
      !controllers.includes(row.betaController as TeamBattleController)
    ) {
      throw new Error('Unsupported team battle controller');
    }
    return Object.freeze({
      id: row.id as TeamBattleId,
      mode: row.mode as TeamBattleMode,
      encounterKey: row.encounterKey,
      encounterDisplayName: row.encounterDisplayName,
      status: 'completed',
      winnerSide: (row.winnerSide as TeamBattleSide | undefined) ?? null,
      reason: row.reason as TeamBattleReason,
      roundsCompleted: row.roundsCompleted,
      eventCount: row.eventCount,
      randomRollsConsumed: row.randomRollsConsumed,
      alphaController: row.alphaController as TeamBattleController,
      alphaOwnerId: row.alphaOwnerId,
      betaController: row.betaController as TeamBattleController,
      betaOwnerId: row.betaOwnerId,
      alphaCombatantCount: row.alphaCombatantCount,
      betaCombatantCount: row.betaCombatantCount,
      contentRelease: row.contentRelease,
      rulesetVersion: row.rulesetVersion,
      createdAt: row.createdAt.toISOString(),
    });
  }

  #upsertTeamBattle(row: MyTeamBattleRowLike): void {
    const battle = this.#mapTeamBattle(row);
    this.#teamBattles = Object.freeze(
      [...this.#teamBattles.filter((candidate) => candidate.id !== battle.id), battle].sort(
        (left, right) => right.createdAt.localeCompare(left.createdAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapTeamBattleChallenge(row: MyTeamBattleChallengeRowLike): MyTeamBattleChallenge {
    const directions: readonly TeamBattleChallengeDirection[] = ['incoming', 'outgoing'];
    const statuses: readonly TeamBattleChallengeStatus[] = [
      'offered',
      'declined',
      'cancelled',
      'resolved',
      'expired',
    ];
    if (!directions.includes(row.direction as TeamBattleChallengeDirection)) {
      throw new Error(`Unsupported team challenge direction: ${row.direction}`);
    }
    if (!statuses.includes(row.status as TeamBattleChallengeStatus)) {
      throw new Error(`Unsupported team challenge status: ${row.status}`);
    }
    return Object.freeze({
      id: row.id,
      direction: row.direction as TeamBattleChallengeDirection,
      challengerUsername: row.challengerUsername,
      challengerDisplayName: row.challengerDisplayName,
      opponentUsername: row.opponentUsername,
      opponentDisplayName: row.opponentDisplayName,
      status: row.status as TeamBattleChallengeStatus,
      challengerCombatantCount: row.challengerCombatantCount,
      opponentCombatantCount: row.opponentCombatantCount,
      battleId: row.battleId ? (row.battleId as TeamBattleId) : null,
      createdAt: row.createdAt.toISOString(),
      expiresAt: row.expiresAt.toISOString(),
      respondedAt: row.respondedAt?.toISOString() ?? null,
      canAccept: row.canAccept,
      canDecline: row.canDecline,
      canCancel: row.canCancel,
    });
  }

  #upsertTeamBattleChallenge(row: MyTeamBattleChallengeRowLike): void {
    const challenge = this.#mapTeamBattleChallenge(row);
    this.#teamBattleChallenges = Object.freeze(
      [
        ...this.#teamBattleChallenges.filter((candidate) => candidate.id !== challenge.id),
        challenge,
      ].sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
    );
    this.#emitSnapshot();
  }

  #mapTeamBattleCombatant(row: MyTeamBattleCombatantRowLike): MyTeamBattleCombatant {
    const sides: readonly TeamBattleSide[] = ['alpha', 'beta'];
    const controllers: readonly TeamBattleController[] = ['player', 'computer'];
    if (!sides.includes(row.side as TeamBattleSide)) {
      throw new Error(`Unsupported team battle side: ${row.side}`);
    }
    if (!controllers.includes(row.controller as TeamBattleController)) {
      throw new Error(`Unsupported team battle controller: ${row.controller}`);
    }
    return Object.freeze({
      id: row.id,
      battleId: row.battleId as TeamBattleId,
      side: row.side as TeamBattleSide,
      controller: row.controller as TeamBattleController,
      ownerId: row.ownerId,
      combatantId: row.combatantId,
      petId: row.petId ? (row.petId.toString() as PetId) : null,
      speciesKey: row.speciesKey,
      displayName: row.displayName,
      ordinal: row.ordinal,
      maximumHealth: row.maximumHealth,
      finalHealth: row.finalHealth,
      finalEnergy: row.finalEnergy,
      finalBarrier: row.finalBarrier,
      defeated: row.defeated,
    });
  }

  #upsertTeamBattleCombatant(row: MyTeamBattleCombatantRowLike): void {
    const combatant = this.#mapTeamBattleCombatant(row);
    this.#teamBattleCombatants = Object.freeze(
      [
        ...this.#teamBattleCombatants.filter((candidate) => candidate.id !== combatant.id),
        combatant,
      ].sort(
        (left, right) =>
          left.battleId.localeCompare(right.battleId) ||
          left.side.localeCompare(right.side) ||
          left.ordinal - right.ordinal ||
          left.combatantId.localeCompare(right.combatantId),
      ),
    );
    this.#emitSnapshot();
  }

  #mapTeamBattleEvent(row: MyTeamBattleEventRowLike): MyTeamBattleEvent {
    const kinds: readonly TeamBattleEventKind[] = [
      'battle_started',
      'round_started',
      'energy_changed',
      'combatant_moved',
      'movement_replanned',
      'movement_interrupted',
      'forced_movement_applied',
      'collision_damage_applied',
      'terrain_created',
      'terrain_damaged',
      'terrain_repaired',
      'terrain_reinforced',
      'field_effect_applied',
      'terrain_removed',
      'cast_started',
      'cast_interrupted',
      'projectile_launched',
      'projectile_travelled',
      'projectile_collided',
      'projectile_impacted',
      'combatant_waited',
      'technique_used',
      'recovery_completed',
      'target_roll',
      'status_roll',
      'damage_applied',
      'health_changed',
      'barrier_changed',
      'status_changed',
      'combatant_defeated',
      'battle_finished',
    ];
    if (!kinds.includes(row.kind as TeamBattleEventKind)) {
      throw new Error(`Unsupported team battle event kind: ${row.kind}`);
    }
    return Object.freeze({
      id: row.id,
      battleId: row.battleId as TeamBattleId,
      sequence: row.sequence,
      kind: row.kind as TeamBattleEventKind,
      round: row.round ?? null,
      eventJson: row.eventJson,
      occurredAt: row.occurredAt.toISOString(),
    });
  }

  #upsertTeamBattleEvent(row: MyTeamBattleEventRowLike): void {
    const event = this.#mapTeamBattleEvent(row);
    this.#teamBattleEvents = Object.freeze(
      [...this.#teamBattleEvents.filter((candidate) => candidate.id !== event.id), event].sort(
        (left, right) =>
          left.battleId.localeCompare(right.battleId) || left.sequence - right.sequence,
      ),
    );
    this.#emitSnapshot();
  }

  #mapDungeonOption(row: MyDungeonOptionRowLike): MyDungeonOption {
    const rebuildReadyAt = row.rebuildReadyAt?.toISOString() ?? null;
    const rebuildExpired = rebuildReadyAt !== null && Date.parse(rebuildReadyAt) <= Date.now();
    const status = rebuildExpired && row.status === 'rebuilding' ? 'ready' : row.status;
    return Object.freeze({
      dungeonKey: row.dungeonKey,
      regionKey: row.regionKey,
      displayName: row.displayName,
      subtitle: row.subtitle,
      summary: row.summary,
      difficulty: row.difficulty as MyDungeonOption['difficulty'],
      totalFloors: row.totalFloors,
      nextFloorOrdinal: row.nextFloorOrdinal,
      highestFloorCompleted: row.highestFloorCompleted,
      attemptNumber: row.attemptNumber,
      clearCount: row.clearCount,
      firstClearCompleted: row.firstClearCompleted,
      status: status as MyDungeonOption['status'],
      unlocked: row.unlocked,
      canEnter: row.unlocked && (row.canEnter || rebuildExpired),
      lockedReason: row.lockedReason ?? null,
      rebuildReadyAt: rebuildExpired ? null : rebuildReadyAt,
      rebuildSeconds: row.rebuildSeconds,
      lastBattleId: row.lastBattleId ? (row.lastBattleId as TeamBattleId) : null,
      nextReward: Object.freeze({
        currency: row.rewardCurrency,
        partnerExperience: row.rewardPartnerExperience,
        organicMatter: row.rewardOrganicMatter,
        mineralFragments: row.rewardMineralFragments,
        salvagedComponents: row.rewardSalvagedComponents,
        medicinalSamples: row.rewardMedicinalSamples,
        livingCultures: row.rewardLivingCultures,
        anomalousResidue: row.rewardAnomalousResidue,
      }),
    });
  }

  #upsertDungeonOption(row: MyDungeonOptionRowLike): void {
    const option = this.#mapDungeonOption(row);
    this.#dungeonOptions = Object.freeze(
      [
        ...this.#dungeonOptions.filter((candidate) => candidate.dungeonKey !== option.dungeonKey),
        option,
      ].sort((left, right) => left.dungeonKey.localeCompare(right.dungeonKey)),
    );
    this.#emitSnapshot();
  }

  #mapDungeonFloor(row: MyDungeonFloorRowLike): MyDungeonFloor {
    let enemies: MyDungeonFloor['enemies'];
    try {
      const parsed = JSON.parse(row.enemyRosterJson) as MyDungeonFloor['enemies'];
      enemies = Object.freeze(
        parsed.map((enemy) =>
          Object.freeze({ ...enemy, techniqueKeys: Object.freeze([...enemy.techniqueKeys]) }),
        ),
      );
    } catch {
      enemies = Object.freeze([]);
    }
    return Object.freeze({
      id: row.id,
      dungeonKey: row.dungeonKey,
      floorOrdinal: row.floorOrdinal,
      displayName: row.displayName,
      summary: row.summary,
      formatLabel: row.formatLabel,
      playerCombatantCount: row.playerCombatantCount,
      enemyCombatantCount: row.enemyCombatantCount,
      current: row.current,
      completedInAttempt: row.completedInAttempt,
      enemies,
    });
  }

  #upsertDungeonFloor(row: MyDungeonFloorRowLike): void {
    const floor = this.#mapDungeonFloor(row);
    this.#dungeonFloors = Object.freeze(
      [...this.#dungeonFloors.filter((candidate) => candidate.id !== floor.id), floor].sort(
        (left, right) =>
          left.dungeonKey.localeCompare(right.dungeonKey) || left.floorOrdinal - right.floorOrdinal,
      ),
    );
    this.#emitSnapshot();
  }

  #mapDungeonFloorResult(row: MyDungeonFloorResultRowLike): MyDungeonFloorResult {
    return Object.freeze({
      id: row.id,
      dungeonKey: row.dungeonKey,
      dungeonDisplayName: row.dungeonDisplayName,
      attemptNumber: row.attemptNumber,
      floorOrdinal: row.floorOrdinal,
      floorDisplayName: row.floorDisplayName,
      battleId: row.battleId as TeamBattleId,
      won: row.won,
      dungeonCompleted: row.dungeonCompleted,
      progressReset: row.progressReset,
      occurredAt: row.occurredAt.toISOString(),
    });
  }

  #upsertDungeonFloorResult(row: MyDungeonFloorResultRowLike): void {
    const result = this.#mapDungeonFloorResult(row);
    this.#dungeonFloorResults = Object.freeze(
      [...this.#dungeonFloorResults.filter((candidate) => candidate.id !== result.id), result].sort(
        (left, right) => right.occurredAt.localeCompare(left.occurredAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapRichTechniqueCatalogEntry(row: MyRichTechniqueCatalogRowLike): MyRichTechniqueCatalogEntry {
    const categories: readonly MyRichTechniqueCatalogEntry['category'][] = [
      'attack',
      'defence',
      'support',
      'control',
    ];
    const schools: readonly MyRichTechniqueCatalogEntry['school'][] = [
      'body',
      'ember',
      'current',
      'gale',
      'stone',
      'bloom',
      'venom',
      'resonance',
    ];
    const targets: readonly MyRichTechniqueCatalogEntry['targetPattern'][] = [
      'self',
      'single_enemy',
      'single_ally',
      'all_enemies',
      'all_party_allies',
      'all_allies',
      'all_combatants',
      'all_other_combatants',
      'battlefield',
    ];
    if (!categories.includes(row.category as MyRichTechniqueCatalogEntry['category'])) {
      throw new Error(`Unsupported rich technique category: ${row.category}`);
    }
    if (!schools.includes(row.school as MyRichTechniqueCatalogEntry['school'])) {
      throw new Error(`Unsupported rich technique school: ${row.school}`);
    }
    if (!targets.includes(row.targetPattern as MyRichTechniqueCatalogEntry['targetPattern'])) {
      throw new Error(`Unsupported rich technique target: ${row.targetPattern}`);
    }
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      techniqueKey: row.techniqueKey,
      displayName: row.displayName,
      summary: row.summary,
      school: row.school as MyRichTechniqueCatalogEntry['school'],
      category: row.category as MyRichTechniqueCatalogEntry['category'],
      targetPattern: row.targetPattern as MyRichTechniqueCatalogEntry['targetPattern'],
      energyCost: row.energyCost,
      accuracyBasisPoints: row.accuracyBasisPoints,
      cooldownRounds: row.cooldownRounds,
      power: row.power ?? null,
      barrierAmount: row.barrierAmount ?? null,
      statusKey: row.statusKey ?? null,
      statusDisplayName: row.statusDisplayName ?? null,
      statusChanceBasisPoints: row.statusChanceBasisPoints ?? null,
      contactReactionStatusKey: row.contactReactionStatusKey ?? null,
      contactReactionStatusDisplayName: row.contactReactionStatusDisplayName ?? null,
      contactReactionChanceBasisPoints: row.contactReactionChanceBasisPoints ?? null,
      compatible: row.compatible,
      known: row.known,
    });
  }

  #upsertRichTechniqueCatalogEntry(row: MyRichTechniqueCatalogRowLike): void {
    const technique = this.#mapRichTechniqueCatalogEntry(row);
    this.#richTechniqueCatalog = Object.freeze(
      [
        ...this.#richTechniqueCatalog.filter((candidate) => candidate.id !== technique.id),
        technique,
      ].sort((left, right) => left.techniqueKey.localeCompare(right.techniqueKey)),
    );
    this.#emitSnapshot();
  }

  #mapActivePartner(row: MyActivePartnerRowLike): MyActivePartner {
    if (row.status !== 'active') throw new Error(`Unsupported partner status: ${row.status}`);

    return Object.freeze({
      petId: row.petId.toString() as PetId,
      originEggId: row.originEggId.toString() as EggId,
      speciesKey: row.speciesKey,
      stage: row.stage,
      status: 'active',
      nickname: row.nickname ?? null,
      bornAt: row.bornAt.toISOString(),
      contentRelease: row.contentRelease,
      rulesetVersion: row.rulesetVersion,
      lastStateAt: row.lastStateAt.toISOString(),
      stateRevision: row.stateRevision,
      satiety: row.satiety,
      energy: row.energy,
      hygiene: row.hygiene,
      mood: row.mood,
      asleep: row.asleep,
      evolutionRouteKey: row.evolutionRouteKey ?? null,
      evolutionRequirementSetKey: row.evolutionRequirementSetKey ?? null,
      evolutionTargetSpeciesKey: row.evolutionTargetSpeciesKey ?? null,
      evolutionTargetDisplayName: row.evolutionTargetDisplayName ?? null,
      evolutionTargetStage: row.evolutionTargetStage ?? null,
      evolutionReadyAt: row.evolutionReadyAt?.toISOString() ?? null,
      evolutionReady: row.evolutionReady,
      evolutionHint: row.evolutionHint ?? null,
    });
  }

  #acceptPartner(row: MyActivePartnerRowLike): void {
    this.#activePartner = this.#mapActivePartner(row);
    this.#emitSnapshot();
  }

  #mapPartnerRestState(row: MyPartnerRestStateRowLike): MyPartnerRestState {
    const states: readonly PartnerRestState[] = ['awake', 'scheduled_rest', 'early_rest'];
    if (!states.includes(row.state as PartnerRestState)) {
      throw new Error(`Unsupported partner rest state: ${row.state}`);
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      state: row.state as PartnerRestState,
      asleep: row.asleep,
      stateEnteredAt: row.stateEnteredAt.toISOString(),
      sleepStartedAt: row.sleepStartedAt?.toISOString() ?? null,
      nextTransitionAt: row.nextTransitionAt.toISOString(),
      nextWakeAt: row.nextWakeAt.toISOString(),
      nextRestAt: row.nextRestAt.toISOString(),
      scheduleRevision: row.scheduleRevision,
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #upsertPartnerRestState(row: MyPartnerRestStateRowLike): void {
    const next = this.#mapPartnerRestState(row);
    this.#partnerRestStates = Object.freeze(
      [...this.#partnerRestStates.filter((state) => state.petId !== next.petId), next].sort(
        (left, right) => left.petId.localeCompare(right.petId),
      ),
    );
    this.#emitSnapshot();
  }

  #mapPartnerEvolutionClock(row: MyPartnerEvolutionClockRowLike): MyPartnerEvolutionClock {
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      formSequence: row.formSequence,
      sourceSpeciesKey: row.sourceSpeciesKey,
      sourceStage: row.sourceStage,
      state: row.state as MyPartnerEvolutionClock['state'],
      evolutionWindowAt: row.evolutionWindowAt?.toISOString() ?? null,
      remainingSeconds: row.remainingSeconds,
      paused: row.paused,
      naturalEvolutionAvailable: row.naturalEvolutionAvailable,
      automatic: row.automatic,
      publicHint: row.publicHint ?? null,
    });
  }

  #upsertPartnerEvolutionClock(row: MyPartnerEvolutionClockRowLike): void {
    const next = this.#mapPartnerEvolutionClock(row);
    this.#partnerEvolutionClocks = Object.freeze(
      [...this.#partnerEvolutionClocks.filter((clock) => clock.petId !== next.petId), next].sort(
        (left, right) => left.petId.localeCompare(right.petId),
      ),
    );
    this.#emitSnapshot();
  }

  #mapPartnerFormHistory(row: MyPartnerFormHistoryRowLike): PartnerFormHistoryEntry {
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      sequence: row.sequence,
      speciesKey: row.speciesKey,
      stage: row.stage,
      enteredAt: row.enteredAt.toISOString(),
      exitedAt: row.exitedAt?.toISOString() ?? null,
      enteredViaRouteKey: row.enteredViaRouteKey ?? null,
      requirementSetKey: row.requirementSetKey ?? null,
      contentRelease: row.contentRelease,
      rulesetVersion: row.rulesetVersion,
    });
  }

  #upsertPartnerFormHistory(row: MyPartnerFormHistoryRowLike): void {
    const next = this.#mapPartnerFormHistory(row);
    this.#partnerFormHistory = Object.freeze(
      [...this.#partnerFormHistory.filter((entry) => entry.id !== next.id), next].sort(
        (left, right) => left.sequence - right.sequence,
      ),
    );
    this.#emitSnapshot();
  }

  #mapChampionReadiness(row: MyChampionReadinessRowLike): MyChampionReadiness {
    if (row.targetStage !== 'Champion') {
      throw new Error(`Unsupported Champion readiness target stage: ${row.targetStage}`);
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      routeKey: row.routeKey,
      requirementSetKey: row.requirementSetKey,
      targetSpeciesKey: row.targetSpeciesKey,
      targetDisplayName: row.targetDisplayName,
      targetStage: 'Champion',
      ready: row.ready,
      resonanceReady: row.resonanceReady,
      maturityReadyAt: row.maturityReadyAt.toISOString(),
      recognizedHint: row.recognizedHint,
      observedHint: row.observedHint,
      currentLevel: row.currentLevel,
      requiredLevel: row.requiredLevel,
      practiceBattleCount: row.practiceBattleCount,
      requiredPracticeBattleCount: row.requiredPracticeBattleCount,
      guardianInterceptCount: row.guardianInterceptCount,
      requiredGuardianInterceptCount: row.requiredGuardianInterceptCount,
      healthReady: row.healthReady,
      fallbackRoute: row.fallbackRoute,
      instabilitySignalCount: row.instabilitySignalCount,
      requiredInstabilitySignalCount: row.requiredInstabilitySignalCount,
      higherPriorityRouteReady: row.higherPriorityRouteReady,
      recoverySignalReady: row.recoverySignalReady,
      specializedTrainingCount: row.specializedTrainingCount,
      requiredSpecializedTrainingCount: row.requiredSpecializedTrainingCount,
      environmentAffinityMilli: row.environmentAffinityMilli,
      requiredEnvironmentAffinityMilli: row.requiredEnvironmentAffinityMilli,
      identitySignalMilli: row.identitySignalMilli,
      requiredIdentitySignalMilli: row.requiredIdentitySignalMilli,
      careActionCount: row.careActionCount,
      requiredCareActionCount: row.requiredCareActionCount,
      careStateMilli: row.careStateMilli,
      requiredCareStateMilli: row.requiredCareStateMilli,
    });
  }

  #acceptChampionReadiness(row: MyChampionReadinessRowLike): void {
    this.#championReadiness = this.#mapChampionReadiness(row);
    this.#emitSnapshot();
  }

  #mapUltimateReadiness(row: MyUltimateReadinessRowLike): MyUltimateReadiness {
    if (row.targetStage !== 'Ultimate') {
      throw new Error(`Unsupported Ultimate readiness target stage: ${row.targetStage}`);
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      routeKey: row.routeKey,
      requirementSetKey: row.requirementSetKey,
      targetSpeciesKey: row.targetSpeciesKey,
      targetDisplayName: row.targetDisplayName,
      targetStage: 'Ultimate',
      ready: row.ready,
      resonanceReady: row.resonanceReady,
      maturityReadyAt: row.maturityReadyAt.toISOString(),
      recognizedHint: row.recognizedHint,
      observedHint: row.observedHint,
      currentLevel: row.currentLevel,
      requiredLevel: row.requiredLevel,
      practiceBattleCount: row.practiceBattleCount,
      requiredPracticeBattleCount: row.requiredPracticeBattleCount,
      perimeterCoordinationCount: row.perimeterCoordinationCount,
      requiredPerimeterCoordinationCount: row.requiredPerimeterCoordinationCount,
      routeMasteryTechniqueUseCount: row.routeMasteryTechniqueUseCount,
      requiredRouteMasteryTechniqueUseCount: row.requiredRouteMasteryTechniqueUseCount,
      settlementCorridorExposureCount: row.settlementCorridorExposureCount,
      requiredSettlementCorridorExposureCount: row.requiredSettlementCorridorExposureCount,
      bondMilli: row.bondMilli,
      requiredBondMilli: row.requiredBondMilli,
      healthReady: row.healthReady,
      inheritedTechniqueKey: row.inheritedTechniqueKey,
      inheritedTechniqueDisplayName: row.inheritedTechniqueDisplayName,
    });
  }

  #acceptUltimateReadiness(row: MyUltimateReadinessRowLike): void {
    this.#ultimateReadiness = this.#mapUltimateReadiness(row);
    this.#emitSnapshot();
  }

  #mapKernoxReadiness(row: MyKernoxReadinessRowLike): MyKernoxReadiness {
    if (row.targetStage !== 'Ultimate') {
      throw new Error(`Unsupported Kernox readiness target stage: ${row.targetStage}`);
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      routeKey: row.routeKey,
      requirementSetKey: row.requirementSetKey,
      targetSpeciesKey: row.targetSpeciesKey,
      targetDisplayName: row.targetDisplayName,
      targetStage: 'Ultimate',
      ready: row.ready,
      resonanceReady: row.resonanceReady,
      maturityReadyAt: row.maturityReadyAt.toISOString(),
      recognizedHint: row.recognizedHint,
      observedHint: row.observedHint,
      currentLevel: row.currentLevel,
      requiredLevel: row.requiredLevel,
      practiceBattleCount: row.practiceBattleCount,
      requiredPracticeBattleCount: row.requiredPracticeBattleCount,
      precisionReleaseCount: row.precisionReleaseCount,
      requiredPrecisionReleaseCount: row.requiredPrecisionReleaseCount,
      dualTechniqueBattleCount: row.dualTechniqueBattleCount,
      requiredDualTechniqueBattleCount: row.requiredDualTechniqueBattleCount,
      routeMasteryTechniqueUseCount: row.routeMasteryTechniqueUseCount,
      requiredRouteMasteryTechniqueUseCount: row.requiredRouteMasteryTechniqueUseCount,
      triCoreCalibrationCount: row.triCoreCalibrationCount,
      requiredTriCoreCalibrationCount: row.requiredTriCoreCalibrationCount,
      bondMilli: row.bondMilli,
      requiredBondMilli: row.requiredBondMilli,
      healthReady: row.healthReady,
      inheritedTechniqueKey: row.inheritedTechniqueKey,
      inheritedTechniqueDisplayName: row.inheritedTechniqueDisplayName,
    });
  }

  #acceptKernoxReadiness(row: MyKernoxReadinessRowLike): void {
    this.#kernoxReadiness = this.#mapKernoxReadiness(row);
    this.#emitSnapshot();
  }

  #mapHearthloomReadiness(row: MyHearthloomReadinessRowLike): MyHearthloomReadiness {
    if (row.targetStage !== 'Ultimate') {
      throw new Error(`Unsupported Hearthloom readiness target stage: ${row.targetStage}`);
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      routeKey: row.routeKey,
      requirementSetKey: row.requirementSetKey,
      targetSpeciesKey: row.targetSpeciesKey,
      targetDisplayName: row.targetDisplayName,
      targetStage: 'Ultimate',
      ready: row.ready,
      resonanceReady: row.resonanceReady,
      maturityReadyAt: row.maturityReadyAt.toISOString(),
      recognizedHint: row.recognizedHint,
      observedHint: row.observedHint,
      currentLevel: row.currentLevel,
      requiredLevel: row.requiredLevel,
      practiceBattleCount: row.practiceBattleCount,
      requiredPracticeBattleCount: row.requiredPracticeBattleCount,
      restorativeWeavingCount: row.restorativeWeavingCount,
      requiredRestorativeWeavingCount: row.requiredRestorativeWeavingCount,
      recoveryTechniqueUseCount: row.recoveryTechniqueUseCount,
      requiredRecoveryTechniqueUseCount: row.requiredRecoveryTechniqueUseCount,
      communityRepairProjectCount: row.communityRepairProjectCount,
      requiredCommunityRepairProjectCount: row.requiredCommunityRepairProjectCount,
      recoveredMemoryCount: row.recoveredMemoryCount,
      requiredRecoveredMemoryCount: row.requiredRecoveredMemoryCount,
      bondMilli: row.bondMilli,
      requiredBondMilli: row.requiredBondMilli,
      careStabilityMilli: row.careStabilityMilli,
      requiredCareStabilityMilli: row.requiredCareStabilityMilli,
      healthReady: row.healthReady,
    });
  }

  #acceptHearthloomReadiness(row: MyHearthloomReadinessRowLike): void {
    this.#hearthloomReadiness = this.#mapHearthloomReadiness(row);
    this.#emitSnapshot();
  }

  #mapEvolutionDecision(row: MyEvolutionDecisionRowLike): MyEvolutionDecision {
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      formSequence: row.formSequence,
      routeKey: row.routeKey,
      requirementSetKey: row.requirementSetKey,
      sourceSpeciesKey: row.sourceSpeciesKey,
      sourceStage: row.sourceStage,
      targetSpeciesKey: row.targetSpeciesKey,
      targetDisplayName: row.targetDisplayName,
      targetStage: row.targetStage,
      matchedSignalCount: row.matchedSignalCount,
      occurredAt: row.occurredAt.toISOString(),
    });
  }

  #upsertEvolutionDecision(row: MyEvolutionDecisionRowLike): void {
    const decision = this.#mapEvolutionDecision(row);
    this.#evolutionDecisions = Object.freeze(
      [
        ...this.#evolutionDecisions.filter((candidate) => candidate.id !== decision.id),
        decision,
      ].sort((left, right) => left.occurredAt.localeCompare(right.occurredAt)),
    );
    this.#emitSnapshot();
  }

  #mapCareEvidenceSummary(row: MyCareEvidenceSummaryRowLike): MyCareEvidenceSummary {
    const allowedKinds: readonly CareEvidenceKind[] = ['feed', 'train', 'clean', 'sleep', 'wake'];
    if (row.lastActionKind && !allowedKinds.includes(row.lastActionKind as CareEvidenceKind)) {
      throw new Error(`Unsupported care evidence kind: ${row.lastActionKind}`);
    }

    return Object.freeze({
      petId: row.petId.toString() as PetId,
      currentFormSequence: row.currentFormSequence,
      lifetimeActionCount: row.lifetimeActionCount,
      currentFormActionCount: row.currentFormActionCount,
      currentFormFeedCount: row.currentFormFeedCount,
      currentFormTrainingCount: row.currentFormTrainingCount,
      currentFormCleaningCount: row.currentFormCleaningCount,
      currentFormSleepCount: row.currentFormSleepCount,
      currentFormWakeCount: row.currentFormWakeCount,
      currentFormDistinctActionCount: row.currentFormDistinctActionCount,
      lastActionKind: (row.lastActionKind as CareEvidenceKind | undefined) ?? null,
      lastActionKey: row.lastActionKey ?? null,
      lastActionAt: row.lastActionAt?.toISOString() ?? null,
    });
  }

  #acceptCareEvidenceSummary(row: MyCareEvidenceSummaryRowLike): void {
    this.#careEvidenceSummary = this.#mapCareEvidenceSummary(row);
    this.#emitSnapshot();
  }

  #mapTrainingSession(row: MyTrainingSessionRowLike): MyTrainingSession {
    const allowedIntensities: readonly TrainingIntensity[] = ['calm', 'normal', 'extreme'];
    const allowedMotionPatterns: readonly TrainingMotionPattern[] = [
      'drift',
      'crossing',
      'pulse',
      'orbit',
    ];
    const allowedStatuses: readonly TrainingSessionStatus[] = ['active', 'completed', 'expired'];
    const allowedGrades: readonly TrainingResultGrade[] = ['basic', 'good', 'excellent'];
    if (!allowedIntensities.includes(row.intensity as TrainingIntensity)) {
      throw new Error(`Unsupported training intensity: ${row.intensity}`);
    }
    if (!allowedStatuses.includes(row.status as TrainingSessionStatus)) {
      throw new Error(`Unsupported training session status: ${row.status}`);
    }
    if (!allowedMotionPatterns.includes(row.motionPattern as TrainingMotionPattern)) {
      throw new Error(`Unsupported training motion pattern: ${row.motionPattern}`);
    }
    if (row.grade && !allowedGrades.includes(row.grade as TrainingResultGrade)) {
      throw new Error(`Unsupported training result grade: ${row.grade}`);
    }
    return Object.freeze({
      id: row.id as TrainingSessionId,
      petId: row.petId.toString() as PetId,
      programKey: row.programKey,
      intensity: row.intensity as TrainingIntensity,
      status: row.status as TrainingSessionStatus,
      cycleDurationMilliseconds: row.cycleDurationMilliseconds,
      motionPattern: row.motionPattern as TrainingMotionPattern,
      motionPlan: parseTrainingMotionPlanJson(row.motionPlanJson),
      startedAt: row.startedAt.toISOString(),
      expiresAt: row.expiresAt.toISOString(),
      completedAt: row.completedAt?.toISOString() ?? null,
      stopElapsedMilliseconds: row.stopElapsedMilliseconds ?? null,
      stopPositionMilli: row.stopPositionMilli ?? null,
      scoreMilli: row.scoreMilli ?? null,
      grade: (row.grade as TrainingResultGrade | undefined) ?? null,
      progressUnits: row.progressUnits,
      riskChancePermille: row.riskChancePermille,
      conditionApplied: row.conditionApplied,
    });
  }

  #upsertTrainingSession(row: MyTrainingSessionRowLike): void {
    const next = this.#mapTrainingSession(row);
    this.#trainingSessions = Object.freeze(
      [...this.#trainingSessions.filter((session) => session.id !== next.id), next].sort(
        (left, right) => right.startedAt.localeCompare(left.startedAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapCareCall(row: MyCareCallRowLike): MyCareCall {
    const allowedStatuses: readonly CareCallStatus[] = [
      'scheduled',
      'offered',
      'resolved',
      'expired',
    ];
    const allowedResolutionKinds: readonly CareCallResolutionKind[] = [
      'feed',
      'train',
      'clean',
      'sleep',
      'wake',
      'environment',
    ];
    const allowedMistakeKinds: readonly CareMistakeKind[] = [
      'hunger',
      'exhaustion',
      'sleep_preparation',
    ];
    const allowedRepeatPolicies: readonly CareCallRepeatPolicy[] = [
      'none',
      'while_need_unresolved',
      'daily',
    ];
    const allowedSeverities: readonly MyCareCall['severity'][] = ['gentle', 'normal', 'urgent'];
    if (!allowedStatuses.includes(row.status as CareCallStatus)) {
      throw new Error(`Unsupported care-call status: ${row.status}`);
    }
    if (
      row.resolutionKind &&
      !allowedResolutionKinds.includes(row.resolutionKind as CareCallResolutionKind)
    ) {
      throw new Error(`Unsupported care-call resolution kind: ${row.resolutionKind}`);
    }
    if (row.mistakeKind && !allowedMistakeKinds.includes(row.mistakeKind as CareMistakeKind)) {
      throw new Error(`Unsupported care-mistake kind: ${row.mistakeKind}`);
    }
    if (!allowedRepeatPolicies.includes(row.repeatPolicy as CareCallRepeatPolicy)) {
      throw new Error(`Unsupported care-call repeat policy: ${row.repeatPolicy}`);
    }
    if (!allowedSeverities.includes(row.severity as MyCareCall['severity'])) {
      throw new Error(`Unsupported care-call severity: ${row.severity}`);
    }
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      callKey: row.callKey,
      definitionKey: row.definitionKey,
      status: row.status as CareCallStatus,
      displayName: row.displayName,
      summary: row.summary,
      severity: row.severity as MyCareCall['severity'],
      mistakeKind: (row.mistakeKind as CareMistakeKind | undefined) ?? null,
      repeatPolicy: row.repeatPolicy as CareCallRepeatPolicy,
      episodeNumber: row.episodeNumber,
      activeWindowStartedAt: row.activeWindowStartedAt?.toISOString() ?? null,
      availableAt: row.availableAt.toISOString(),
      graceDeadline: row.graceDeadline.toISOString(),
      resolvedAt: row.resolvedAt?.toISOString() ?? null,
      resolutionKind: (row.resolutionKind as CareCallResolutionKind | undefined) ?? null,
    });
  }

  #upsertCareCall(row: MyCareCallRowLike): void {
    const next = this.#mapCareCall(row);
    this.#careCalls = Object.freeze(
      [...this.#careCalls.filter((call) => call.id !== next.id), next].sort((left, right) =>
        left.availableAt.localeCompare(right.availableAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapPartnerBattleRecord(row: MyPartnerBattleRecordRowLike): MyPartnerBattleRecord {
    const allowedBands: readonly MyPartnerBattleRecord['higherEvolutionBand'][] = [
      'insufficient_battles',
      'blocked',
      'possible',
      'elevated',
      'guaranteed',
    ];
    if (
      !allowedBands.includes(
        row.higherEvolutionBand as MyPartnerBattleRecord['higherEvolutionBand'],
      )
    ) {
      throw new Error(`Unsupported higher-evolution battle band: ${row.higherEvolutionBand}`);
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      formSequence: row.formSequence,
      currentFormBattles: row.currentFormBattles,
      currentFormWins: row.currentFormWins,
      currentFormLosses: row.currentFormLosses,
      currentFormDraws: row.currentFormDraws,
      lifetimeBattles: row.lifetimeBattles,
      lifetimeWins: row.lifetimeWins,
      lifetimeLosses: row.lifetimeLosses,
      lifetimeDraws: row.lifetimeDraws,
      lifetimeWinRatioPermille: row.lifetimeWinRatioPermille,
      minimumCurrentFormBattles: row.minimumCurrentFormBattles,
      currentFormBattlesReady: row.currentFormBattlesReady,
      higherEvolutionBand: row.higherEvolutionBand as MyPartnerBattleRecord['higherEvolutionBand'],
      higherEvolutionChancePermille: row.higherEvolutionChancePermille,
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #acceptPartnerBattleRecord(row: MyPartnerBattleRecordRowLike): void {
    this.#partnerBattleRecord = this.#mapPartnerBattleRecord(row);
    this.#emitSnapshot();
  }

  #mapPartnerVPetStatus(row: MyPartnerVPetStatusRowLike): MyPartnerVPetStatus {
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      formSequence: row.formSequence,
      conditionHearts: row.conditionHearts,
      maximumConditionHearts: row.maximumConditionHearts,
      careMistakes: row.careMistakes,
      hungerMistakes: row.hungerMistakes,
      exhaustionMistakes: row.exhaustionMistakes,
      sleepPreparationMistakes: row.sleepPreparationMistakes,
      consecutiveMistakes: row.consecutiveMistakes,
      longestMistakeStreak: row.longestMistakeStreak,
      successfulResponsesSinceLastMistake: row.successfulResponsesSinceLastMistake,
      recoveryAfterMistakeCount: row.recoveryAfterMistakeCount,
      stableCareStartedAt: row.stableCareStartedAt.toISOString(),
      completedTrainings: row.completedTrainings,
      effortHearts: row.effortHearts,
      maximumEffortHearts: row.maximumEffortHearts,
      trainingsPerEffortHeart: row.trainingsPerEffortHeart,
      trainingsUntilNextEffortHeart: row.trainingsUntilNextEffortHeart,
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #acceptPartnerVPetStatus(row: MyPartnerVPetStatusRowLike): void {
    this.#partnerVPetStatus = this.#mapPartnerVPetStatus(row);
    this.#emitSnapshot();
  }

  #mapCareMistakeEvent(row: MyCareMistakeEventRowLike): MyCareMistakeEvent {
    const allowedMistakeKinds: readonly CareMistakeKind[] = [
      'hunger',
      'exhaustion',
      'sleep_preparation',
    ];
    const allowedSeverities: readonly MyCareMistakeEvent['severity'][] = [
      'gentle',
      'normal',
      'urgent',
    ];
    if (!allowedMistakeKinds.includes(row.mistakeKind as CareMistakeKind)) {
      throw new Error(`Unsupported care-mistake kind: ${row.mistakeKind}`);
    }
    if (!allowedSeverities.includes(row.severity as MyCareMistakeEvent['severity'])) {
      throw new Error(`Unsupported care-mistake severity: ${row.severity}`);
    }
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      callId: row.callId,
      callKey: row.callKey,
      mistakeKind: row.mistakeKind as CareMistakeKind,
      severity: row.severity as MyCareMistakeEvent['severity'],
      needValueAtExpiry: row.needValueAtExpiry,
      conditionHeartsBefore: row.conditionHeartsBefore,
      conditionHeartsAfter: row.conditionHeartsAfter,
      totalMistakesAfter: row.totalMistakesAfter,
      consecutiveMistakesAfter: row.consecutiveMistakesAfter,
      occurredAt: row.occurredAt.toISOString(),
    });
  }

  #upsertCareMistakeEvent(row: MyCareMistakeEventRowLike): void {
    const next = this.#mapCareMistakeEvent(row);
    this.#careMistakeEvents = Object.freeze(
      [...this.#careMistakeEvents.filter((event) => event.id !== next.id), next].sort(
        (left, right) => left.occurredAt.localeCompare(right.occurredAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapPollenCinderlynReadiness(row: MyPollenCinderlynReadinessRowLike): MyPollenCinderlynReadiness {
    const allowedStates: readonly CinderlynResonanceState[] = ['forming', 'responding', 'ready'];
    if (!allowedStates.includes(row.resonanceState as CinderlynResonanceState)) {
      throw new Error(`Unsupported Cinderlyn resonance state: ${row.resonanceState}`);
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      routeKey: row.routeKey,
      requirementSetKey: row.requirementSetKey,
      targetSpeciesKey: row.targetSpeciesKey,
      targetDisplayName: row.targetDisplayName,
      targetStage: row.targetStage,
      resonanceState: row.resonanceState as CinderlynResonanceState,
      resonanceReady: row.resonanceReady,
      maturityReadyAt: row.maturityReadyAt.toISOString(),
      recognizedHint: row.recognizedHint,
      resolvedCareCalls: row.resolvedCareCalls,
      totalCareCalls: row.totalCareCalls,
    });
  }

  #acceptPollenCinderlynReadiness(row: MyPollenCinderlynReadinessRowLike): void {
    this.#pollenCinderlynReadiness = this.#mapPollenCinderlynReadiness(row);
    this.#emitSnapshot();
  }

  #mapPollenRookieRoute(row: MyPollenRookieRouteRowLike): MyPollenRookieRoute {
    const allowedStates: readonly RookieRouteResonanceState[] = ['forming', 'responding', 'ready'];
    if (!allowedStates.includes(row.resonanceState as RookieRouteResonanceState)) {
      throw new Error(`Unsupported Rookie route resonance state: ${row.resonanceState}`);
    }
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      routeKey: row.routeKey,
      requirementSetKey: row.requirementSetKey,
      targetSpeciesKey: row.targetSpeciesKey,
      targetDisplayName: row.targetDisplayName,
      targetStage: row.targetStage,
      resonanceState: row.resonanceState as RookieRouteResonanceState,
      resonanceReady: row.resonanceReady,
      selected: row.selected,
      maturityReadyAt: row.maturityReadyAt.toISOString(),
      recognizedHint: row.recognizedHint,
    });
  }

  #upsertPollenRookieRoute(row: MyPollenRookieRouteRowLike): void {
    const next = this.#mapPollenRookieRoute(row);
    this.#pollenRookieRoutes = Object.freeze(
      [...this.#pollenRookieRoutes.filter((route) => route.id !== next.id), next].sort(
        (left, right) => left.routeKey.localeCompare(right.routeKey),
      ),
    );
    this.#emitSnapshot();
  }

  #mapPartnerBond(row: MyPartnerBondRowLike): MyPartnerBond {
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      experience: row.experience,
      levelKey: row.levelKey,
      levelDisplayName: row.levelDisplayName,
      normalizedLevel: row.normalizedLevel,
      nextLevelKey: row.nextLevelKey ?? null,
      nextLevelDisplayName: row.nextLevelDisplayName ?? null,
      nextLevelMinimumExperience: row.nextLevelMinimumExperience ?? null,
      experienceIntoLevel: row.experienceIntoLevel,
      experienceForNextLevel: row.experienceForNextLevel ?? null,
      lastEventKey: row.lastEventKey ?? null,
      lastEventAt: row.lastEventAt?.toISOString() ?? null,
      updatedAt: row.updatedAt.toISOString(),
      contentRelease: row.contentRelease,
      rulesetVersion: row.rulesetVersion,
    });
  }

  #acceptPartnerBond(row: MyPartnerBondRowLike): void {
    this.#partnerBond = this.#mapPartnerBond(row);
    this.#emitSnapshot();
  }

  #mapPartnerPersonality(row: MyPartnerPersonalityRowLike): MyPartnerPersonality {
    const allowedStates: readonly PersonalityDevelopmentState[] = ['forming', 'emerging', 'stable'];
    if (!allowedStates.includes(row.developmentState as PersonalityDevelopmentState)) {
      throw new Error(`Unsupported personality development state: ${row.developmentState}`);
    }

    return Object.freeze({
      petId: row.petId.toString() as PetId,
      developmentState: row.developmentState as PersonalityDevelopmentState,
      eventCount: row.eventCount,
      primaryLabelKey: row.primaryLabelKey ?? null,
      primaryDisplayName: row.primaryDisplayName ?? null,
      secondaryLabelKey: row.secondaryLabelKey ?? null,
      secondaryDisplayName: row.secondaryDisplayName ?? null,
      lastImpulseKey: row.lastImpulseKey ?? null,
      lastImpulseDisplayName: row.lastImpulseDisplayName ?? null,
      lastActionKey: row.lastActionKey ?? null,
      lastImpulseAt: row.lastImpulseAt?.toISOString() ?? null,
      updatedAt: row.updatedAt.toISOString(),
      contentRelease: row.contentRelease,
      rulesetVersion: row.rulesetVersion,
    });
  }

  #acceptPartnerPersonality(row: MyPartnerPersonalityRowLike): void {
    this.#partnerPersonality = this.#mapPartnerPersonality(row);
    this.#emitSnapshot();
  }

  #mapPartnerEnvironment(row: MyPartnerEnvironmentRowLike): MyPartnerEnvironment {
    const allowedStates: readonly EnvironmentDevelopmentState[] = ['forming', 'emerging', 'stable'];
    if (!allowedStates.includes(row.developmentState as EnvironmentDevelopmentState)) {
      throw new Error(`Unsupported environment development state: ${row.developmentState}`);
    }

    return Object.freeze({
      petId: row.petId.toString() as PetId,
      stateRevision: row.stateRevision,
      developmentState: row.developmentState as EnvironmentDevelopmentState,
      eventCount: row.eventCount,
      primaryAffinityKey: row.primaryAffinityKey ?? null,
      primaryDisplayName: row.primaryDisplayName ?? null,
      secondaryAffinityKey: row.secondaryAffinityKey ?? null,
      secondaryDisplayName: row.secondaryDisplayName ?? null,
      lastExposureKey: row.lastExposureKey ?? null,
      lastExposureDisplayName: row.lastExposureDisplayName ?? null,
      lastExposureAt: row.lastExposureAt?.toISOString() ?? null,
      updatedAt: row.updatedAt.toISOString(),
      contentRelease: row.contentRelease,
      rulesetVersion: row.rulesetVersion,
    });
  }

  #acceptPartnerEnvironment(row: MyPartnerEnvironmentRowLike): void {
    this.#partnerEnvironment = this.#mapPartnerEnvironment(row);
    this.#emitSnapshot();
  }

  #mapPartnerTerrarium(row: MyPartnerTerrariumRowLike): MyPartnerTerrarium {
    const allowedComfortStates: readonly TerrariumComfortState[] = [
      'thriving',
      'comfortable',
      'unsettled',
      'distressed',
    ];
    if (!allowedComfortStates.includes(row.comfortState as TerrariumComfortState)) {
      throw new Error(`Unsupported terrarium comfort state: ${row.comfortState}`);
    }
    if (row.partnerStatus !== 'active' && row.partnerStatus !== 'resting') {
      throw new Error(`Unsupported terrarium partner status: ${row.partnerStatus}`);
    }
    if (!TERRARIUM_BACKGROUND_KEYS.includes(row.backgroundKey as TerrariumBackgroundKey)) {
      throw new Error(`Unsupported terrarium background: ${row.backgroundKey}`);
    }
    const sanitationStates: readonly SanitationState[] = ['clean', 'watch', 'dirty', 'hazardous'];
    if (!sanitationStates.includes(row.sanitationState as SanitationState)) {
      throw new Error(`Unsupported sanitation state: ${row.sanitationState}`);
    }
    return Object.freeze({
      petId: row.petId.toString() as PetId,
      partnerStatus: row.partnerStatus,
      selected: row.selected,
      stateRevision: row.stateRevision,
      backgroundKey: row.backgroundKey as TerrariumBackgroundKey,
      preferenceKey: row.preferenceKey ?? null,
      preferenceDisplayName: row.preferenceDisplayName,
      temperatureControlKey: row.temperatureControlKey ?? null,
      temperatureControlDisplayName: row.temperatureControlDisplayName ?? null,
      humidityControlKey: row.humidityControlKey ?? null,
      humidityControlDisplayName: row.humidityControlDisplayName ?? null,
      lightingControlKey: row.lightingControlKey ?? null,
      lightingControlDisplayName: row.lightingControlDisplayName ?? null,
      waterControlKey: row.waterControlKey ?? null,
      waterControlDisplayName: row.waterControlDisplayName ?? null,
      installedDecorationCount: row.installedDecorationCount,
      temperature: row.temperature,
      humidity: row.humidity,
      light: row.light,
      water: row.water,
      comfortState: row.comfortState as TerrariumComfortState,
      comfortMilli: row.comfortMilli,
      biologicalAgeRateMilli: row.biologicalAgeRateMilli,
      effectsPaused: row.effectsPaused,
      sanitationState: row.sanitationState as SanitationState,
      activeWasteCount: row.activeWasteCount,
      freshWasteCount: row.freshWasteCount,
      staleWasteCount: row.staleWasteCount,
      decomposingWasteCount: row.decomposingWasteCount,
      overflowPressure: row.overflowPressure,
      hygieneDecayMultiplierMilli: row.hygieneDecayMultiplierMilli,
      sanitationMoodDecayPerHour: row.sanitationMoodDecayPerHour,
      needsCleaning: row.needsCleaning,
      nextWasteAt: row.nextWasteAt?.toISOString() ?? null,
      updatedAt: row.updatedAt.toISOString(),
      contentRelease: row.contentRelease,
      rulesetVersion: row.rulesetVersion,
    });
  }

  #upsertPartnerTerrarium(row: MyPartnerTerrariumRowLike): void {
    const next = this.#mapPartnerTerrarium(row);
    this.#partnerTerrariums = Object.freeze(
      [...this.#partnerTerrariums.filter((terrarium) => terrarium.petId !== next.petId), next].sort(
        (left, right) => left.petId.localeCompare(right.petId),
      ),
    );
    this.#emitSnapshot();
  }

  #mapPartnerWasteItem(row: MyPartnerWasteItemRowLike): MyPartnerWasteItem {
    const freshnessStates: readonly WasteFreshness[] = ['fresh', 'stale', 'decomposing'];
    if (!freshnessStates.includes(row.freshness as WasteFreshness)) {
      throw new Error(`Unsupported waste freshness: ${row.freshness}`);
    }
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      sequence: row.sequence,
      wasteKey: row.wasteKey,
      displayName: row.displayName,
      freshness: row.freshness as WasteFreshness,
      spawnedAt: row.spawnedAt.toISOString(),
      staleAt: row.staleAt.toISOString(),
      decomposingAt: row.decomposingAt.toISOString(),
      positionXMilli: row.positionXMilli,
      positionYMilli: row.positionYMilli,
      visualVariant: row.visualVariant,
    });
  }

  #upsertPartnerWasteItem(row: MyPartnerWasteItemRowLike): void {
    const next = this.#mapPartnerWasteItem(row);
    this.#partnerWasteItems = Object.freeze(
      [...this.#partnerWasteItems.filter((item) => item.id !== next.id), next].sort(
        (left, right) =>
          left.spawnedAt.localeCompare(right.spawnedAt) || left.id.localeCompare(right.id),
      ),
    );
    this.#emitSnapshot();
  }

  #mapSanitationCall(row: MySanitationCallRowLike): MySanitationCall {
    if (row.status !== 'offered' && row.status !== 'resolved') {
      throw new Error(`Unsupported sanitation call status: ${row.status}`);
    }
    if (row.canGenerateCareMistake) {
      throw new Error('Sanitation calls cannot generate care mistakes');
    }
    return Object.freeze({
      id: row.id,
      petId: row.petId.toString() as PetId,
      status: row.status,
      displayName: row.displayName,
      summary: row.summary,
      createdAt: row.createdAt.toISOString(),
      graceDeadline: row.graceDeadline.toISOString(),
      canGenerateCareMistake: false,
      resolvedAt: row.resolvedAt?.toISOString() ?? null,
    });
  }

  #upsertSanitationCall(row: MySanitationCallRowLike): void {
    const next = this.#mapSanitationCall(row);
    this.#sanitationCalls = Object.freeze(
      [...this.#sanitationCalls.filter((call) => call.id !== next.id), next].sort((left, right) =>
        left.createdAt.localeCompare(right.createdAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapRandomEvent(row: MyRandomEventRowLike): MyRandomEvent {
    const allowedShapes: readonly RandomEventInstanceShape[] = [
      'automatic',
      'choice',
      'timed_choice',
    ];
    const allowedStatuses: readonly RandomEventInstanceStatus[] = [
      'offered',
      'resolved',
      'expired',
    ];
    const allowedSources: readonly RandomEventResolutionSource[] = [
      'automatic',
      'player',
      'expiry_default',
    ];
    if (!allowedShapes.includes(row.shape as RandomEventInstanceShape)) {
      throw new Error(`Unsupported random-event shape: ${row.shape}`);
    }
    if (!allowedStatuses.includes(row.status as RandomEventInstanceStatus)) {
      throw new Error(`Unsupported random-event status: ${row.status}`);
    }
    if (
      row.resolutionSource &&
      !allowedSources.includes(row.resolutionSource as RandomEventResolutionSource)
    ) {
      throw new Error(`Unsupported random-event resolution source: ${row.resolutionSource}`);
    }

    return Object.freeze({
      id: row.id as RandomEventInstanceId,
      petId: row.petId.toString() as PetId,
      eventKey: row.eventKey,
      definitionVersion: row.definitionVersion,
      shape: row.shape as RandomEventInstanceShape,
      status: row.status as RandomEventInstanceStatus,
      displayName: row.displayName,
      summary: row.summary,
      offeredAt: row.offeredAt.toISOString(),
      responseDeadline: row.responseDeadline?.toISOString() ?? null,
      resolvedChoiceKey: row.resolvedChoiceKey ?? null,
      resolvedChoiceDisplayName: row.resolvedChoiceDisplayName ?? null,
      resolutionSource: (row.resolutionSource as RandomEventResolutionSource | undefined) ?? null,
      resolvedAt: row.resolvedAt?.toISOString() ?? null,
      canResolve: row.canResolve,
      canDismiss: row.canDismiss,
      contentRelease: row.contentRelease,
      rulesetVersion: row.rulesetVersion,
    });
  }

  #acceptRandomEvent(row: MyRandomEventRowLike): void {
    this.#randomEvent = this.#mapRandomEvent(row);
    this.#emitSnapshot();
  }

  #mapRandomEventChoice(row: MyRandomEventChoiceRowLike): MyRandomEventChoice {
    return Object.freeze({
      id: row.id,
      instanceId: row.instanceId as RandomEventInstanceId,
      choiceKey: row.choiceKey,
      displayName: row.displayName,
      summary: row.summary,
      ordinal: row.ordinal,
      isDefault: row.isDefault,
    });
  }

  #upsertRandomEventChoice(row: MyRandomEventChoiceRowLike): void {
    const next = this.#mapRandomEventChoice(row);
    this.#randomEventChoices = Object.freeze(
      [...this.#randomEventChoices.filter((choice) => choice.id !== next.id), next].sort(
        (left, right) => left.ordinal - right.ordinal,
      ),
    );
    this.#emitSnapshot();
  }

  #mapRandomEventOutcome(row: MyRandomEventOutcomeRowLike): MyRandomEventOutcome {
    const allowedOperators: readonly RandomEventOutcomeOperator[] = [
      'journal_observation',
      'research_clue',
      'care_delta',
      'personality_impulse',
      'bond_event',
      'environment_exposure',
      'evolution_evidence',
      'growth_timer_delta',
    ];
    if (!allowedOperators.includes(row.operator as RandomEventOutcomeOperator)) {
      throw new Error(`Unsupported random-event outcome operator: ${row.operator}`);
    }
    return Object.freeze({
      id: row.id,
      instanceId: row.instanceId as RandomEventInstanceId,
      operator: row.operator as RandomEventOutcomeOperator,
      stateDomain: row.stateDomain,
      publicSummary: row.publicSummary,
      stateRevisionAfter: row.stateRevisionAfter,
      appliedAt: row.appliedAt.toISOString(),
    });
  }

  #upsertRandomEventOutcome(row: MyRandomEventOutcomeRowLike): void {
    const next = this.#mapRandomEventOutcome(row);
    this.#randomEventOutcomes = Object.freeze(
      [...this.#randomEventOutcomes.filter((outcome) => outcome.id !== next.id), next].sort(
        (left, right) => left.appliedAt.localeCompare(right.appliedAt),
      ),
    );
    this.#emitSnapshot();
  }

  #mapEgg(row: MyEggRowLike): MyOwnedEgg {
    const allowedStatuses: readonly OwnedEggStatus[] = ['incubating', 'hatched'];
    if (!allowedStatuses.includes(row.status as OwnedEggStatus)) {
      throw new Error(`Unsupported Egg status: ${row.status}`);
    }

    return Object.freeze({
      eggId: row.eggId.toString() as EggId,
      starterKey: row.starterKey,
      eggKey: row.eggKey,
      targetSpeciesKey: row.targetSpeciesKey,
      requirementSetKey: row.requirementSetKey,
      contentRelease: row.contentRelease,
      rulesetVersion: row.rulesetVersion,
      status: row.status as OwnedEggStatus,
      incubationStartedAt: row.incubationStartedAt.toISOString(),
      readyAt: row.readyAt.toISOString(),
      acknowledgementCompletedAt: row.acknowledgementCompletedAt?.toISOString() ?? null,
      hatchedAt: row.hatchedAt?.toISOString() ?? null,
    });
  }

  #upsertEgg(row: MyEggRowLike): void {
    const next = this.#mapEgg(row);
    this.#eggs = Object.freeze([...this.#eggs.filter((egg) => egg.eggId !== next.eggId), next]);
    this.#emitSnapshot();
  }

  #mapPlayer(row: MyPlayerRowLike): MyPlayerProfile {
    const allowedStatuses: readonly PlayerStatus[] = ['active', 'restricted', 'disabled'];
    if (!allowedStatuses.includes(row.status as PlayerStatus)) {
      throw new Error(`Unsupported player status: ${row.status}`);
    }

    return Object.freeze({
      playerId: row.playerId.toString() as PlayerId,
      username: row.username,
      displayName: row.displayName,
      timezone: row.timezone,
      locale: row.locale,
      status: row.status as PlayerStatus,
      tutorialStep: row.tutorialStep,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #acceptPlayer(row: MyPlayerRowLike): void {
    this.#player = this.#mapPlayer(row);
    this.#emitSnapshot();
  }

  #mapDailyRoutine(row: MyDailyRoutineRowLike): MyDailyRoutine {
    return Object.freeze({
      playerId: row.playerId.toString() as PlayerId,
      timezone: row.timezone,
      wakeLocalMinute: row.wakeLocalMinute,
      wakeLocalTime: row.wakeLocalTime,
      activeDurationMinutes: row.activeDurationMinutes,
      restDurationMinutes: row.restDurationMinutes,
      pendingWakeLocalMinute: row.pendingWakeLocalMinute ?? null,
      pendingWakeLocalTime: row.pendingWakeLocalTime ?? null,
      pendingEffectiveAt: row.pendingEffectiveAt?.toISOString() ?? null,
      effectiveFrom: row.effectiveFrom.toISOString(),
      canChangeAt: row.canChangeAt.toISOString(),
      revision: row.revision,
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #acceptDailyRoutine(row: MyDailyRoutineRowLike): void {
    this.#dailyRoutine = this.#mapDailyRoutine(row);
    this.#emitSnapshot();
  }

  #acceptModuleInfo(row: {
    readonly moduleName: string;
    readonly moduleVersion: string;
    readonly schemaVersion: number;
    readonly pingCount: number;
    readonly lastPingRequestId: string;
  }): void {
    const moduleInfo = Object.freeze({
      moduleName: row.moduleName,
      moduleVersion: row.moduleVersion,
      schemaVersion: row.schemaVersion,
      pingCount: row.pingCount,
      lastPingRequestId: row.lastPingRequestId,
    });
    this.#moduleInfo = moduleInfo;
    const contract = checkFoundationContract(moduleInfo);
    this.#setState(contract.compatible ? 'ready' : 'schema-mismatch', contract.message);
  }

  #clearConnectTimeout(): void {
    if (this.#connectTimeout) {
      clearTimeout(this.#connectTimeout);
      this.#connectTimeout = null;
    }
  }

  #scheduleReconnect(): void {
    if (this.#manualDisconnect || this.#reconnectTimer) return;
    const delay = reconnectDelayMilliseconds(this.#reconnectAttempt);
    this.#reconnectAttempt += 1;
    this.#reconnectTimer = setTimeout(() => {
      this.#reconnectTimer = null;
      this.#openConnection(true);
    }, delay);
  }

  #setState(state: FoundationConnectionState, message: string | null): void {
    this.#state = state;
    this.#message = message;
    this.#emitSnapshot();
  }

  #emitSnapshot(): void {
    this.#listener(
      Object.freeze({
        state: this.#state,
        message: this.#message,
        identity: this.#identity,
        moduleInfo: this.#moduleInfo,
        player: this.#player,
        dailyRoutine: this.#dailyRoutine,
        eggs: this.#eggs,
        activePartner: this.#activePartner,
        ['restStates']: this.#partnerRestStates,
        partnerEvolutionClocks: this.#partnerEvolutionClocks,
        partnerFormHistory: this.#partnerFormHistory,
        championReadiness: this.#championReadiness,
        ultimateReadiness: this.#ultimateReadiness,
        kernoxReadiness: this.#kernoxReadiness,
        hearthloomReadiness: this.#hearthloomReadiness,
        evolutionDecisions: this.#evolutionDecisions,
        careEvidenceSummary: this.#careEvidenceSummary,
        trainingSessions: this.#trainingSessions,
        careCalls: this.#careCalls,
        careMistakeEvents: this.#careMistakeEvents,
        partnerBattleRecord: this.#partnerBattleRecord,
        partnerVPetStatus: this.#partnerVPetStatus,
        pollenCinderlynReadiness: this.#pollenCinderlynReadiness,
        pollenRookieRoutes: this.#pollenRookieRoutes,
        partnerBond: this.#partnerBond,
        partnerPersonality: this.#partnerPersonality,
        partnerEnvironment: this.#partnerEnvironment,
        partnerTerrariums: this.#partnerTerrariums,
        partnerWasteItems: this.#partnerWasteItems,
        sanitationCalls: this.#sanitationCalls,
        randomEvent: this.#randomEvent,
        randomEventChoices: this.#randomEventChoices,
        randomEventOutcomes: this.#randomEventOutcomes,
        practiceBattles: this.#practiceBattles,
        practiceBattleEvents: this.#practiceBattleEvents,
        richPracticeBattles: this.#richPracticeBattles,
        richPracticeBattleEvents: this.#richPracticeBattleEvents,
        richTechniqueCatalog: this.#richTechniqueCatalog,
        teamBattles: this.#teamBattles,
        teamBattleChallenges: this.#teamBattleChallenges,
        teamBattleCombatants: this.#teamBattleCombatants,
        teamBattleEvents: this.#teamBattleEvents,
        dungeonOptions: this.#dungeonOptions,
        dungeonFloors: this.#dungeonFloors,
        dungeonFloorResults: this.#dungeonFloorResults,
        practiceEncounters: this.#practiceEncounters,
        knownTechniques: this.#knownTechniques,
        techniqueLibrary: this.#techniqueLibrary,
        partnerTechniqueAvailability: this.#partnerTechniqueAvailability,
        combatLoadout: this.#combatLoadout,
        combatLoadoutStatus: this.#combatLoadoutStatus,
        partnerHealth: this.#partnerHealth,
        healthEvents: this.#healthEvents,
        healthCalls: this.#healthCalls,
        partnerInjuries: this.#partnerInjuries,
        injuryEvents: this.#injuryEvents,
        injuryCalls: this.#injuryCalls,
        permanentWounds: this.#permanentWounds,
        pvpInjuryRolls: this.#pvpInjuryRolls,
        partnerLifecycles: this.#partnerLifecycles,
        lifecycleEvents: this.#lifecycleEvents,
        legacyRecords: this.#legacyRecords,
        partnerProgression: this.#partnerProgression,
        progressionEvents: this.#progressionEvents,
        accountProgression: this.#accountProgression,
        accountProgressionEvents: this.#accountProgressionEvents,
        speciesResearch: this.#speciesResearch,
        researchClues: this.#researchClues,
        missionUnlocks: this.#missionUnlocks,
        achievements: this.#achievements,
        worldCalendar: this.#worldCalendar,
        worldRegionSeasons: this.#worldRegionSeasons,
        expeditionPreparationOptions: this.#expeditionPreparationOptions,
        expeditionRegionOptions: this.#expeditionRegionOptions,
        expeditionWeatherForecast: this.#expeditionWeatherForecast,
        expeditionRuns: this.#expeditionRuns,
        expeditionTimelineEvents: this.#expeditionTimelineEvents,
        expeditionWallet: this.#expeditionWallet,
        evolutionTreeNodes: this.#evolutionTreeNodes,
        evolutionTreeEdges: this.#evolutionTreeEdges,
        speciesJournal: this.#speciesJournal,
        techniqueJournal: this.#techniqueJournal,
        partnerArchive: this.#partnerArchive,
        partnerLibraryCapacity: this.#partnerLibraryCapacity,
        partnerLibrary: this.#partnerLibrary,
      }),
    );
  }
}
