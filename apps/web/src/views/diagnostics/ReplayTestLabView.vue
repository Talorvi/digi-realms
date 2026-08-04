<script setup lang="ts">
import type { TeamBattleSide } from '@digital-realms/contracts';
import { computed, ref, shallowRef, watch } from 'vue';
import { RouterLink } from 'vue-router';

import { useBattleReplayPreferences } from '../../features/battle-replay/accessibility/use-battle-replay-preferences';
import { useTeamBattleAudioDirector } from '../../features/battle-replay/audio/team-battle-audio-director';
import { useBattlePlayback } from '../../features/battle-replay/director/use-battle-playback';
import {
  teamReplayScenario,
  teamReplayScenarios,
} from '../../features/battle-replay/fixtures/team-replay-scenarios';
import {
  loadBattleSprite,
  type BattleSpritePresentation,
} from '../../features/battle-replay/presentation/sprite-catalog';
import TeamBattleStage from '../../features/battle-replay/team/TeamBattleStage.vue';
import { buildTeamBattleReplayTimeline } from '../../features/battle-replay/team/team-battle-director';

const selectedKey = ref('mixed-roster-field-clash');
const selectedScenario = computed(() => teamReplayScenario(selectedKey.value));
const ownSide = ref<TeamBattleSide>(selectedScenario.value.defaultOwnSide);
const { preferences, reducedMotion } = useBattleReplayPreferences();

watch(selectedScenario, (scenario) => {
  ownSide.value = scenario.defaultOwnSide;
});

const timeline = computed(() =>
  buildTeamBattleReplayTimeline(
    selectedScenario.value.battle,
    selectedScenario.value.combatants,
    selectedScenario.value.events,
    ownSide.value,
  ),
);
const beats = computed(() => timeline.value.beats);
const playback = useBattlePlayback(beats);
const currentBeat = computed(() => playback.currentBeat.value);
const audioDirector = useTeamBattleAudioDirector(currentBeat, playback.playing, preferences);
const sprites = shallowRef<Readonly<Record<string, BattleSpritePresentation>>>(Object.freeze({}));
let spriteLoadGeneration = 0;

watch(
  [selectedScenario, ownSide],
  async ([scenario, perspective]) => {
    const generation = ++spriteLoadGeneration;
    const loaded = await Promise.all(
      scenario.combatants.map(
        async (combatant) =>
          [
            combatant.combatantId,
            await loadBattleSprite(
              combatant.speciesKey,
              combatant.displayName,
              combatant.side === perspective ? 'player' : 'opponent',
            ),
          ] as const,
      ),
    );
    if (generation !== spriteLoadGeneration) return;
    sprites.value = Object.freeze(Object.fromEntries(loaded));
  },
  { immediate: true },
);

const spritesReady = computed(
  () =>
    selectedScenario.value.combatants.length > 0 &&
    selectedScenario.value.combatants.every(
      (combatant) => sprites.value[combatant.combatantId] !== undefined,
    ),
);
const currentEventKinds = computed(() =>
  Object.freeze([
    ...new Set(currentBeat.value?.rawEvents.map((event) => String(event.kind ?? 'unknown')) ?? []),
  ]),
);
const maximumTick = computed(() =>
  beats.value.reduce((maximum, beat) => Math.max(maximum, beat.tick ?? 0), 0),
);
const simultaneousBeatCount = computed(
  () => beats.value.filter((beat) => beat.kind === 'simultaneous').length,
);
const currentActorNames = computed(() => {
  const actorIds =
    currentBeat.value?.actorIds ?? (currentBeat.value?.actorId ? [currentBeat.value.actorId] : []);
  return actorIds.map(
    (actorId) =>
      selectedScenario.value.combatants.find((combatant) => combatant.combatantId === actorId)
        ?.displayName ?? actorId,
  );
});
const scenarioCoverage = computed(() => {
  const kinds = new Set(beats.value.map((beat) => beat.kind));
  return selectedScenario.value.expectedBeatKinds.map((kind) => ({
    kind,
    covered: kinds.has(kind as (typeof beats.value)[number]['kind']),
  }));
});

