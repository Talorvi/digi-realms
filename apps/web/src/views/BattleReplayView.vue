<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

import BattleStage from '../features/battle-replay/components/BattleStage.vue';
import { useBattleReplayPreferences } from '../features/battle-replay/accessibility/use-battle-replay-preferences';
import { useBattleAudioDirector } from '../features/battle-replay/audio/battle-audio-director';
import {
  buildBattleReplayTimeline,
  techniqueDisplayName,
} from '../features/battle-replay/director/battle-director';
import { useBattleActionPhase } from '../features/battle-replay/director/use-battle-action-phase';
import { useBattlePlayback } from '../features/battle-replay/director/use-battle-playback';
import { battleSpriteFor } from '../features/battle-replay/presentation/sprite-catalog';
import type {
  BattleReplayKind,
  BattleReplayStoredEvent,
  BattleReplaySummary,
} from '../features/battle-replay/types';
import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const route = useRoute();
const session = useSpacetimeSessionStore();

function routeParam(value: unknown): string {
  return Array.isArray(value) ? String(value[0] ?? '') : String(value ?? '');
}

const replayKind = computed<BattleReplayKind | null>(() => {
  const value = routeParam(route.params.kind);
  return value === 'practice' || value === 'rich' ? value : null;
});
const battleId = computed(() => routeParam(route.params.battleId));
const battle = computed(() => {
  if (replayKind.value === 'practice') {
    return session.practiceBattles.find((candidate) => candidate.id === battleId.value) ?? null;
  }
  if (replayKind.value === 'rich') {
    return session.richPracticeBattles.find((candidate) => candidate.id === battleId.value) ?? null;
  }
  return null;
});

const storedEvents = computed<readonly BattleReplayStoredEvent[]>(() => {
  if (replayKind.value === 'practice') {
    return session.practiceBattleEvents
      .filter((event) => event.battleId === battleId.value)
      .sort((left, right) => left.sequence - right.sequence);
  }
  if (replayKind.value === 'rich') {
    return session.richPracticeBattleEvents
      .filter((event) => event.battleId === battleId.value)
      .sort((left, right) => left.sequence - right.sequence);
  }
  return Object.freeze([]);
});

const summary = computed<BattleReplaySummary | null>(() => {
  const current = battle.value;
  const kind = replayKind.value;
  if (!current || !kind) return null;
  return Object.freeze({
    id: current.id,
    kind,
    playerSpeciesKey: current.playerSpeciesKey,
    playerDisplayName: current.playerDisplayName,
    opponentDisplayName: current.opponentDisplayName,
    winnerSide: current.winnerSide,
    reason: String(current.reason),
    roundsCompleted: current.roundsCompleted,
    eventCount: current.eventCount,
    playerMaximumHealth: current.playerMaximumHealth,
    playerFinalHealth: current.playerFinalHealth,
    playerFinalEnergy: current.playerFinalEnergy,
    playerFinalBarrier: current.playerFinalBarrier,
    opponentMaximumHealth: current.opponentMaximumHealth,
    opponentFinalHealth: current.opponentFinalHealth,
    opponentFinalEnergy: current.opponentFinalEnergy,
    opponentFinalBarrier: current.opponentFinalBarrier,
  });
});

const replayReady = computed(
  () => summary.value !== null && storedEvents.value.length >= summary.value.eventCount,
);
const timeline = computed(() =>
  summary.value && replayReady.value
    ? buildBattleReplayTimeline(summary.value, storedEvents.value)
    : null,
);
const beats = computed(() => timeline.value?.beats ?? Object.freeze([]));
const playback = useBattlePlayback(beats);
const currentBeat = computed(() => playback.currentBeat.value);
const showTacticalLog = ref(false);
const showReplaySettings = ref(false);
const { preferences, reducedMotion, reset: resetReplayPreferences } = useBattleReplayPreferences();
const actionPhase = useBattleActionPhase(
  currentBeat,
  playback.playing,
  playback.speed,
  reducedMotion,
);
const audioDirector = useBattleAudioDirector(currentBeat, playback.playing, preferences);

