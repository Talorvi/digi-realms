<script setup lang="ts">
import { computed } from 'vue';

import type { BattleSpritePresentation } from '../presentation/sprite-catalog';
import type {
  BattleReplayActionPhase,
  BattleReplayBeat,
  BattleReplaySide,
  BattleReplayState,
  BattleReplaySummary,
} from '../types';
import BattleCameraRig from './BattleCameraRig.vue';
import BattleCombatantHud from './BattleCombatantHud.vue';
import BattleFieldEffects from './BattleFieldEffects.vue';
import BattleImpactEffect from './BattleImpactEffect.vue';
import BattleSprite, { type BattleSpritePose } from './BattleSprite.vue';
import BattleStatusEffects from './BattleStatusEffects.vue';

const props = defineProps<{
  beat: BattleReplayBeat;
  summary: BattleReplaySummary;
  playerSprite: BattleSpritePresentation;
  opponentSprite: BattleSpritePresentation;
  reducedMotion: boolean;
  captions: boolean;
  announceActions: boolean;
  phase: BattleReplayActionPhase;
}>();

const action = computed(() => props.beat.action);
const targetSide = computed(() => action.value?.targetSide ?? null);
const damageValue = computed(() => action.value?.damage ?? 0);
const barrierValue = computed(() => action.value?.barrierAbsorbed ?? 0);
const healingValue = computed(() => action.value?.healing ?? 0);
const barrierGainValue = computed(() => action.value?.barrierGain ?? 0);
const impactVisible = computed(() => ['impact', 'reaction'].includes(props.phase));
const effectVisible = computed(
  () => action.value !== null && !['settled', 'recovery'].includes(props.phase),
);

const displayState = computed<BattleReplayState>(() => {
  const currentAction = action.value;
  if (!currentAction || ['settled', 'impact', 'reaction', 'recovery'].includes(props.phase)) {
    return props.beat.stateAfter;
  }
  if (props.phase === 'anticipation') return props.beat.stateBefore;

  const before = props.beat.stateBefore;
  const after = props.beat.stateAfter;
  if (currentAction.actorSide === 'player') {
    return Object.freeze({
      round: before.round,
      field: before.field,
      player: Object.freeze({ ...before.player, energy: after.player.energy }),
      opponent: before.opponent,
    });
  }
  return Object.freeze({
    round: before.round,
    field: before.field,
    player: before.player,
    opponent: Object.freeze({ ...before.opponent, energy: after.opponent.energy }),
  });
});

interface BarrierVisual {
  readonly style: NonNullable<(typeof props.beat.stateAfter.player)['barrierStyle']>;
  readonly broken: boolean;
}

function barrierVisualFor(side: BattleReplaySide): BarrierVisual | null {
  const before = props.beat.stateBefore[side];
  const after = props.beat.stateAfter[side];
  if (['anticipation', 'travel'].includes(props.phase) && before.barrier > 0) {
    return Object.freeze({ style: before.barrierStyle ?? 'neutral', broken: false });
  }
  if (after.barrier > 0) {
    return Object.freeze({ style: after.barrierStyle ?? 'neutral', broken: false });
  }
  const broken =
    impactVisible.value &&
    props.beat.action?.targetSide === side &&
    props.beat.action.barrierAbsorbed > 0 &&
    before.barrier > 0 &&
    after.barrier === 0;
  return broken ? Object.freeze({ style: before.barrierStyle ?? 'neutral', broken: true }) : null;
}

const playerBarrierVisual = computed(() => barrierVisualFor('player'));
const opponentBarrierVisual = computed(() => barrierVisualFor('opponent'));
const targetBarrierStyle = computed(() =>
  action.value ? props.beat.stateBefore[action.value.targetSide].barrierStyle : null,
);
const targetBarrierBroken = computed(() => {
  const currentAction = action.value;
  if (!currentAction || !impactVisible.value) return false;
  const before = props.beat.stateBefore[currentAction.targetSide];
  const after = props.beat.stateAfter[currentAction.targetSide];
  return currentAction.barrierAbsorbed > 0 && before.barrier > 0 && after.barrier === 0;
});

function poseFor(side: BattleReplaySide): BattleSpritePose {
  if (props.beat.kind === 'finish') {
    return props.summary.winnerSide === side ? 'victory' : 'defeat';
  }
  const currentAction = props.beat.action;
  if (!currentAction) return 'idle';
  if (currentAction.actorSide === side) {
    if (props.phase === 'anticipation') {
      return ['barrier', 'healing', 'status', 'field'].includes(currentAction.archetype)
        ? 'defending'
        : 'idle';
    }
    if (props.phase === 'travel') {
      return currentAction.archetype === 'contact' ? 'moving' : 'acting';
    }
    if (props.phase === 'impact') return 'acting';
    return 'idle';
  }
  if (currentAction.targetSide === side && impactVisible.value) {
    if (!currentAction.hit) return 'dodge';
    if (currentAction.damage > 0) return 'hit';
  }
  return 'idle';
}

