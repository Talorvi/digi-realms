<script setup lang="ts">
import type {
  ExpeditionEquipmentKey,
  ExpeditionMaterialKind,
  MyExpeditionPreparationOption,
  MyExpeditionRegionOption,
  MyExpeditionRun,
  MyExpeditionTimelineEvent,
  MyExpeditionWeatherForecast,
  WorldRegionSeason,
} from '@digital-realms/contracts';
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

import CreaturePortrait from '../features/journal/components/CreaturePortrait.vue';
import { familyForSpecies } from '../features/journal/journal-presentation';
import {
  expeditionClock,
  expeditionEventMoment,
  expeditionForecastPeriodLabel,
  expeditionForecastRemainingLabel,
  expeditionMaterialLabels,
  expeditionPreparationCost,
  expeditionPreparationLabels,
  expeditionRewardSummary,
  expeditionWeatherSymbol,
  formatExpeditionDuration,
  nextExpeditionEvent,
} from '../features/expeditions/expedition-presentation';
import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const session = useSpacetimeSessionStore();
const now = ref(Date.now());
const selectedRegionKey = ref('');
const selectedDurationMinutes = ref(120);
const selectedEventId = ref<string | null>(null);
const fieldRationsPacked = ref(false);
const medicalKitPacked = ref(false);
const selectedEquipmentKey = ref<ExpeditionEquipmentKey | null>(null);
const startError = ref<string | null>(null);
const craftError = ref<string | null>(null);
let clockTimer: ReturnType<typeof setInterval> | null = null;

const regionGroups = computed(() => {
  const groups = new Map<string, MyExpeditionRegionOption[]>();
  for (const option of session.expeditionRegionOptions) {
    const group = groups.get(option.regionKey) ?? [];
    group.push(option);
    groups.set(option.regionKey, group);
  }
  return [...groups.entries()].map(([regionKey, options]) => ({
    regionKey,
    displayName: options[0]?.displayName ?? regionKey,
    summary: options[0]?.summary ?? '',
    difficulty: options[0]?.difficulty ?? 'standard',
    options: [...options].sort((left, right) => left.durationMinutes - right.durationMinutes),
  }));
});

const selectedRegion = computed(
  () => regionGroups.value.find((region) => region.regionKey === selectedRegionKey.value) ?? null,
);

const selectedOption = computed(
  () =>
    selectedRegion.value?.options.find(
      (option) => option.durationMinutes === selectedDurationMinutes.value,
    ) ??
    selectedRegion.value?.options[0] ??
    null,
);

const activeRun = computed(() => session.activeExpedition);
const activeEvents = computed(() => session.activeExpeditionEvents);
const activeClock = computed(() =>
  activeRun.value ? expeditionClock(activeRun.value, now.value) : null,
);
const upcomingEvent = computed(() => nextExpeditionEvent(activeEvents.value));
const latestRevealedEvent = computed(
  () => [...activeEvents.value].reverse().find((event) => event.revealed) ?? null,
);
const selectedEvent = computed(() => {
  if (!activeRun.value) return null;
  return (
    activeEvents.value.find((event) => event.eventId === selectedEventId.value) ??
    latestRevealedEvent.value ??
    upcomingEvent.value ??
    activeEvents.value[0] ??
    null
  );
});
const revealedFeed = computed(() =>
  [...activeEvents.value]
    .filter((event) => event.revealed)
    .sort((left, right) => right.ordinal - left.ordinal),
);
const completedRuns = computed(() =>
  session.expeditionRuns.filter((run) => run.status === 'completed').slice(0, 6),
);
const preparationProvisions = computed(() =>
  session.expeditionPreparationOptions.filter((option) => option.itemKind === 'provision'),
);
const preparationEquipment = computed(() =>
  session.expeditionPreparationOptions.filter((option) => option.itemKind === 'equipment'),
);
const fieldRationsOption = computed(
  () =>
    preparationProvisions.value.find((option) => option.itemKey === 'provision.field_rations') ??
    null,
);
const medicalKitOption = computed(
  () =>
    preparationProvisions.value.find((option) => option.itemKey === 'provision.medical_kit') ??
    null,
);
const selectedEquipment = computed(
  () =>
    preparationEquipment.value.find((option) => option.itemKey === selectedEquipmentKey.value) ??
    null,
);
const weatherForecastByRegion = computed(() => {
  const groups = new Map<string, MyExpeditionWeatherForecast[]>();
  for (const forecast of session.expeditionWeatherForecast) {
    const group = groups.get(forecast.regionKey) ?? [];
    group.push(forecast);
    groups.set(forecast.regionKey, group);
  }
  return groups;
});
const selectedWeatherForecast = computed(() =>
  Object.freeze(
    [...(weatherForecastByRegion.value.get(selectedRegionKey.value) ?? [])].sort(
      (left, right) => left.periodIndex - right.periodIndex,
    ),
  ),
);
const selectedCurrentWeather = computed(
  () => selectedWeatherForecast.value.find((forecast) => forecast.current) ?? null,
);
const regionSeasonByKey = computed(
  () => new Map(session.worldRegionSeasons.map((entry) => [entry.locationKey, entry])),
);
const selectedRegionSeason = computed(
  () => regionSeasonByKey.value.get(selectedRegionKey.value) ?? null,
);

const walletMaterials = computed(() => {
  const wallet = session.expeditionWallet;
  if (!wallet) return [];
  const values: readonly [ExpeditionMaterialKind, number][] = [
    ['organic_matter', wallet.organicMatter],
    ['mineral_fragments', wallet.mineralFragments],
    ['salvaged_components', wallet.salvagedComponents],
    ['medicinal_samples', wallet.medicinalSamples],
    ['living_cultures', wallet.livingCultures],
    ['anomalous_residue', wallet.anomalousResidue],
  ];
  return values.map(([kind, value]) => ({ kind, label: expeditionMaterialLabels[kind], value }));
});

const canStart = computed(
  () =>
    session.isReady &&
    Boolean(session.activePartner) &&
    Boolean(selectedOption.value) &&
    (!fieldRationsPacked.value || (fieldRationsOption.value?.quantity ?? 0) > 0) &&
    (!medicalKitPacked.value || (medicalKitOption.value?.quantity ?? 0) > 0) &&
    (!selectedEquipmentKey.value || (selectedEquipment.value?.durability ?? 0) > 0) &&
    !activeRun.value &&
    !session.expeditionCommandPending,
);

watch(fieldRationsOption, (option) => {
  if (!option || option.quantity < 1) fieldRationsPacked.value = false;
});

watch(medicalKitOption, (option) => {
  if (!option || option.quantity < 1) medicalKitPacked.value = false;
});

watch(selectedEquipment, (option) => {
  if (selectedEquipmentKey.value && (!option || (option.durability ?? 0) < 1)) {
    selectedEquipmentKey.value = null;
  }
});

watch(
  regionGroups,
  (regions) => {
    if (!regions.length) return;
    if (!regions.some((region) => region.regionKey === selectedRegionKey.value)) {
      selectedRegionKey.value = regions[0]?.regionKey ?? '';
    }
  },
  { immediate: true },
);

watch(
  selectedRegion,
  (region) => {
    if (!region) return;
    if (
      !region.options.some((option) => option.durationMinutes === selectedDurationMinutes.value)
    ) {
      selectedDurationMinutes.value = region.options[0]?.durationMinutes ?? 120;
    }
  },
  { immediate: true },
);

