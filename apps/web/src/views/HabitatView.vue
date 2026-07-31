<script setup lang="ts">
import {
  blinkseedPollenPolicy,
  pulseglassCareRuleset,
  pulseglassEnvironmentRuleset,
} from '@digital-realms/content/generated';
import type { PetId, TerrariumBackgroundKey, TerrariumSlotKey } from '@digital-realms/contracts';
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

import TerrariumStage from '../components/habitat/TerrariumStage.vue';
import { evaluateTrainingMotionPlan } from '../features/training/training-motion';
import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const session = useSpacetimeSessionStore();
const now = ref(Date.now());
const careError = ref<string | null>(null);
const evolutionError = ref<string | null>(null);
const environmentError = ref<string | null>(null);
const partnerSelectionError = ref<string | null>(null);
const randomEventError = ref<string | null>(null);
const healthError = ref<string | null>(null);
const injuryError = ref<string | null>(null);
const mortalityError = ref<string | null>(null);
const routineError = ref<string | null>(null);
const wakeTimeDraft = ref<string | null>(null);
const rescueTapBuffer = ref(0);
const rescueFlushPending = ref(false);
const rescueHoldActive = ref(false);
const expiryRequestInstanceId = ref<string | null>(null);
const trainingClock = ref(0);
const trainingSessionAnchor = ref<{
  readonly sessionId: string;
  readonly highResolutionStartedAt: number;
} | null>(null);
let timer: ReturnType<typeof setInterval> | undefined;
let trainingAnimationFrame: number | undefined;
let rescueFlushTimer: ReturnType<typeof setTimeout> | undefined;
let rescueHoldTimer: ReturnType<typeof setInterval> | undefined;

