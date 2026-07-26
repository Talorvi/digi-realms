<script setup lang="ts">
import { computed, ref } from 'vue';

import type { MyPartnerLibraryEntry } from '@digital-realms/contracts';

import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const session = useSpacetimeSessionStore();
const actionError = ref<string | null>(null);

const capacity = computed(() => session.partnerLibraryCapacity);
const raisingPartners = computed(() =>
  session.partnerLibrary.filter((partner) => partner.status === 'active'),
);
const restingPartners = computed(() =>
  session.partnerLibrary.filter((partner) => partner.status === 'resting'),
);
const terrariumByPetId = computed(
  () => new Map(session.partnerTerrariums.map((terrarium) => [terrarium.petId, terrarium])),
);

function errorText(error: unknown): string {
  return error instanceof Error && error.message ? error.message : 'The library command failed.';
}

async function runAction(action: () => Promise<void>): Promise<void> {
  actionError.value = null;
  try {
    await action();
  } catch (error) {
    actionError.value = errorText(error);
  }
}

async function claimCompanionEgg(): Promise<void> {
  await runAction(() => session.claimTutorialCompanionEgg());
}

async function selectPartner(partner: MyPartnerLibraryEntry): Promise<void> {
  await runAction(() => session.selectPartner(partner.petId));
}

async function changeState(
  partner: MyPartnerLibraryEntry,
  desiredState: 'raising' | 'resting',
): Promise<void> {
  await runAction(() => session.setPartnerLibraryState(partner.petId, desiredState));
}

function frozenLabel(partner: MyPartnerLibraryEntry): string {
  if (partner.status !== 'resting') return 'Time is running';
  if (!partner.frozenAt) return 'Time frozen';
  return `Frozen since ${new Date(partner.frozenAt).toLocaleString()}`;
}
</script>

