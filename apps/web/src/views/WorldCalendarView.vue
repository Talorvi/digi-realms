<script setup lang="ts">
import {
  WORLD_MONTH_CATALOG,
  WORLD_SEASON_CATALOG,
  WORLD_WEEKDAY_CATALOG,
  type WorldSeasonKey,
} from '@digital-realms/contracts';
import { computed, ref, watchEffect } from 'vue';

import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const session = useSpacetimeSessionStore();
const selectedMonthOrdinal = ref(1);

const calendar = computed(() => session.worldCalendar);
const currentMonthOrdinal = computed(() => {
  if (calendar.value?.monthOrdinal) return calendar.value.monthOrdinal;
  return calendar.value?.specialDayKey === 'special_day.leap_day' ? 7 : 13;
});

watchEffect(() => {
  selectedMonthOrdinal.value = currentMonthOrdinal.value;
});

const selectedMonth = computed(
  () => WORLD_MONTH_CATALOG.find((month) => month.ordinal === selectedMonthOrdinal.value) ?? null,
);
const selectedSeason = computed(
  () =>
    WORLD_SEASON_CATALOG.find((season) => season.key === selectedMonth.value?.seasonKey) ?? null,
);
const monthDays = Object.freeze(Array.from({ length: 28 }, (_, index) => index + 1));
const regionSeasons = computed(() =>
  [...session.worldRegionSeasons].sort((left, right) => {
    if (left.locationKind !== right.locationKind)
      return left.locationKind === 'settlement' ? -1 : 1;
    return left.locationDisplayName.localeCompare(right.locationDisplayName);
  }),
);

const monthsBySeason = computed(() =>
  WORLD_SEASON_CATALOG.map((season) => ({
    ...season,
    months: WORLD_MONTH_CATALOG.filter((month) => month.seasonKey === season.key),
  })),
);

function isCurrentDay(day: number): boolean {
  return (
    calendar.value?.monthOrdinal === selectedMonthOrdinal.value && calendar.value.dayOfMonth === day
  );
}

function seasonAccent(seasonKey: WorldSeasonKey): string {
  switch (seasonKey) {
    case 'season.rootwake':
      return 'border-sky-300/30 bg-sky-300/10 text-sky-100';
    case 'season.bloomreach':
      return 'border-emerald-300/30 bg-emerald-300/10 text-emerald-100';
    case 'season.high_sol':
      return 'border-amber-300/40 bg-amber-300/10 text-amber-100';
    case 'season.driftfall':
      return 'border-orange-300/30 bg-orange-300/10 text-orange-100';
    case 'season.deepquiet':
      return 'border-violet-300/30 bg-violet-300/10 text-violet-100';
  }
}

function signedModifier(value: number): string {
  if (value === 0) return 'stable';
  return `${value > 0 ? '+' : ''}${Math.round(value / 10)}%`;
}
</script>

