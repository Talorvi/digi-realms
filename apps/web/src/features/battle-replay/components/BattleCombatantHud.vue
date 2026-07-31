<script setup lang="ts">
import { computed } from 'vue';

import { techniqueDisplayName } from '../director/battle-director';
import type { BattleReplayCombatantState, BattleReplaySide } from '../types';

const props = defineProps<{
  combatant: BattleReplayCombatantState;
  side: BattleReplaySide;
}>();

const healthPercent = computed(() =>
  Math.max(0, Math.min(100, (props.combatant.health / props.combatant.maximumHealth) * 100)),
);
const energyPercent = computed(() => Math.max(0, Math.min(100, props.combatant.energy / 10)));
const barrierPercent = computed(() =>
  Math.max(0, Math.min(100, (props.combatant.barrier / props.combatant.maximumHealth) * 300)),
);
const healthState = computed(() => {
  if (healthPercent.value <= 25) return 'critical';
  if (healthPercent.value <= 55) return 'wounded';
  return 'healthy';
});
</script>

<template>
  <article
    class="battle-hud"
    :class="[`battle-hud--${side}`, `battle-hud--${healthState}`]"
    :aria-label="`${combatant.displayName} battle status`"
  >
    <div class="battle-hud__heading">
      <div>
        <p class="battle-hud__name">{{ combatant.displayName }}</p>
        <p class="battle-hud__numbers">{{ combatant.health }} / {{ combatant.maximumHealth }} HP</p>
      </div>
      <span v-if="combatant.barrier > 0" class="battle-hud__barrier-value">
        ◇ {{ combatant.barrier }}
      </span>
    </div>

    <div class="battle-meter battle-meter--health" aria-hidden="true">
      <span :style="{ width: `${healthPercent}%` }" />
      <i v-if="combatant.barrier > 0" :style="{ width: `${barrierPercent}%` }" />
    </div>

    <div class="battle-hud__footer">
      <div class="battle-meter battle-meter--energy" aria-hidden="true">
        <span :style="{ width: `${energyPercent}%` }" />
      </div>
      <span class="battle-hud__energy">{{ combatant.energy }} EN</span>
    </div>

    <div v-if="combatant.statuses.length > 0" class="battle-hud__statuses">
      <span
        v-for="status in combatant.statuses.slice(0, 4)"
        :key="status.key"
        class="battle-status-pill"
        :title="`${techniqueDisplayName(status.key)} · ${status.remainingRounds} rounds`"
      >
        {{ techniqueDisplayName(status.key).slice(0, 2) }}
        <sup v-if="status.stacks > 1">{{ status.stacks }}</sup>
      </span>
    </div>
  </article>
</template>

<style scoped>
.battle-hud {
  position: relative;
  min-width: 0;
  border: 1px solid rgb(148 163 184 / 0.22);
  border-radius: 1rem;
  background: linear-gradient(145deg, rgb(7 15 14 / 0.9), rgb(14 28 24 / 0.72));
  padding: 0.8rem 0.9rem;
  color: #f5f5f4;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.06),
    0 12px 30px rgb(0 0 0 / 0.22);
  backdrop-filter: blur(12px);
}

.battle-hud--opponent {
  text-align: right;
}

.battle-hud__heading,
.battle-hud__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.battle-hud__name {
  overflow: hidden;
  font-size: clamp(0.78rem, 1.5vw, 0.95rem);
  font-weight: 750;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.battle-hud__numbers,
.battle-hud__energy {
  margin-top: 0.15rem;
  color: #a8b9b2;
  font-size: 0.68rem;
  font-variant-numeric: tabular-nums;
}

.battle-hud__barrier-value {
  color: #7dd3fc;
  font-size: 0.72rem;
  font-weight: 700;
}

.battle-meter {
  position: relative;
  overflow: hidden;
  border-radius: 999px;
  background: rgb(0 0 0 / 0.38);
}

.battle-meter--health {
  height: 0.58rem;
  margin-top: 0.55rem;
  box-shadow: inset 0 1px 3px rgb(0 0 0 / 0.55);
}

.battle-meter--health span,
.battle-meter--health i,
.battle-meter--energy span {
  position: absolute;
  inset-block: 0;
  left: 0;
  border-radius: inherit;
  transition: width 420ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.battle-meter--health span {
  background: linear-gradient(90deg, #059669, #6ee7b7);
  box-shadow: 0 0 12px rgb(16 185 129 / 0.3);
}

.battle-hud--wounded .battle-meter--health span {
  background: linear-gradient(90deg, #d97706, #fbbf24);
}

.battle-hud--critical .battle-meter--health span {
  background: linear-gradient(90deg, #b91c1c, #fb7185);
  animation: critical-health 750ms ease-in-out infinite alternate;
}

.battle-meter--health i {
  border-right: 2px solid rgb(186 230 253 / 0.85);
  background: linear-gradient(90deg, rgb(14 165 233 / 0.28), rgb(125 211 252 / 0.62));
  box-shadow: 0 0 12px rgb(56 189 248 / 0.36);
}

.battle-hud__footer {
  margin-top: 0.45rem;
}

.battle-meter--energy {
  width: min(10rem, 70%);
  height: 0.25rem;
}

.battle-meter--energy span {
  background: linear-gradient(90deg, #0891b2, #67e8f9);
}

.battle-hud__statuses {
  display: flex;
  justify-content: flex-start;
  gap: 0.3rem;
  margin-top: 0.55rem;
}

.battle-hud--opponent .battle-hud__statuses {
  justify-content: flex-end;
}

.battle-status-pill {
  display: inline-grid;
  min-width: 1.45rem;
  height: 1.45rem;
  place-items: center;
  border: 1px solid rgb(251 191 36 / 0.28);
  border-radius: 0.45rem;
  background: rgb(120 53 15 / 0.5);
  color: #fde68a;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.battle-status-pill sup {
  margin-left: 0.05rem;
  font-size: 0.5rem;
}

@keyframes critical-health {
  from {
    filter: brightness(0.85);
  }
  to {
    filter: brightness(1.3);
  }
}

@media (max-width: 640px) {
  .battle-hud {
    padding: 0.62rem 0.65rem;
  }

  .battle-hud__numbers {
    display: none;
  }

  .battle-hud__barrier-value,
  .battle-hud__energy {
    font-size: 0.6rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .battle-meter span,
  .battle-meter i,
  .battle-hud--critical .battle-meter--health span {
    animation: none;
    transition: none;
  }
}
</style>
