<script setup lang="ts">
import { computed, inject } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';

import { webEnvironmentKey } from '../config/environment';
import ConnectionBanner from '../components/system/ConnectionBanner.vue';
import FatalErrorState from '../components/system/FatalErrorState.vue';
import LoadingState from '../components/system/LoadingState.vue';
import { primaryRoutes } from '../router';
import { useAuthSessionStore } from '../stores/auth-session';
import { useSystemStatusStore } from '../stores/system-status';
import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const systemStatus = useSystemStatusStore();
const session = useSpacetimeSessionStore();
const auth = useAuthSessionStore();
const route = useRoute();
const environment = inject(webEnvironmentKey);
if (!environment) {
  throw new Error('Web environment was not provided');
}

const shortLabels: Record<(typeof primaryRoutes)[number]['name'], string> = {
  habitat: 'Home',
  partners: 'Partners',
  expeditions: 'Explore',
  dungeons: 'Dungeons',
  calendar: 'Calendar',
  battle: 'Battle',
  journal: 'Journal',
};

const isHabitatRoute = computed(() => route.name === 'habitat');
const isBattleReplayRoute = computed(() => route.name === 'battle-replay');
const isJournalRoute = computed(() => route.name === 'journal');
const isCalendarRoute = computed(() => route.name === 'calendar');
const isDungeonRoute = computed(() => route.name === 'dungeons');
const isAuthRoute = computed(() => route.name === 'login' || route.name === 'auth-callback');
const isDarkRoute = computed(
  () =>
    isHabitatRoute.value ||
    isBattleReplayRoute.value ||
    isJournalRoute.value ||
    isCalendarRoute.value ||
    isDungeonRoute.value,
);

async function signOut(): Promise<void> {
  session.disconnect();
  await auth.signOut();
}
</script>

