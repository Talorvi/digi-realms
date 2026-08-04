<script setup lang="ts">
import type { TeamBattleSide, TeamBattleTacticKey } from '@digital-realms/contracts';
import { computed } from 'vue';

import type { BattleSpritePresentation } from '../presentation/sprite-catalog';
import PhaserBattlefield from './PhaserBattlefield.vue';
import type { BattleReplaySpeed } from '../types';
import { interpolateTeamReplayState } from './team-battle-live-state';
import type {
  TeamReplayBeat,
  TeamReplayCombatantState,
  TeamReplayObstacle,
} from './team-battle-types';
import type { TeamBattlefieldDimensions } from './spatial-battlefield';
import { teamTacticLabel } from './team-tactics';

const props = defineProps<{
  beat: TeamReplayBeat;
  battlefield: TeamBattlefieldDimensions;
  obstacles: readonly TeamReplayObstacle[];
  ownSide: TeamBattleSide;
  ownTactic: TeamBattleTacticKey;
  opponentTactic: TeamBattleTacticKey;
  winnerSide: TeamBattleSide | null;
  sprites: Readonly<Record<string, BattleSpritePresentation>>;
  reducedMotion: boolean;
  playbackProgress: number;
  playbackTick: number;
  segmentDurationMs: number;
  playing: boolean;
  speed: BattleReplaySpeed;
}>();

const opponentSide = computed<TeamBattleSide>(() => (props.ownSide === 'alpha' ? 'beta' : 'alpha'));
const liveState = computed(() => interpolateTeamReplayState(props.beat, props.playbackProgress));
const activeActions = computed(
  () => props.beat.actions ?? (props.beat.action ? [props.beat.action] : []),
);
const activeActorIds = computed(
  () => props.beat.actorIds ?? activeActions.value.map((action) => action.actorId),
);
const ownStanding = computed(() =>
  liveState.value.combatants.filter(
    (combatant) => combatant.side === props.ownSide && combatant.health > 0 && !combatant.defeated,
  ),
);
const opponentStanding = computed(() =>
  liveState.value.combatants.filter(
    (combatant) =>
      combatant.side === opponentSide.value && combatant.health > 0 && !combatant.defeated,
  ),
);
const sortedCombatants = computed(() =>
  [...liveState.value.combatants].sort(
    (left, right) =>
      left.side.localeCompare(right.side) ||
      left.ordinal - right.ordinal ||
      left.combatantId.localeCompare(right.combatantId),
  ),
);
const phaseTitle = computed(() => {
  if (activeActions.value.length > 1) return `${activeActions.value.length} actions at once`;
  if (activeActions.value[0]) return activeActions.value[0].techniqueName;
  if (props.beat.kind === 'intro') return 'Deployment';
  if (props.beat.kind === 'move') return 'Concurrent movement';
  if (props.beat.kind === 'projectile') return 'Projectile flight';
  if (props.beat.kind === 'collision') return 'Terrain collision';
  if (props.beat.kind === 'finish')
    return props.winnerSide ? `${props.winnerSide} wins` : 'Resolved';
  return 'Auto battle';
});
const actionSummary = computed(() =>
  activeActions.value.map((action) => action.techniqueName).join(' + '),
);
const activeTargetCount = computed(
  () => new Set(activeActions.value.flatMap((action) => action.targetIds)).size,
);
const currentCombatantById = computed(
  () => new Map(liveState.value.combatants.map((combatant) => [combatant.combatantId, combatant])),
);
const actorNames = computed(() =>
  activeActorIds.value
    .map((actorId) => currentCombatantById.value.get(actorId)?.displayName ?? actorId)
    .join('  -  '),
);

function healthPercent(combatant: TeamReplayCombatantState): number {
  if (combatant.maximumHealth <= 0) return 0;
  return Math.max(0, Math.min(100, (combatant.health / combatant.maximumHealth) * 100));
}
</script>

