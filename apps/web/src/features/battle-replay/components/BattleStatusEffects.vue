<script setup lang="ts">
import { computed } from 'vue';

import { visibleStatusPresentations } from '../presentation/status-presentation';
import type { BattleReplaySide, BattleReplayStatusState } from '../types';

const props = defineProps<{
  statuses: readonly BattleReplayStatusState[];
  side: BattleReplaySide;
  reducedMotion: boolean;
}>();

const visibleStatuses = computed(() => visibleStatusPresentations(props.statuses));
</script>

<template>
  <div
    v-if="visibleStatuses.length > 0"
    class="battle-status-effects"
    :class="[`battle-status-effects--${side}`, { 'is-reduced': reducedMotion }]"
    aria-hidden="true"
  >
    <span
      v-for="(status, index) in visibleStatuses"
      :key="status.key"
      class="battle-status-effect"
      :class="[`battle-status-effect--${status.family}`, `battle-status-effect--slot-${index + 1}`]"
    >
      <i />
      <b />
    </span>
  </div>
</template>

<style scoped>
.battle-status-effects {
  position: absolute;
  z-index: 5;
  inset: 10% -6% 7%;
  pointer-events: none;
}

.battle-status-effect,
.battle-status-effect i,
.battle-status-effect b {
  position: absolute;
  display: block;
}

.battle-status-effect {
  inset: 0;
}

.battle-status-effect--slot-2 {
  transform: scale(0.93) rotate(5deg);
  opacity: 0.72;
}

