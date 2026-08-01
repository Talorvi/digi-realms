<script setup lang="ts">
import { computed } from 'vue';

import { battleFieldDisplayName } from '../presentation/field-presentation';
import type { BattleReplayFieldState } from '../types';

const props = defineProps<{
  field: BattleReplayFieldState | null;
  reducedMotion: boolean;
}>();

const displayName = computed(() => (props.field ? battleFieldDisplayName(props.field.key) : ''));
</script>

<template>
  <div
    v-if="field"
    class="battle-field-effect"
    :class="[
      `battle-field-effect--${field.style}`,
      { 'battle-field-effect--reduced': reducedMotion },
    ]"
    data-testid="battle-field-effect"
    :data-field-key="field.key"
    aria-hidden="true"
  >
    <div class="battle-field-effect__atmosphere" />
    <div class="battle-field-effect__terrain" />
    <div class="battle-field-effect__particles" />
    <p class="battle-field-effect__label">
      <span>{{ displayName }}</span>
      <small>{{ field.remainingRounds }} rounds</small>
    </p>
  </div>
</template>

<style scoped>
.battle-field-effect {
  position: absolute;
  z-index: 0;
  inset: -10% -6% -8%;
  overflow: hidden;
  border-radius: 46% 46% 8% 8%;
  pointer-events: none;
  --field-primary: rgb(148 163 184 / 0.34);
  --field-secondary: rgb(30 41 59 / 0.34);
}

.battle-field-effect__atmosphere,
.battle-field-effect__terrain,
.battle-field-effect__particles {
  position: absolute;
  inset: 0;
}

.battle-field-effect__atmosphere {
  background:
    radial-gradient(circle at 50% 82%, var(--field-primary), transparent 54%),
    linear-gradient(180deg, transparent 18%, var(--field-secondary));
  mix-blend-mode: screen;
  opacity: 0.72;
}