<template>
  <section class="space-y-6 text-stone-100" data-testid="world-calendar-view">
    <div
      class="overflow-hidden rounded-[2rem] border border-emerald-900/70 bg-[radial-gradient(circle_at_top_left,rgba(52,211,153,0.16),transparent_34%),radial-gradient(circle_at_top_right,rgba(34,211,238,0.12),transparent_30%),linear-gradient(145deg,#0b1714,#08100f_60%,#050908)] p-6 shadow-2xl shadow-black/30 lg:p-8"
    >
      <div class="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)] lg:items-end">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-300">
            First Reach civil calendar
          </p>
          <h1
            class="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl"
            data-testid="world-calendar-date"
          >
            {{ calendar?.displayName ?? 'World date unavailable' }}
          </h1>
          <p class="mt-4 max-w-3xl text-sm leading-7 text-stone-300 sm:text-base">
            Thirteen equal months, four weeks in every ordinary month, and two days that stand
            outside every week. The entire world changes date together at midnight UTC.
          </p>
        </div>

        <div
          v-if="calendar"
          class="rounded-3xl border p-5"
          :class="seasonAccent(calendar.seasonKey)"
          data-testid="current-world-season"
        >
          <p class="text-xs font-semibold uppercase tracking-[0.22em] opacity-70">Current season</p>
          <p class="mt-2 text-2xl font-semibold">{{ calendar.seasonDisplayName }}</p>
          <p class="mt-2 text-sm leading-6 opacity-80">{{ calendar.seasonSummary }}</p>
          <div class="mt-4 flex flex-wrap gap-2 text-xs opacity-70">
            <span class="rounded-full border border-current/20 px-3 py-1">
              Gregorian {{ calendar.gregorianDate }}
            </span>
            <span class="rounded-full border border-current/20 px-3 py-1">
              Day {{ calendar.dayOfYear }}
            </span>
            <span
              v-if="calendar.phaseDisplayName"
              class="rounded-full border border-current/20 px-3 py-1"
            >
              {{ calendar.phaseDisplayName }} phase
            </span>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="calendar?.specialDayDisplayName"
      class="rounded-3xl border border-amber-300/30 bg-amber-300/10 p-5 text-amber-50"
      data-testid="world-special-day"
    >
      <p class="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200">
        Intercalary day
      </p>
      <h2 class="mt-2 text-2xl font-semibold">{{ calendar.specialDayDisplayName }}</h2>
      <p class="mt-2 text-sm leading-6 text-amber-100/75">
        This day belongs to no month, week, or weekday. Care, expeditions, and biological time
        continue normally.
      </p>
    </div>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(22rem,0.9fr)]">
      <article class="rounded-[2rem] border border-emerald-950 bg-[#0a1412] p-5 lg:p-6">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
              Selected month
            </p>
            <h2 class="mt-2 text-3xl font-semibold text-white">{{ selectedMonth?.displayName }}</h2>
            <p class="mt-1 text-sm text-stone-400">
              {{ selectedSeason?.displayName }} · four fixed weeks
            </p>
          </div>
          <select
            v-model.number="selectedMonthOrdinal"
            data-testid="world-month-select"
            class="rounded-xl border border-emerald-900 bg-[#07100f] px-4 py-2 text-sm text-stone-200 focus:border-emerald-400 focus:outline-none"
            aria-label="Select world month"
          >
            <option v-for="month in WORLD_MONTH_CATALOG" :key="month.key" :value="month.ordinal">
              {{ month.ordinal }}. {{ month.displayName }}
            </option>
          </select>
        </div>

        <div class="mt-6 grid grid-cols-7 gap-1.5 text-center sm:gap-2">
          <div
            v-for="weekday in WORLD_WEEKDAY_CATALOG"
            :key="weekday.key"
            class="px-1 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-stone-500 sm:text-xs"
          >
            {{ weekday.displayName }}
          </div>
          <div
            v-for="day in monthDays"
            :key="day"
            class="flex aspect-square min-h-10 items-center justify-center rounded-xl border text-sm transition sm:min-h-14"
            :class="
              isCurrentDay(day)
                ? 'border-emerald-300 bg-emerald-300 text-emerald-950 shadow-lg shadow-emerald-950/60'
                : 'border-emerald-950/80 bg-black/20 text-stone-300 hover:border-emerald-800 hover:bg-emerald-950/30'
            "
          >
            {{ day }}
          </div>
        </div>

        <div class="mt-5 grid grid-cols-4 gap-2 text-center text-xs text-stone-500">
          <span class="rounded-xl border border-emerald-950 bg-black/20 px-2 py-2">Opening</span>
          <span class="rounded-xl border border-emerald-950 bg-black/20 px-2 py-2">Rising</span>
          <span class="rounded-xl border border-emerald-950 bg-black/20 px-2 py-2">Crest</span>
          <span class="rounded-xl border border-emerald-950 bg-black/20 px-2 py-2">Turning</span>
        </div>
      </article>

      <article class="rounded-[2rem] border border-emerald-950 bg-[#0a1412] p-5 lg:p-6">
        <p class="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">The year</p>
        <h2 class="mt-2 text-2xl font-semibold text-white">Five ecological seasons</h2>
        <div class="mt-5 space-y-3">
          <div
            v-for="season in monthsBySeason"
            :key="season.key"
            class="rounded-2xl border p-4"
            :class="seasonAccent(season.key)"
          >
            <div class="flex items-center justify-between gap-3">
              <p class="font-semibold">{{ season.displayName }}</p>
              <span class="text-xs opacity-60">{{ season.months.length }} month(s)</span>
            </div>
            <p class="mt-1 text-xs leading-5 opacity-70">{{ season.summary }}</p>
            <div class="mt-3 flex flex-wrap gap-2">
              <button
                v-for="month in season.months"
                :key="month.key"
                type="button"
                class="rounded-full border border-current/20 px-3 py-1 text-xs transition hover:bg-white/10"
                :class="month.ordinal === currentMonthOrdinal ? 'bg-white/15 font-semibold' : ''"
                @click="selectedMonthOrdinal = month.ordinal"
              >
                {{ month.displayName }}
              </button>
            </div>
          </div>
        </div>

        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <div class="rounded-2xl border border-stone-700 bg-black/20 p-4">
            <p class="text-sm font-semibold text-stone-200">The Between Day</p>
            <p class="mt-1 text-xs leading-5 text-stone-500">Leap Day, placed before Sol.</p>
          </div>
          <div class="rounded-2xl border border-stone-700 bg-black/20 p-4">
            <p class="text-sm font-semibold text-stone-200">Day of Returning Paths</p>
            <p class="mt-1 text-xs leading-5 text-stone-500">Year Day, placed after Stillara.</p>
          </div>
        </div>
      </article>
    </div>

    <article class="rounded-[2rem] border border-emerald-950 bg-[#0a1412] p-5 lg:p-6">
      <p class="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">First Reach</p>
      <div class="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 class="text-2xl font-semibold text-white">How the season lives locally</h2>
          <p class="mt-2 max-w-3xl text-sm leading-6 text-stone-400">
            The shared season changes ecology slowly. Current weather still decides the immediate
            field conditions of each expedition event.
          </p>
        </div>
        <span
          v-if="calendar"
          class="rounded-full border border-emerald-900 px-3 py-1 text-xs text-emerald-300"
        >
          {{ calendar.seasonDisplayName }} expressions
        </span>
      </div>

      <div class="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <section
          v-for="expression in regionSeasons"
          :key="expression.expressionKey"
          class="rounded-3xl border border-emerald-950 bg-[linear-gradient(145deg,rgba(6,24,20,0.9),rgba(4,10,9,0.95))] p-5"
          :data-location-key="expression.locationKey"
          data-testid="world-region-season"
        >
          <p class="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-emerald-500">
            {{ expression.locationKind === 'settlement' ? 'Settlement' : 'Field region' }}
          </p>
          <h3 class="mt-2 text-lg font-semibold text-white">
            {{ expression.locationDisplayName }}
          </h3>
          <p class="mt-1 text-sm font-medium text-emerald-300">{{ expression.displayName }}</p>
          <p class="mt-3 text-sm leading-6 text-stone-400">{{ expression.summary }}</p>

          <div class="mt-4 grid grid-cols-2 gap-2 text-xs text-stone-500">
            <span class="rounded-xl border border-emerald-950 bg-black/20 px-3 py-2">
              warmth {{ signedModifier(expression.temperatureModifierMilli) }}
            </span>
            <span class="rounded-xl border border-emerald-950 bg-black/20 px-3 py-2">
              moisture {{ signedModifier(expression.moistureModifierMilli) }}
            </span>
            <span class="rounded-xl border border-emerald-950 bg-black/20 px-3 py-2">
              wind {{ signedModifier(expression.windModifierMilli) }}
            </span>
            <span class="rounded-xl border border-emerald-950 bg-black/20 px-3 py-2">
              activity {{ signedModifier(expression.biologicalActivityModifierMilli) }}
            </span>
          </div>

          <p class="mt-4 border-t border-emerald-950 pt-4 text-xs leading-5 text-stone-600">
            {{ expression.lockedContinuation }}
          </p>
        </section>
      </div>
    </article>
  </section>
</template>