const playerSprite = computed(() =>
  summary.value
    ? battleSpriteFor(summary.value.playerSpeciesKey, summary.value.playerDisplayName, 'player')
    : null,
);
const opponentSprite = computed(() =>
  summary.value
    ? battleSpriteFor('species.replay_opponent', summary.value.opponentDisplayName, 'opponent')
    : null,
);
const resultTitle = computed(() => {
  const current = summary.value;
  if (!current) return '';
  if (current.winnerSide === 'player') return 'Victory';
  if (current.winnerSide === 'opponent') return 'Defeat';
  return 'Battle complete';
});
const resultDetail = computed(() => {
  const current = summary.value;
  if (!current) return '';
  if (current.reason === 'decision') {
    return `Decided after ${current.roundsCompleted} rounds by remaining battle condition.`;
  }
  return `Resolved after ${current.roundsCompleted} rounds.`;
});

function rawEventLabel(event: Readonly<Record<string, unknown>>): string {
  const kind = typeof event.kind === 'string' ? event.kind : 'event';
  if (kind === 'technique_used') {
    return `${techniqueDisplayName(String(event.techniqueKey ?? 'technique'))} · ${event.hit === false ? 'miss' : 'hit'}`;
  }
  if (kind === 'damage_applied') {
    return `${String(event.mitigatedDamage ?? 0)} damage · ${String(event.barrierAbsorbed ?? 0)} absorbed`;
  }
  if (kind === 'status_changed') {
    return `${techniqueDisplayName(String(event.statusKey ?? 'status'))} ${String(event.change ?? '')}`;
  }
  return kind.replaceAll('_', ' ');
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
  <div class="battle-replay-page" :class="{ 'is-high-contrast': preferences.highContrast }">
    <header class="battle-replay-header">
      <RouterLink class="battle-replay-back" to="/battle">← Battle Hub</RouterLink>
      <div class="battle-replay-title">
        <p>Immutable battle replay</p>
        <h1>
          {{ summary?.playerDisplayName ?? 'Battle' }} vs {{ summary?.opponentDisplayName ?? '—' }}
        </h1>
      </div>
      <span class="battle-replay-mode">{{
        replayKind === 'rich' ? 'Rich combat' : 'Practice'
      }}</span>
    </header>

    <main v-if="!replayKind" class="battle-replay-empty">
      <p class="battle-replay-empty__eyebrow">Unknown replay format</p>
      <h2>This battle replay type is not supported.</h2>
      <RouterLink to="/battle">Return to Battle Hub</RouterLink>
    </main>

    <main v-else-if="!battle" class="battle-replay-empty">
      <p class="battle-replay-empty__eyebrow">Replay unavailable</p>
      <h2>The requested battle is not present in your current projection.</h2>
      <p>Older battles can appear again after the caller-scoped subscription is restored.</p>
      <RouterLink to="/battle">Return to Battle Hub</RouterLink>
    </main>

    <main
      v-else-if="
        !replayReady || !timeline || !currentBeat || !summary || !playerSprite || !opponentSprite
      "
      class="battle-replay-empty"
    >
      <div class="battle-replay-loader" aria-hidden="true" />
      <p class="battle-replay-empty__eyebrow">Assembling immutable events</p>
      <h2>Preparing the battlefield…</h2>
      <p>{{ storedEvents.length }} / {{ summary?.eventCount ?? 0 }} events received</p>
    </main>

    <main v-else class="battle-replay-content">
      <BattleStage
        :beat="currentBeat"
        :summary="summary"
        :player-sprite="playerSprite"
        :opponent-sprite="opponentSprite"
        :reduced-motion="reducedMotion"
        :captions="preferences.captions"
        :announce-actions="preferences.announceActions"
        :phase="actionPhase.phase.value"
      />

      <section
        class="battle-playback-panel"
        aria-label="Replay controls"
        data-testid="battle-playback-controls"
      >
        <div class="battle-playback-progress" aria-hidden="true">
          <span :style="{ width: `${playback.progress.value * 100}%` }" />
        </div>

        <div class="battle-playback-controls">
          <button
            type="button"
            :disabled="playback.currentIndex.value === 0"
            data-testid="previous-battle-replay"
            @click="playback.previous"
          >
            Previous
          </button>
          <button
            type="button"
            class="battle-playback-controls__primary"
            data-testid="toggle-battle-replay"
            @click="togglePlayback"
          >
            {{ playback.finished.value ? 'Replay' : playback.playing.value ? 'Pause' : 'Play' }}
          </button>
          <button
            type="button"
            :disabled="playback.finished.value"
            data-testid="next-battle-replay"
            @click="playback.next"
          >
            Next
          </button>

          <div class="battle-speed-controls" aria-label="Playback speed">
            <button
              v-for="option in [1, 1.5, 2] as const"
              :key="option"
              type="button"
              :class="{ 'is-active': playback.speed.value === option }"
              :data-testid="`battle-speed-${option}`"
              @click="playback.setSpeed(option)"
            >
              {{ option }}×
            </button>
          </div>

          <button
            type="button"
            :disabled="playback.finished.value"
            data-testid="skip-battle-replay"
            @click="playback.skip"
          >
            Skip
          </button>
          <button
            type="button"
            data-testid="toggle-battle-tactical-log"
            @click="showTacticalLog = !showTacticalLog"
          >
            {{ showTacticalLog ? 'Hide log' : 'Tactical log' }}
          </button>
          <button
            type="button"
            data-testid="toggle-battle-replay-settings"
            @click="showReplaySettings = !showReplaySettings"
          >
            {{ showReplaySettings ? 'Hide settings' : 'Audio & access' }}
          </button>
        </div>

        <p class="battle-playback-position">
          Scene {{ playback.currentIndex.value + 1 }} / {{ beats.length }} · Round
          {{ currentBeat.round || 1 }}
        </p>
      </section>

      <section
        v-if="showReplaySettings"
        class="battle-replay-settings"
        aria-label="Battle replay audio and accessibility settings"
        data-testid="battle-replay-settings"
      >
        <div class="battle-replay-settings__heading">
          <div>
            <p>Replay preferences</p>
            <h2>Audio, motion and readability</h2>
          </div>
          <button type="button" @click="resetReplayPreferences">Restore defaults</button>
        </div>

        <div class="battle-replay-settings__grid">
          <label>
            <span>Master volume</span>
            <input
              v-model.number="preferences.masterVolume"
              type="range"
              min="0"
              max="1"
              step="0.05"
            />
          </label>
          <label>
            <span>Music</span>
            <input
              v-model.number="preferences.musicVolume"
              type="range"
              min="0"
              max="1"
              step="0.05"
            />
          </label>
          <label>
            <span>Effects</span>
            <input
              v-model.number="preferences.effectsVolume"
              type="range"
              min="0"
              max="1"
              step="0.05"
            />
          </label>
          <label>
            <span>Motion</span>
            <select v-model="preferences.motion">
              <option value="system">Follow device</option>
              <option value="reduced">Always reduced</option>
              <option value="full">Full animation</option>
            </select>
          </label>
        </div>

        <div class="battle-replay-settings__toggles">
          <label><input v-model="preferences.muted" type="checkbox" /> Mute all audio</label>
          <label><input v-model="preferences.captions" type="checkbox" /> Show captions</label>
          <label><input v-model="preferences.highContrast" type="checkbox" /> High contrast</label>
          <label>
            <input v-model="preferences.announceActions" type="checkbox" /> Announce actions
          </label>
        </div>
      </section>

      <section
        v-if="playback.finished.value"
        class="battle-result-panel"
        data-testid="animated-battle-result"
      >
        <div class="battle-result-panel__heading">
          <div>
            <p class="battle-result-panel__eyebrow">Battle resolved</p>
            <h2>{{ resultTitle }}</h2>
            <p>{{ resultDetail }}</p>
          </div>
          <div class="battle-result-panel__actions">
            <button type="button" data-testid="restart-battle-replay" @click="restartPlayback">
              Watch again
            </button>
            <RouterLink data-testid="return-to-battle-hub" to="/battle">Return to hub</RouterLink>
          </div>
        </div>

        <div class="battle-result-stats">
          <article v-for="insight in timeline.insights" :key="insight.label">
            <p>{{ insight.label }}</p>
            <strong>{{ insight.value }}</strong>
            <span>{{ insight.detail }}</span>
          </article>
        </div>

        <section class="battle-analysis" data-testid="post-battle-analysis">
          <p class="battle-analysis__eyebrow">Why this result happened</p>
          <h3>{{ timeline.analysis.headline }}</h3>
          <p class="battle-analysis__summary">{{ timeline.analysis.summary }}</p>
          <div class="battle-analysis__reasons">
            <article
              v-for="reason in timeline.analysis.reasons"
              :key="reason.key"
              :data-impact="reason.impact"
            >
              <span>{{ reason.impact }}</span>
              <h4>{{ reason.title }}</h4>
              <p>{{ reason.detail }}</p>
              <small>{{ reason.evidence }}</small>
            </article>
          </div>
          <p class="battle-analysis__next">
            <strong>Next adjustment:</strong> {{ timeline.analysis.nextStep }}
          </p>
        </section>
      </section>

      <section v-if="showTacticalLog" class="battle-tactical-log" data-testid="battle-tactical-log">
        <div class="battle-tactical-log__heading">
          <div>
            <p>Authoritative details</p>
            <h2>Tactical event log</h2>
          </div>
          <span>{{ currentBeat.rawEvents.length }} events in this scene</span>
        </div>
        <ol>
          <li v-for="(event, index) in currentBeat.rawEvents" :key="`${currentBeat.id}:${index}`">
            <span>{{ index + 1 }}</span>
            <p>{{ rawEventLabel(event) }}</p>
            <code>{{ JSON.stringify(event) }}</code>
          </li>
        </ol>
      </section>
    </main>
  </div>
</template>

<style scoped>
.battle-replay-page {
  min-height: calc(100dvh - 2.5rem);
  background:
    radial-gradient(circle at 50% -10%, rgb(16 185 129 / 0.13), transparent 38%),
    linear-gradient(180deg, #06100d, #030807 72%);
  color: #f5f5f4;
}

.battle-replay-header {
  display: grid;
  grid-template-columns: minmax(7rem, 1fr) minmax(0, 2fr) minmax(7rem, 1fr);
  align-items: center;
  gap: 1rem;
  border-bottom: 1px solid rgb(52 211 153 / 0.12);
  padding: 0.9rem clamp(1rem, 3vw, 2.5rem);
  background: rgb(3 10 8 / 0.76);
  backdrop-filter: blur(16px);
}

.battle-replay-back {
  justify-self: start;
  border: 1px solid rgb(110 231 183 / 0.18);
  border-radius: 999px;
  padding: 0.48rem 0.8rem;
  color: #a7f3d0;
  font-size: 0.75rem;
  font-weight: 700;
  text-decoration: none;
}

.battle-replay-title {
  min-width: 0;
  text-align: center;
}

.battle-replay-title p,
.battle-result-panel__eyebrow,
.battle-replay-empty__eyebrow,
.battle-tactical-log__heading p {
  color: #5eead4;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.battle-replay-title h1 {
  margin-top: 0.15rem;
  overflow: hidden;
  font-size: clamp(0.9rem, 2vw, 1.25rem);
  font-weight: 750;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.battle-replay-mode {
  justify-self: end;
  border: 1px solid rgb(103 232 249 / 0.16);
  border-radius: 999px;
  background: rgb(8 47 73 / 0.28);
  padding: 0.42rem 0.75rem;
  color: #a5f3fc;
  font-size: 0.7rem;
  font-weight: 700;
}

.battle-replay-content {
  display: grid;
  gap: 1rem;
  width: min(100%, 96rem);
  margin-inline: auto;
  padding: clamp(0rem, 1.6vw, 1.25rem);
}

.battle-replay-empty {
  display: grid;
  min-height: 70dvh;
  place-content: center;
  justify-items: center;
  gap: 0.75rem;
  padding: 2rem;
  color: #a8b9b2;
  text-align: center;
}

.battle-replay-empty h2 {
  color: #f5f5f4;
  font-size: clamp(1.3rem, 3vw, 2rem);
}

.battle-replay-empty a {
  margin-top: 0.5rem;
  border-radius: 999px;
  background: #047857;
  padding: 0.65rem 1rem;
  color: white;
  font-size: 0.8rem;
  font-weight: 750;
  text-decoration: none;
}

.battle-replay-loader {
  width: 3.25rem;
  height: 3.25rem;
  border: 3px solid rgb(45 212 191 / 0.12);
  border-top-color: #2dd4bf;
  border-radius: 50%;
  animation: replay-loader 800ms linear infinite;
}

.battle-playback-panel,
.battle-result-panel,
.battle-tactical-log,
.battle-replay-settings {
  border: 1px solid rgb(52 211 153 / 0.14);
  border-radius: 1.2rem;
  background: linear-gradient(145deg, rgb(6 20 16 / 0.92), rgb(4 13 11 / 0.86));
  box-shadow: 0 18px 45px rgb(0 0 0 / 0.2);
}

.battle-replay-settings {
  padding: clamp(1rem, 3vw, 1.5rem);
}

.battle-replay-settings__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.battle-replay-settings__heading p,
.battle-analysis__eyebrow {
  color: #5eead4;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.battle-replay-settings__heading h2 {
  margin-top: 0.18rem;
  font-size: 1.15rem;
}

.battle-replay-settings__heading button {
  border: 1px solid rgb(148 163 184 / 0.18);
  border-radius: 0.72rem;
  background: rgb(15 31 27 / 0.92);
  padding: 0.5rem 0.78rem;
  color: #d6e5df;
  font-size: 0.72rem;
  font-weight: 750;
}

.battle-replay-settings__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  margin-top: 1rem;
}

.battle-replay-settings__grid label {
  display: grid;
  gap: 0.5rem;
  border: 1px solid rgb(110 231 183 / 0.11);
  border-radius: 0.9rem;
  background: rgb(10 30 24 / 0.58);
  padding: 0.85rem;
  color: #b6c8c0;
  font-size: 0.72rem;
  font-weight: 700;
}

.battle-replay-settings input[type='range'] {
  width: 100%;
  accent-color: #10b981;
}

.battle-replay-settings select {
  border: 1px solid rgb(148 163 184 / 0.22);
  border-radius: 0.55rem;
  background: #08130f;
  padding: 0.45rem 0.55rem;
  color: #e7f4ee;
}

.battle-replay-settings__toggles {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem 1rem;
  margin-top: 1rem;
  color: #aebfb8;
  font-size: 0.72rem;
}

.battle-replay-settings__toggles label {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.battle-replay-settings__toggles input {
  accent-color: #10b981;
}

.battle-playback-panel {
  overflow: hidden;
  padding-bottom: 0.75rem;
}

.battle-playback-progress {
  height: 0.22rem;
  background: rgb(0 0 0 / 0.42);
}

.battle-playback-progress span {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #059669, #67e8f9);
  box-shadow: 0 0 14px rgb(45 212 191 / 0.36);
  transition: width 300ms ease;
}

.battle-playback-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.75rem 0.75rem 0.35rem;
}

.battle-playback-controls button,
.battle-result-panel__actions button,
.battle-result-panel__actions a {
  border: 1px solid rgb(148 163 184 / 0.18);
  border-radius: 0.72rem;
  background: rgb(15 31 27 / 0.92);
  padding: 0.5rem 0.78rem;
  color: #d6e5df;
  font-size: 0.72rem;
  font-weight: 750;
  text-decoration: none;
  transition:
    border-color 160ms ease,
    background 160ms ease,
    color 160ms ease;
}

.battle-playback-controls button:hover:not(:disabled),
.battle-result-panel__actions button:hover,
.battle-result-panel__actions a:hover {
  border-color: rgb(52 211 153 / 0.44);
  background: rgb(6 78 59 / 0.45);
  color: white;
}

.battle-playback-controls button:disabled {
  cursor: not-allowed;
  opacity: 0.34;
}

.battle-playback-controls__primary {
  min-width: 5rem;
  border-color: rgb(52 211 153 / 0.45) !important;
  background: linear-gradient(135deg, #047857, #0f766e) !important;
  color: white !important;
}

.battle-speed-controls {
  display: flex;
  overflow: hidden;
  border: 1px solid rgb(148 163 184 / 0.15);
  border-radius: 0.72rem;
}

.battle-speed-controls button {
  border: 0;
  border-radius: 0;
}

.battle-speed-controls button.is-active {
  background: #164e3d;
  color: #a7f3d0;
}

.battle-playback-position {
  color: #71827b;
  font-size: 0.65rem;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.battle-result-panel {
  padding: clamp(1rem, 3vw, 1.5rem);
}

.battle-result-panel__heading,
.battle-tactical-log__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.battle-result-panel h2,
.battle-tactical-log h2 {
  margin-top: 0.15rem;
  font-size: clamp(1.35rem, 3vw, 2rem);
}

.battle-result-panel__heading > div > p:last-child {
  margin-top: 0.3rem;
  color: #91a39b;
  font-size: 0.78rem;
}

.battle-result-panel__actions {
  display: flex;
  gap: 0.5rem;
}

.battle-result-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.7rem;
  margin-top: 1.25rem;
}

.battle-result-stats article {
  border: 1px solid rgb(110 231 183 / 0.11);
  border-radius: 0.9rem;
  background: rgb(10 30 24 / 0.58);
  padding: 0.85rem;
}

.battle-result-stats p {
  color: #81958c;
  font-size: 0.62rem;
  font-weight: 750;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.battle-result-stats strong {
  display: block;
  margin-top: 0.25rem;
  color: #a7f3d0;
  font-size: 1.35rem;
  font-variant-numeric: tabular-nums;
}

.battle-result-stats span {
  display: block;
  margin-top: 0.3rem;
  color: #91a39b;
  font-size: 0.7rem;
  line-height: 1.45;
}

.battle-analysis {
  margin-top: 1rem;
  border-top: 1px solid rgb(110 231 183 / 0.11);
  padding-top: 1rem;
}

.battle-analysis h3 {
  margin-top: 0.25rem;
  font-size: clamp(1.05rem, 2vw, 1.35rem);
}

.battle-analysis__summary {
  margin-top: 0.35rem;
  color: #91a39b;
  font-size: 0.76rem;
}

.battle-analysis__reasons {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.7rem;
  margin-top: 1rem;
}

.battle-analysis__reasons article {
  border: 1px solid rgb(148 163 184 / 0.13);
  border-radius: 0.9rem;
  background: rgb(3 12 9 / 0.44);
  padding: 0.85rem;
}

.battle-analysis__reasons article[data-impact='advantage'] {
  border-color: rgb(52 211 153 / 0.28);
}

.battle-analysis__reasons article[data-impact='disadvantage'] {
  border-color: rgb(251 113 133 / 0.28);
}

.battle-analysis__reasons article > span {
  color: #81958c;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.battle-analysis__reasons h4 {
  margin-top: 0.28rem;
  font-size: 0.9rem;
}

.battle-analysis__reasons p {
  margin-top: 0.35rem;
  color: #a7b8b1;
  font-size: 0.72rem;
  line-height: 1.5;
}

.battle-analysis__reasons small {
  display: block;
  margin-top: 0.55rem;
  color: #64756e;
  font-size: 0.64rem;
}

.battle-analysis__next {
  margin-top: 0.85rem;
  border-radius: 0.75rem;
  background: rgb(4 120 87 / 0.16);
  padding: 0.75rem;
  color: #b7d9cc;
  font-size: 0.75rem;
}

.battle-replay-page.is-high-contrast {
  background: #000;
}

.battle-replay-page.is-high-contrast .battle-playback-panel,
.battle-replay-page.is-high-contrast .battle-result-panel,
.battle-replay-page.is-high-contrast .battle-tactical-log,
.battle-replay-page.is-high-contrast .battle-replay-settings {
  border-color: #fff;
  background: #000;
}

.battle-tactical-log {
  padding: clamp(1rem, 3vw, 1.5rem);
}

.battle-tactical-log__heading span {
  border-radius: 999px;
  background: rgb(15 31 27 / 0.92);
  padding: 0.4rem 0.65rem;
  color: #91a39b;
  font-size: 0.65rem;
}

.battle-tactical-log ol {
  display: grid;
  gap: 0.5rem;
  max-height: 24rem;
  margin-top: 1rem;
  overflow-y: auto;
}

.battle-tactical-log li {
  display: grid;
  grid-template-columns: 1.8rem minmax(8rem, 0.45fr) minmax(0, 1fr);
  align-items: center;
  gap: 0.65rem;
  border: 1px solid rgb(148 163 184 / 0.1);
  border-radius: 0.75rem;
  background: rgb(0 0 0 / 0.16);
  padding: 0.65rem;
}

.battle-tactical-log li > span {
  display: grid;
  width: 1.65rem;
  height: 1.65rem;
  place-items: center;
  border-radius: 50%;
  background: #13362a;
  color: #6ee7b7;
  font-size: 0.62rem;
  font-weight: 800;
}

.battle-tactical-log li p {
  color: #d6e5df;
  font-size: 0.72rem;
}

.battle-tactical-log code {
  overflow: hidden;
  color: #71827b;
  font-size: 0.6rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@keyframes replay-loader {
  to {
    transform: rotate(1turn);
  }
}

@media (max-width: 720px) {
  .battle-replay-page {
    min-height: 100dvh;
  }

  .battle-replay-header {
    grid-template-columns: auto minmax(0, 1fr);
    padding: 0.7rem 0.75rem;
  }

  .battle-replay-mode {
    display: none;
  }

  .battle-replay-content {
    gap: 0.65rem;
    padding: 0;
  }

  .battle-playback-panel,
  .battle-result-panel,
  .battle-tactical-log,
  .battle-replay-settings {
    margin-inline: 0.65rem;
    border-radius: 1rem;
  }

  .battle-playback-controls {
    gap: 0.35rem;
  }

  .battle-playback-controls button {
    padding: 0.5rem 0.62rem;
    font-size: 0.66rem;
  }

  .battle-result-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .battle-replay-settings__grid,
  .battle-analysis__reasons {
    grid-template-columns: 1fr;
  }

  .battle-tactical-log li {
    grid-template-columns: 1.7rem minmax(0, 1fr);
  }

  .battle-tactical-log code {
    grid-column: 2;
  }
}

@media (prefers-reduced-motion: reduce) {
  .battle-replay-page *,
  .battle-replay-page *::before,
  .battle-replay-page *::after {
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
    transition: none !important;
  }
}
</style>
