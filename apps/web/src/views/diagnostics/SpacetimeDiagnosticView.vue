<script setup lang="ts">
import { computed, inject } from 'vue';
import { RouterLink } from 'vue-router';

import { webEnvironmentKey } from '../../config/environment';
import { useSpacetimeSessionStore } from '../../stores/spacetime-session';

const environment = inject(webEnvironmentKey);
if (!environment) {
  throw new Error('Web environment was not provided');
}

const diagnostics = useSpacetimeSessionStore();
const shortIdentity = computed(() =>
  diagnostics.identity ? `${diagnostics.identity.slice(0, 12)}…` : 'Not assigned',
);
</script>

<template>
  <section aria-labelledby="spacetime-diagnostic-heading">
    <p class="text-sm font-semibold text-cyan-700">Development-only integration surface</p>
    <h1 id="spacetime-diagnostic-heading" class="mt-2 text-3xl font-semibold tracking-tight">
      SpaceTimeDB diagnostic
    </h1>
    <p class="mt-3 max-w-3xl leading-7 text-stone-600">
      This route verifies the generated client, a narrow module-info subscription, schema
      compatibility, and one explicitly requested reducer call. It is not part of production
      navigation.
    </p>

    <dl class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div class="rounded-2xl border border-stone-200 bg-white p-5">
        <dt class="text-xs font-semibold uppercase tracking-wider text-stone-500">Connection</dt>
        <dd class="mt-2 font-mono text-sm" data-testid="diagnostic-state">
          {{ diagnostics.state }}
        </dd>
      </div>
      <div class="rounded-2xl border border-stone-200 bg-white p-5">
        <dt class="text-xs font-semibold uppercase tracking-wider text-stone-500">Server</dt>
        <dd class="mt-2 break-all font-mono text-sm">{{ environment.spacetimeServerUrl }}</dd>
      </div>
      <div class="rounded-2xl border border-stone-200 bg-white p-5">
        <dt class="text-xs font-semibold uppercase tracking-wider text-stone-500">Database</dt>
        <dd class="mt-2 break-all font-mono text-sm">{{ environment.spacetimeDatabase }}</dd>
      </div>
      <div class="rounded-2xl border border-stone-200 bg-white p-5">
        <dt class="text-xs font-semibold uppercase tracking-wider text-stone-500">Identity</dt>
        <dd class="mt-2 font-mono text-sm" data-testid="identity">{{ shortIdentity }}</dd>
      </div>
      <div class="rounded-2xl border border-stone-200 bg-white p-5">
        <dt class="text-xs font-semibold uppercase tracking-wider text-stone-500">Module</dt>
        <dd class="mt-2 font-mono text-sm" data-testid="module-name">
          {{ diagnostics.moduleInfo?.moduleName ?? 'Waiting…' }}
        </dd>
        <dd class="mt-1 text-sm text-stone-500">
          {{ diagnostics.moduleInfo?.moduleVersion ?? 'No version yet' }}
        </dd>
      </div>
      <div class="rounded-2xl border border-stone-200 bg-white p-5">
        <dt class="text-xs font-semibold uppercase tracking-wider text-stone-500">Schema</dt>
        <dd class="mt-2 font-mono text-sm" data-testid="schema-version">
          {{ diagnostics.moduleInfo?.schemaVersion ?? 'Waiting…' }}
        </dd>
      </div>
      <div class="rounded-2xl border border-stone-200 bg-white p-5">
        <dt class="text-xs font-semibold uppercase tracking-wider text-stone-500">Player ID</dt>
        <dd class="mt-2 break-all font-mono text-sm" data-testid="player-id">
          {{ diagnostics.player?.playerId ?? 'Not registered' }}
        </dd>
      </div>
      <div class="rounded-2xl border border-stone-200 bg-white p-5">
        <dt class="text-xs font-semibold uppercase tracking-wider text-stone-500">Username</dt>
        <dd class="mt-2 font-mono text-sm" data-testid="player-username">
          {{ diagnostics.player?.username ?? 'Not registered' }}
        </dd>
      </div>
      <div class="rounded-2xl border border-stone-200 bg-white p-5">
        <dt class="text-xs font-semibold uppercase tracking-wider text-stone-500">Owned Eggs</dt>
        <dd class="mt-2 font-mono text-sm" data-testid="egg-count">
          {{ diagnostics.eggs.length }}
        </dd>
        <dd class="mt-1 break-all font-mono text-xs text-stone-500" data-testid="diagnostic-egg-id">
          {{ diagnostics.eggs[0]?.eggId ?? 'No Egg' }}
        </dd>
      </div>
      <div class="rounded-2xl border border-stone-200 bg-white p-5">
        <dt class="text-xs font-semibold uppercase tracking-wider text-stone-500">
          Active partner
        </dt>
        <dd class="mt-2 break-all font-mono text-sm" data-testid="active-partner-id">
          {{ diagnostics.activePartner?.petId ?? 'No partner' }}
        </dd>
        <dd class="mt-1 font-mono text-xs text-stone-500" data-testid="active-partner-species">
          {{ diagnostics.activePartner?.speciesKey ?? 'No species' }}
        </dd>
      </div>
    </dl>

    <div
      v-if="diagnostics.message"
      class="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
      role="status"
      data-testid="diagnostic-message"
    >
      {{ diagnostics.message }}
    </div>

    <div class="mt-8 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
      <div class="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p class="text-sm font-semibold text-stone-700">Observed reducer state</p>
          <p class="mt-2 text-4xl font-semibold" data-testid="ping-count">
            {{ diagnostics.moduleInfo?.pingCount ?? 0 }}
          </p>
          <p
            class="mt-2 break-all font-mono text-xs text-stone-500"
            data-testid="last-ping-request-id"
          >
            {{ diagnostics.moduleInfo?.lastPingRequestId || 'No diagnostic ping observed' }}
          </p>
        </div>
        <button
          type="button"
          class="rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
          :disabled="!diagnostics.isReady || diagnostics.isPinging"
          @click="() => diagnostics.sendPing()"
        >
          {{ diagnostics.isPinging ? 'Waiting for subscription…' : 'Send diagnostic ping' }}
        </button>
      </div>
    </div>

    <div class="mt-8 rounded-3xl border border-cyan-200 bg-cyan-50 p-6 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-5">
        <div>
          <p class="text-sm font-semibold text-cyan-950">Replay presentation laboratory</p>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-cyan-900/75">
            Open three deterministic team-battle fixtures covering 1v1, 2v2, and 4v4 open rosters,
            including teams that combine Pulseglass and Underbloom partners, projectiles, support,
            terrain, collisions, mobile layout, and both replay perspectives.
          </p>
        </div>
        <RouterLink
          to="/__diagnostics/replays"
          class="rounded-xl bg-cyan-950 px-4 py-2.5 text-sm font-semibold text-white no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
        >
          Open Replay Test Lab
        </RouterLink>
      </div>
    </div>
  </section>
</template>
