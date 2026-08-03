import type { TeamBattleSide } from '@digital-realms/contracts';

import {
  movementGeometry,
  techniqueGeometry,
  type SpatialMovementGeometry,
  type SpatialTechniqueGeometry,
  type TeamBattlefieldDimensions,
  type TeamBattlefieldPoint,
} from './spatial-battlefield';
import type {
  TeamReplayBeat,
  TeamReplayCombatantState,
  TeamReplayObstacle,
  TeamReplayProjectile,
} from './team-battle-types';

export interface BattleViewportSize {
  readonly width: number;
  readonly height: number;
}

export interface BattleViewportPoint {
  readonly x: number;
  readonly y: number;
}

export interface BattleViewportRect extends BattleViewportPoint {
  readonly width: number;
  readonly height: number;
}

export interface BattleScaleMetrics extends BattleViewportRect {
  readonly tileSize: number;
  readonly unitDiameter: number;
  readonly projectileDiameter: number;
}

export interface BattleRenderUnit {
  readonly combatant: TeamReplayCombatantState;
  readonly from: BattleViewportPoint;
  readonly to: BattleViewportPoint;
  readonly diameter: number;
  readonly isActor: boolean;
  readonly isMoving: boolean;
  readonly isTarget: boolean;
}

export interface BattleRenderEffect {
  readonly geometry: SpatialTechniqueGeometry;
  readonly bounds: BattleViewportRect;
  readonly actorId: string;
  readonly side: TeamBattleSide;
  readonly techniqueName: string;
}

export interface BattleRenderMovement {
  readonly combatantId: string;
  readonly geometry: SpatialMovementGeometry;
  readonly from: BattleViewportPoint;
  readonly to: BattleViewportPoint;
}

export interface BattleRenderProjectile {
  readonly projectile: TeamReplayProjectile;
  readonly from: BattleViewportPoint;
  readonly to: BattleViewportPoint;
}

export interface BattleRenderObstacle {
  readonly obstacle: TeamReplayObstacle;
  readonly center: BattleViewportPoint;
  readonly radius: number;
  readonly effectRadius: number | null;
}

export interface TeamBattleRenderFrame {
  readonly metrics: BattleScaleMetrics;
  readonly units: readonly BattleRenderUnit[];
  readonly effects: readonly BattleRenderEffect[];
  readonly movements: readonly BattleRenderMovement[];
  readonly projectiles: readonly BattleRenderProjectile[];
  readonly obstacles: readonly BattleRenderObstacle[];
}

const DEFAULT_PADDING = 24;
const UNIT_DIAMETER_TILES = 1.32;
const PROJECTILE_DIAMETER_TILES = 0.18;

function safeDimension(value: number): number {
  return Number.isFinite(value) ? Math.max(1, value) : 1;
}

function stateCombatant(
  combatantId: string,
  state: TeamReplayBeat['stateAfter'],
): TeamReplayCombatantState | null {
  return state.combatants.find((combatant) => combatant.combatantId === combatantId) ?? null;
}

export function fitBattlefield(
  battlefield: TeamBattlefieldDimensions,
  viewport: BattleViewportSize,
  padding = DEFAULT_PADDING,
): BattleScaleMetrics {
  const safePadding = Math.max(0, padding);
  const availableWidth = Math.max(1, safeDimension(viewport.width) - safePadding * 2);
  const availableHeight = Math.max(1, safeDimension(viewport.height) - safePadding * 2);
  const tileSize = Math.min(
    availableWidth / safeDimension(battlefield.width),
    availableHeight / safeDimension(battlefield.height),
  );
  const width = battlefield.width * tileSize;
  const height = battlefield.height * tileSize;

  return Object.freeze({
    x: (viewport.width - width) / 2,
    y: (viewport.height - height) / 2,
    width,
    height,
    tileSize,
    unitDiameter: UNIT_DIAMETER_TILES * tileSize,
    projectileDiameter: PROJECTILE_DIAMETER_TILES * tileSize,
  });
}

export function battlefieldPointToViewport(
  point: TeamBattlefieldPoint,
  metrics: BattleScaleMetrics,
): BattleViewportPoint {
  return Object.freeze({
    x: metrics.x + point.x * metrics.tileSize,
    y: metrics.y + point.y * metrics.tileSize,
  });
}