function selectScenario(key: string): void {
  selectedKey.value = key;
}

function selectBeat(index: number): void {
  playback.seek(index);
}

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
    class="replay-lab"
    :class="{ 'replay-lab--high-contrast': preferences.highContrast }"
    data-testid="replay-test-lab"
  >
    <header class="replay-lab__header">
      <div class="replay-lab__links">
        <RouterLink to="/__diagnostics/spacetime">← Diagnostics</RouterLink>
        <RouterLink to="/battle">Battle Hub</RouterLink>
      </div>
      <div>
        <p>Development replay suite</p>
        <h1>Team Replay Test Lab</h1>
        <span>Continuous auto-battle fixtures using the production replay director</span>
      </div>
      <div class="replay-lab__perspective" aria-label="Replay perspective">
        <span>Perspective</span>
        <button
          v-for="side in ['alpha', 'beta'] as const"
          :key="side"
          type="button"
          :class="{ 'is-active': ownSide === side }"
          @click="ownSide = side"
        >
          {{ side }}
        </button>
      </div>
    </header>

    <main class="replay-lab__layout">
      <aside class="replay-lab__catalog" aria-label="Replay scenarios">
        <div class="replay-lab__catalog-heading">
          <p>Scenario catalog</p>
          <strong>{{ teamReplayScenarios.length }} fixtures</strong>
        </div>
        <button
          v-for="scenario in teamReplayScenarios"
          :key="scenario.key"
          type="button"
          class="replay-lab__scenario"
          :class="{ 'is-active': scenario.key === selectedScenario.key }"
          :data-testid="`replay-scenario-${scenario.key}`"
          @click="selectScenario(scenario.key)"
        >
          <small>{{ scenario.eyebrow }}</small>
          <strong>{{ scenario.title }}</strong>
          <span>{{ scenario.summary }}</span>
          <div>
            <em v-for="label in scenario.featureLabels" :key="label">{{ label }}</em>
          </div>
        </button>
      </aside>

      <section class="replay-lab__workspace" aria-live="polite">
        <div class="replay-lab__summary">
          <div>
            <p>{{ selectedScenario.eyebrow }}</p>
            <h2>{{ selectedScenario.title }}</h2>
            <span>{{ selectedScenario.summary }}</span>
          </div>
          <dl>
            <div>
              <dt>Roster</dt>
              <dd>
                {{ selectedScenario.battle.alphaCombatantCount }}v{{
                  selectedScenario.battle.betaCombatantCount
                }}
              </dd>
            </div>
            <div>
              <dt>Map</dt>
              <dd>{{ timeline.battlefield.profileKey.replace('battlefield.', '') }}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{{ (maximumTick / 10).toFixed(1) }}s</dd>
            </div>
            <div>
              <dt>Team clashes</dt>
              <dd>{{ simultaneousBeatCount }}</dd>
            </div>
          </dl>
        </div>

        <div v-if="!currentBeat || !spritesReady" class="replay-lab__loading">
          <span aria-hidden="true" />
          <p>Preparing diagnostic replay…</p>
        </div>

        <template v-else>
          <section class="replay-lab__live-strip" data-testid="replay-live-strip">
            <div>
              <span>Live timeline</span>
              <strong>Tick {{ Math.floor(playback.currentTick.value) }}</strong>
              <small>T+{{ (playback.currentTick.value / 10).toFixed(1) }}s</small>
            </div>
            <p v-if="currentActorNames.length > 1">
              {{ currentActorNames.length }} combatants act together:
              <strong>{{ currentActorNames.join(' · ') }}</strong>
            </p>
            <p v-else>
              {{ currentActorNames[0] ?? 'Battle director' }} controls this timeline beat.
            </p>
          </section>

          <TeamBattleStage
            :beat="currentBeat"
            :battlefield="timeline.battlefield"
            :obstacles="currentBeat.stateAfter.obstacles"
            :own-side="ownSide"
            :own-tactic="timeline.tacticKeys[ownSide]"
            :opponent-tactic="timeline.tacticKeys[ownSide === 'alpha' ? 'beta' : 'alpha']"
            :winner-side="selectedScenario.battle.winnerSide"
            :sprites="sprites"
            :reduced-motion="reducedMotion"
            :playback-progress="playback.segmentProgress.value"
            :playback-tick="playback.currentTick.value"
            :segment-duration-ms="playback.currentSegment.value.durationMs"
            :playing="playback.playing.value"
            :speed="playback.speed.value"
          />

          <section class="replay-lab__controls" aria-label="Diagnostic replay controls">
            <div class="replay-lab__progress" aria-hidden="true">
              <span :style="{ width: `${playback.progress.value * 100}%` }" />
            </div>
            <div class="replay-lab__control-row">
              <button
                type="button"
                :disabled="playback.currentIndex.value === 0"
                @click="playback.previous"
              >
                Previous
              </button>
              <button type="button" class="is-primary" @click="togglePlayback">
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
              <button type="button" @click="restartPlayback">Restart</button>
              <button type="button" :disabled="playback.finished.value" @click="playback.skip">
                Finish
              </button>
            </div>
            <p data-testid="replay-scene-counter">
              Live event {{ playback.currentIndex.value + 1 }} / {{ beats.length }} ·
              {{ currentBeat.kind }} · tick {{ Math.floor(playback.currentTick.value) }}
            </p>
          </section>

          <div class="replay-lab__inspectors">
            <section class="replay-lab__beat-inspector">
              <div>
                <p>Current beat</p>
                <h3>{{ currentBeat.narration }}</h3>
              </div>
              <dl>
                <div>
                  <dt>Actors</dt>
                  <dd>{{ currentActorNames.length || 'system' }}</dd>
                </div>
                <div>
                  <dt>Actions</dt>
                  <dd>{{ currentBeat.actions?.length ?? (currentBeat.action ? 1 : 0) }}</dd>
                </div>
                <div>
                  <dt>Targets</dt>
                  <dd>{{ currentBeat.targetIds.length || 'none' }}</dd>
                </div>
                <div>
                  <dt>Raw events</dt>
                  <dd>{{ currentBeat.rawEvents.length }}</dd>
                </div>
              </dl>
              <div class="replay-lab__event-kinds">
                <span v-for="kind in currentEventKinds" :key="kind">{{ kind }}</span>
                <span v-if="currentEventKinds.length === 0">director-only beat</span>
              </div>
            </section>

            <section class="replay-lab__coverage">
              <div>
                <p>Expected coverage</p>
                <strong>Scenario assertions</strong>
              </div>
              <ul>
                <li
                  v-for="item in scenarioCoverage"
                  :key="item.kind"
                  :class="{ 'is-covered': item.covered }"
                >
                  <span>{{ item.covered ? '✓' : '×' }}</span>
                  {{ item.kind }}
                </li>
              </ul>
            </section>
          </div>

          <section class="replay-lab__timeline" aria-label="Replay beat timeline">
            <button
              v-for="(beat, index) in beats"
              :key="beat.id"
              type="button"
              :class="{ 'is-active': index === playback.currentIndex.value }"
              @click="selectBeat(index)"
            >
              <small>{{ String(index + 1).padStart(2, '0') }}</small>
              <strong>{{ beat.kind }}</strong>
              <em>tick {{ beat.tick ?? 0 }} · T+{{ ((beat.tick ?? 0) / 10).toFixed(1) }}s</em>
              <span>{{ beat.narration }}</span>
              <b v-if="(beat.actorIds?.length ?? 0) > 1">
                {{ beat.actorIds?.length }} actors together
              </b>
            </button>
          </section>
        </template>
      </section>
    </main>
  </div>
