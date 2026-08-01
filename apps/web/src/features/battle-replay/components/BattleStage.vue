<script setup lang="ts">
import { computed } from 'vue';

import type { BattleSpritePresentation } from '../presentation/sprite-catalog';
import type { BattleReplayBeat, BattleReplaySide, BattleReplaySummary } from '../types';
import BattleCombatantHud from './BattleCombatantHud.vue';
import BattleSprite, { type BattleSpritePose } from './BattleSprite.vue';

const props = defineProps<{
  beat: BattleReplayBeat;
  summary: BattleReplaySummary;
  playerSprite: BattleSpritePresentation;
  opponentSprite: BattleSpritePresentation;
  reducedMotion: boolean;
}>();

const action = computed(() => props.beat.action);
const targetSide = computed(() => action.value?.targetSide ?? null);
const damageValue = computed(() => action.value?.damage ?? 0);
const barrierValue = computed(() => action.value?.barrierAbsorbed ?? 0);
const healingValue = computed(() => action.value?.healing ?? 0);
const barrierGainValue = computed(() => action.value?.barrierGain ?? 0);

function poseFor(side: BattleReplaySide): BattleSpritePose {
  if (props.beat.kind === 'finish') {
    return props.summary.winnerSide === side ? 'victory' : 'defeat';
  }
  const currentAction = props.beat.action;
  if (!currentAction) return 'idle';
  if (currentAction.actorSide === side) {
    return ['barrier', 'healing', 'status', 'field'].includes(currentAction.archetype)
      ? 'defending'
      : currentAction.archetype === 'contact'
        ? 'moving'
        : 'acting';
  }
  if (currentAction.targetSide === side) {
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
  {
    'is-reduced': props.reducedMotion,
    'is-critical':
      props.beat.stateAfter.player.health / props.beat.stateAfter.player.maximumHealth <= 0.25 ||
      props.beat.stateAfter.opponent.health / props.beat.stateAfter.opponent.maximumHealth <= 0.25,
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
  >
    <div class="battle-stage__canopy" aria-hidden="true" />
    <div class="battle-stage__mist battle-stage__mist--far" aria-hidden="true" />
    <div class="battle-stage__mist battle-stage__mist--near" aria-hidden="true" />
    <div class="battle-stage__pressure" aria-hidden="true" />

    <div class="battle-stage__hud-grid">
      <BattleCombatantHud :combatant="beat.stateAfter.player" side="player" />
      <div class="battle-round-orb">
        <span>{{ beat.kind === 'intro' ? 'VS' : beat.round }}</span>
        <small>{{ beat.pressureLevel > 0 ? `Pressure ${beat.pressureLevel}` : 'Round' }}</small>
      </div>
      <BattleCombatantHud :combatant="beat.stateAfter.opponent" side="opponent" />
    </div>

    <div class="battle-stage__field">
      <div class="battle-stage__back-growth battle-stage__back-growth--left" aria-hidden="true" />
      <div class="battle-stage__back-growth battle-stage__back-growth--right" aria-hidden="true" />
      <div class="battle-stage__floor-glow" aria-hidden="true" />

      <div class="battle-combatant battle-combatant--player">
        <div v-if="beat.stateAfter.player.barrier > 0" class="battle-barrier" aria-hidden="true" />
        <BattleSprite
          :key="`${beat.id}:player`"
          :sprite="playerSprite"
          side="player"
          :pose="poseFor('player')"
          :reduced-motion="reducedMotion"
        />
        <p class="battle-combatant__caption">{{ beat.stateAfter.player.displayName }}</p>
      </div>

      <div
        v-if="action"
        :key="`${beat.id}:effect`"
        class="battle-technique-effect"
        :class="[
          `battle-technique-effect--${action.school}`,
          `battle-technique-effect--${action.archetype}`,
          `battle-technique-effect--from-${action.actorSide}`,
          { 'battle-technique-effect--miss': !action.hit },
        ]"
        aria-hidden="true"
      >
        <span class="battle-technique-effect__trail" />
        <span class="battle-technique-effect__core" />
        <span class="battle-technique-effect__impact" />
      </div>

      <div
        v-if="damageValue > 0"
        :key="`${beat.id}:damage`"
        class="battle-floating-number battle-floating-number--damage"
        :class="`battle-floating-number--${targetSide}`"
      >
        −{{ damageValue }}
      </div>
      <div
        v-if="barrierValue > 0"
        :key="`${beat.id}:absorbed`"
        class="battle-floating-number battle-floating-number--barrier"
        :class="`battle-floating-number--${targetSide}`"
      >
        ◇ {{ barrierValue }} absorbed
      </div>
      <div
        v-if="healingValue > 0 || barrierGainValue > 0"
        :key="`${beat.id}:recovery`"
        class="battle-floating-number battle-floating-number--recovery"
        :class="`battle-floating-number--${action?.actorSide ?? 'player'}`"
      >
        {{ healingValue > 0 ? `+${healingValue} HP` : `+${barrierGainValue} barrier` }}
      </div>

      <div class="battle-combatant battle-combatant--opponent">
        <div
          v-if="beat.stateAfter.opponent.barrier > 0"
          class="battle-barrier"
          aria-hidden="true"
        />
        <BattleSprite
          :key="`${beat.id}:opponent`"
          :sprite="opponentSprite"
          side="opponent"
          :pose="poseFor('opponent')"
          :reduced-motion="reducedMotion"
        />
        <p class="battle-combatant__caption">{{ beat.stateAfter.opponent.displayName }}</p>
      </div>
    </div>

    <div class="battle-stage__narration" aria-live="polite">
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

.camera-actor_focus .battle-stage__field,
.camera-target_focus .battle-stage__field,
.camera-critical_closeup .battle-stage__field,
.camera-finisher .battle-stage__field {
  animation: battle-camera-focus 1.5s ease-in-out both;
}

.camera-tracking_contact .battle-stage__field,
.camera-tracking_projectile .battle-stage__field {
  animation: battle-camera-track 1.35s ease-out both;
}

.camera-area_overview .battle-stage__field {
  animation: battle-camera-wide 1.6s ease-out both;
}

.camera-finisher .battle-stage__field {
  animation-duration: 2.2s;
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
  inset: 7.25rem 0 6.4rem;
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

@keyframes battle-camera-focus {
  0%,
  100% {
    transform: scale(1);
  }
  40%,
  68% {
    transform: scale(1.045);
  }
}

@keyframes battle-camera-track {
  0%,
  100% {
    transform: scale(1) translateX(0);
  }
  38% {
    transform: scale(1.035) translateX(1.2%);
  }
  64% {
    transform: scale(1.055) translateX(-0.8%);
  }
}

@keyframes battle-camera-wide {
  0% {
    transform: scale(1.035);
  }
  100% {
    transform: scale(1);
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
    inset: 8.5rem 0 6.6rem;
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
