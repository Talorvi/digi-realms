<script lang="ts">
export type { BattleSpritePose } from '../presentation/sprite-catalog';
</script>

<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';

import {
  loadBattleSpriteByKey,
  spriteAnimationFor,
  spriteClipForPose,
  type BattleSpritePose,
  type BattleSpritePresentation,
} from '../presentation/sprite-catalog';
import type { BattleReplaySide } from '../types';

const props = defineProps<{
  sprite: BattleSpritePresentation;
  side: BattleReplaySide;
  pose: BattleSpritePose;
  reducedMotion: boolean;
  compact?: boolean;
}>();

const loadedSprite = shallowRef<BattleSpritePresentation | null>(null);
let loadGeneration = 0;

watch(
  () => props.sprite,
  async (requested) => {
    const generation = ++loadGeneration;
    loadedSprite.value = null;
    const loaded = await loadBattleSpriteByKey(requested.key);
    if (generation === loadGeneration && requested.key === props.sprite.key) {
      loadedSprite.value = loaded;
    }
  },
  { immediate: true },
);

const currentSprite = computed(() => loadedSprite.value ?? props.sprite);
const clip = computed(() => spriteClipForPose(currentSprite.value, props.pose));
const animation = computed(() => spriteAnimationFor(currentSprite.value, props.pose));
const spriteStyle = computed(() => ({
  '--battle-sprite-sheet': currentSprite.value.sheetUrl
    ? `url("${currentSprite.value.sheetUrl}")`
    : 'none',
  '--battle-sprite-frame-width': `${currentSprite.value.frameWidth}px`,
  '--battle-sprite-frame-height': `${currentSprite.value.frameHeight}px`,
  '--battle-sprite-row': `${animation.value.row * -currentSprite.value.frameHeight}px`,
  '--battle-sprite-travel': `${animation.value.frameCount * -currentSprite.value.frameWidth}px`,
  '--battle-sprite-frame-count': String(animation.value.frameCount),
  '--battle-sprite-duration': `${animation.value.durationMs}ms`,
  '--battle-sprite-iteration': animation.value.loop ? 'infinite' : '1',
  '--battle-sprite-scale': String(currentSprite.value.scale),
  '--battle-sprite-ground-offset': `${currentSprite.value.groundOffset}px`,
  '--battle-sprite-ground-x': `${currentSprite.value.anchors.ground.x * 100}%`,
  '--battle-sprite-ground-y': `${currentSprite.value.anchors.ground.y * 100}%`,
  '--battle-sprite-hit-x': `${currentSprite.value.anchors.hit.x * 100}%`,
  '--battle-sprite-hit-y': `${currentSprite.value.anchors.hit.y * 100}%`,
  '--battle-sprite-projectile-x': `${currentSprite.value.anchors.projectileOrigin.x * 100}%`,
  '--battle-sprite-projectile-y': `${currentSprite.value.anchors.projectileOrigin.y * 100}%`,
  '--battle-sprite-shadow-scale': String(currentSprite.value.shadowScale),
}));
</script>

<template>
  <div
    class="battle-sprite-slot"
    :class="[
      `battle-sprite-slot--${side}`,
      `battle-sprite-slot--${pose}`,
      { 'is-reduced': reducedMotion, 'battle-sprite-slot--compact': compact },
    ]"
    :style="spriteStyle"
    :aria-label="`${currentSprite.label} battle sprite`"
    :data-testid="`battle-sprite-${side}`"
    :data-sprite-key="currentSprite.key"
    :data-sprite-source="currentSprite.sourceKind"
    :data-sprite-loaded="currentSprite.sheetUrl ? 'true' : 'false'"
    :data-sprite-pose="pose"
    :data-sprite-clip="clip"
    :data-hit-anchor="`${currentSprite.anchors.hit.x},${currentSprite.anchors.hit.y}`"
    :data-projectile-anchor="`${currentSprite.anchors.projectileOrigin.x},${currentSprite.anchors.projectileOrigin.y}`"
  >
    <div class="battle-sprite-shadow" />
    <div
      class="battle-sprite-frame"
      :class="{ 'battle-sprite-frame--fallback': !currentSprite.sheetUrl }"
    />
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

.battle-sprite-slot--compact {
  width: 5.5rem;
  height: 6.25rem;
}

.battle-sprite-slot--compact .battle-sprite-frame {
  bottom: calc(0.8rem + var(--battle-sprite-ground-offset));
  transform: translateX(-50%) scale(calc(var(--battle-sprite-scale) * 0.58));
  filter: drop-shadow(0 5px 5px rgb(0 0 0 / 0.48));
}

.battle-sprite-slot--compact.battle-sprite-slot--opponent .battle-sprite-frame {
  transform: translateX(-50%) scaleX(-1) scale(calc(var(--battle-sprite-scale) * 0.58));
}

.battle-sprite-slot--compact .battle-sprite-shadow {
  bottom: 0.45rem;
  height: 0.75rem;
}

.battle-sprite-frame {
  position: absolute;
  left: 50%;
  bottom: calc(1.25rem + var(--battle-sprite-ground-offset));
  width: var(--battle-sprite-frame-width);
  height: var(--battle-sprite-frame-height);
  background-image: var(--battle-sprite-sheet);
  background-repeat: no-repeat;
  background-position-x: 0;
  background-position-y: var(--battle-sprite-row);
  image-rendering: pixelated;
  transform: translateX(-50%) scale(var(--battle-sprite-scale));
  transform-origin: var(--battle-sprite-ground-x) var(--battle-sprite-ground-y);
  animation: battle-sprite-frames var(--battle-sprite-duration)
    steps(var(--battle-sprite-frame-count)) var(--battle-sprite-iteration);
  filter: drop-shadow(0 8px 8px rgb(0 0 0 / 0.46));
}

.battle-sprite-frame--fallback {
  border: 2px solid rgb(167 243 208 / 0.5);
  border-radius: 46% 54% 42% 58%;
  background:
    radial-gradient(circle at 38% 34%, rgb(236 253 245 / 0.9) 0 5%, transparent 6%),
    radial-gradient(circle at 63% 34%, rgb(236 253 245 / 0.9) 0 5%, transparent 6%),
    linear-gradient(145deg, rgb(34 197 94 / 0.76), rgb(6 78 59 / 0.92));
  box-shadow:
    inset 0 0 1.4rem rgb(167 243 208 / 0.22),
    0 0 1.1rem rgb(16 185 129 / 0.18);
}

.battle-sprite-slot--opponent .battle-sprite-frame {
  transform: translateX(-50%) scaleX(-1) scale(var(--battle-sprite-scale));
}

.battle-sprite-shadow {
  position: absolute;
  left: 50%;
  bottom: 0.85rem;
  width: calc(65% * var(--battle-sprite-shadow-scale));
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
    background-position-x: var(--battle-sprite-travel);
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

  .battle-sprite-slot--compact {
    width: 4.25rem;
    height: 4.9rem;
  }

  .battle-sprite-slot--compact .battle-sprite-frame {
    --battle-sprite-scale: 1.8 !important;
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
