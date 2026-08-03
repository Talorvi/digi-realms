<script setup lang="ts">
import type { TeamBattleSide, TeamBattleTacticKey } from '@digital-realms/contracts';
import { computed } from 'vue';

import BattleSprite from '../components/BattleSprite.vue';
import type { BattleSpritePose, BattleSpritePresentation } from '../presentation/sprite-catalog';
import {
  battlefieldPercentage,
  movementGeometry,
  techniqueGeometry,
  type SpatialMovementGeometry,
  type SpatialTechniqueGeometry,
  type TeamBattlefieldDimensions,
} from './spatial-battlefield';
import type {
  TeamReplayBeat,
  TeamReplayCombatantState,
  TeamReplayObstacle,
  TeamReplayProjectile,
} from './team-battle-types';
import { teamTacticLabel } from './team-tactics';

type InlineStyle = Readonly<Record<string, string | number>>;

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
}>();

const opponentSide = computed<TeamBattleSide>(() => (props.ownSide === 'alpha' ? 'beta' : 'alpha'));
const displayState = computed(() => props.beat.stateAfter);
const combatants = computed(() =>
  Object.freeze(
    [...displayState.value.combatants].sort(
      (left, right) =>
        left.presentationPosition.y - right.presentationPosition.y ||
        left.side.localeCompare(right.side) ||
        left.ordinal - right.ordinal ||
        left.combatantId.localeCompare(right.combatantId),
    ),
  ),
);
const denseRoster = computed(() => combatants.value.length > 10);
const ownStandingCount = computed(
  () =>
    displayState.value.combatants.filter(
      (combatant) =>
        combatant.side === props.ownSide && combatant.health > 0 && !combatant.defeated,
    ).length,
);
const opponentStandingCount = computed(
  () =>
    displayState.value.combatants.filter(
      (combatant) =>
        combatant.side === opponentSide.value && combatant.health > 0 && !combatant.defeated,
    ).length,
);
const activeActions = computed(
  () => props.beat.actions ?? (props.beat.action ? [props.beat.action] : []),
);
const activeActorIds = computed(
  () => props.beat.actorIds ?? activeActions.value.map((action) => action.actorId),
);
const activeProfile = computed(() => activeActions.value[0]?.spatialProfile ?? null);

function stateCombatant(
  combatantId: string | null,
  state: TeamReplayBeat['stateAfter'],
): TeamReplayCombatantState | null {
  if (!combatantId) return null;
  return state.combatants.find((combatant) => combatant.combatantId === combatantId) ?? null;
}

const movingActorIds = computed(
  () =>
    props.beat.movingActorIds ??
    (props.beat.kind === 'move' && props.beat.actorId ? [props.beat.actorId] : []),
);
const movementAffinityByCombatantId = computed(
  () =>
    new Map(
      (props.beat.movementAffinities ?? []).map((affinity) => [affinity.combatantId, affinity]),
    ),
);
const activeGeometries = computed(() =>
  Object.freeze(
    activeActions.value.flatMap((action) => {
      const actor = stateCombatant(action.actorId, props.beat.stateAfter);
      if (!actor) return [];
      const targets = action.targetIds
        .map((targetId) => stateCombatant(targetId, props.beat.stateAfter))
        .filter((target): target is TeamReplayCombatantState => target !== null);
      return [
        {
          action,
          geometry: techniqueGeometry(
            action.spatialProfile,
            actor.presentationPosition,
            targets.map((target) => target.presentationPosition),
            action.aimPosition,
            props.battlefield,
          ),
        },
      ];
    }),
  ),
);
const activeMovementEntries = computed(() =>
  Object.freeze(
    movingActorIds.value
      .map((combatantId) => {
        const before = stateCombatant(combatantId, props.beat.stateBefore);
        const after = stateCombatant(combatantId, props.beat.stateAfter);
        return before && after
          ? Object.freeze({
              combatantId,
              geometry: movementGeometry(before.presentationPosition, after.presentationPosition),
              affinity: movementAffinityByCombatantId.value.get(combatantId) ?? null,
            })
          : null;
      })
      .filter(
        (
          entry,
        ): entry is {
          readonly combatantId: string;
          readonly geometry: SpatialMovementGeometry;
          readonly affinity: NonNullable<TeamReplayBeat['movementAffinities']>[number] | null;
        } => entry !== null,
      ),
  ),
);
const activeMovements = computed(() =>
  Object.freeze(activeMovementEntries.value.map((entry) => entry.geometry)),
);
const activeProjectiles = computed(
  () => props.beat.projectiles ?? (props.beat.projectile ? [props.beat.projectile] : []),
);
const activeProjectile = computed(() => activeProjectiles.value[0] ?? null);

function recordValue(value: unknown): Readonly<Record<string, unknown>> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Readonly<Record<string, unknown>>)
    : null;
}

function materialValue(value: unknown): TeamReplayObstacle['materialClass'] {
  return value === 'organic' || value === 'mineral' || value === 'constructed' || value === 'energy'
    ? value
    : null;
}

function pointFromMilliTiles(value: unknown) {
  const source = recordValue(value);
  const x = typeof source?.xMilliTiles === 'number' ? source.xMilliTiles : null;
  const y = typeof source?.yMilliTiles === 'number' ? source.yMilliTiles : null;
  return x === null || y === null ? null : Object.freeze({ x: x / 1000, y: y / 1000 });
}

