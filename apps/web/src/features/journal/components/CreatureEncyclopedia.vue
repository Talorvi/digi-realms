<script setup lang="ts">
import type {
  MyEvolutionTreeEdge,
  MyEvolutionTreeNode,
  MyResearchClue,
  MySpeciesResearch,
  PartnerFormHistoryEntry,
} from '@digital-realms/contracts';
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
  research: readonly MySpeciesResearch[];
  researchClues: readonly MyResearchClue[];
  evolutionTreeNodes: readonly MyEvolutionTreeNode[];
  evolutionTreeEdges: readonly MyEvolutionTreeEdge[];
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

const selectedHistoryCount = computed(() =>
  selectedEntry.value
    ? props.formHistory.filter((history) => history.speciesKey === selectedEntry.value?.speciesKey)
        .length
    : 0,
);

const selectedResearch = computed(() =>
  selectedEntry.value
    ? (props.research.find((entry) => entry.speciesKey === selectedEntry.value?.speciesKey) ?? null)
    : null,
);

const selectedResearchClues = computed(() =>
  selectedEntry.value
    ? props.researchClues.filter((entry) => entry.speciesKey === selectedEntry.value?.speciesKey)
    : [],
);

const activeLineKey = computed(() =>
  activeFamily.value === 'pulseglass' ? 'line.pulseglass' : 'line.underbloom_covenant',
);

const activeTreeNodes = computed(() =>
  props.evolutionTreeNodes.filter((node) => node.lineKey === activeLineKey.value),
);

const activeTreeEdges = computed(() =>
  props.evolutionTreeEdges.filter((edge) => edge.lineKey === activeLineKey.value),
);

function treeNodesForStage(stage: string): readonly MyEvolutionTreeNode[] {
  return activeTreeNodes.value.filter((node) => node.stage === stage);
}

