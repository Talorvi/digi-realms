<script setup lang="ts">
import { computed, ref } from 'vue';

import { useSpacetimeSessionStore } from '../stores/spacetime-session';

type JournalTab = 'species' | 'techniques' | 'partners';

const session = useSpacetimeSessionStore();
const activeTab = ref<JournalTab>('species');

const tabs = computed(() => [
  { key: 'species' as const, label: 'Species', count: session.speciesJournal.length },
  { key: 'techniques' as const, label: 'Techniques', count: session.techniqueJournal.length },
  { key: 'partners' as const, label: 'Partners', count: session.partnerArchive.length },
]);

function shortKey(value: string): string {
  return value.split('.').at(-1)?.replaceAll('_', ' ') ?? value;
}

function discoveryLabel(state: 'hatched' | 'evolved'): string {
  return state === 'hatched' ? 'Hatched and raised' : 'Reached through evolution';
}
</script>

<template>
  <section aria-labelledby="journal-heading">
    <p class="text-sm font-semibold text-cyan-700">Private research archive</p>
    <h1 id="journal-heading" class="mt-2 text-3xl font-semibold tracking-tight">Journal</h1>
    <p class="mt-3 max-w-3xl leading-7 text-stone-600">
      Your Journal contains only species, routes, techniques, and partners you have actually
      discovered. Hidden forms and private combat strategies are never inferred into this view.
    </p>

    <nav class="mt-7 flex flex-wrap gap-2" aria-label="Journal sections">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        class="rounded-full border px-4 py-2 text-sm font-semibold transition"
        :class="
          activeTab === tab.key
            ? 'border-stone-900 bg-stone-900 text-white'
            : 'border-stone-300 bg-white text-stone-700 hover:border-stone-500'
        "
        :data-testid="`journal-tab-${tab.key}`"
        @click="activeTab = tab.key"
      >
        {{ tab.label }} · {{ tab.count }}
      </button>
    </nav>

    <section v-if="activeTab === 'species'" class="mt-6" data-testid="species-journal">
      <div
        v-if="session.speciesJournal.length > 0"
        class="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
      >
        <article
          v-for="entry in session.speciesJournal"
          :key="entry.speciesKey"
          class="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
          :data-testid="`species-journal-entry-${entry.speciesKey}`"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-cyan-700">
                {{ entry.stage }}
              </p>
              <h2 class="mt-2 text-xl font-semibold">{{ entry.displayName }}</h2>
            </div>
            <span class="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
              {{ entry.discoveryState }}
            </span>
          </div>
          <p class="mt-3 text-sm leading-6 text-stone-600">
            {{ discoveryLabel(entry.discoveryState) }} by {{ entry.raisedPartnerCount }} partner{{
              entry.raisedPartnerCount === 1 ? '' : 's'
            }}.
          </p>
          <dl class="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div class="rounded-xl bg-stone-50 p-3">
              <dt class="text-xs text-stone-500">Form visits</dt>
              <dd class="mt-1 font-semibold">{{ entry.formVisitCount }}</dd>
            </div>
            <div class="rounded-xl bg-stone-50 p-3">
              <dt class="text-xs text-stone-500">Routes found</dt>
              <dd class="mt-1 font-semibold">{{ entry.discoveredRouteCount }}</dd>
            </div>
          </dl>
          <p v-if="entry.latestRouteKey" class="mt-3 text-xs text-stone-500">
            Latest known route: {{ shortKey(entry.latestRouteKey) }}
          </p>
        </article>
      </div>
      <p v-else class="rounded-3xl border border-dashed border-stone-300 p-8 text-stone-600">
        Hatch your first partner to begin the species journal.
      </p>
    </section>

    <section v-else-if="activeTab === 'techniques'" class="mt-6" data-testid="technique-journal">
      <div
        v-if="session.techniqueJournal.length > 0"
        class="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
      >
        <article
          v-for="entry in session.techniqueJournal"
          :key="entry.techniqueKey"
          class="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
          :data-testid="`technique-journal-entry-${entry.techniqueKey}`"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-amber-700">
                {{ entry.category }}
              </p>
              <h2 class="mt-2 text-lg font-semibold">{{ entry.displayName }}</h2>
            </div>
            <span
              v-if="entry.currentlyEquipped"
              class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
            >
              Equipped
            </span>
          </div>
          <p class="mt-3 text-sm leading-6 text-stone-600">{{ entry.summary }}</p>
          <p class="mt-4 text-xs text-stone-500">
            Known by {{ entry.knownPartnerCount }} partner{{
              entry.knownPartnerCount === 1 ? '' : 's'
            }}
            <template v-if="entry.earliestUnlockLevel !== null">
              · Level {{ entry.earliestUnlockLevel }} discovery
            </template>
          </p>
        </article>
      </div>
      <p v-else class="rounded-3xl border border-dashed border-stone-300 p-8 text-stone-600">
        Techniques appear only after one of your partners learns them.
      </p>
    </section>

    <section v-else class="mt-6" data-testid="partner-archive">
      <div v-if="session.partnerArchive.length > 0" class="space-y-4">
        <article
          v-for="entry in session.partnerArchive"
          :key="entry.petId"
          class="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
          :data-testid="`partner-archive-entry-${entry.petId}`"
        >
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-violet-700">
                {{ entry.stage }} · Level {{ entry.level }}
              </p>
              <h2 class="mt-2 text-xl font-semibold">
                {{ entry.nickname ?? entry.displayName }}
              </h2>
              <p class="mt-1 text-sm text-stone-500">{{ entry.displayName }}</p>
            </div>
            <span
              v-if="entry.active"
              class="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-800"
            >
              Active partner
            </span>
          </div>
          <dl class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div class="rounded-xl bg-stone-50 p-3">
              <dt class="text-xs text-stone-500">Forms</dt>
              <dd class="mt-1 font-semibold">{{ entry.formCount }}</dd>
            </div>
            <div class="rounded-xl bg-stone-50 p-3">
              <dt class="text-xs text-stone-500">Routes</dt>
              <dd class="mt-1 font-semibold">{{ entry.discoveredRouteCount }}</dd>
            </div>
            <div class="rounded-xl bg-stone-50 p-3">
              <dt class="text-xs text-stone-500">Techniques</dt>
              <dd class="mt-1 font-semibold">{{ entry.knownTechniqueCount }}</dd>
            </div>
            <div class="rounded-xl bg-stone-50 p-3">
              <dt class="text-xs text-stone-500">Practices</dt>
              <dd class="mt-1 font-semibold">{{ entry.practiceBattleCount }}</dd>
            </div>
            <div class="rounded-xl bg-stone-50 p-3">
              <dt class="text-xs text-stone-500">Experience</dt>
              <dd class="mt-1 font-semibold">{{ entry.experience }} XP</dd>
            </div>
          </dl>
        </article>
      </div>
      <p v-else class="rounded-3xl border border-dashed border-stone-300 p-8 text-stone-600">
        Individual partner histories will appear after hatching.
      </p>
    </section>
  </section>
</template>
