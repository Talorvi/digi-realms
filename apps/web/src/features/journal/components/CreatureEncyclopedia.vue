<script setup lang="ts">
import type { PartnerFormHistoryEntry } from '@digital-realms/contracts';
import { computed, ref, watch } from 'vue';

import {
  formatKey,
  journalFamilies,
  journalStageOrder,
  stageIndex,
  type JournalCreatureEntry,
  type JournalFamilyKey,
} from '../journal-presentation';
import CreaturePortrait from './CreaturePortrait.vue';

const props = defineProps<{
  entries: readonly JournalCreatureEntry[];
  formHistory: readonly PartnerFormHistoryEntry[];
}>();

const activeFamily = ref<JournalFamilyKey>('pulseglass');
const selectedSpeciesKey = ref<string | null>(props.entries[0]?.speciesKey ?? null);
const search = ref('');
const stageFilter = ref('all');
const viewMode = ref<'field-guide' | 'tree'>('field-guide');

const familyEntries = computed(() =>
  props.entries
    .filter((entry) => entry.family === activeFamily.value)
    .filter((entry) => stageFilter.value === 'all' || entry.stage === stageFilter.value)
    .filter((entry) =>
      entry.displayName.toLocaleLowerCase().includes(search.value.trim().toLocaleLowerCase()),
    )
    .sort((left, right) => stageIndex(left.stage) - stageIndex(right.stage)),
);

const selectedEntry = computed(
  () =>
    props.entries.find((entry) => entry.speciesKey === selectedSpeciesKey.value) ??
    familyEntries.value[0] ??
    null,
);

const activeFamilyDefinition = computed(() =>
  journalFamilies.find((family) => family.key === activeFamily.value)!,
);

const familyCounts = computed(
  () =>
    Object.fromEntries(
      journalFamilies.map((family) => [
        family.key,
        props.entries.filter((entry) => entry.family === family.key).length,
      ]),
    ) as Record<JournalFamilyKey, number>,
);

const knownPathPairs = computed(() => {
  const histories = new Map<string, PartnerFormHistoryEntry[]>();
  for (const entry of props.formHistory) {
    const current = histories.get(entry.petId) ?? [];
    current.push(entry);
    histories.set(entry.petId, current);
  }

  const pairs = new Set<string>();
  for (const entries of histories.values()) {
    const ordered = [...entries].sort((left, right) => left.sequence - right.sequence);
    for (let index = 1; index < ordered.length; index += 1) {
      pairs.add(`${ordered[index - 1]!.speciesKey}->${ordered[index]!.speciesKey}`);
    }
  }
  return pairs;
});

const selectedHistoryCount = computed(() =>
  selectedEntry.value
    ? props.formHistory.filter((history) => history.speciesKey === selectedEntry.value?.speciesKey)
        .length
    : 0,
);

function selectFamily(family: JournalFamilyKey): void {
  activeFamily.value = family;
  const first = props.entries.find((entry) => entry.family === family);
  selectedSpeciesKey.value = first?.speciesKey ?? null;
}

watch(
  () => props.entries,
  (entries) => {
    if (!selectedSpeciesKey.value && entries[0]) selectedSpeciesKey.value = entries[0].speciesKey;
  },
);
</script>