watch(
  () => activeEvents.value.map((event) => `${event.eventId}:${String(event.revealed)}`).join('|'),
  () => {
    const currentSelection = activeEvents.value.find(
      (event) => event.eventId === selectedEventId.value,
    );
    if (!currentSelection || (!currentSelection.revealed && latestRevealedEvent.value)) {
      selectedEventId.value =
        latestRevealedEvent.value?.eventId ?? upcomingEvent.value?.eventId ?? null;
    }
  },
  { immediate: true },
);

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function formatTime(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(value));
}

function durationLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = minutes / 60;
  return `${hours} h`;
}

function currentWeatherForRegion(regionKey: string): MyExpeditionWeatherForecast | null {
  return weatherForecastByRegion.value.get(regionKey)?.find((forecast) => forecast.current) ?? null;
}

function seasonForRegion(regionKey: string): WorldRegionSeason | null {
  return regionSeasonByKey.value.get(regionKey) ?? null;
}

function weatherPeriodLabel(forecast: MyExpeditionWeatherForecast): string {
  return expeditionForecastPeriodLabel(forecast, now.value);
}

function weatherRemainingLabel(forecast: MyExpeditionWeatherForecast): string {
  return expeditionForecastRemainingLabel(forecast, now.value);
}

function eventIcon(event: MyExpeditionTimelineEvent): string {
  if (!event.revealed) return '?';
  if (event.tone === 'positive') return '+';
  if (event.tone === 'negative') return '!';
  return '·';
}

function eventMoment(event: MyExpeditionTimelineEvent): string {
  const moment = expeditionEventMoment(event, now.value);
  return moment === 'next' ? 'next' : moment;
}

function eventRewardText(event: MyExpeditionTimelineEvent): string {
  if (!event.revealed) return 'Outcome remains hidden until the team reaches this point.';
  const rewards: string[] = [];
  if (event.currencyReward) rewards.push(`+${event.currencyReward} currency`);
  if (event.materialKind && event.materialAmount) {
    rewards.push(`+${event.materialAmount} ${expeditionMaterialLabels[event.materialKind]}`);
  }
  if (event.partnerExperienceReward) rewards.push(`+${event.partnerExperienceReward} partner XP`);
  return rewards.length ? rewards.join(' · ') : 'No direct resource reward.';
}

function preparationCostText(option: MyExpeditionPreparationOption): string {
  const costs = expeditionPreparationCost(option);
  return costs.length
    ? costs.map((cost) => `${cost.amount} ${cost.label}`).join(' · ')
    : 'No material cost';
}

function preparationStatus(option: MyExpeditionPreparationOption): string {
  if (option.itemKind === 'provision') return `${option.quantity} in storage`;
  if (option.quantity < 1) return 'Not crafted';
  return `${option.durability ?? 0} / ${option.maxDurability ?? 0} durability`;
}

function preparationActionLabel(option: MyExpeditionPreparationOption): string {
  if (option.itemKind === 'provision') return 'Craft one';
  if (option.quantity < 1) return 'Craft equipment';
  return 'Repair +1';
}

async function craftPreparationItem(option: MyExpeditionPreparationOption): Promise<void> {
  craftError.value = null;
  try {
    await session.craftExpeditionItem(option.itemKey, 1);
  } catch (error) {
    craftError.value = error instanceof Error ? error.message : 'The item could not be prepared.';
  }
}

function toggleProvision(itemKey: MyExpeditionPreparationOption['itemKey']): void {
  craftError.value = null;
  if (itemKey === 'provision.field_rations') {
    if ((fieldRationsOption.value?.quantity ?? 0) > 0) {
      fieldRationsPacked.value = !fieldRationsPacked.value;
    }
    return;
  }
  if ((medicalKitOption.value?.quantity ?? 0) > 0) {
    medicalKitPacked.value = !medicalKitPacked.value;
  }
}

function selectEquipment(itemKey: MyExpeditionPreparationOption['itemKey'] | null): void {
  craftError.value = null;
  if (itemKey === null) {
    selectedEquipmentKey.value = null;
    return;
  }
  const option = preparationEquipment.value.find((candidate) => candidate.itemKey === itemKey);
  if ((option?.durability ?? 0) > 0 && itemKey.startsWith('equipment.')) {
    selectedEquipmentKey.value = itemKey as ExpeditionEquipmentKey;
  }
}

function eventConsequenceText(event: MyExpeditionTimelineEvent): string | null {
  if (!event.revealed || event.adverseOutcome === null || event.adverseOutcome === 'none')
    return null;
  if (event.consequenceDisplayName) {
    return `${event.consequenceDisplayName}: ${event.consequenceSummary ?? 'Care is recommended after the expedition.'}`;
  }
  return event.adverseOutcome === 'injury'
    ? 'The hazard carried an injury risk, but no additional injury could be recorded.'
    : 'The hazard carried a health risk, but no additional condition could be recorded.';
}

function selectRegion(regionKey: string): void {
  selectedRegionKey.value = regionKey;
  startError.value = null;
}

function selectEvent(event: MyExpeditionTimelineEvent): void {
  selectedEventId.value = event.eventId;
}

async function startSelectedExpedition(): Promise<void> {
  const option = selectedOption.value;
  if (!option || !canStart.value) return;
  startError.value = null;
  try {
    await session.startExpedition(option.regionKey, option.durationMinutes, {
      fieldRationsPacked: fieldRationsPacked.value,
      medicalKitPacked: medicalKitPacked.value,
      equipmentKey: selectedEquipmentKey.value,
    });
  } catch (error) {
    startError.value =
      error instanceof Error ? error.message : 'The expedition could not be started.';
  }
}

function rewardsFor(run: MyExpeditionRun) {
  return expeditionRewardSummary(run);
}

onMounted(() => {
  now.value = Date.now();
  clockTimer = setInterval(() => {
    now.value = Date.now();
  }, 1_000);
});

onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer);
});
</script>