</template>

<style scoped>
.replay-lab {
  min-height: 100dvh;
  background:
    radial-gradient(circle at 10% 0%, rgb(6 182 212 / 0.13), transparent 30rem),
    radial-gradient(circle at 90% 10%, rgb(124 58 237 / 0.14), transparent 34rem), #05060a;
  color: #f5f5f4;
}

.replay-lab__header {
  position: sticky;
  z-index: 30;
  top: 0;
  display: grid;
  grid-template-columns: minmax(11rem, 1fr) minmax(20rem, 2fr) minmax(13rem, 1fr);
  align-items: center;
  gap: 1rem;
  border-bottom: 1px solid rgb(148 163 184 / 0.16);
  padding: 0.8rem clamp(1rem, 2.5vw, 2rem);
  background: rgb(5 6 10 / 0.86);
  backdrop-filter: blur(18px);
}

.replay-lab__header > div:nth-child(2) {
  text-align: center;
}

.replay-lab__header p,
.replay-lab__summary p,
.replay-lab__catalog-heading p,
.replay-lab__beat-inspector p,
.replay-lab__coverage p {
  color: #67e8f9;
  font-size: 0.63rem;
  font-weight: 850;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.replay-lab__header h1 {
  margin-top: 0.12rem;
  font-size: clamp(1.05rem, 2vw, 1.55rem);
}

.replay-lab__header > div:nth-child(2) > span {
  display: block;
  margin-top: 0.12rem;
  color: #94a3b8;
  font-size: 0.72rem;
}

.replay-lab__links,
.replay-lab__perspective,
.replay-lab__control-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.replay-lab__links a,
.replay-lab__perspective button,
.replay-lab__controls button {
  border: 1px solid rgb(148 163 184 / 0.22);
  border-radius: 999px;
  background: rgb(15 23 42 / 0.72);
  padding: 0.48rem 0.75rem;
  color: #cbd5e1;
  font-size: 0.68rem;
  font-weight: 780;
  text-decoration: none;
}

.replay-lab__perspective {
  justify-content: flex-end;
}

.replay-lab__perspective > span {
  margin-right: 0.2rem;
  color: #64748b;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.replay-lab__perspective button.is-active,
.replay-lab__controls button.is-active,
.replay-lab__controls button.is-primary {
  border-color: rgb(103 232 249 / 0.65);
  background: rgb(8 145 178 / 0.28);
  color: #ecfeff;
}

.replay-lab__layout {
  display: grid;
  grid-template-columns: minmax(17rem, 21rem) minmax(0, 1fr);
  gap: 1rem;
  width: min(100%, 112rem);
  margin-inline: auto;
  padding: 1rem;
}

.replay-lab__catalog {
  display: grid;
  align-content: start;
  gap: 0.65rem;
}

.replay-lab__catalog-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  padding: 0.35rem 0.2rem;
}

.replay-lab__catalog-heading strong {
  color: #64748b;
  font-size: 0.72rem;
}

.replay-lab__scenario {
  display: grid;
  gap: 0.38rem;
  width: 100%;
  border: 1px solid rgb(148 163 184 / 0.14);
  border-radius: 1rem;
  background: rgb(15 23 42 / 0.46);
  padding: 0.9rem;
  color: inherit;
  text-align: left;
  transition:
    border-color 160ms ease,
    background 160ms ease,
    transform 160ms ease;
}

.replay-lab__scenario:hover,
.replay-lab__scenario.is-active {
  border-color: rgb(103 232 249 / 0.4);
  background: rgb(14 116 144 / 0.16);
  transform: translateY(-1px);
}

.replay-lab__scenario small {
  color: #67e8f9;
  font-size: 0.58rem;
  font-weight: 820;
  letter-spacing: 0.11em;
  text-transform: uppercase;
}

.replay-lab__scenario strong {
  font-size: 0.88rem;
}

.replay-lab__scenario > span {
  color: #94a3b8;
  font-size: 0.7rem;
  line-height: 1.45;
}

.replay-lab__scenario > div,
.replay-lab__event-kinds {
  display: flex;
  flex-wrap: wrap;
  gap: 0.28rem;
}

.replay-lab__scenario em,
.replay-lab__event-kinds span {
  border-radius: 999px;
  background: rgb(30 41 59 / 0.8);
  padding: 0.24rem 0.42rem;
  color: #cbd5e1;
  font-size: 0.55rem;
  font-style: normal;
  font-weight: 700;
}

.replay-lab__workspace {
  display: grid;
  min-width: 0;
  align-content: start;
  gap: 0.8rem;
}

.replay-lab__summary,
.replay-lab__live-strip,
.replay-lab__controls,
.replay-lab__beat-inspector,
.replay-lab__coverage,
.replay-lab__timeline {
  border: 1px solid rgb(148 163 184 / 0.14);
  border-radius: 1rem;
  background: rgb(15 23 42 / 0.5);
}

.replay-lab__summary {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 1rem;
  padding: 0.9rem 1rem;
}

.replay-lab__live-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  border-color: rgb(34 211 238 / 0.28);
  background: linear-gradient(90deg, rgb(8 145 178 / 0.2), rgb(124 58 237 / 0.14));
  padding: 0.65rem 0.8rem;
}

