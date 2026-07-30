import type {
  AcknowledgeEggInput,
  ChooseStarterEggInput,
  CommandId,
  HatchEggInput,
  MyActivePartner,
  MyCareCall,
  MyCareEvidenceSummary,
  MyChampionReadiness,
  MyCombatLoadout,
  MyCombatLoadoutStatus,
  MyEvolutionDecision,
  MyHearthloomReadiness,
  MyHealthCall,
  MyHealthEvent,
  MyLegacyRecord,
  MyLifecycleEvent,
  MyKnownTechnique,
  MyKernoxReadiness,
  MyPartnerBond,
  MyPartnerEnvironment,
  MyPartnerEvolutionClock,
  MyPartnerTerrarium,
  MyPartnerHealth,
  MyPartnerLibraryCapacity,
  MyPartnerLibraryEntry,
  MyPartnerLifecycle,
  MyPartnerProgression,
  MyPartnerTechniqueAvailability,
  MyPartnerArchiveEntry,
  MyPartnerPersonality,
  MyPartnerBattleRecord,
  MyPartnerVPetStatus,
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
  MyTechniqueJournalEntry,
  MyTechniqueLibraryEntry,
  MyTrainingSession,
  MyUltimateReadiness,
  MyRandomEvent,
  MyRandomEventChoice,
  MyRandomEventOutcome,
  PartnerFormHistoryEntry,
  MyPlayerProfile,
  MyOwnedEgg,
  MyPollenCinderlynReadiness,
  MyPollenRookieRoute,
  RegisterPlayerInput,
  TeamBattleTargetPreference,
  TerrariumBackgroundKey,
  TerrariumSlotKey,
  UpdatePlayerProfileInput,
} from '@digital-realms/contracts';
import { computed, ref, shallowRef } from 'vue';
import { defineStore } from 'pinia';

import type { WebEnvironment } from '../config/environment';
import {
  FoundationSpacetimeClient,
  type FoundationClientSnapshot,
} from '../services/spacetime/foundation-client';
import type { FoundationModuleInfo } from '../services/spacetime/foundation-contract';
import { createSpacetimeTokenStore } from '../services/spacetime/token-store';
import { useSystemStatusStore } from './system-status';

function createRequestId(): string {
  return `web-diagnostic-${crypto.randomUUID()}`;
}

