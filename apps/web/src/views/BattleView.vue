<script setup lang="ts">
import { computed } from 'vue';

import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const session = useSpacetimeSessionStore();

const partnerEligible = computed(
  () =>
    session.activePartner?.stage === 'Rookie' &&
    ['species.cinderlyn', 'species.mirebit'].includes(session.activePartner.speciesKey),
);
const latestBattle = computed(() => session.practiceBattles[0] ?? null);
const practiceEncounter = computed(() => session.practiceEncounters[0] ?? null);
const latestEvents = computed(() => {
  const battle = latestBattle.value;
  if (!battle) return [];
  return session.practiceBattleEvents
    .filter((event) => event.battleId === battle.id)
    .sort((left, right) => left.sequence - right.sequence);
});

function techniqueName(key: unknown): string {
  if (typeof key !== 'string') return 'Technique';
  return key
    .split('.')
    .at(-1)!
    .split('_')
    .map((part) => `${part.slice(0, 1).toUpperCase()}${part.slice(1)}`)
    .join(' ');
}

function eventText(eventJson: string): string {
  let event: Record<string, unknown>;
  try {
    event = JSON.parse(eventJson) as Record<string, unknown>;
  } catch {
    return 'A replay event could not be read.';
  }
  switch (event.kind) {
    case 'battle_started':
      return 'Practice calibration started.';
    case 'round_started':
      return `Round ${String(event.round)} began.`;
    case 'technique_used':
      return `${techniqueName(event.techniqueKey)} was used${event.hit === false ? ' and missed' : ''}.`;
    case 'damage_applied':
      return `${String(event.mitigatedDamage)} damage resolved; ${String(event.barrierAbsorbed)} absorbed by barrier.`;
    case 'barrier_changed':
      return `Barrier changed from ${String(event.before)} to ${String(event.after)}.`;
    case 'energy_changed':
      return `Energy changed from ${String(event.before)} to ${String(event.after)}.`;
    case 'status_changed':
      return `${techniqueName(event.statusKey)} was ${String(event.change)}.`;
    case 'combatant_waited':
      return 'A combatant waited because no technique was legal.';
    case 'battle_finished':
      return event.winnerSide === null
        ? 'Practice ended at the round limit.'
        : `${event.winnerSide === 'player' ? 'Your partner' : 'The training droid'} won the practice battle.`;
    default:
      return 'A combat event was recorded.';
  }
}

function resultLabel(): string {
  const battle = latestBattle.value;
  if (!battle) return '';
  if (battle.winnerSide === 'player') return 'Practice complete — victory';
  if (battle.winnerSide === 'opponent') return 'Practice complete — training loss';
  return 'Practice complete — round limit';
}
</script>

<template>
  <section aria-labelledby="battle-heading">
    <p class="text-sm font-semibold text-cyan-700">Server-authoritative practice</p>
    <h1 id="battle-heading" class="mt-2 text-3xl font-semibold tracking-tight">Battle</h1>
    <p class="mt-3 max-w-3xl leading-7 text-stone-600">
      Run a safe Signal Calibration duel. Practice battles grant no rewards and do not change your
      partner's care or permanent health.
    </p>

    <div class="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <article class="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">Training</p>
        <h2 class="mt-2 text-xl font-semibold">
          {{ practiceEncounter?.displayName ?? 'Practice unavailable' }}
        </h2>
        <p class="mt-2 text-sm leading-6 text-stone-600">
          {{
            practiceEncounter?.summary ??
            'No caller-scoped practice encounter is currently available for this partner.'
          }}
        </p>

        <div v-if="session.activePartner" class="mt-5 rounded-2xl bg-stone-50 p-4 text-sm">
          <p class="font-semibold">
            {{ session.activePartner.speciesKey.replace('species.', '') }}
          </p>
          <p class="mt-1 text-stone-600">Stage: {{ session.activePartner.stage }}</p>
        </div>
        <p v-else class="mt-5 rounded-2xl bg-stone-50 p-4 text-sm text-stone-600">
          An active partner is required.
        </p>

        <button
          type="button"
          class="mt-5 w-full rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
          :disabled="
            !session.isReady ||
            !partnerEligible ||
            !practiceEncounter ||
            session.practiceBattleCommandPending
          "
          data-testid="start-practice-battle"
          @click="practiceEncounter && session.startPracticeBattle(practiceEncounter.encounterKey)"
        >
          {{
            session.practiceBattleCommandPending ? 'Resolving practice…' : 'Start practice battle'
          }}
        </button>
        <p v-if="!partnerEligible" class="mt-3 text-xs leading-5 text-stone-500">
          Signal Calibration currently supports active Rookie Cinderlyn and Mirebit partners.
        </p>
      </article>

      <article class="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <template v-if="latestBattle">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Latest replay
              </p>
              <h2 class="mt-2 text-xl font-semibold" data-testid="practice-battle-result">
                {{ resultLabel() }}
              </h2>
            </div>
            <span class="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
              {{ latestBattle.roundsCompleted }} rounds
            </span>
          </div>

          <div class="mt-5 grid gap-3 sm:grid-cols-2">
            <div class="rounded-2xl border border-stone-200 p-4">
              <p class="font-semibold">{{ latestBattle.playerDisplayName }}</p>
              <p class="mt-1 text-sm text-stone-600">
                HP {{ latestBattle.playerFinalHealth }} / {{ latestBattle.playerMaximumHealth }}
              </p>
              <p class="mt-1 text-xs text-stone-500">
                Energy {{ latestBattle.playerFinalEnergy }} · Barrier
                {{ latestBattle.playerFinalBarrier }}
              </p>
            </div>
            <div class="rounded-2xl border border-stone-200 p-4">
              <p class="font-semibold">{{ latestBattle.opponentDisplayName }}</p>
              <p class="mt-1 text-sm text-stone-600">
                HP {{ latestBattle.opponentFinalHealth }} / {{ latestBattle.opponentMaximumHealth }}
              </p>
              <p class="mt-1 text-xs text-stone-500">
                Energy {{ latestBattle.opponentFinalEnergy }} · Barrier
                {{ latestBattle.opponentFinalBarrier }}
              </p>
            </div>
          </div>

          <ol
            class="mt-6 max-h-[28rem] space-y-2 overflow-y-auto"
            data-testid="practice-battle-replay"
          >
            <li
              v-for="event in latestEvents"
              :key="event.id"
              class="rounded-xl bg-stone-50 px-4 py-3 text-sm leading-6 text-stone-700"
            >
              <span class="mr-2 font-mono text-xs text-stone-400">{{ event.sequence + 1 }}</span>
              {{ eventText(event.eventJson) }}
            </li>
          </ol>
        </template>
        <div v-else class="grid min-h-72 place-items-center text-center">
          <div>
            <p class="font-semibold">No practice replay yet</p>
            <p class="mt-2 max-w-md text-sm leading-6 text-stone-600">
              Complete Signal Calibration to create an immutable result and ordered event replay.
            </p>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
