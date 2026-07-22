<script setup lang="ts">
import { inject } from 'vue';
import { RouterLink, RouterView } from 'vue-router';

import { webEnvironmentKey } from '../config/environment';
import ConnectionBanner from '../components/system/ConnectionBanner.vue';
import FatalErrorState from '../components/system/FatalErrorState.vue';
import LoadingState from '../components/system/LoadingState.vue';
import UnauthenticatedState from '../components/system/UnauthenticatedState.vue';
import { primaryRoutes } from '../router';
import { useSystemStatusStore } from '../stores/system-status';

const systemStatus = useSystemStatusStore();
const environment = inject(webEnvironmentKey);
if (!environment) {
  throw new Error('Web environment was not provided');
}

const shortLabels: Record<(typeof primaryRoutes)[number]['name'], string> = {
  habitat: 'Home',
  partners: 'Partners',
  expeditions: 'Explore',
  battle: 'Battle',
  journal: 'Journal',
};
</script>

<template>
  <div class="min-h-dvh bg-stone-100 text-stone-900">
    <a
      href="#main-content"
      class="sr-only z-50 rounded bg-cyan-700 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
    >
      Skip to content
    </a>

    <div class="mx-auto grid min-h-dvh max-w-[1600px] lg:grid-cols-[17rem_1fr]">
      <aside
        class="hidden border-r border-stone-200 bg-stone-950 px-5 py-7 text-stone-100 lg:flex lg:flex-col"
        aria-label="Primary navigation"
        data-testid="desktop-primary-navigation"
      >
        <div class="mb-10">
          <p class="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">
            Digital Realms
          </p>
          <p class="mt-2 text-sm text-stone-400">Partner signal console</p>
        </div>

        <nav class="space-y-2">
          <RouterLink
            v-for="item in primaryRoutes"
            :key="item.name"
            :to="item.path"
            class="block rounded-xl px-4 py-3 text-sm font-medium text-stone-300 transition hover:bg-stone-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            active-class="bg-stone-800 text-cyan-200"
          >
            {{ item.label }}
          </RouterLink>
        </nav>

        <div
          class="mt-auto rounded-2xl border border-stone-800 bg-stone-900 p-4 text-xs leading-5 text-stone-400"
        >
          Foundation shell only. Authoritative partner data will arrive through scoped SpaceTimeDB
          subscriptions.
        </div>
      </aside>

      <div class="min-w-0 pb-24 lg:pb-0">
        <ConnectionBanner />
        <header class="border-b border-stone-200 bg-white/90 px-5 py-4 backdrop-blur lg:px-8">
          <div class="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700 lg:hidden">
                Digital Realms
              </p>
              <p class="text-sm text-stone-500">First Pulse {{ environment.name }} environment</p>
            </div>
            <div
              class="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-600"
            >
              Offline-safe shell
            </div>
          </div>
        </header>

        <main id="main-content" class="mx-auto max-w-6xl px-5 py-8 lg:px-8 lg:py-10" tabindex="-1">
          <FatalErrorState v-if="systemStatus.state === 'fatal-error'" />
          <LoadingState v-else-if="systemStatus.state === 'initializing'" />
          <UnauthenticatedState v-else-if="systemStatus.state === 'unauthenticated'" />
          <RouterView v-else />
        </main>
      </div>
    </div>

    <nav
      class="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-stone-200 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] backdrop-blur lg:hidden"
      aria-label="Primary navigation"
      data-testid="mobile-primary-navigation"
    >
      <RouterLink
        v-for="item in primaryRoutes"
        :key="item.name"
        :to="item.path"
        class="rounded-lg px-1 py-2 text-center text-[0.68rem] font-medium text-stone-500 focus-visible:outline-2 focus-visible:outline-cyan-700"
        active-class="bg-cyan-50 text-cyan-800"
      >
        {{ shortLabels[item.name] }}
      </RouterLink>
    </nav>
  </div>
</template>