<template>
  <section class="expedition-page" aria-labelledby="expeditions-heading">
    <header class="expedition-hero">
      <div>
        <p class="eyebrow">Field operations</p>
        <h1 id="expeditions-heading">Expeditions</h1>
        <p class="hero-copy">
          Send a companion into a living region and follow its route as field events unfold. Longer
          journeys contain more discoveries, setbacks, and quiet observations.
        </p>
      </div>
      <div class="wallet-summary" aria-label="Expedition wallet">
        <span>Field funds</span>
        <strong data-testid="expedition-wallet-currency">
          {{ session.expeditionWallet?.currency ?? 0 }}
        </strong>
        <small>currency recovered from completed routes</small>
      </div>
    </header>

    <template v-if="activeRun">
      <article
        class="active-expedition"
        data-testid="active-expedition"
        :data-current-partner-species-key="session.activePartner?.speciesKey ?? ''"
      >
        <div class="active-expedition__header">
          <div class="partner-lockup">
            <CreaturePortrait
              :species-key="activeRun.speciesKey"
              :display-name="activeRun.speciesDisplayName"
              stage="Field team"
              :family="familyForSpecies(activeRun.speciesKey)"
              compact
            />
            <div>
              <p class="eyebrow">Expedition in progress</p>
              <h2>{{ activeRun.petDisplayName }} · {{ activeRun.regionDisplayName }}</h2>
              <p>{{ activeRun.speciesDisplayName }} is currently away from its terrarium.</p>
            </div>
          </div>
          <div class="time-lockup">
            <span>Returns in</span>
            <strong>{{ formatExpeditionDuration(activeClock?.remainingMilliseconds ?? 0) }}</strong>
            <small>{{ formatDateTime(activeRun.endsAt) }}</small>
          </div>
        </div>

        <div
          v-if="
            activeRun.fieldRationsPacked || activeRun.medicalKitPacked || activeRun.equipmentKey
          "
          class="packed-preparation"
          aria-label="Packed expedition preparation"
          data-testid="expedition-packed-preparation"
        >
          <span v-if="activeRun.fieldRationsPacked">Field rations packed</span>
          <span v-if="activeRun.medicalKitPacked">Medical kit packed</span>
          <span v-if="activeRun.equipmentKey">
            {{ expeditionPreparationLabels[activeRun.equipmentKey] }} equipped
          </span>
        </div>

        <div
          v-if="activeRun.departureWeatherKey"
          class="active-weather"
          :class="`weather-${activeRun.departureWeatherSeverity ?? 'calm'}`"
          data-testid="expedition-departure-weather"
        >
          <span class="weather-symbol" aria-hidden="true">
            {{ expeditionWeatherSymbol(activeRun.departureWeatherKey) }}
          </span>
          <span>
            <small>Departure conditions</small>
            <strong>{{ activeRun.departureWeatherDisplayName }}</strong>
            <em>{{ activeRun.departureWeatherSummary }}</em>
          </span>
        </div>

        <div class="progress-shell" aria-label="Expedition progress">
          <div class="progress-copy">
            <span>{{ Math.round((activeClock?.progress ?? 0) * 100) }}% of route</span>
            <span
              >{{ activeRun.revealedEventCount }} / {{ activeRun.eventCount }} events reached</span
            >
          </div>
          <div class="progress-track">
            <span :style="{ width: `${(activeClock?.progress ?? 0) * 100}%` }" />
          </div>
        </div>

        <div class="timeline-shell">
          <div class="timeline-heading">
            <div>
              <p class="eyebrow">Live route</p>
              <h3>Field event timeline</h3>
            </div>
            <div class="timeline-legend" aria-label="Event legend">
              <span><i class="legend-dot is-positive" /> Positive</span>
              <span><i class="legend-dot is-negative" /> Setback</span>
              <span><i class="legend-dot is-neutral" /> Observation</span>
              <span><i class="legend-dot is-pending" /> Unknown</span>
            </div>
          </div>

          <ol
            class="event-track"
            :style="{ '--event-count': Math.min(activeEvents.length, 6) }"
            data-testid="expedition-event-timeline"
          >
            <li v-for="event in activeEvents" :key="event.eventId" class="event-node-wrap">
              <button
                type="button"
                class="event-node"
                :class="[
                  `is-${event.tone}`,
                  `moment-${eventMoment(event)}`,
                  { 'is-selected': selectedEvent?.eventId === event.eventId },
                ]"
                :aria-label="`${event.revealed ? event.title : 'Unknown route event'}, ${formatTime(event.revealAt)}`"
                :aria-pressed="selectedEvent?.eventId === event.eventId"
                :data-testid="`expedition-event-${event.ordinal}`"
                @click="selectEvent(event)"
              >
                <span class="event-node__ring" aria-hidden="true" />
                <span class="event-node__circle">{{ eventIcon(event) }}</span>
                <small>{{ formatTime(event.revealAt) }}</small>
              </button>
            </li>
          </ol>

          <div class="event-inspector" aria-live="polite">
            <div
              v-if="selectedEvent"
              class="event-inspector__main"
              data-testid="expedition-selected-event"
            >
              <span class="event-state" :class="`is-${selectedEvent.tone}`">
                {{ selectedEvent.revealed ? selectedEvent.tone : 'route pending' }}
              </span>
              <h3>{{ selectedEvent.title }}</h3>
              <p>{{ selectedEvent.summary }}</p>
              <div
                v-if="selectedEvent.weatherKey"
                class="event-weather"
                :class="`weather-${selectedEvent.weatherSeverity ?? 'calm'}`"
                data-testid="expedition-event-weather"
              >
                <span class="weather-symbol" aria-hidden="true">
                  {{ expeditionWeatherSymbol(selectedEvent.weatherKey) }}
                </span>
                <span>
                  <strong>{{ selectedEvent.weatherDisplayName }}</strong>
                  <small>{{ selectedEvent.weatherSummary }}</small>
                </span>
              </div>
              <div class="event-reward">{{ eventRewardText(selectedEvent) }}</div>
              <div
                v-if="selectedEvent.revealed && selectedEvent.mitigationKey"
                class="event-mitigation"
              >
                {{ expeditionPreparationLabels[selectedEvent.mitigationKey] }} prevented a field
                consequence.
              </div>
              <div
                v-if="eventConsequenceText(selectedEvent)"
                class="event-consequence"
                data-testid="expedition-event-consequence"
              >
                {{ eventConsequenceText(selectedEvent) }}
              </div>
            </div>
            <div class="next-contact">
              <span>Next field contact</span>
              <template v-if="upcomingEvent">
                <strong>
                  {{
                    formatExpeditionDuration(Math.max(0, Date.parse(upcomingEvent.revealAt) - now))
                  }}
                </strong>
                <small>{{ formatTime(upcomingEvent.revealAt) }}</small>
              </template>
              <template v-else>
                <strong>Route closing</strong>
                <small>Awaiting return</small>
              </template>
            </div>
          </div>
        </div>

        <div class="field-feed">
          <div class="section-heading">
            <div>
              <p class="eyebrow">From the trail</p>
              <h3>Latest field notes</h3>
            </div>
            <span class="live-indicator"><i /> Live</span>
          </div>
          <div v-if="revealedFeed.length" class="feed-list">
            <button
              v-for="event in revealedFeed.slice(0, 4)"
              :key="event.eventId"
              type="button"
              class="feed-entry"
              @click="selectEvent(event)"
            >
              <span class="feed-icon" :class="`is-${event.tone}`">{{ eventIcon(event) }}</span>
              <span>
                <strong>{{ event.title }}</strong>
                <small>{{ event.summary }}</small>
              </span>
              <time :datetime="event.revealAt">{{ formatTime(event.revealAt) }}</time>
            </button>
          </div>
          <p v-else class="empty-note">
            The team has departed. The first report will appear when it reaches the first route
            node.
          </p>
        </div>
      </article>
    </template>

    <div v-else class="expedition-planner">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Choose a destination</p>
          <h2>Prepare a route</h2>
        </div>
        <span v-if="session.activePartner" class="partner-chip">
          {{ session.activePartner.nickname ?? session.activePartner.speciesKey.split('.').at(-1) }}
          ready
        </span>
      </div>

      <div v-if="regionGroups.length" class="region-grid">
        <button
          v-for="region in regionGroups"
          :key="region.regionKey"
          type="button"
          class="region-card"
          :class="{ 'is-selected': selectedRegionKey === region.regionKey }"
          @click="selectRegion(region.regionKey)"
        >
          <span class="region-card__visual" :class="`difficulty-${region.difficulty}`">
            <i /><i /><i />
          </span>
          <span class="region-card__content">
            <small>{{ region.difficulty }} route</small>
            <strong>{{ region.displayName }}</strong>
            <span>{{ region.summary }}</span>
            <span v-if="seasonForRegion(region.regionKey)" class="region-season-badge">
              {{ seasonForRegion(region.regionKey)?.seasonDisplayName }} ·
              {{ seasonForRegion(region.regionKey)?.displayName }}
            </span>
            <span
              v-if="currentWeatherForRegion(region.regionKey)"
              class="region-weather-badge"
              :class="`weather-${currentWeatherForRegion(region.regionKey)?.severity ?? 'calm'}`"
            >
              <b aria-hidden="true">
                {{
                  expeditionWeatherSymbol(
                    currentWeatherForRegion(region.regionKey)?.weatherKey ?? null,
                  )
                }}
              </b>
              {{ currentWeatherForRegion(region.regionKey)?.weatherDisplayName }}
            </span>
          </span>
        </button>
      </div>
      <p v-else class="empty-note">Region catalog will appear when the backend is connected.</p>

      <section
        v-if="selectedWeatherForecast.length"
        class="weather-forecast"
        aria-labelledby="weather-forecast-heading"
        data-testid="expedition-weather-forecast"
      >
        <div class="weather-forecast__heading">
          <div>
            <p class="eyebrow">Regional conditions</p>
            <h3 id="weather-forecast-heading">
              {{ selectedCurrentWeather?.weatherDisplayName ?? 'Forecast unavailable' }}
            </h3>
            <p>{{ selectedCurrentWeather?.weatherSummary }}</p>
            <p v-if="selectedRegionSeason" class="weather-season-context">
              <strong>{{ selectedRegionSeason.seasonDisplayName }}:</strong>
              {{ selectedRegionSeason.displayName }} — {{ selectedRegionSeason.summary }}
            </p>
          </div>
          <div
            v-if="selectedCurrentWeather"
            class="weather-current-summary"
            :class="`weather-${selectedCurrentWeather.severity}`"
            data-testid="expedition-current-weather"
          >
            <span class="weather-symbol" aria-hidden="true">
              {{ expeditionWeatherSymbol(selectedCurrentWeather.weatherKey) }}
            </span>
            <span>
              <strong>{{ selectedCurrentWeather.severity }}</strong>
              <small>{{ weatherRemainingLabel(selectedCurrentWeather) }}</small>
            </span>
          </div>
        </div>

        <div v-if="selectedCurrentWeather" class="weather-effects">
          <span>{{ selectedCurrentWeather.riskSummary }}</span>
          <span>{{ selectedCurrentWeather.resourceSummary }}</span>
        </div>

        <ol class="weather-periods" aria-label="Regional weather forecast">
          <li
            v-for="forecast in selectedWeatherForecast"
            :key="forecast.forecastId"
            :class="[`weather-${forecast.severity}`, { 'is-current': forecast.current }]"
            :data-testid="`expedition-weather-period-${forecast.periodIndex}`"
          >
            <span class="weather-symbol" aria-hidden="true">
              {{ expeditionWeatherSymbol(forecast.weatherKey) }}
            </span>
            <span>
              <small>{{ weatherPeriodLabel(forecast) }}</small>
              <strong>{{ forecast.weatherDisplayName }}</strong>
              <em>{{
                forecast.current ? weatherRemainingLabel(forecast) : forecast.resourceSummary
              }}</em>
            </span>
          </li>
        </ol>
      </section>

      <div v-if="selectedRegion" class="duration-planner">
        <div>
          <p class="eyebrow">Journey length</p>
          <h3>Longer routes reveal more events</h3>
          <p>
            Every route is generated when the team departs. Longer expeditions contain more field
            contacts and a broader mix of opportunities and setbacks.
          </p>
        </div>
        <div class="duration-options" role="radiogroup" aria-label="Expedition duration">
          <button
            v-for="option in selectedRegion.options"
            :key="option.optionId"
            type="button"
            role="radio"
            class="duration-option"
            :class="{ 'is-selected': selectedDurationMinutes === option.durationMinutes }"
            :aria-checked="selectedDurationMinutes === option.durationMinutes"
            @click="selectedDurationMinutes = option.durationMinutes"
          >
            <strong>{{ durationLabel(option.durationMinutes) }}</strong>
            <span>{{ option.eventCount }} events</span>
            <small>base {{ option.baseCurrencyReward }} currency</small>
          </button>
        </div>
      </div>

      <section
        v-if="session.expeditionPreparationOptions.length"
        class="preparation-planner"
        aria-labelledby="preparation-heading"
      >
        <div class="section-heading">
          <div>
            <p class="eyebrow">Optional preparation</p>
            <h3 id="preparation-heading">Pack supplies and field equipment</h3>
          </div>
          <small>Consumables are spent and equipped gear loses 1 durability at departure.</small>
        </div>

        <div class="preparation-group">
          <div class="preparation-group__heading">
            <strong>Provisions</strong>
            <span>Pack any combination</span>
          </div>
          <div class="preparation-grid">
            <article
              v-for="option in preparationProvisions"
              :key="option.itemKey"
              class="preparation-card"
              :class="{
                'is-selected':
                  (option.itemKey === 'provision.field_rations' && fieldRationsPacked) ||
                  (option.itemKey === 'provision.medical_kit' && medicalKitPacked),
                'is-unavailable': option.quantity < 1,
              }"
              :data-testid="`expedition-${option.itemKey.replaceAll('.', '-')}`"
            >
              <button
                type="button"
                class="preparation-card__select"
                :disabled="option.quantity < 1"
                @click="toggleProvision(option.itemKey)"
              >
                <span class="preparation-mark" aria-hidden="true">
                  {{
                    (option.itemKey === 'provision.field_rations' && fieldRationsPacked) ||
                    (option.itemKey === 'provision.medical_kit' && medicalKitPacked)
                      ? '✓'
                      : '+'
                  }}
                </span>
                <span>
                  <strong>{{ option.displayName }}</strong>
                  <small>{{ preparationStatus(option) }}</small>
                </span>
              </button>
              <p>{{ option.summary }}</p>
              <em>{{ option.effectSummary }}</em>
              <div class="preparation-card__action">
                <span>{{ preparationCostText(option) }}</span>
                <button
                  type="button"
                  :disabled="session.expeditionCraftCommandPending"
                  :data-testid="`craft-${option.itemKey.replaceAll('.', '-')}`"
                  @click="craftPreparationItem(option)"
                >
                  {{ preparationActionLabel(option) }}
                </button>
              </div>
            </article>
          </div>
        </div>

        <div class="preparation-group">
          <div class="preparation-group__heading">
            <strong>Field equipment</strong>
            <span>Choose one item</span>
          </div>
          <div class="preparation-grid preparation-grid--equipment">
            <button
              type="button"
              class="preparation-card preparation-card--none"
              :class="{ 'is-selected': selectedEquipmentKey === null }"
              @click="selectEquipment(null)"
            >
              <span class="preparation-mark" aria-hidden="true">—</span>
              <strong>No equipment</strong>
              <small>Keep the route unmodified.</small>
            </button>
            <article
              v-for="option in preparationEquipment"
              :key="option.itemKey"
              class="preparation-card"
              :class="{
                'is-selected': selectedEquipmentKey === option.itemKey,
                'is-unavailable': (option.durability ?? 0) < 1,
              }"
              :data-testid="`expedition-${option.itemKey.replaceAll('.', '-')}`"
            >
              <button
                type="button"
                class="preparation-card__select"
                :disabled="(option.durability ?? 0) < 1"
                @click="selectEquipment(option.itemKey)"
              >
                <span class="preparation-mark" aria-hidden="true">
                  {{ selectedEquipmentKey === option.itemKey ? '✓' : '◇' }}
                </span>
                <span>
                  <strong>{{ option.displayName }}</strong>
                  <small>{{ preparationStatus(option) }}</small>
                </span>
              </button>
              <p>{{ option.summary }}</p>
              <em>{{ option.effectSummary }}</em>
              <div class="preparation-card__action">
                <span>{{ preparationCostText(option) }}</span>
                <button
                  type="button"
                  :disabled="
                    session.expeditionCraftCommandPending ||
                    (option.quantity > 0 && option.durability === option.maxDurability)
                  "
                  :data-testid="`craft-${option.itemKey.replaceAll('.', '-')}`"
                  @click="craftPreparationItem(option)"
                >
                  {{ preparationActionLabel(option) }}
                </button>
              </div>
            </article>
          </div>
        </div>
        <p v-if="craftError" class="planner-warning" role="alert">{{ craftError }}</p>
      </section>

      <div class="departure-bar">
        <div v-if="selectedOption">
          <span>Selected route</span>
          <strong>
            {{ selectedOption.displayName }} · {{ selectedOption.durationDisplayName }}
          </strong>
          <small>
            {{ selectedOption.eventCount }} hidden events · base
            {{ selectedOption.basePartnerExperienceReward }} partner XP ·
            {{
              [fieldRationsPacked, medicalKitPacked, Boolean(selectedEquipmentKey)].filter(Boolean)
                .length
            }}
            preparation items
          </small>
        </div>
        <button
          type="button"
          class="departure-button"
          :disabled="!canStart"
          data-testid="start-expedition"
          @click="startSelectedExpedition"
        >
          {{ session.expeditionCommandPending ? 'Preparing route…' : 'Send expedition' }}
        </button>
      </div>
      <p v-if="!session.activePartner" class="planner-warning">
        Hatch and select an active companion before preparing an expedition.
      </p>
      <p v-if="startError" class="planner-warning" role="alert">{{ startError }}</p>
    </div>

    <section class="resource-section" aria-labelledby="materials-heading">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Expedition stores</p>
          <h2 id="materials-heading">Recovered materials</h2>
        </div>
        <small>Placeholder resource classes for camp construction and future crafting.</small>
      </div>
      <div class="material-grid">
        <div v-for="material in walletMaterials" :key="material.kind" class="material-cell">
          <span class="material-symbol" :class="`material-${material.kind}`" aria-hidden="true" />
          <span>
            <strong>{{ material.value }}</strong>
            <small>{{ material.label }}</small>
          </span>
        </div>
      </div>
    </section>

    <section v-if="completedRuns.length" class="history-section" aria-labelledby="history-heading">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Field archive</p>
          <h2 id="history-heading">Recent expedition reports</h2>
        </div>
      </div>
      <div class="history-grid">
        <article v-for="run in completedRuns" :key="run.runId" class="history-card">
          <div>
            <span>{{ formatDateTime(run.completedAt ?? run.endsAt) }}</span>
            <h3>{{ run.regionDisplayName }}</h3>
            <p>{{ run.petDisplayName }} · {{ durationLabel(run.durationMinutes) }}</p>
            <small v-if="run.departureWeatherDisplayName" class="history-weather">
              {{ expeditionWeatherSymbol(run.departureWeatherKey) }}
              {{ run.departureWeatherDisplayName }} at departure
            </small>
          </div>
          <div class="history-rewards">
            <span v-for="reward in rewardsFor(run)" :key="reward.label">
              <strong>+{{ reward.value }}</strong> {{ reward.label }}
            </span>
          </div>
        </article>
      </div>
    </section>
  </section>
