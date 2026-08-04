<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import CompanionArchive from '../features/journal/components/CompanionArchive.vue';
import CreatureEncyclopedia from '../features/journal/components/CreatureEncyclopedia.vue';
import PlayerJournalCard from '../features/journal/components/PlayerJournalCard.vue';
import TechniqueEncyclopedia from '../features/journal/components/TechniqueEncyclopedia.vue';
import {
  toJournalCreature,
  toJournalTechnique,
  type JournalTab,
} from '../features/journal/journal-presentation';
import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const session = useSpacetimeSessionStore();
const route = useRoute();
const router = useRouter();

const queryToTab: Readonly<Record<string, JournalTab>> = Object.freeze({
  creatures: 'species',
  techniques: 'techniques',
  companions: 'partners',
  player: 'player',
  species: 'species',
  partners: 'partners',
});

const tabToQuery: Readonly<Record<JournalTab, string>> = Object.freeze({
  species: 'creatures',
  techniques: 'techniques',
  partners: 'companions',
  player: 'player',
});

const activeTab = computed<JournalTab>({
  get() {
    const raw = typeof route.query.tab === 'string' ? route.query.tab : 'creatures';
    return queryToTab[raw] ?? 'species';
  },
  set(tab) {
    void router.replace({ query: { ...route.query, tab: tabToQuery[tab] } });
  },
});

const species = computed(() => session.speciesJournal.map(toJournalCreature));
const techniques = computed(() => session.techniqueJournal.map(toJournalTechnique));
const totalRoutes = computed(() =>
  species.value.reduce((total, entry) => total + entry.discoveredRouteCount, 0),
);

const tabs = computed(() => [
  {
    key: 'species' as const,
    label: 'Creatures',
    description: 'Species and evolution',
    count: species.value.length,
    glyph: '◌',
  },
  {
    key: 'techniques' as const,
    label: 'Techniques',
    description: 'Schools and combat knowledge',
    count: techniques.value.length,
    glyph: '◇',
  },
  {
    key: 'partners' as const,
    label: 'Companions',
    description: 'Active lives and histories',
    count: session.partnerArchive.length,
    glyph: '●',
  },
  {
    key: 'player' as const,
    label: 'Player Card',
    description: 'Profile and milestones',
    count: null,
    glyph: '✦',
  },
]);
</script>

<template>
  <section aria-labelledby="journal-heading" class="journal-shell text-stone-100">
    <header
      class="relative overflow-hidden rounded-[2.2rem] border border-emerald-950/80 bg-[radial-gradient(circle_at_15%_10%,rgba(16,185,129,0.12),transparent_32%),radial-gradient(circle_at_85%_5%,rgba(245,158,11,0.1),transparent_28%),linear-gradient(145deg,#111b17_0%,#0a1210_60%,#090f0e_100%)] p-5 shadow-[0_28px_90px_rgba(0,0,0,0.3)] sm:p-8"
    >
      <div
        class="absolute -right-28 -top-40 h-96 w-96 rounded-full border border-dashed border-cyan-300/10"
      />
      <div class="absolute -bottom-32 left-12 h-64 w-64 rounded-full bg-amber-900/10 blur-3xl" />

      <div class="relative z-10 grid gap-7 xl:grid-cols-[minmax(0,1fr)_28rem] xl:items-end">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-300/75">
            Private field archive
          </p>
          <h1 id="journal-heading" class="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            Journal
          </h1>
          <p class="mt-4 max-w-3xl text-sm leading-7 text-stone-400 sm:text-base">
            A living encyclopedia of discovered creatures, evolution observations, combat
            techniques, and every companion entrusted to your care.
          </p>
        </div>

        <dl class="grid grid-cols-3 gap-2">
          <div class="rounded-2xl border border-white/8 bg-black/20 p-3 text-center backdrop-blur">
            <dt class="text-[0.62rem] uppercase tracking-wider text-stone-600">Forms</dt>
            <dd class="mt-1 text-xl font-semibold text-stone-100">{{ species.length }}</dd>
          </div>
          <div class="rounded-2xl border border-white/8 bg-black/20 p-3 text-center backdrop-blur">
            <dt class="text-[0.62rem] uppercase tracking-wider text-stone-600">Routes</dt>
            <dd class="mt-1 text-xl font-semibold text-stone-100">{{ totalRoutes }}</dd>
          </div>
          <div class="rounded-2xl border border-white/8 bg-black/20 p-3 text-center backdrop-blur">
            <dt class="text-[0.62rem] uppercase tracking-wider text-stone-600">Techniques</dt>
            <dd class="mt-1 text-xl font-semibold text-stone-100">{{ techniques.length }}</dd>
          </div>
        </dl>
      </div>
    </header>

    <nav
      class="mt-5 grid grid-cols-2 gap-2 rounded-[1.7rem] border border-white/10 bg-black/20 p-2 xl:grid-cols-4"
      aria-label="Journal sections"
    >
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        class="flex items-center gap-3 rounded-[1.25rem] border px-3 py-3 text-left transition sm:px-4"
        :class="
          activeTab === tab.key
            ? 'border-emerald-700/60 bg-emerald-950/35 text-stone-100 shadow-inner'
            : 'border-transparent text-stone-500 hover:border-white/10 hover:bg-white/[0.035] hover:text-stone-200'
        "
        :data-testid="`journal-tab-${tab.key}`"
        @click="activeTab = tab.key"
      >
        <span
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-sm"
          :class="
            activeTab === tab.key
              ? 'border-emerald-500/25 bg-emerald-900/35 text-emerald-200'
              : 'border-white/8 bg-black/15 text-stone-600'
          "
        >
          {{ tab.glyph }}
        </span>
        <span class="min-w-0 flex-1">
          <span class="flex items-center gap-2">
            <strong class="truncate text-sm">{{ tab.label }}</strong>
            <span v-if="tab.count !== null" class="text-[0.65rem] text-stone-600">{{
              tab.count
            }}</span>
          </span>
          <span class="mt-0.5 hidden truncate text-[0.65rem] text-stone-600 sm:block">
            {{ tab.description }}
          </span>
        </span>
      </button>
    </nav>

    <div class="mt-5">
      <CreatureEncyclopedia
        v-if="activeTab === 'species'"
        :entries="species"
        :form-history="session.partnerFormHistory"
        :research="session.speciesResearch"
        :research-clues="session.researchClues"
        :evolution-tree-nodes="session.evolutionTreeNodes"
        :evolution-tree-edges="session.evolutionTreeEdges"
      />
      <TechniqueEncyclopedia
        v-else-if="activeTab === 'techniques'"
        :entries="techniques"
        :library="session.techniqueLibrary"
        :rich-catalog="session.richTechniqueCatalog"
      />
      <CompanionArchive
        v-else-if="activeTab === 'partners'"
        :archive="session.partnerArchive"
        :library="session.partnerLibrary"
        :active-partner="session.activePartner"
        :form-history="session.partnerFormHistory"
      />
      <PlayerJournalCard
        v-else
        :player="session.player"
        :species="species"
        :techniques="techniques"
        :partners="session.partnerArchive"
        :progression="session.accountProgression"
        :achievements="session.achievements"
        :mission-unlocks="session.missionUnlocks"
      />
    </div>
  </section>
</template>
