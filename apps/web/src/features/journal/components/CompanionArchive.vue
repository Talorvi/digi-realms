<script setup lang="ts">
import type {
  MyActivePartner,
  MyPartnerArchiveEntry,
  MyPartnerLibraryEntry,
  PartnerFormHistoryEntry,
} from '@digital-realms/contracts';
import { computed, ref, watch } from 'vue';

import { familyForSpecies, formatKey } from '../journal-presentation';
import CreaturePortrait from './CreaturePortrait.vue';

const props = defineProps<{
  archive: readonly MyPartnerArchiveEntry[];
  library: readonly MyPartnerLibraryEntry[];
  activePartner: MyActivePartner | null;
  formHistory: readonly PartnerFormHistoryEntry[];
}>();

const selectedPetId = ref<string | null>(
  props.activePartner?.petId ?? props.archive[0]?.petId ?? null,
);

const selectedArchive = computed(
  () =>
    props.archive.find((entry) => entry.petId === selectedPetId.value) ?? props.archive[0] ?? null,
);

const selectedLibrary = computed(() =>
  selectedArchive.value
    ? (props.library.find((entry) => entry.petId === selectedArchive.value?.petId) ?? null)
    : null,
);

const selectedHistory = computed(() =>
  props.formHistory
    .filter((entry) => entry.petId === selectedPetId.value)
    .sort((left, right) => left.sequence - right.sequence),
);

const raisingPartners = computed(() => props.library.filter((entry) => entry.status === 'active'));
const activeSlots = computed(() => {
  const slots: Array<MyPartnerLibraryEntry | null> = [...raisingPartners.value].slice(0, 4);
  while (slots.length < 4) slots.push(null);
  return slots;
});

watch(
  () => props.activePartner,
  (partner) => {
    if (partner && !selectedPetId.value) selectedPetId.value = partner.petId;
  },
);
</script>