const stageClasses = computed(() => [
  `school-${action.value?.school ?? 'body'}`,
  `beat-${props.beat.kind}`,
  `pressure-${Math.min(5, props.beat.pressureLevel)}`,
  `importance-${props.beat.importance}`,
  `camera-${props.beat.cameraCue}`,
  `actor-${action.value?.actorSide ?? 'none'}`,
  `motion-${action.value?.motion ?? 'none'}`,
  `trajectory-${action.value?.trajectory ?? 'none'}`,
  `impact-${action.value?.impactStyle ?? 'physical'}`,
  `shake-${action.value?.screenShake ?? 'none'}`,
  `phase-${props.phase}`,
  {
    'is-reduced': props.reducedMotion,
    'is-critical':
      displayState.value.player.health / displayState.value.player.maximumHealth <= 0.25 ||
      displayState.value.opponent.health / displayState.value.opponent.maximumHealth <= 0.25,
  },
]);
</script>

<template>
  <section
    class="battle-stage"
    :class="stageClasses"
    :aria-label="`Round ${beat.round || 1}: ${beat.narration}`"
    data-testid="battle-replay-stage"
    :data-importance="beat.importance"
    :data-camera-cue="beat.cameraCue"
    :data-motion="action?.motion ?? 'none'"
    :data-trajectory="action?.trajectory ?? 'none'"
    :data-impact-style="action?.impactStyle ?? 'physical'"
    :data-action-phase="phase"
    :data-field-key="displayState.field?.key ?? 'none'"
  >
    <div class="battle-stage__canopy" aria-hidden="true" />
    <div class="battle-stage__mist battle-stage__mist--far" aria-hidden="true" />
    <div class="battle-stage__mist battle-stage__mist--near" aria-hidden="true" />
    <div class="battle-stage__pressure" aria-hidden="true" />

    <div class="battle-stage__hud-grid">
      <BattleCombatantHud :combatant="displayState.player" side="player" />
      <div class="battle-round-orb">
        <span>{{ beat.kind === 'intro' ? 'VS' : beat.round }}</span>
        <small>{{ beat.pressureLevel > 0 ? `Pressure ${beat.pressureLevel}` : 'Round' }}</small>
      </div>
      <BattleCombatantHud :combatant="displayState.opponent" side="opponent" />
    </div>

    <BattleCameraRig :beat="beat" :phase="phase" :reduced-motion="reducedMotion">
      <div class="battle-stage__field">
        <BattleFieldEffects :field="displayState.field" :reduced-motion="reducedMotion" />
        <div class="battle-stage__back-growth battle-stage__back-growth--left" aria-hidden="true" />
        <div
          class="battle-stage__back-growth battle-stage__back-growth--right"
          aria-hidden="true"
        />
        <div class="battle-stage__floor-glow" aria-hidden="true" />

        <div class="battle-combatant battle-combatant--player">
          <div
            v-if="playerBarrierVisual"
            class="battle-barrier"
            :class="[
              `battle-barrier--${playerBarrierVisual.style}`,
              { 'battle-barrier--broken': playerBarrierVisual.broken },
            ]"
            aria-hidden="true"
          >
            <span />
            <i />
          </div>
          <BattleStatusEffects
            :statuses="displayState.player.statuses"
            side="player"
            :reduced-motion="reducedMotion"
          />
          <BattleSprite
            :key="`${beat.id}:player`"
            :sprite="playerSprite"
            side="player"
            :pose="poseFor('player')"
            :reduced-motion="reducedMotion"
          />
          <p class="battle-combatant__caption">{{ displayState.player.displayName }}</p>
        </div>

        <div
          v-if="effectVisible && action"
          :key="`${beat.id}:effect`"
          class="battle-technique-effect"
          :class="[
            `battle-technique-effect--${action.school}`,
            `battle-technique-effect--${action.archetype}`,
            `battle-technique-effect--motion-${action.motion}`,
            `battle-technique-effect--trajectory-${action.trajectory}`,
            `battle-technique-effect--impact-${action.impactStyle}`,
            `battle-technique-effect--from-${action.actorSide}`,
            { 'battle-technique-effect--miss': !action.hit },
          ]"
          aria-hidden="true"
        >
          <span class="battle-technique-effect__trail" />
          <span class="battle-technique-effect__core" />
        </div>

        <BattleImpactEffect
          v-if="action"
          :action="action"
          :phase="phase"
          :barrier-broken="targetBarrierBroken"
          :barrier-style="targetBarrierStyle"
          :reduced-motion="reducedMotion"
        />

        <div
          v-if="impactVisible && damageValue > 0"
          :key="`${beat.id}:damage`"
          class="battle-floating-number battle-floating-number--damage"
          :class="`battle-floating-number--${targetSide}`"
        >
          −{{ damageValue }}
        </div>
        <div
          v-if="impactVisible && barrierValue > 0"
          :key="`${beat.id}:absorbed`"
          class="battle-floating-number battle-floating-number--barrier"
          :class="`battle-floating-number--${targetSide}`"
        >
          ◇ {{ barrierValue }} absorbed
        </div>
        <div
          v-if="impactVisible && (healingValue > 0 || barrierGainValue > 0)"
          :key="`${beat.id}:recovery`"
          class="battle-floating-number battle-floating-number--recovery"
          :class="`battle-floating-number--${action?.actorSide ?? 'player'}`"
        >
          {{ healingValue > 0 ? `+${healingValue} HP` : `+${barrierGainValue} barrier` }}
        </div>

        <div class="battle-combatant battle-combatant--opponent">
          <div
            v-if="opponentBarrierVisual"
            class="battle-barrier"
            :class="[
              `battle-barrier--${opponentBarrierVisual.style}`,
              { 'battle-barrier--broken': opponentBarrierVisual.broken },
            ]"
            aria-hidden="true"
          >
            <span />
            <i />
          </div>
          <BattleStatusEffects
            :statuses="displayState.opponent.statuses"
            side="opponent"
            :reduced-motion="reducedMotion"
          />
          <BattleSprite
            :key="`${beat.id}:opponent`"
            :sprite="opponentSprite"
            side="opponent"
            :pose="poseFor('opponent')"
            :reduced-motion="reducedMotion"
          />
          <p class="battle-combatant__caption">{{ displayState.opponent.displayName }}</p>
        </div>
      </div>
    </BattleCameraRig>

    <div
      class="battle-stage__narration"
      :class="{ 'battle-stage__narration--hidden': !captions }"
      :aria-live="announceActions ? 'polite' : 'off'"
    >
      <p v-if="action" class="battle-stage__technique-name">{{ action.techniqueName }}</p>
      <p>{{ beat.narration }}</p>
    </div>
  </section>