.replay-lab__live-strip > div {
  display: flex;
  align-items: baseline;
  gap: 0.55rem;
  white-space: nowrap;
}

.replay-lab__live-strip span,
.replay-lab__live-strip small {
  color: #67e8f9;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.replay-lab__live-strip strong {
  color: #f8fafc;
}

.replay-lab__live-strip p {
  color: #cbd5e1;
  font-size: 0.68rem;
  text-align: right;
}

.replay-lab__summary h2 {
  margin-top: 0.15rem;
  font-size: 1.15rem;
}

.replay-lab__summary > div > span {
  display: block;
  max-width: 58rem;
  margin-top: 0.25rem;
  color: #94a3b8;
  font-size: 0.74rem;
  line-height: 1.5;
}

.replay-lab__summary dl,
.replay-lab__beat-inspector dl {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.5rem;
}

.replay-lab__summary dl div,
.replay-lab__beat-inspector dl div {
  min-width: 4.6rem;
  border-radius: 0.75rem;
  background: rgb(2 6 23 / 0.52);
  padding: 0.48rem 0.58rem;
}

.replay-lab dt {
  color: #64748b;
  font-size: 0.52rem;
  font-weight: 780;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.replay-lab dd {
  margin-top: 0.12rem;
  color: #e2e8f0;
  font-size: 0.72rem;
  font-weight: 760;
}

.replay-lab__loading {
  display: grid;
  min-height: 28rem;
  place-content: center;
  justify-items: center;
  gap: 0.7rem;
  border: 1px solid rgb(148 163 184 / 0.14);
  border-radius: 1rem;
  background: rgb(2 6 23 / 0.68);
  color: #94a3b8;
}

.replay-lab__loading span {
  width: 2rem;
  height: 2rem;
  border: 2px solid rgb(103 232 249 / 0.18);
  border-top-color: #67e8f9;
  border-radius: 999px;
  animation: replay-lab-spin 800ms linear infinite;
}

.replay-lab__controls {
  display: grid;
  gap: 0.55rem;
  padding: 0.75rem;
}

.replay-lab__progress {
  overflow: hidden;
  height: 0.22rem;
  border-radius: 999px;
  background: rgb(51 65 85 / 0.75);
}

.replay-lab__progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #22d3ee, #a78bfa);
  transition: width 180ms ease;
}