</template>

<style scoped>
.expedition-page {
  --exp-border: rgba(168, 162, 158, 0.16);
  --exp-panel: rgba(20, 27, 25, 0.9);
  --exp-panel-soft: rgba(28, 38, 34, 0.7);
  color: #f5f5f4;
  display: grid;
  gap: 1.25rem;
}

.expedition-hero,
.active-expedition__header,
.section-heading,
.departure-bar,
.event-inspector {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
}

.expedition-hero {
  border: 1px solid var(--exp-border);
  border-radius: 2rem;
  padding: clamp(1.25rem, 3vw, 2.2rem);
  background:
    radial-gradient(circle at 78% 18%, rgba(34, 211, 238, 0.1), transparent 28%),
    radial-gradient(circle at 7% 100%, rgba(132, 204, 22, 0.08), transparent 35%),
    linear-gradient(145deg, rgba(17, 24, 22, 0.98), rgba(12, 18, 17, 0.96));
  overflow: hidden;
}

.eyebrow {
  color: #67e8f9;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.expedition-hero h1 {
  margin-top: 0.35rem;
  font-size: clamp(2rem, 5vw, 3.5rem);
  font-weight: 650;
  letter-spacing: -0.045em;
}

.hero-copy {
  margin-top: 0.75rem;
  max-width: 46rem;
  color: #a8a29e;
  line-height: 1.7;
}

