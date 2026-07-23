import { Timestamp } from 'spacetimedb';
import { schema, SenderError, table, t } from 'spacetimedb/server';

import {
  blinkseedPollenPolicy,
  blinkseedPollenRequirementSet,
  pulseglassBondRuleset,
  pulseglassCareRuleset,
  pulseglassEnvironmentRuleset,
  pulseglassFoundationStarterCatalog,
  pulseglassHatchPolicy,
  pulseglassPersonalityRuleset,
} from '@digital-realms/content/generated';
import { pulseglassRandomEventCatalog } from '@digital-realms/content/generated/server';
import { applyBondEvent, resolveBondProgress } from '@digital-realms/domain/bond';
import { DomainInvariantError } from '@digital-realms/domain/common';
import { evaluateEvolutionRequirements } from '@digital-realms/domain/evolution';
import {
  applyEnvironmentExposure,
  deriveEnvironmentAffinities,
  type EnvironmentAffinityValues,
} from '@digital-realms/domain/environment';
import {
  applyPersonalityImpulse,
  derivePersonalityTendencies,
  type PersonalityAxes,
} from '@digital-realms/domain/personality';
import {
  createRandomEventInstanceLifecycle,
  dismissRandomEventInstance,
  expireRandomEventInstance,
  resolveRandomEventInstance,
  selectRandomEvent,
  type RandomEventInstanceLifecycle,
} from '@digital-realms/domain/random-events';
import {
  advancePartnerCareState,
  applyCareAction,
  applyCleaning,
  calculateIncubationReadyAt,
  type CareEvidenceKind,
  CareActionError,
  evaluateHatchReadiness,
  setPartnerSleepState,
  summarizeCareEvidence,
} from '@digital-realms/domain/lifecycle';

import {
  normalizePlayerProfileUpdate,
  normalizePlayerRegistration,
  PlayerProfileValidationError,
} from '@digital-realms/domain/identity';

const MODULE_NAME = 'digital-realms-game';
const MODULE_VERSION = '0.9.0-random-event-instances';
const SCHEMA_VERSION = 9;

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

const activePartner = table(
  {},
  {
    playerId: t.uuid().primaryKey(),
    petId: t.uuid().unique(),
    selectedAt: t.timestamp(),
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
  evolutionTargetStage: t.option(t.string()),
  evolutionReadyAt: t.option(t.timestamp()),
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
  starterSelection,
  ownedEgg,
  pet,
  activePartner,
  petFormHistory,
  careEvidenceEvent,
  partnerBondState,
  partnerBondEvent,
  partnerPersonalityState,
  partnerPersonalityEvent,
  partnerEnvironmentState,
  partnerEnvironmentEvent,
  partnerProvenance,
  randomEventSelection,
  randomEventSelectionCandidate,
  randomEventInstance,
  randomEventInstanceChoice,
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
});