const activeMaterial = computed<TeamReplayObstacle['materialClass']>(() => {
  for (const event of props.beat.rawEvents) {
    const direct = materialValue(event.materialClass ?? event.obstacleMaterialClass);
    if (direct) return direct;
    const obstacle = recordValue(event.obstacle);
    const nested = materialValue(obstacle?.materialClass);
    if (nested) return nested;
  }
  return null;
});
const materialImpactPosition = computed(() => {
  for (const event of props.beat.rawEvents) {
    const impact = pointFromMilliTiles(event.impactPosition);
    if (impact) return impact;
    const obstacleId = typeof event.obstacleId === 'string' ? event.obstacleId : null;
    if (!obstacleId) continue;
    const obstacle =
      props.beat.stateAfter.obstacles.find((candidate) => candidate.obstacleId === obstacleId) ??
      props.beat.stateBefore.obstacles.find((candidate) => candidate.obstacleId === obstacleId);
    if (obstacle) return obstacle.center;
  }
  return null;
});
const materialImpactStyle = computed<InlineStyle>(() => {
  const point = materialImpactPosition.value;
  const percentage = battlefieldPercentage(
    point ?? { x: props.battlefield.width / 2, y: props.battlefield.height / 2 },
    props.battlefield,
  );
  return Object.freeze({
    '--impact-left': `${percentage.left}%`,
    '--impact-top': `${percentage.top}%`,
  });
});
const showMaterialImpact = computed(
  () =>
    activeMaterial.value !== null &&
    (props.beat.kind === 'collision' || props.beat.kind === 'terrain'),
);

function poseFor(combatant: TeamReplayCombatantState): BattleSpritePose {
  if (combatant.defeated) return 'defeat';
  if (props.beat.kind === 'finish') {
    if (props.winnerSide === null) return 'idle';
    return combatant.side === props.winnerSide ? 'victory' : 'defeat';
  }
  if (movingActorIds.value.includes(combatant.combatantId)) return 'moving';
  if (activeActorIds.value.includes(combatant.combatantId)) {
    return 'acting';
  }
  if (props.beat.targetIds.includes(combatant.combatantId)) return 'hit';
  return 'idle';
}

function healthPercentage(combatant: TeamReplayCombatantState): number {
  return combatant.maximumHealth <= 0
    ? 0
    : Math.max(0, Math.min(100, (combatant.health / combatant.maximumHealth) * 100));
}

function unitStyle(combatant: TeamReplayCombatantState): InlineStyle {
  const percentage = battlefieldPercentage(combatant.presentationPosition, props.battlefield);
  const topDownScale = denseRoster.value ? 0.72 : 0.9;
  return Object.freeze({
    '--unit-left': `${percentage.left}%`,
    '--unit-top': `${percentage.top}%`,
    '--unit-scale': topDownScale.toFixed(3),
    '--unit-z': Math.round(percentage.top * 10) + (combatant.side === props.ownSide ? 2 : 1),
  });
}

function obstacleStyle(obstacle: TeamReplayObstacle): InlineStyle {
  const percentage = battlefieldPercentage(obstacle.center, props.battlefield);
  const integrity =
    obstacle.maximumDurability && obstacle.durability !== null
      ? Math.max(0, Math.min(1, obstacle.durability / obstacle.maximumDurability))
      : 1;
  return Object.freeze({
    '--obstacle-left': `${percentage.left}%`,
    '--obstacle-top': `${percentage.top}%`,
    '--obstacle-width': `${(obstacle.radius * 2 * 100) / props.battlefield.width}%`,
    '--obstacle-height': `${(obstacle.radius * 2 * 100) / props.battlefield.height}%`,
    '--obstacle-integrity': integrity.toFixed(3),
    '--obstacle-effect-size': `${
      obstacle.effectRadius !== null && obstacle.radius > 0
        ? Math.max(100, (obstacle.effectRadius / obstacle.radius) * 100)
        : 100
    }%`,
    '--obstacle-field-speed': (obstacle.movementSpeedBasisPoints / 10000).toFixed(3),
  });
}

function areaStyle(geometry: SpatialTechniqueGeometry): InlineStyle {
  return Object.freeze({
    '--area-left': `${(geometry.center.x / props.battlefield.width) * 100}%`,
    '--area-top': `${(geometry.center.y / props.battlefield.height) * 100}%`,
    '--area-width': `${(geometry.width / props.battlefield.width) * 100}%`,
    '--area-height': `${(geometry.height / props.battlefield.height) * 100}%`,
    '--area-rotation': `${geometry.rotationDegrees}deg`,
  });
}

function movementStyle(geometry: SpatialMovementGeometry): InlineStyle {
  return Object.freeze({
    '--movement-left': `${(geometry.center.x / props.battlefield.width) * 100}%`,
    '--movement-top': `${(geometry.center.y / props.battlefield.height) * 100}%`,
    '--movement-length': `${(geometry.length / props.battlefield.width) * 100}%`,
    '--movement-rotation': `${geometry.rotationDegrees}deg`,
  });
}

function projectilePathStyle(projectile: TeamReplayProjectile): InlineStyle {
  const geometry = movementGeometry(projectile.origin, projectile.impactPosition);
  return geometry ? movementStyle(geometry) : Object.freeze({});
}

function projectileStyle(projectile: TeamReplayProjectile): InlineStyle {
  const origin = battlefieldPercentage(projectile.origin, props.battlefield);
  const impact = battlefieldPercentage(projectile.impactPosition, props.battlefield);
  return Object.freeze({
    '--projectile-from-left': `${origin.left}%`,
    '--projectile-from-top': `${origin.top}%`,
    '--projectile-to-left': `${impact.left}%`,
    '--projectile-to-top': `${impact.top}%`,
  });
}