<template>
  <section
    class="battle-simulation"
    :class="{ 'battle-simulation--reduced': reducedMotion }"
    :aria-label="`Battle tick ${Math.floor(playbackTick)}: ${beat.narration}`"
    data-testid="team-battle-replay-stage"
  >
    <header class="battle-simulation__scoreboard">
      <div class="battle-simulation__team battle-simulation__team--own">
        <span>Your team</span>
        <strong>{{ ownStanding.length }}</strong>
        <small>{{ teamTacticLabel(ownTactic) }}</small>
      </div>

      <div class="battle-simulation__clock">
        <span>Tick {{ Math.floor(playbackTick) }}</span>
        <strong>{{ phaseTitle }}</strong>
        <small>1 tile = 1 battlefield unit</small>
      </div>

      <div class="battle-simulation__team battle-simulation__team--opponent">
        <small>{{ teamTacticLabel(opponentTactic) }}</small>
        <strong>{{ opponentStanding.length }}</strong>
        <span>Opponents</span>
      </div>
    </header>

    <div class="battle-simulation__arena">
      <PhaserBattlefield
        :beat="beat"
        :battlefield="battlefield"
        :obstacles="obstacles"
        :own-side="ownSide"
        :sprites="sprites"
        :reduced-motion="reducedMotion"
        :playback-progress="playbackProgress"
        :playback-tick="playbackTick"
        :segment-duration-ms="segmentDurationMs"
        :playing="playing"
        :speed="speed"
      />

      <aside v-if="activeActions.length" class="battle-simulation__action-card">
        <div>
          <span>{{
            activeActions.length > 1 ? 'Simultaneous resolution' : 'Technique resolution'
          }}</span>
          <strong>{{ actionSummary }}</strong>
        </div>
        <dl>
          <div>
            <dt>Actors</dt>
            <dd>{{ activeActions.length }}</dd>
          </div>
          <div>
            <dt>Targets</dt>
            <dd>{{ activeTargetCount }}</dd>
          </div>
          <div>
            <dt>Tick</dt>
            <dd>{{ Math.floor(playbackTick) }}</dd>
          </div>
        </dl>
      </aside>
    </div>

    <footer class="battle-simulation__timeline">
      <div>
        <span>{{ beat.kind }}</span>
        <strong v-if="actorNames">{{ actorNames }}</strong>
        <strong v-else>Battle director</strong>
      </div>
      <p>{{ beat.narration }}</p>
    </footer>

    <ul class="battle-simulation__accessible-roster">
      <li v-for="combatant in sortedCombatants" :key="combatant.combatantId">
        {{ combatant.displayName }}, {{ combatant.side }}, {{ combatant.health }} of
        {{ combatant.maximumHealth }} health, {{ combatant.barrier }} shield, position
        {{ combatant.presentationPosition.x.toFixed(2) }},
        {{ combatant.presentationPosition.y.toFixed(2) }}
      </li>
    </ul>

    <div class="battle-simulation__roster-bars" aria-hidden="true">
      <article
        v-for="combatant in sortedCombatants"
        :key="`bar-${combatant.combatantId}`"
        :class="{
          'is-own': combatant.side === ownSide,
          'is-defeated': combatant.defeated,
          'is-active': activeActorIds.includes(combatant.combatantId),
        }"
      >
        <span>{{ combatant.displayName }}</span>
        <div><i :style="{ width: `${healthPercent(combatant)}%` }" /></div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.battle-simulation {
  --own: #2dd4bf;
  --enemy: #fb7185;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border: 1px solid rgb(94 234 212 / 0.2);
  border-radius: clamp(1rem, 2vw, 1.6rem);
  background: #050d0b;
  color: #f8fafc;
  box-shadow: 0 2rem 5rem rgb(0 0 0 / 0.42);
}

.battle-simulation__scoreboard {
  position: relative;
  z-index: 30;
  display: grid;
  grid-template-columns: 1fr minmax(12rem, auto) 1fr;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem clamp(0.8rem, 2vw, 1.4rem);
  border-bottom: 1px solid rgb(255 255 255 / 0.07);
  background: rgb(2 9 8 / 0.92);
}

.battle-simulation__team {
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
  min-width: 0;
}

.battle-simulation__team--opponent {
  justify-content: flex-end;
}

.battle-simulation__team span,
.battle-simulation__team small,
.battle-simulation__clock span,
.battle-simulation__clock small,
.battle-simulation__timeline span,
.battle-simulation__action-card span,
.battle-simulation__action-card dt {
  color: #94a3b8;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.battle-simulation__team strong {
  color: var(--own);
  font-size: 1.2rem;
}

.battle-simulation__team--opponent strong {
  color: var(--enemy);
}

.battle-simulation__clock {
  display: grid;
  justify-items: center;
  min-width: 0;
  text-align: center;
}

