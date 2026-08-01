<script setup lang="ts">
import { computed } from 'vue';

import type {
  BattleReplayAction,
  BattleReplayActionPhase,
  BattleReplayBarrierStyle,
} from '../types';

const props = defineProps<{
  action: BattleReplayAction;
  phase: BattleReplayActionPhase;
  barrierBroken: boolean;
  barrierStyle: BattleReplayBarrierStyle | null;
  reducedMotion: boolean;
}>();

const visible = computed(() => ['impact', 'reaction'].includes(props.phase));
const outcome = computed(() => {
  if (!props.action.hit) return 'miss';
  if (props.barrierBroken) return 'barrier_break';
  if (props.action.barrierAbsorbed > 0) return 'barrier_absorb';
  if (props.action.fieldChange) return 'field';
  if (props.action.healing > 0 || props.action.barrierGain > 0) return 'support';
  if (props.action.damage > 0) return 'damage';
  return 'status';
});
</script>

<template>
  <div
    v-if="visible"
    class="battle-impact"
    :class="[
      `battle-impact--${action.targetSide}`,
      `battle-impact--${action.impactStyle}`,
      `battle-impact--motion-${action.motion}`,
      `battle-impact--${outcome}`,
      `battle-impact--barrier-${barrierStyle ?? 'neutral'}`,
      { 'battle-impact--reduced': reducedMotion },
    ]"
    data-testid="battle-impact-effect"
    :data-impact-outcome="outcome"
    aria-hidden="true"
  >
    <span class="battle-impact__ring" />
    <span class="battle-impact__burst" />
    <span class="battle-impact__mark battle-impact__mark--one" />
    <span class="battle-impact__mark battle-impact__mark--two" />
    <span class="battle-impact__mark battle-impact__mark--three" />
    <span class="battle-impact__fragments">
      <i v-for="fragment in 6" :key="fragment" />
    </span>
  </div>
</template>

<style scoped>
.battle-impact {
  position: absolute;
  z-index: 10;
  bottom: 34%;
  width: clamp(5rem, 12vw, 8rem);
  aspect-ratio: 1;
  pointer-events: none;
  --impact-primary: #f8fafc;
  --impact-secondary: #94a3b8;
}

.battle-impact--player {
  left: clamp(7%, 14vw, 22%);
}
.battle-impact--opponent {
  right: clamp(7%, 14vw, 22%);
}

.battle-impact__ring,
.battle-impact__burst,
.battle-impact__mark,
.battle-impact__fragments,
.battle-impact__fragments i {
  position: absolute;
}

.battle-impact__ring {
  inset: 10%;
  border: 0.18rem solid var(--impact-primary);
  border-radius: 50%;
  box-shadow: 0 0 1.4rem var(--impact-secondary);
  animation: impact-ring 520ms ease-out both;
}

.battle-impact__burst {
  inset: 20%;
  border-radius: 50%;
  background: radial-gradient(circle, #fff, var(--impact-primary) 24%, transparent 68%);
  filter: blur(1px);
  animation: impact-burst 420ms ease-out both;
}

.battle-impact__mark {
  top: 48%;
  left: 12%;
  width: 76%;
  height: 0.22rem;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, var(--impact-primary), transparent);
  box-shadow: 0 0 0.8rem var(--impact-secondary);
  transform: rotate(-24deg);
  animation: impact-mark 560ms ease-out both;
}

.battle-impact__mark--two {
  transform: rotate(18deg) scaleX(0.78);
}
.battle-impact__mark--three {
  transform: rotate(72deg) scaleX(0.54);
}

.battle-impact__fragments {
  inset: 0;
}
.battle-impact__fragments i {
  top: 44%;
  left: 48%;
  width: 0.46rem;
  height: 0.7rem;
  border-radius: 45% 55% 60% 40%;
  background: var(--impact-primary);
  box-shadow: 0 0 0.6rem var(--impact-secondary);
  opacity: 0;
}

.battle-impact--barrier_break .battle-impact__fragments i {
  animation: barrier-fragment 720ms ease-out both;
}