const rangeLabel = computed(() => {
  const profile = activeProfile.value;
  if (!profile) return null;
  if (profile.shape === 'battlefield') return 'Battlefield';
  if (profile.minimumRange <= 0) return `Range ${profile.maximumRange}`;
  return `Range ${profile.minimumRange}–${profile.maximumRange}`;
});
const areaLabel = computed(() => {
  const profile = activeProfile.value;
  if (!profile) return null;
  if (profile.shape === 'battlefield') {
    return profile.maximumTargets > 0 ? `Global · max ${profile.maximumTargets}` : 'Field effect';
  }
  if (profile.shape === 'single') return 'Single target';
  return `${profile.shape} · max ${profile.maximumTargets}`;
});
const timingLabel = computed(() => {
  const profile = activeProfile.value;
  if (!profile || profile.castTicks === undefined) return null;
  return `Cast ${profile.castTicks} · recovery ${profile.recoveryTicks ?? 0}`;
});
const behaviorLabel = computed(() => {
  const action = props.beat.action;
  if (!action) return null;
  const profile = action.behaviorProfileKey.replaceAll('_', ' ');
  return action.utilityScore === null ? profile : `${profile} · utility ${action.utilityScore}`;
});
</script>

<template>
  <section
    class="team-stage"
    :class="[
      `team-stage--${beat.kind}`,
      activeMaterial ? `team-stage--material-${activeMaterial}` : null,
      { 'team-stage--reduced': reducedMotion, 'team-stage--dense': denseRoster },
    ]"
    :aria-label="`Battle tick ${beat.tick ?? 0}: ${beat.narration}`"
    data-testid="team-battle-replay-stage"
  >
    <header class="team-stage__header">
      <div class="team-stage__roster team-stage__roster--own">
        <span>Your team</span>
        <strong>{{ ownStandingCount }}</strong>
        <small>{{ teamTacticLabel(ownTactic) }}</small>
      </div>
      <div class="team-stage__phase">
        <span>{{ beat.kind === 'intro' ? 'Deployment' : `Tick ${beat.tick ?? 0}` }}</span>
        <strong>{{
          beat.action?.techniqueName ??
          (beat.kind === 'intro'
            ? 'Ready'
            : beat.kind === 'displacement'
              ? 'Forced movement'
              : beat.kind === 'collision'
                ? 'Wall impact'
                : beat.kind === 'field'
                  ? 'Field effect'
                  : beat.kind === 'move' && beat.movementAffinities?.length
                    ? 'Terrain affinity'
                    : 'Auto battle')
        }}</strong>
      </div>
      <div class="team-stage__roster team-stage__roster--opponent">
        <span>Opponents</span>
        <strong>{{ opponentStandingCount }}</strong>
        <small>{{ teamTacticLabel(opponentTactic) }}</small>
      </div>
    </header>

    <div class="team-stage__viewport">
      <div class="team-stage__sky" aria-hidden="true" />
      <div
        class="team-stage__battlefield"
        :aria-label="`${battlefield.width} by ${battlefield.height} spatial battlefield presentation`"
        :data-battlefield-profile="battlefield.profileKey"
        data-camera="top-down"
      >
        <div class="team-stage__ground" aria-hidden="true" />
        <div class="team-stage__centerline" aria-hidden="true" />
        <div
          v-for="obstacle in obstacles"
          :key="obstacle.obstacleId"
          class="team-stage__obstacle"
          :class="{
            'team-stage__obstacle--sight': obstacle.blocksLineOfSight,
            'team-stage__obstacle--projectile': obstacle.blocksProjectiles,
            'team-stage__obstacle--field': obstacle.effectRadius !== null,
            'team-stage__obstacle--damaging': obstacle.periodicDamage > 0,
            'team-stage__obstacle--healing': obstacle.periodicHealing > 0,
            'team-stage__obstacle--slowing': obstacle.movementSpeedBasisPoints < 10000,
            'team-stage__obstacle--organic': obstacle.materialClass === 'organic',
            'team-stage__obstacle--constructed': obstacle.materialClass === 'constructed',
            'team-stage__obstacle--energy': obstacle.materialClass === 'energy',
            'team-stage__obstacle--damaged':
              obstacle.maximumDurability !== null &&
              obstacle.durability !== null &&
              obstacle.durability < obstacle.maximumDurability,
          }"
          :style="obstacleStyle(obstacle)"
          :title="
            [
              obstacle.obstacleId,
              obstacle.durability === null || obstacle.maximumDurability === null
                ? null
                : `${obstacle.durability}/${obstacle.maximumDurability} durability`,
              obstacle.effectRadius === null
                ? null
                : `field radius ${obstacle.effectRadius}; speed ${Math.round(
                    (obstacle.movementSpeedBasisPoints / 10000) * 100,
                  )}%`,
              obstacle.materialClass === null
                ? null
                : `${obstacle.materialClass} / ${obstacle.armourClass ?? 'unarmoured'}`,
              obstacle.massMilliUnits === null ? null : `mass ${obstacle.massMilliUnits}`,
              obstacle.resistanceTags.length === 0
                ? null
                : `resists ${obstacle.resistanceTags.join(', ')}`,
            ]
              .filter(Boolean)
              .join(' · ')
          "
          aria-hidden="true"
        >
          <span v-if="obstacle.effectRadius !== null" class="team-stage__obstacle-aura" />
        </div>
        <div class="team-stage__deployment team-stage__deployment--own" aria-hidden="true">
          <span>4×2 deployment</span>
        </div>
        <div class="team-stage__deployment team-stage__deployment--opponent" aria-hidden="true">
          <span>enemy deployment</span>
        </div>

        <div
          v-for="entry in activeMovementEntries"
          :key="`movement-${entry.combatantId}`"
          class="team-stage__movement"
          :class="{ 'team-stage__movement--affinity': entry.affinity !== null }"
          :style="movementStyle(entry.geometry)"
          aria-hidden="true"
        />
        <div
          v-if="showMaterialImpact"
          class="team-stage__material-impact"
          :class="`team-stage__material-impact--${activeMaterial}`"
          :style="materialImpactStyle"
          aria-hidden="true"
        >
          <span
            v-for="particle in 8"
            :key="particle"
            :style="{ '--particle-index': particle - 1 }"
          />
        </div>
        <div
          v-for="projectile in activeProjectiles"
          :key="`path-${projectile.projectileId}`"
          class="team-stage__projectile-path"
          :style="projectilePathStyle(projectile)"
          aria-hidden="true"
        />
        <div
          v-for="projectile in activeProjectiles"
          :key="projectile.projectileId"
          class="team-stage__projectile"
          :class="{ 'team-stage__projectile--intercepted': projectile.intercepted }"
          :style="projectileStyle(projectile)"
          aria-hidden="true"
        />
        <div
          v-for="entry in activeGeometries"
          :key="entry.action.actionId ?? `${entry.action.actorId}:${entry.action.techniqueKey}`"
          class="team-stage__technique-area"
          :class="`team-stage__technique-area--${entry.action.spatialProfile.shape}`"
          :style="areaStyle(entry.geometry)"
          aria-hidden="true"
        >
          <span v-if="entry.action.spatialProfile.shape === 'ring'" />
        </div>

        <article
          v-for="combatant in combatants"
          :key="combatant.combatantId"
          class="team-unit"
          :class="{
            'team-unit--own': combatant.side === ownSide,
            'team-unit--opponent': combatant.side !== ownSide,
            'team-unit--actor':
              activeActorIds.includes(combatant.combatantId) ||
              movingActorIds.includes(combatant.combatantId),
            'team-unit--affinity': movementAffinityByCombatantId.has(combatant.combatantId),
            'team-unit--target': beat.targetIds.includes(combatant.combatantId),
            'team-unit--defeated': combatant.defeated,
          }"
          :style="unitStyle(combatant)"
          :data-position="`${combatant.presentationPosition.x.toFixed(2)},${combatant.presentationPosition.y.toFixed(2)}`"
        >
          <div class="team-unit__marker" aria-hidden="true" />
          <BattleSprite
            v-if="sprites[combatant.combatantId]"
            :key="`${beat.id}:${combatant.combatantId}`"
            :sprite="sprites[combatant.combatantId]!"
            :side="combatant.side === ownSide ? 'player' : 'opponent'"
            :pose="poseFor(combatant)"
            :reduced-motion="reducedMotion"
            compact
          />
          <div class="team-unit__hud">
            <div class="team-unit__identity">
              <strong>{{ combatant.displayName }}</strong>
              <span v-if="!denseRoster">{{
                combatant.defeated ? 'down' : `${combatant.health} HP`
              }}</span>
            </div>
            <div class="team-unit__health" aria-hidden="true">
              <span :style="{ width: `${healthPercentage(combatant)}%` }" />
            </div>
            <div v-if="!denseRoster" class="team-unit__resources">
              <span>EN {{ combatant.energy }}</span>
              <span v-if="combatant.barrier > 0">BR {{ combatant.barrier }}</span>
            </div>
          </div>
        </article>
      </div>

      <aside v-if="activeActions.length" class="team-stage__technique-card">
        <small>{{
          activeActions.length > 1 ? `${activeActions.length} simultaneous actions` : 'AI selected'
        }}</small>
        <strong>{{ activeActions.map((action) => action.techniqueName).join(' + ') }}</strong>
        <div>
          <span v-if="behaviorLabel">{{ behaviorLabel }}</span>
          <span>{{ rangeLabel }}</span>
          <span>{{ areaLabel }}</span>
          <span v-if="timingLabel">{{ timingLabel }}</span>
        </div>
      </aside>
    </div>

    <footer class="team-stage__caption" aria-live="polite">
      <span>{{
        activeProjectile
          ? activeProjectile.intercepted
            ? 'Projectile intercepted'
            : 'Projectile in flight'
          : activeMovements.length > 0
            ? beat.movementAffinities?.length
              ? 'Affinity movement'
              : 'Concurrent repositioning'
            : 'AI-resolved action'
      }}</span>
      <p>{{ beat.narration }}</p>
    </footer>
  </section>
