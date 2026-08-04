<script setup lang="ts">
import type { TeamBattleSide } from '@digital-realms/contracts';
import { computed, shallowRef, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

import { useBattleReplayPreferences } from '../features/battle-replay/accessibility/use-battle-replay-preferences';
import { useTeamBattleAudioDirector } from '../features/battle-replay/audio/team-battle-audio-director';
import { useBattlePlayback } from '../features/battle-replay/director/use-battle-playback';
import {
  loadBattleSprite,
  type BattleSpritePresentation,
} from '../features/battle-replay/presentation/sprite-catalog';
import { buildTeamBattleReplayTimeline } from '../features/battle-replay/team/team-battle-director';
import TeamBattleStage from '../features/battle-replay/team/TeamBattleStage.vue';
import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const route = useRoute();
const session = useSpacetimeSessionStore();
const { preferences, reducedMotion } = useBattleReplayPreferences();

function routeParam(value: unknown): string {
  return Array.isArray(value) ? String(value[0] ?? '') : String(value ?? '');
}

const battleId = computed(() => routeParam(route.params.battleId));
const battle = computed(
  () => session.teamBattles.find((candidate) => candidate.id === battleId.value) ?? null,
);
const combatants = computed(() =>
  session.teamBattleCombatants
    .filter((combatant) => combatant.battleId === battleId.value)
    .sort(
      (left, right) =>
        left.side.localeCompare(right.side) ||
        left.ordinal - right.ordinal ||
        left.combatantId.localeCompare(right.combatantId),
    ),
);
const storedEvents = computed(() =>
  session.teamBattleEvents
    .filter((event) => event.battleId === battleId.value)
    .sort((left, right) => left.sequence - right.sequence),
);
const ownSide = computed<TeamBattleSide>(() => {
  const current = battle.value;
  const playerId = session.player?.playerId;
  if (!current || !playerId) return 'alpha';
  return current.betaController === 'player' && current.betaOwnerId === playerId ? 'beta' : 'alpha';
});
const replayReady = computed(
  () =>
    battle.value !== null &&
    storedEvents.value.length >= battle.value.eventCount &&
    combatants.value.length >= battle.value.alphaCombatantCount + battle.value.betaCombatantCount,
);
const timeline = computed(() =>
  battle.value && replayReady.value
    ? buildTeamBattleReplayTimeline(
        battle.value,
        combatants.value,
        storedEvents.value,
        ownSide.value,
      )
    : null,
);
const beats = computed(() => timeline.value?.beats ?? Object.freeze([]));
const playback = useBattlePlayback(beats);
const currentBeat = computed(() => playback.currentBeat.value);
const audioDirector = useTeamBattleAudioDirector(currentBeat, playback.playing, preferences);

const sprites = shallowRef<Readonly<Record<string, BattleSpritePresentation>>>(Object.freeze({}));
let spriteLoadGeneration = 0;

watch(
  combatants,
  async (currentCombatants) => {
    const generation = ++spriteLoadGeneration;
    const loaded = await Promise.all(
      currentCombatants.map(
        async (combatant) =>
          [
            combatant.combatantId,
            await loadBattleSprite(
              combatant.speciesKey,
              combatant.displayName,
              combatant.side === ownSide.value ? 'player' : 'opponent',
            ),
          ] as const,
      ),
    );
    if (generation !== spriteLoadGeneration) return;
    sprites.value = Object.freeze(Object.fromEntries(loaded));
  },
  { immediate: true },
);

const allSpritesReady = computed(
  () =>
    combatants.value.length > 0 &&
    combatants.value.every((combatant) => sprites.value[combatant.combatantId]),
);
const resultTitle = computed(() => {
  const analysis = timeline.value?.analysis;
  if (!analysis) return '';
  if (analysis.outcome === 'victory') return 'Team victory';
  if (analysis.outcome === 'defeat') return 'Team defeat';
  return 'Team battle complete';
});

async function togglePlayback(): Promise<void> {
  playback.toggle();
  if (playback.playing.value) await audioDirector.activate();
}

async function restartPlayback(): Promise<void> {
  playback.restart();
  await audioDirector.activate();
}
</script>

<template>
  <div
    class="team-replay-page"
    :class="{ 'team-replay-page--high-contrast': preferences.highContrast }"
  >
    <header class="team-replay-header">
      <RouterLink to="/battle">← Battle Hub</RouterLink>
      <div>
        <p>Team Battle Director</p>
        <h1>{{ battle?.encounterDisplayName ?? 'Team replay' }}</h1>
      </div>
      <span v-if="battle">{{ battle.mode === 'pvp' ? 'Player battle' : 'Team practice' }}</span>
    </header>

    <main v-if="!battle" class="team-replay-empty">
      <p>Replay unavailable</p>
      <h2>The requested team battle is not in your current projection.</h2>
      <RouterLink to="/battle">Return to Battle Hub</RouterLink>
    </main>

    <main
      v-else-if="!replayReady || !timeline || !currentBeat || !allSpritesReady"
      class="team-replay-empty"
    >
      <div class="team-replay-loader" aria-hidden="true" />
      <p>Assembling team timeline</p>
      <h2>Preparing {{ battle.alphaCombatantCount }}v{{ battle.betaCombatantCount }} replay…</h2>
      <span>{{ storedEvents.length }} / {{ battle.eventCount }} events</span>
    </main>

    <main v-else class="team-replay-content">
      <TeamBattleStage
        :beat="currentBeat"
        :battlefield="timeline.battlefield"
        :obstacles="currentBeat.stateAfter.obstacles"
        :own-side="ownSide"
        :own-tactic="timeline.tacticKeys[ownSide]"
        :opponent-tactic="timeline.tacticKeys[ownSide === 'alpha' ? 'beta' : 'alpha']"
        :winner-side="battle.winnerSide"
        :sprites="sprites"
        :reduced-motion="reducedMotion"
        :playback-progress="playback.segmentProgress.value"
        :playback-tick="playback.currentTick.value"
        :segment-duration-ms="playback.currentSegment.value.durationMs"
        :playing="playback.playing.value"
        :speed="playback.speed.value"
      />

      <section class="team-replay-controls" aria-label="Team replay controls">
        <div class="team-replay-progress">
          <span :style="{ width: `${playback.progress.value * 100}%` }" />
        </div>
        <div>
          <button
            type="button"
            :disabled="playback.currentIndex.value === 0"
            @click="playback.previous"
          >
            Previous
          </button>
          <button type="button" class="team-replay-controls__primary" @click="togglePlayback">
            {{ playback.finished.value ? 'Replay' : playback.playing.value ? 'Pause' : 'Play' }}
          </button>
          <button type="button" :disabled="playback.finished.value" @click="playback.next">
            Next
          </button>
          <button
            v-for="option in [1, 1.5, 2] as const"
            :key="option"
            type="button"
            :class="{ 'is-active': playback.speed.value === option }"
            @click="playback.setSpeed(option)"
          >
            {{ option }}×
          </button>
          <button type="button" :disabled="playback.finished.value" @click="playback.skip">
            Skip
          </button>
        </div>
        <p>
          Live event {{ playback.currentIndex.value + 1 }} / {{ beats.length }} · Tick
          {{ Math.floor(playback.currentTick.value) }}
        </p>
      </section>

      <section
        v-if="playback.finished.value"
        class="team-replay-result"
        data-testid="team-post-battle-analysis"
      >
        <div class="team-replay-result__heading">
          <div>
            <p>Battle resolved</p>
            <h2>{{ resultTitle }}</h2>
            <span>{{ timeline.analysis.headline }}</span>
          </div>
          <div>
            <button type="button" @click="restartPlayback">Watch again</button>
            <RouterLink to="/battle">Return to hub</RouterLink>
          </div>
        </div>

        <div class="team-replay-analysis">
          <article
            v-for="reason in timeline.analysis.reasons"
            :key="reason.title"
            :class="{ 'is-favorable': reason.favorable, 'is-unfavorable': !reason.favorable }"
          >
            <small>{{ reason.favorable ? 'advantage' : 'disadvantage' }}</small>
            <h3>{{ reason.title }}</h3>
            <p>{{ reason.detail }}</p>
            <span>{{ reason.evidence }}</span>
          </article>
        </div>
        <p class="team-replay-next">
          <strong>Next team adjustment:</strong> {{ timeline.analysis.nextStep }}
        </p>
      </section>
    </main>
  </div>
</template>

<style scoped>
.team-replay-page {
  min-height: calc(100dvh - 2.5rem);
  background:
    radial-gradient(circle at 50% -10%, rgb(124 58 237 / 0.16), transparent 38%),
    linear-gradient(180deg, #07050d, #030407 72%);
  color: #f5f5f4;
}

.team-replay-header {
  display: grid;
  grid-template-columns: minmax(7rem, 1fr) minmax(0, 2fr) minmax(7rem, 1fr);
  align-items: center;
  gap: 1rem;
  border-bottom: 1px solid rgb(167 139 250 / 0.18);
  padding: 0.9rem clamp(1rem, 3vw, 2.5rem);
  background: rgb(8 5 15 / 0.78);
  backdrop-filter: blur(16px);
}

.team-replay-header > a,
.team-replay-result a,
.team-replay-result button {
  border: 1px solid rgb(196 181 253 / 0.2);
  border-radius: 999px;
  background: rgb(30 20 48 / 0.76);
  padding: 0.5rem 0.8rem;
  color: #ddd6fe;
  font-size: 0.72rem;
  font-weight: 750;
  text-decoration: none;
}

.team-replay-header > div {
  min-width: 0;
  text-align: center;
}

.team-replay-header p,
.team-replay-result__heading p,
.team-replay-empty > p {
  color: #c4b5fd;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.team-replay-header h1 {
  margin-top: 0.15rem;
  overflow: hidden;
  font-size: clamp(0.9rem, 2vw, 1.25rem);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.team-replay-header > span {
  justify-self: end;
  border-radius: 999px;
  background: rgb(76 29 149 / 0.32);
  padding: 0.42rem 0.75rem;
  color: #ddd6fe;
  font-size: 0.68rem;
  font-weight: 700;
}

.team-replay-content {
  display: grid;
  gap: 1rem;
  width: min(100%, 96rem);
  margin-inline: auto;
  padding: clamp(0rem, 1.6vw, 1.25rem);
}

.team-replay-empty {
  display: grid;
  min-height: 70dvh;
  place-content: center;
  justify-items: center;
  gap: 0.75rem;
  padding: 2rem;
  color: #a8b2ae;
  text-align: center;
}

.team-replay-empty h2 {
  max-width: 40rem;
  color: white;
  font-size: clamp(1.3rem, 3vw, 2rem);
}

.team-replay-empty a {
  border-radius: 999px;
  background: #6d28d9;
  padding: 0.65rem 1rem;
  color: white;
  text-decoration: none;
}

.team-replay-loader {
  width: 3.25rem;
  height: 3.25rem;
  border: 3px solid rgb(167 139 250 / 0.14);
  border-top-color: #a78bfa;
  border-radius: 50%;
  animation: team-replay-loader 800ms linear infinite;
}

.team-replay-controls,
.team-replay-result {
  overflow: hidden;
  border: 1px solid rgb(167 139 250 / 0.16);
  border-radius: 1.2rem;
  background: linear-gradient(145deg, rgb(15 10 25 / 0.94), rgb(8 7 14 / 0.9));
  box-shadow: 0 18px 45px rgb(0 0 0 / 0.24);
}

.team-replay-progress {
  height: 0.22rem;
  background: rgb(0 0 0 / 0.48);
}

.team-replay-progress span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #7c3aed, #2dd4bf);
  transition: width 300ms ease;
}

.team-replay-controls > div:nth-child(2) {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.8rem 0.75rem 0.35rem;
}

.team-replay-controls button {
  border: 1px solid rgb(196 181 253 / 0.16);
  border-radius: 0.7rem;
  background: rgb(29 22 43 / 0.88);
  padding: 0.5rem 0.75rem;
  color: #ddd6fe;
  font-size: 0.7rem;
  font-weight: 750;
}

.team-replay-controls button:disabled {
  opacity: 0.34;
}

.team-replay-controls button.is-active,
.team-replay-controls__primary {
  border-color: #8b5cf6;
  background: #5b21b6;
  color: white;
}

.team-replay-controls > p {
  padding-bottom: 0.7rem;
  color: #80778e;
  font-size: 0.64rem;
  text-align: center;
}

.team-replay-result {
  padding: clamp(1rem, 3vw, 1.5rem);
}

.team-replay-result__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.team-replay-result__heading h2 {
  margin-top: 0.2rem;
  font-size: clamp(1.35rem, 3vw, 2rem);
}

.team-replay-result__heading span {
  display: block;
  margin-top: 0.25rem;
  color: #a99fba;
  font-size: 0.78rem;
}

.team-replay-result__heading > div:last-child {
  display: flex;
  gap: 0.5rem;
}

.team-replay-analysis {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
  margin-top: 1.2rem;
}

.team-replay-analysis article {
  border: 1px solid rgb(196 181 253 / 0.14);
  border-radius: 0.9rem;
  background: rgb(15 10 25 / 0.66);
  padding: 0.9rem;
}

.team-replay-analysis article.is-favorable {
  border-color: rgb(45 212 191 / 0.3);
}

.team-replay-analysis article.is-unfavorable {
  border-color: rgb(251 113 133 / 0.3);
}

.team-replay-analysis small {
  color: #837993;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.11em;
  text-transform: uppercase;
}

.team-replay-analysis h3 {
  margin-top: 0.3rem;
  font-size: 0.95rem;
}

.team-replay-analysis p,
.team-replay-analysis span,
.team-replay-next {
  color: #a99fba;
  font-size: 0.72rem;
  line-height: 1.5;
}

.team-replay-analysis p {
  margin-top: 0.35rem;
}

.team-replay-analysis span {
  display: block;
  margin-top: 0.55rem;
  color: #71677f;
}

.team-replay-next {
  margin-top: 0.9rem;
  border-radius: 0.75rem;
  background: rgb(109 40 217 / 0.16);
  padding: 0.75rem;
  color: #d8d0e6;
}

.team-replay-page--high-contrast {
  background: #000;
}

@keyframes team-replay-loader {
  to {
    transform: rotate(1turn);
  }
}

@media (max-width: 760px) {
  .team-replay-header {
    grid-template-columns: auto minmax(0, 1fr);
    padding: 0.7rem 0.75rem;
  }

  .team-replay-header > span {
    display: none;
  }

  .team-replay-content {
    gap: 0.65rem;
    padding: 0;
  }

  .team-replay-controls,
  .team-replay-result {
    margin-inline: 0.65rem;
    border-radius: 1rem;
  }

  .team-replay-analysis {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .team-replay-page *,
  .team-replay-page *::before,
  .team-replay-page *::after {
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
    transition: none !important;
  }
}
</style>