const egg = computed(
  () => session.eggs.find((candidate) => candidate.status !== 'hatched') ?? null,
);
const partner = computed(() => session.activePartner);
const allPartnersStored = computed(
  () =>
    partner.value === null &&
    session.partnerLibrary.some((candidate) => candidate.status === 'resting') &&
    !session.partnerLibrary.some((candidate) => candidate.status === 'active'),
);
const dailyRoutine = computed(() => session.dailyRoutine);
const wakeTimeInput = computed({
  get: () =>
    wakeTimeDraft.value ??
    dailyRoutine.value?.pendingWakeLocalTime ??
    dailyRoutine.value?.wakeLocalTime ??
    '07:00',
  set: (value: string) => {
    wakeTimeDraft.value = value;
  },
});
const currentRest = computed(() => session.currentRestState);
const partnerIsResting = computed(() => currentRest.value?.state !== 'awake');
const canPrepareForRest = computed(() => {
  const rest = currentRest.value;
  if (!rest || rest.state !== 'awake') return false;
  const remaining = Date.parse(rest.nextRestAt) - now.value;
  return remaining >= 0 && remaining <= 2 * 60 * 60 * 1000;
});
const routineChangeAllowed = computed(() => {
  const routine = dailyRoutine.value;
  return routine ? routine.revision === 1 || Date.parse(routine.canChangeAt) <= now.value : false;
});
const routineTransitionDisplay = computed(() => {
  const rest = currentRest.value;
  const routine = dailyRoutine.value;
  if (!rest || !routine) return 'Routine unavailable';
  const target = rest.state === 'awake' ? rest.nextRestAt : rest.nextWakeAt;
  return new Intl.DateTimeFormat(undefined, {
    timeZone: routine.timezone,
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(target));
});
const remainingSeconds = computed(() =>
  egg.value ? Math.max(0, Math.ceil((Date.parse(egg.value.readyAt) - now.value) / 1000)) : 0,
);
const acknowledgementComplete = computed(() => egg.value?.acknowledgementCompletedAt != null);
const estimatedReady = computed(
  () => remainingSeconds.value === 0 && acknowledgementComplete.value,
);
const partnerMetrics = computed(() => {
  const current = partner.value;
  if (!current) return [];
  return [
    { label: 'Satiety', value: current.satiety },
    { label: 'Energy', value: current.energy },
    { label: 'Hygiene', value: current.hygiene },
    { label: 'Mood', value: current.mood },
  ];
});
const partnerDisplayName = computed(() => {
  const speciesKey = partner.value?.speciesKey;
  if (speciesKey === blinkseedPollenPolicy.fromSpeciesKey) {
    return blinkseedPollenPolicy.fromDisplayName;
  }
  if (speciesKey === blinkseedPollenPolicy.targetSpeciesKey) {
    return blinkseedPollenPolicy.targetDisplayName;
  }
  if (speciesKey === 'species.cinderlyn') return 'Cinderlyn';
  if (speciesKey === 'species.mirebit') return 'Mirebit';
  if (speciesKey === 'species.rampartusk') return 'Rampartusk';
  if (speciesKey === 'species.patchmire') return 'Patchmire';
  if (speciesKey === 'species.tidecoil') return 'Tidecoil';
  if (speciesKey === 'species.veilwing') return 'Veilwing';
  if (speciesKey === 'species.kilnkin') return 'Kilnkin';
  if (speciesKey === 'species.gravemaw') return 'Gravemaw';
  if (speciesKey === 'species.skyribbon') return 'Skyribbon';
  if (speciesKey === 'species.bastiora') return 'Bastiora';
  if (speciesKey === 'species.kernox') return 'Kernox';
  if (speciesKey === 'species.hearthloom') return 'Hearthloom';
  if (speciesKey === 'species.auralith_sovereign') return 'Auralith Sovereign';
  if (speciesKey === 'species.kinetarch') return 'Kinetarch';
  return speciesKey?.split('.').at(-1) ?? 'Partner';
});
const partnerDescription = computed(() => {
  switch (partner.value?.speciesKey) {
    case blinkseedPollenPolicy.targetSpeciesKey:
      return 'The First Pulse can now interpret nearby signals through six responsive sensory membranes.';
    case 'species.cinderlyn':
      return 'Its signal opens warmly toward clear replies, shared rhythm, and direct expression.';
    case 'species.mirebit':
      return 'Its signal listens through moisture, vibration, patient observation, and environmental memory.';
    case 'species.rampartusk':
      return 'Its warmth has become a disciplined warning system, reinforced through ceramic plates and hollow interception tusks.';
    case 'species.patchmire':
      return 'It rebuilds an uneven signal into a resourceful recovery pattern, reclaiming fragments without treating survival as failure.';
    case 'species.tidecoil':
      return 'Its patient listening has become stored deep-water pressure, held inside flexible rings and released as locking currents.';
    case 'species.veilwing':
      return 'Its signal protects through concealment, prediction, and restraint, folding light and sound before a threat can arrive.';
    case 'species.kilnkin':
      return 'Its stored energy has become a controlled furnace rhythm, turning movement into heat without surrendering to burnout.';
    case 'species.gravemaw':
      return 'Its stored abundance has become rotational momentum, released through deliberate quarry impacts and precise stopping control.';
    case 'species.skyribbon':
      return 'Its environmental listening has become a living weather map, tracing safe pressure routes through open air without losing the path home.';
    case 'species.bastiora':
      return 'Its Champion doctrine has expanded into a mobile interception citadel that protects routes and settlements while preserving the history of how it learned to defend them.';
    case 'species.kernox':
      return 'Its former mass, heat, or pressure doctrine has condensed into three precise orbiting reserves, turning force into a decision rather than an impulse.';
    case 'species.hearthloom':
      return 'Its repaired history has become a walking sanctuary that heals, preserves old marks, and turns harmful conditions into shelter without erasing what happened.';
    case 'species.auralith_sovereign':
      return 'Its protective doctrine has become a distributed ring-citadel that keeps distant routes connected without claiming ownership of the voices it shelters.';
    case 'species.kinetarch':
      return 'Its three compressed cores have become judgment rings that stop, store, redirect, and release force only when the chosen result is worth the cost.';
    default:
      return 'The First Pulse has stabilized into its first living form and is learning how the world responds.';
  }
});
const evolutionRemainingSeconds = computed(() => {
  const readyAt = partner.value?.evolutionReadyAt;
  return readyAt ? Math.max(0, Math.ceil((Date.parse(readyAt) - now.value) / 1000)) : null;
});
const automaticEvolutionClock = computed(() => {
  const clock = session.activePartnerEvolutionClock;
  return clock?.automatic ? clock : null;
});
const automaticEvolutionFailed = computed(() => automaticEvolutionClock.value?.state === 'failed');
const automaticEvolutionRemainingSeconds = computed(() => {
  const clock = automaticEvolutionClock.value;
  if (!clock) return null;
  if (clock.paused || !clock.evolutionWindowAt) return clock.remainingSeconds;
  return Math.max(0, Math.ceil((Date.parse(clock.evolutionWindowAt) - now.value) / 1000));
});
const estimatedEvolutionReady = computed(
  () =>
    automaticEvolutionClock.value === null &&
    evolutionRemainingSeconds.value !== null &&
    evolutionRemainingSeconds.value === 0 &&
    partner.value?.evolutionReady === true,
);
const currentPartnerHistory = computed(() => {
  const petId = partner.value?.petId;
  return petId ? session.partnerFormHistory.filter((entry) => entry.petId === petId) : [];
});
const currentEvolutionDecisions = computed(() => {
  const petId = partner.value?.petId;
  return petId ? session.evolutionDecisions.filter((decision) => decision.petId === petId) : [];
});
const careEvidence = computed(() => {
  const current = session.careEvidenceSummary;
  return current?.petId === partner.value?.petId ? current : null;
});
const currentTrainingSessions = computed(() => {
  const petId = partner.value?.petId;
  return petId ? session.trainingSessions.filter((training) => training.petId === petId) : [];
});
const activeTrainingSession = computed(
  () =>
    currentTrainingSessions.value.find(
      (training) => training.status === 'active' && Date.parse(training.expiresAt) > now.value,
    ) ?? null,
);
const latestTrainingResult = computed(
  () => currentTrainingSessions.value.find((training) => training.status === 'completed') ?? null,
);
const trainingElapsedMilliseconds = computed(() => {
  const training = activeTrainingSession.value;
  const anchor = trainingSessionAnchor.value;
  if (!training || !anchor || anchor.sessionId !== training.id) return 0;
  return Math.max(0, Math.floor(trainingClock.value - anchor.highResolutionStartedAt));
});
const trainingMotionFrame = computed(() => {
  const training = activeTrainingSession.value;
  if (!training) return null;
  return evaluateTrainingMotionPlan(training.motionPlan, trainingElapsedMilliseconds.value);
});
const trainingCursorPositionMilli = computed(
  () => trainingMotionFrame.value?.markerPositionMilli ?? 0,
);
const trainingCursorPercent = computed(() => trainingCursorPositionMilli.value / 10);
function trainingZoneStyle(
  centerPositionMilli: number,
  radiusMilli: number,
): {
  readonly left: string;
  readonly width: string;
} {
  const start = Math.max(0, centerPositionMilli - radiusMilli);
  const end = Math.min(1000, centerPositionMilli + radiusMilli);
  return { left: `${start / 10}%`, width: `${(end - start) / 10}%` };
}
const trainingGoodZoneStyle = computed(() => {
  const frame = trainingMotionFrame.value;
  return frame
    ? trainingZoneStyle(frame.goodCenterPositionMilli, frame.goodRadiusMilli)
    : { left: '0%', width: '0%' };
});
const trainingExcellentZoneStyle = computed(() => {
  const frame = trainingMotionFrame.value;
  return frame
    ? trainingZoneStyle(frame.excellentCenterPositionMilli, frame.excellentRadiusMilli)
    : { left: '0%', width: '0%' };
});
const trainingCanStop = computed(
  () => activeTrainingSession.value !== null && trainingElapsedMilliseconds.value >= 250,
);
const trainingResultDisplay = computed(() => {
  switch (latestTrainingResult.value?.grade) {
    case 'excellent':
      return 'Excellent';
    case 'good':
      return 'Good';
    case 'basic':
      return 'Basic';
    default:
      return null;
  }
});
function trainingRiskDisplay(
  program: (typeof pulseglassCareRuleset.trainingPrograms)[number],
): string {
  if (program.intensity !== 'extreme') return 'No added injury or illness risk';
  const chances = program.outcomes.map((outcome) => outcome.conditionChancePermille);
  const minimumPercent = Math.min(...chances) / 10;
  const maximumPercent = Math.max(...chances) / 10;
  return `Signal Strain risk: ${minimumPercent}–${maximumPercent}%, depending on result`;
}
const careCalls = computed(() => {
  const petId = partner.value?.petId;
  return petId ? session.careCalls.filter((call) => call.petId === petId) : [];
});
const careMistakeEvents = computed(() => {
  const petId = partner.value?.petId;
  return petId
    ? session.careMistakeEvents
        .filter((event) => event.petId === petId)
        .sort((left, right) => right.occurredAt.localeCompare(left.occurredAt))
    : [];
});
const partnerVPetStatus = computed(() => {
  const current = session.partnerVPetStatus;
  return current?.petId === partner.value?.petId ? current : null;
});
const stableCareDisplay = computed(() => {
  const startedAt = partnerVPetStatus.value?.stableCareStartedAt;
  if (!startedAt) return '0m';
  const seconds = Math.max(0, Math.floor((now.value - Date.parse(startedAt)) / 1000));
  const days = Math.floor(seconds / 86_400);
  const hours = Math.floor((seconds % 86_400) / 3_600);
  const minutes = Math.floor((seconds % 3_600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
});
function careMistakeKindDisplay(kind: 'hunger' | 'exhaustion' | 'sleep_preparation'): string {
  switch (kind) {
    case 'hunger':
      return 'Hunger';
    case 'exhaustion':
      return 'Exhaustion';
    case 'sleep_preparation':
      return 'Sleep preparation';
  }
}
const partnerBattleRecord = computed(() => {
  const current = session.partnerBattleRecord;
  return current?.petId === partner.value?.petId ? current : null;
});
const partnerLifetimeWinRatio = computed(() =>
  partnerBattleRecord.value
    ? `${(partnerBattleRecord.value.lifetimeWinRatioPermille / 10).toFixed(1)}%`
    : '0.0%',
);
const higherEvolutionBattleSummary = computed(() => {
  const record = partnerBattleRecord.value;
  if (!record) return '';
  switch (record.higherEvolutionBand) {
    case 'insufficient_battles':
      return `${Math.max(0, record.minimumCurrentFormBattles - record.currentFormBattles)} more battles are needed in this form before the higher-stage battle check.`;
    case 'blocked':
      return 'The battle condition is blocked because lifetime wins are below 40%.';
    case 'possible':
      return 'The battle record qualifies for the 40% higher-stage evolution roll.';
    case 'elevated':
      return 'The battle record qualifies for the 70% higher-stage evolution roll.';
    case 'guaranteed':
      return 'The battle record fully satisfies the higher-stage battle condition.';
  }
  return '';
});
const partnerHealth = computed(() => {
  const current = session.partnerHealth;
  return current?.petId === partner.value?.petId ? current : null;
});
const partnerInjury = computed(() => {
  const petId = partner.value?.petId;
  return petId ? (session.partnerInjuries.find((injury) => injury.petId === petId) ?? null) : null;
});
const currentInjuryEvents = computed(() => {
  const petId = partner.value?.petId;
  return petId ? session.injuryEvents.filter((event) => event.petId === petId) : [];
});
const activeInjuryCall = computed(() => {
  const petId = partner.value?.petId;
  return (
    session.injuryCalls.find((call) => call.petId === petId && call.status === 'offered') ?? null
  );
});
const permanentWound = computed(() => {
  const petId = partner.value?.petId;
  return petId ? (session.permanentWounds.find((wound) => wound.petId === petId) ?? null) : null;
});
const injuryRecoveryRemainingSeconds = computed(() => {
  const readyAt = partnerInjury.value?.recoveryReadyAt;
  return readyAt ? Math.max(0, Math.ceil((Date.parse(readyAt) - now.value) / 1000)) : null;
});
const permanentWoundModifierDisplay = computed(() => {
  const wound = permanentWound.value;
  if (!wound) return null;
  const stat = wound.stat === 'maximumHealth' ? 'maximum health' : wound.stat;
  return `${stat} ${((wound.multiplierMilli - 1000) / 10).toFixed(1)}%`;
});
const partnerLifecycle = computed(() => {
  const petId = partner.value?.petId;
  return petId
    ? (session.partnerLifecycles.find((lifecycle) => lifecycle.petId === petId) ?? null)
    : null;
});
const partnerLifecycleEvents = computed(() => {
  const petId = partner.value?.petId;
  return petId ? session.lifecycleEvents.filter((event) => event.petId === petId) : [];
});
const partnerCritical = computed(
  () =>
    partnerLifecycle.value?.mortalityStatus === 'critical_pending_notice' ||
    partnerLifecycle.value?.mortalityStatus === 'critical',
);
const partnerBiologicalAgeDisplay = computed(() => {
  const seconds = partnerLifecycle.value?.biologicalAgeSeconds ?? 0;
  const days = Math.floor(seconds / 86_400);
  const hours = Math.floor((seconds % 86_400) / 3_600);
  return days > 0 ? `${days}d ${hours}h` : `${hours}h`;
});
const partnerLifeStageDisplay = computed(() => {
  switch (partnerLifecycle.value?.lifeStage) {
    case 'mature':
      return 'Mature';
    case 'senior':
      return 'Senior';
    case 'frail':
      return 'Frail';
    default:
      return 'Young';
  }
});
const mortalityCauseDisplay = computed(() => {
  switch (partnerLifecycle.value?.mortalityCause) {
    case 'mortality.natural_age':
      return 'natural end of life';
    case 'mortality.care_mistakes':
      return 'repeated missed care';
    case 'mortality.frail_care_mistakes':
      return 'late-life care failure';
    case 'mortality.condition_episodes':
      return 'repeated illness';
    case 'mortality.injury_episodes':
      return 'repeated injury';
    case 'mortality.untreated_condition':
      return 'an untreated serious condition';
    default:
      return 'a critical biological collapse';
  }
});
const rescueDeadlineRemainingSeconds = computed(() => {
  const deadline =
    partnerLifecycle.value?.rescueDeadlineAt ?? partnerLifecycle.value?.absoluteDeadlineAt;
  return deadline ? Math.max(0, Math.ceil((Date.parse(deadline) - now.value) / 1000)) : null;
});
const displayedRescuePoints = computed(() =>
  Math.min(
    partnerLifecycle.value?.rescueRequiredPoints ?? 100,
    (partnerLifecycle.value?.rescuePoints ?? 0) + rescueTapBuffer.value,
  ),
);
const rescueProgressPercent = computed(() => {
  const required = partnerLifecycle.value?.rescueRequiredPoints ?? 100;
  return required > 0
    ? Math.min(100, Math.round((displayedRescuePoints.value / required) * 100))
    : 0;
});
const activeHealthCall = computed(() => {
  const petId = partner.value?.petId;
  return (
    session.healthCalls.find((call) => call.petId === petId && call.status === 'offered') ?? null
  );
});
const currentHealthEvents = computed(() => {
  const petId = partner.value?.petId;
  return petId ? session.healthEvents.filter((event) => event.petId === petId) : [];
});
const recoveryRemainingSeconds = computed(() => {
  const readyAt = partnerHealth.value?.recoveryReadyAt;
  return readyAt ? Math.max(0, Math.ceil((Date.parse(readyAt) - now.value) / 1000)) : null;
});
const visibleCareCalls = computed(() =>
  careCalls.value
    .filter(
      (call) =>
        call.mistakeKind !== 'sleep_preparation' ||
        call.status !== 'scheduled' ||
        Date.parse(call.availableAt) <= now.value,
    )
    .map((call) => {
      const availableAt = Date.parse(call.availableAt);
      const graceDeadline = Date.parse(call.graceDeadline);
      const effectiveStatus =
        call.status === 'resolved'
          ? 'resolved'
          : now.value > graceDeadline
            ? 'expired'
            : now.value >= availableAt
              ? 'offered'
              : 'scheduled';
      return {
        ...call,
        effectiveStatus,
        availableInSeconds: Math.max(0, Math.ceil((availableAt - now.value) / 1000)),
        responseSeconds: Math.max(0, Math.ceil((graceDeadline - now.value) / 1000)),
      };
    }),
);
const pollenCinderlynReadiness = computed(() => {
  const current = session.pollenCinderlynReadiness;
  return current?.petId === partner.value?.petId ? current : null;
});
const pollenRookieRoutes = computed(() => {
  const petId = partner.value?.petId;
  return petId ? session.pollenRookieRoutes.filter((route) => route.petId === petId) : [];
});
const championReadiness = computed(() => {
  const current = session.championReadiness;
  return current?.petId === partner.value?.petId ? current : null;
});
const ultimateReadiness = computed(() => {
  const current = session.ultimateReadiness;
  return current?.petId === partner.value?.petId ? current : null;
});
const kernoxReadiness = computed(() => {
  const current = session.kernoxReadiness;
  return current?.petId === partner.value?.petId ? current : null;
});
const hearthloomReadiness = computed(() => {
  const current = session.hearthloomReadiness;
  return current?.petId === partner.value?.petId ? current : null;
});
const cinderlynMaturityRemainingSeconds = computed(() => {
  const readyAt = pollenCinderlynReadiness.value?.maturityReadyAt;
  return readyAt ? Math.max(0, Math.ceil((Date.parse(readyAt) - now.value) / 1000)) : null;
});
function rookieResonanceDisplay(state: 'forming' | 'responding' | 'ready'): string {
  switch (state) {
    case 'ready':
      return 'Recognized';
    case 'responding':
      return 'Signal responding';
    default:
      return 'Signal forming';
  }
}
const careEvidenceMetrics = computed(() => {
  const current = careEvidence.value;
  if (!current) return [];
  return [
    { label: 'Actions this form', value: current.currentFormActionCount },
    { label: 'Food', value: current.currentFormFeedCount },
    { label: 'Training', value: current.currentFormTrainingCount },
    { label: 'Cleaning', value: current.currentFormCleaningCount },
    {
      label: 'Sleep routine',
      value: current.currentFormSleepCount + current.currentFormWakeCount,
    },
    { label: 'Action variety', value: current.currentFormDistinctActionCount },
  ];
});
const partnerBond = computed(() => {
  const current = session.partnerBond;
  return current?.petId === partner.value?.petId ? current : null;
});
const partnerPersonality = computed(() => {
  const current = session.partnerPersonality;
  return current?.petId === partner.value?.petId ? current : null;
});
const partnerEnvironment = computed(() => {
  const current = session.partnerEnvironment;
  return current?.petId === partner.value?.petId ? current : null;
});
const partnerTerrarium = computed(() => {
  const petId = partner.value?.petId;
  return petId
    ? (session.partnerTerrariums.find((terrarium) => terrarium.petId === petId) ?? null)
    : null;
});
const partnerWasteItems = computed(() => {
  const petId = partner.value?.petId;
  return petId ? session.partnerWasteItems.filter((item) => item.petId === petId) : [];
});
const raisingPartners = computed(() =>
  session.partnerLibrary
    .filter((entry) => entry.status === 'active')
    .map((entry) => ({
      petId: entry.petId,
      displayName: entry.displayName,
      nickname: entry.nickname,
      stage: entry.stage,
      selected: entry.selected,
      level: entry.level,
    })),
);
const randomEvent = computed(() => {
  const current = session.randomEvent;
  return current?.petId === partner.value?.petId ? current : null;
});
const randomEventChoices = computed(() => {
  const instanceId = randomEvent.value?.id;
  return instanceId
    ? session.randomEventChoices.filter((choice) => choice.instanceId === instanceId)
    : [];
});
const randomEventOutcomes = computed(() => {
  const instanceId = randomEvent.value?.id ?? session.randomEventOutcomes.at(-1)?.instanceId;
  return instanceId
    ? session.randomEventOutcomes.filter((outcome) => outcome.instanceId === instanceId)
    : [];
});
const randomEventRemainingSeconds = computed(() => {
  const deadline = randomEvent.value?.responseDeadline;
  return deadline ? Math.max(0, Math.ceil((Date.parse(deadline) - now.value) / 1000)) : null;
});
function installedTerrariumDecorationKey(slot: TerrariumSlotKey): string | null {
  const terrarium = partnerTerrarium.value;
  if (!terrarium) return null;
  switch (slot) {
    case 'temperature':
      return terrarium.temperatureControlKey;
    case 'humidity':
      return terrarium.humidityControlKey;
    case 'lighting':
      return terrarium.lightingControlKey;
    case 'water':
      return terrarium.waterControlKey;
  }
}
function installedTerrariumDecorationDisplayName(slot: TerrariumSlotKey): string | null {
  const terrarium = partnerTerrarium.value;
  if (!terrarium) return null;
  switch (slot) {
    case 'temperature':
      return terrarium.temperatureControlDisplayName;
    case 'humidity':
      return terrarium.humidityControlDisplayName;
    case 'lighting':
      return terrarium.lightingControlDisplayName;
    case 'water':
      return terrarium.waterControlDisplayName;
  }
}
const terrariumSlots = computed(() =>
  pulseglassEnvironmentRuleset.terrarium.slots.map((slot) => ({
    ...slot,
    installedKey: installedTerrariumDecorationKey(slot.key),
    installedDisplayName: installedTerrariumDecorationDisplayName(slot.key),
    decorations: pulseglassEnvironmentRuleset.terrarium.decorations.filter(
      (decoration) => decoration.slot === slot.key,
    ),
  })),
);
const terrariumConditions = computed(() => {
  const terrarium = partnerTerrarium.value;
  if (!terrarium) return [];
  return [
    { key: 'temperature', label: 'Temperature', value: terrarium.temperature },
    { key: 'humidity', label: 'Humidity', value: terrarium.humidity },
    { key: 'light', label: 'Light', value: terrarium.light },
    { key: 'water', label: 'Water', value: terrarium.water },
  ];
});
const terrariumComfortDisplay = computed(() => {
  switch (partnerTerrarium.value?.comfortState) {
    case 'thriving':
      return 'Thriving';
    case 'comfortable':
      return 'Comfortable';
    case 'unsettled':
      return 'Unsettled';
    case 'distressed':
      return 'Distressed';
    default:
      return 'Unknown';
  }
});
const terrariumAgePaceDisplay = computed(() => {
  const rate = partnerTerrarium.value?.biologicalAgeRateMilli;
  return rate == null ? 'Unknown' : `${Math.round(rate / 10)}% biological-age pace`;
});
const personalityStateDisplay = computed(() => {
  switch (partnerPersonality.value?.developmentState) {
    case 'stable':
      return 'Stable pattern';
    case 'emerging':
      return 'Emerging pattern';
    default:
      return 'Signals forming';
  }
});
const environmentStateDisplay = computed(() => {
  switch (partnerEnvironment.value?.developmentState) {
    case 'stable':
      return 'Stable affinity';
    case 'emerging':
      return 'Affinity emerging';
    default:
      return 'Environment unknown';
  }
});
const bondProgressPercent = computed(() => {
  const current = partnerBond.value;
  if (!current || current.experienceForNextLevel === null) return 100;
  if (current.experienceForNextLevel <= 0) return 100;
  return Math.min(
    100,
    Math.max(0, Math.round((current.experienceIntoLevel / current.experienceForNextLevel) * 100)),
  );
});
const careDisabled = computed(() => !session.isReady || session.careCommandPending);
const trainingDisabled = computed(
  () =>
    careDisabled.value ||
    partner.value?.asleep === true ||
    partnerHealth.value?.status !== 'healthy' ||
    activeTrainingSession.value !== null,
);
const environmentDisabled = computed(
  () => !session.isReady || session.environmentCommandPending || partnerCritical.value,
);

watch(
  activeTrainingSession,
  (training) => {
    if (!training) {
      trainingSessionAnchor.value = null;
      return;
    }
    if (trainingSessionAnchor.value?.sessionId === training.id) return;
    const observedAt = performance.now();
    trainingClock.value = observedAt;
    trainingSessionAnchor.value = Object.freeze({
      sessionId: training.id,
      highResolutionStartedAt: observedAt,
    });
  },
  { immediate: true },
);

onMounted(() => {
  timer = setInterval(() => {
    now.value = Date.now();
  }, 1000);
  const animateTraining = () => {
    trainingClock.value = performance.now();
    trainingAnimationFrame = window.requestAnimationFrame(animateTraining);
  };
  trainingAnimationFrame = window.requestAnimationFrame(animateTraining);
});
onUnmounted(() => {
  if (timer) clearInterval(timer);
  if (trainingAnimationFrame !== undefined) {
    window.cancelAnimationFrame(trainingAnimationFrame);
  }
  if (rescueFlushTimer) clearTimeout(rescueFlushTimer);
  if (rescueHoldTimer) clearInterval(rescueHoldTimer);
});

watch(
  [randomEvent, randomEventRemainingSeconds, () => session.randomEventCommandPending],
  ([event, remaining, commandPending]) => {
    if (
      !event ||
      event.status !== 'offered' ||
      event.shape !== 'timed_choice' ||
      remaining !== 0 ||
      commandPending ||
      expiryRequestInstanceId.value === event.id
    ) {
      return;
    }
    const safeDefault = randomEventChoices.value.find((choice) => choice.isDefault);
    if (!safeDefault) return;
    expiryRequestInstanceId.value = event.id;
    void resolveEvent(safeDefault.choiceKey);
  },
);

async function acknowledge(): Promise<void> {
  if (!egg.value) return;
  await session.acknowledgeEgg({ eggId: egg.value.eggId });
}

async function hatch(): Promise<void> {
  if (!egg.value || !estimatedReady.value) return;
  await session.hatchEgg({ eggId: egg.value.eggId });
}

async function performCare(action: () => Promise<void>): Promise<void> {
  careError.value = null;
  try {
    await action();
  } catch (error) {
    careError.value = error instanceof Error ? error.message : 'Partner care action failed';
  }
}

async function saveDailyRoutine(): Promise<void> {
  const match = /^(\d{2}):(\d{2})$/.exec(wakeTimeInput.value);
  routineError.value = null;
  if (!match) {
    routineError.value = 'Choose a valid wake-up time.';
    return;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) {
    routineError.value = 'Choose a valid wake-up time.';
    return;
  }
  try {
    await session.updateDailyRoutine(hours * 60 + minutes);
    wakeTimeDraft.value = null;
  } catch (error) {
    routineError.value = error instanceof Error ? error.message : 'Daily routine update failed';
  }
}

async function startTraining(programKey: string): Promise<void> {
  await performCare(() => session.startTraining(programKey));
}

async function stopTraining(): Promise<void> {
  const training = activeTrainingSession.value;
  if (!training || !trainingCanStop.value) return;
  await performCare(() => session.completeTraining(training.id, trainingElapsedMilliseconds.value));
}

async function startHealthTreatment(): Promise<void> {
  const treatmentKey = partnerHealth.value?.treatmentKey;
  if (!treatmentKey) return;
  healthError.value = null;
  try {
    await session.startHealthTreatment(treatmentKey);
  } catch (error) {
    healthError.value = error instanceof Error ? error.message : 'Health treatment failed';
  }
}

async function startInjuryTreatment(): Promise<void> {
  const treatmentKey = partnerInjury.value?.treatmentKey;
  if (!treatmentKey) return;
  injuryError.value = null;
  try {
    await session.startInjuryTreatment(treatmentKey);
  } catch (error) {
    injuryError.value = error instanceof Error ? error.message : 'Injury treatment failed';
  }
}

async function acknowledgeMortalityNotice(): Promise<void> {
  const lifecycle = partnerLifecycle.value;
  if (!lifecycle?.canAcknowledgeNotice) return;
  mortalityError.value = null;
  try {
    await session.acknowledgeMortalityNotice(lifecycle.petId);
  } catch (error) {
    mortalityError.value =
      error instanceof Error ? error.message : 'The rescue alarm could not open';
  }
}

function scheduleRescueFlush(): void {
  if (
    rescueHoldActive.value ||
    rescueFlushTimer ||
    rescueFlushPending.value ||
    rescueTapBuffer.value <= 0
  ) {
    return;
  }
  rescueFlushTimer = setTimeout(() => {
    rescueFlushTimer = undefined;
    void flushRescueBuffer();
  }, 240);
}

function queueRescuePoint(): void {
  const lifecycle = partnerLifecycle.value;
  if (!lifecycle?.canRescue || displayedRescuePoints.value >= lifecycle.rescueRequiredPoints)
    return;
  rescueTapBuffer.value += 1;
  if (rescueTapBuffer.value >= 20) {
    if (rescueFlushTimer) clearTimeout(rescueFlushTimer);
    rescueFlushTimer = undefined;
    void flushRescueBuffer();
    return;
  }
  scheduleRescueFlush();
}

async function flushRescueBuffer(): Promise<void> {
  const lifecycle = partnerLifecycle.value;
  if (!lifecycle?.canRescue || rescueFlushPending.value || rescueTapBuffer.value <= 0) return;
  const points = Math.min(20, rescueTapBuffer.value);
  rescueTapBuffer.value -= points;
  rescueFlushPending.value = true;
  mortalityError.value = null;
  try {
    await session.submitMortalityRescueInput(lifecycle.petId, points);
  } catch (error) {
    rescueTapBuffer.value += points;
    mortalityError.value = error instanceof Error ? error.message : 'Stabilization input failed';
  } finally {
    rescueFlushPending.value = false;
    scheduleRescueFlush();
  }
}

function startRescueHold(): void {
  rescueHoldActive.value = true;
  queueRescuePoint();
  if (rescueHoldTimer) clearInterval(rescueHoldTimer);
  rescueHoldTimer = setInterval(queueRescuePoint, 100);
}

function stopRescueHold(): void {
  rescueHoldActive.value = false;
  if (!rescueHoldTimer) return;
  clearInterval(rescueHoldTimer);
  rescueHoldTimer = undefined;
  scheduleRescueFlush();
}

watch(
  () => partnerLifecycle.value?.mortalityStatus,
  (status) => {
    if (status === 'critical') return;
    rescueTapBuffer.value = 0;
    stopRescueHold();
  },
);

async function evolve(): Promise<void> {
  if (automaticEvolutionClock.value) return;
  const routeKey = partner.value?.evolutionRouteKey;
  if (!routeKey || !partner.value?.evolutionReady || !estimatedEvolutionReady.value) return;
  evolutionError.value = null;
  try {
    await session.evolvePartner(routeKey);
  } catch (error) {
    evolutionError.value = error instanceof Error ? error.message : 'Evolution failed';
  }
}

async function placeTerrariumDecoration(
  slotKey: TerrariumSlotKey,
  decorationKey: string,
): Promise<void> {
  environmentError.value = null;
  try {
    await session.placeTerrariumDecoration(slotKey, decorationKey);
  } catch (error) {
    environmentError.value =
      error instanceof Error ? error.message : 'Terrarium decoration could not be installed';
  }
}

async function removeTerrariumDecoration(slotKey: TerrariumSlotKey): Promise<void> {
  environmentError.value = null;
  try {
    await session.removeTerrariumDecoration(slotKey);
  } catch (error) {
    environmentError.value =
      error instanceof Error ? error.message : 'Terrarium decoration could not be removed';
  }
}

async function setTerrariumBackground(backgroundKey: TerrariumBackgroundKey): Promise<void> {
  environmentError.value = null;
  try {
    await session.setTerrariumBackground(backgroundKey);
  } catch (error) {
    environmentError.value =
      error instanceof Error ? error.message : 'Terrarium background could not be changed';
  }
}

async function selectTerrariumPartner(petId: PetId): Promise<void> {
  partnerSelectionError.value = null;
  try {
    await session.selectPartner(petId);
  } catch (error) {
    partnerSelectionError.value =
      error instanceof Error ? error.message : 'The selected terrarium could not be opened';
  }
}

async function resolveEvent(choiceKey: string): Promise<void> {
  randomEventError.value = null;
  try {
    await session.resolveRandomEvent(choiceKey);
  } catch (error) {
    expiryRequestInstanceId.value = null;
    randomEventError.value =
      error instanceof Error ? error.message : 'Random-event choice could not be resolved';
  }
}

async function dismissEvent(): Promise<void> {
  randomEventError.value = null;
  try {
    await session.dismissRandomEvent();
  } catch (error) {
    randomEventError.value =
      error instanceof Error ? error.message : 'Random event could not be dismissed';
  }
}
</script>

<template>
  <section aria-labelledby="habitat-heading">
    <div v-if="!partner">
      <p class="text-sm font-semibold text-cyan-300">
        {{ allPartnersStored ? 'Library storage' : 'Active partner' }}
      </p>
      <h1 id="habitat-heading" class="mt-2 text-3xl font-semibold tracking-tight text-stone-100">
        Habitat
      </h1>
      <p class="mt-3 max-w-2xl text-base leading-7 text-stone-400">
        <template v-if="allPartnersStored">
          Every partner is currently stored in the Library. Their care, biological age, sleep,
          training, digestion, sanitation, event, and evolution clocks are fully paused.
        </template>
        <template v-else>
          Your first signal is stabilizing. The server owns readiness; this countdown is an estimate
          derived from the authoritative ready-at timestamp.
        </template>
      </p>
      <RouterLink
        v-if="allPartnersStored"
        class="mt-5 inline-flex rounded-xl bg-cyan-700 px-4 py-2 text-sm font-semibold text-white"
        to="/partners"
        data-testid="open-stored-partners"
      >
        Open partner library
      </RouterLink>
    </div>
    <h1 v-else id="habitat-heading" class="sr-only">Habitat</h1>

    <article v-if="partner" class="mt-8" data-testid="active-partner">
      <section
        v-if="partnerLifecycle?.mortalityStatus === 'critical_pending_notice'"
        class="mb-6 overflow-hidden rounded-3xl border-2 border-red-400 bg-gradient-to-br from-red-950 via-rose-950 to-stone-950 p-6 text-white shadow-2xl"
        role="alertdialog"
        aria-labelledby="mortality-alert-heading"
        aria-describedby="mortality-alert-summary"
        data-testid="mortality-critical-notice"
      >
        <p class="text-xs font-black uppercase tracking-[0.28em] text-red-300">Critical signal</p>
        <h2 id="mortality-alert-heading" class="mt-3 text-3xl font-black tracking-tight">
          {{ partner.nickname ?? partnerDisplayName }} needs immediate help
        </h2>
        <p id="mortality-alert-summary" class="mt-3 max-w-3xl text-sm leading-7 text-red-100">
          A critical collapse caused by {{ mortalityCauseDisplay }} has frozen every other activity.
          Opening the rescue begins a two-minute stabilization window. The partner cannot train,
          battle, evolve, or move to the library until this is resolved.
        </p>
        <div class="mt-5 flex flex-wrap items-center gap-4">
          <button
            type="button"
            class="rounded-2xl bg-red-500 px-6 py-3 text-sm font-black text-white shadow-lg shadow-red-950/40 transition hover:bg-red-400 disabled:cursor-wait disabled:opacity-60"
            :disabled="session.mortalityCommandPending || !session.isReady"
            data-testid="acknowledge-mortality-notice"
            @click="acknowledgeMortalityNotice"
          >
            {{ session.mortalityCommandPending ? 'Opening rescue…' : 'Begin emergency rescue' }}
          </button>
          <span class="font-mono text-xs text-red-200" data-testid="mortality-notice-deadline">
            Absolute response limit: {{ rescueDeadlineRemainingSeconds ?? 0 }}s
          </span>
        </div>
        <p v-if="mortalityError" class="mt-4 text-sm font-semibold text-red-200" role="alert">
          {{ mortalityError }}
        </p>
      </section>

      <section
        v-else-if="partnerLifecycle?.mortalityStatus === 'critical'"
        class="mb-6 overflow-hidden rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-stone-950 via-amber-950 to-red-950 p-6 text-white shadow-2xl"
        role="alertdialog"
        aria-labelledby="rescue-heading"
        aria-describedby="rescue-summary"
        data-testid="mortality-rescue"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-black uppercase tracking-[0.28em] text-amber-300">
              Emergency stabilization
            </p>
            <h2 id="rescue-heading" class="mt-3 text-3xl font-black tracking-tight">
              Keep the pulse moving
            </h2>
            <p id="rescue-summary" class="mt-3 max-w-3xl text-sm leading-7 text-amber-100">
              Tap repeatedly or hold the button. Inputs are grouped locally and verified by the
              server. Reach {{ partnerLifecycle.rescueRequiredPoints }} stabilization points before
              the rescue window closes.
            </p>
          </div>
          <span
            class="rounded-full border border-amber-300/50 bg-black/30 px-4 py-2 font-mono text-sm font-bold text-amber-200"
            data-testid="mortality-rescue-countdown"
          >
            {{ rescueDeadlineRemainingSeconds ?? 0 }}s
          </span>
        </div>

        <div class="mt-6">
          <div class="flex items-end justify-between gap-3">
            <p class="text-sm font-bold text-amber-100">Stabilization</p>
            <p class="font-mono text-lg font-black" data-testid="mortality-rescue-points">
              {{ displayedRescuePoints }} / {{ partnerLifecycle.rescueRequiredPoints }}
            </p>
          </div>
          <div
            class="mt-2 h-4 overflow-hidden rounded-full border border-white/20 bg-black/40"
            role="progressbar"
            :aria-valuenow="displayedRescuePoints"
            aria-valuemin="0"
            :aria-valuemax="partnerLifecycle.rescueRequiredPoints"
          >
            <div
              class="h-full rounded-full bg-gradient-to-r from-red-500 via-amber-400 to-lime-300 transition-[width] duration-150"
              :style="{ width: `${rescueProgressPercent}%` }"
            />
          </div>
        </div>

        <button
          type="button"
          class="mt-6 w-full select-none rounded-2xl border border-amber-200/60 bg-amber-400 px-6 py-5 text-lg font-black text-stone-950 shadow-xl shadow-black/30 transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="!session.isReady || rescueDeadlineRemainingSeconds === 0"
          data-testid="mortality-rescue-input"
          @pointerdown.prevent="startRescueHold"
          @pointerup.prevent="stopRescueHold"
          @pointercancel.prevent="stopRescueHold"
          @pointerleave.prevent="stopRescueHold"
          @keydown.space.prevent="queueRescuePoint"
          @keydown.enter.prevent="queueRescuePoint"
        >
          {{ rescueFlushPending ? 'Stabilizing… keep going' : 'Tap or hold to stabilize' }}
        </button>
        <p class="mt-3 text-center text-xs text-amber-200">
          Rescue attempts survive reconnects. Leaving this screen does not reset server progress.
        </p>
        <p v-if="mortalityError" class="mt-4 text-sm font-semibold text-red-200" role="alert">
          {{ mortalityError }}
        </p>
      </section>

      <section
        v-if="partnerLifecycle"
        class="mb-6 grid gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:grid-cols-4"
        aria-label="Partner lifecycle"
        data-testid="partner-lifecycle"
      >
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-emerald-800">Life stage</p>
          <p class="mt-1 font-bold text-stone-900" data-testid="partner-life-stage">
            {{ partnerLifeStageDisplay }}
          </p>
        </div>
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Biological age
          </p>
          <p class="mt-1 font-bold text-stone-900" data-testid="partner-biological-age">
            {{ partnerBiologicalAgeDisplay }}
          </p>
        </div>
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-emerald-800">Age pace</p>
          <p class="mt-1 font-bold text-stone-900">
            {{ (partnerLifecycle.biologicalAgeRateMilli / 1000).toFixed(2) }}×
          </p>
        </div>
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-emerald-800">Rescues</p>
          <p class="mt-1 font-bold text-stone-900" data-testid="partner-rescue-count">
            {{ partnerLifecycle.rescueCount }}
          </p>
        </div>
        <details v-if="partnerLifecycleEvents.length" class="sm:col-span-4">
          <summary class="cursor-pointer text-xs font-semibold text-emerald-900">
            Lifecycle history ({{ partnerLifecycleEvents.length }})
          </summary>
          <ol class="mt-3 grid gap-2 sm:grid-cols-2">
            <li
              v-for="event in partnerLifecycleEvents.slice(-6).reverse()"
              :key="event.id"
              class="rounded-xl border border-emerald-100 bg-white p-3 text-xs text-stone-700"
            >
              <strong>{{ event.eventType.replaceAll('_', ' ') }}</strong>
              · {{ new Date(event.occurredAt).toLocaleString() }}
            </li>
          </ol>
        </details>
      </section>

      <TerrariumStage
        v-if="partnerTerrarium"
        :pet-id="partner.petId"
        :display-name="partnerDisplayName"
        :nickname="partner.nickname"
        :species-key="partner.speciesKey"
        :stage="partner.stage"
        :description="partnerDescription"
        :asleep="partner.asleep"
        :state-revision="partner.stateRevision"
        :background-key="partnerTerrarium.backgroundKey"
        :last-state-at="partner.lastStateAt"
        :metrics="partnerMetrics"
        :comfort-display="terrariumComfortDisplay"
        :comfort-state="partnerTerrarium.comfortState"
        :comfort-milli="partnerTerrarium.comfortMilli"
        :preference-display-name="partnerTerrarium.preferenceDisplayName"
        :installed-decoration-count="partnerTerrarium.installedDecorationCount"
        :biological-age-pace-display="terrariumAgePaceDisplay"
        :sanitation-state="partnerTerrarium.sanitationState"
        :active-waste-count="partnerTerrarium.activeWasteCount"
        :hygiene-decay-multiplier-milli="partnerTerrarium.hygieneDecayMultiplierMilli"
        :needs-cleaning="partnerTerrarium.needsCleaning"
        :waste-items="partnerWasteItems"
        :conditions="terrariumConditions"
        :slots="terrariumSlots"
        :raising-partners="raisingPartners"
        :selection-pending="session.libraryCommandPending"
        :environment-pending="session.environmentCommandPending"
        :environment-disabled="environmentDisabled"
        :error-message="environmentError ?? partnerSelectionError"
        @select-partner="selectTerrariumPartner"
        @place-decoration="placeTerrariumDecoration"
        @remove-decoration="removeTerrariumDecoration"
        @set-background="setTerrariumBackground"
      />

      <section
        v-else
        class="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
        aria-label="Partner summary"
      >
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-700">
          {{ partner.stage }} partner
        </p>
        <h2 class="mt-2 text-3xl font-semibold" data-testid="partner-display-name">
          {{ partnerDisplayName }}
        </h2>
        <p class="mt-2 font-mono text-xs text-stone-500" data-testid="pet-id">
          {{ partner.petId }}
        </p>
        <p class="sr-only" data-testid="partner-sleep-state">
          {{ partner.asleep ? 'Asleep' : 'Awake' }}
        </p>
        <p class="sr-only">
          Revision <span data-testid="partner-state-revision">{{ partner.stateRevision }}</span>
        </p>
        <dl class="mt-6 grid gap-4 sm:grid-cols-4">
          <div
            v-for="metric in partnerMetrics"
            :key="metric.label"
            class="rounded-2xl bg-stone-50 p-4"
          >
            <dt class="text-xs uppercase tracking-wider text-stone-500">{{ metric.label }}</dt>
            <dd
              class="mt-2 text-xl font-semibold"
              :data-testid="`partner-${metric.label.toLowerCase()}`"
            >
              {{ metric.value }}
            </dd>
          </div>
        </dl>
      </section>

      <section
        v-if="partnerVPetStatus"
        class="mt-6 grid gap-4 lg:grid-cols-2"
        aria-label="Current form V-Pet status"
        data-testid="vpet-form-status"
      >
        <article class="rounded-2xl border border-rose-200 bg-rose-50 p-5">
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-rose-800">Condition</p>
          <div
            class="mt-3 flex gap-2 text-2xl"
            :aria-label="`${partnerVPetStatus.conditionHearts} of ${partnerVPetStatus.maximumConditionHearts} condition hearts`"
            data-testid="condition-hearts"
          >
            <span
              v-for="heart in partnerVPetStatus.maximumConditionHearts"
              :key="`condition-${heart}`"
              :class="
                heart <= partnerVPetStatus.conditionHearts ? 'text-rose-600' : 'text-stone-300'
              "
              aria-hidden="true"
            >
              ♥
            </span>
          </div>
          <p class="mt-3 text-sm leading-6 text-stone-700">
            An ignored Hunger, Exhaustion, or Prepare for sleep call removes one heart for the rest
            of this form. Calls can expire while the game is closed. Hearts return only after
            evolution.
          </p>
          <p class="mt-2 text-xs font-medium text-stone-600" data-testid="care-mistake-count">
            Care mistakes this form: {{ partnerVPetStatus.careMistakes }}
          </p>
          <dl class="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
            <div class="rounded-xl border border-rose-100 bg-white p-2">
              <dt class="text-stone-500">Hunger</dt>
              <dd class="mt-1 font-bold" data-testid="hunger-mistake-count">
                {{ partnerVPetStatus.hungerMistakes }}
              </dd>
            </div>
            <div class="rounded-xl border border-rose-100 bg-white p-2">
              <dt class="text-stone-500">Exhaustion</dt>
              <dd class="mt-1 font-bold" data-testid="exhaustion-mistake-count">
                {{ partnerVPetStatus.exhaustionMistakes }}
              </dd>
            </div>
            <div class="rounded-xl border border-rose-100 bg-white p-2">
              <dt class="text-stone-500">Sleep</dt>
              <dd class="mt-1 font-bold" data-testid="sleep-mistake-count">
                {{ partnerVPetStatus.sleepPreparationMistakes }}
              </dd>
            </div>
          </dl>
          <div class="mt-4 grid gap-2 text-xs text-stone-600 sm:grid-cols-2">
            <p data-testid="care-stable-window">Stable care: {{ stableCareDisplay }}</p>
            <p data-testid="care-current-streak">
              Current mistake streak: {{ partnerVPetStatus.consecutiveMistakes }}
            </p>
            <p data-testid="care-longest-streak">
              Longest mistake streak: {{ partnerVPetStatus.longestMistakeStreak }}
            </p>
            <p data-testid="care-recovery-count">
              Recovered patterns: {{ partnerVPetStatus.recoveryAfterMistakeCount }}
            </p>
            <p class="sm:col-span-2" data-testid="care-successful-responses">
              Timely responses since last mistake:
              {{ partnerVPetStatus.successfulResponsesSinceLastMistake }}
            </p>
          </div>
        </article>

        <article class="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-amber-800">Effort</p>
          <div
            class="mt-3 flex gap-2 text-2xl"
            :aria-label="`${partnerVPetStatus.effortHearts} of ${partnerVPetStatus.maximumEffortHearts} effort hearts`"
            data-testid="effort-hearts"
          >
            <span
              v-for="heart in partnerVPetStatus.maximumEffortHearts"
              :key="`effort-${heart}`"
              :class="heart <= partnerVPetStatus.effortHearts ? 'text-amber-600' : 'text-stone-300'"
              aria-hidden="true"
            >
              ◆
            </span>
          </div>
          <p class="mt-3 text-sm leading-6 text-stone-700">
            Every {{ partnerVPetStatus.trainingsPerEffortHeart }} completed trainings grants one
            Effort Heart, regardless of the minigame grade.
          </p>
          <p class="mt-2 text-xs font-medium text-stone-600" data-testid="effort-progress">
            {{ partnerVPetStatus.completedTrainings }} trainings completed
            <template v-if="partnerVPetStatus.trainingsUntilNextEffortHeart > 0">
              · {{ partnerVPetStatus.trainingsUntilNextEffortHeart }} until the next heart
            </template>
            <template v-else> · maximum effort reached </template>
          </p>
        </article>
      </section>

      <section
        v-if="careMistakeEvents.length > 0"
        class="mt-6 rounded-2xl border border-rose-200 bg-white p-5"
        aria-labelledby="care-mistake-history-heading"
        data-testid="care-mistake-history"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-rose-800">
              Care history
            </p>
            <h3 id="care-mistake-history-heading" class="mt-2 text-lg font-semibold">
              Recent missed calls
            </h3>
          </div>
          <span class="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800">
            {{ careMistakeEvents.length }} recorded
          </span>
        </div>
        <ol class="mt-4 grid gap-3 sm:grid-cols-2">
          <li
            v-for="event in careMistakeEvents.slice(0, 6)"
            :key="event.id"
            class="rounded-xl border border-rose-100 bg-rose-50 p-4"
            :data-testid="`care-mistake-event-${event.mistakeKind}`"
          >
            <div class="flex items-start justify-between gap-3">
              <p class="font-semibold">{{ careMistakeKindDisplay(event.mistakeKind) }}</p>
              <span class="text-xs uppercase tracking-wide text-rose-700">{{
                event.severity
              }}</span>
            </div>
            <p class="mt-2 text-sm text-stone-700">
              Condition {{ event.conditionHeartsBefore }} → {{ event.conditionHeartsAfter }} · Total
              mistakes {{ event.totalMistakesAfter }}
            </p>
            <p class="mt-2 text-xs text-stone-500">
              {{ new Date(event.occurredAt).toLocaleString() }}
              <template v-if="event.mistakeKind !== 'sleep_preparation'">
                · Need value at expiry: {{ event.needValueAtExpiry }}
              </template>
            </p>
          </li>
        </ol>
      </section>

      <section
        v-if="partnerBattleRecord"
        class="mt-6 rounded-2xl border border-sky-200 bg-sky-50 p-5"
        aria-label="Partner battle record"
        data-testid="partner-battle-record"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-sky-800">
              Battle record
            </p>
            <p class="mt-2 text-sm leading-6 text-stone-700">
              Higher-stage growth checks battles from the current form and the win ratio across the
              partner's whole life.
            </p>
          </div>
          <p
            class="rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-semibold text-sky-900"
            data-testid="battle-evolution-band"
          >
            {{ Math.round(partnerBattleRecord.higherEvolutionChancePermille / 10) }}% battle tier
          </p>
        </div>

        <div class="mt-5 grid gap-3 sm:grid-cols-3">
          <div class="rounded-xl border border-sky-100 bg-white p-4">
            <p class="text-xs font-semibold uppercase tracking-wide text-stone-500">This form</p>
            <p class="mt-2 text-2xl font-bold text-stone-900" data-testid="current-form-battles">
              {{ partnerBattleRecord.currentFormBattles }} /
              {{ partnerBattleRecord.minimumCurrentFormBattles }}
            </p>
            <p class="mt-1 text-xs text-stone-600">
              {{ partnerBattleRecord.currentFormWins }}W ·
              {{ partnerBattleRecord.currentFormLosses }}L ·
              {{ partnerBattleRecord.currentFormDraws }}D
            </p>
          </div>
          <div class="rounded-xl border border-sky-100 bg-white p-4">
            <p class="text-xs font-semibold uppercase tracking-wide text-stone-500">Lifetime</p>
            <p class="mt-2 text-2xl font-bold text-stone-900" data-testid="lifetime-battles">
              {{ partnerBattleRecord.lifetimeBattles }} battles
            </p>
            <p class="mt-1 text-xs text-stone-600">
              {{ partnerBattleRecord.lifetimeWins }}W · {{ partnerBattleRecord.lifetimeLosses }}L ·
              {{ partnerBattleRecord.lifetimeDraws }}D
            </p>
          </div>
          <div class="rounded-xl border border-sky-100 bg-white p-4">
            <p class="text-xs font-semibold uppercase tracking-wide text-stone-500">Win ratio</p>
            <p class="mt-2 text-2xl font-bold text-stone-900" data-testid="lifetime-win-ratio">
              {{ partnerLifetimeWinRatio }}
            </p>
            <p class="mt-1 text-xs text-stone-600">Draws count as completed battles, not wins.</p>
          </div>
        </div>

        <p class="mt-4 text-sm font-medium text-sky-950" data-testid="battle-tier-summary">
          {{ higherEvolutionBattleSummary }}
        </p>
      </section>

      <section
        v-if="automaticEvolutionClock"
        class="mt-8 rounded-2xl border border-cyan-200 bg-cyan-50 p-5"
        aria-labelledby="automatic-growth-heading"
        data-testid="automatic-evolution-window"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-800">
              Automatic growth
            </p>
            <h3 id="automatic-growth-heading" class="mt-2 text-xl font-semibold text-stone-950">
              {{
                automaticEvolutionFailed
                  ? 'This form has reached a stable limit'
                  : 'This form is developing on its own'
              }}
            </h3>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-700">
              {{
                automaticEvolutionClock.publicHint ??
                'Care, training, environment, and time shape the form that emerges.'
              }}
            </p>
          </div>
          <span
            class="rounded-full border border-cyan-300 bg-white px-3 py-1.5 text-xs font-semibold"
            data-testid="evolution-readiness"
          >
            {{
              automaticEvolutionFailed
                ? 'Natural evolution closed'
                : automaticEvolutionClock.paused
                  ? 'Growth paused'
                  : 'Growing automatically'
            }}
          </span>
        </div>
        <div v-if="!automaticEvolutionFailed" class="mt-4 flex flex-wrap items-center gap-4">
          <span class="font-mono text-sm" data-testid="evolution-countdown">
            {{ automaticEvolutionRemainingSeconds }}s remaining
          </span>
          <span class="text-sm text-stone-600">
            No confirmation is needed. The server will resolve the transformation when the window
            closes.
          </span>
        </div>
        <p v-else class="mt-4 text-sm text-stone-600" data-testid="evolution-window-result">
          The automatic attempt has been recorded. Additional care or battles will not reopen this
          form's natural evolution window.
        </p>
      </section>

      <section
        v-else-if="partner.evolutionRouteKey && partner.evolutionReadyAt"
        class="mt-8 rounded-2xl border border-cyan-200 bg-cyan-50 p-5"
        aria-labelledby="growth-heading"
        data-testid="partner-growth"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-800">
              Growth signal
            </p>
            <h3 id="growth-heading" class="mt-2 text-xl font-semibold text-stone-950">
              {{ partner.evolutionTargetDisplayName ?? 'Next form' }} stabilization
            </h3>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-700">
              {{ partner.evolutionHint }}
            </p>
          </div>
          <span
            class="rounded-full border border-cyan-300 bg-white px-3 py-1.5 text-xs font-semibold"
            data-testid="evolution-readiness"
          >
            {{ partner.evolutionReady ? 'Ready to evolve' : 'Requirements forming' }}
          </span>
        </div>
        <div class="mt-4 flex flex-wrap items-center gap-4">
          <span class="font-mono text-sm" data-testid="evolution-countdown">
            {{ evolutionRemainingSeconds }}s remaining
          </span>
          <button
            v-if="estimatedEvolutionReady && partner.evolutionReady"
            type="button"
            class="rounded-xl bg-cyan-800 px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
            :disabled="session.evolutionCommandPending"
            data-testid="evolve-partner"
            @click="evolve"
          >
            {{
              session.evolutionCommandPending
                ? 'Evolving…'
                : `Evolve into ${partner.evolutionTargetDisplayName ?? 'the next form'}`
            }}
          </button>
        </div>
        <p
          v-if="evolutionError"
          class="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          role="alert"
          data-testid="evolution-error"
        >
          {{ evolutionError }}
        </p>

        <div
          v-if="championReadiness"
          class="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          data-testid="champion-readiness"
        >
          <template v-if="championReadiness.fallbackRoute">
            <div class="rounded-xl border border-cyan-200 bg-white p-3">
              <p class="text-xs uppercase tracking-wider text-stone-500">Recovery signals</p>
              <p class="mt-1 font-semibold" data-testid="champion-instability-progress">
                {{ championReadiness.instabilitySignalCount }} /
                {{ championReadiness.requiredInstabilitySignalCount }}
              </p>
            </div>
            <div class="rounded-xl border border-cyan-200 bg-white p-3">
              <p class="text-xs uppercase tracking-wider text-stone-500">Route priority</p>
              <p class="mt-1 font-semibold" data-testid="champion-priority-progress">
                {{
                  championReadiness.higherPriorityRouteReady
                    ? 'Stable route takes priority'
                    : 'Recovery route available'
                }}
              </p>
            </div>
            <div class="rounded-xl border border-cyan-200 bg-white p-3">
              <p class="text-xs uppercase tracking-wider text-stone-500">Recovery identity</p>
              <p class="mt-1 font-semibold" data-testid="champion-recovery-progress">
                {{ championReadiness.recoverySignalReady ? 'Established' : 'Still forming' }}
              </p>
            </div>
          </template>
          <template v-else>
            <div class="rounded-xl border border-cyan-200 bg-white p-3">
              <p class="text-xs uppercase tracking-wider text-stone-500">Level</p>
              <p class="mt-1 font-semibold" data-testid="champion-level-progress">
                {{ championReadiness.currentLevel }} / {{ championReadiness.requiredLevel }}
              </p>
            </div>
            <div class="rounded-xl border border-cyan-200 bg-white p-3">
              <p class="text-xs uppercase tracking-wider text-stone-500">Practice</p>
              <p class="mt-1 font-semibold" data-testid="champion-practice-progress">
                {{ championReadiness.practiceBattleCount }} /
                {{ championReadiness.requiredPracticeBattleCount }}
              </p>
            </div>
            <div class="rounded-xl border border-cyan-200 bg-white p-3">
              <p class="text-xs uppercase tracking-wider text-stone-500">
                {{
                  championReadiness.targetSpeciesKey === 'species.tidecoil'
                    ? 'Pressure endurance'
                    : championReadiness.targetSpeciesKey === 'species.skyribbon'
                      ? 'Crosswind balance'
                      : championReadiness.targetSpeciesKey === 'species.gravemaw'
                        ? 'Controlled impact'
                        : championReadiness.targetSpeciesKey === 'species.veilwing'
                          ? 'Threat identification'
                          : championReadiness.targetSpeciesKey === 'species.kilnkin'
                            ? 'Rhythm vent'
                            : 'Guardian drills'
                }}
              </p>
              <p class="mt-1 font-semibold" data-testid="champion-training-progress">
                {{ championReadiness.specializedTrainingCount }} /
                {{ championReadiness.requiredSpecializedTrainingCount }}
              </p>
            </div>
            <div
              v-if="
                championReadiness.targetSpeciesKey === 'species.veilwing' ||
                championReadiness.targetSpeciesKey === 'species.kilnkin' ||
                championReadiness.targetSpeciesKey === 'species.gravemaw' ||
                championReadiness.targetSpeciesKey === 'species.skyribbon'
              "
              class="rounded-xl border border-cyan-200 bg-white p-3"
            >
              <p class="text-xs uppercase tracking-wider text-stone-500">
                {{
                  championReadiness.targetSpeciesKey === 'species.kilnkin'
                    ? 'Energetic expression'
                    : championReadiness.targetSpeciesKey === 'species.skyribbon'
                      ? 'Calm curiosity'
                      : championReadiness.targetSpeciesKey === 'species.gravemaw'
                        ? 'Power expression'
                        : 'Protective restraint'
                }}
              </p>
              <p class="mt-1 font-semibold" data-testid="champion-identity-progress">
                {{ Math.round(championReadiness.identitySignalMilli / 10) }}% /
                {{ Math.round(championReadiness.requiredIdentitySignalMilli / 10) }}%
              </p>
            </div>
            <div
              v-if="
                championReadiness.targetSpeciesKey === 'species.gravemaw' ||
                championReadiness.targetSpeciesKey === 'species.skyribbon'
              "
              class="rounded-xl border border-cyan-200 bg-white p-3"
            >
              <p class="text-xs uppercase tracking-wider text-stone-500">
                {{
                  championReadiness.targetSpeciesKey === 'species.skyribbon'
                    ? 'Light explorer meals'
                    : 'Dense rations'
                }}
              </p>
              <p class="mt-1 font-semibold" data-testid="champion-care-action-progress">
                {{ championReadiness.careActionCount }} /
                {{ championReadiness.requiredCareActionCount }}
              </p>
            </div>
            <div
              v-if="
                championReadiness.targetSpeciesKey === 'species.gravemaw' ||
                championReadiness.targetSpeciesKey === 'species.skyribbon'
              "
              class="rounded-xl border border-cyan-200 bg-white p-3"
            >
              <p class="text-xs uppercase tracking-wider text-stone-500">
                {{
                  championReadiness.targetSpeciesKey === 'species.skyribbon'
                    ? 'Satiety ceiling'
                    : 'Stored satiety'
                }}
              </p>
              <p class="mt-1 font-semibold" data-testid="champion-care-state-progress">
                {{ Math.round(championReadiness.careStateMilli / 10) }}% /
                {{
                  championReadiness.targetSpeciesKey === 'species.skyribbon'
                    ? `max ${Math.round(championReadiness.requiredCareStateMilli / 10)}%`
                    : `${Math.round(championReadiness.requiredCareStateMilli / 10)}%`
                }}
              </p>
            </div>
            <div
              v-if="
                championReadiness.targetSpeciesKey === 'species.tidecoil' ||
                championReadiness.targetSpeciesKey === 'species.kilnkin' ||
                championReadiness.targetSpeciesKey === 'species.skyribbon'
              "
              class="rounded-xl border border-cyan-200 bg-white p-3"
            >
              <p class="text-xs uppercase tracking-wider text-stone-500">
                {{
                  championReadiness.targetSpeciesKey === 'species.kilnkin'
                    ? 'Warmth affinity'
                    : championReadiness.targetSpeciesKey === 'species.skyribbon'
                      ? 'Open-air currents'
                      : 'Aquatic affinity'
                }}
              </p>
              <p class="mt-1 font-semibold" data-testid="champion-environment-progress">
                <template v-if="championReadiness.targetSpeciesKey === 'species.skyribbon'">
                  {{ championReadiness.environmentAffinityMilli }} /
                  {{ championReadiness.requiredEnvironmentAffinityMilli }}
                </template>
                <template v-else>
                  {{ Math.round(championReadiness.environmentAffinityMilli / 10) }}% /
                  {{ Math.round(championReadiness.requiredEnvironmentAffinityMilli / 10) }}%
                </template>
              </p>
            </div>
          </template>
          <div class="rounded-xl border border-cyan-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Persistent health</p>
            <p class="mt-1 font-semibold" data-testid="champion-health-progress">
              {{ championReadiness.healthReady ? 'Healthy' : 'Recovery required' }}
            </p>
          </div>
          <p class="sm:col-span-2 xl:col-span-4 text-sm leading-6 text-stone-700">
            {{ championReadiness.observedHint }}
          </p>
        </div>

        <div
          v-if="ultimateReadiness"
          class="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          data-testid="ultimate-readiness"
        >
          <div class="rounded-xl border border-cyan-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Level</p>
            <p class="mt-1 font-semibold" data-testid="ultimate-level-progress">
              {{ ultimateReadiness.currentLevel }} / {{ ultimateReadiness.requiredLevel }}
            </p>
          </div>
          <div class="rounded-xl border border-cyan-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Champion practice</p>
            <p class="mt-1 font-semibold" data-testid="ultimate-practice-progress">
              {{ ultimateReadiness.practiceBattleCount }} /
              {{ ultimateReadiness.requiredPracticeBattleCount }}
            </p>
          </div>
          <div class="rounded-xl border border-cyan-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Perimeter coordination</p>
            <p class="mt-1 font-semibold" data-testid="ultimate-training-progress">
              {{ ultimateReadiness.perimeterCoordinationCount }} /
              {{ ultimateReadiness.requiredPerimeterCoordinationCount }}
            </p>
          </div>
          <div class="rounded-xl border border-cyan-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Route technique mastery</p>
            <p class="mt-1 font-semibold" data-testid="ultimate-route-mastery-progress">
              {{ ultimateReadiness.routeMasteryTechniqueUseCount }} /
              {{ ultimateReadiness.requiredRouteMasteryTechniqueUseCount }}
            </p>
          </div>
          <div class="rounded-xl border border-cyan-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Settlement corridors</p>
            <p class="mt-1 font-semibold" data-testid="ultimate-environment-progress">
              {{ ultimateReadiness.settlementCorridorExposureCount }} /
              {{ ultimateReadiness.requiredSettlementCorridorExposureCount }}
            </p>
          </div>
          <div class="rounded-xl border border-cyan-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Protective bond</p>
            <p class="mt-1 font-semibold" data-testid="ultimate-bond-progress">
              {{ Math.round(ultimateReadiness.bondMilli / 10) }}% /
              {{ Math.round(ultimateReadiness.requiredBondMilli / 10) }}%
            </p>
          </div>
          <div class="rounded-xl border border-cyan-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Inherited Bastiora route</p>
            <p class="mt-1 font-semibold" data-testid="ultimate-inheritance-technique">
              {{ ultimateReadiness.inheritedTechniqueDisplayName }}
            </p>
          </div>
          <div class="rounded-xl border border-cyan-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Persistent health</p>
            <p class="mt-1 font-semibold" data-testid="ultimate-health-progress">
              {{ ultimateReadiness.healthReady ? 'Healthy' : 'Recovery required' }}
            </p>
          </div>
          <p class="sm:col-span-2 xl:col-span-4 text-sm leading-6 text-stone-700">
            {{ ultimateReadiness.observedHint }}
          </p>
        </div>

        <div
          v-if="kernoxReadiness"
          class="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          data-testid="kernox-readiness"
        >
          <div class="rounded-xl border border-amber-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Level</p>
            <p class="mt-1 font-semibold" data-testid="kernox-level-progress">
              {{ kernoxReadiness.currentLevel }} / {{ kernoxReadiness.requiredLevel }}
            </p>
          </div>
          <div class="rounded-xl border border-amber-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Champion practice</p>
            <p class="mt-1 font-semibold" data-testid="kernox-practice-progress">
              {{ kernoxReadiness.practiceBattleCount }} /
              {{ kernoxReadiness.requiredPracticeBattleCount }}
            </p>
          </div>
          <div class="rounded-xl border border-amber-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Precision release</p>
            <p class="mt-1 font-semibold" data-testid="kernox-training-progress">
              {{ kernoxReadiness.precisionReleaseCount }} /
              {{ kernoxReadiness.requiredPrecisionReleaseCount }}
            </p>
          </div>
          <div class="rounded-xl border border-amber-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Dual-technique battles</p>
            <p class="mt-1 font-semibold" data-testid="kernox-sequence-progress">
              {{ kernoxReadiness.dualTechniqueBattleCount }} /
              {{ kernoxReadiness.requiredDualTechniqueBattleCount }}
            </p>
          </div>
          <div class="rounded-xl border border-amber-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Route technique mastery</p>
            <p class="mt-1 font-semibold" data-testid="kernox-route-mastery-progress">
              {{ kernoxReadiness.routeMasteryTechniqueUseCount }} /
              {{ kernoxReadiness.requiredRouteMasteryTechniqueUseCount }}
            </p>
          </div>
          <div class="rounded-xl border border-amber-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Three-core calibration</p>
            <p class="mt-1 font-semibold" data-testid="kernox-environment-progress">
              {{ kernoxReadiness.triCoreCalibrationCount }} /
              {{ kernoxReadiness.requiredTriCoreCalibrationCount }}
            </p>
          </div>
          <div class="rounded-xl border border-amber-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Judgment bond</p>
            <p class="mt-1 font-semibold" data-testid="kernox-bond-progress">
              {{ Math.round(kernoxReadiness.bondMilli / 10) }}% /
              {{ Math.round(kernoxReadiness.requiredBondMilli / 10) }}%
            </p>
          </div>
          <div class="rounded-xl border border-amber-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Inherited Kernox release</p>
            <p class="mt-1 font-semibold" data-testid="kernox-inheritance-technique">
              {{ kernoxReadiness.inheritedTechniqueDisplayName }}
            </p>
          </div>
          <div class="rounded-xl border border-amber-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Persistent health</p>
            <p class="mt-1 font-semibold" data-testid="kernox-health-progress">
              {{ kernoxReadiness.healthReady ? 'Healthy' : 'Recovery required' }}
            </p>
          </div>
          <p class="sm:col-span-2 xl:col-span-4 text-sm leading-6 text-stone-700">
            {{ kernoxReadiness.observedHint }}
          </p>
        </div>

        <div
          v-if="hearthloomReadiness"
          class="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          data-testid="hearthloom-readiness"
        >
          <div class="rounded-xl border border-emerald-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Level</p>
            <p class="mt-1 font-semibold" data-testid="hearthloom-level-progress">
              {{ hearthloomReadiness.currentLevel }} / {{ hearthloomReadiness.requiredLevel }}
            </p>
          </div>
          <div class="rounded-xl border border-emerald-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Patchmire practice</p>
            <p class="mt-1 font-semibold" data-testid="hearthloom-practice-progress">
              {{ hearthloomReadiness.practiceBattleCount }} /
              {{ hearthloomReadiness.requiredPracticeBattleCount }}
            </p>
          </div>
          <div class="rounded-xl border border-emerald-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Restorative weaving</p>
            <p class="mt-1 font-semibold" data-testid="hearthloom-training-progress">
              {{ hearthloomReadiness.restorativeWeavingCount }} /
              {{ hearthloomReadiness.requiredRestorativeWeavingCount }}
            </p>
          </div>
          <div class="rounded-xl border border-emerald-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">
              Recovery technique mastery
            </p>
            <p class="mt-1 font-semibold" data-testid="hearthloom-technique-progress">
              {{ hearthloomReadiness.recoveryTechniqueUseCount }} /
              {{ hearthloomReadiness.requiredRecoveryTechniqueUseCount }}
            </p>
          </div>
          <div class="rounded-xl border border-emerald-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Community repairs</p>
            <p class="mt-1 font-semibold" data-testid="hearthloom-environment-progress">
              {{ hearthloomReadiness.communityRepairProjectCount }} /
              {{ hearthloomReadiness.requiredCommunityRepairProjectCount }}
            </p>
          </div>
          <div class="rounded-xl border border-emerald-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Recovered memories</p>
            <p class="mt-1 font-semibold" data-testid="hearthloom-recovery-progress">
              {{ hearthloomReadiness.recoveredMemoryCount }} /
              {{ hearthloomReadiness.requiredRecoveredMemoryCount }}
            </p>
          </div>
          <div class="rounded-xl border border-emerald-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Support bond</p>
            <p class="mt-1 font-semibold" data-testid="hearthloom-bond-progress">
              {{ Math.round(hearthloomReadiness.bondMilli / 10) }}% /
              {{ Math.round(hearthloomReadiness.requiredBondMilli / 10) }}%
            </p>
          </div>
          <div class="rounded-xl border border-emerald-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Internal care stability</p>
            <p class="mt-1 font-semibold" data-testid="hearthloom-care-progress">
              {{ Math.round(hearthloomReadiness.careStabilityMilli / 10) }}% /
              {{ Math.round(hearthloomReadiness.requiredCareStabilityMilli / 10) }}%
            </p>
          </div>
          <div class="rounded-xl border border-emerald-200 bg-white p-3">
            <p class="text-xs uppercase tracking-wider text-stone-500">Persistent health</p>
            <p class="mt-1 font-semibold" data-testid="hearthloom-health-progress">
              {{ hearthloomReadiness.healthReady ? 'Healthy' : 'Recovery required' }}
            </p>
          </div>
          <p class="sm:col-span-2 xl:col-span-4 text-sm leading-6 text-stone-700">
            {{ hearthloomReadiness.observedHint }}
          </p>
        </div>
      </section>

      <section
        v-if="randomEvent"
        class="mt-8 rounded-2xl border border-violet-200 bg-violet-50 p-5"
        aria-labelledby="random-event-heading"
        data-testid="random-event-card"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-violet-800">
              Habitat signal
            </p>
            <h3
              id="random-event-heading"
              class="mt-2 text-xl font-semibold text-stone-950"
              data-testid="random-event-title"
            >
              {{ randomEvent.displayName }}
            </h3>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-700">
              {{ randomEvent.summary }}
            </p>
          </div>
          <span
            class="rounded-full border border-violet-300 bg-white px-3 py-1.5 text-xs font-semibold"
            data-testid="random-event-status"
          >
            {{ randomEvent.status }}
          </span>
        </div>

        <p
          v-if="randomEventRemainingSeconds !== null && randomEvent.status === 'offered'"
          class="mt-4 font-mono text-xs text-violet-900"
          data-testid="random-event-deadline"
        >
          {{ randomEventRemainingSeconds }}s to respond. The marked safe default is applied after
          the deadline.
        </p>

        <div v-if="randomEvent.status === 'offered'" class="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            v-for="choice in randomEventChoices"
            :key="choice.id"
            type="button"
            class="rounded-2xl border border-violet-200 bg-white p-4 text-left transition hover:border-violet-600 disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="session.randomEventCommandPending"
            :data-testid="`random-event-choice-${choice.choiceKey}`"
            @click="resolveEvent(choice.choiceKey)"
          >
            <span class="flex items-center justify-between gap-3 font-semibold">
              {{ choice.displayName }}
              <span
                v-if="choice.isDefault"
                class="rounded-full bg-violet-100 px-2 py-1 text-[10px] uppercase tracking-wider text-violet-800"
              >
                Safe default
              </span>
            </span>
            <span class="mt-1 block text-sm leading-6 text-stone-600">{{ choice.summary }}</span>
          </button>
        </div>

        <div v-else class="mt-5 flex flex-wrap items-center gap-4">
          <p class="text-sm text-stone-700" data-testid="random-event-selected-choice">
            <template v-if="randomEvent.resolvedChoiceDisplayName">
              Recorded response: <strong>{{ randomEvent.resolvedChoiceDisplayName }}</strong
              >.
            </template>
            <template v-else> This ambient event resolved automatically. </template>
          </p>
          <button
            v-if="randomEvent.canDismiss"
            type="button"
            class="rounded-xl bg-violet-800 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
            :disabled="session.randomEventCommandPending"
            data-testid="dismiss-random-event"
            @click="dismissEvent"
          >
            {{ session.randomEventCommandPending ? 'Recording…' : 'Continue' }}
          </button>
        </div>

        <ul
          v-if="randomEventOutcomes.length > 0"
          class="mt-5 grid gap-2"
          data-testid="random-event-outcomes"
        >
          <li
            v-for="outcome in randomEventOutcomes"
            :key="outcome.id"
            class="rounded-xl border border-violet-200 bg-white px-4 py-3 text-sm text-stone-700"
            :data-testid="`random-event-outcome-${outcome.operator}`"
          >
            {{ outcome.publicSummary }}
          </li>
        </ul>

        <p
          v-if="randomEventError"
          class="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          role="alert"
          data-testid="random-event-error"
        >
          {{ randomEventError }}
        </p>
      </section>

      <section
        v-else-if="randomEventOutcomes.length > 0"
        class="mt-8 rounded-2xl border border-violet-200 bg-violet-50 p-5"
        aria-labelledby="recent-random-event-outcome-heading"
        data-testid="recent-random-event-outcomes"
      >
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-violet-800">
          Recent habitat result
        </p>
        <h3 id="recent-random-event-outcome-heading" class="mt-2 text-xl font-semibold">
          The event left a lasting effect
        </h3>
        <ul class="mt-4 grid gap-2">
          <li
            v-for="outcome in randomEventOutcomes"
            :key="outcome.id"
            class="rounded-xl border border-violet-200 bg-white px-4 py-3 text-sm text-stone-700"
          >
            {{ outcome.publicSummary }}
          </li>
        </ul>
      </section>

      <section
        v-if="partnerHealth"
        class="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
        aria-labelledby="partner-health-heading"
        data-testid="partner-health-card"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
              Persistent health
            </p>
            <h3 id="partner-health-heading" class="mt-2 text-xl font-semibold text-stone-950">
              <template v-if="partnerHealth.status === 'healthy'">Healthy and stable</template>
              <template v-else>{{ partnerHealth.conditionDisplayName }}</template>
            </h3>
          </div>
          <span
            class="rounded-full border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-wider"
            data-testid="partner-health-status"
          >
            {{ partnerHealth.status }}
          </span>
        </div>

        <template v-if="partnerHealth.status === 'healthy'">
          <p class="mt-3 max-w-2xl text-sm leading-6 text-stone-700">
            No persistent illness is active. Battle HP and physical injuries are tracked separately.
          </p>
        </template>

        <template v-else-if="partnerHealth.status === 'condition'">
          <p class="mt-3 max-w-2xl text-sm leading-6 text-stone-700">
            {{ partnerHealth.conditionSummary }}
          </p>
          <p class="mt-2 text-sm font-medium text-stone-800" data-testid="health-symptoms">
            {{ partnerHealth.symptomSummary }}
          </p>
          <div
            v-if="activeHealthCall"
            class="mt-4 rounded-xl border border-emerald-200 bg-white p-4"
            data-testid="health-care-call"
          >
            <p class="font-semibold">{{ activeHealthCall.displayName }}</p>
            <p class="mt-1 text-sm leading-6 text-stone-600">{{ activeHealthCall.summary }}</p>
            <p class="mt-2 text-xs text-stone-500">
              This health call cannot generate a care mistake.
            </p>
          </div>
          <div class="mt-4 rounded-xl border border-emerald-200 bg-white p-4">
            <p class="font-semibold">{{ partnerHealth.treatmentDisplayName }}</p>
            <p class="mt-1 text-sm leading-6 text-stone-600">
              {{ partnerHealth.treatmentSummary }}
            </p>
            <button
              type="button"
              class="mt-4 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
              :disabled="!session.isReady || session.healthCommandPending"
              data-testid="start-health-treatment"
              @click="startHealthTreatment"
            >
              {{ session.healthCommandPending ? 'Starting recovery…' : 'Start guided recovery' }}
            </button>
          </div>
        </template>

        <template v-else>
          <p class="mt-3 max-w-2xl text-sm leading-6 text-stone-700">
            {{ partnerHealth.treatmentSummary }}
          </p>
          <p class="mt-3 font-mono text-sm text-emerald-900" data-testid="health-recovery-timer">
            <template v-if="recoveryRemainingSeconds === 0">
              Recovery is ready to reconcile on reconnect or the next server action.
            </template>
            <template v-else>{{ recoveryRemainingSeconds }}s remaining</template>
          </p>
        </template>

        <p
          v-if="healthError"
          class="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          role="alert"
          data-testid="health-error"
        >
          {{ healthError }}
        </p>

        <ol
          v-if="currentHealthEvents.length > 0"
          class="mt-5 grid gap-2 sm:grid-cols-3"
          data-testid="health-event-history"
        >
          <li
            v-for="event in currentHealthEvents"
            :key="event.id"
            class="rounded-xl border border-emerald-200 bg-white p-3 text-sm"
          >
            <p class="font-semibold">{{ event.eventType.replaceAll('_', ' ') }}</p>
            <p class="mt-1 text-xs text-stone-600">
              Revision {{ event.revisionBefore }} → {{ event.revisionAfter }}
            </p>
          </li>
        </ol>
      </section>

      <section
        v-if="partnerInjury"
        class="mt-8 rounded-2xl border border-orange-200 bg-orange-50 p-5"
        aria-labelledby="partner-injury-heading"
        data-testid="partner-injury-card"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-orange-800">
              Physical injuries
            </p>
            <h3 id="partner-injury-heading" class="mt-2 text-xl font-semibold text-stone-950">
              <template v-if="partnerInjury.status === 'healthy'">No active injury</template>
              <template v-else>{{ partnerInjury.injuryDisplayName }}</template>
            </h3>
          </div>
          <span
            class="rounded-full border border-orange-300 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-wider"
            data-testid="partner-injury-status"
          >
            {{ partnerInjury.status }}
          </span>
        </div>

        <template v-if="partnerInjury.status === 'healthy'">
          <p class="mt-3 max-w-3xl text-sm leading-6 text-stone-700">
            Physical wounds can occur only after completed PvP battles. Practice battles and PvE do
            not create persistent injuries, and battle HP still resets normally.
          </p>
        </template>

        <template v-else-if="partnerInjury.status === 'untreated'">
          <p class="mt-3 max-w-3xl text-sm leading-6 text-stone-700">
            {{ partnerInjury.injurySummary }}
          </p>
          <p class="mt-2 text-sm font-medium text-stone-800" data-testid="injury-symptoms">
            {{ partnerInjury.symptomSummary }}
          </p>
          <dl class="mt-4 grid gap-3 sm:grid-cols-3">
            <div class="rounded-xl border border-orange-200 bg-white p-3">
              <dt class="text-xs uppercase tracking-wider text-stone-500">Severity</dt>
              <dd class="mt-1 font-semibold capitalize">{{ partnerInjury.severity }}</dd>
            </div>
            <div class="rounded-xl border border-orange-200 bg-white p-3">
              <dt class="text-xs uppercase tracking-wider text-stone-500">Body region</dt>
              <dd class="mt-1 font-semibold capitalize">{{ partnerInjury.bodyRegion }}</dd>
            </div>
            <div class="rounded-xl border border-orange-200 bg-white p-3">
              <dt class="text-xs uppercase tracking-wider text-stone-500">Temporary limits</dt>
              <dd class="mt-1 font-semibold">PvP and extreme training</dd>
            </div>
          </dl>
          <div
            v-if="activeInjuryCall"
            class="mt-4 rounded-xl border border-orange-200 bg-white p-4"
            data-testid="injury-care-call"
          >
            <p class="font-semibold">{{ activeInjuryCall.displayName }}</p>
            <p class="mt-1 text-sm leading-6 text-stone-600">{{ activeInjuryCall.summary }}</p>
            <p class="mt-2 text-xs text-stone-500">
              Injury calls never generate a Care Mistake or remove a Condition Heart.
            </p>
          </div>
          <div class="mt-4 rounded-xl border border-orange-200 bg-white p-4">
            <p class="font-semibold">{{ partnerInjury.treatmentDisplayName }}</p>
            <p class="mt-1 text-sm leading-6 text-stone-600">
              {{ partnerInjury.treatmentSummary }}
            </p>
            <button
              type="button"
              class="mt-4 rounded-xl bg-orange-800 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
              :disabled="
                !session.isReady || session.injuryCommandPending || !partnerInjury.canStartTreatment
              "
              data-testid="start-injury-treatment"
              @click="startInjuryTreatment"
            >
              {{ session.injuryCommandPending ? 'Applying wound care…' : 'Apply wound care' }}
            </button>
          </div>
        </template>

        <template v-else>
          <p class="mt-3 max-w-3xl text-sm leading-6 text-stone-700">
            {{ partnerInjury.treatmentSummary }}
          </p>
          <p class="mt-3 font-mono text-sm text-orange-900" data-testid="injury-recovery-timer">
            <template v-if="injuryRecoveryRemainingSeconds === 0">
              Recovery is ready to reconcile on reconnect or the next server action.
            </template>
            <template v-else>{{ injuryRecoveryRemainingSeconds }}s remaining</template>
          </p>
          <p v-if="partnerInjury.permanentCandidate" class="mt-2 text-xs text-stone-600">
            This rare PvP injury may leave one lasting anatomical mark after recovery.
          </p>
        </template>

        <article
          v-if="permanentWound"
          class="mt-5 rounded-xl border border-amber-300 bg-white p-4"
          data-testid="permanent-wound-card"
        >
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-amber-800">
            Lasting wound
          </p>
          <h4 class="mt-2 font-semibold">{{ permanentWound.displayName }}</h4>
          <p class="mt-1 text-sm leading-6 text-stone-600">{{ permanentWound.summary }}</p>
          <p class="mt-2 text-xs font-semibold text-stone-700">
            {{ permanentWoundModifierDisplay }} · one lasting wound maximum
          </p>
        </article>

        <p
          v-if="injuryError"
          class="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          role="alert"
          data-testid="injury-error"
        >
          {{ injuryError }}
        </p>

        <ol
          v-if="currentInjuryEvents.length > 0"
          class="mt-5 grid gap-2 sm:grid-cols-3"
          data-testid="injury-event-history"
        >
          <li
            v-for="event in currentInjuryEvents"
            :key="event.id"
            class="rounded-xl border border-orange-200 bg-white p-3 text-sm"
          >
            <p class="font-semibold">{{ event.eventType.replaceAll('_', ' ') }}</p>
            <p class="mt-1 text-xs text-stone-600">
              Revision {{ event.revisionBefore }} → {{ event.revisionAfter }}
            </p>
          </li>
        </ol>
      </section>

      <section
        v-if="session.partnerProgression"
        class="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5"
        aria-labelledby="partner-progression-heading"
        data-testid="partner-progression-card"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-amber-800">
              Partner progression
            </p>
            <h3 id="partner-progression-heading" class="mt-2 text-xl font-semibold text-stone-950">
              Level {{ session.partnerProgression.level }} ·
              {{ session.partnerProgression.levelDisplayName }}
            </h3>
          </div>
          <span
            class="rounded-full border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold"
            data-testid="partner-progression-experience"
          >
            {{ session.partnerProgression.experience }} XP
          </span>
        </div>

        <div class="mt-4" data-testid="partner-progression-progress">
          <div class="flex justify-between gap-3 text-xs text-stone-600">
            <span> {{ session.partnerProgression.experienceIntoLevel }} XP in current level </span>
            <span v-if="session.partnerProgression.experienceForNextLevel !== null">
              {{ session.partnerProgression.experienceForNextLevel }} XP level span
            </span>
            <span v-else>Foundation level cap reached</span>
          </div>
          <div class="mt-2 h-2 overflow-hidden rounded-full bg-amber-100">
            <div
              class="h-full rounded-full bg-amber-600"
              :style="{
                width:
                  session.partnerProgression.experienceForNextLevel === null
                    ? '100%'
                    : `${Math.min(
                        100,
                        Math.round(
                          (session.partnerProgression.experienceIntoLevel /
                            session.partnerProgression.experienceForNextLevel) *
                            100,
                        ),
                      )}%`,
              }"
            />
          </div>
        </div>

        <p class="mt-3 max-w-2xl text-sm leading-6 text-stone-700">
          Practice experience currently records training history only. It does not increase combat
          statistics or alter evolution requirements.
        </p>

        <div
          v-if="session.partnerProgression.nextTechniqueUnlockLevel !== null"
          class="mt-4 rounded-xl border border-amber-200 bg-white p-3 text-sm"
          data-testid="next-technique-unlock"
        >
          <p class="font-semibold">Next technique milestone</p>
          <p class="mt-1 text-stone-600">
            {{ session.partnerProgression.nextTechniqueUnlockDisplayName }} at level
            {{ session.partnerProgression.nextTechniqueUnlockLevel }}.
          </p>
        </div>

        <ol
          v-if="session.progressionEvents.length > 0"
          class="mt-4 grid gap-2 sm:grid-cols-2"
          data-testid="progression-event-history"
        >
          <li
            v-for="event in session.progressionEvents.slice(-4).reverse()"
            :key="event.id"
            class="rounded-xl border border-amber-200 bg-white p-3 text-sm"
          >
            <p class="font-semibold">+{{ event.experienceDelta }} XP</p>
            <p class="mt-1 text-xs text-stone-600">
              Level {{ event.levelBefore }} → {{ event.levelAfter }} · Revision
              {{ event.revisionBefore }} → {{ event.revisionAfter }}
            </p>
          </li>
        </ol>
      </section>

      <section
        v-if="visibleCareCalls.length > 0"
        class="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-5"
        aria-labelledby="care-call-heading"
        data-testid="care-call-card"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-rose-800">
              Partner signals
            </p>
            <h3 id="care-call-heading" class="mt-2 text-xl font-semibold text-stone-950">
              Care calls
            </h3>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-700">
              A compatible action answers the oldest active call. Calls marked as care-critical can
              expire while the game is closed and remove a Condition Heart. Informational signals
              never create a care mistake.
            </p>
          </div>
          <span
            class="rounded-full border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold"
          >
            {{ pollenCinderlynReadiness?.resolvedCareCalls ?? 0 }} /
            {{ pollenCinderlynReadiness?.totalCareCalls ?? visibleCareCalls.length }} answered
          </span>
        </div>

        <ul class="mt-5 grid gap-3 sm:grid-cols-2">
          <li
            v-for="call in visibleCareCalls"
            :key="call.id"
            class="rounded-2xl border border-rose-200 bg-white p-4"
            :data-testid="`care-call-${call.callKey}`"
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="font-semibold">{{ call.displayName }}</p>
                <p class="mt-1 text-sm leading-6 text-stone-600">{{ call.summary }}</p>
                <p class="mt-2 text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                  {{ call.severity }}
                  <template v-if="call.mistakeKind">
                    · {{ careMistakeKindDisplay(call.mistakeKind) }} care call
                  </template>
                  <template v-else> · informational </template>
                </p>
              </div>
              <span
                class="rounded-full bg-rose-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-rose-800"
                :data-testid="`care-call-status-${call.callKey}`"
              >
                {{ call.effectiveStatus }}
              </span>
            </div>
            <p
              v-if="call.effectiveStatus === 'scheduled'"
              class="mt-3 font-mono text-xs text-rose-900"
            >
              Available in {{ call.availableInSeconds }}s
            </p>
            <p
              v-else-if="call.effectiveStatus === 'offered'"
              class="mt-3 font-mono text-xs text-rose-900"
              :data-testid="`care-call-deadline-${call.callKey}`"
            >
              {{ call.responseSeconds }}s remaining in the response window
            </p>
            <p v-else-if="call.effectiveStatus === 'resolved'" class="mt-3 text-xs text-rose-900">
              Answered through {{ call.resolutionKind ?? 'care' }}.
            </p>
            <p v-else class="mt-3 text-xs text-stone-600">
              <template v-if="call.mistakeKind">
                The response window expired. A {{ careMistakeKindDisplay(call.mistakeKind) }} Care
                Mistake was recorded.
              </template>
              <template v-else>
                The informational signal passed without a response. No care penalty was applied.
              </template>
            </p>
            <p
              v-if="call.repeatPolicy === 'while_need_unresolved'"
              class="mt-2 text-[11px] text-stone-500"
            >
              The call may repeat while the need remains unresolved, up to the active-window limit.
            </p>
          </li>
        </ul>
      </section>

      <section
        v-if="pollenRookieRoutes.length > 0"
        class="mt-8 rounded-2xl border border-orange-200 bg-orange-50 p-5"
        aria-labelledby="rookie-readiness-heading"
        data-testid="rookie-route-readiness"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-orange-800">
              Rookie route recognition
            </p>
            <h3 id="rookie-readiness-heading" class="mt-2 text-xl font-semibold text-stone-950">
              Competing growth signals
            </h3>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-700">
              Both routes are evaluated from the same server-owned evidence. Exact scores, weights,
              and tie-break details remain private.
            </p>
          </div>
          <span
            class="rounded-full border border-orange-300 bg-white px-3 py-1.5 text-xs font-semibold"
          >
            <template v-if="cinderlynMaturityRemainingSeconds === 0">Pollen mature</template>
            <template v-else>{{ cinderlynMaturityRemainingSeconds }}s to maturity</template>
          </span>
        </div>

        <ul class="mt-5 grid gap-3 sm:grid-cols-2">
          <li
            v-for="route in pollenRookieRoutes"
            :key="route.id"
            class="rounded-2xl border border-orange-200 bg-white p-4"
            :data-testid="
              route.targetSpeciesKey === 'species.cinderlyn'
                ? 'cinderlyn-readiness'
                : 'mirebit-readiness'
            "
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="font-semibold">{{ route.targetDisplayName }}</p>
                <p class="mt-1 text-sm leading-6 text-stone-600">{{ route.recognizedHint }}</p>
              </div>
              <span
                class="rounded-full bg-orange-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-orange-800"
                :data-testid="
                  route.targetSpeciesKey === 'species.cinderlyn'
                    ? 'cinderlyn-resonance-state'
                    : 'mirebit-resonance-state'
                "
              >
                {{ route.selected ? 'Selected' : rookieResonanceDisplay(route.resonanceState) }}
              </span>
            </div>
            <p
              class="mt-3 text-xs text-stone-600"
              :data-testid="
                route.targetSpeciesKey === 'species.cinderlyn'
                  ? 'cinderlyn-maturity'
                  : 'mirebit-maturity'
              "
            >
              <template v-if="cinderlynMaturityRemainingSeconds === 0">Mature</template>
              <template v-else>{{ cinderlynMaturityRemainingSeconds }}s remaining</template>
            </p>
            <p
              v-if="route.targetSpeciesKey === 'species.cinderlyn' && pollenCinderlynReadiness"
              class="mt-2 text-xs text-stone-600"
              data-testid="cinderlyn-care-call-progress"
            >
              {{ pollenCinderlynReadiness.resolvedCareCalls }} /
              {{ pollenCinderlynReadiness.totalCareCalls }} care calls answered
            </p>
          </li>
        </ul>

        <p class="mt-4 text-xs leading-5 text-stone-600">
          When a route reaches maturity and resonance, the server selects it deterministically.
          Additional actions may change the selected route before the evolution command is accepted.
        </p>
      </section>

      <p
        v-if="careError"
        class="mt-6 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        role="alert"
        data-testid="care-error"
      >
        {{ careError }}
      </p>

      <div class="mt-8 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="food-heading">
          <h3 id="food-heading" class="text-lg font-semibold">Food</h3>
          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <button
              v-for="food in pulseglassCareRuleset.foods"
              :key="food.key"
              type="button"
              class="rounded-2xl border border-stone-200 p-4 text-left transition hover:border-cyan-600 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="careDisabled || partner.asleep"
              :data-testid="`feed-${food.key}`"
              @click="performCare(() => session.feedPartner(food.key))"
            >
              <span class="block font-semibold">{{ food.displayName }}</span>
              <span class="mt-1 block text-sm leading-6 text-stone-600">{{ food.summary }}</span>
            </button>
          </div>
        </section>

        <section aria-labelledby="training-heading">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 id="training-heading" class="text-lg font-semibold">Training</h3>
              <p class="mt-1 text-sm leading-6 text-stone-600">
                Choose an intensity, then stop the moving marker inside the target zone. Better
                timing improves the reward and evolution progress.
              </p>
            </div>
            <span class="rounded-full border border-stone-200 px-3 py-1 text-xs font-semibold">
              3 clear intensities
            </span>
          </div>
          <div class="mt-4 grid gap-3 lg:grid-cols-3">
            <button
              v-for="program in pulseglassCareRuleset.trainingPrograms"
              :key="program.key"
              type="button"
              class="rounded-2xl border border-stone-200 p-4 text-left transition hover:border-cyan-600 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="
                trainingDisabled ||
                (program.intensity === 'extreme' && partnerInjury?.status !== 'healthy')
              "
              :data-testid="`train-${program.key}`"
              @click="startTraining(program.key)"
            >
              <span class="flex items-center justify-between gap-3">
                <span class="font-semibold">{{ program.displayName }}</span>
                <span
                  class="rounded-full px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-wider"
                  :class="
                    program.intensity === 'extreme'
                      ? 'bg-rose-100 text-rose-800'
                      : program.intensity === 'normal'
                        ? 'bg-cyan-100 text-cyan-800'
                        : 'bg-emerald-100 text-emerald-800'
                  "
                >
                  {{ program.intensity }}
                </span>
              </span>
              <span class="mt-1 block text-sm leading-6 text-stone-600">{{ program.summary }}</span>
              <span class="mt-3 block text-xs font-semibold text-stone-500">
                {{ trainingRiskDisplay(program) }}
              </span>
            </button>
          </div>

          <div
            v-if="activeTrainingSession"
            class="mt-5 rounded-2xl border border-cyan-300 bg-cyan-50 p-5"
            data-testid="training-minigame"
          >
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-800">
                  Timing minigame
                </p>
                <p class="mt-1 font-semibold">
                  Track both moving zones and stop the marker in the bright center.
                </p>
              </div>
              <span
                class="rounded-full border border-cyan-300 bg-white px-3 py-1 text-xs font-semibold"
              >
                {{ activeTrainingSession.intensity }} · {{ activeTrainingSession.motionPattern }}
              </span>
            </div>
            <div
              class="relative mt-6 h-12 overflow-hidden rounded-xl border border-cyan-300 bg-white"
              aria-label="Training timing track"
              data-testid="training-track"
            >
              <div
                class="absolute inset-y-0 rounded-lg bg-cyan-100"
                :style="trainingGoodZoneStyle"
                data-testid="training-good-zone"
                aria-hidden="true"
              ></div>
              <div
                class="absolute inset-y-0 rounded-lg bg-emerald-300 shadow-[0_0_18px_rgba(110,231,183,0.75)]"
                :style="trainingExcellentZoneStyle"
                data-testid="training-excellent-zone"
                aria-hidden="true"
              ></div>
              <div
                class="absolute inset-y-0 w-1 -translate-x-1/2 bg-stone-950 shadow"
                :style="{ left: `${trainingCursorPercent}%` }"
                data-testid="training-marker"
                aria-hidden="true"
              ></div>
            </div>
            <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p class="text-xs text-stone-600">
                Pale zone: good · bright center: excellent · outside: basic
              </p>
              <button
                type="button"
                class="rounded-xl bg-cyan-800 px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
                :disabled="session.careCommandPending || !trainingCanStop"
                data-testid="training-stop"
                @click="stopTraining"
              >
                {{ session.careCommandPending ? 'Resolving…' : 'Stop marker' }}
              </button>
            </div>
          </div>

          <div
            v-else-if="latestTrainingResult && trainingResultDisplay"
            class="mt-5 rounded-2xl border border-stone-200 bg-stone-50 p-4"
            data-testid="training-result"
          >
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p class="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                  Latest result
                </p>
                <p class="mt-1 text-lg font-semibold" data-testid="training-result-grade">
                  {{ trainingResultDisplay }} · {{ (latestTrainingResult.scoreMilli ?? 0) / 10 }}%
                </p>
              </div>
              <span
                class="rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-semibold"
              >
                +{{ latestTrainingResult.progressUnits }} training progress
              </span>
            </div>
            <p
              v-if="latestTrainingResult.conditionApplied"
              class="mt-3 text-sm font-semibold text-rose-700"
              data-testid="training-condition-applied"
            >
              Extreme exertion caused Signal Strain. Training is blocked until recovery.
            </p>
            <p
              v-else-if="latestTrainingResult.intensity === 'extreme'"
              class="mt-3 text-sm text-stone-600"
            >
              No injury or illness occurred during this extreme session.
            </p>
          </div>
        </section>
      </div>

      <section
        v-if="dailyRoutine && currentRest"
        class="mt-8 rounded-2xl border border-indigo-200 bg-indigo-50 p-5"
        aria-labelledby="daily-routine-heading"
        data-testid="daily-routine-panel"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-700">
              Daily rhythm
            </p>
            <h3 id="daily-routine-heading" class="mt-2 text-xl font-semibold">
              {{ partnerIsResting ? 'Resting' : 'Awake' }} until {{ routineTransitionDisplay }}
            </h3>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-700">
              The partner is active for {{ dailyRoutine.activeDurationMinutes / 60 }} hours and
              rests for {{ dailyRoutine.restDurationMinutes / 60 }} hours. During rest, hunger,
              hygiene, care calls, and timed choices pause. Energy recovers while evolution and
              biological age continue.
            </p>
          </div>
          <span
            class="rounded-full border border-indigo-300 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-900"
            data-testid="partner-routine-state"
          >
            {{
              currentRest.state === 'early_rest'
                ? 'Early rest'
                : partnerIsResting
                  ? 'Scheduled rest'
                  : 'Active window'
            }}
          </span>
        </div>

        <form class="mt-5 flex flex-wrap items-end gap-3" @submit.prevent="saveDailyRoutine">
          <label class="grid gap-1 text-sm font-semibold text-stone-700">
            Wake-up time
            <input
              v-model="wakeTimeInput"
              type="time"
              class="rounded-xl border border-indigo-200 bg-white px-3 py-2 text-stone-950"
              data-testid="daily-routine-wake-time"
            />
          </label>
          <button
            type="submit"
            class="rounded-xl bg-indigo-900 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
            :disabled="!routineChangeAllowed || session.routineCommandPending"
            data-testid="update-daily-routine"
          >
            {{ session.routineCommandPending ? 'Scheduling…' : 'Set next routine' }}
          </button>
          <span class="pb-2 text-xs text-stone-600">{{ dailyRoutine.timezone }}</span>
        </form>

        <p
          v-if="dailyRoutine.pendingWakeLocalTime && dailyRoutine.pendingEffectiveAt"
          class="mt-3 text-sm text-indigo-900"
          data-testid="daily-routine-pending"
        >
          New wake-up time {{ dailyRoutine.pendingWakeLocalTime }} starts at the next wake boundary:
          {{ new Date(dailyRoutine.pendingEffectiveAt).toLocaleString() }}.
        </p>
        <p v-else-if="!routineChangeAllowed" class="mt-3 text-sm text-stone-600">
          The routine can be changed again after
          {{ new Date(dailyRoutine.canChangeAt).toLocaleString() }}.
        </p>
        <p v-if="routineError" class="mt-3 text-sm font-semibold text-rose-700" role="alert">
          {{ routineError }}
        </p>
      </section>

      <div
        id="partner-care-actions"
        class="mt-8 flex flex-wrap gap-3 border-t border-stone-200 pt-6"
      >
        <button
          type="button"
          class="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="careDisabled || partner.asleep"
          data-testid="clean-partner"
          @click="performCare(session.cleanPartner)"
        >
          Wash partner & terrarium
        </button>
        <span
          v-if="partnerTerrarium?.activeWasteCount"
          class="self-center text-xs font-medium text-amber-800"
          data-testid="cleaning-waste-summary"
        >
          Removes {{ partnerTerrarium.activeWasteCount }} visible remains and sanitation pressure.
        </span>
        <button
          v-if="!partner.asleep"
          type="button"
          class="rounded-xl bg-stone-950 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
          :disabled="careDisabled || !canPrepareForRest"
          data-testid="sleep-partner"
          @click="performCare(session.putPartnerToSleep)"
        >
          Prepare for sleep
        </button>
        <span
          v-else
          class="self-center rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-900"
          data-testid="automatic-wake-message"
        >
          Automatic wake at {{ routineTransitionDisplay }}
        </span>
        <span
          v-if="!partner.asleep && !canPrepareForRest"
          class="self-center text-xs text-stone-500"
        >
          Early rest becomes available during the final two hours of the active window.
        </span>
        <span v-if="session.careCommandPending" class="self-center text-sm text-stone-500">
          Waiting for authoritative update…
        </span>
      </div>

      <section
        v-if="partnerBond"
        class="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5"
        aria-labelledby="bond-heading"
        data-testid="partner-bond-summary"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-amber-800">
              Relationship
            </p>
            <h3
              id="bond-heading"
              class="mt-2 text-xl font-semibold"
              data-testid="partner-bond-level"
            >
              {{ partnerBond.levelDisplayName }}
            </h3>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-700">
              Bond grows from meaningful shared events. Ordinary absence does not reduce it.
            </p>
          </div>
          <span
            class="rounded-full border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold"
            data-testid="partner-bond-experience"
          >
            {{ partnerBond.experience }} bond experience
          </span>
        </div>
        <div class="mt-5 h-2 overflow-hidden rounded-full bg-amber-100" aria-hidden="true">
          <div
            class="h-full rounded-full bg-amber-600 transition-[width]"
            :style="{ width: `${bondProgressPercent}%` }"
          ></div>
        </div>
        <div class="mt-3 flex flex-wrap justify-between gap-3 text-xs text-stone-600">
          <span v-if="partnerBond.nextLevelDisplayName" data-testid="partner-bond-next">
            {{ partnerBond.experienceIntoLevel }} / {{ partnerBond.experienceForNextLevel }} toward
            {{ partnerBond.nextLevelDisplayName }}
          </span>
          <span v-else data-testid="partner-bond-next">Highest bond level reached</span>
          <span v-if="partnerBond.lastEventAt" data-testid="partner-bond-last-event">
            Last shared milestone: {{ partnerBond.lastEventKey }} ·
            {{ new Date(partnerBond.lastEventAt).toLocaleString() }}
          </span>
        </div>
      </section>

      <section
        v-if="partnerPersonality"
        class="mt-8 rounded-2xl border border-cyan-200 bg-cyan-50 p-5"
        aria-labelledby="personality-heading"
        data-testid="partner-personality-summary"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-800">
              Emerging personality
            </p>
            <h3 id="personality-heading" class="mt-2 text-xl font-semibold">
              <span v-if="partnerPersonality.primaryDisplayName" data-testid="personality-primary">
                {{ partnerPersonality.primaryDisplayName }}
              </span>
              <span v-else data-testid="personality-primary">No stable label yet</span>
            </h3>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-700">
              Repeated actions shape bounded tendencies with diminishing impact. Hidden route scores
              and raw personality axes remain server-private.
            </p>
          </div>
          <span
            class="rounded-full border border-cyan-300 bg-white px-3 py-1.5 text-xs font-semibold"
            data-testid="personality-state"
          >
            {{ personalityStateDisplay }}
          </span>
        </div>
        <dl class="mt-5 grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl border border-cyan-200 bg-white p-3">
            <dt class="text-xs uppercase tracking-wider text-stone-500">Secondary tendency</dt>
            <dd class="mt-1 font-semibold" data-testid="personality-secondary">
              {{ partnerPersonality.secondaryDisplayName ?? 'Not stable yet' }}
            </dd>
          </div>
          <div class="rounded-xl border border-cyan-200 bg-white p-3">
            <dt class="text-xs uppercase tracking-wider text-stone-500">Recorded impulses</dt>
            <dd class="mt-1 font-semibold" data-testid="personality-event-count">
              {{ partnerPersonality.eventCount }}
            </dd>
          </div>
        </dl>
        <p v-if="partnerPersonality.lastImpulseAt" class="mt-4 text-xs text-stone-600">
          Latest impulse:
          <span class="font-semibold text-stone-800" data-testid="personality-last-impulse">
            {{ partnerPersonality.lastImpulseDisplayName ?? partnerPersonality.lastImpulseKey }}
          </span>
          from {{ partnerPersonality.lastActionKey }} ·
          {{ new Date(partnerPersonality.lastImpulseAt).toLocaleString() }}
        </p>
      </section>

      <section
        v-if="partnerEnvironment"
        class="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
        data-testid="partner-environment-summary"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Environmental affinity evidence
            </p>
            <p class="mt-1 font-semibold" data-testid="environment-primary">
              {{ partnerEnvironment.primaryDisplayName ?? 'No stable affinity yet' }}
            </p>
            <p class="mt-1 text-xs leading-5 text-stone-600">
              Compatible equipment records bounded evolution evidence once per form. Reinstalling
              the same object cannot be farmed indefinitely.
            </p>
          </div>
          <span
            class="rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold"
            data-testid="environment-state"
          >
            {{ environmentStateDisplay }}
          </span>
        </div>
        <dl class="mt-3 grid gap-2 sm:grid-cols-3">
          <div class="rounded-xl bg-white p-3">
            <dt class="text-xs text-stone-500">Secondary</dt>
            <dd class="mt-1 text-sm font-semibold" data-testid="environment-secondary">
              {{ partnerEnvironment.secondaryDisplayName ?? 'Not stable yet' }}
            </dd>
          </div>
          <div class="rounded-xl bg-white p-3">
            <dt class="text-xs text-stone-500">Recorded exposures</dt>
            <dd class="mt-1 text-sm font-semibold" data-testid="environment-event-count">
              {{ partnerEnvironment.eventCount }}
            </dd>
          </div>
          <div class="rounded-xl bg-white p-3">
            <dt class="text-xs text-stone-500">Affinity revision</dt>
            <dd class="mt-1 text-sm font-semibold" data-testid="environment-revision">
              {{ partnerEnvironment.stateRevision }}
            </dd>
          </div>
        </dl>
        <p v-if="partnerEnvironment.lastExposureAt" class="mt-3 text-xs text-stone-600">
          Latest evidence:
          <span class="font-semibold text-stone-800" data-testid="environment-last-exposure">
            {{ partnerEnvironment.lastExposureDisplayName ?? partnerEnvironment.lastExposureKey }}
          </span>
          · {{ new Date(partnerEnvironment.lastExposureAt).toLocaleString() }}
        </p>
      </section>

      <section
        v-if="careEvidence"
        class="mt-8 rounded-2xl border border-stone-200 bg-stone-50 p-5"
        aria-labelledby="care-evidence-heading"
        data-testid="care-evidence-summary"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
              Recorded care
            </p>
            <h3 id="care-evidence-heading" class="mt-2 text-lg font-semibold">
              Current form activity
            </h3>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
              These confirmed actions are retained by the server as neutral evidence. Route meaning
              is evaluated later from versioned rules, not inferred by this screen.
            </p>
          </div>
          <span class="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs">
            Lifetime actions
            <strong class="ml-1" data-testid="care-evidence-lifetime-count">
              {{ careEvidence.lifetimeActionCount }}
            </strong>
          </span>
        </div>
        <dl class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="metric in careEvidenceMetrics"
            :key="metric.label"
            class="rounded-xl border border-stone-200 bg-white p-3"
          >
            <dt class="text-xs uppercase tracking-wider text-stone-500">{{ metric.label }}</dt>
            <dd
              class="mt-1 text-lg font-semibold"
              :data-testid="`care-evidence-${metric.label.toLowerCase().replaceAll(' ', '-')}`"
            >
              {{ metric.value }}
            </dd>
          </div>
        </dl>
        <p v-if="careEvidence.lastActionAt" class="mt-4 text-xs text-stone-500">
          Last confirmed action:
          <span class="font-semibold text-stone-700" data-testid="care-evidence-last-action">
            {{ careEvidence.lastActionKey ?? careEvidence.lastActionKind }}
          </span>
          · {{ new Date(careEvidence.lastActionAt).toLocaleString() }}
        </p>
      </section>

      <details v-if="currentPartnerHistory.length" class="mt-8 border-t border-stone-200 pt-6">
        <summary class="cursor-pointer text-sm font-semibold">Partner form history</summary>
        <ol class="mt-4 grid gap-3 sm:grid-cols-2" data-testid="partner-form-history">
          <li
            v-for="entry in currentPartnerHistory"
            :key="entry.id"
            class="rounded-2xl bg-stone-50 p-4"
          >
            <p class="text-xs uppercase tracking-wider text-stone-500">
              Form {{ entry.sequence + 1 }}
            </p>
            <p class="mt-1 font-semibold">{{ entry.speciesKey }}</p>
            <p class="mt-1 text-xs text-stone-600">
              {{ entry.stage }} · {{ new Date(entry.enteredAt).toLocaleString() }}
            </p>
          </li>
        </ol>
      </details>

      <details v-if="currentEvolutionDecisions.length" class="mt-6 border-t border-stone-200 pt-6">
        <summary class="cursor-pointer text-sm font-semibold">Evolution decisions</summary>
        <ol class="mt-4 grid gap-3 sm:grid-cols-2" data-testid="evolution-decision-history">
          <li
            v-for="decision in currentEvolutionDecisions"
            :key="decision.id"
            class="rounded-2xl border border-cyan-100 bg-cyan-50 p-4"
          >
            <p class="text-xs uppercase tracking-wider text-cyan-800">
              {{ decision.sourceStage }} → {{ decision.targetStage }}
            </p>
            <p class="mt-1 font-semibold">{{ decision.targetDisplayName }}</p>
            <p class="mt-1 text-xs text-stone-600">
              {{ decision.matchedSignalCount }} matched resonance signals ·
              {{ new Date(decision.occurredAt).toLocaleString() }}
            </p>
          </li>
        </ol>
      </details>
    </article>

    <article
      v-if="egg"
      class="mt-8 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
      data-testid="incubating-egg"
    >
      <div class="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-700">
            Pulseglass Egg
          </p>
          <h2 class="mt-2 text-2xl font-semibold">First Signal incubation</h2>
          <p class="mt-2 font-mono text-xs text-stone-500" data-testid="egg-id">
            {{ egg.eggId }}
          </p>
        </div>
        <span
          class="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold"
          data-testid="egg-readiness"
        >
          {{ estimatedReady ? 'Ready to hatch' : 'Stabilizing' }}
        </span>
      </div>

      <dl class="mt-6 grid gap-4 sm:grid-cols-3">
        <div class="rounded-2xl bg-stone-50 p-4">
          <dt class="text-xs uppercase tracking-wider text-stone-500">Time remaining</dt>
          <dd class="mt-2 text-xl font-semibold" data-testid="egg-countdown">
            {{ remainingSeconds }}s
          </dd>
        </div>
        <div class="rounded-2xl bg-stone-50 p-4">
          <dt class="text-xs uppercase tracking-wider text-stone-500">Acknowledgement</dt>
          <dd class="mt-2 text-sm font-semibold" data-testid="egg-acknowledgement">
            {{ acknowledgementComplete ? 'Complete' : 'Required' }}
          </dd>
        </div>
        <div class="rounded-2xl bg-stone-50 p-4">
          <dt class="text-xs uppercase tracking-wider text-stone-500">Ruleset</dt>
          <dd class="mt-2 break-all font-mono text-xs">{{ egg.rulesetVersion }}</dd>
        </div>
      </dl>

      <button
        v-if="!acknowledgementComplete"
        type="button"
        class="mt-6 rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
        :disabled="session.eggCommandPending"
        @click="acknowledge"
      >
        {{ session.eggCommandPending ? 'Answering…' : 'Answer the First Pulse' }}
      </button>
      <button
        v-else-if="estimatedReady"
        type="button"
        class="mt-6 rounded-xl bg-cyan-800 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
        :disabled="session.eggCommandPending"
        @click="hatch"
      >
        {{ session.eggCommandPending ? 'Hatching…' : 'Hatch Blinkseed' }}
      </button>
    </article>
  </section>
</template>