export const developmentPing = spacetimedb.reducer(
  { requestId: t.string() },
  (ctx, { requestId }) => {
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
type StoredPlayer = NonNullable<ReturnType<GameReducerContext['db']['player']['identity']['find']>>;
type StoredPet = NonNullable<ReturnType<GameReducerContext['db']['pet']['id']['find']>>;
type StoredPetFormHistory = NonNullable<
  ReturnType<GameReducerContext['db']['petFormHistory']['id']['find']>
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
type StoredPartnerProvenance = NonNullable<
  ReturnType<GameReducerContext['db']['partnerProvenance']['petId']['find']>
>;
type StoredRandomEventSelection = NonNullable<
  ReturnType<GameReducerContext['db']['randomEventSelection']['id']['find']>
>;
type StoredRandomEventInstance = NonNullable<
  ReturnType<GameReducerContext['db']['randomEventInstance']['id']['find']>
>;
type StoredRandomEventInstanceChoice = NonNullable<
  ReturnType<GameReducerContext['db']['randomEventInstanceChoice']['id']['find']>
>;

const careRates = Object.freeze({
  awake: pulseglassCareRuleset.awakeRatesPerHour,
  asleep: pulseglassCareRuleset.asleepRatesPerHour,
});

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
  const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
  if (!selection) {
    reducerError('partner.active_missing', 'This player does not have an active partner');
  }
  const currentPet = ctx.db.pet.id.find(selection.petId);
  if (!currentPet || currentPet.playerId.toString() !== currentPlayer.id.toString()) {
    reducerError('partner.not_found', 'The active partner could not be resolved');
  }
  return currentPet;
}

function calculateCurrentCare(currentPet: StoredPet, now: Timestamp) {
  return advancePartnerCareState({
    snapshot: {
      satiety: currentPet.satietyMilli,
      energy: currentPet.energyMilli,
      hygiene: currentPet.hygieneMilli,
      mood: currentPet.moodMilli,
      asleep: currentPet.asleep,
    },
    remainders: {
      satiety: currentPet.satietyRemainder,
      energy: currentPet.energyRemainder,
      hygiene: currentPet.hygieneRemainder,
      mood: currentPet.moodRemainder,
    },
    from: Number(currentPet.lastStateAt.toMillis()),
    to: Number(now.toMillis()),
    rates: careRates,
  });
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

function initialBondProgress() {
  return resolveBondProgress(0, pulseglassBondRuleset.levels);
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
): void {
  const eventDefinition = pulseglassBondRuleset.events.find((event) => event.key === eventKey);
  if (!eventDefinition) {
    reducerError('bond.event_unknown', 'The requested bond event is not available');
  }
  const normalizedCommandId = commandId.trim().toLowerCase();
  const eventId = `${currentPet.id.toString()}:${normalizedCommandId}:${eventKey}`;
  if (ctx.db.partnerBondEvent.id.find(eventId)) return;

  const currentState = ensurePartnerBondState(ctx, currentPlayer, currentPet);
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

function recordPersonalityImpulse(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  commandKey: string,
  commandId: string,
  sourceKind: 'train',
  sourceActionKey: string,
): void {
  const impulse = pulseglassPersonalityRuleset.impulses.find(
    (candidate) =>
      candidate.sourceKind === sourceKind && candidate.sourceActionKey === sourceActionKey,
  );
  if (!impulse) return;
  const eventId = `${commandKey}:personality`;
  if (ctx.db.partnerPersonalityEvent.id.find(eventId)) return;

  const currentState = ensurePartnerPersonalityState(ctx, currentPlayer, currentPet);
  const application = applyPersonalityImpulse({
    current: personalityAxesFromState(currentState),
    baseDeltas: impulse.deltas,
    priorConsecutiveIdenticalActions: priorConsecutiveCareActionCount(
      ctx,
      currentPet,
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
): void {
  const exposure = pulseglassEnvironmentRuleset.exposures.find(
    (candidate) => candidate.key === exposureKey,
  );
  if (!exposure) {
    reducerError(
      'environment.exposure_unknown',
      'The requested environment exposure is unavailable',
    );
  }
  if (!exposure.eligibleSpeciesKeys.some((speciesKey) => speciesKey === currentPet.speciesKey)) {
    reducerError('environment.species_ineligible', 'The active partner cannot use this exposure');
  }
  if (!exposure.eligibleStages.some((stage) => stage === currentPet.stage)) {
    reducerError('environment.stage_ineligible', 'The active partner is at the wrong stage');
  }
  const eventId = `${commandKey}:environment`;
  if (ctx.db.partnerEnvironmentEvent.id.find(eventId)) return;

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
}

function ensurePartnerProvenance(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  provenanceSource: 'hatch' | 'migration_backfill',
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
  if (
    !starterRecord ||
    starterRecord.eggId.toString() !== originEgg.id.toString() ||
    starterRecord.starterKey !== starter.key
  ) {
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
    establishedAt: provenanceSource === 'hatch' ? ctx.timestamp : currentPet.bornAt,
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
  currentPet: StoredPet,
): StoredRandomEventInstance | null {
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
    return persistRandomEventLifecycle(
      ctx,
      instance,
      expireRandomEventInstance({
        lifecycle: randomEventLifecycleFromRow(instance),
        nowMilliseconds: Number(ctx.timestamp.toMillis()),
      }),
    );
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
  });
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
  if (reconcileRandomEventExpiry(ctx, currentPet)) return;

  const provenance = ensurePartnerProvenance(ctx, currentPlayer, currentPet, 'migration_backfill');
  const currentCare = calculateCurrentCare(currentPet, ctx.timestamp);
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
) {
  const originEgg = ctx.db.ownedEgg.id.find(currentPet.originEggId);
  const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
  const enteredAt = currentFormEnteredAt(ctx, currentPet);
  const elapsedSeconds = Math.max(
    0,
    Math.floor(Number(ctx.timestamp.toMillis() - enteredAt.toMillis()) / 1000),
  );
  return evaluateEvolutionRequirements(blinkseedPollenRequirementSet, {
    'lifecycle.stage_elapsed_seconds': elapsedSeconds,
    'onboarding.acknowledgement_completed': originEgg?.acknowledgementCompletedAt != null,
    'lifecycle.is_active':
      currentPet.status === 'active' && selection?.petId.toString() === currentPet.id.toString(),
  });
}

function closeCurrentFormAndEnterPollen(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
): void {
  const current = currentPetFormHistory(ctx, currentPet);
  let nextSequence = 1;
  if (current) {
    ctx.db.petFormHistory.id.update({ ...current, exitedAt: ctx.timestamp });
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
      exitedAt: ctx.timestamp,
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
    speciesKey: blinkseedPollenPolicy.targetSpeciesKey,
    stage: blinkseedPollenPolicy.targetStage,
    enteredAt: ctx.timestamp,
    exitedAt: undefined,
    enteredViaRouteKey: blinkseedPollenPolicy.routeKey,
    requirementSetKey: blinkseedPollenPolicy.requirementSetKey,
    contentRelease: blinkseedPollenPolicy.contentRelease,
    rulesetVersion: blinkseedPollenPolicy.rulesetVersion,
  });
}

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

    ctx.db.player.insert({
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
    ctx.db.player.id.update({
      ...current,
      displayName: profile.displayName,
      timezone: profile.timezone,
      locale: profile.locale,
      updatedAt: ctx.timestamp,
      lastSeenAt: ctx.timestamp,
    });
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
  if (ctx.db.activePartner.playerId.find(currentPlayer.id)) {
    reducerError('partner.active_exists', 'This player already has an active partner');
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
  ensurePartnerProvenance(ctx, currentPlayer, insertedPet, 'hatch');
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
  const initialBond = initialBondProgress();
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
  ctx.db.activePartner.insert({
    playerId: currentPlayer.id,
    petId,
    selectedAt: ctx.timestamp,
  });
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
    const hasGrowthRoute = currentPet.speciesKey === blinkseedPollenPolicy.fromSpeciesKey;
    const currentForm = openPetFormHistory(ctx.db.petFormHistory.petId.filter(currentPet.id));
    const enteredAt = currentForm?.enteredAt ?? currentPet.bornAt;
    const evolutionReadyAt = Timestamp.fromDate(
      new Date(
        Number(enteredAt.toMillis()) + blinkseedPollenPolicy.minimumStageElapsedSeconds * 1000,
      ),
    );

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
      evolutionRouteKey: hasGrowthRoute ? blinkseedPollenPolicy.routeKey : undefined,
      evolutionRequirementSetKey: hasGrowthRoute
        ? blinkseedPollenPolicy.requirementSetKey
        : undefined,
      evolutionTargetSpeciesKey: hasGrowthRoute
        ? blinkseedPollenPolicy.targetSpeciesKey
        : undefined,
      evolutionTargetStage: hasGrowthRoute ? blinkseedPollenPolicy.targetStage : undefined,
      evolutionReadyAt: hasGrowthRoute ? evolutionReadyAt : undefined,
      evolutionHint: hasGrowthRoute
        ? blinkseedPollenRequirementSet.publicHints.recognized
        : undefined,
    };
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

export const onClientConnected = spacetimedb.clientConnected((ctx) => {
  const currentPlayer = ctx.db.player.identity.find(ctx.sender);
  if (!currentPlayer) return;
  const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
  if (!selection) return;
  const currentPet = ctx.db.pet.id.find(selection.petId);
  if (!currentPet) return;

  ensurePartnerBondState(ctx, currentPlayer, currentPet);
  ensurePartnerPersonalityState(ctx, currentPlayer, currentPet);
  ensurePartnerEnvironmentState(ctx, currentPlayer, currentPet);
  ensurePartnerProvenance(ctx, currentPlayer, currentPet, 'migration_backfill');
  reconcileRandomEventExpiry(ctx, currentPet);

  const elapsed = Number(ctx.timestamp.toMillis() - currentPet.lastStateAt.toMillis());
  if (elapsed > 0) {
    const care = calculateCurrentCare(currentPet, ctx.timestamp);
    persistCurrentCare(ctx, currentPet, care, 1);
  }
  ctx.db.player.id.update({
    ...currentPlayer,
    lastSeenAt: ctx.timestamp,
  });
});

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
    if (routeKey !== blinkseedPollenPolicy.routeKey) {
      reducerError('evolution.route.unknown', 'The requested evolution route is not available');
    }
    if (currentPet.speciesKey !== blinkseedPollenPolicy.fromSpeciesKey) {
      reducerError('evolution.route.source_mismatch', 'The active partner cannot use this route');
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

    const currentCare = calculateCurrentCare(currentPet, ctx.timestamp);
    closeCurrentFormAndEnterPollen(ctx, currentPlayer, currentPet);
    const evolvedPet = ctx.db.pet.id.update({
      ...currentPet,
      speciesKey: blinkseedPollenPolicy.targetSpeciesKey,
      stage: blinkseedPollenPolicy.targetStage,
      contentRelease: blinkseedPollenPolicy.contentRelease,
      rulesetVersion: blinkseedPollenPolicy.rulesetVersion,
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
    ctx.db.player.id.update({
      ...currentPlayer,
      tutorialStep: Math.max(currentPlayer.tutorialStep, 4),
      updatedAt: ctx.timestamp,
      lastSeenAt: ctx.timestamp,
    });
    recordBondEvent(ctx, currentPlayer, currentPet, commandId, 'bond.memory.evolution');
    selectRandomEventForFormTransition(
      ctx,
      currentPlayer,
      evolvedPet,
      command.key,
      'evolution.entered_form',
    );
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
    const activeInstance = reconcileRandomEventExpiry(ctx, currentPet);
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
      persistRandomEventLifecycle(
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
    const activeInstance = reconcileRandomEventExpiry(ctx, currentPet);
    if (
      !activeInstance ||
      activeInstance.id !== instanceId ||
      activeInstance.playerId.toString() !== currentPlayer.id.toString()
    ) {
      reducerError('random_event.instance.not_active', 'The random event is no longer active');
    }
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

    const currentCare = calculateCurrentCare(currentPet, ctx.timestamp);
    if (currentCare.snapshot.asleep) {
      reducerError('partner.asleep', 'Wake the partner before an environment interaction');
    }
    persistCurrentCare(ctx, currentPet, currentCare, 1);
    recordEnvironmentExposure(ctx, currentPlayer, currentPet, command.key, commandId, exposureKey);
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
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    const food = pulseglassCareRuleset.foods.find((candidate) => candidate.key === foodKey);
    if (!food) reducerError('care.food_unknown', 'The requested food is not available');

    const currentCare = calculateCurrentCare(currentPet, ctx.timestamp);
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

export const trainPartner = spacetimedb.reducer(
  { commandId: t.string(), petId: t.uuid(), trainingKey: t.string() },
  (ctx, { commandId, petId, trainingKey }) => {
    const currentPlayer = requirePlayer(ctx);
    const command = commandAlreadyProcessed(ctx, currentPlayer, commandId, 'train_partner');
    if (command.duplicate) return;
    const currentPet = requireActivePet(ctx, currentPlayer);
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    const training = pulseglassCareRuleset.trainingActivities.find(
      (candidate) => candidate.key === trainingKey,
    );
    if (!training) reducerError('care.training_unknown', 'The requested training is not available');

    const currentCare = calculateCurrentCare(currentPet, ctx.timestamp);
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
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    const currentCare = calculateCurrentCare(currentPet, ctx.timestamp);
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
    if (currentPet.id.toString() !== petId.toString()) {
      reducerError('partner.not_active', 'The requested partner is not active');
    }
    const currentCare = calculateCurrentCare(currentPet, ctx.timestamp);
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
    recordCareEvidence(
      ctx,
      currentPlayer,
      currentPet,
      command.key,
      commandId,
      'sleep',
      null,
      updatedPet.stateRevision,
    );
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
    const currentCare = calculateCurrentCare(currentPet, ctx.timestamp);
    let nextSnapshot;
    try {
      nextSnapshot = setPartnerSleepState(currentCare.snapshot, false);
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
      'wake',
      null,
      updatedPet.stateRevision,
    );
    recordProcessedCommand(
      ctx,
      currentPlayer,
      command.key,
      commandId,
      'wake_partner',
      currentPet.id.toString(),
    );
  },
);