.wallet-summary {
  min-width: 12rem;
  padding: 1rem 1.1rem;
  border: 1px solid rgba(103, 232, 249, 0.18);
  border-radius: 1.4rem;
  background: rgba(6, 18, 18, 0.58);
  display: grid;
}

.wallet-summary span,
.time-lockup span,
.next-contact span,
.departure-bar span,
.history-card > div > span {
  color: #78716c;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}

.wallet-summary strong {
  margin-top: 0.2rem;
  font-size: 2rem;
}

.wallet-summary small,
.time-lockup small,
.next-contact small,
.departure-bar small,
.section-heading > small {
  color: #78716c;
  font-size: 0.75rem;
}

.active-expedition,
.expedition-planner,
.resource-section,
.history-section {
  border: 1px solid var(--exp-border);
  border-radius: 2rem;
  background: linear-gradient(145deg, rgba(18, 25, 23, 0.97), rgba(13, 19, 18, 0.94));
  padding: clamp(1rem, 2.5vw, 1.7rem);
}

.active-expedition {
  display: grid;
  gap: 1.3rem;
}

.packed-preparation {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.packed-preparation span {
  border: 1px solid rgba(103, 232, 249, 0.18);
  border-radius: 999px;
  padding: 0.3rem 0.62rem;
  background: rgba(14, 74, 82, 0.2);
  color: #a5f3fc;
  font-size: 0.68rem;
  font-weight: 650;
}

.active-weather,
.event-weather,
.weather-current-summary {
  border: 1px solid rgba(103, 232, 249, 0.16);
  background: rgba(8, 22, 22, 0.52);
}

.active-weather {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-radius: 1rem;
  padding: 0.7rem 0.85rem;
}

.active-weather > span:last-child,
.event-weather > span:last-child,
.weather-current-summary > span:last-child {
  display: grid;
  min-width: 0;
}

.active-weather small,
.weather-current-summary small {
  color: #78716c;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.11em;
  text-transform: uppercase;
}

.active-weather strong,
.weather-current-summary strong {
  color: #e7e5e4;
  font-size: 0.85rem;
}

.active-weather em {
  margin-top: 0.12rem;
  color: #a8a29e;
  font-size: 0.72rem;
  font-style: normal;
}

.weather-symbol {
  display: inline-grid;
  flex: 0 0 auto;
  width: 2rem;
  height: 2rem;
  place-items: center;
  border-radius: 999px;
  background: rgba(103, 232, 249, 0.08);
  color: #a5f3fc;
  font-size: 1.05rem;
  font-weight: 700;
}

.weather-calm {
  border-color: rgba(103, 232, 249, 0.22);
}

.weather-mild {
  border-color: rgba(132, 204, 22, 0.22);
}

.weather-harsh {
  border-color: rgba(245, 158, 11, 0.28);
}

.weather-severe {
  border-color: rgba(248, 113, 113, 0.34);
  background: rgba(69, 20, 20, 0.2);
}

.partner-lockup {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.partner-lockup h2,
.section-heading h2,
.duration-planner h3 {
  margin-top: 0.25rem;
  font-size: clamp(1.25rem, 3vw, 1.75rem);
  font-weight: 650;
  letter-spacing: -0.025em;
}

.partner-lockup p:last-child,
.duration-planner p:last-child {
  margin-top: 0.3rem;
  color: #a8a29e;
  font-size: 0.88rem;
}

.time-lockup,
.next-contact {
  display: grid;
  text-align: right;
}

.time-lockup strong {
  color: #cffafe;
  font-size: 1.65rem;
}

.progress-shell {
  display: grid;
  gap: 0.5rem;
}

.progress-copy {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  color: #a8a29e;
  font-size: 0.76rem;
}

.progress-track {
  height: 0.55rem;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(120, 113, 108, 0.16);
}

.progress-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #155e75, #22d3ee, #a3e635);
  transition: width 0.8s ease;
}

.timeline-shell,
.field-feed {
  border: 1px solid rgba(168, 162, 158, 0.13);
  border-radius: 1.6rem;
  background: rgba(8, 14, 13, 0.48);
  padding: clamp(0.9rem, 2vw, 1.25rem);
}

.timeline-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.timeline-heading h3,
.section-heading h3,
.event-inspector h3,
.history-card h3 {
  margin-top: 0.18rem;
  font-size: 1.05rem;
  font-weight: 650;
}

.timeline-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.55rem 0.9rem;
  color: #78716c;
  font-size: 0.68rem;
}

.timeline-legend span {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.legend-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background: #57534e;
}

.legend-dot.is-positive {
  background: #84cc16;
}
.legend-dot.is-negative {
  background: #f59e0b;
}
.legend-dot.is-neutral {
  background: #22d3ee;
}

.event-track {
  --event-count: 6;
  list-style: none;
  margin: 1.4rem 0 1.15rem;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(var(--event-count), minmax(3.6rem, 1fr));
  gap: 0.5rem;
}

.event-node-wrap {
  position: relative;
  min-width: 0;
}

.event-node-wrap:not(:first-child)::before {
  content: '';
  position: absolute;
  top: 1.35rem;
  right: 50%;
  width: calc(100% + 0.5rem);
  height: 1px;
  background: rgba(120, 113, 108, 0.28);
}

.event-node {
  position: relative;
  z-index: 1;
  width: 100%;
  min-height: 4.2rem;
  display: grid;
  justify-items: center;
  gap: 0.32rem;
  color: #78716c;
}

.event-node__circle {
  position: relative;
  z-index: 2;
  width: 2.7rem;
  height: 2.7rem;
  border: 1px solid rgba(168, 162, 158, 0.28);
  border-radius: 999px;
  background: #171c1a;
  display: grid;
  place-items: center;
  font-weight: 800;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;
}

.event-node__ring {
  position: absolute;
  top: -0.22rem;
  left: 50%;
  width: 3.15rem;
  height: 3.15rem;
  transform: translateX(-50%);
  border: 1px solid transparent;
  border-radius: 999px;
}

.event-node:hover .event-node__circle,
.event-node.is-selected .event-node__circle {
  transform: translateY(-2px) scale(1.05);
  border-color: #e7e5e4;
}

.event-node.is-positive .event-node__circle {
  color: #d9f99d;
  border-color: rgba(163, 230, 53, 0.48);
  background: rgba(54, 83, 20, 0.55);
}

.event-node.is-negative .event-node__circle {
  color: #fde68a;
  border-color: rgba(245, 158, 11, 0.52);
  background: rgba(92, 54, 10, 0.54);
}

.event-node.is-neutral .event-node__circle {
  color: #cffafe;
  border-color: rgba(34, 211, 238, 0.44);
  background: rgba(14, 74, 82, 0.48);
}

.event-node.moment-next .event-node__ring {
  border-color: rgba(103, 232, 249, 0.72);
  animation: route-pulse 2s ease-out infinite;
}

.event-node small {
  font-size: 0.62rem;
  white-space: nowrap;
}

.event-inspector {
  align-items: stretch;
  border-top: 1px solid rgba(168, 162, 158, 0.12);
  padding-top: 1rem;
}

.event-inspector__main {
  min-width: 0;
  flex: 1;
}

.event-state {
  display: inline-flex;
  border: 1px solid rgba(168, 162, 158, 0.17);
  border-radius: 999px;
  padding: 0.2rem 0.55rem;
  color: #a8a29e;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.event-state.is-positive {
  color: #bef264;
  border-color: rgba(163, 230, 53, 0.28);
}
.event-state.is-negative {
  color: #fbbf24;
  border-color: rgba(245, 158, 11, 0.3);
}
.event-state.is-neutral {
  color: #67e8f9;
  border-color: rgba(34, 211, 238, 0.28);
}

.event-inspector__main p {
  margin-top: 0.4rem;
  max-width: 50rem;
  color: #a8a29e;
  font-size: 0.88rem;
  line-height: 1.6;
}

.event-weather {
  width: fit-content;
  max-width: 100%;
  margin-top: 0.7rem;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  border-radius: 0.85rem;
  padding: 0.45rem 0.6rem;
}

.event-weather strong {
  color: #e7e5e4;
  font-size: 0.72rem;
}

.event-weather small {
  margin-top: 0.1rem;
  color: #78716c;
  font-size: 0.66rem;
  line-height: 1.4;
}

.event-reward {
  margin-top: 0.65rem;
  color: #d6d3d1;
  font-size: 0.75rem;
  font-weight: 600;
}

.event-mitigation,
.event-consequence {
  margin-top: 0.55rem;
  border-radius: 0.75rem;
  padding: 0.55rem 0.65rem;
  font-size: 0.74rem;
  line-height: 1.45;
}

.event-mitigation {
  border: 1px solid rgba(163, 230, 53, 0.2);
  background: rgba(54, 83, 20, 0.18);
  color: #d9f99d;
}

.event-consequence {
  border: 1px solid rgba(245, 158, 11, 0.24);
  background: rgba(92, 54, 10, 0.2);
  color: #fde68a;
}

.next-contact {
  min-width: 9rem;
  align-content: center;
  border-left: 1px solid rgba(168, 162, 158, 0.13);
  padding-left: 1rem;
}

.next-contact strong {
  margin-top: 0.15rem;
  color: #cffafe;
  font-size: 1.15rem;
}

.live-indicator {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: #a3e635;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.live-indicator i {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 999px;
  background: currentColor;
  animation: live-blink 1.8s ease-in-out infinite;
}

.feed-list {
  margin-top: 0.85rem;
  display: grid;
}

.feed-entry {
  width: 100%;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.75rem;
  padding: 0.7rem 0;
  text-align: left;
  border-top: 1px solid rgba(168, 162, 158, 0.09);
}

.feed-entry:first-child {
  border-top: 0;
}
.feed-entry > span:nth-child(2) {
  display: grid;
  min-width: 0;
}
.feed-entry strong {
  font-size: 0.83rem;
}
.feed-entry small {
  color: #78716c;
  font-size: 0.72rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.feed-entry time {
  color: #78716c;
  font-size: 0.68rem;
}

.feed-icon {
  width: 1.8rem;
  height: 1.8rem;
  display: grid;
  place-items: center;
  border: 1px solid rgba(168, 162, 158, 0.2);
  border-radius: 999px;
  font-weight: 800;
}

.feed-icon.is-positive {
  color: #bef264;
  border-color: rgba(163, 230, 53, 0.3);
}
.feed-icon.is-negative {
  color: #fbbf24;
  border-color: rgba(245, 158, 11, 0.3);
}
.feed-icon.is-neutral {
  color: #67e8f9;
  border-color: rgba(34, 211, 238, 0.3);
}

.expedition-planner,
.resource-section,
.history-section {
  display: grid;
  gap: 1.15rem;
}

.partner-chip {
  border: 1px solid rgba(163, 230, 53, 0.2);
  border-radius: 999px;
  padding: 0.35rem 0.7rem;
  color: #bef264;
  background: rgba(54, 83, 20, 0.18);
  font-size: 0.72rem;
  font-weight: 650;
}

.region-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
}

.region-card {
  min-width: 0;
  display: grid;
  grid-template-rows: 7rem 1fr;
  overflow: hidden;
  border: 1px solid rgba(168, 162, 158, 0.15);
  border-radius: 1.4rem;
  background: rgba(8, 14, 13, 0.5);
  text-align: left;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;
}

.region-card:hover,
.region-card.is-selected {
  transform: translateY(-2px);
  border-color: rgba(103, 232, 249, 0.42);
  background: rgba(13, 26, 24, 0.76);
}

.region-card__visual {
  position: relative;
  overflow: hidden;
  display: block;
  background:
    radial-gradient(circle at 70% 25%, rgba(255, 255, 255, 0.12), transparent 20%),
    linear-gradient(160deg, #17221f, #0b1210);
}

.region-card__visual::before,
.region-card__visual::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  filter: blur(1px);
}

.region-card__visual::before {
  width: 9rem;
  height: 5rem;
  left: -1rem;
  bottom: -2rem;
  background: rgba(63, 98, 18, 0.34);
}

.region-card__visual::after {
  width: 7rem;
  height: 4rem;
  right: -1rem;
  bottom: -1.8rem;
  background: rgba(21, 94, 117, 0.25);
}

.region-card__visual.difficulty-standard::before {
  background: rgba(120, 83, 28, 0.3);
}
.region-card__visual.difficulty-demanding::after {
  background: rgba(14, 116, 144, 0.42);
}

.region-card__visual i {
  position: absolute;
  bottom: 0.8rem;
  width: 0.35rem;
  border-radius: 999px 999px 0 0;
  background: rgba(163, 230, 53, 0.34);
}

.region-card__visual i:nth-child(1) {
  left: 24%;
  height: 2.7rem;
  transform: rotate(-12deg);
}
.region-card__visual i:nth-child(2) {
  left: 50%;
  height: 4.4rem;
}
.region-card__visual i:nth-child(3) {
  right: 20%;
  height: 3.3rem;
  transform: rotate(14deg);
}

.region-card__content {
  padding: 0.9rem;
  display: grid;
  align-content: start;
}

.region-card__content small {
  color: #67e8f9;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.region-card__content strong {
  margin-top: 0.25rem;
}
.region-card__content span {
  margin-top: 0.45rem;
  color: #78716c;
  font-size: 0.74rem;
  line-height: 1.45;
}

.region-card__content .region-weather-badge {
  width: fit-content;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border: 1px solid rgba(103, 232, 249, 0.16);
  border-radius: 999px;
  padding: 0.25rem 0.5rem;
  color: #d6d3d1;
  font-size: 0.65rem;
  font-weight: 650;
}

.region-card__content .region-season-badge {
  width: fit-content;
  border-left: 2px solid rgba(163, 230, 53, 0.45);
  padding-left: 0.5rem;
  color: #a3e635;
  font-size: 0.65rem;
  font-weight: 650;
}

.region-weather-badge b {
  color: #67e8f9;
  font-size: 0.82rem;
}

.weather-forecast {
  display: grid;
  gap: 0.8rem;
  border: 1px solid rgba(103, 232, 249, 0.13);
  border-radius: 1.35rem;
  padding: 1rem;
  background:
    radial-gradient(circle at 90% 0%, rgba(14, 116, 144, 0.13), transparent 34%),
    rgba(8, 14, 13, 0.42);
}

.weather-forecast__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.weather-forecast__heading h3 {
  margin-top: 0.18rem;
  font-size: 1.08rem;
  font-weight: 650;
}

.weather-season-context {
  margin-top: 0.65rem;
  max-width: 46rem;
  border-left: 2px solid rgba(163, 230, 53, 0.35);
  padding-left: 0.65rem;
  color: #a8a29e;
  font-size: 0.76rem;
  line-height: 1.55;
}

.weather-season-context strong {
  color: #bef264;
}

.weather-forecast__heading p:last-child {
  margin-top: 0.25rem;
  max-width: 48rem;
  color: #a8a29e;
  font-size: 0.76rem;
  line-height: 1.5;
}

.weather-current-summary {
  min-width: 12rem;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  border-radius: 1rem;
  padding: 0.55rem 0.7rem;
}

.weather-current-summary strong {
  text-transform: capitalize;
}

.weather-effects {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.weather-effects span {
  border-radius: 999px;
  padding: 0.3rem 0.55rem;
  background: rgba(120, 113, 108, 0.11);
  color: #a8a29e;
  font-size: 0.66rem;
}

.weather-periods {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.5rem;
}

.weather-periods li {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border: 1px solid rgba(168, 162, 158, 0.12);
  border-radius: 1rem;
  padding: 0.65rem;
  background: rgba(8, 14, 13, 0.52);
}

.weather-periods li.is-current {
  background: rgba(14, 74, 82, 0.22);
}

.weather-periods li > span:last-child {
  min-width: 0;
  display: grid;
}

.weather-periods small {
  color: #67e8f9;
  font-size: 0.59rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.weather-periods strong {
  margin-top: 0.1rem;
  overflow: hidden;
  color: #e7e5e4;
  font-size: 0.72rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.weather-periods em {
  margin-top: 0.16rem;
  overflow: hidden;
  color: #78716c;
  font-size: 0.6rem;
  font-style: normal;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.duration-planner {
  display: grid;
  grid-template-columns: minmax(14rem, 0.75fr) minmax(20rem, 1.25fr);
  gap: 1.2rem;
  align-items: center;
  border-top: 1px solid rgba(168, 162, 158, 0.11);
  padding-top: 1.15rem;
}

.duration-options {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.55rem;
}

.duration-option {
  display: grid;
  min-width: 0;
  padding: 0.8rem 0.55rem;
  border: 1px solid rgba(168, 162, 158, 0.15);
  border-radius: 1rem;
  background: rgba(8, 14, 13, 0.45);
  text-align: center;
}

.duration-option.is-selected {
  border-color: rgba(103, 232, 249, 0.52);
  background: rgba(14, 74, 82, 0.32);
}

.duration-option strong {
  color: #f5f5f4;
  font-size: 1rem;
}
.duration-option span {
  margin-top: 0.2rem;
  color: #a8a29e;
  font-size: 0.72rem;
}
.duration-option small {
  margin-top: 0.35rem;
  color: #57534e;
  font-size: 0.62rem;
}

.preparation-planner {
  display: grid;
  gap: 1rem;
  border-top: 1px solid rgba(168, 162, 158, 0.11);
  padding-top: 1.15rem;
}

.preparation-group {
  display: grid;
  gap: 0.55rem;
}

.preparation-group__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.preparation-group__heading strong {
  font-size: 0.85rem;
}

.preparation-group__heading span {
  color: #78716c;
  font-size: 0.68rem;
}

.preparation-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
}

.preparation-grid--equipment {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.preparation-card {
  min-width: 0;
  display: grid;
  align-content: start;
  gap: 0.55rem;
  border: 1px solid rgba(168, 162, 158, 0.14);
  border-radius: 1.1rem;
  padding: 0.8rem;
  background: rgba(8, 14, 13, 0.43);
  transition:
    border-color 0.2s ease,
    background 0.2s ease;
}

.preparation-card.is-selected {
  border-color: rgba(163, 230, 53, 0.44);
  background: rgba(54, 83, 20, 0.14);
}

.preparation-card.is-unavailable {
  border-style: dashed;
}

.preparation-card--none {
  width: 100%;
  min-height: 9rem;
  justify-items: start;
  text-align: left;
}

.preparation-card__select {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  text-align: left;
}

.preparation-card__select:disabled {
  cursor: not-allowed;
  opacity: 0.48;
}

.preparation-card__select > span:last-child {
  min-width: 0;
  display: grid;
}

.preparation-mark {
  flex: 0 0 auto;
  width: 2rem;
  height: 2rem;
  display: grid;
  place-items: center;
  border: 1px solid rgba(103, 232, 249, 0.24);
  border-radius: 999px;
  color: #67e8f9;
  background: rgba(14, 74, 82, 0.16);
  font-weight: 800;
}

.preparation-card strong {
  font-size: 0.82rem;
}

.preparation-card small,
.preparation-card p,
.preparation-card em {
  color: #78716c;
  font-size: 0.67rem;
  line-height: 1.45;
}

.preparation-card em {
  color: #a8a29e;
  font-style: normal;
}

.preparation-card__action {
  align-self: end;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  border-top: 1px solid rgba(168, 162, 158, 0.09);
  padding-top: 0.55rem;
}

.preparation-card__action span {
  color: #78716c;
  font-size: 0.6rem;
  line-height: 1.35;
}

.preparation-card__action button {
  flex: 0 0 auto;
  border: 1px solid rgba(103, 232, 249, 0.22);
  border-radius: 0.7rem;
  padding: 0.38rem 0.55rem;
  color: #a5f3fc;
  background: rgba(14, 74, 82, 0.2);
  font-size: 0.63rem;
  font-weight: 700;
}

.preparation-card__action button:disabled {
  cursor: not-allowed;
  opacity: 0.35;
}

.departure-bar {
  border-top: 1px solid rgba(168, 162, 158, 0.11);
  padding-top: 1.1rem;
}

.departure-bar > div {
  display: grid;
}
.departure-bar strong {
  margin-top: 0.2rem;
}

.departure-button {
  min-width: 12rem;
  border-radius: 1rem;
  padding: 0.8rem 1.1rem;
  background: #a3e635;
  color: #17210b;
  font-weight: 750;
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}

.departure-button:hover:not(:disabled) {
  transform: translateY(-1px);
}
.departure-button:disabled {
  cursor: not-allowed;
  opacity: 0.36;
}

.planner-warning {
  border: 1px solid rgba(245, 158, 11, 0.24);
  border-radius: 0.9rem;
  padding: 0.65rem 0.8rem;
  color: #fcd34d;
  background: rgba(92, 54, 10, 0.18);
  font-size: 0.78rem;
}

.material-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0.55rem;
}

.material-cell {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.75rem;
  border: 1px solid rgba(168, 162, 158, 0.11);
  border-radius: 1rem;
  background: rgba(8, 14, 13, 0.4);
}

.material-cell > span:last-child {
  display: grid;
  min-width: 0;
}
.material-cell strong {
  font-size: 1.05rem;
}
.material-cell small {
  color: #78716c;
  font-size: 0.64rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.material-symbol {
  flex: 0 0 auto;
  width: 1.7rem;
  height: 1.7rem;
  border: 1px solid rgba(168, 162, 158, 0.25);
  border-radius: 42% 58% 45% 55%;
  background: rgba(120, 113, 108, 0.24);
}

.material-organic_matter {
  background: rgba(101, 163, 13, 0.36);
}
.material-mineral_fragments {
  background: rgba(148, 163, 184, 0.35);
  transform: rotate(20deg);
}
.material-salvaged_components {
  background: rgba(180, 83, 9, 0.35);
  border-radius: 0.35rem;
}
.material-medicinal_samples {
  background: rgba(16, 185, 129, 0.3);
  border-radius: 50%;
}
.material-living_cultures {
  background: rgba(132, 204, 22, 0.3);
  border-radius: 50% 42% 55% 38%;
}
.material-anomalous_residue {
  background: rgba(8, 145, 178, 0.34);
  box-shadow: inset 0 0 0 0.3rem rgba(8, 14, 13, 0.38);
}

.history-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
}

.history-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.9rem;
  border: 1px solid rgba(168, 162, 158, 0.11);
  border-radius: 1.1rem;
  background: rgba(8, 14, 13, 0.4);
}

.history-card p {
  margin-top: 0.15rem;
  color: #78716c;
  font-size: 0.72rem;
}

.history-weather {
  display: block;
  margin-top: 0.3rem;
  color: #67e8f9;
  font-size: 0.65rem;
}
.history-rewards {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.35rem;
}
.history-rewards span {
  border-radius: 999px;
  padding: 0.25rem 0.48rem;
  background: rgba(120, 113, 108, 0.12);
  color: #a8a29e;
  font-size: 0.62rem;
}
.history-rewards strong {
  color: #d9f99d;
}

.empty-note {
  margin-top: 0.8rem;
  color: #78716c;
  font-size: 0.82rem;
}

@keyframes route-pulse {
  0% {
    transform: translateX(-50%) scale(0.9);
    opacity: 0.9;
  }
  70%,
  100% {
    transform: translateX(-50%) scale(1.35);
    opacity: 0;
  }
}

@keyframes live-blink {
  0%,
  100% {
    opacity: 0.35;
  }
  50% {
    opacity: 1;
  }
}

@media (max-width: 900px) {
  .region-grid {
    grid-template-columns: 1fr;
  }
  .region-card {
    grid-template-columns: 8rem 1fr;
    grid-template-rows: 1fr;
    min-height: 7rem;
  }
  .duration-planner {
    grid-template-columns: 1fr;
  }
  .weather-periods {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .preparation-grid--equipment {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .material-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .event-track {
    --event-count: 4 !important;
  }
}

@media (max-width: 640px) {
  .expedition-page {
    gap: 0.8rem;
  }
  .expedition-hero,
  .active-expedition__header,
  .section-heading,
  .departure-bar,
  .event-inspector,
  .timeline-heading {
    align-items: stretch;
    flex-direction: column;
  }
  .weather-forecast__heading {
    align-items: stretch;
    flex-direction: column;
  }
  .weather-current-summary {
    min-width: 0;
  }
  .wallet-summary {
    min-width: 0;
  }
  .time-lockup {
    text-align: left;
  }
  .timeline-legend {
    justify-content: flex-start;
  }
  .event-track {
    --event-count: 3 !important;
  }
  .next-contact {
    min-width: 0;
    border-left: 0;
    border-top: 1px solid rgba(168, 162, 158, 0.13);
    padding: 0.8rem 0 0;
    text-align: left;
  }
  .duration-options {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .weather-periods {
    grid-template-columns: 1fr;
  }
  .preparation-grid,
  .preparation-grid--equipment {
    grid-template-columns: 1fr;
  }
  .preparation-group__heading,
  .preparation-card__action {
    align-items: flex-start;
    flex-direction: column;
  }
  .departure-button {
    width: 100%;
  }
  .material-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .history-grid {
    grid-template-columns: 1fr;
  }
  .history-card {
    align-items: flex-start;
    flex-direction: column;
  }
  .history-rewards {
    justify-content: flex-start;
  }
  .feed-entry small {
    white-space: normal;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
}

@media (prefers-reduced-motion: reduce) {
  .event-node__ring,
  .live-indicator i {
    animation: none;
  }
  .progress-track span,
  .event-node__circle,
  .region-card,
  .departure-button {
    transition: none;
  }
}
</style>
