<script setup lang="ts">
import { computed } from 'vue';

import { resolveBattleCameraFrame } from '../presentation/camera-presentation';
import type { BattleReplayActionPhase, BattleReplayBeat } from '../types';

const props = defineProps<{
  beat: BattleReplayBeat;
  phase: BattleReplayActionPhase;
  reducedMotion: boolean;
}>();

const frame = computed(() => resolveBattleCameraFrame(props.beat, props.phase));
const rigStyle = computed(() => {
  const shake = props.reducedMotion ? 0 : frame.value.shakePixels;
  return {
    '--camera-x': `${props.reducedMotion ? 0 : frame.value.xPercent}%`,
    '--camera-y': `${props.reducedMotion ? 0 : frame.value.yPercent}%`,
    '--camera-zoom': String(props.reducedMotion ? 1 : frame.value.zoom),
    '--camera-shake': `${shake}px`,
    '--camera-shake-negative': `${-shake}px`,
    '--camera-shake-half': `${shake * 0.5}px`,
    '--camera-shake-half-negative': `${shake * -0.5}px`,
  };
});
</script>

<template>
  <div
    class="battle-camera-rig"
    :class="[
      `battle-camera-rig--phase-${phase}`,
      { 'battle-camera-rig--shaking': !reducedMotion && frame.shakePixels > 0 },
    ]"
    :style="rigStyle"
    data-testid="battle-camera-rig"
    :data-phase="phase"
    :data-focus="frame.focus"
  >
    <div class="battle-camera-rig__shake">
      <div class="battle-camera-rig__viewport">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.battle-camera-rig {
  position: absolute;
  z-index: 2;
  inset: 7.25rem 0 6.4rem;
  overflow: visible;
  pointer-events: none;
}

.battle-camera-rig__shake,
.battle-camera-rig__viewport {
  position: absolute;
  inset: 0;
  transform-origin: 50% 68%;
}

.battle-camera-rig__viewport {
  transform: translate3d(var(--camera-x), var(--camera-y), 0) scale(var(--camera-zoom));
  transition: transform 170ms cubic-bezier(0.2, 0.72, 0.22, 1);
  will-change: transform;
}

.battle-camera-rig--phase-recovery .battle-camera-rig__viewport,
.battle-camera-rig--phase-settled .battle-camera-rig__viewport {
  transition-duration: 320ms;
}

.battle-camera-rig--shaking .battle-camera-rig__shake {
  animation: battle-camera-impact-shake 220ms steps(2, end) both;
}

@keyframes battle-camera-impact-shake {
  0%,
  100% {
    transform: translate(0, 0);
  }
  25% {
    transform: translate(var(--camera-shake), var(--camera-shake-half-negative));
  }
  50% {
    transform: translate(var(--camera-shake-negative), var(--camera-shake-half));
  }
  75% {
    transform: translate(var(--camera-shake-half), var(--camera-shake-half-negative));
  }
}

@media (max-width: 720px) {
  .battle-camera-rig {
    inset: 8.5rem 0 6.6rem;
  }
}
</style>