.battle-impact__fragments i:nth-child(1) {
  --fragment-x: -3.4rem;
  --fragment-y: -2.2rem;
}
.battle-impact__fragments i:nth-child(2) {
  --fragment-x: 3.1rem;
  --fragment-y: -2.8rem;
}
.battle-impact__fragments i:nth-child(3) {
  --fragment-x: -3.7rem;
  --fragment-y: 1.5rem;
}
.battle-impact__fragments i:nth-child(4) {
  --fragment-x: 3.5rem;
  --fragment-y: 1.8rem;
}
.battle-impact__fragments i:nth-child(5) {
  --fragment-x: -0.9rem;
  --fragment-y: -3.8rem;
}
.battle-impact__fragments i:nth-child(6) {
  --fragment-x: 1.2rem;
  --fragment-y: 3.6rem;
}

.battle-impact--ember {
  --impact-primary: #fdba74;
  --impact-secondary: #f97316;
}
.battle-impact--current {
  --impact-primary: #bae6fd;
  --impact-secondary: #0ea5e9;
}
.battle-impact--gale {
  --impact-primary: #ecfccb;
  --impact-secondary: #84cc16;
}
.battle-impact--stone {
  --impact-primary: #e7e5e4;
  --impact-secondary: #78716c;
}
.battle-impact--bloom {
  --impact-primary: #bbf7d0;
  --impact-secondary: #22c55e;
}
.battle-impact--venom {
  --impact-primary: #e9d5ff;
  --impact-secondary: #a855f7;
}
.battle-impact--resonance {
  --impact-primary: #cffafe;
  --impact-secondary: #06b6d4;
}
.battle-impact--support {
  --impact-primary: #a7f3d0;
  --impact-secondary: #10b981;
}

.battle-impact--motion-slash .battle-impact__ring,
.battle-impact--motion-bite .battle-impact__ring {
  opacity: 0.35;
}

.battle-impact--motion-slam .battle-impact__ring,
.battle-impact--motion-wave .battle-impact__ring {
  transform: scaleY(0.48);
}

.battle-impact--miss {
  opacity: 0.45;
  filter: grayscale(0.6);
  transform: translateY(-1.4rem);
}

.battle-impact--barrier_absorb .battle-impact__ring {
  border-style: double;
  border-width: 0.35rem;
}

.battle-impact--barrier-mineral {
  --impact-primary: #d6d3d1;
  --impact-secondary: #78716c;
}
.battle-impact--barrier-current {
  --impact-primary: #7dd3fc;
  --impact-secondary: #0284c7;
}
.battle-impact--barrier-resonance {
  --impact-primary: #67e8f9;
  --impact-secondary: #0891b2;
}
.battle-impact--barrier-bloom {
  --impact-primary: #86efac;
  --impact-secondary: #16a34a;
}
.battle-impact--barrier-thermal {
  --impact-primary: #fdba74;
  --impact-secondary: #ea580c;
}
.battle-impact--barrier-veil {
  --impact-primary: #ddd6fe;
  --impact-secondary: #7c3aed;
}

.battle-impact--reduced * {
  animation-duration: 1ms !important;
}

@keyframes impact-ring {
  from {
    opacity: 0;
    transform: scale(0.35);
  }
  45% {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: scale(1.35);
  }
}

@keyframes impact-burst {
  from {
    opacity: 0;
    transform: scale(0.2);
  }
  35% {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(1.55);
  }
}

@keyframes impact-mark {
  from {
    opacity: 0;
    clip-path: inset(0 100% 0 0);
  }
  30% {
    opacity: 1;
    clip-path: inset(0 0 0 0);
  }
  to {
    opacity: 0;
    clip-path: inset(0 0 0 100%);
  }
}

@keyframes barrier-fragment {
  0% {
    opacity: 0;
    transform: translate(0, 0) rotate(0);
  }
  22% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(var(--fragment-x), var(--fragment-y)) rotate(150deg);
  }
}

@media (max-width: 720px) {
  .battle-impact {
    bottom: 37%;
    width: 5.3rem;
  }
  .battle-impact--player {
    left: 9%;
  }
  .battle-impact--opponent {
    right: 9%;
  }
}
</style>