</template>

<style scoped>
.battle-stage {
  --school-primary: #a7f3d0;
  --school-secondary: #22c55e;
  position: relative;
  isolation: isolate;
  min-height: clamp(30rem, 70vh, 49rem);
  overflow: hidden;
  border: 1px solid rgb(52 211 153 / 0.16);
  border-radius: clamp(1rem, 2vw, 1.75rem);
  background:
    radial-gradient(circle at 50% 77%, rgb(43 111 72 / 0.32), transparent 28%),
    radial-gradient(circle at 18% 18%, rgb(45 212 191 / 0.11), transparent 27%),
    linear-gradient(180deg, #071411 0%, #0b2119 52%, #09120f 100%);
  box-shadow:
    0 32px 80px rgb(0 0 0 / 0.42),
    inset 0 0 90px rgb(0 0 0 / 0.42);
}

.importance-critical,
.importance-finisher {
  box-shadow:
    0 32px 90px rgb(0 0 0 / 0.5),
    inset 0 0 110px rgb(127 29 29 / 0.2);
}

.school-ember {
  --school-primary: #fdba74;
  --school-secondary: #f97316;
}

.school-current {
  --school-primary: #7dd3fc;
  --school-secondary: #0ea5e9;
}

.school-gale {
  --school-primary: #d9f99d;
  --school-secondary: #84cc16;
}

.school-stone {
  --school-primary: #d6d3d1;
  --school-secondary: #a8a29e;
}

.school-bloom {
  --school-primary: #f0abfc;
  --school-secondary: #a855f7;
}

.school-venom {
  --school-primary: #bef264;
  --school-secondary: #65a30d;
}

.school-resonance {
  --school-primary: #67e8f9;
  --school-secondary: #8b5cf6;
}

.battle-stage__canopy {
  position: absolute;
  z-index: -1;
  inset: -14% -5% auto;
  height: 47%;
  background:
    radial-gradient(ellipse at 8% 5%, #183c2d 0 19%, transparent 20%),
    radial-gradient(ellipse at 28% 0%, #102b22 0 22%, transparent 23%),
    radial-gradient(ellipse at 53% -5%, #163526 0 24%, transparent 25%),
    radial-gradient(ellipse at 78% 0%, #102b22 0 23%, transparent 24%),
    radial-gradient(ellipse at 96% 4%, #17382a 0 18%, transparent 19%);
  filter: blur(2px) drop-shadow(0 20px 18px rgb(0 0 0 / 0.35));
}

.battle-stage__mist {
  position: absolute;
  z-index: -1;
  left: -30%;
  width: 160%;
  border-radius: 50%;
  background: radial-gradient(ellipse, rgb(167 243 208 / 0.09), transparent 68%);
  filter: blur(14px);
  pointer-events: none;
}

.battle-stage__mist--far {
  top: 29%;
  height: 22%;
  animation: mist-drift 16s ease-in-out infinite alternate;
}

.battle-stage__mist--near {
  bottom: 9%;
  height: 17%;
  opacity: 0.72;
  animation: mist-drift 11s ease-in-out infinite alternate-reverse;
}

.battle-stage__pressure {
  position: absolute;
  z-index: 7;
  inset: 0;
  border-radius: inherit;
  background:
    radial-gradient(circle at center, transparent 46%, rgb(127 29 29 / 0.16) 100%),
    linear-gradient(180deg, rgb(251 146 60 / 0.04), transparent 42%);
  opacity: 0;
  pointer-events: none;
  transition: opacity 500ms ease;
}

.pressure-1 .battle-stage__pressure {
  opacity: 0.3;
}

.pressure-2 .battle-stage__pressure {
  opacity: 0.45;
}

.pressure-3 .battle-stage__pressure,
.pressure-4 .battle-stage__pressure,
.pressure-5 .battle-stage__pressure {
  opacity: 0.62;
  animation: pressure-pulse 1.2s ease-in-out infinite alternate;
}

.battle-stage__hud-grid {
  position: relative;
  z-index: 9;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: start;
  gap: clamp(0.5rem, 1.5vw, 1rem);
  padding: clamp(0.75rem, 2vw, 1.35rem);
}

.battle-round-orb {
  display: grid;
  min-width: 4.25rem;
  min-height: 4.25rem;
  place-content: center;
  border: 1px solid rgb(103 232 249 / 0.22);
  border-radius: 50%;
  background: radial-gradient(circle, rgb(8 47 42 / 0.95), rgb(4 16 14 / 0.88));
  color: #ecfeff;
  text-align: center;
  box-shadow:
    0 0 0 5px rgb(6 78 59 / 0.18),
    0 8px 24px rgb(0 0 0 / 0.32);
}

.battle-round-orb span {
  font-size: 1.15rem;
  font-weight: 850;
  line-height: 1;
}

.battle-round-orb small {
  margin-top: 0.25rem;
  color: #6ee7b7;
  font-size: 0.52rem;
  font-weight: 750;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.battle-stage__field {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 0 clamp(0.75rem, 5vw, 5rem);
}

.battle-stage__field::before {
  position: absolute;
  z-index: -2;
  right: -10%;
  bottom: -25%;
  left: -10%;
  height: 54%;
  border-radius: 50% 50% 0 0;
  background:
    radial-gradient(circle at 18% 27%, rgb(134 239 172 / 0.18) 0 2px, transparent 3px),
    radial-gradient(circle at 72% 39%, rgb(103 232 249 / 0.12) 0 2px, transparent 3px),
    linear-gradient(180deg, #153526, #0a1711 68%);
  box-shadow:
    inset 0 16px 42px rgb(110 231 183 / 0.08),
    0 -18px 50px rgb(0 0 0 / 0.24);
  transform: perspective(420px) rotateX(55deg);
  transform-origin: center bottom;
}

.battle-stage__floor-glow {
  position: absolute;
  z-index: -1;
  right: 19%;
  bottom: 5%;
  left: 19%;
  height: 18%;
  border-radius: 50%;
  background: radial-gradient(
    ellipse,
    color-mix(in srgb, var(--school-primary) 22%, transparent),
    transparent 68%
  );
  filter: blur(8px);
  opacity: 0.62;
  transition: background 400ms ease;
}

.battle-stage__back-growth {
  position: absolute;
  z-index: -1;
  bottom: 3%;
  width: 10rem;
  height: 13rem;
  opacity: 0.48;
  filter: blur(0.5px);
}

.battle-stage__back-growth::before,
.battle-stage__back-growth::after {
  position: absolute;
  bottom: 0;
  border-radius: 50% 50% 20% 20%;
  background: linear-gradient(90deg, #183b29, #24593d 48%, #102a1d);
  content: '';
}

.battle-stage__back-growth::before {
  left: 15%;
  width: 4.3rem;
  height: 8.5rem;
  box-shadow: 2.5rem -2rem 0 -0.8rem #1d4933;
}

.battle-stage__back-growth::after {
  right: 5%;
  width: 5.8rem;
  height: 4.1rem;
  border-radius: 60% 60% 32% 32%;
}

.battle-stage__back-growth--left {
  left: -1.5rem;
}

.battle-stage__back-growth--right {
  right: -1.5rem;
  transform: scaleX(-1);
}

.battle-combatant {
  position: relative;
  z-index: 2;
  display: grid;
  place-items: center;
}

.battle-combatant__caption {
  position: absolute;
  bottom: -0.2rem;
  max-width: 12rem;
  overflow: hidden;
  border: 1px solid rgb(167 243 208 / 0.12);
  border-radius: 999px;
  background: rgb(3 12 10 / 0.66);
  padding: 0.25rem 0.7rem;
  color: #d1fae5;
  font-size: 0.68rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
  backdrop-filter: blur(8px);
}

.battle-barrier {
  position: absolute;
  z-index: 4;
  inset: 13% 4% 2%;
  border: 2px solid rgb(125 211 252 / 0.48);
  border-radius: 48% 52% 46% 54%;
  background: radial-gradient(
    circle at 42% 35%,
    rgb(186 230 253 / 0.11),
    rgb(14 165 233 / 0.04) 65%,
    transparent 67%
  );
  box-shadow:
    inset 0 0 22px rgb(125 211 252 / 0.16),
    0 0 24px rgb(14 165 233 / 0.18);
  animation: barrier-breathe 1.5s ease-in-out infinite alternate;
  pointer-events: none;
}

.battle-barrier span,
.battle-barrier i {
  position: absolute;
  display: block;
  pointer-events: none;
}

.battle-barrier span {
  inset: 12%;
  border: 1px solid rgb(255 255 255 / 0.16);
  border-radius: inherit;
}

.battle-barrier i {
  inset: 24%;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(255 255 255 / 0.12), transparent 64%);
}

.battle-barrier--mineral {
  border-color: rgb(214 211 209 / 0.66);
  border-radius: 46% 54% 42% 58%;
  background:
    linear-gradient(132deg, transparent 0 29%, rgb(231 229 228 / 0.13) 30% 32%, transparent 33%),
    linear-gradient(48deg, transparent 0 44%, rgb(168 162 158 / 0.16) 45% 48%, transparent 49%),
    radial-gradient(circle at 42% 35%, rgb(214 211 209 / 0.12), transparent 66%);
  box-shadow:
    inset 0 0 24px rgb(120 113 108 / 0.22),
    0 0 24px rgb(214 211 209 / 0.14);
  clip-path: polygon(50% 0, 85% 9%, 100% 42%, 91% 78%, 63% 100%, 23% 91%, 0 61%, 8% 22%);
}

.battle-barrier--current {
  border-color: rgb(125 211 252 / 0.58);
  background:
    repeating-radial-gradient(
      ellipse at 42% 42%,
      transparent 0 13px,
      rgb(56 189 248 / 0.09) 14px 16px
    ),
    radial-gradient(circle at 42% 35%, rgb(186 230 253 / 0.13), transparent 68%);
  filter: saturate(1.15);
}

.battle-barrier--resonance {
  border-color: rgb(103 232 249 / 0.58);
  border-radius: 50%;
  background: conic-gradient(
    from 22deg,
    rgb(103 232 249 / 0.08),
    transparent 18%,
    rgb(139 92 246 / 0.11) 36%,
    transparent 55%,
    rgb(103 232 249 / 0.08)
  );
  box-shadow:
    inset 0 0 20px rgb(139 92 246 / 0.18),
    0 0 0 0.45rem rgb(103 232 249 / 0.05),
    0 0 28px rgb(139 92 246 / 0.2);
}

.battle-barrier--bloom {
  border-color: rgb(134 239 172 / 0.58);
  background:
    radial-gradient(circle at 24% 28%, rgb(240 171 252 / 0.16) 0 5%, transparent 6%),
    radial-gradient(circle at 72% 23%, rgb(134 239 172 / 0.14) 0 6%, transparent 7%),
    radial-gradient(circle at 68% 72%, rgb(240 171 252 / 0.12) 0 4%, transparent 5%),
    radial-gradient(circle at 42% 42%, rgb(74 222 128 / 0.1), transparent 68%);
  box-shadow:
    inset 0 0 22px rgb(74 222 128 / 0.14),
    0 0 26px rgb(192 132 252 / 0.16);
}

.battle-barrier--thermal {
  border-color: rgb(253 186 116 / 0.62);
  background:
    repeating-radial-gradient(
      ellipse at 42% 52%,
      transparent 0 15px,
      rgb(249 115 22 / 0.08) 16px 19px
    ),
    radial-gradient(circle, rgb(251 146 60 / 0.13), transparent 68%);
  box-shadow:
    inset 0 0 26px rgb(249 115 22 / 0.18),
    0 0 28px rgb(251 146 60 / 0.2);
  filter: blur(0.3px);
}

.battle-barrier--veil {
  border-color: rgb(203 213 225 / 0.32);
  background:
    linear-gradient(105deg, transparent 12%, rgb(226 232 240 / 0.08) 35%, transparent 58%),
    radial-gradient(circle, rgb(148 163 184 / 0.08), transparent 70%);
  box-shadow:
    inset 0 0 26px rgb(15 23 42 / 0.28),
    0 0 22px rgb(148 163 184 / 0.12);
  filter: blur(0.6px);
}

.battle-barrier--broken {
  animation: barrier-break 760ms ease-out both;
}

.battle-barrier--broken span {
  background: repeating-linear-gradient(
    118deg,
    transparent 0 22%,
    rgb(255 255 255 / 0.4) 23% 24%,
    transparent 25% 38%
  );
}

.battle-technique-effect {
  position: absolute;
  z-index: 6;
  top: 48%;
  left: 50%;
  width: min(34vw, 23rem);
  height: 5rem;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.battle-technique-effect__trail,
.battle-technique-effect__core,
.battle-technique-effect__impact {
  position: absolute;
  display: block;
}

.battle-technique-effect__trail {
  top: 50%;
  left: 8%;
  width: 55%;
  height: 0.38rem;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, var(--school-primary), var(--school-secondary));
  box-shadow: 0 0 18px var(--school-primary);
  transform: translateY(-50%);
  animation: effect-travel 1.05s ease-out both;
}

.battle-technique-effect__core {
  top: 50%;
  left: 60%;
  width: 2.25rem;
  height: 2.25rem;
  border: 2px solid color-mix(in srgb, white 55%, var(--school-primary));
  border-radius: 50%;
  background: radial-gradient(
    circle at 35% 32%,
    white,
    var(--school-primary) 32%,
    var(--school-secondary) 75%
  );
  box-shadow:
    0 0 18px var(--school-primary),
    0 0 38px color-mix(in srgb, var(--school-secondary) 62%, transparent);
  transform: translate(-50%, -50%);
  animation: effect-core 1.1s ease-out both;
}

.battle-technique-effect__impact {
  top: 50%;
  right: 5%;
  width: 5.5rem;
  height: 5.5rem;
  border: 3px solid var(--school-primary);
  border-radius: 50%;
  background: radial-gradient(
    circle,
    color-mix(in srgb, white 70%, var(--school-primary)) 0 5%,
    var(--school-primary) 6% 16%,
    transparent 58%
  );
  box-shadow: 0 0 30px color-mix(in srgb, var(--school-secondary) 75%, transparent);
  opacity: 0;
  transform: translateY(-50%) scale(0.2);
  animation: effect-impact 1.15s 380ms ease-out both;
}

.battle-technique-effect--from-opponent {
  transform: translate(-50%, -50%) scaleX(-1);
}

.battle-technique-effect--contact .battle-technique-effect__trail,
.battle-technique-effect--contact .battle-technique-effect__core {
  opacity: 0.45;
  filter: blur(2px);
}

.battle-technique-effect--motion-slash .battle-technique-effect__core {
  opacity: 0;
}

.battle-technique-effect--motion-slash .battle-technique-effect__impact {
  border: 0;
  border-radius: 0;
  background: repeating-linear-gradient(
    116deg,
    transparent 0 23%,
    var(--school-primary) 24% 28%,
    transparent 29% 42%
  );
  box-shadow: 0 0 20px var(--school-secondary);
}

.battle-technique-effect--motion-bite .battle-technique-effect__impact {
  border-width: 6px 2px;
  border-color: var(--school-primary) transparent;
  background: radial-gradient(
    ellipse,
    transparent 0 33%,
    var(--school-secondary) 35% 40%,
    transparent 42%
  );
  clip-path: polygon(
    0 20%,
    22% 0,
    50% 20%,
    78% 0,
    100% 20%,
    72% 50%,
    100% 80%,
    78% 100%,
    50% 80%,
    22% 100%,
    0 80%,
    28% 50%
  );
}

.battle-technique-effect--motion-charge .battle-technique-effect__trail,
.battle-technique-effect--motion-pounce .battle-technique-effect__trail {
  height: 1rem;
  filter: blur(1px);
}

.battle-technique-effect--motion-beam .battle-technique-effect__trail {
  width: 72%;
  height: 0.85rem;
  border: 1px solid color-mix(in srgb, white 72%, var(--school-primary));
  background: linear-gradient(
    90deg,
    transparent,
    white 38%,
    var(--school-primary) 62%,
    var(--school-secondary)
  );
}

.battle-technique-effect--motion-beam .battle-technique-effect__core {
  width: 1.35rem;
  height: 1.35rem;
}

.battle-technique-effect--motion-slam {
  top: 67%;
}

.battle-technique-effect--motion-slam .battle-technique-effect__trail {
  top: 6%;
  left: 62%;
  width: 0.8rem;
  height: 62%;
  transform-origin: center bottom;
}

.battle-technique-effect--motion-slam .battle-technique-effect__impact {
  top: 88%;
  width: 7rem;
  height: 2.8rem;
  border-radius: 50%;
}

.battle-technique-effect--motion-cloud {
  width: min(52vw, 34rem);
  height: 9rem;
}

.battle-technique-effect--motion-cloud .battle-technique-effect__trail {
  top: 18%;
  width: 80%;
  height: 6rem;
  border-radius: 50%;
  background:
    radial-gradient(circle at 20% 52%, var(--school-primary) 0 10%, transparent 31%),
    radial-gradient(circle at 46% 35%, var(--school-primary) 0 11%, transparent 32%),
    radial-gradient(circle at 72% 55%, var(--school-secondary) 0 12%, transparent 34%);
  filter: blur(9px);
  opacity: 0.58;
}

.battle-technique-effect--motion-counter .battle-technique-effect__impact {
  box-shadow:
    0 0 0 1rem color-mix(in srgb, var(--school-primary) 11%, transparent),
    0 0 0 2rem color-mix(in srgb, var(--school-secondary) 7%, transparent),
    0 0 30px var(--school-secondary);
}

.battle-technique-effect--motion-field {
  top: 66%;
  width: min(64vw, 44rem);
  height: 9rem;
}

.battle-technique-effect--motion-field .battle-technique-effect__core {
  top: 75%;
  width: 16rem;
  height: 4rem;
  border-radius: 50%;
}

.battle-technique-effect--trajectory-lob .battle-technique-effect__trail,
.battle-technique-effect--trajectory-arc .battle-technique-effect__trail {
  border-radius: 90% 10% 80% 20%;
  transform: translateY(-50%) rotate(-9deg);
}

.battle-technique-effect--trajectory-cone .battle-technique-effect__trail {
  height: 4.8rem;
  clip-path: polygon(0 45%, 100% 0, 100% 100%, 0 55%);
  opacity: 0.65;
}

.battle-technique-effect--impact-support .battle-technique-effect__impact {
  border-style: dashed;
  background: radial-gradient(
    circle,
    rgb(255 255 255 / 0.55),
    var(--school-primary) 6% 12%,
    transparent 58%
  );
}

.battle-technique-effect--wave {
  width: min(47vw, 32rem);
}

.battle-technique-effect--wave .battle-technique-effect__trail {
  top: 12%;
  width: 82%;
  height: 4rem;
  border: 2px solid var(--school-primary);
  border-width: 2px 0;
  border-radius: 50%;
  background: repeating-radial-gradient(
    ellipse at left,
    transparent 0 12px,
    color-mix(in srgb, var(--school-primary) 42%, transparent) 13px 15px
  );
  box-shadow: none;
}

.battle-technique-effect--barrier,
.battle-technique-effect--healing,
.battle-technique-effect--status,
.battle-technique-effect--field {
  left: 26%;
  width: 10rem;
}

.battle-technique-effect--from-opponent.battle-technique-effect--barrier,
.battle-technique-effect--from-opponent.battle-technique-effect--healing,
.battle-technique-effect--from-opponent.battle-technique-effect--status,
.battle-technique-effect--from-opponent.battle-technique-effect--field {
  left: 74%;
}

.battle-technique-effect--barrier .battle-technique-effect__trail,
.battle-technique-effect--healing .battle-technique-effect__trail,
.battle-technique-effect--status .battle-technique-effect__trail,
.battle-technique-effect--field .battle-technique-effect__trail {
  display: none;
}

.battle-technique-effect--barrier .battle-technique-effect__core,
.battle-technique-effect--healing .battle-technique-effect__core,
.battle-technique-effect--status .battle-technique-effect__core,
.battle-technique-effect--field .battle-technique-effect__core {
  left: 50%;
  width: 5rem;
  height: 5rem;
  background: radial-gradient(
    circle,
    color-mix(in srgb, white 60%, var(--school-primary)),
    transparent 68%
  );
  animation: support-rise 1.25s ease-out both;
}

.battle-technique-effect--barrier .battle-technique-effect__impact,
.battle-technique-effect--healing .battle-technique-effect__impact,
.battle-technique-effect--status .battle-technique-effect__impact,
.battle-technique-effect--field .battle-technique-effect__impact {
  right: 50%;
  transform: translate(50%, -50%);
}

.battle-technique-effect--miss .battle-technique-effect__impact {
  animation-name: effect-miss;
}

.battle-floating-number {
  position: absolute;
  z-index: 11;
  top: 35%;
  border: 1px solid rgb(255 255 255 / 0.13);
  border-radius: 999px;
  background: rgb(4 10 9 / 0.75);
  padding: 0.3rem 0.65rem;
  font-size: clamp(0.72rem, 1.8vw, 1rem);
  font-weight: 850;
  font-variant-numeric: tabular-nums;
  text-shadow: 0 2px 8px rgb(0 0 0 / 0.7);
  animation: floating-number 1.25s ease-out both;
  backdrop-filter: blur(8px);
}

.battle-floating-number--player {
  left: 18%;
}

.battle-floating-number--opponent {
  right: 18%;
}

.battle-floating-number--damage {
  color: #fecaca;
}

.battle-floating-number--barrier {
  top: 43%;
  color: #bae6fd;
  font-size: 0.7rem;
}

.battle-floating-number--recovery {
  color: #bbf7d0;
}

.battle-stage__narration {
  position: absolute;
  z-index: 12;
  right: clamp(0.75rem, 3vw, 2.5rem);
  bottom: clamp(0.75rem, 2vw, 1.4rem);
  left: clamp(0.75rem, 3vw, 2.5rem);
  min-height: 4.65rem;
  border: 1px solid rgb(110 231 183 / 0.18);
  border-radius: 1rem;
  background: linear-gradient(90deg, rgb(3 12 10 / 0.91), rgb(5 22 17 / 0.79));
  padding: 0.85rem 1rem;
  color: #d6e5df;
  font-size: clamp(0.76rem, 1.5vw, 0.92rem);
  line-height: 1.5;
  box-shadow: 0 16px 32px rgb(0 0 0 / 0.22);
  backdrop-filter: blur(12px);
}

.battle-stage__narration--hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
}

.battle-stage__technique-name {
  margin-bottom: 0.15rem;
  color: var(--school-primary);
  font-size: clamp(0.82rem, 1.6vw, 1rem);
  font-weight: 850;
  letter-spacing: 0.02em;
}

.is-critical:not(.beat-finish) {
  box-shadow:
    0 32px 80px rgb(0 0 0 / 0.42),
    inset 0 0 90px rgb(127 29 29 / 0.18);
}

.is-reduced *,
.is-reduced *::before,
.is-reduced *::after {
  animation-duration: 1ms !important;
  animation-iteration-count: 1 !important;
}

@keyframes mist-drift {
  from {
    transform: translateX(-4%);
  }
  to {
    transform: translateX(4%);
  }
}

@keyframes pressure-pulse {
  from {
    filter: brightness(0.85);
  }
  to {
    filter: brightness(1.15);
  }
}

@keyframes barrier-breathe {
  from {
    opacity: 0.58;
    transform: scale(0.98) rotate(-1deg);
  }
  to {
    opacity: 0.9;
    transform: scale(1.03) rotate(1deg);
  }
}

@keyframes barrier-break {
  0% {
    opacity: 0.95;
    transform: scale(1);
  }
  38% {
    opacity: 1;
    transform: scale(1.08) rotate(2deg);
  }
  100% {
    opacity: 0;
    transform: scale(1.24) rotate(-5deg);
  }
}

@keyframes effect-travel {
  0% {
    opacity: 0;
    transform: translate(-18%, -50%) scaleX(0.1);
  }
  30% {
    opacity: 1;
  }
  78% {
    opacity: 1;
    transform: translate(45%, -50%) scaleX(1);
  }
  100% {
    opacity: 0;
    transform: translate(68%, -50%) scaleX(0.3);
  }
}

@keyframes effect-core {
  0% {
    opacity: 0;
    transform: translate(-250%, -50%) scale(0.3);
  }
  25% {
    opacity: 1;
  }
  78% {
    opacity: 1;
    transform: translate(170%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(230%, -50%) scale(0.2);
  }
}

@keyframes effect-impact {
  0% {
    opacity: 0;
    transform: translateY(-50%) scale(0.2);
  }
  28% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(-50%) scale(1.45);
  }
}

@keyframes effect-miss {
  0% {
    opacity: 0.6;
    transform: translate(1rem, -90%) scale(0.25);
  }
  100% {
    opacity: 0;
    transform: translate(3.5rem, -160%) scale(1.1);
  }
}

@keyframes support-rise {
  0% {
    opacity: 0;
    transform: translate(-50%, 90%) scale(0.25);
  }
  45% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -110%) scale(1.45);
  }
}

@keyframes floating-number {
  0% {
    opacity: 0;
    transform: translateY(1rem) scale(0.82);
  }
  25% {
    opacity: 1;
    transform: translateY(0) scale(1.06);
  }
  100% {
    opacity: 0;
    transform: translateY(-2.2rem) scale(0.96);
  }
}

@media (max-width: 720px) {
  .battle-stage {
    min-height: 34rem;
    border-radius: 0;
  }

  .battle-stage__hud-grid {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }

  .battle-round-orb {
    position: absolute;
    top: 5.2rem;
    left: 50%;
    min-width: 3.3rem;
    min-height: 3.3rem;
    transform: translateX(-50%);
  }

  .battle-stage__field {
    padding-inline: 0.1rem;
  }

  .battle-technique-effect {
    width: 42vw;
  }

  .battle-floating-number--player {
    left: 7%;
  }

  .battle-floating-number--opponent {
    right: 7%;
  }

  .battle-stage__narration {
    min-height: 5.25rem;
    padding: 0.7rem 0.8rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .battle-stage *,
  .battle-stage *::before,
  .battle-stage *::after {
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
    transition: none !important;
  }
}
</style>