</template>

<style scoped>
.team-stage {
  position: relative;
  isolation: isolate;
  min-height: clamp(34rem, 76vh, 52rem);
  overflow: hidden;
  border: 1px solid rgb(110 231 183 / 0.2);
  border-radius: clamp(1rem, 2vw, 1.75rem);
  background: #06100e;
  box-shadow: 0 32px 80px rgb(0 0 0 / 0.48);
  color: #f5f5f4;
}

.team-stage__header {
  position: relative;
  z-index: 30;
  display: grid;
  grid-template-columns: 1fr minmax(10rem, auto) 1fr;
  align-items: center;
  gap: 1rem;
  padding: 0.85rem clamp(0.85rem, 2.5vw, 1.6rem);
  border-bottom: 1px solid rgb(255 255 255 / 0.07);
  background: rgb(2 9 8 / 0.76);
  backdrop-filter: blur(16px);
}

.team-stage__roster {
  display: flex;
  align-items: baseline;
  gap: 0.42rem;
}

.team-stage__roster--opponent {
  justify-content: flex-end;
}

.team-stage__roster span,
.team-stage__roster small,
.team-stage__phase span,
.team-stage__technique-card small,
.team-stage__caption > span {
  color: #8ea59c;
  font-size: 0.62rem;
  font-weight: 750;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.team-stage__roster strong {
  color: #a7f3d0;
  font-size: 1.2rem;
}

.team-stage__roster--opponent strong {
  color: #fda4af;
}

.team-stage__phase {
  display: grid;
  justify-items: center;
  min-width: 0;
}

.team-stage__phase strong {
  max-width: 18rem;
  overflow: hidden;
  font-size: clamp(0.78rem, 1.5vw, 1rem);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.team-stage__viewport {
  position: relative;
  min-height: clamp(27rem, 65vh, 45rem);
  overflow: hidden;
  background: radial-gradient(circle at 50% 50%, rgb(110 231 183 / 0.1), transparent 56%), #071411;
}

.team-stage__sky {
  display: none;
}

.team-stage__battlefield {
  position: absolute;
  inset: clamp(1rem, 3vh, 2rem) clamp(0.5rem, 3vw, 2.8rem) 1.2rem;
  overflow: hidden;
  border: 1px solid rgb(167 243 208 / 0.16);
  border-radius: clamp(0.8rem, 2vw, 1.4rem);
  background:
    linear-gradient(90deg, rgb(16 185 129 / 0.07), transparent 43% 57%, rgb(244 63 94 / 0.06)),
    radial-gradient(circle at 50% 50%, rgb(14 52 41 / 0.9), rgb(5 20 16 / 0.98));
  box-shadow:
    inset 0 0 6rem rgb(0 0 0 / 0.36),
    0 1.4rem 3rem rgb(0 0 0 / 0.42);
}

.team-stage__ground {
  position: absolute;
  inset: 0;
  opacity: 0.72;
  background-image:
    linear-gradient(rgb(167 243 208 / 0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgb(167 243 208 / 0.07) 1px, transparent 1px),
    repeating-linear-gradient(115deg, transparent 0 3rem, rgb(255 255 255 / 0.012) 3rem 3.05rem);
  background-size:
    calc(100% / 9) calc(100% / 9),
    calc(100% / 12) calc(100% / 12),
    auto;
  transform-origin: 50% 100%;
}

.team-stage__centerline {
  position: absolute;
  top: 7%;
  bottom: 5%;
  left: 50%;
  width: 1px;
  background: linear-gradient(transparent, rgb(255 255 255 / 0.16), transparent);
  box-shadow: 0 0 1rem rgb(167 243 208 / 0.12);
}

.team-stage__obstacle {
  position: absolute;
  z-index: 3;
  top: var(--obstacle-top);
  left: var(--obstacle-left);
  width: var(--obstacle-width);
  height: var(--obstacle-height);
  min-width: 1.5rem;
  min-height: 1rem;
  border: 1px solid rgb(148 163 184 / 0.38);
  border-radius: 50%;
  background:
    radial-gradient(circle at 38% 32%, rgb(203 213 225 / 0.24), transparent 26%),
    radial-gradient(circle at 54% 58%, #263a35 0 34%, #111d1a 72%);
  box-shadow:
    inset -0.45rem -0.55rem 0.9rem rgb(0 0 0 / 0.36),
    0 0.65rem 1rem rgb(0 0 0 / 0.38);
  transform: translate(-50%, -50%);
}

.team-stage__obstacle--sight {
  border-color: rgb(251 191 36 / 0.38);
}

.team-stage__obstacle--projectile::after {
  position: absolute;
  inset: 16%;
  border: 1px solid rgb(125 211 252 / 0.24);
  border-radius: inherit;
  content: '';
}

.team-stage__obstacle--organic {
  background:
    radial-gradient(circle at 38% 32%, rgb(187 247 208 / 0.24), transparent 26%),
    radial-gradient(circle at 54% 58%, #31513e 0 34%, #12251a 72%);
}

.team-stage__obstacle--constructed {
  border-radius: 30% 42% 34% 46%;
  background:
    linear-gradient(135deg, rgb(226 232 240 / 0.18), transparent 28%),
    radial-gradient(circle at 54% 58%, #46515b 0 34%, #1c242b 72%);
}

.team-stage__obstacle--energy {
  border-color: rgb(103 232 249 / 0.5);
  background: radial-gradient(circle, rgb(34 211 238 / 0.25), rgb(8 47 73 / 0.85) 72%);
  box-shadow:
    inset 0 0 1.1rem rgb(165 243 252 / 0.24),
    0 0 1.4rem rgb(34 211 238 / 0.28);
}

.team-stage__obstacle-aura {
  position: absolute;
  z-index: -1;
  top: 50%;
  left: 50%;
  width: var(--obstacle-effect-size);
  height: var(--obstacle-effect-size);
  border: 1px dashed rgb(125 211 252 / 0.3);
  border-radius: 50%;
  background: radial-gradient(circle, rgb(56 189 248 / 0.1), rgb(56 189 248 / 0.015) 68%);
  box-shadow: 0 0 1.5rem rgb(56 189 248 / 0.08);
  content: '';
  pointer-events: none;
  transform: translate(-50%, -50%);
}

.team-stage__obstacle--damaging .team-stage__obstacle-aura {
  border-color: rgb(248 113 113 / 0.36);
  background: radial-gradient(circle, rgb(239 68 68 / 0.12), rgb(239 68 68 / 0.015) 68%);
}

.team-stage__obstacle--healing .team-stage__obstacle-aura {
  border-color: rgb(74 222 128 / 0.36);
  background: radial-gradient(circle, rgb(34 197 94 / 0.12), rgb(34 197 94 / 0.015) 68%);
}

.team-stage__obstacle--slowing .team-stage__obstacle-aura {
  box-shadow:
    inset 0 0 1.2rem rgb(96 165 250 / 0.08),
    0 0 1.6rem rgb(96 165 250 / calc(0.14 * (1 - var(--obstacle-field-speed))));
}

.team-stage__obstacle--damaged {
  filter: saturate(calc(0.55 + var(--obstacle-integrity) * 0.45))
    brightness(calc(0.65 + var(--obstacle-integrity) * 0.35));
}

.team-stage__obstacle--damaged::before {
  position: absolute;
  inset: 18% 28%;
  border-left: 2px solid rgb(248 250 252 / 0.5);
  border-bottom: 1px solid rgb(248 250 252 / 0.34);
  content: '';
  opacity: calc(1 - var(--obstacle-integrity));
  transform: rotate(24deg) skewY(-18deg);
}

.team-stage__deployment {
  position: absolute;
  top: 8%;
  bottom: 7%;
  width: 22%;
  border: 1px dashed rgb(167 243 208 / 0.12);
  background: rgb(16 185 129 / 0.035);
}

.team-stage__deployment--own {
  left: 2.5%;
  border-radius: 38% 10% 10% 38%;
}

.team-stage__deployment--opponent {
  right: 2.5%;
  border-color: rgb(253 164 175 / 0.12);
  border-radius: 10% 38% 38% 10%;
  background: rgb(244 63 94 / 0.025);
}

.team-stage__deployment span {
  position: absolute;
  top: 0.45rem;
  left: 50%;
  color: rgb(167 243 208 / 0.34);
  font-size: 0.48rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  transform: translateX(-50%);
  white-space: nowrap;
}

.team-stage__deployment--opponent span {
  color: rgb(253 164 175 / 0.3);
}

.team-stage__movement {
  position: absolute;
  z-index: 3;
  top: var(--movement-top);
  left: var(--movement-left);
  width: var(--movement-length);
  height: 0.32rem;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, rgb(94 234 212 / 0.8), transparent);
  box-shadow: 0 0 1rem rgb(45 212 191 / 0.55);
  transform: translate(-50%, -50%) rotate(var(--movement-rotation));
  transform-origin: 50% 50%;
  animation: team-movement-flow 900ms ease-out both;
}

.team-stage__movement--affinity {
  height: 0.42rem;
  background: linear-gradient(
    90deg,
    transparent,
    rgb(253 224 71 / 0.92),
    rgb(103 232 249 / 0.96),
    transparent
  );
  box-shadow:
    0 0 0.8rem rgb(253 224 71 / 0.52),
    0 0 1.4rem rgb(34 211 238 / 0.62);
  animation-duration: 620ms;
}

.team-stage__material-impact {
  --impact-color: 226 232 240;
  position: absolute;
  z-index: 25;
  top: var(--impact-top);
  left: var(--impact-left);
  width: 1rem;
  height: 1rem;
  border: 2px solid rgb(var(--impact-color) / 0.88);
  border-radius: 50%;
  box-shadow:
    0 0 1rem rgb(var(--impact-color) / 0.72),
    inset 0 0 0.6rem rgb(var(--impact-color) / 0.42);
  transform: translate(-50%, -50%);
  animation: team-material-core 680ms ease-out both;
  pointer-events: none;
}

.team-stage__material-impact span {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0.34rem;
  height: 0.34rem;
  border-radius: 35%;
  background: rgb(var(--impact-color) / 0.94);
  box-shadow: 0 0 0.5rem rgb(var(--impact-color) / 0.76);
  transform: translate(-50%, -50%) rotate(calc(var(--particle-index) * 45deg)) translateX(0.4rem);
  animation: team-material-particle 720ms ease-out both;
}

.team-stage__material-impact--organic {
  --impact-color: 134 239 172;
}

.team-stage__material-impact--organic span {
  border-radius: 70% 35% 65% 40%;
}

.team-stage__material-impact--mineral {
  --impact-color: 203 213 225;
}

.team-stage__material-impact--mineral span {
  border-radius: 12%;
  clip-path: polygon(50% 0, 100% 35%, 78% 100%, 18% 82%, 0 28%);
}

.team-stage__material-impact--constructed {
  --impact-color: 251 191 36;
}

.team-stage__material-impact--constructed span {
  width: 0.42rem;
  height: 0.2rem;
  border-radius: 8%;
}

.team-stage__material-impact--energy {
  --impact-color: 103 232 249;
  border-style: dashed;
}

.team-stage__material-impact--energy span {
  border-radius: 50%;
}

.team-stage__projectile-path {
  position: absolute;
  z-index: 5;
  top: var(--movement-top);
  left: var(--movement-left);
  width: var(--movement-length);
  height: 0.12rem;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, rgb(103 232 249 / 0.75), transparent);
  transform: translate(-50%, -50%) rotate(var(--movement-rotation));
  transform-origin: 50% 50%;
  opacity: 0.72;
}

.team-stage__projectile {
  position: absolute;
  z-index: 22;
  top: var(--projectile-from-top);
  left: var(--projectile-from-left);
  width: 0.82rem;
  height: 0.82rem;
  border: 2px solid rgb(207 250 254 / 0.95);
  border-radius: 50%;
  background: rgb(34 211 238 / 0.92);
  box-shadow:
    0 0 0.7rem rgb(34 211 238 / 0.95),
    0 0 1.4rem rgb(14 165 233 / 0.72);
  transform: translate(-50%, -50%);
  animation: team-projectile-flight 1000ms linear both;
}

.team-stage__projectile--intercepted {
  border-color: rgb(254 202 202 / 0.98);
  background: rgb(251 113 133 / 0.94);
  box-shadow:
    0 0 0.8rem rgb(251 113 133 / 0.95),
    0 0 1.6rem rgb(244 63 94 / 0.7);
}

.team-stage__technique-area {
  position: absolute;
  z-index: 4;
  top: var(--area-top);
  left: var(--area-left);
  width: max(1.4rem, var(--area-width));
  height: max(1.4rem, var(--area-height));
  border: 2px solid rgb(251 191 36 / 0.72);
  background: rgb(245 158 11 / 0.18);
  box-shadow:
    inset 0 0 1.6rem rgb(251 191 36 / 0.13),
    0 0 1.5rem rgb(245 158 11 / 0.22);
  transform: translate(-50%, -50%) rotate(var(--area-rotation));
  transform-origin: 50% 50%;
  animation: team-area-pulse 900ms ease-out both;
  pointer-events: none;
}

.team-stage__technique-area--single,
.team-stage__technique-area--circle {
  border-radius: 50%;
}

.team-stage__technique-area--ring {
  border: 0;
  border-radius: 50%;
  background: transparent;
  box-shadow: 0 0 0 0.3rem rgb(251 191 36 / 0.28);
}

.team-stage__technique-area--ring span {
  position: absolute;
  inset: 26%;
  border: 1px solid rgb(253 230 138 / 0.65);
  border-radius: 50%;
}

.team-stage__technique-area--line {
  border-radius: 999px;
  clip-path: polygon(0 25%, 88% 25%, 100% 50%, 88% 75%, 0 75%);
}

.team-stage__technique-area--cone {
  border-radius: 15% 70% 70% 15%;
  clip-path: polygon(0 44%, 100% 0, 100% 100%, 0 56%);
}

.team-stage__technique-area--battlefield {
  inset: 2.5%;
  width: auto;
  height: auto;
  border-radius: 38% 38% 12% 12% / 16% 16% 7% 7%;
  background:
    radial-gradient(circle, rgb(245 158 11 / 0.16), transparent 62%),
    repeating-radial-gradient(circle, transparent 0 2rem, rgb(251 191 36 / 0.06) 2rem 2.1rem);
  transform: none;
}

.team-unit {
  position: absolute;
  z-index: var(--unit-z);
  top: var(--unit-top);
  left: var(--unit-left);
  display: grid;
  width: clamp(4.6rem, 8vw, 6.8rem);
  justify-items: center;
  transform: translate(-50%, -58%) scale(var(--unit-scale));
  transform-origin: 50% 100%;
  transition:
    top 520ms cubic-bezier(0.2, 0.8, 0.2, 1),
    left 520ms cubic-bezier(0.2, 0.8, 0.2, 1),
    filter 240ms ease,
    opacity 240ms ease;
}

.team-unit__marker {
  position: absolute;
  bottom: 1.55rem;
  left: 50%;
  width: 58%;
  height: 0.7rem;
  border: 1px solid rgb(110 231 183 / 0.32);
  border-radius: 50%;
  background: rgb(16 185 129 / 0.08);
  transform: translateX(-50%);
  filter: blur(0.3px);
}

.team-unit--opponent .team-unit__marker {
  border-color: rgb(253 164 175 / 0.3);
  background: rgb(244 63 94 / 0.06);
}

.team-unit--actor {
  filter: drop-shadow(0 0 0.75rem rgb(45 212 191 / 0.72));
}

.team-unit--actor .team-unit__marker {
  border-color: #5eead4;
  background: rgb(45 212 191 / 0.22);
  box-shadow: 0 0 1rem rgb(45 212 191 / 0.45);
}

.team-unit--affinity {
  filter: drop-shadow(0 0 0.9rem rgb(103 232 249 / 0.82))
    drop-shadow(0 0 0.5rem rgb(253 224 71 / 0.55));
}

.team-unit--affinity .team-unit__marker {
  border-color: #fde047;
  background: rgb(34 211 238 / 0.22);
  box-shadow:
    0 0 0.75rem rgb(253 224 71 / 0.45),
    0 0 1.3rem rgb(34 211 238 / 0.52);
}

.team-unit--target {
  filter: drop-shadow(0 0 0.65rem rgb(251 113 133 / 0.72));
}

.team-unit--target .team-unit__marker {
  border-color: #fb7185;
  background: rgb(244 63 94 / 0.2);
  animation: team-target-marker 560ms ease-out both;
}

.team-unit--defeated {
  opacity: 0.38;
  filter: grayscale(0.95) brightness(0.62);
}

.team-unit :deep(.battle-sprite-slot) {
  z-index: 1;
}

.team-unit__hud {
  position: relative;
  z-index: 3;
  width: 100%;
  margin-top: -0.7rem;
  border: 1px solid rgb(255 255 255 / 0.09);
  border-radius: 0.55rem;
  background: rgb(2 10 8 / 0.82);
  padding: 0.3rem 0.38rem 0.34rem;
  box-shadow: 0 0.6rem 1.2rem rgb(0 0 0 / 0.32);
  backdrop-filter: blur(8px);
}

.team-unit__identity {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem;
}

.team-unit__identity strong {
  min-width: 0;
  overflow: hidden;
  color: #f0fdf4;
  font-size: 0.58rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.team-unit__identity span,
.team-unit__resources {
  color: #83988f;
  font-size: 0.45rem;
}

.team-unit__health {
  height: 0.22rem;
  margin-top: 0.24rem;
  overflow: hidden;
  border-radius: 999px;
  background: rgb(0 0 0 / 0.58);
}

.team-unit__health span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #10b981, #a7f3d0);
  transition: width 320ms ease;
}

.team-unit--opponent .team-unit__health span {
  background: linear-gradient(90deg, #e11d48, #fda4af);
}

.team-unit__resources {
  display: flex;
  justify-content: space-between;
  gap: 0.25rem;
  margin-top: 0.18rem;
}

.team-stage--dense .team-unit {
  width: clamp(2.7rem, 5vw, 4rem);
}

.team-stage--dense .team-unit__hud {
  margin-top: -1rem;
  padding: 0.2rem 0.25rem 0.24rem;
}

.team-stage--dense .team-unit__identity strong {
  font-size: 0.43rem;
}

.team-stage__technique-card {
  position: absolute;
  z-index: 40;
  top: 0.9rem;
  left: 50%;
  display: grid;
  justify-items: center;
  min-width: min(82%, 20rem);
  border: 1px solid rgb(251 191 36 / 0.26);
  border-radius: 0.85rem;
  background: rgb(15 13 6 / 0.82);
  padding: 0.48rem 0.72rem;
  box-shadow: 0 0.8rem 2rem rgb(0 0 0 / 0.28);
  transform: translateX(-50%);
  backdrop-filter: blur(12px);
}

.team-stage__technique-card strong {
  font-size: 0.78rem;
}

.team-stage__technique-card > div {
  display: flex;
  gap: 0.35rem;
  margin-top: 0.22rem;
}

.team-stage__technique-card > div span {
  border-radius: 999px;
  background: rgb(251 191 36 / 0.09);
  padding: 0.15rem 0.38rem;
  color: #fde68a;
  font-size: 0.5rem;
  text-transform: capitalize;
}

.team-stage__caption {
  position: relative;
  z-index: 30;
  display: grid;
  gap: 0.2rem;
  min-height: 4.2rem;
  align-content: center;
  padding: 0.75rem clamp(0.9rem, 2.8vw, 1.7rem);
  border-top: 1px solid rgb(255 255 255 / 0.07);
  background: rgb(2 9 8 / 0.82);
}

.team-stage__caption p {
  max-width: 72rem;
  color: #d9e5df;
  font-size: clamp(0.72rem, 1.5vw, 0.88rem);
  line-height: 1.5;
}

.team-stage--reduced .team-unit,
.team-stage--reduced .team-stage__movement,
.team-stage--reduced .team-stage__projectile,
.team-stage--reduced .team-stage__technique-area,
.team-stage--reduced .team-stage__material-impact,
.team-stage--reduced .team-stage__material-impact span {
  transition-duration: 1ms !important;
  animation-duration: 1ms !important;
}

@keyframes team-material-core {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.25);
  }
  42% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.35);
  }
  100% {
    opacity: 0.42;
    transform: translate(-50%, -50%) scale(0.82);
  }
}

@keyframes team-material-particle {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) rotate(calc(var(--particle-index) * 45deg)) translateX(0.25rem)
      scale(0.4);
  }
  35% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) rotate(calc(var(--particle-index) * 45deg)) translateX(2.2rem)
      scale(0.85);
  }
}