.battle-field-effect__terrain {
  top: 56%;
  background:
    repeating-radial-gradient(
      ellipse at 50% 100%,
      transparent 0 14px,
      var(--field-primary) 15px 17px
    ),
    linear-gradient(180deg, transparent, var(--field-secondary));
  mask-image: linear-gradient(180deg, transparent, #000 22%);
  opacity: 0.68;
  animation: field-terrain-breathe 2.8s ease-in-out infinite alternate;
}

.battle-field-effect__particles {
  background-image:
    radial-gradient(circle, var(--field-primary) 0 2px, transparent 3px),
    radial-gradient(circle, var(--field-primary) 0 1px, transparent 2px);
  background-position:
    12% 75%,
    72% 28%;
  background-size:
    4rem 5rem,
    3rem 4rem;
  opacity: 0.65;
  animation: field-particles-rise 4s linear infinite;
}

.battle-field-effect__label {
  position: absolute;
  top: 0.45rem;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin: 0;
  padding: 0.3rem 0.6rem;
  border: 1px solid rgb(255 255 255 / 0.12);
  border-radius: 999px;
  background: rgb(5 12 9 / 0.72);
  color: #ecfdf5;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transform: translateX(-50%);
  backdrop-filter: blur(8px);
}

.battle-field-effect__label small {
  color: #a7f3d0;
  font-size: 0.55rem;
  white-space: nowrap;
}

.battle-field-effect--wildfire {
  --field-primary: rgb(251 146 60 / 0.52);
  --field-secondary: rgb(127 29 29 / 0.5);
}

.battle-field-effect--wildfire .battle-field-effect__terrain {
  background:
    repeating-linear-gradient(
      118deg,
      transparent 0 9%,
      rgb(249 115 22 / 0.55) 10% 11%,
      transparent 12% 20%
    ),
    linear-gradient(180deg, transparent, rgb(69 10 10 / 0.78));
  filter: blur(1px) saturate(1.35);
}

.battle-field-effect--high_tide {
  --field-primary: rgb(56 189 248 / 0.5);
  --field-secondary: rgb(3 105 161 / 0.52);
}

.battle-field-effect--high_tide .battle-field-effect__terrain {
  top: 48%;
  background:
    repeating-radial-gradient(
      ellipse at 50% 100%,
      transparent 0 20px,
      rgb(125 211 252 / 0.42) 21px 23px
    ),
    linear-gradient(180deg, rgb(14 116 144 / 0.2), rgb(7 89 133 / 0.8));
  transform-origin: 50% 100%;
  animation-name: field-water-rise;
}

.battle-field-effect--stormfront {
  --field-primary: rgb(165 243 252 / 0.36);
  --field-secondary: rgb(30 41 59 / 0.72);
}

.battle-field-effect--stormfront .battle-field-effect__particles {
  background: repeating-linear-gradient(
    105deg,
    transparent 0 15px,
    rgb(207 250 254 / 0.38) 16px 17px,
    transparent 18px 31px
  );
  animation: field-rain 650ms linear infinite;
}

.battle-field-effect--unstable_ground {
  --field-primary: rgb(214 211 209 / 0.38);
  --field-secondary: rgb(68 64 60 / 0.62);
}

.battle-field-effect--unstable_ground .battle-field-effect__terrain {
  background:
    linear-gradient(72deg, transparent 44%, rgb(245 245 244 / 0.45) 45% 47%, transparent 48%),
    linear-gradient(108deg, transparent 52%, rgb(168 162 158 / 0.45) 53% 55%, transparent 56%),
    linear-gradient(180deg, transparent, rgb(41 37 36 / 0.72));
  animation: field-ground-shift 1.8s ease-in-out infinite alternate;
}

.battle-field-effect--overgrowth {
  --field-primary: rgb(74 222 128 / 0.46);
  --field-secondary: rgb(20 83 45 / 0.62);
}

.battle-field-effect--overgrowth .battle-field-effect__terrain {
  background:
    repeating-radial-gradient(
      ellipse at 50% 100%,
      transparent 0 15px,
      rgb(134 239 172 / 0.36) 16px 19px
    ),
    repeating-linear-gradient(
      75deg,
      transparent 0 13%,
      rgb(34 197 94 / 0.28) 14% 16%,
      transparent 17% 26%
    ),
    linear-gradient(180deg, transparent, rgb(5 46 22 / 0.72));
}

.battle-field-effect--miasma {
  --field-primary: rgb(192 132 252 / 0.4);
  --field-secondary: rgb(88 28 135 / 0.58);
}

.battle-field-effect--miasma .battle-field-effect__atmosphere {
  filter: blur(9px);
  animation: field-miasma-drift 3.2s ease-in-out infinite alternate;
}

.battle-field-effect--reduced *,
.battle-field-effect--reduced *::before,
.battle-field-effect--reduced *::after {
  animation: none !important;
}

@keyframes field-terrain-breathe {
  from {
    opacity: 0.48;
    transform: scaleY(0.96);
  }
  to {
    opacity: 0.78;
    transform: scaleY(1.02);
  }
}

@keyframes field-particles-rise {
  to {
    background-position:
      12% -25%,
      72% -72%;
  }
}

@keyframes field-water-rise {
  from {
    transform: scaleY(0.9) translateY(5%);
  }
  to {
    transform: scaleY(1.05) translateY(0);
  }
}

@keyframes field-rain {
  to {
    background-position: -2rem 5rem;
  }
}

@keyframes field-ground-shift {
  from {
    transform: translateX(-0.3%) skewX(-0.5deg);
  }
  to {
    transform: translateX(0.3%) skewX(0.5deg);
  }
}

@keyframes field-miasma-drift {
  from {
    transform: translateX(-2%) scale(1.02);
  }
  to {
    transform: translateX(2%) scale(1.08);
  }
}

@media (max-width: 720px) {
  .battle-field-effect__label {
    top: 0.15rem;
    font-size: 0.55rem;
  }
}
</style>