.replay-lab__controls p {
  color: #64748b;
  font-size: 0.64rem;
  font-weight: 700;
}

.replay-lab__controls button:disabled {
  cursor: not-allowed;
  opacity: 0.35;
}

.replay-lab__inspectors {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(13rem, 1fr);
  gap: 0.8rem;
}

.replay-lab__beat-inspector,
.replay-lab__coverage {
  padding: 0.85rem;
}

.replay-lab__beat-inspector {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.7rem 1rem;
}

.replay-lab__beat-inspector h3 {
  margin-top: 0.18rem;
  font-size: 0.8rem;
  line-height: 1.45;
}

.replay-lab__event-kinds {
  grid-column: 1 / -1;
}

.replay-lab__coverage > div {
  display: flex;
  align-items: end;
  justify-content: space-between;
}

.replay-lab__coverage > div strong {
  color: #64748b;
  font-size: 0.62rem;
}

.replay-lab__coverage ul {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.35rem;
  margin-top: 0.6rem;
}

.replay-lab__coverage li {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  border-radius: 0.55rem;
  background: rgb(127 29 29 / 0.18);
  padding: 0.38rem 0.45rem;
  color: #fca5a5;
  font-size: 0.62rem;
  font-weight: 720;
}

.replay-lab__coverage li.is-covered {
  background: rgb(6 78 59 / 0.22);
  color: #6ee7b7;
}