export const useSpacetimeSessionStore = defineStore('spacetime-session', () => {
  const systemStatus = useSystemStatusStore();
  const state = ref<FoundationClientSnapshot['state']>('idle');
  const message = ref<string | null>(null);
  const identity = ref<string | null>(null);
  const moduleInfo = ref<FoundationModuleInfo | null>(null);
  const player = ref<MyPlayerProfile | null>(null);
  const eggs = ref<readonly MyOwnedEgg[]>(Object.freeze([]));
  const activePartner = ref<MyActivePartner | null>(null);
  const partnerEvolutionClocks = ref<readonly MyPartnerEvolutionClock[]>(Object.freeze([]));
  const partnerFormHistory = ref<readonly PartnerFormHistoryEntry[]>(Object.freeze([]));
  const championReadiness = ref<MyChampionReadiness | null>(null);
  const ultimateReadiness = ref<MyUltimateReadiness | null>(null);
  const kernoxReadiness = ref<MyKernoxReadiness | null>(null);
  const hearthloomReadiness = ref<MyHearthloomReadiness | null>(null);
  const evolutionDecisions = ref<readonly MyEvolutionDecision[]>(Object.freeze([]));
  const careEvidenceSummary = ref<MyCareEvidenceSummary | null>(null);
  const trainingSessions = ref<readonly MyTrainingSession[]>(Object.freeze([]));
  const careCalls = ref<readonly MyCareCall[]>(Object.freeze([]));
  const partnerBattleRecord = ref<MyPartnerBattleRecord | null>(null);
  const partnerVPetStatus = ref<MyPartnerVPetStatus | null>(null);
  const pollenCinderlynReadiness = ref<MyPollenCinderlynReadiness | null>(null);
  const pollenRookieRoutes = ref<readonly MyPollenRookieRoute[]>(Object.freeze([]));
  const partnerBond = ref<MyPartnerBond | null>(null);
  const partnerPersonality = ref<MyPartnerPersonality | null>(null);
  const partnerEnvironment = ref<MyPartnerEnvironment | null>(null);
  const partnerTerrariums = ref<readonly MyPartnerTerrarium[]>(Object.freeze([]));
  const randomEvent = ref<MyRandomEvent | null>(null);
  const randomEventChoices = ref<readonly MyRandomEventChoice[]>(Object.freeze([]));
  const randomEventOutcomes = ref<readonly MyRandomEventOutcome[]>(Object.freeze([]));
  const practiceBattles = ref<readonly MyPracticeBattle[]>(Object.freeze([]));
  const practiceBattleEvents = ref<readonly MyPracticeBattleEvent[]>(Object.freeze([]));
  const richPracticeBattles = ref<readonly MyRichPracticeBattle[]>(Object.freeze([]));
  const richPracticeBattleEvents = ref<readonly MyRichPracticeBattleEvent[]>(Object.freeze([]));
  const richTechniqueCatalog = ref<readonly MyRichTechniqueCatalogEntry[]>(Object.freeze([]));
  const teamBattles = ref<readonly MyTeamBattle[]>(Object.freeze([]));
  const teamBattleChallenges = ref<readonly MyTeamBattleChallenge[]>(Object.freeze([]));
  const teamBattleCombatants = ref<readonly MyTeamBattleCombatant[]>(Object.freeze([]));
  const teamBattleEvents = ref<readonly MyTeamBattleEvent[]>(Object.freeze([]));
  const practiceEncounters = ref<readonly MyPracticeEncounter[]>(Object.freeze([]));
  const knownTechniques = ref<readonly MyKnownTechnique[]>(Object.freeze([]));
  const techniqueLibrary = ref<readonly MyTechniqueLibraryEntry[]>(Object.freeze([]));
  const partnerTechniqueAvailability = ref<readonly MyPartnerTechniqueAvailability[]>(
    Object.freeze([]),
  );
  const combatLoadout = ref<MyCombatLoadout | null>(null);
  const combatLoadoutStatus = ref<MyCombatLoadoutStatus | null>(null);
  const partnerHealth = ref<MyPartnerHealth | null>(null);
  const healthEvents = ref<readonly MyHealthEvent[]>(Object.freeze([]));
  const healthCalls = ref<readonly MyHealthCall[]>(Object.freeze([]));
  const partnerLifecycles = ref<readonly MyPartnerLifecycle[]>(Object.freeze([]));
  const lifecycleEvents = ref<readonly MyLifecycleEvent[]>(Object.freeze([]));
  const legacyRecords = ref<readonly MyLegacyRecord[]>(Object.freeze([]));
  const partnerProgression = ref<MyPartnerProgression | null>(null);
  const progressionEvents = ref<readonly MyProgressionEvent[]>(Object.freeze([]));
  const speciesJournal = ref<readonly MySpeciesJournalEntry[]>(Object.freeze([]));
  const techniqueJournal = ref<readonly MyTechniqueJournalEntry[]>(Object.freeze([]));
  const partnerArchive = ref<readonly MyPartnerArchiveEntry[]>(Object.freeze([]));
  const partnerLibraryCapacity = ref<MyPartnerLibraryCapacity | null>(null);
  const partnerLibrary = ref<readonly MyPartnerLibraryEntry[]>(Object.freeze([]));
  const pendingRequestId = ref<string | null>(null);
  const profileCommandPending = ref(false);
  const eggCommandPending = ref(false);
  const careCommandPending = ref(false);
  const evolutionCommandPending = ref(false);
  const environmentCommandPending = ref(false);
  const randomEventCommandPending = ref(false);
  const practiceBattleCommandPending = ref(false);
  const richPracticeBattleCommandPending = ref(false);
  const teamBattleCommandPending = ref(false);
  const teamBattleChallengeCommandPending = ref(false);
  const combatLoadoutCommandPending = ref(false);
  const healthCommandPending = ref(false);
  const libraryCommandPending = ref(false);
  const mortalityCommandPending = ref(false);
  const client = shallowRef<FoundationSpacetimeClient | null>(null);

  const isReady = computed(() => state.value === 'ready');
  const isPinging = computed(() => pendingRequestId.value !== null);
  const activePartnerEvolutionClock = computed(() => {
    const petId = activePartner.value?.petId;
    if (!petId) return null;
    return partnerEvolutionClocks.value.find((clock) => clock.petId === petId) ?? null;
  });

  function acceptSnapshot(snapshot: FoundationClientSnapshot): void {
    state.value = snapshot.state;
    message.value = snapshot.message;
    identity.value = snapshot.identity;
    moduleInfo.value = snapshot.moduleInfo;
    player.value = snapshot.player;
    eggs.value = snapshot.eggs;
    activePartner.value = snapshot.activePartner;
    partnerEvolutionClocks.value = snapshot.partnerEvolutionClocks;
    partnerFormHistory.value = snapshot.partnerFormHistory;
    championReadiness.value = snapshot.championReadiness;
    ultimateReadiness.value = snapshot.ultimateReadiness;
    kernoxReadiness.value = snapshot.kernoxReadiness;
    hearthloomReadiness.value = snapshot.hearthloomReadiness;
    evolutionDecisions.value = snapshot.evolutionDecisions;
    careEvidenceSummary.value = snapshot.careEvidenceSummary;
    trainingSessions.value = snapshot.trainingSessions;
    careCalls.value = snapshot.careCalls;
    partnerBattleRecord.value = snapshot.partnerBattleRecord;
    partnerVPetStatus.value = snapshot.partnerVPetStatus;
    pollenCinderlynReadiness.value = snapshot.pollenCinderlynReadiness;
    pollenRookieRoutes.value = snapshot.pollenRookieRoutes;
    partnerBond.value = snapshot.partnerBond;
    partnerPersonality.value = snapshot.partnerPersonality;
    partnerEnvironment.value = snapshot.partnerEnvironment;
    partnerTerrariums.value = snapshot.partnerTerrariums;
    randomEvent.value = snapshot.randomEvent;
    randomEventChoices.value = snapshot.randomEventChoices;
    randomEventOutcomes.value = snapshot.randomEventOutcomes;
    practiceBattles.value = snapshot.practiceBattles;
    practiceBattleEvents.value = snapshot.practiceBattleEvents;
    richPracticeBattles.value = snapshot.richPracticeBattles;
    richPracticeBattleEvents.value = snapshot.richPracticeBattleEvents;
    richTechniqueCatalog.value = snapshot.richTechniqueCatalog;
    teamBattles.value = snapshot.teamBattles;
    teamBattleChallenges.value = snapshot.teamBattleChallenges;
    teamBattleCombatants.value = snapshot.teamBattleCombatants;
    teamBattleEvents.value = snapshot.teamBattleEvents;
    practiceEncounters.value = snapshot.practiceEncounters;
    knownTechniques.value = snapshot.knownTechniques;
    techniqueLibrary.value = snapshot.techniqueLibrary;
    partnerTechniqueAvailability.value = snapshot.partnerTechniqueAvailability;
    combatLoadout.value = snapshot.combatLoadout;
    combatLoadoutStatus.value = snapshot.combatLoadoutStatus;
    partnerHealth.value = snapshot.partnerHealth;
    healthEvents.value = snapshot.healthEvents;
    healthCalls.value = snapshot.healthCalls;
    partnerLifecycles.value = snapshot.partnerLifecycles;
    lifecycleEvents.value = snapshot.lifecycleEvents;
    legacyRecords.value = snapshot.legacyRecords;
    partnerProgression.value = snapshot.partnerProgression;
    progressionEvents.value = snapshot.progressionEvents;
    speciesJournal.value = snapshot.speciesJournal;
    techniqueJournal.value = snapshot.techniqueJournal;
    partnerArchive.value = snapshot.partnerArchive;
    partnerLibraryCapacity.value = snapshot.partnerLibraryCapacity;
    partnerLibrary.value = snapshot.partnerLibrary;

    if (
      pendingRequestId.value &&
      snapshot.moduleInfo?.lastPingRequestId === pendingRequestId.value
    ) {
      pendingRequestId.value = null;
    }

    switch (snapshot.state) {
      case 'connecting':
      case 'subscribing':
        systemStatus.setState('connecting');
        break;
      case 'ready':
        systemStatus.setState('connected');
        break;
      case 'reconnecting':
        systemStatus.setState('reconnecting');
        break;
      case 'connection-error':
      case 'schema-mismatch':
        systemStatus.setState('offline-readonly');
        break;
      case 'idle':
      case 'disconnected':
        break;
    }
  }

  function connect(environment: WebEnvironment): void {
    if (client.value) return;
    const nextClient = new FoundationSpacetimeClient(
      {
        uri: environment.spacetimeServerUrl,
        database: environment.spacetimeDatabase,
        tokenStore: createSpacetimeTokenStore({
          uri: environment.spacetimeServerUrl,
          database: environment.spacetimeDatabase,
        }),
      },
      acceptSnapshot,
    );
    client.value = nextClient;
    nextClient.connect();
  }

  function disconnect(): void {
    client.value?.disconnect();
    client.value = null;
    pendingRequestId.value = null;
    profileCommandPending.value = false;
    eggCommandPending.value = false;
    careCommandPending.value = false;
    evolutionCommandPending.value = false;
    environmentCommandPending.value = false;
    randomEventCommandPending.value = false;
    practiceBattleCommandPending.value = false;
    richPracticeBattleCommandPending.value = false;
    teamBattleCommandPending.value = false;
    teamBattleChallengeCommandPending.value = false;
    combatLoadoutCommandPending.value = false;
    healthCommandPending.value = false;
  }

  async function registerPlayer(input: RegisterPlayerInput): Promise<void> {
    if (!client.value || !isReady.value || profileCommandPending.value) return;
    profileCommandPending.value = true;
    try {
      await client.value.registerPlayer(input);
    } finally {
      profileCommandPending.value = false;
    }
  }

  async function updatePlayerProfile(input: UpdatePlayerProfileInput): Promise<void> {
    if (!client.value || !isReady.value || profileCommandPending.value) return;
    profileCommandPending.value = true;
    try {
      await client.value.updatePlayerProfile(input);
    } finally {
      profileCommandPending.value = false;
    }
  }

  async function chooseStarterEgg(input: ChooseStarterEggInput): Promise<void> {
    if (!client.value || !isReady.value || eggCommandPending.value) return;
    eggCommandPending.value = true;
    try {
      await client.value.chooseStarterEgg(input);
    } finally {
      eggCommandPending.value = false;
    }
  }

  async function acknowledgeEgg(input: AcknowledgeEggInput): Promise<void> {
    if (!client.value || !isReady.value || eggCommandPending.value) return;
    eggCommandPending.value = true;
    try {
      await client.value.acknowledgeEgg(input);
    } finally {
      eggCommandPending.value = false;
    }
  }

  async function hatchEgg(input: HatchEggInput): Promise<void> {
    if (!client.value || !isReady.value || eggCommandPending.value) return;
    eggCommandPending.value = true;
    try {
      await client.value.hatchEgg(input);
    } finally {
      eggCommandPending.value = false;
    }
  }

  async function claimTutorialCompanionEgg(): Promise<void> {
    if (!client.value || !isReady.value || libraryCommandPending.value) return;
    libraryCommandPending.value = true;
    try {
      await client.value.claimTutorialCompanionEgg({
        commandId: crypto.randomUUID() as CommandId,
      });
    } finally {
      libraryCommandPending.value = false;
    }
  }

  async function selectPartner(petId: MyPartnerLibraryEntry['petId']): Promise<void> {
    if (!client.value || !isReady.value || libraryCommandPending.value) return;
    libraryCommandPending.value = true;
    try {
      await client.value.selectPartner({
        commandId: crypto.randomUUID() as CommandId,
        petId,
      });
    } finally {
      libraryCommandPending.value = false;
    }
  }

  async function setPartnerLibraryState(
    petId: MyPartnerLibraryEntry['petId'],
    desiredState: 'raising' | 'resting',
  ): Promise<void> {
    if (!client.value || !isReady.value || libraryCommandPending.value) return;
    libraryCommandPending.value = true;
    try {
      await client.value.setPartnerLibraryState({
        commandId: crypto.randomUUID() as CommandId,
        petId,
        desiredState,
      });
    } finally {
      libraryCommandPending.value = false;
    }
  }

  async function acknowledgeMortalityNotice(petId: MyPartnerLifecycle['petId']): Promise<void> {
    if (!client.value || !isReady.value || mortalityCommandPending.value) return;
    mortalityCommandPending.value = true;
    try {
      await client.value.acknowledgeMortalityNotice({
        commandId: crypto.randomUUID() as CommandId,
        petId,
      });
    } finally {
      mortalityCommandPending.value = false;
    }
  }

  async function submitMortalityRescueInput(
    petId: MyPartnerLifecycle['petId'],
    points: number,
  ): Promise<void> {
    if (!client.value || !isReady.value || mortalityCommandPending.value) return;
    mortalityCommandPending.value = true;
    try {
      await client.value.submitMortalityRescueInput({
        commandId: crypto.randomUUID() as CommandId,
        petId,
        points,
      });
    } finally {
      mortalityCommandPending.value = false;
    }
  }

  async function runCareCommand(action: (commandId: CommandId) => Promise<void>): Promise<void> {
    if (!client.value || !isReady.value || !activePartner.value || careCommandPending.value) return;
    careCommandPending.value = true;
    try {
      await action(crypto.randomUUID() as CommandId);
    } finally {
      careCommandPending.value = false;
    }
  }

  async function feedPartner(foodKey: string): Promise<void> {
    const partner = activePartner.value;
    if (!client.value || !partner) return;
    await runCareCommand((commandId) =>
      client.value!.feedPartner({ commandId, petId: partner.petId, foodKey }),
    );
  }

  async function trainPartner(trainingKey: string): Promise<void> {
    const partner = activePartner.value;
    if (!client.value || !partner) return;
    await runCareCommand((commandId) =>
      client.value!.trainPartner({ commandId, petId: partner.petId, trainingKey }),
    );
  }

  async function startTraining(programKey: string): Promise<void> {
    const partner = activePartner.value;
    if (!client.value || !partner || !programKey) return;
    await runCareCommand((commandId) =>
      client.value!.startTraining({ commandId, petId: partner.petId, programKey }),
    );
  }

  async function completeTraining(
    trainingSessionId: MyTrainingSession['id'],
    stopElapsedMilliseconds: number,
  ): Promise<void> {
    if (!client.value || !trainingSessionId) return;
    await runCareCommand((commandId) =>
      client.value!.completeTraining({ commandId, trainingSessionId, stopElapsedMilliseconds }),
    );
  }

  async function cleanPartner(): Promise<void> {
    const partner = activePartner.value;
    if (!client.value || !partner) return;
    await runCareCommand((commandId) =>
      client.value!.cleanPartner({ commandId, petId: partner.petId }),
    );
  }

  async function putPartnerToSleep(): Promise<void> {
    const partner = activePartner.value;
    if (!client.value || !partner) return;
    await runCareCommand((commandId) =>
      client.value!.putPartnerToSleep({ commandId, petId: partner.petId }),
    );
  }

  async function wakePartner(): Promise<void> {
    const partner = activePartner.value;
    if (!client.value || !partner) return;
    await runCareCommand((commandId) =>
      client.value!.wakePartner({ commandId, petId: partner.petId }),
    );
  }

  async function evolvePartner(routeKey: string): Promise<void> {
    const partner = activePartner.value;
    if (!client.value || !isReady.value || !partner || evolutionCommandPending.value || !routeKey) {
      return;
    }
    evolutionCommandPending.value = true;
    try {
      await client.value.evolvePartner({
        commandId: crypto.randomUUID() as CommandId,
        petId: partner.petId,
        routeKey,
      });
    } finally {
      evolutionCommandPending.value = false;
    }
  }

  async function interactWithEnvironment(exposureKey: string): Promise<void> {
    const partner = activePartner.value;
    if (
      !client.value ||
      !isReady.value ||
      !partner ||
      environmentCommandPending.value ||
      !exposureKey
    ) {
      return;
    }
    environmentCommandPending.value = true;
    try {
      await client.value.interactWithEnvironment({
        commandId: crypto.randomUUID() as CommandId,
        petId: partner.petId,
        exposureKey,
      });
    } finally {
      environmentCommandPending.value = false;
    }
  }

  async function setTerrariumControl(
    slotKey: TerrariumSlotKey,
    controlKey: string | null,
  ): Promise<void> {
    const partner = activePartner.value;
    if (!client.value || !isReady.value || !partner || environmentCommandPending.value) {
      return;
    }
    environmentCommandPending.value = true;
    try {
      await client.value.setTerrariumControl({
        commandId: crypto.randomUUID() as CommandId,
        petId: partner.petId,
        slotKey,
        controlKey,
      });
    } finally {
      environmentCommandPending.value = false;
    }
  }

  async function placeTerrariumDecoration(
    slotKey: TerrariumSlotKey,
    decorationKey: string,
  ): Promise<void> {
    if (!decorationKey) return;
    await setTerrariumControl(slotKey, decorationKey);
  }

  async function removeTerrariumDecoration(slotKey: TerrariumSlotKey): Promise<void> {
    await setTerrariumControl(slotKey, null);
  }

  async function setTerrariumBackground(backgroundKey: TerrariumBackgroundKey): Promise<void> {
    const partner = activePartner.value;
    if (!client.value || !isReady.value || !partner || environmentCommandPending.value) {
      return;
    }
    environmentCommandPending.value = true;
    try {
      await client.value.setTerrariumBackground({
        commandId: crypto.randomUUID() as CommandId,
        petId: partner.petId,
        backgroundKey,
      });
    } finally {
      environmentCommandPending.value = false;
    }
  }

  async function resolveRandomEvent(choiceKey: string): Promise<void> {
    const instance = randomEvent.value;
    if (
      !client.value ||
      !isReady.value ||
      !instance ||
      randomEventCommandPending.value ||
      !choiceKey
    ) {
      return;
    }
    randomEventCommandPending.value = true;
    try {
      await client.value.resolveRandomEvent({
        commandId: crypto.randomUUID() as CommandId,
        instanceId: instance.id,
        choiceKey,
      });
    } finally {
      randomEventCommandPending.value = false;
    }
  }

  async function dismissRandomEvent(): Promise<void> {
    const instance = randomEvent.value;
    if (!client.value || !isReady.value || !instance || randomEventCommandPending.value) {
      return;
    }
    randomEventCommandPending.value = true;
    try {
      await client.value.dismissRandomEvent({
        commandId: crypto.randomUUID() as CommandId,
        instanceId: instance.id,
      });
    } finally {
      randomEventCommandPending.value = false;
    }
  }

  async function startPracticeBattle(encounterKey: string): Promise<void> {
    const partner = activePartner.value;
    if (
      !client.value ||
      !isReady.value ||
      !partner ||
      !['Rookie', 'Champion', 'Ultimate'].includes(partner.stage) ||
      practiceBattleCommandPending.value ||
      !encounterKey
    ) {
      return;
    }
    practiceBattleCommandPending.value = true;
    try {
      await client.value.startPracticeBattle({
        commandId: crypto.randomUUID() as CommandId,
        encounterKey,
      });
    } finally {
      practiceBattleCommandPending.value = false;
    }
  }

  async function startRichPracticeBattle(techniqueKey: string): Promise<void> {
    const partner = activePartner.value;
    if (
      !client.value ||
      !isReady.value ||
      !partner ||
      !['Rookie', 'Champion', 'Ultimate'].includes(partner.stage) ||
      richPracticeBattleCommandPending.value ||
      !techniqueKey
    ) {
      return;
    }
    richPracticeBattleCommandPending.value = true;
    try {
      await client.value.startRichPracticeBattle({
        commandId: crypto.randomUUID() as CommandId,
        techniqueKey,
      });
    } finally {
      richPracticeBattleCommandPending.value = false;
    }
  }

  async function startTeamPracticeBattle(
    petIds: readonly MyPartnerLibraryEntry['petId'][],
    targetPreferences: readonly TeamBattleTargetPreference[],
    computerCount: number,
  ): Promise<void> {
    if (
      !client.value ||
      !isReady.value ||
      teamBattleCommandPending.value ||
      petIds.length === 0 ||
      petIds.length > 4 ||
      targetPreferences.length !== petIds.length ||
      computerCount < 1 ||
      computerCount > 16
    ) {
      return;
    }
    const raisingPartnerIds = new Set(
      partnerLibrary.value
        .filter((partner) => partner.status === 'active')
        .map((partner) => partner.petId),
    );
    if (
      new Set(petIds).size !== petIds.length ||
      petIds.some((petId) => !raisingPartnerIds.has(petId))
    ) {
      return;
    }
    teamBattleCommandPending.value = true;
    try {
      await client.value.startTeamPracticeBattle({
        commandId: crypto.randomUUID() as CommandId,
        petIds,
        targetPreferences,
        computerCount,
      });
    } finally {
      teamBattleCommandPending.value = false;
    }
  }

  function teamRosterIsValid(petIds: readonly MyPartnerLibraryEntry['petId'][]): boolean {
    if (petIds.length === 0 || petIds.length > 4 || new Set(petIds).size !== petIds.length) {
      return false;
    }
    const raisingPartnerIds = new Set(
      partnerLibrary.value
        .filter(
          (partner) =>
            partner.status === 'active' &&
            ['Rookie', 'Champion', 'Ultimate'].includes(partner.stage),
        )
        .map((partner) => partner.petId),
    );
    return petIds.every((petId) => raisingPartnerIds.has(petId));
  }

  async function createTeamBattleChallenge(
    opponentUsername: string,
    petIds: readonly MyPartnerLibraryEntry['petId'][],
    targetPreferences: readonly TeamBattleTargetPreference[],
  ): Promise<void> {
    const normalizedUsername = opponentUsername.trim().toLowerCase();
    if (
      !client.value ||
      !isReady.value ||
      teamBattleChallengeCommandPending.value ||
      !normalizedUsername ||
      !teamRosterIsValid(petIds) ||
      targetPreferences.length !== petIds.length
    ) {
      return;
    }
    teamBattleChallengeCommandPending.value = true;
    try {
      await client.value.createTeamBattleChallenge({
        commandId: crypto.randomUUID() as CommandId,
        opponentUsername: normalizedUsername,
        petIds,
        targetPreferences,
      });
    } finally {
      teamBattleChallengeCommandPending.value = false;
    }
  }

  async function respondTeamBattleChallenge(
    challengeId: string,
    accept: boolean,
    petIds: readonly MyPartnerLibraryEntry['petId'][] = Object.freeze([]),
    targetPreferences: readonly TeamBattleTargetPreference[] = Object.freeze([]),
  ): Promise<void> {
    if (
      !client.value ||
      !isReady.value ||
      teamBattleChallengeCommandPending.value ||
      !challengeId.trim() ||
      (accept && (!teamRosterIsValid(petIds) || targetPreferences.length !== petIds.length))
    ) {
      return;
    }
    teamBattleChallengeCommandPending.value = true;
    try {
      await client.value.respondTeamBattleChallenge({
        commandId: crypto.randomUUID() as CommandId,
        challengeId,
        accept,
        petIds: accept ? petIds : Object.freeze([]),
        targetPreferences: accept ? targetPreferences : Object.freeze([]),
      });
    } finally {
      teamBattleChallengeCommandPending.value = false;
    }
  }

  async function cancelTeamBattleChallenge(challengeId: string): Promise<void> {
    if (
      !client.value ||
      !isReady.value ||
      teamBattleChallengeCommandPending.value ||
      !challengeId.trim()
    ) {
      return;
    }
    teamBattleChallengeCommandPending.value = true;
    try {
      await client.value.cancelTeamBattleChallenge({
        commandId: crypto.randomUUID() as CommandId,
        challengeId,
      });
    } finally {
      teamBattleChallengeCommandPending.value = false;
    }
  }

  async function updateCombatLoadout(
    equippedTechniqueKeys: readonly string[],
    strategyTechniqueKeys: readonly string[],
  ): Promise<void> {
    const partner = activePartner.value;
    const loadout = combatLoadout.value;
    if (
      !client.value ||
      !isReady.value ||
      !partner ||
      !loadout ||
      combatLoadoutCommandPending.value
    ) {
      return;
    }
    combatLoadoutCommandPending.value = true;
    try {
      await client.value.updateCombatLoadout({
        commandId: crypto.randomUUID() as CommandId,
        petId: partner.petId,
        expectedRevision: loadout.revision,
        equippedTechniqueKeys,
        strategyTechniqueKeys,
      });
    } finally {
      combatLoadoutCommandPending.value = false;
    }
  }

  async function startHealthTreatment(treatmentKey: string): Promise<void> {
    const partner = activePartner.value;
    const health = partnerHealth.value;
    if (
      !client.value ||
      !isReady.value ||
      !partner ||
      !health ||
      health.status !== 'condition' ||
      healthCommandPending.value ||
      !treatmentKey
    ) {
      return;
    }
    healthCommandPending.value = true;
    try {
      await client.value.startHealthTreatment({
        commandId: crypto.randomUUID() as CommandId,
        petId: partner.petId,
        treatmentKey,
      });
    } finally {
      healthCommandPending.value = false;
    }
  }

  async function sendPing(): Promise<void> {
    if (!client.value || !isReady.value || pendingRequestId.value) return;
    const requestId = createRequestId();
    pendingRequestId.value = requestId;
    try {
      await client.value.ping(requestId);
    } catch (error) {
      pendingRequestId.value = null;
      message.value = error instanceof Error ? error.message : 'Diagnostic ping failed';
      throw error;
    }
  }

  return {
    state,
    message,
    identity,
    moduleInfo,
    player,
    eggs,
    activePartner,
    partnerEvolutionClocks,
    activePartnerEvolutionClock,
    partnerFormHistory,
    championReadiness,
    ultimateReadiness,
    kernoxReadiness,
    hearthloomReadiness,
    evolutionDecisions,
    careEvidenceSummary,
    trainingSessions,
    careCalls,
    partnerBattleRecord,
    partnerVPetStatus,
    pollenCinderlynReadiness,
    pollenRookieRoutes,
    partnerBond,
    partnerPersonality,
    partnerEnvironment,
    partnerTerrariums,
    randomEvent,
    randomEventChoices,
    randomEventOutcomes,
    practiceBattles,
    practiceBattleEvents,
    richPracticeBattles,
    richPracticeBattleEvents,
    richTechniqueCatalog,
    teamBattles,
    teamBattleChallenges,
    teamBattleCombatants,
    teamBattleEvents,
    practiceEncounters,
    knownTechniques,
    techniqueLibrary,
    partnerTechniqueAvailability,
    combatLoadout,
    combatLoadoutStatus,
    partnerHealth,
    healthEvents,
    healthCalls,
    partnerLifecycles,
    lifecycleEvents,
    legacyRecords,
    partnerProgression,
    progressionEvents,
    speciesJournal,
    techniqueJournal,
    partnerArchive,
    partnerLibraryCapacity,
    partnerLibrary,
    pendingRequestId,
    profileCommandPending,
    eggCommandPending,
    careCommandPending,
    evolutionCommandPending,
    environmentCommandPending,
    randomEventCommandPending,
    practiceBattleCommandPending,
    richPracticeBattleCommandPending,
    teamBattleCommandPending,
    teamBattleChallengeCommandPending,
    combatLoadoutCommandPending,
    healthCommandPending,
    libraryCommandPending,
    mortalityCommandPending,
    isReady,
    isPinging,
    connect,
    disconnect,
    registerPlayer,
    updatePlayerProfile,
    chooseStarterEgg,
    acknowledgeEgg,
    hatchEgg,
    claimTutorialCompanionEgg,
    selectPartner,
    setPartnerLibraryState,
    acknowledgeMortalityNotice,
    submitMortalityRescueInput,
    feedPartner,
    trainPartner,
    startTraining,
    completeTraining,
    cleanPartner,
    putPartnerToSleep,
    wakePartner,
    evolvePartner,
    interactWithEnvironment,
    placeTerrariumDecoration,
    removeTerrariumDecoration,
    setTerrariumControl,
    setTerrariumBackground,
    resolveRandomEvent,
    dismissRandomEvent,
    startPracticeBattle,
    startRichPracticeBattle,
    startTeamPracticeBattle,
    createTeamBattleChallenge,
    respondTeamBattleChallenge,
    cancelTeamBattleChallenge,
    updateCombatLoadout,
    startHealthTreatment,
    sendPing,
  };
});
