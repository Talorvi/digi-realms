<script setup lang="ts">
import type {
  MyRichTechniqueCatalogEntry,
  MyTechniqueLibraryEntry,
  SharedTechniqueSchool,
} from '@digital-realms/contracts';
import { computed, ref, watch } from 'vue';

import bloomIcon from '../../../assets/technique-schools/bloom.svg?url';
import bodyIcon from '../../../assets/technique-schools/body.svg?url';
import currentIcon from '../../../assets/technique-schools/current.svg?url';
import emberIcon from '../../../assets/technique-schools/ember.svg?url';
import galeIcon from '../../../assets/technique-schools/gale.svg?url';
import resonanceIcon from '../../../assets/technique-schools/resonance.svg?url';
import stoneIcon from '../../../assets/technique-schools/stone.svg?url';
import venomIcon from '../../../assets/technique-schools/venom.svg?url';
import { techniqueSchoolCopy, type JournalTechniqueEntry } from '../journal-presentation';

const props = defineProps<{
  entries: readonly JournalTechniqueEntry[];
  library: readonly MyTechniqueLibraryEntry[];
  richCatalog: readonly MyRichTechniqueCatalogEntry[];
}>();

const schoolIcons: Readonly<Record<SharedTechniqueSchool, string>> = Object.freeze({
  body: bodyIcon,
  ember: emberIcon,
  current: currentIcon,
  gale: galeIcon,
  stone: stoneIcon,
  bloom: bloomIcon,
  venom: venomIcon,
  resonance: resonanceIcon,
});

