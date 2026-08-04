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
  readonly beforeCombatant: TeamReplayCombatantState;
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
  readonly origin: BattleViewportPoint | null;
  readonly end: BattleViewportPoint | null;
  readonly actorId: string;
  readonly side: TeamBattleSide;
  readonly techniqueName: string;
}

export type BattleRenderFeedbackKind =
  'damage' | 'healing' | 'barrier_gain' | 'barrier_loss' | 'miss';

export interface BattleRenderFeedback {
  readonly id: string;
  readonly combatantId: string;
  readonly position: BattleViewportPoint;
  readonly kind: BattleRenderFeedbackKind;
  readonly amount: number;
  readonly text: string;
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
  readonly feedback: readonly BattleRenderFeedback[];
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

function recordValue(value: unknown): Readonly<Record<string, unknown>> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Readonly<Record<string, unknown>>)
    : null;
}

function numberValue(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function stringValue(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function feedbackText(kind: BattleRenderFeedbackKind, amount: number): string {
  if (kind === 'damage') return `-${amount}`;
  if (kind === 'healing') return `+${amount}`;
  if (kind === 'barrier_gain') return `+${amount} shield`;
  if (kind === 'barrier_loss') return `-${amount} shield`;
  return 'MISS';
}

function buildBattleFeedback(
  beat: TeamReplayBeat,
  metrics: BattleScaleMetrics,
): readonly BattleRenderFeedback[] {
  const totals = new Map<
    string,
    { combatantId: string; kind: BattleRenderFeedbackKind; amount: number }
  >();
  const add = (
    combatantId: string | null,
    kind: BattleRenderFeedbackKind,
    amount: number,
  ): void => {
    if (!combatantId || amount <= 0) return;
    const key = `${combatantId}:${kind}`;
    const current = totals.get(key);
    totals.set(key, {
      combatantId,
      kind,
      amount: (current?.amount ?? 0) + amount,
    });
  };

  for (const value of beat.rawEvents) {
    const event = recordValue(value);
    if (!event) continue;
    const kind = stringValue(event.kind);
    if (kind === 'damage_applied' || kind === 'collision_damage_applied') {
      const combatantId = stringValue(event.targetCombatantId) ?? stringValue(event.combatantId);
      const healthBefore = numberValue(event.healthBefore);
      const healthAfter = numberValue(event.healthAfter);
      add(
        combatantId,
        'damage',
        healthBefore !== null && healthAfter !== null ? Math.max(0, healthBefore - healthAfter) : 0,
      );
      add(combatantId, 'barrier_loss', Math.max(0, numberValue(event.barrierAbsorbed) ?? 0));
      continue;
    }
    if (kind === 'field_effect_applied') {
      const combatantId = stringValue(event.targetCombatantId);
      const healthBefore = numberValue(event.healthBefore);
      const healthAfter = numberValue(event.healthAfter);
      if (healthBefore !== null && healthAfter !== null) {
        if (healthAfter > healthBefore) add(combatantId, 'healing', healthAfter - healthBefore);
        if (healthAfter < healthBefore) add(combatantId, 'damage', healthBefore - healthAfter);
      }
      add(combatantId, 'barrier_loss', Math.max(0, numberValue(event.barrierAbsorbed) ?? 0));
      continue;
    }
    if (kind === 'health_changed') {
      const combatantId = stringValue(event.combatantId);
      const before = numberValue(event.before);
      const after = numberValue(event.after);
      if (before === null || after === null) continue;
      if (after > before) add(combatantId, 'healing', after - before);
      if (after < before) add(combatantId, 'damage', before - after);
      continue;
    }
    if (kind === 'barrier_changed') {
      const combatantId = stringValue(event.combatantId);
      const before = numberValue(event.before);
      const after = numberValue(event.after);
      if (before === null || after === null) continue;
      if (after > before) add(combatantId, 'barrier_gain', after - before);
      if (after < before) add(combatantId, 'barrier_loss', before - after);
      continue;
    }
    if (kind === 'target_roll' && event.hit === false) {
      add(stringValue(event.targetId), 'miss', 1);
    }
  }

  return Object.freeze(
    [...totals.values()]
      .sort(
        (left, right) =>
          left.combatantId.localeCompare(right.combatantId) || left.kind.localeCompare(right.kind),
      )
      .flatMap((entry, index) => {
        const target =
          stateCombatant(entry.combatantId, beat.stateAfter) ??
          stateCombatant(entry.combatantId, beat.stateBefore);
        if (!target) return [];
        return [
          Object.freeze({
            id: `${beat.id}:feedback:${entry.combatantId}:${entry.kind}:${index}`,
            combatantId: entry.combatantId,
            position: battlefieldPointToViewport(target.presentationPosition, metrics),
            kind: entry.kind,
            amount: entry.kind === 'miss' ? 0 : entry.amount,
            text: feedbackText(entry.kind, entry.amount),
          }),
        ];
      }),
  );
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
      beforeCombatant: before,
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
    const actor =
      stateCombatant(action.actorId, beat.stateBefore) ??
      stateCombatant(action.actorId, beat.stateAfter);
    if (!actor) return [];
    const targets = action.targetIds
      .map(
        (targetId) =>
          stateCombatant(targetId, beat.stateBefore) ?? stateCombatant(targetId, beat.stateAfter),
      )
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
        origin: geometry.origin ? battlefieldPointToViewport(geometry.origin, metrics) : null,
        end: geometry.end ? battlefieldPointToViewport(geometry.end, metrics) : null,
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
  const feedback = buildBattleFeedback(beat, metrics);

  return Object.freeze({
    metrics,
    units: Object.freeze(units),
    effects: Object.freeze(effects),
    movements: Object.freeze(movements),
    projectiles: Object.freeze(projectiles),
    obstacles: Object.freeze(obstacles),
    feedback,
  });
}