<template>
  <div
    class="min-h-dvh transition-colors"
    :class="isDarkRoute ? 'bg-[#07100f] text-stone-100' : 'bg-stone-100 text-stone-900'"
  >
    <a
      href="#main-content"
      class="sr-only z-50 rounded bg-cyan-700 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
    >
      Skip to content
    </a>

    <div
      class="mx-auto grid min-h-dvh"
      :class="
        isBattleReplayRoute || isAuthRoute
          ? 'max-w-none lg:grid-cols-1'
          : 'max-w-[1900px] lg:grid-cols-[15rem_1fr]'
      "
    >
      <aside
        v-if="!isBattleReplayRoute && !isAuthRoute"
        class="hidden border-r border-emerald-950/80 bg-[radial-gradient(circle_at_top,#153025_0%,#090f0e_42%,#050908_100%)] px-5 py-7 text-stone-100 lg:flex lg:flex-col"
        aria-label="Primary navigation"
        data-testid="desktop-primary-navigation"
      >
        <div class="mb-10">
          <p class="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">
            Digital Realms
          </p>
          <p class="mt-2 text-sm text-stone-400">Living world console</p>
        </div>

        <nav class="space-y-2">
          <RouterLink
            v-for="item in primaryRoutes"
            :key="item.name"
            :to="item.path"
            class="block rounded-xl border border-transparent px-4 py-3 text-sm font-medium text-stone-300 transition hover:border-emerald-900 hover:bg-emerald-950/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
            active-class="border-emerald-800/80 bg-emerald-950/70 text-emerald-200 shadow-[inset_0_0_18px_rgba(52,211,153,0.06)]"
          >
            {{ item.label }}
          </RouterLink>
        </nav>

        <div
          class="mt-auto rounded-2xl border border-emerald-950 bg-black/20 p-4 text-xs leading-5 text-stone-500"
        >
          Habitat state, care actions, and equipment are synchronized through authoritative
          SpaceTimeDB projections.
        </div>
      </aside>

      <div class="min-w-0" :class="isBattleReplayRoute ? 'pb-0' : 'pb-24 lg:pb-0'">
        <ConnectionBanner />
        <header
          v-if="!isBattleReplayRoute && !isAuthRoute"
          class="border-b px-5 py-4 backdrop-blur lg:px-8"
          :class="
            isHabitatRoute || isJournalRoute || isCalendarRoute || isDungeonRoute
              ? 'border-emerald-950/80 bg-[#091311]/90'
              : 'border-stone-200 bg-white/90'
          "
        >
          <div
            class="mx-auto flex items-center justify-between gap-4"
            :class="
              isHabitatRoute || isJournalRoute || isCalendarRoute || isDungeonRoute
                ? 'max-w-[1450px]'
                : 'max-w-6xl'
            "
          >
            <div>
              <p
                class="text-xs font-semibold uppercase tracking-[0.2em] lg:hidden"
                :class="
                  isHabitatRoute || isJournalRoute || isCalendarRoute || isDungeonRoute
                    ? 'text-emerald-300'
                    : 'text-cyan-700'
                "
              >
                Digital Realms
              </p>
              <p
                :class="
                  isHabitatRoute || isJournalRoute || isCalendarRoute || isDungeonRoute
                    ? 'text-sm text-stone-400'
                    : 'text-sm text-stone-500'
                "
              >
                {{
                  isHabitatRoute
                    ? 'Personal terrarium'
                    : isJournalRoute
                      ? 'Field archive'
                      : isCalendarRoute
                        ? 'Shared world time'
                        : isDungeonRoute
                          ? 'Regional dungeon network'
                          : 'First Pulse'
                }}
                ·
                {{ environment.name }}
              </p>
            </div>
            <div class="flex items-center gap-2">
              <RouterLink
                v-if="session.worldCalendar"
                to="/calendar"
                class="hidden rounded-full border px-3 py-1.5 text-xs transition hover:-translate-y-0.5 sm:block"
                :class="
                  isHabitatRoute || isJournalRoute || isCalendarRoute || isDungeonRoute
                    ? 'border-emerald-900/80 bg-emerald-950/40 text-emerald-200'
                    : 'border-stone-200 bg-stone-50 text-stone-600'
                "
              >
                {{ session.worldCalendar.displayName }} ·
                {{ session.worldCalendar.seasonDisplayName }}
              </RouterLink>
              <div
                v-else
                class="rounded-full border px-3 py-1.5 text-xs"
                :class="
                  isHabitatRoute || isJournalRoute || isCalendarRoute || isDungeonRoute
                    ? 'border-emerald-900/80 bg-emerald-950/40 text-emerald-200'
                    : 'border-stone-200 bg-stone-50 text-stone-600'
                "
              >
                Server-authoritative
              </div>
              <RouterLink
                v-if="session.player"
                to="/profile"
                class="rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:-translate-y-0.5"
                :class="
                  isHabitatRoute || isJournalRoute || isCalendarRoute || isDungeonRoute
                    ? 'border-emerald-800 bg-emerald-950/50 text-emerald-100'
                    : 'border-stone-300 bg-white text-stone-700'
                "
                data-testid="profile-link"
              >
                {{ session.player.displayName }}
              </RouterLink>
              <button
                v-if="auth.isAuthenticated"
                type="button"
                class="rounded-full border border-stone-300 px-3 py-1.5 text-xs text-stone-500 transition hover:border-stone-400 hover:text-stone-800"
                data-testid="sign-out"
                @click="signOut"
              >
                Sign out
              </button>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          class="mx-auto"
          :class="
            isBattleReplayRoute
              ? 'w-full max-w-none p-0'
              : isHabitatRoute || isJournalRoute || isCalendarRoute || isDungeonRoute
                ? 'max-w-[1450px] px-3 py-4 lg:px-5 lg:py-5'
                : 'max-w-6xl px-5 py-8 lg:px-8 lg:py-10'
          "
          tabindex="-1"
        >
          <FatalErrorState v-if="systemStatus.state === 'fatal-error'" />
          <LoadingState v-else-if="systemStatus.state === 'initializing'" />
          <RouterView v-else />
        </main>
      </div>
    </div>

    <nav
      v-if="!isBattleReplayRoute && !isAuthRoute && systemStatus.state !== 'unauthenticated'"
      class="fixed inset-x-0 bottom-0 z-40 grid grid-cols-7 border-t px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_rgba(0,0,0,0.16)] backdrop-blur lg:hidden"
      :class="
        isHabitatRoute || isJournalRoute || isCalendarRoute || isDungeonRoute
          ? 'border-emerald-950 bg-[#091311]/95'
          : 'border-stone-200 bg-white/95'
      "
      aria-label="Primary navigation"
      data-testid="mobile-primary-navigation"
    >
      <RouterLink
        v-for="item in primaryRoutes"
        :key="item.name"
        :to="item.path"
        class="rounded-lg px-1 py-2 text-center text-[0.68rem] font-medium text-stone-500 focus-visible:outline-2 focus-visible:outline-emerald-500"
        :active-class="
          isHabitatRoute || isJournalRoute || isCalendarRoute || isDungeonRoute
            ? 'bg-emerald-950/80 text-emerald-200'
            : 'bg-cyan-50 text-cyan-800'
        "
      >
        {{ shortLabels[item.name] }}
      </RouterLink>
    </nav>
  </div>
</template>
