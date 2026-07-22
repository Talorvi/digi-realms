<script setup lang="ts">
import { pulseglassCareRuleset } from '@digital-realms/content/generated';
import { computed, onMounted, onUnmounted, ref } from 'vue';

import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const session = useSpacetimeSessionStore();
const now = ref(Date.now());
const careError = ref<string | null>(null);
let timer: ReturnType<typeof setInterval> | undefined;

const egg = computed(() => session.eggs[0] ?? null);
const partner = computed(() => session.activePartner);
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
const careDisabled = computed(() => !session.isReady || session.careCommandPending);

onMounted(() => {
  timer = setInterval(() => {
    now.value = Date.now();
  }, 1000);
});
onUnmounted(() => {
  if (timer) clearInterval(timer);
});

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
</script>

<template>
  <section aria-labelledby="habitat-heading">
    <p class="text-sm font-semibold text-cyan-700">Active partner</p>
    <h1 id="habitat-heading" class="mt-2 text-3xl font-semibold tracking-tight text-stone-950">
      Habitat
    </h1>
    <p v-if="!partner" class="mt-3 max-w-2xl text-base leading-7 text-stone-600">
      Your first signal is stabilizing. The server owns readiness; this countdown is an estimate
      derived from the authoritative ready-at timestamp.
    </p>

    <article
      v-if="partner"
      class="mt-8 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
      data-testid="active-partner"
    >
      <p class="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-700">
        {{ partner.stage }} partner
      </p>
      <h2 class="mt-2 text-3xl font-semibold">Blinkseed</h2>
      <p class="mt-2 font-mono text-xs text-stone-500" data-testid="pet-id">
        {{ partner.petId }}
      </p>
      <p class="mt-4 max-w-2xl leading-7 text-stone-600">
        The First Pulse has stabilized into its first living form. Every action is resolved by the
        server from the latest elapsed-time snapshot.
      </p>
      <div class="mt-5 flex flex-wrap gap-3 text-sm">
        <span
          class="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 font-semibold"
          data-testid="partner-sleep-state"
        >
          {{ partner.asleep ? 'Asleep' : 'Awake' }}
        </span>
        <span
          class="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 font-mono text-xs"
        >
          Revision <span data-testid="partner-state-revision">{{ partner.stateRevision }}</span>
        </span>
        <span class="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs">
          Reconciled {{ new Date(partner.lastStateAt).toLocaleTimeString() }}
        </span>
      </div>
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
          <h3 id="training-heading" class="text-lg font-semibold">Training</h3>
          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <button
              v-for="training in pulseglassCareRuleset.trainingActivities"
              :key="training.key"
              type="button"
              class="rounded-2xl border border-stone-200 p-4 text-left transition hover:border-cyan-600 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="careDisabled || partner.asleep"
              :data-testid="`train-${training.key}`"
              @click="performCare(() => session.trainPartner(training.key))"
            >
              <span class="block font-semibold">{{ training.displayName }}</span>
              <span class="mt-1 block text-sm leading-6 text-stone-600">{{
                training.summary
              }}</span>
            </button>
          </div>
        </section>
      </div>

      <div class="mt-8 flex flex-wrap gap-3 border-t border-stone-200 pt-6">
        <button
          type="button"
          class="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="careDisabled || partner.asleep"
          data-testid="clean-partner"
          @click="performCare(session.cleanPartner)"
        >
          Clean partner
        </button>
        <button
          v-if="!partner.asleep"
          type="button"
          class="rounded-xl bg-stone-950 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
          :disabled="careDisabled"
          data-testid="sleep-partner"
          @click="performCare(session.putPartnerToSleep)"
        >
          Put to sleep
        </button>
        <button
          v-else
          type="button"
          class="rounded-xl bg-cyan-800 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
          :disabled="careDisabled"
          data-testid="wake-partner"
          @click="performCare(session.wakePartner)"
        >
          Wake partner
        </button>
        <span v-if="session.careCommandPending" class="self-center text-sm text-stone-500">
          Waiting for authoritative update…
        </span>
      </div>
    </article>

    <article
      v-else-if="egg"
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