.battle-status-effect--burning i {
  right: 18%;
  bottom: 10%;
  left: 18%;
  height: 38%;
  border-radius: 50%;
  background:
    radial-gradient(circle at 20% 80%, #fdba74 0 3%, transparent 4%),
    radial-gradient(circle at 56% 60%, #fb923c 0 4%, transparent 5%),
    radial-gradient(circle at 82% 75%, #f97316 0 3%, transparent 4%),
    radial-gradient(ellipse, rgb(249 115 22 / 0.34), transparent 68%);
  filter: blur(1px) drop-shadow(0 0 8px rgb(249 115 22 / 0.7));
  animation: status-embers 900ms ease-in-out infinite alternate;
}

.battle-status-effect--burning b {
  top: 14%;
  left: 50%;
  width: 0.42rem;
  height: 0.42rem;
  border-radius: 50%;
  background: #fed7aa;
  box-shadow:
    -2.7rem 3.4rem 0 -0.08rem #fb923c,
    2.2rem 2.5rem 0 -0.06rem #fdba74,
    -1rem 5rem 0 -0.1rem #f97316;
  animation: status-rise 1.3s ease-out infinite;
}

.battle-status-effect--bleeding i {
  top: 25%;
  left: 17%;
  width: 64%;
  height: 52%;
  background: repeating-linear-gradient(
    118deg,
    transparent 0 20%,
    rgb(248 113 113 / 0.82) 21% 23%,
    transparent 24% 36%
  );
  filter: drop-shadow(0 0 4px rgb(185 28 28 / 0.8));
  animation: status-flicker 800ms steps(2, end) infinite;
}

.battle-status-effect--venom i {
  right: 12%;
  bottom: 7%;
  left: 12%;
  height: 34%;
  border-radius: 50%;
  background:
    radial-gradient(circle at 20% 48%, rgb(190 242 100 / 0.76) 0 5%, transparent 6%),
    radial-gradient(circle at 55% 30%, rgb(132 204 22 / 0.72) 0 7%, transparent 8%),
    radial-gradient(circle at 78% 58%, rgb(101 163 13 / 0.78) 0 5%, transparent 6%),
    radial-gradient(ellipse, rgb(77 124 15 / 0.34), transparent 70%);
  filter: blur(1px) drop-shadow(0 0 8px rgb(132 204 22 / 0.45));
  animation: status-bubble 1.15s ease-in-out infinite alternate;
}

.battle-status-effect--rooted i {
  right: 6%;
  bottom: 1%;
  left: 6%;
  height: 27%;
  border-bottom: 0.35rem solid rgb(74 222 128 / 0.54);
  border-radius: 50%;
  background: repeating-linear-gradient(
    25deg,
    transparent 0 15%,
    rgb(101 163 13 / 0.72) 16% 18%,
    transparent 19% 29%
  );
  filter: drop-shadow(0 0 6px rgb(74 222 128 / 0.35));
  animation: status-root-pulse 1.5s ease-in-out infinite alternate;
}

.battle-status-effect--soaked i {
  inset: 8% 10%;
  background:
    radial-gradient(ellipse at 22% 18%, rgb(125 211 252 / 0.72) 0 2%, transparent 3%),
    radial-gradient(ellipse at 70% 28%, rgb(56 189 248 / 0.65) 0 2%, transparent 3%),
    radial-gradient(ellipse at 42% 62%, rgb(186 230 253 / 0.62) 0 2%, transparent 3%),
    radial-gradient(ellipse at 80% 76%, rgb(14 165 233 / 0.56) 0 2%, transparent 3%);
  animation: status-rain 1.1s linear infinite;
}

.battle-status-effect--exposed i {
  inset: 18% 10%;
  border: 2px dashed rgb(251 191 36 / 0.7);
  border-radius: 48%;
  box-shadow: 0 0 14px rgb(245 158 11 / 0.28);
  animation: status-target 1.3s ease-in-out infinite alternate;
}

.battle-status-effect--guarded i {
  inset: 15% 7% 4%;
  border: 2px solid rgb(167 243 208 / 0.45);
  border-radius: 50% 46% 52% 48%;
  box-shadow:
    inset 0 0 16px rgb(110 231 183 / 0.12),
    0 0 12px rgb(45 212 191 / 0.2);
  animation: status-guard 1.5s ease-in-out infinite alternate;
}

.battle-status-effect--focused i {
  inset: 8% 12%;
  background: conic-gradient(
    from 12deg,
    transparent 0 9%,
    rgb(253 224 71 / 0.74) 10% 11%,
    transparent 12% 24%,
    rgb(134 239 172 / 0.68) 25% 26%,
    transparent 27% 100%
  );
  mask: radial-gradient(circle, transparent 0 52%, black 54% 58%, transparent 60%);
  animation: status-spin 3.5s linear infinite;
}

.battle-status-effect--resonance i {
  inset: 18% 8%;
  border: 2px solid rgb(103 232 249 / 0.45);
  border-radius: 50%;
  box-shadow:
    0 0 0 0.8rem rgb(139 92 246 / 0.1),
    0 0 0 1.6rem rgb(103 232 249 / 0.06);
  animation: status-resonance 1.4s ease-out infinite;
}

.battle-status-effect--staggered i {
  top: 7%;
  left: 50%;
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  background: #fde68a;
  box-shadow:
    -2rem 0.7rem 0 -0.05rem #fbbf24,
    2rem 0.7rem 0 -0.05rem #fef3c7,
    0 1.6rem 0 -0.1rem #f59e0b;
  animation: status-orbit 1.25s linear infinite;
}

.is-reduced *,
.is-reduced *::before,
.is-reduced *::after {
  animation-duration: 1ms !important;
  animation-iteration-count: 1 !important;
}

@keyframes status-embers {
  to {
    opacity: 0.72;
    transform: scale(1.05) translateY(-2%);
  }
}

@keyframes status-rise {
  to {
    opacity: 0;
    transform: translateY(-4rem) scale(0.55);
  }
}

@keyframes status-flicker {
  50% {
    opacity: 0.55;
    transform: translateX(2px);
  }
}

@keyframes status-bubble {
  to {
    transform: translateY(-4%) scale(1.06);
  }
}

@keyframes status-root-pulse {
  to {
    transform: scaleX(1.08);
  }
}

@keyframes status-rain {
  to {
    transform: translateY(9%);
  }
}

@keyframes status-target {
  to {
    opacity: 0.55;
    transform: scale(0.94) rotate(5deg);
  }
}

@keyframes status-guard {
  to {
    opacity: 0.65;
    transform: scale(1.03);
  }
}

@keyframes status-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes status-resonance {
  to {
    opacity: 0;
    transform: scale(1.12);
  }
}

@keyframes status-orbit {
  to {
    transform: rotate(360deg);
  }
}
</style>
