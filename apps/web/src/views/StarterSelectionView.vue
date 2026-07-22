<script setup lang="ts">
import { pulseglassFoundationStarterCatalog } from '@digital-realms/content/generated';
import { ref } from 'vue';

import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const session = useSpacetimeSessionStore();
const errorMessage = ref<string | null>(null);
const starters = [...pulseglassFoundationStarterCatalog.starters].sort(
  (left, right) => left.sortOrder - right.sortOrder,
);

async function choose(starterKey: string): Promise<void> {
  errorMessage.value = null;
  try {
    await session.chooseStarterEgg({ starterKey });
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Starter selection failed';
  }
}
</script>

<template>
  <section aria-labelledby="starter-heading">
    <p class="text-sm font-semibold text-cyan-700">Signal nursery</p>
    <h1 id="starter-heading" class="mt-2 text-3xl font-semibold tracking-tight">
      Choose your first Egg
    </h1>
    <p class="mt-3 max-w-3xl leading-7 text-stone-600">
      Starter choice is authoritative and can be made once. Each Egg belongs to your stable player
      profile, not directly to the browser session.
    </p>

    <div class="mt-8 grid gap-6 md:grid-cols-2">
      <article
        v-for="starter in starters"
        :key="starter.key"
        class="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
      >
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-700">First Pulse</p>
        <h2 class="mt-3 text-2xl font-semibold">{{ starter.displayName }}</h2>
        <p class="mt-3 leading-7 text-stone-600">{{ starter.summary }}</p>
        <dl class="mt-5 space-y-2 text-sm text-stone-500">
          <div class="flex justify-between gap-4">
            <dt>Incubation</dt>
            <dd>10 minutes</dd>
          </div>
          <div class="flex justify-between gap-4">
            <dt>First form</dt>
            <dd>Hidden until hatch</dd>
          </div>
        </dl>
        <button
          type="button"
          class="mt-6 rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
          :disabled="!session.isReady || session.eggCommandPending"
          @click="choose(starter.key)"
        >
          {{ session.eggCommandPending ? 'Creating Egg…' : `Choose ${starter.displayName}` }}
        </button>
      </article>
    </div>

    <p
      v-if="errorMessage"
      class="mt-6 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
      role="alert"
      data-testid="starter-error"
    >
      {{ errorMessage }}
    </p>
  </section>
</template>