<template>
  <section aria-labelledby="partners-heading">
    <p class="text-sm font-semibold text-cyan-700">Partner library</p>
    <h1 id="partners-heading" class="mt-2 text-3xl font-semibold tracking-tight">Partners</h1>
    <p class="mt-3 max-w-3xl leading-7 text-stone-600">
      Raise a limited group simultaneously and move the others into the library. Resting partners
      are fully time-frozen: care decay, recovery, calls, random-event deadlines, and evolution
      maturity do not advance until they return to raising.
    </p>

    <div
      v-if="capacity"
      class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      data-testid="partner-library-capacity"
    >
      <article class="rounded-2xl border border-cyan-200 bg-cyan-50 p-4">
        <p class="text-xs font-semibold uppercase tracking-wider text-cyan-800">Raising</p>
        <p class="mt-2 text-2xl font-semibold" data-testid="raising-capacity">
          {{ capacity.raisingCount }} / {{ capacity.raisingSlots }}
        </p>
      </article>
      <article class="rounded-2xl border border-stone-200 bg-white p-4">
        <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">Library</p>
        <p class="mt-2 text-2xl font-semibold" data-testid="library-capacity">
          {{ capacity.partnerCount }} / {{ capacity.librarySlots }}
        </p>
      </article>
      <article class="rounded-2xl border border-stone-200 bg-white p-4">
        <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">Resting</p>
        <p class="mt-2 text-2xl font-semibold" data-testid="resting-count">
          {{ capacity.restingCount }}
        </p>
      </article>
      <article class="rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <p class="text-xs font-semibold uppercase tracking-wider text-amber-800">Capacity path</p>
        <p class="mt-2 text-sm font-semibold">1/4 → 2/8 → 3/12 → 4/16</p>
      </article>
    </div>

    <div
      v-if="capacity?.tutorialCompanionEggAvailable"
      class="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5"
      data-testid="tutorial-companion-egg"
    >
      <p class="text-xs font-semibold uppercase tracking-wider text-amber-800">Tutorial reward</p>
      <h2 class="mt-2 text-xl font-semibold">A second Pulseglass Egg is ready</h2>
      <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-700">
        Claim it once. The Egg still uses the normal acknowledgement, incubation, and hatch flow.
      </p>
      <button
        class="mt-4 rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        data-testid="claim-tutorial-companion-egg"
        type="button"
        :disabled="session.libraryCommandPending || !session.isReady"
        @click="claimCompanionEgg"
      >
        Claim companion Egg
      </button>
    </div>

    <p
      v-if="actionError"
      class="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
      data-testid="partner-library-error"
    >
      {{ actionError }}
    </p>

    <section class="mt-8" aria-labelledby="raising-heading">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-cyan-700">Time active</p>
          <h2 id="raising-heading" class="mt-1 text-2xl font-semibold">Currently raising</h2>
        </div>
        <p class="text-sm text-stone-500">{{ raisingPartners.length }} partner(s)</p>
      </div>

      <div class="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3" data-testid="raising-partners">
        <article
          v-for="partner in raisingPartners"
          :key="partner.petId"
          class="rounded-2xl border p-5"
          :class="partner.selected ? 'border-cyan-400 bg-cyan-50' : 'border-stone-200 bg-white'"
          :data-testid="`partner-library-entry-${partner.petId}`"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">
                {{ partner.stage }}
              </p>
              <h3 class="mt-1 text-xl font-semibold">
                {{ partner.nickname ?? partner.displayName }}
              </h3>
            </div>
            <span
              v-if="partner.selected"
              class="rounded-full bg-cyan-700 px-3 py-1 text-xs font-semibold text-white"
            >
              Focused
            </span>
          </div>
          <dl class="mt-4 grid grid-cols-3 gap-2 text-sm">
            <div class="rounded-xl bg-white/80 p-3">
              <dt class="text-xs text-stone-500">Level</dt>
              <dd class="mt-1 font-semibold">{{ partner.level }}</dd>
            </div>
            <div class="rounded-xl bg-white/80 p-3">
              <dt class="text-xs text-stone-500">XP</dt>
              <dd class="mt-1 font-semibold">{{ partner.experience }}</dd>
            </div>
            <div class="rounded-xl bg-white/80 p-3">
              <dt class="text-xs text-stone-500">Techniques</dt>
              <dd class="mt-1 font-semibold">{{ partner.knownTechniqueCount }}</dd>
            </div>
          </dl>
          <p class="mt-3 text-sm text-stone-600">Health: {{ partner.healthStatus }}</p>
          <p
            class="mt-1 text-sm text-stone-600"
            :data-testid="`partner-terrarium-${partner.petId}`"
          >
            Terrarium:
            <span class="font-semibold text-stone-800">
              {{ terrariumByPetId.get(partner.petId)?.comfortState ?? 'unknown' }}
            </span>
            · {{ terrariumByPetId.get(partner.petId)?.installedDecorationCount ?? 0 }}/4 functional
            objects
          </p>
          <div class="mt-4 flex flex-wrap gap-2">
            <button
              v-if="!partner.selected"
              class="rounded-xl bg-cyan-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
              type="button"
              :data-testid="`select-partner-${partner.petId}`"
              :disabled="session.libraryCommandPending"
              @click="selectPartner(partner)"
            >
              Focus partner
            </button>
            <button
              class="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-semibold disabled:opacity-50"
              type="button"
              :data-testid="`rest-partner-${partner.petId}`"
              :disabled="session.libraryCommandPending || raisingPartners.length <= 1"
              @click="changeState(partner, 'resting')"
            >
              Move to library
            </button>
          </div>
        </article>
      </div>
    </section>

    <section class="mt-10" aria-labelledby="resting-heading">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-indigo-700">Time frozen</p>
          <h2 id="resting-heading" class="mt-1 text-2xl font-semibold">Resting in library</h2>
        </div>
        <p class="text-sm text-stone-500">{{ restingPartners.length }} partner(s)</p>
      </div>

      <div
        v-if="restingPartners.length > 0"
        class="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        data-testid="resting-partners"
      >
        <article
          v-for="partner in restingPartners"
          :key="partner.petId"
          class="rounded-2xl border border-indigo-200 bg-indigo-50 p-5"
          :data-testid="`partner-library-entry-${partner.petId}`"
        >
          <p class="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            {{ partner.stage }} · frozen
          </p>
          <h3 class="mt-1 text-xl font-semibold">{{ partner.nickname ?? partner.displayName }}</h3>
          <p class="mt-3 text-sm text-stone-600">{{ frozenLabel(partner) }}</p>
          <p class="mt-1 text-xs text-stone-500">
            Previously frozen for {{ partner.accumulatedFrozenSeconds }} seconds
          </p>
          <p
            class="mt-2 text-sm text-indigo-800"
            :data-testid="`partner-terrarium-${partner.petId}`"
          >
            Personal terrarium preserved · effects paused ·
            {{ terrariumByPetId.get(partner.petId)?.installedDecorationCount ?? 0 }}/4 objects
          </p>
          <button
            class="mt-4 rounded-xl bg-indigo-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
            type="button"
            :data-testid="`raise-partner-${partner.petId}`"
            :disabled="session.libraryCommandPending || (capacity?.availableRaisingSlots ?? 0) <= 0"
            @click="changeState(partner, 'raising')"
          >
            Return to raising
          </button>
        </article>
      </div>
      <p v-else class="mt-4 rounded-2xl border border-dashed border-stone-300 p-5 text-stone-500">
        No partner is resting. Move one here after another partner can remain in raising.
      </p>
    </section>
  </section>
</template>