function incomingTreeEdge(nodeId: string): MyEvolutionTreeEdge | null {
  return activeTreeEdges.value.find((edge) => edge.targetNodeId === nodeId) ?? null;
}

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
            Discoveries, research tiers, clues, and personally observed branches are persisted by
            the authoritative journal backend.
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

          <div
            v-if="selectedResearch"
            class="mt-3 rounded-2xl border border-cyan-800/30 bg-cyan-950/15 p-4"
          >
            <div class="flex items-end justify-between gap-3">
              <div>
                <p class="text-[0.62rem] uppercase tracking-[0.16em] text-cyan-400/65">
                  Research progress
                </p>
                <strong class="mt-1 block text-lg capitalize text-stone-100">
                  {{ selectedResearch.state }}
                </strong>
              </div>
              <span class="text-xs text-stone-500">{{ selectedResearch.points }} points</span>
            </div>
            <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-white/8">
              <div
                class="h-full rounded-full bg-cyan-500"
                :style="{
                  width: `${
                    selectedResearch.nextStateThreshold
                      ? Math.min(
                          100,
                          (selectedResearch.points / selectedResearch.nextStateThreshold) * 100,
                        )
                      : 100
                  }%`,
                }"
              />
            </div>
            <p class="mt-2 text-[0.68rem] text-stone-500">
              <template v-if="selectedResearch.nextState">
                {{ selectedResearch.pointsToNextState }} points to {{ selectedResearch.nextState }}.
              </template>
              <template v-else>All research thresholds completed.</template>
            </p>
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
            <p class="text-xs font-semibold text-amber-200">Research clues</p>
            <div v-if="selectedResearchClues.length > 0" class="mt-3 space-y-3">
              <article
                v-for="clue in selectedResearchClues"
                :key="clue.id"
                class="border-l border-amber-500/30 pl-3"
              >
                <p class="text-xs leading-5 text-amber-100/65">{{ clue.text }}</p>
                <p class="mt-1 text-[0.62rem] text-amber-700">
                  {{ new Date(clue.occurredAt).toLocaleDateString() }}
                </p>
              </article>
            </div>
            <p v-else class="mt-1 text-xs leading-5 text-amber-100/55">
              Complete another observation, evolution, battle, or mission-linked encounter to
              recover a persistent clue.
            </p>
          </div>
        </aside>
      </div>

      <div v-else class="mt-5 overflow-x-auto pb-3">
        <div
          v-if="activeTreeNodes.length > 0"
          class="grid min-w-[980px] grid-cols-7 gap-3"
          data-testid="evolution-tree"
        >
          <section v-for="stage in journalStageOrder" :key="stage" class="relative">
            <header class="mb-3 border-b border-white/10 pb-2 text-center">
              <p class="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-stone-500">
                {{ stage }}
              </p>
            </header>

            <div class="space-y-3">
              <template v-for="node in treeNodesForStage(stage)" :key="node.nodeId">
                <button
                  v-if="node.speciesKey"
                  type="button"
                  :data-testid="`evolution-tree-node-${node.nodeId}`"
                  class="relative w-full rounded-2xl border border-white/10 bg-white/[0.035] p-2 text-left transition hover:border-cyan-700/60"
                  @click="selectedSpeciesKey = node.speciesKey"
                >
                  <CreaturePortrait
                    compact
                    :species-key="node.speciesKey"
                    :display-name="node.displayName"
                    :stage="node.stage"
                    :family="activeFamily"
                  />
                  <p class="mt-2 truncate text-xs font-semibold text-stone-200">
                    {{ node.displayName }}
                  </p>
                  <p class="mt-0.5 text-[0.62rem] uppercase tracking-wider text-stone-600">
                    {{ node.researchState ?? 'recognized' }}
                  </p>
                  <span
                    v-if="incomingTreeEdge(node.nodeId)"
                    class="absolute -left-3 top-8 h-px w-3"
                    :class="
                      incomingTreeEdge(node.nodeId)?.status === 'discovered'
                        ? 'bg-cyan-400/70'
                        : 'border-t border-dashed border-amber-500/60'
                    "
                  />
                </button>

                <div
                  v-else
                  :data-testid="`evolution-tree-node-${node.nodeId}`"
                  class="relative rounded-2xl border border-dashed p-2"
                  :class="
                    node.visibility === 'hinted'
                      ? 'border-amber-700/30 bg-amber-950/10'
                      : 'border-white/10'
                  "
                >
                  <CreaturePortrait
                    compact
                    obscured
                    species-key="unknown"
                    :display-name="node.displayName"
                    :stage="node.stage"
                    :family="activeFamily"
                  />
                  <p class="mt-2 text-xs font-medium text-stone-600">{{ node.displayName }}</p>
                  <p class="mt-0.5 text-[0.62rem] text-stone-700">
                    {{ incomingTreeEdge(node.nodeId)?.publicHint ?? 'No field evidence' }}
                  </p>
                  <span
                    v-if="incomingTreeEdge(node.nodeId)"
                    class="absolute -left-3 top-8 h-px w-3 border-t border-dashed border-amber-500/60"
                  />
                </div>
              </template>

              <div
                v-if="treeNodesForStage(stage).length === 0"
                class="rounded-2xl border border-dashed border-white/10 p-4 text-center"
              >
                <p class="text-xs text-stone-700">No released field node</p>
              </div>
            </div>
          </section>
        </div>

        <div
          v-else
          class="min-w-[40rem] rounded-[1.6rem] border border-dashed border-white/10 p-10 text-center"
        >
          <h3 class="text-lg font-semibold text-stone-300">No safe tree projection yet</h3>
          <p class="mx-auto mt-2 max-w-xl text-sm leading-6 text-stone-600">
            This family will receive an evolution graph only after its server-authoritative content
            and privacy projection are released.
          </p>
        </div>

        <div class="mt-5 flex flex-wrap gap-2 text-[0.65rem] text-stone-500">
          <span class="rounded-full border border-cyan-800/40 bg-cyan-950/20 px-3 py-1.5">
            Solid cyan link: personally recorded route
          </span>
          <span class="rounded-full border border-white/10 bg-white/[0.025] px-3 py-1.5">
            Anonymous node: species and route keys were removed by the server
          </span>
        </div>
      </div>
    </section>
  </div>
</template>