.replay-lab__timeline {
  display: flex;
  gap: 0.42rem;
  overflow-x: auto;
  padding: 0.7rem;
  scroll-snap-type: x proximity;
}

.replay-lab__timeline button {
  display: grid;
  flex: 0 0 11rem;
  gap: 0.22rem;
  min-height: 5.3rem;
  border: 1px solid rgb(148 163 184 / 0.12);
  border-radius: 0.75rem;
  background: rgb(2 6 23 / 0.54);
  padding: 0.58rem;
  color: #cbd5e1;
  text-align: left;
  scroll-snap-align: start;
}

.replay-lab__timeline button.is-active {
  border-color: rgb(103 232 249 / 0.5);
  background: rgb(8 145 178 / 0.17);
}

.replay-lab__timeline small {
  color: #64748b;
  font-size: 0.52rem;
}

.replay-lab__timeline strong {
  color: #67e8f9;
  font-size: 0.64rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.replay-lab__timeline em {
  color: #a78bfa;
  font-size: 0.52rem;
  font-style: normal;
  font-weight: 760;
}

.replay-lab__timeline b {
  width: fit-content;
  border-radius: 999px;
  background: rgb(8 145 178 / 0.2);
  padding: 0.18rem 0.35rem;
  color: #67e8f9;
  font-size: 0.5rem;
}

.replay-lab__timeline span {
  display: -webkit-box;
  overflow: hidden;
  color: #94a3b8;
  font-size: 0.58rem;
  line-height: 1.4;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.replay-lab--high-contrast .replay-lab__scenario,
.replay-lab--high-contrast .replay-lab__summary,
.replay-lab--high-contrast .replay-lab__controls,
.replay-lab--high-contrast .replay-lab__live-strip,
.replay-lab--high-contrast .replay-lab__beat-inspector,
.replay-lab--high-contrast .replay-lab__coverage,
.replay-lab--high-contrast .replay-lab__timeline {
  border-color: rgb(255 255 255 / 0.42);
}

@keyframes replay-lab-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 900px) {
  .replay-lab__header {
    position: static;
    grid-template-columns: 1fr;
  }

  .replay-lab__header > div:nth-child(2) {
    grid-row: 1;
  }

  .replay-lab__links,
  .replay-lab__perspective {
    justify-content: center;
  }

  .replay-lab__layout {
    grid-template-columns: 1fr;
    padding: 0.65rem;
  }

  .replay-lab__catalog {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .replay-lab__catalog-heading {
    grid-column: 1 / -1;
  }
}

@media (max-width: 620px) {
  .replay-lab__catalog {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
  }

  .replay-lab__catalog-heading {
    display: none;
  }

  .replay-lab__scenario {
    flex: 0 0 78vw;
    scroll-snap-align: start;
  }

  .replay-lab__summary,
  .replay-lab__beat-inspector,
  .replay-lab__live-strip,
  .replay-lab__inspectors {
    grid-template-columns: 1fr;
  }

  .replay-lab__summary dl,
  .replay-lab__beat-inspector dl {
    justify-content: flex-start;
  }

  .replay-lab__live-strip {
    align-items: flex-start;
  }

  .replay-lab__live-strip p {
    text-align: left;
  }
  .replay-lab__coverage ul {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .replay-lab__control-row {
    justify-content: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .replay-lab__scenario,
  .replay-lab__progress span,
  .replay-lab__loading span {
    transition: none;
    animation: none;
  }
}
</style>
