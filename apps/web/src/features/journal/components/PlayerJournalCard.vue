<script setup lang="ts">
import type { MyPartnerArchiveEntry, MyPlayerProfile } from '@digital-realms/contracts';
import { computed } from 'vue';

import {
  journalAchievements,
  type JournalCreatureEntry,
  type JournalTechniqueEntry,
} from '../journal-presentation';

const props = defineProps<{
  player: MyPlayerProfile | null;
  species: readonly JournalCreatureEntry[];
  techniques: readonly JournalTechniqueEntry[];
  partners: readonly MyPartnerArchiveEntry[];
}>();

const achievements = computed(() =>
  journalAchievements({
    species: props.species,
    techniques: props.techniques,
    partners: props.partners,
  }),
);

const unlockedAchievements = computed(
  () =>
    achievements.value.filter((achievement) => achievement.progress >= achievement.target).length,
);

const routeCount = computed(() =>
  props.species.reduce((total, entry) => total + entry.discoveredRouteCount, 0),
);

const schoolCount = computed(() => new Set(props.techniques.map((entry) => entry.school)).size);
const totalPartnerLevels = computed(() =>
  props.partners.reduce((total, partner) => total + partner.level, 0),
);

const journalPoints = computed(
  () =>
    props.species.length * 30 +
    props.techniques.length * 12 +
    routeCount.value * 18 +
    totalPartnerLevels.value * 5,
);
const journalRank = computed(() => Math.max(1, Math.floor(journalPoints.value / 180) + 1));
const rankProgress = computed(() => journalPoints.value % 180);
const initials = computed(() =>
  (props.player?.displayName ?? 'Field Researcher')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase(),
);

const joinedLabel = computed(() => {
  if (!props.player?.createdAt) return 'Unknown date';
  return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'long' }).format(
    new Date(props.player.createdAt),
  );
});
</script>