const techniqueIconModules = import.meta.glob<string>('../../../assets/techniques/**/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});

const techniqueIconBySlug = new Map(
  Object.entries(techniqueIconModules).map(([path, url]) => [
    path.split('/').at(-1)!.replace('.svg', ''),
    url,
  ]),
);

const schoolOrder: readonly SharedTechniqueSchool[] = [
  'body',
  'ember',
  'current',
  'gale',
  'stone',
  'bloom',
  'venom',
  'resonance',
];

const activeSchool = ref<SharedTechniqueSchool | 'all'>('all');
const selectedTechniqueKey = ref<string | null>(props.entries[0]?.techniqueKey ?? null);
const search = ref('');
const onlyEquipped = ref(false);

const filteredEntries = computed(() =>
  props.entries
    .filter((entry) => activeSchool.value === 'all' || entry.school === activeSchool.value)
    .filter((entry) => !onlyEquipped.value || entry.currentlyEquipped)
    .filter((entry) =>
      entry.displayName.toLocaleLowerCase().includes(search.value.trim().toLocaleLowerCase()),
    ),
);

const selectedEntry = computed(
  () =>
    props.entries.find((entry) => entry.techniqueKey === selectedTechniqueKey.value) ??
    filteredEntries.value[0] ??
    null,
);

const selectedLibrary = computed(() =>
  selectedEntry.value
    ? (props.library.find((entry) => entry.techniqueKey === selectedEntry.value?.techniqueKey) ??
      null)
    : null,
);

const selectedRich = computed(() =>
  selectedEntry.value
    ? (props.richCatalog.find(
        (entry) => entry.techniqueKey === selectedEntry.value?.techniqueKey,
      ) ?? null)
    : null,
);

function techniqueSlug(techniqueKey: string): string {
  return (techniqueKey.split('.').at(-1) ?? techniqueKey).replaceAll('_', '-');
}

function iconForTechnique(techniqueKey: string, school: SharedTechniqueSchool): string {
  return techniqueIconBySlug.get(techniqueSlug(techniqueKey)) ?? schoolIcons[school];
}

function selectSchool(school: SharedTechniqueSchool): void {
  activeSchool.value = school;
  selectedTechniqueKey.value =
    props.entries.find((entry) => entry.school === school)?.techniqueKey ?? null;
}

watch(
  () => props.entries,
  (entries) => {
    if (!selectedTechniqueKey.value && entries[0])
      selectedTechniqueKey.value = entries[0].techniqueKey;
  },
);
</script>

<template>
  <div class="space-y-5" data-testid="technique-journal">
    <section
      class="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-9"
      aria-label="Technique schools"
    >
      <button
        type="button"
        class="rounded-[1.35rem] border p-3 text-left transition"
        :class="
          activeSchool === 'all'
            ? 'border-amber-500/60 bg-amber-950/25 shadow-[0_14px_40px_rgba(120,53,15,0.15)]'
            : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.055]'
        "
        @click="activeSchool = 'all'"
      >
        <div
          class="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-950/30 text-amber-200"
        >
          ✦
        </div>
        <p class="mt-3 text-sm font-semibold text-stone-200">All</p>
        <p class="mt-1 text-[0.65rem] uppercase tracking-wider text-stone-600">
          {{ entries.length }} known
        </p>
      </button>

      <button
        v-for="school in schoolOrder"
        :key="school"
        type="button"
        class="rounded-[1.35rem] border p-3 text-left transition"
        :class="
          activeSchool === school
            ? 'border-amber-500/60 bg-amber-950/25 shadow-[0_14px_40px_rgba(120,53,15,0.15)]'
            : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.055]'
        "
        @click="selectSchool(school)"
      >
        <img :src="schoolIcons[school]" alt="" class="h-9 w-9 rounded-xl" />
        <p class="mt-3 text-sm font-semibold text-stone-200">
          {{ techniqueSchoolCopy[school].label }}
        </p>
        <p class="mt-1 text-[0.65rem] uppercase tracking-wider text-stone-600">
          {{ entries.filter((entry) => entry.school === school).length }} known
        </p>
      </button>
    </section>

    <section class="rounded-[2rem] border border-white/10 bg-black/20 p-3 sm:p-5">
      <header class="border-b border-white/10 pb-5">
        <div class="flex items-start gap-4">
          <div
            v-if="activeSchool === 'all'"
            class="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-950/30 text-xl text-amber-200"
          >
            ✦
          </div>
          <img v-else :src="schoolIcons[activeSchool]" alt="" class="h-14 w-14 rounded-2xl" />
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/75">
              Technique school
            </p>
            <h2 class="mt-1 text-2xl font-semibold text-stone-100">
              {{ activeSchool === 'all' ? 'All schools' : techniqueSchoolCopy[activeSchool].label }}
            </h2>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-400">
              {{
                activeSchool === 'all'
                  ? 'Every technique currently registered in your private combat archive.'
                  : techniqueSchoolCopy[activeSchool].summary
              }}
            </p>
          </div>
        </div>
      </header>

      <div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          v-model="search"
          type="search"
          placeholder="Search this school"
          class="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-stone-100 outline-none placeholder:text-stone-600 focus:border-amber-600"
        />
        <label
          class="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-400"
        >
          <input v-model="onlyEquipped" type="checkbox" class="accent-amber-500" />
          Equipped only
        </label>
      </div>

      <div class="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div>
          <div v-if="filteredEntries.length > 0" class="grid gap-3 md:grid-cols-2">
            <article
              v-for="entry in filteredEntries"
              :key="entry.techniqueKey"
              class="rounded-[1.45rem] border transition"
              :class="
                selectedEntry?.techniqueKey === entry.techniqueKey
                  ? 'border-amber-600/60 bg-amber-950/20'
                  : 'border-white/10 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]'
              "
              :data-testid="`technique-journal-entry-${entry.techniqueKey}`"
            >
              <button
                type="button"
                class="flex w-full gap-4 p-4 text-left"
                @click="selectedTechniqueKey = entry.techniqueKey"
              >
                <img
                  :src="iconForTechnique(entry.techniqueKey, entry.school)"
                  alt=""
                  class="h-14 w-14 shrink-0 rounded-2xl border border-white/10 bg-black/20 p-1"
                />
                <div class="min-w-0 flex-1">
                  <div class="flex items-start justify-between gap-3">
                    <div>
                      <p
                        class="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-amber-300/70"
                      >
                        {{ entry.category }} · {{ entry.school }}
                      </p>
                      <h3 class="mt-1 truncate font-semibold text-stone-100">
                        {{ entry.displayName }}
                      </h3>
                    </div>
                    <span
                      v-if="entry.currentlyEquipped"
                      class="rounded-full bg-emerald-950/60 px-2 py-1 text-[0.62rem] font-semibold text-emerald-300"
                    >
                      Equipped
                    </span>
                    <span
                      v-else
                      class="rounded-full bg-white/[0.06] px-2 py-1 text-[0.62rem] font-semibold text-stone-400"
                    >
                      Known
                    </span>
                  </div>
                  <p class="mt-2 line-clamp-2 text-xs leading-5 text-stone-500">
                    {{ entry.summary }}
                  </p>
                  <p class="mt-3 text-[0.65rem] text-stone-600">
                    Known by {{ entry.knownPartnerCount }} partner{{
                      entry.knownPartnerCount === 1 ? '' : 's'
                    }}
                  </p>
                </div>
              </button>
            </article>
          </div>

          <div
            v-else
            class="rounded-[1.5rem] border border-dashed border-white/15 p-10 text-center"
          >
            <h3 class="text-lg font-semibold text-stone-200">No technique recorded</h3>
            <p class="mt-2 text-sm text-stone-500">
              No techniques match the current school and equipment filters.
            </p>
          </div>
        </div>

        <aside
          v-if="selectedEntry"
          class="h-fit rounded-[1.7rem] border border-white/10 bg-[linear-gradient(145deg,rgba(34,25,16,0.84),rgba(11,17,15,0.92))] p-5 xl:sticky xl:top-5"
        >
          <div class="flex items-start gap-4">
            <img
              :src="iconForTechnique(selectedEntry.techniqueKey, selectedEntry.school)"
              alt=""
              class="h-16 w-16 rounded-2xl border border-amber-700/30 bg-black/30 p-1"
            />
            <div>
              <p class="text-[0.65rem] uppercase tracking-[0.18em] text-amber-300/65">
                {{ selectedEntry.school }} · {{ selectedEntry.category }}
              </p>
              <h3 class="mt-1 text-xl font-semibold text-stone-100">
                {{ selectedEntry.displayName }}
              </h3>
            </div>
          </div>
          <p class="mt-4 text-sm leading-6 text-stone-400">{{ selectedEntry.summary }}</p>

          <dl class="mt-5 grid grid-cols-2 gap-2 text-sm">
            <div class="rounded-2xl border border-white/8 bg-black/20 p-3">
              <dt class="text-[0.62rem] uppercase tracking-wider text-stone-600">Energy</dt>
              <dd class="mt-1 font-semibold text-stone-100">
                {{ selectedRich?.energyCost ?? selectedLibrary?.energyCost ?? '—' }}
              </dd>
            </div>
            <div class="rounded-2xl border border-white/8 bg-black/20 p-3">
              <dt class="text-[0.62rem] uppercase tracking-wider text-stone-600">Cooldown</dt>
              <dd class="mt-1 font-semibold text-stone-100">
                {{ selectedRich?.cooldownRounds ?? selectedLibrary?.cooldownRounds ?? '—' }}
              </dd>
            </div>
            <div class="rounded-2xl border border-white/8 bg-black/20 p-3">
              <dt class="text-[0.62rem] uppercase tracking-wider text-stone-600">Accuracy</dt>
              <dd class="mt-1 font-semibold text-stone-100">
                {{
                  selectedRich
                    ? `${selectedRich.accuracyBasisPoints / 100}%`
                    : selectedLibrary
                      ? `${selectedLibrary.accuracyBasisPoints / 100}%`
                      : '—'
                }}
              </dd>
            </div>
            <div class="rounded-2xl border border-white/8 bg-black/20 p-3">
              <dt class="text-[0.62rem] uppercase tracking-wider text-stone-600">Target</dt>
              <dd class="mt-1 truncate font-semibold text-stone-100">
                {{ selectedRich?.targetPattern ?? selectedLibrary?.targetPattern ?? '—' }}
              </dd>
            </div>
          </dl>

          <div class="mt-5 space-y-3 border-t border-white/10 pt-4 text-xs text-stone-500">
            <p>
              Known by {{ selectedEntry.knownPartnerCount }} companion{{
                selectedEntry.knownPartnerCount === 1 ? '' : 's'
              }}.
            </p>
            <p v-if="selectedEntry.earliestUnlockLevel !== null">
              Earliest recorded level unlock: {{ selectedEntry.earliestUnlockLevel }}.
            </p>
            <p v-if="selectedRich?.statusDisplayName">
              Recorded status: {{ selectedRich.statusDisplayName }}.
            </p>
          </div>
        </aside>
      </div>
    </section>
  </div>
</template>