<template>
  <div class="space-y-5" data-testid="species-journal">
    <section class="grid gap-3 xl:grid-cols-2" aria-label="Creature families">
      <button
        v-for="family in journalFamilies"
        :key="family.key"
        type="button"
        class="group relative overflow-hidden rounded-[1.7rem] border p-5 text-left transition"
        :class="
          activeFamily === family.key
            ? family.key === 'underbloom'
              ? 'border-lime-700/80 bg-lime-950/35 shadow-[0_18px_50px_rgba(20,83,45,0.2)]'
              : 'border-cyan-700/80 bg-cyan-950/30 shadow-[0_18px_50px_rgba(8,145,178,0.16)]'
            : 'border-white/10 bg-white/[0.035] hover:border-white/20 hover:bg-white/[0.055]'
        "
        @click="selectFamily(family.key)"
      >
        <div class="relative z-10 flex items-start justify-between gap-4">
          <div>
            <p class="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-stone-500">
              {{ family.eyebrow }}
            </p>
            <h2 class="mt-2 text-xl font-semibold text-stone-100">{{ family.displayName }}</h2>
            <p class="mt-2 max-w-xl text-sm leading-6 text-stone-400">{{ family.summary }}</p>
          </div>
          <div class="shrink-0 text-right">
            <strong class="text-2xl text-stone-100">{{ familyCounts[family.key] }}</strong>
            <p class="text-[0.65rem] uppercase tracking-wider text-stone-500">registered</p>
          </div>
        </div>
        <p class="relative z-10 mt-4 text-xs font-medium text-stone-500">{{ family.motif }}</p>
        <div
          class="absolute -right-8 -top-12 h-40 w-40 rounded-full border border-dashed opacity-10 transition group-hover:rotate-12"
          :class="family.key === 'underbloom' ? 'border-lime-300' : 'border-cyan-300'"
        />
      </button>
    </section>

    <section class="rounded-[2rem] border border-white/10 bg-black/20 p-3 sm:p-5">
      <header
        class="flex flex-col gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-end lg:justify-between"
      >
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
            {{ activeFamilyDefinition.eyebrow }}
          </p>
          <h2 class="mt-2 text-2xl font-semibold text-stone-100">Creature encyclopedia</h2>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-400">
            Registered forms use authoritative discovery history. Research tiers are a local journal
            presentation until dedicated research projections are introduced.
          </p>
        </div>

        <div class="flex rounded-2xl border border-white/10 bg-black/20 p-1">
          <button
            type="button"
            class="rounded-xl px-3 py-2 text-xs font-semibold transition"
            :class="
              viewMode === 'field-guide'
                ? 'bg-stone-100 text-stone-950'
                : 'text-stone-400 hover:text-stone-100'
            "
            @click="viewMode = 'field-guide'"
          >
            Field guide
          </button>
          <button
            type="button"
            class="rounded-xl px-3 py-2 text-xs font-semibold transition"
            :class="
              viewMode === 'tree'
                ? 'bg-stone-100 text-stone-950'
                : 'text-stone-400 hover:text-stone-100'
            "
            @click="viewMode = 'tree'"
          >
            Evolution tree
          </button>
        </div>
      </header>

      <div class="mt-4 flex flex-col gap-3 sm:flex-row">
        <label class="relative flex-1">
          <span class="sr-only">Search creatures</span>
          <input
            v-model="search"
            type="search"
            placeholder="Search registered forms"
            class="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-stone-100 outline-none placeholder:text-stone-600 focus:border-cyan-600"
          />
        </label>
        <label>
          <span class="sr-only">Filter by stage</span>
          <select
            v-model="stageFilter"
            class="w-full rounded-2xl border border-white/10 bg-[#111917] px-4 py-3 text-sm text-stone-200 outline-none focus:border-cyan-600 sm:w-48"
          >
            <option value="all">All stages</option>
            <option v-for="stage in journalStageOrder" :key="stage" :value="stage">
              {{ stage }}
            </option>
          </select>
        </label>
      </div>

      <div
        v-if="viewMode === 'field-guide'"
        class="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_23rem]"
      >
        <div>
          <div v-if="familyEntries.length > 0" class="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            <article
              v-for="entry in familyEntries"
              :key="entry.speciesKey"
              class="group rounded-[1.6rem] border transition"
              :class="
                selectedEntry?.speciesKey === entry.speciesKey
                  ? 'border-cyan-700/70 bg-cyan-950/25'
                  : 'border-white/10 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]'
              "
              :data-testid="`species-journal-entry-${entry.speciesKey}`"
            >
              <button
                type="button"
                class="w-full p-3 text-left"
                @click="selectedSpeciesKey = entry.speciesKey"
              >
                <CreaturePortrait
                  :species-key="entry.speciesKey"
                  :display-name="entry.displayName"
                  :stage="entry.stage"
                  :family="entry.family"
                />
                <div class="px-1 pb-1 pt-4">
                  <div class="flex items-start justify-between gap-3">
                    <div>
                      <p
                        class="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-cyan-300/75"
                      >
                        {{ entry.researchState }}
                      </p>
                      <h3 class="mt-1 text-lg font-semibold text-stone-100">
                        {{ entry.displayName }}
                      </h3>
                    </div>
                    <span
                      class="rounded-full bg-white/[0.06] px-2 py-1 text-[0.65rem] text-stone-400"
                    >
                      {{ entry.formVisitCount }} visits
                    </span>
                  </div>
                  <p class="mt-3 text-xs leading-5 text-stone-500">
                    {{ entry.raisedPartnerCount }} raised · {{ entry.discoveredRouteCount }} routes
                  </p>
                </div>
              </button>
            </article>
          </div>

          <div
            v-else
            class="rounded-[1.6rem] border border-dashed border-white/15 p-10 text-center"
          >
            <div class="mx-auto h-20 w-20 rounded-full border border-dashed border-stone-700" />
            <h3 class="mt-5 text-lg font-semibold text-stone-200">No registered forms yet</h3>
            <p class="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-500">
              This family remains an anonymous field marker until the server records a discovery.
            </p>
          </div>
        </div>

        <aside
          v-if="selectedEntry"
          class="h-fit rounded-[1.7rem] border border-amber-900/30 bg-[linear-gradient(145deg,rgba(45,35,20,0.72),rgba(13,20,18,0.86))] p-5 xl:sticky xl:top-5"
        >
          <p class="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-amber-300/70">
            Field record · {{ selectedEntry.researchState }}
          </p>
          <h3 class="mt-2 text-2xl font-semibold text-stone-100">
            {{ selectedEntry.displayName }}
          </h3>
          <p class="mt-1 text-sm text-stone-500">
            {{ selectedEntry.stage }} · {{ selectedEntry.discoveryState }}
          </p>

          <div class="mt-5 grid grid-cols-2 gap-2">
            <div class="rounded-2xl border border-white/8 bg-black/20 p-3">
              <p class="text-[0.65rem] uppercase tracking-wider text-stone-600">Partners raised</p>
              <strong class="mt-1 block text-xl text-stone-100">{{
                selectedEntry.raisedPartnerCount
              }}</strong>
            </div>
            <div class="rounded-2xl border border-white/8 bg-black/20 p-3">
              <p class="text-[0.65rem] uppercase tracking-wider text-stone-600">Known routes</p>
              <strong class="mt-1 block text-xl text-stone-100">{{
                selectedEntry.discoveredRouteCount
              }}</strong>
            </div>
          </div>

          <div class="mt-5 space-y-4 text-sm leading-6 text-stone-400">
            <section>
              <h4 class="font-semibold text-stone-200">Observation</h4>
              <p class="mt-1">
                This form has been recorded {{ selectedEntry.formVisitCount }} time{{
                  selectedEntry.formVisitCount === 1 ? '' : 's'
                }}
                across your companion histories.
              </p>
            </section>
            <section>
              <h4 class="font-semibold text-stone-200">Evolution research</h4>
              <p class="mt-1">
                Latest documented route: {{ formatKey(selectedEntry.latestRouteKey) }}.
              </p>
            </section>
            <section>
              <h4 class="font-semibold text-stone-200">Personal records</h4>
              <p class="mt-1">
                {{ selectedHistoryCount }} form-history event{{
                  selectedHistoryCount === 1 ? '' : 's'
                }}
                connect this species to individual companions.
              </p>
            </section>
          </div>

          <div
            class="mt-5 rounded-2xl border border-dashed border-amber-700/30 bg-amber-950/15 p-4"
          >
            <p class="text-xs font-semibold text-amber-200">Next research clue</p>
            <p class="mt-1 text-xs leading-5 text-amber-100/55">
              Complete another observation, evolution, or mission-linked encounter to deepen this
              record. Exact clue persistence will be added with the research backend.
            </p>
          </div>
        </aside>
      </div>

      <div v-else class="mt-5 overflow-x-auto pb-3">
        <div class="grid min-w-[980px] grid-cols-7 gap-3">
          <section v-for="stage in journalStageOrder" :key="stage" class="relative">
            <header class="mb-3 border-b border-white/10 pb-2 text-center">
              <p class="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-stone-500">
                {{ stage }}
              </p>
            </header>

            <div class="space-y-3">
              <button
                v-for="entry in props.entries.filter(
                  (candidate) => candidate.family === activeFamily && candidate.stage === stage,
                )"
                :key="entry.speciesKey"
                type="button"
                class="relative w-full rounded-2xl border border-white/10 bg-white/[0.035] p-2 text-left transition hover:border-cyan-700/60"
                @click="selectedSpeciesKey = entry.speciesKey"
              >
                <CreaturePortrait
                  compact
                  :species-key="entry.speciesKey"
                  :display-name="entry.displayName"
                  :stage="entry.stage"
                  :family="entry.family"
                />
                <p class="mt-2 truncate text-xs font-semibold text-stone-200">
                  {{ entry.displayName }}
                </p>
                <p class="mt-0.5 text-[0.62rem] uppercase tracking-wider text-stone-600">
                  {{ entry.researchState }}
                </p>
                <span
                  v-if="
                    props.entries.some(
                      (previous) =>
                        previous.family === activeFamily &&
                        stageIndex(previous.stage) === stageIndex(entry.stage) - 1 &&
                        knownPathPairs.has(`${previous.speciesKey}->${entry.speciesKey}`),
                    )
                  "
                  class="absolute -left-3 top-8 h-px w-3 bg-cyan-400/70"
                />
              </button>

              <div
                v-if="
                  !props.entries.some(
                    (entry) => entry.family === activeFamily && entry.stage === stage,
                  )
                "
                class="rounded-2xl border border-dashed border-white/10 p-2"
              >
                <CreaturePortrait
                  compact
                  obscured
                  species-key="unknown"
                  display-name="Unknown"
                  :stage="stage"
                  :family="activeFamily"
                />
                <p class="mt-2 text-xs font-medium text-stone-600">Uncatalogued</p>
                <p class="mt-0.5 text-[0.62rem] text-stone-700">Find a clue</p>
              </div>
            </div>
          </section>
        </div>

        <div class="mt-5 flex flex-wrap gap-2 text-[0.65rem] text-stone-500">
          <span class="rounded-full border border-cyan-800/40 bg-cyan-950/20 px-3 py-1.5">
            Solid cyan link: personally recorded route
          </span>
          <span class="rounded-full border border-white/10 bg-white/[0.025] px-3 py-1.5">
            Anonymous node: no hidden data sent to this view
          </span>
        </div>
      </div>
    </section>
  </div>
</template>