export function techniqueBoundsToViewport(
  geometry: SpatialTechniqueGeometry,
  metrics: BattleScaleMetrics,
): BattleViewportRect {
  const center = battlefieldPointToViewport(geometry.center, metrics);
  return Object.freeze({
    x: center.x,
    y: center.y,
    width: geometry.width * metrics.tileSize,
    height: geometry.height * metrics.tileSize,
  });
}

export function buildTeamBattleRenderFrame(input: {
  readonly beat: TeamReplayBeat;
  readonly battlefield: TeamBattlefieldDimensions;
  readonly viewport: BattleViewportSize;
  readonly obstacles: readonly TeamReplayObstacle[];
}): TeamBattleRenderFrame {
  const { beat, battlefield } = input;
  const metrics = fitBattlefield(battlefield, input.viewport);
  const movingIds = new Set(
    beat.movingActorIds ?? (beat.kind === 'move' && beat.actorId ? [beat.actorId] : []),
  );
  const actorIds = new Set(
    beat.actorIds ??
      (beat.actions ?? (beat.action ? [beat.action] : [])).map((action) => action.actorId),
  );
  const targetIds = new Set(beat.targetIds);

  const units = beat.stateAfter.combatants.map((combatant) => {
    const before = stateCombatant(combatant.combatantId, beat.stateBefore) ?? combatant;
    return Object.freeze({
      combatant,
      from: battlefieldPointToViewport(before.presentationPosition, metrics),
      to: battlefieldPointToViewport(combatant.presentationPosition, metrics),
      diameter: metrics.unitDiameter,
      isActor: actorIds.has(combatant.combatantId),
      isMoving: movingIds.has(combatant.combatantId),
      isTarget: targetIds.has(combatant.combatantId),
    });
  });

  const actions = beat.actions ?? (beat.action ? [beat.action] : []);
  const effects = actions.flatMap((action) => {
    const actor = stateCombatant(action.actorId, beat.stateAfter);
    if (!actor) return [];
    const targets = action.targetIds
      .map((targetId) => stateCombatant(targetId, beat.stateAfter))
      .filter((target): target is TeamReplayCombatantState => target !== null);
    const geometry = techniqueGeometry(
      action.spatialProfile,
      actor.presentationPosition,
      targets.map((target) => target.presentationPosition),
      action.aimPosition,
      battlefield,
    );
    return [
      Object.freeze({
        geometry,
        bounds: techniqueBoundsToViewport(geometry, metrics),
        actorId: action.actorId,
        side: action.actorSide,
        techniqueName: action.techniqueName,
      }),
    ];
  });

  const movements = [...movingIds].flatMap((combatantId) => {
    const before = stateCombatant(combatantId, beat.stateBefore);
    const after = stateCombatant(combatantId, beat.stateAfter);
    if (!before || !after) return [];
    const geometry = movementGeometry(before.presentationPosition, after.presentationPosition);
    if (!geometry) return [];
    return [
      Object.freeze({
        combatantId,
        geometry,
        from: battlefieldPointToViewport(before.presentationPosition, metrics),
        to: battlefieldPointToViewport(after.presentationPosition, metrics),
      }),
    ];
  });

  const projectiles = (beat.projectiles ?? (beat.projectile ? [beat.projectile] : [])).map(
    (projectile) =>
      Object.freeze({
        projectile,
        from: battlefieldPointToViewport(projectile.origin, metrics),
        to: battlefieldPointToViewport(projectile.impactPosition, metrics),
      }),
  );

  const obstacles = input.obstacles.map((obstacle) =>
    Object.freeze({
      obstacle,
      center: battlefieldPointToViewport(obstacle.center, metrics),
      radius: obstacle.radius * metrics.tileSize,
      effectRadius:
        obstacle.effectRadius === null ? null : obstacle.effectRadius * metrics.tileSize,
    }),
  );

  return Object.freeze({
    metrics,
    units: Object.freeze(units),
    effects: Object.freeze(effects),
    movements: Object.freeze(movements),
    projectiles: Object.freeze(projectiles),
    obstacles: Object.freeze(obstacles),
  });
}