<template>
  <div class="space-y-5">
    <section
      class="relative overflow-hidden rounded-[2.2rem] border border-amber-800/35 bg-[linear-gradient(135deg,#322515_0%,#151b17_48%,#0b1412_100%)] p-5 shadow-[0_30px_90px_rgba(0,0,0,0.3)] sm:p-8"
    >
      <div
        class="absolute -right-20 -top-28 h-80 w-80 rounded-full border border-dashed border-amber-300/10"
      />
      <div class="absolute -bottom-40 left-1/3 h-72 w-72 rounded-full bg-cyan-900/10 blur-3xl" />

      <div class="relative z-10 grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div
            class="flex h-24 w-24 shrink-0 items-center justify-center rounded-[2rem] border border-amber-300/20 bg-black/25 text-2xl font-black tracking-[0.14em] text-amber-100 shadow-inner"
          >
            {{ initials }}
          </div>
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.22em] text-amber-300/70">
              Registered field keeper
            </p>
            <h2 class="mt-2 text-3xl font-semibold text-stone-50 sm:text-4xl">
              {{ player?.displayName ?? 'Field Researcher' }}
            </h2>
            <p class="mt-1 text-sm text-stone-400">@{{ player?.username ?? 'unregistered' }}</p>
            <div class="mt-4 flex flex-wrap gap-2 text-xs text-stone-400">
              <span class="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
                Journal rank {{ journalRank }}
              </span>
              <span class="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
                Joined {{ joinedLabel }}
              </span>
              <span class="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
                {{ player?.timezone ?? 'Local time' }}
              </span>
            </div>
          </div>
        </div>

        <div class="rounded-[1.7rem] border border-white/10 bg-black/25 p-5 backdrop-blur">
          <div class="flex items-end justify-between gap-4">
            <div>
              <p class="text-[0.65rem] uppercase tracking-[0.18em] text-stone-500">
                Journal standing
              </p>
              <p class="mt-1 text-2xl font-semibold text-stone-100">Naturalist {{ journalRank }}</p>
            </div>
            <span class="text-xs text-stone-500">{{ rankProgress }} / 180</span>
          </div>
          <div class="mt-4 h-2 overflow-hidden rounded-full bg-white/8">
            <div
              class="h-full rounded-full bg-gradient-to-r from-amber-500 to-cyan-500"
              :style="{ width: `${Math.max(4, (rankProgress / 180) * 100)}%` }"
            />
          </div>
          <p class="mt-3 text-xs leading-5 text-stone-500">
            This rank is calculated locally from the current archive. Persistent player progression
            will replace it when the backend contract is introduced.
          </p>
        </div>
      </div>
    </section>

    <section class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <article class="rounded-[1.6rem] border border-cyan-900/35 bg-cyan-950/15 p-5">
        <p class="text-[0.65rem] uppercase tracking-[0.18em] text-cyan-400/70">Creatures</p>
        <strong class="mt-2 block text-3xl text-stone-100">{{ species.length }}</strong>
        <p class="mt-1 text-xs text-stone-500">registered forms</p>
      </article>
      <article class="rounded-[1.6rem] border border-amber-900/35 bg-amber-950/15 p-5">
        <p class="text-[0.65rem] uppercase tracking-[0.18em] text-amber-400/70">Evolution</p>
        <strong class="mt-2 block text-3xl text-stone-100">{{ routeCount }}</strong>
        <p class="mt-1 text-xs text-stone-500">documented routes</p>
      </article>
      <article class="rounded-[1.6rem] border border-violet-900/35 bg-violet-950/15 p-5">
        <p class="text-[0.65rem] uppercase tracking-[0.18em] text-violet-400/70">Techniques</p>
        <strong class="mt-2 block text-3xl text-stone-100">{{ techniques.length }}</strong>
        <p class="mt-1 text-xs text-stone-500">across {{ schoolCount }} schools</p>
      </article>
      <article class="rounded-[1.6rem] border border-emerald-900/35 bg-emerald-950/15 p-5">
        <p class="text-[0.65rem] uppercase tracking-[0.18em] text-emerald-400/70">Achievements</p>
        <strong class="mt-2 block text-3xl text-stone-100">
          {{ unlockedAchievements }} / {{ achievements.length }}
        </strong>
        <p class="mt-1 text-xs text-stone-500">journal milestones</p>
      </article>
    </section>

    <section class="rounded-[2rem] border border-white/10 bg-black/20 p-3 sm:p-5">
      <header class="border-b border-white/10 pb-5">
        <p class="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/70">Milestones</p>
        <h2 class="mt-2 text-2xl font-semibold text-stone-100">Achievements</h2>
        <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-400">
          Visual achievement previews derived from existing journal records. No reward or completion
          state is persisted yet.
        </p>
      </header>

      <div class="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <article
          v-for="achievement in achievements"
          :key="achievement.key"
          class="rounded-[1.5rem] border p-4"
          :class="
            achievement.progress >= achievement.target
              ? 'border-amber-700/40 bg-amber-950/15'
              : 'border-white/10 bg-white/[0.025]'
          "
        >
          <div class="flex items-start gap-4">
            <div
              class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border text-xl"
              :class="
                achievement.progress >= achievement.target
                  ? 'border-amber-500/35 bg-amber-950/30 text-amber-200'
                  : 'border-white/10 bg-black/20 text-stone-600'
              "
            >
              {{ achievement.icon }}
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-[0.62rem] uppercase tracking-[0.16em] text-stone-600">
                {{ achievement.category }}
              </p>
              <h3 class="mt-1 font-semibold text-stone-100">{{ achievement.title }}</h3>
              <p class="mt-1 text-xs leading-5 text-stone-500">{{ achievement.description }}</p>
            </div>
          </div>
          <div class="mt-4 flex items-center gap-3">
            <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-white/8">
              <div
                class="h-full rounded-full bg-amber-500"
                :style="{
                  width: `${Math.min(100, (achievement.progress / achievement.target) * 100)}%`,
                }"
              />
            </div>
            <span class="text-[0.65rem] text-stone-500">
              {{ achievement.progress }} / {{ achievement.target }}
            </span>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