<template>
  <div class="space-y-5" data-testid="partner-archive">
    <section class="rounded-[2rem] border border-white/10 bg-black/20 p-3 sm:p-5">
      <header
        class="flex flex-col gap-2 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300/75">
            Raising spaces
          </p>
          <h2 class="mt-2 text-2xl font-semibold text-stone-100">Active companions</h2>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-400">
            Four personal habitats, four individual histories. Select a companion to inspect its
            current record and evolution timeline.
          </p>
        </div>
        <p class="text-sm text-stone-500">{{ raisingPartners.length }} / 4 occupied</p>
      </header>

      <div class="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <button
          v-for="(partner, index) in activeSlots"
          :key="partner?.petId ?? `empty-${index}`"
          type="button"
          class="min-h-56 rounded-[1.6rem] border p-3 text-left transition"
          :class="
            partner
              ? selectedPetId === partner.petId
                ? 'border-violet-600/70 bg-violet-950/25'
                : 'border-white/10 bg-white/[0.03] hover:border-white/20'
              : 'cursor-default border-dashed border-white/10 bg-white/[0.015]'
          "
          :disabled="!partner"
          @click="partner && (selectedPetId = partner.petId)"
        >
          <template v-if="partner">
            <CreaturePortrait
              :species-key="partner.speciesKey"
              :display-name="partner.displayName"
              :stage="partner.stage"
              :family="familyForSpecies(partner.speciesKey)"
            />
            <div class="px-1 pt-4">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-[0.65rem] uppercase tracking-[0.16em] text-violet-300/70">
                    Slot {{ index + 1 }} · Level {{ partner.level }}
                  </p>
                  <h3 class="mt-1 font-semibold text-stone-100">
                    {{ partner.nickname ?? partner.displayName }}
                  </h3>
                  <p class="mt-0.5 text-xs text-stone-500">{{ partner.displayName }}</p>
                </div>
                <span v-if="partner.selected" class="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>
            </div>
          </template>
          <template v-else>
            <div class="flex h-full min-h-48 flex-col items-center justify-center text-center">
              <div
                class="flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-stone-700 text-2xl text-stone-700"
              >
                +
              </div>
              <p class="mt-4 text-sm font-semibold text-stone-600">Empty habitat</p>
              <p class="mt-1 text-xs text-stone-700">Available companion slot</p>
            </div>
          </template>
        </button>
      </div>
    </section>

    <section
      v-if="selectedArchive"
      class="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)]"
    >
      <div class="rounded-[2rem] border border-white/10 bg-white/[0.025] p-5">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div class="w-full sm:w-52 sm:shrink-0">
            <CreaturePortrait
              :species-key="selectedArchive.speciesKey"
              :display-name="selectedArchive.displayName"
              :stage="selectedArchive.stage"
              :family="familyForSpecies(selectedArchive.speciesKey)"
            />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300/75">
              {{ selectedArchive.stage }} · Level {{ selectedArchive.level }}
            </p>
            <h2 class="mt-2 text-3xl font-semibold text-stone-100">
              {{ selectedArchive.nickname ?? selectedArchive.displayName }}
            </h2>
            <p class="mt-1 text-sm text-stone-500">{{ selectedArchive.displayName }}</p>

            <div class="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div class="rounded-2xl border border-white/8 bg-black/20 p-3">
                <p class="text-[0.62rem] uppercase tracking-wider text-stone-600">Experience</p>
                <strong class="mt-1 block text-stone-100"
                  >{{ selectedArchive.experience }} XP</strong
                >
              </div>
              <div class="rounded-2xl border border-white/8 bg-black/20 p-3">
                <p class="text-[0.62rem] uppercase tracking-wider text-stone-600">Techniques</p>
                <strong class="mt-1 block text-stone-100">{{
                  selectedArchive.knownTechniqueCount
                }}</strong>
              </div>
              <div class="rounded-2xl border border-white/8 bg-black/20 p-3">
                <p class="text-[0.62rem] uppercase tracking-wider text-stone-600">Practices</p>
                <strong class="mt-1 block text-stone-100">{{
                  selectedArchive.practiceBattleCount
                }}</strong>
              </div>
            </div>

            <div
              v-if="activePartner?.petId === selectedArchive.petId"
              class="mt-5 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4"
            >
              <div class="rounded-2xl bg-emerald-950/25 p-3 text-emerald-200">
                <span class="block text-[0.62rem] uppercase tracking-wider text-emerald-500"
                  >Satiety</span
                >
                {{ activePartner.satiety }}
              </div>
              <div class="rounded-2xl bg-amber-950/25 p-3 text-amber-200">
                <span class="block text-[0.62rem] uppercase tracking-wider text-amber-500"
                  >Energy</span
                >
                {{ activePartner.energy }}
              </div>
              <div class="rounded-2xl bg-cyan-950/25 p-3 text-cyan-200">
                <span class="block text-[0.62rem] uppercase tracking-wider text-cyan-500"
                  >Hygiene</span
                >
                {{ activePartner.hygiene }}
              </div>
              <div class="rounded-2xl bg-violet-950/25 p-3 text-violet-200">
                <span class="block text-[0.62rem] uppercase tracking-wider text-violet-500"
                  >Mood</span
                >
                {{ activePartner.mood }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="rounded-[2rem] border border-white/10 bg-black/20 p-5">
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300/70">
          Personal lineage
        </p>
        <h2 class="mt-2 text-xl font-semibold text-stone-100">Evolution timeline</h2>
        <div v-if="selectedHistory.length > 0" class="mt-5 space-y-0">
          <div
            v-for="(history, index) in selectedHistory"
            :key="history.id"
            class="relative flex gap-3 pb-5 last:pb-0"
          >
            <div class="flex w-5 shrink-0 flex-col items-center">
              <span class="mt-1 h-3 w-3 rounded-full border-2 border-amber-300 bg-[#121916]" />
              <span
                v-if="index < selectedHistory.length - 1"
                class="mt-1 h-full w-px bg-amber-700/40"
              />
            </div>
            <div>
              <p class="font-semibold text-stone-200">{{ formatKey(history.speciesKey) }}</p>
              <p class="mt-0.5 text-xs text-stone-500">{{ history.stage }}</p>
              <p v-if="history.enteredViaRouteKey" class="mt-1 text-xs text-amber-200/55">
                via {{ formatKey(history.enteredViaRouteKey) }}
              </p>
            </div>
          </div>
        </div>
        <p
          v-else
          class="mt-5 rounded-2xl border border-dashed border-white/10 p-5 text-sm text-stone-500"
        >
          Detailed form history will appear after the first recorded evolution.
        </p>
        <p v-if="selectedLibrary" class="mt-5 border-t border-white/10 pt-4 text-xs text-stone-500">
          Current library state: {{ selectedLibrary.status }} · Health
          {{ selectedLibrary.healthStatus }}
        </p>
      </div>
    </section>

    <section class="rounded-[2rem] border border-white/10 bg-black/20 p-3 sm:p-5">
      <header>
        <p class="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
          Lifetime records
        </p>
        <h2 class="mt-2 text-xl font-semibold text-stone-100">Partner history</h2>
      </header>
      <div v-if="archive.length > 0" class="mt-4 space-y-2">
        <article
          v-for="entry in archive"
          :key="entry.petId"
          class="rounded-2xl border transition"
          :class="
            selectedPetId === entry.petId
              ? 'border-violet-700/50 bg-violet-950/20'
              : 'border-white/8 bg-white/[0.02] hover:border-white/15'
          "
          :data-testid="`partner-archive-entry-${entry.petId}`"
        >
          <button
            type="button"
            class="flex w-full flex-col gap-3 p-4 text-left sm:flex-row sm:items-center sm:justify-between"
            @click="selectedPetId = entry.petId"
          >
            <div>
              <p class="text-[0.65rem] uppercase tracking-[0.16em] text-violet-300/65">
                {{ entry.stage }} · Level {{ entry.level }}
              </p>
              <p class="mt-1 font-semibold text-stone-100">
                {{ entry.nickname ?? entry.displayName }}
              </p>
              <p class="mt-0.5 text-xs text-stone-500">{{ entry.displayName }}</p>
            </div>
            <div class="flex flex-wrap gap-2 text-[0.65rem] text-stone-500">
              <span class="rounded-full bg-white/[0.04] px-2.5 py-1"
                >{{ entry.formCount }} forms</span
              >
              <span class="rounded-full bg-white/[0.04] px-2.5 py-1"
                >{{ entry.knownTechniqueCount }} techniques</span
              >
              <span class="rounded-full bg-white/[0.04] px-2.5 py-1"
                >{{ entry.experience }} XP</span
              >
            </div>
          </button>
        </article>
      </div>
      <p v-else class="mt-4 rounded-2xl border border-dashed border-white/10 p-8 text-stone-500">
        Individual companion histories will appear after hatching.
      </p>
    </section>
  </div>
</template>