@keyframes team-area-pulse {
  0% {
    opacity: 0;
    filter: saturate(0.8);
  }
  35% {
    opacity: 1;
  }
  100% {
    opacity: 0.78;
    filter: saturate(1.2);
  }
}

@keyframes team-movement-flow {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) rotate(var(--movement-rotation)) scaleX(0.15);
  }
  to {
    opacity: 0.82;
    transform: translate(-50%, -50%) rotate(var(--movement-rotation)) scaleX(1);
  }
}

@keyframes team-projectile-flight {
  from {
    top: var(--projectile-from-top);
    left: var(--projectile-from-left);
    opacity: 0.35;
    transform: translate(-50%, -50%) scale(0.65);
  }
  to {
    top: var(--projectile-to-top);
    left: var(--projectile-to-left);
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.15);
  }
}

@keyframes team-target-marker {
  0% {
    transform: translateX(-50%) scale(0.5);
  }
  55% {
    transform: translateX(-50%) scale(1.2);
  }
  100% {
    transform: translateX(-50%) scale(1);
  }
}

@media (max-width: 760px) {
  .team-stage {
    min-height: 36rem;
    border-radius: 0;
  }

  .team-stage__header {
    grid-template-columns: 1fr auto 1fr;
    gap: 0.35rem;
    padding-inline: 0.55rem;
  }

  .team-stage__roster span,
  .team-stage__roster small {
    display: none;
  }

  .team-stage__viewport {
    min-height: 28rem;
  }

  .team-stage__battlefield {
    inset: 3.9rem 0.2rem 0.7rem;
    border-radius: 32% 32% 7% 7% / 10% 10% 5% 5%;
  }

  .team-stage__deployment span {
    display: none;
  }

  .team-unit {
    width: 4rem;
  }

  .team-unit__identity span,
  .team-unit__resources {
    display: none;
  }

  .team-stage__technique-card {
    top: 0.45rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .team-unit,
  .team-stage__movement,
  .team-stage__projectile,
  .team-stage__technique-area,
  .team-unit--target .team-unit__marker {
    transition-duration: 1ms !important;
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
  }
}
</style>
