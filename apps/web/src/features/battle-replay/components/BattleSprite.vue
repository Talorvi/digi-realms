<script setup lang="ts">
import { computed } from 'vue';

import type { BattleSpritePresentation } from '../presentation/sprite-catalog';
import type { BattleReplaySide } from '../types';

export type BattleSpritePose =
  'idle' | 'acting' | 'moving' | 'defending' | 'hit' | 'dodge' | 'victory' | 'defeat';

const props = defineProps<{
  sprite: BattleSpritePresentation;
  side: BattleReplaySide;
  pose: BattleSpritePose;
  reducedMotion: boolean;
}>();

const rowByPose: Readonly<Record<BattleSpritePose, number>> = Object.freeze({
  idle: 0,
  moving: 1,
  defeat: 2,
  defending: 3,
  acting: 4,
  victory: 5,
  hit: 6,
  dodge: 1,
});

const spriteStyle = computed(() => ({
  '--battle-sprite-sheet': `url("${props.sprite.sheetUrl}")`,
  '--battle-sprite-row': `${rowByPose[props.pose] * -64}px`,
  '--battle-sprite-scale': String(props.sprite.scale),
  '--battle-sprite-ground-offset': `${props.sprite.groundOffset}px`,
}));
</script>

<template>
  <div
    class="battle-sprite-slot"
    :class="[
      `battle-sprite-slot--${side}`,
      `battle-sprite-slot--${pose}`,
      { 'is-reduced': reducedMotion },
    ]"
    :style="spriteStyle"
    :aria-label="`${sprite.label} temporary battle sprite`"
  >
    <div class="battle-sprite-shadow" />
    <div class="battle-sprite-frame" />
  </div>
</template>

<style scoped>
.battle-sprite-slot {
  position: relative;
  width: clamp(8rem, 19vw, 14rem);
  height: clamp(8.5rem, 20vw, 14.5rem);
  transform-origin: 50% 100%;
  will-change: transform, filter;
}

.battle-sprite-frame {
  position: absolute;
  left: 50%;
  bottom: calc(1.25rem + var(--battle-sprite-ground-offset));
  width: 64px;
  height: 64px;
  background-image: var(--battle-sprite-sheet);
  background-repeat: no-repeat;
  background-position-x: 0;
  background-position-y: var(--battle-sprite-row);
  image-rendering: pixelated;
  transform: translateX(-50%) scale(var(--battle-sprite-scale));
  transform-origin: 50% 100%;
  animation: battle-sprite-frames 880ms steps(8) infinite;
  filter: drop-shadow(0 8px 8px rgb(0 0 0 / 0.46));
}

.battle-sprite-slot--opponent .battle-sprite-frame {
  transform: translateX(-50%) scaleX(-1) scale(var(--battle-sprite-scale));
}

.battle-sprite-shadow {
  position: absolute;
  left: 50%;
  bottom: 0.85rem;
  width: 65%;
  height: 1.25rem;
  border-radius: 999px;
  background: radial-gradient(ellipse, rgb(0 0 0 / 0.52), transparent 72%);
  transform: translateX(-50%);
  filter: blur(3px);
}

.battle-sprite-slot--acting {
  animation: battle-actor-rise 1.25s cubic-bezier(0.2, 0.75, 0.25, 1) both;
}

.battle-sprite-slot--player.battle-sprite-slot--moving,
.battle-sprite-slot--player.battle-sprite-slot--acting {
  animation-name: battle-lunge-right;
}

.battle-sprite-slot--opponent.battle-sprite-slot--moving,
.battle-sprite-slot--opponent.battle-sprite-slot--acting {
  animation-name: battle-lunge-left;
}

.battle-sprite-slot--hit {
  animation: battle-hit-recoil 620ms ease-out both;
  filter: brightness(1.18) saturate(0.85);
}

.battle-sprite-slot--dodge {
  animation: battle-dodge 750ms ease-in-out both;
}

.battle-sprite-slot--defending {
  animation: battle-defend 1.2s ease-out both;
}

.battle-sprite-slot--victory {
  animation: battle-victory 1.4s ease-in-out infinite alternate;
}

.battle-sprite-slot--defeat {
  filter: grayscale(0.45) brightness(0.68);
  transform: translateY(0.45rem) scale(0.96);
}

.is-reduced,
.is-reduced .battle-sprite-frame {
  animation-duration: 1ms !important;
  animation-iteration-count: 1 !important;
}

@keyframes battle-sprite-frames {
  to {
    background-position-x: -512px;
  }
}

@keyframes battle-lunge-right {
  0%,
  100% {
    transform: translateX(0) translateY(0);
  }
  35% {
    transform: translateX(7vw) translateY(-0.55rem) scale(1.04);
  }
  52% {
    transform: translateX(11vw) translateY(0) scale(1.08);
  }
}

@keyframes battle-lunge-left {
  0%,
  100% {
    transform: translateX(0) translateY(0);
  }
  35% {
    transform: translateX(-7vw) translateY(-0.55rem) scale(1.04);
  }
  52% {
    transform: translateX(-11vw) translateY(0) scale(1.08);
  }
}

@keyframes battle-actor-rise {
  0%,
  100% {
    transform: translateY(0);
  }
  42% {
    transform: translateY(-0.8rem) scale(1.05);
  }
}

@keyframes battle-hit-recoil {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-0.7rem) rotate(-2deg);
  }
  45% {
    transform: translateX(0.45rem) rotate(1deg);
  }
}

@keyframes battle-dodge {
  0%,
  100% {
    transform: translateY(0);
  }
  45% {
    transform: translateY(-1.4rem) translateX(0.8rem);
  }
}

@keyframes battle-defend {
  0%,
  100% {
    transform: scale(1);
  }
  42% {
    transform: scale(0.94) translateY(0.25rem);
  }
}

@keyframes battle-victory {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-0.55rem);
  }
}

@media (max-width: 640px) {
  .battle-sprite-frame {
    --battle-sprite-scale: 2.35 !important;
  }

  .battle-sprite-slot {
    width: 7.5rem;
    height: 9rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .battle-sprite-slot,
  .battle-sprite-frame {
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
  }
}
</style>