.battle-simulation__clock strong {
  max-width: 24rem;
  overflow: hidden;
  font-size: clamp(0.78rem, 1.5vw, 1rem);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.battle-simulation__clock small {
  margin-top: 0.12rem;
  color: #5eead4;
  letter-spacing: 0.06em;
}

.battle-simulation__arena {
  position: relative;
  padding: clamp(0.5rem, 1.4vw, 1rem);
  background:
    radial-gradient(circle at 50% 20%, rgb(45 212 191 / 0.08), transparent 34rem), #050d0b;
}

.battle-simulation__action-card {
  position: absolute;
  z-index: 40;
  top: clamp(1.2rem, 3vw, 2rem);
  left: 50%;
  display: flex;
  align-items: center;
  gap: 1.1rem;
  max-width: min(90%, 44rem);
  border: 1px solid rgb(103 232 249 / 0.28);
  border-radius: 0.9rem;
  background: rgb(2 9 8 / 0.88);
  padding: 0.65rem 0.8rem;
  box-shadow: 0 0.8rem 2rem rgb(0 0 0 / 0.32);
  transform: translateX(-50%);
  backdrop-filter: blur(14px);
  pointer-events: none;
}

.battle-simulation__action-card > div {
  display: grid;
  gap: 0.12rem;
  min-width: 0;
}

.battle-simulation__action-card strong {
  overflow: hidden;
  color: #ecfeff;
  font-size: 0.78rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.battle-simulation__action-card dl {
  display: flex;
  gap: 0.45rem;
}

.battle-simulation__action-card dl div {
  display: grid;
  min-width: 3.2rem;
  justify-items: center;
  border-radius: 0.65rem;
  background: rgb(15 23 42 / 0.8);
  padding: 0.35rem 0.45rem;
}

.battle-simulation__action-card dd {
  font-size: 0.72rem;
  font-weight: 850;
}

.battle-simulation__timeline {
  display: grid;
  grid-template-columns: minmax(9rem, auto) 1fr;
  align-items: center;
  gap: 1rem;
  min-height: 3.6rem;
  border-top: 1px solid rgb(255 255 255 / 0.07);
  padding: 0.65rem 1rem;
  background: #06110e;
}

.battle-simulation__timeline > div {
  display: grid;
  gap: 0.1rem;
}

.battle-simulation__timeline > div strong {
  color: #99f6e4;
  font-size: 0.68rem;
}

.battle-simulation__timeline p {
  color: #cbd5e1;
  font-size: 0.72rem;
  line-height: 1.45;
}

.battle-simulation__roster-bars {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
  gap: 0.35rem;
  border-top: 1px solid rgb(255 255 255 / 0.05);
  padding: 0.55rem 0.75rem 0.7rem;
  background: #040b09;
}

.battle-simulation__roster-bars article {
  display: grid;
  gap: 0.2rem;
  opacity: 0.72;
}

.battle-simulation__roster-bars article.is-active {
  opacity: 1;
}

.battle-simulation__roster-bars article.is-defeated {
  opacity: 0.35;
}

.battle-simulation__roster-bars span {
  overflow: hidden;
  color: #cbd5e1;
  font-size: 0.55rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.battle-simulation__roster-bars article > div {
  height: 0.24rem;
  overflow: hidden;
  border-radius: 999px;
  background: #1e293b;
}

.battle-simulation__roster-bars i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--enemy);
}

.battle-simulation__roster-bars .is-own i {
  background: var(--own);
}

.battle-simulation__accessible-roster {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (max-width: 760px) {
  .battle-simulation__scoreboard {
    grid-template-columns: 1fr auto 1fr;
    gap: 0.45rem;
  }

  .battle-simulation__team {
    display: grid;
    gap: 0;
  }

  .battle-simulation__team--opponent {
    justify-items: end;
  }

  .battle-simulation__team small {
    display: none;
  }

  .battle-simulation__clock small {
    display: none;
  }

  .battle-simulation__action-card {
    top: 1rem;
    width: calc(100% - 2rem);
    justify-content: space-between;
  }

  .battle-simulation__action-card dl div {
    min-width: 2.65rem;
  }

  .battle-simulation__timeline {
    grid-template-columns: 1fr;
    gap: 0.35rem;
  }

  .battle-simulation__roster-bars {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (prefers-reduced-motion: reduce) {
  .battle-simulation *,
  .battle-simulation *::before,
  .battle-simulation *::after {
    scroll-behavior: auto !important;
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
  }
}
</style>
