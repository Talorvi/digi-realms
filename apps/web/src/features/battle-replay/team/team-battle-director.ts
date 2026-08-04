import type {
  MyTeamBattle,
  MyTeamBattleCombatant,
  MyTeamBattleEvent,
  TeamBattleDeploymentSlotKey,
  TeamBattleSide,
  TeamBattleTacticKey,
} from '@digital-realms/contracts';

import { techniqueDisplayName } from '../director/battle-director';
import type {
  TeamReplayAction,
  TeamReplayAnalysis,
  TeamReplayAnalysisReason,
  TeamReplayBeat,
  TeamReplayCombatantState,
  TeamReplayObstacle,
  TeamReplayProjectile,
  TeamReplayState,
  TeamReplayTargetOutcome,
  TeamReplayTimeline,
} from './team-battle-types';
import {
  deploymentPoint,
  deploymentPointForSlot,
  movementPoint,
  STANDARD_TEAM_BATTLEFIELD,
  spatialTechniqueProfileFromEvent,
  type TeamBattlefieldDimensions,
  type TeamBattlefieldPoint,
} from './spatial-battlefield';
import { isTeamDeploymentSlotKey, isTeamTacticKey } from './team-tactics';

type RawEvent = Readonly<Record<string, unknown>>;

interface MutableCombatant {
  combatantId: string;
  side: TeamBattleSide;
  speciesKey: string;
  displayName: string;
  ordinal: number;
  maximumHealth: number;
  health: number;
  energy: number;
  barrier: number;
  defeated: boolean;
  statuses: Set<string>;
  presentationPosition: TeamBattlefieldPoint;
}

interface MutableState {
  round: number;
  battlefield: TeamBattlefieldDimensions;
  combatants: Map<string, MutableCombatant>;
  obstacles: Map<string, TeamReplayObstacle>;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function stringValue(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function numberValue(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function booleanValue(value: unknown): boolean | null {
  return typeof value === 'boolean' ? value : null;
}

function stringArray(value: unknown): readonly string[] {
  return Array.isArray(value)
    ? Object.freeze(value.filter((entry): entry is string => typeof entry === 'string'))
    : Object.freeze([]);
}

function parseEvents(events: readonly MyTeamBattleEvent[]): readonly RawEvent[] {
  return Object.freeze(
    [...events]
      .sort((left, right) => left.sequence - right.sequence)
      .map((stored) => {
        try {
          return Object.freeze(
            asRecord(JSON.parse(stored.eventJson)) ?? {
              kind: stored.kind,
              sequence: stored.sequence,
              round: stored.round,
              invalidPayload: true,
            },
          );
        } catch {
          return Object.freeze({
            kind: stored.kind,
            sequence: stored.sequence,
            round: stored.round,
            invalidPayload: true,
          });
        }
      }),
  );
}

function movementCorrectionKey(event: RawEvent): string | null {
  const movementWindowId = stringValue(event.movementWindowId);
  const combatantId = stringValue(event.combatantId);
  return movementWindowId && combatantId ? `${movementWindowId}:${combatantId}` : null;
}

function applyMovementCorrections(events: readonly RawEvent[]): readonly RawEvent[] {
  const corrections = new Map<string, RawEvent[]>();
  for (const event of events) {
    if (!['movement_replanned', 'movement_interrupted'].includes(eventKind(event))) continue;
    const key = movementCorrectionKey(event);
    if (!key) continue;
    const entries = corrections.get(key) ?? [];
    entries.push(event);
    corrections.set(key, entries);
  }
  return Object.freeze(
    events.map((event) => {
      if (eventKind(event) !== 'combatant_moved') return event;
      const key = movementCorrectionKey(event);
      const entries = key
        ? [...(corrections.get(key) ?? [])].sort(
            (left, right) => (numberValue(left.sequence) ?? 0) - (numberValue(right.sequence) ?? 0),
          )
        : [];
      let corrected: RawEvent = event;
      for (const correction of entries) {
        if (eventKind(correction) === 'movement_replanned') {
          const newCompletedAtTick = numberValue(correction.newCompletedAtTick);
          const startedAtTick = numberValue(corrected.startedAtTick);
          const destination = asRecord(correction.newDestination);
          if (newCompletedAtTick === null || startedAtTick === null || !destination) continue;
          corrected = Object.freeze({
            ...corrected,
            to: destination,
            distanceMilliTiles:
              numberValue(correction.distanceMilliTiles) ?? corrected.distanceMilliTiles,
            durationTicks:
              numberValue(correction.durationTicks) ??
              Math.max(0, newCompletedAtTick - startedAtTick),
            completedAtTick: newCompletedAtTick,
            path: Array.isArray(correction.path) ? correction.path : corrected.path,
            movementReplanned: true,
            movementReplanSourceCombatantId: correction.sourceCombatantId,
            movementReplanSourceReason: correction.sourceReason,
          });
          continue;
        }
        const interruptedAtTick = numberValue(correction.interruptedAtTick);
        const startedAtTick = numberValue(corrected.startedAtTick);
        const position = asRecord(correction.position);
        if (interruptedAtTick === null || startedAtTick === null || !position) continue;
        corrected = Object.freeze({
          ...corrected,
          to: position,
          distanceMilliTiles:
            numberValue(correction.actualDistanceMilliTiles) ?? corrected.distanceMilliTiles,
          durationTicks: Math.max(0, interruptedAtTick - startedAtTick),
          completedAtTick: interruptedAtTick,
          path: Array.isArray(correction.path) ? correction.path : corrected.path,
          movementInterrupted: true,
          movementInterruptionReason: correction.reason,
          movementInterruptionStatusKey: correction.statusKey,
        });
      }
      return corrected;
    }),
  );
}

function eventKind(event: RawEvent): string {
  return stringValue(event.kind) ?? 'unknown';
}

function sideOpposite(side: TeamBattleSide): TeamBattleSide {
  return side === 'alpha' ? 'beta' : 'alpha';
}

function firstValue(
  events: readonly RawEvent[],
  combatantId: string,
  kind: string,
  beforeKey: string,
  fallback: number,
): number {
  const event = events.find(
    (candidate) =>
      eventKind(candidate) === kind &&
      (stringValue(candidate.combatantId) === combatantId ||
        stringValue(candidate.targetCombatantId) === combatantId ||
        stringValue(candidate.actorId) === combatantId),
  );
  return event ? (numberValue(event[beforeKey]) ?? fallback) : fallback;
}

function firstHealthBefore(
  events: readonly RawEvent[],
  combatantId: string,
  fallback: number,
): number {
  for (const event of events) {
    const kind = eventKind(event);
    const matches =
      stringValue(event.targetCombatantId) === combatantId ||
      stringValue(event.combatantId) === combatantId;
    if (!matches) continue;
    if (
      kind === 'damage_applied' ||
      kind === 'field_effect_applied' ||
      kind === 'collision_damage_applied'
    ) {
      return numberValue(event.healthBefore) ?? fallback;
    }
    if (kind === 'health_changed') return numberValue(event.before) ?? fallback;
  }
  return fallback;
}

function deploymentSlotsFromEvents(
  events: readonly RawEvent[],
): ReadonlyMap<string, TeamBattleDeploymentSlotKey> {
  const started = events.find((event) => eventKind(event) === 'battle_started');
  const deployments = started && Array.isArray(started.deployments) ? started.deployments : [];
  const slots = new Map<string, TeamBattleDeploymentSlotKey>();
  for (const value of deployments) {
    const deployment = asRecord(value);
    const combatantId = deployment ? stringValue(deployment.combatantId) : null;
    const slotKey = deployment ? stringValue(deployment.slotKey) : null;
    if (!combatantId || !slotKey || !isTeamDeploymentSlotKey(slotKey)) continue;
    slots.set(combatantId, slotKey);
  }
  return slots;
}

function battlefieldPointFromMilliTiles(value: unknown): TeamBattlefieldPoint | null {
  const source = asRecord(value);
  const x = source ? numberValue(source.xMilliTiles) : null;
  const y = source ? numberValue(source.yMilliTiles) : null;
  if (x === null || y === null) return null;
  return Object.freeze({ x: x / 1000, y: y / 1000 });
}

function replayObstacle(value: unknown): TeamReplayObstacle | null {
  const source = asRecord(value);
  const obstacleId = source ? stringValue(source.obstacleId) : null;
  const center = source ? battlefieldPointFromMilliTiles(source.center) : null;
  const radiusMilliTiles = source ? numberValue(source.radiusMilliTiles) : null;
  const effectRadiusMilliTiles = source ? numberValue(source.effectRadiusMilliTiles) : null;
  const fieldEffectTarget = source ? stringValue(source.fieldEffectTarget) : null;
  const materialClass = source ? stringValue(source.materialClass) : null;
  const armourClass = source ? stringValue(source.armourClass) : null;
  if (!obstacleId || !center || radiusMilliTiles === null || radiusMilliTiles <= 0) return null;
  return Object.freeze({
    obstacleId,
    center,
    radius: radiusMilliTiles / 1000,
    blocksMovement: booleanValue(source?.blocksMovement) ?? false,
    blocksLineOfSight: booleanValue(source?.blocksLineOfSight) ?? false,
    blocksProjectiles: booleanValue(source?.blocksProjectiles) ?? false,
    maximumDurability: numberValue(source?.maximumDurability),
    durability: numberValue(source?.durability),
    effectRadius:
      effectRadiusMilliTiles !== null && effectRadiusMilliTiles > 0
        ? effectRadiusMilliTiles / 1000
        : null,
    fieldEffectTarget:
      fieldEffectTarget === 'all' ||
      fieldEffectTarget === 'allies' ||
      fieldEffectTarget === 'enemies'
        ? fieldEffectTarget
        : null,
    periodicDamage: Math.max(0, numberValue(source?.periodicDamage) ?? 0),
    periodicHealing: Math.max(0, numberValue(source?.periodicHealing) ?? 0),
    movementSpeedBasisPoints: numberValue(source?.movementSpeedBasisPoints) ?? 10000,
    materialClass:
      materialClass === 'organic' ||
      materialClass === 'mineral' ||
      materialClass === 'constructed' ||
      materialClass === 'energy'
        ? materialClass
        : null,
    armourClass:
      armourClass === 'fragile' ||
      armourClass === 'standard' ||
      armourClass === 'reinforced' ||
      armourClass === 'fortified'
        ? armourClass
        : null,
    massMilliUnits: numberValue(source?.massMilliUnits),
    resistanceTags: Object.freeze([...stringArray(source?.resistanceTags)].sort()),
    damageImmunityCapabilities: Object.freeze(
      [...stringArray(source?.damageImmunityCapabilities)].sort(),
    ),
    movementAffinityCapabilities: Object.freeze(
      [...stringArray(source?.movementAffinityCapabilities)].sort(),
    ),
    movementAffinitySpeedBasisPoints:
      numberValue(source?.movementAffinitySpeedBasisPoints) ?? 10000,
  });
}

function obstaclesFromEvents(events: readonly RawEvent[]): readonly TeamReplayObstacle[] {
  const started = events.find((event) => eventKind(event) === 'battle_started');
  const values = started && Array.isArray(started.obstacles) ? started.obstacles : [];
  return Object.freeze(
    values
      .map(replayObstacle)
      .filter((obstacle): obstacle is TeamReplayObstacle => obstacle !== null)
      .sort((left, right) => left.obstacleId.localeCompare(right.obstacleId)),
  );
}

function movementPositionAtTick(event: RawEvent, tick: number): TeamBattlefieldPoint | null {
  const startedAtTick = numberValue(event.startedAtTick);
  const completedAtTick = numberValue(event.completedAtTick);
  if (
    eventKind(event) !== 'combatant_moved' ||
    startedAtTick === null ||
    completedAtTick === null ||
    tick < startedAtTick ||
    tick > completedAtTick
  ) {
    return null;
  }
  const path = Array.isArray(event.path) ? event.path : [];
  const matchingStep = [...path]
    .map(asRecord)
    .filter((step): step is Record<string, unknown> => step !== null)
    .filter((step) => (numberValue(step.tick) ?? Number.MAX_SAFE_INTEGER) <= tick)
    .sort((left, right) => (numberValue(right.tick) ?? 0) - (numberValue(left.tick) ?? 0))[0];
  return (
    battlefieldPointFromMilliTiles(matchingStep?.position) ??
    battlefieldPointFromMilliTiles(event.from)
  );
}

function replayStateAtTick(
  state: TeamReplayState,
  events: readonly RawEvent[],
  tick: number,
): TeamReplayState {
  return Object.freeze({
    round: state.round,
    obstacles: state.obstacles,
    combatants: Object.freeze(
      state.combatants.map((combatant) => {
        const movement = [...events]
          .reverse()
          .find(
            (event) =>
              eventKind(event) === 'combatant_moved' &&
              stringValue(event.combatantId) === combatant.combatantId &&
              movementPositionAtTick(event, tick) !== null,
          );
        const position = movement ? movementPositionAtTick(movement, tick) : null;
        return position
          ? Object.freeze({ ...combatant, presentationPosition: position })
          : combatant;
      }),
    ),
  });
}

function deploymentPositionsFromEvents(
  events: readonly RawEvent[],
): ReadonlyMap<string, TeamBattlefieldPoint> {
  const started = events.find((event) => eventKind(event) === 'battle_started');
  const deployments = started && Array.isArray(started.deployments) ? started.deployments : [];
  const positions = new Map<string, TeamBattlefieldPoint>();
  for (const value of deployments) {
    const deployment = asRecord(value);
    const combatantId = deployment ? stringValue(deployment.combatantId) : null;
    const position = deployment ? battlefieldPointFromMilliTiles(deployment.position) : null;
    if (combatantId && position) positions.set(combatantId, position);
  }
  return positions;
}

function tacticKeysFromEvents(
  events: readonly RawEvent[],
): Readonly<Record<TeamBattleSide, TeamBattleTacticKey>> {
  const started = events.find((event) => eventKind(event) === 'battle_started');
  const alphaValue = started ? stringValue(started.alphaTacticKey) : null;
  const betaValue = started ? stringValue(started.betaTacticKey) : null;
  return Object.freeze({
    alpha: alphaValue && isTeamTacticKey(alphaValue) ? alphaValue : 'balanced',
    beta: betaValue && isTeamTacticKey(betaValue) ? betaValue : 'balanced',
  });
}

function battlefieldFromEvents(events: readonly RawEvent[]): TeamBattlefieldDimensions {
  const started = events.find((event) => eventKind(event) === 'battle_started');
  const battlefield = started ? asRecord(started.battlefield) : null;
  const profileKey = battlefield ? stringValue(battlefield.profileKey) : null;
  const widthMilliTiles = battlefield ? numberValue(battlefield.widthMilliTiles) : null;
  const heightMilliTiles = battlefield ? numberValue(battlefield.heightMilliTiles) : null;
  if (
    !profileKey ||
    widthMilliTiles === null ||
    heightMilliTiles === null ||
    widthMilliTiles <= 0 ||
    heightMilliTiles <= 0
  ) {
    return STANDARD_TEAM_BATTLEFIELD;
  }
  return Object.freeze({
    profileKey,
    width: widthMilliTiles / 1000,
    height: heightMilliTiles / 1000,
  });
}

function createMutableState(
  combatants: readonly MyTeamBattleCombatant[],
  events: readonly RawEvent[],
): MutableState {
  const battlefield = battlefieldFromEvents(events);
  const deploymentSlots = deploymentSlotsFromEvents(events);
  const deploymentPositions = deploymentPositionsFromEvents(events);
  const rosterSizes = new Map<TeamBattleSide, number>([
    ['alpha', combatants.filter((combatant) => combatant.side === 'alpha').length],
    ['beta', combatants.filter((combatant) => combatant.side === 'beta').length],
  ]);
  return {
    round: 0,
    battlefield,
    obstacles: new Map(
      obstaclesFromEvents(events).map((obstacle) => [obstacle.obstacleId, obstacle]),
    ),
    combatants: new Map(
      combatants.map((combatant) => [
        combatant.combatantId,
        {
          combatantId: combatant.combatantId,
          side: combatant.side,
          speciesKey: combatant.speciesKey,
          displayName: combatant.displayName,
          ordinal: combatant.ordinal,
          maximumHealth: combatant.maximumHealth,
          health: firstHealthBefore(events, combatant.combatantId, combatant.maximumHealth),
          energy: firstValue(events, combatant.combatantId, 'technique_used', 'energyBefore', 450),
          barrier: firstValue(events, combatant.combatantId, 'barrier_changed', 'before', 0),
          defeated: false,
          statuses: new Set<string>(),
          presentationPosition:
            deploymentPositions.get(combatant.combatantId) ??
            (deploymentSlots.has(combatant.combatantId)
              ? deploymentPointForSlot(
                  combatant.side,
                  deploymentSlots.get(combatant.combatantId)!,
                  battlefield,
                )
              : deploymentPoint(
                  combatant.side,
                  combatant.ordinal,
                  rosterSizes.get(combatant.side) ?? 1,
                  battlefield,
                )),
        } satisfies MutableCombatant,
      ]),
    ),
  };
}

function freezeState(state: MutableState): TeamReplayState {
  const combatants: TeamReplayCombatantState[] = [...state.combatants.values()]
    .sort(
      (left, right) =>
        left.side.localeCompare(right.side) ||
        left.ordinal - right.ordinal ||
        left.combatantId.localeCompare(right.combatantId),
    )
    .map((combatant) =>
      Object.freeze({
        combatantId: combatant.combatantId,
        side: combatant.side,
        speciesKey: combatant.speciesKey,
        displayName: combatant.displayName,
        ordinal: combatant.ordinal,
        maximumHealth: combatant.maximumHealth,
        health: combatant.health,
        energy: combatant.energy,
        barrier: combatant.barrier,
        defeated: combatant.defeated,
        statuses: Object.freeze([...combatant.statuses].sort()),
        presentationPosition: combatant.presentationPosition,
      }),
    );
  return Object.freeze({
    round: state.round,
    combatants: Object.freeze(combatants),
    obstacles: Object.freeze(
      [...state.obstacles.values()].sort((left, right) =>
        left.obstacleId.localeCompare(right.obstacleId),
      ),
    ),
  });
}

function combatant(state: MutableState, combatantId: string | null): MutableCombatant | null {
  return combatantId ? (state.combatants.get(combatantId) ?? null) : null;
}

function applyEvent(state: MutableState, event: RawEvent): void {
  const round = numberValue(event.round);
  if (round !== null) state.round = round;
  const kind = eventKind(event);
  if (kind === 'energy_changed') {
    const target = combatant(state, stringValue(event.combatantId));
    if (target) target.energy = numberValue(event.after) ?? target.energy;
    return;
  }
  if (kind === 'combatant_moved') {
    const target = combatant(state, stringValue(event.combatantId));
    const position = battlefieldPointFromMilliTiles(event.to);
    if (target && position) target.presentationPosition = position;
    return;
  }
  if (kind === 'movement_interrupted') {
    const target = combatant(state, stringValue(event.combatantId));
    const position = battlefieldPointFromMilliTiles(event.position);
    if (target && position) target.presentationPosition = position;
    return;
  }
  if (kind === 'forced_movement_applied') {
    const target = combatant(state, stringValue(event.combatantId));
    const position = battlefieldPointFromMilliTiles(event.to);
    if (target && position) target.presentationPosition = position;
    return;
  }
  if (kind === 'collision_damage_applied') {
    const target = combatant(state, stringValue(event.combatantId));
    if (!target) return;
    target.health = numberValue(event.healthAfter) ?? target.health;
    target.barrier = Math.max(
      0,
      target.barrier - Math.max(0, numberValue(event.barrierAbsorbed) ?? 0),
    );
    return;
  }
  if (kind === 'terrain_created') {
    const obstacle = replayObstacle(event.obstacle);
    if (obstacle) state.obstacles.set(obstacle.obstacleId, obstacle);
    return;
  }
  if (kind === 'terrain_damaged') {
    const obstacleId = stringValue(event.obstacleId);
    const durability = numberValue(event.durabilityAfter);
    const obstacle = obstacleId ? state.obstacles.get(obstacleId) : null;
    if (obstacle && durability !== null) {
      state.obstacles.set(obstacle.obstacleId, Object.freeze({ ...obstacle, durability }));
    }
    return;
  }
  if (kind === 'terrain_repaired') {
    const obstacleId = stringValue(event.obstacleId);
    const durability = numberValue(event.durabilityAfter);
    const obstacle = obstacleId ? state.obstacles.get(obstacleId) : null;
    if (obstacle && durability !== null) {
      state.obstacles.set(obstacle.obstacleId, Object.freeze({ ...obstacle, durability }));
    }
    return;
  }
  if (kind === 'terrain_reinforced') {
    const obstacleId = stringValue(event.obstacleId);
    const durability = numberValue(event.durabilityAfter);
    const maximumDurability = numberValue(event.maximumDurabilityAfter);
    const armourClass = stringValue(event.armourClassAfter);
    const obstacle = obstacleId ? state.obstacles.get(obstacleId) : null;
    if (obstacle) {
      state.obstacles.set(
        obstacle.obstacleId,
        Object.freeze({
          ...obstacle,
          durability: durability ?? obstacle.durability,
          maximumDurability: maximumDurability ?? obstacle.maximumDurability,
          armourClass:
            armourClass === 'fragile' ||
            armourClass === 'standard' ||
            armourClass === 'reinforced' ||
            armourClass === 'fortified'
              ? armourClass
              : obstacle.armourClass,
        }),
      );
    }
    return;
  }
  if (kind === 'terrain_removed') {
    const obstacleId = stringValue(event.obstacleId);
    if (obstacleId) state.obstacles.delete(obstacleId);
    return;
  }
  if (kind === 'field_effect_applied') {
    const target = combatant(state, stringValue(event.targetCombatantId));
    if (!target) return;
    target.health = numberValue(event.healthAfter) ?? target.health;
    target.barrier = Math.max(
      0,
      target.barrier - Math.max(0, numberValue(event.barrierAbsorbed) ?? 0),
    );
    return;
  }
  if (kind === 'cast_started') {
    const actor = combatant(state, stringValue(event.actorId));
    if (actor) actor.energy = numberValue(event.energyAfter) ?? actor.energy;
    return;
  }
  if (kind === 'technique_used') {
    const actor = combatant(state, stringValue(event.actorId));
    if (actor) {
      actor.energy = numberValue(event.energyAfter) ?? actor.energy;
      const targetIds = stringArray(event.targetIds);
      const targets = targetIds
        .map((targetId) => combatant(state, targetId)?.presentationPosition ?? null)
        .filter((position): position is TeamBattlefieldPoint => position !== null);
      const techniqueKey = stringValue(event.techniqueKey) ?? 'technique.unknown';
      const profile = spatialTechniqueProfileFromEvent(
        event.spatial,
        event.spatialProfileKey,
        techniqueKey,
        targetIds.length,
      );
      if (!asRecord(event.spatial)) {
        actor.presentationPosition = movementPoint(
          actor.presentationPosition,
          targets,
          profile,
          state.battlefield,
        );
      }
    }
    return;
  }
  if (kind === 'damage_applied') {
    const target = combatant(state, stringValue(event.targetCombatantId));
    if (!target) return;
    target.health = numberValue(event.healthAfter) ?? target.health;
    target.barrier = Math.max(
      0,
      target.barrier - Math.max(0, numberValue(event.barrierAbsorbed) ?? 0),
    );
    return;
  }
  if (kind === 'health_changed') {
    const target = combatant(state, stringValue(event.combatantId));
    if (target) target.health = numberValue(event.after) ?? target.health;
    return;
  }
  if (kind === 'barrier_changed') {
    const target = combatant(state, stringValue(event.combatantId));
    if (target) target.barrier = numberValue(event.after) ?? target.barrier;
    return;
  }
  if (kind === 'status_changed') {
    const target = combatant(state, stringValue(event.combatantId));
    const statusKey = stringValue(event.statusKey);
    const change = stringValue(event.change);
    if (!target || !statusKey) return;
    if (change === 'removed' || change === 'expired') target.statuses.delete(statusKey);
    else target.statuses.add(statusKey);
    return;
  }
  if (kind === 'combatant_defeated') {
    const target = combatant(state, stringValue(event.combatantId));
    if (target) {
      target.health = 0;
      target.defeated = true;
    }
  }
}

function isBoundary(event: RawEvent): boolean {
  return [
    'round_started',
    'combatant_moved',
    'movement_replanned',
    'movement_interrupted',
    'forced_movement_applied',
    'collision_damage_applied',
    'terrain_created',
    'terrain_damaged',
    'terrain_repaired',
    'terrain_reinforced',
    'field_effect_applied',
    'terrain_removed',
    'cast_started',
    'cast_interrupted',
    'projectile_launched',
    'projectile_travelled',
    'technique_used',
    'recovery_completed',
    'combatant_waited',
    'combatant_defeated',
    'battle_finished',
  ].includes(eventKind(event));
}
const CONCURRENT_BEAT_KINDS = new Set<TeamReplayBeat['kind']>([
  'move',
  'displacement',
  'collision',
  'terrain',
  'field',
  'cast',
  'projectile',
  'action',
  'interrupted',
  'recovery',
  'defeat',
]);

function replayBeatTick(beat: TeamReplayBeat): number | null {
  if (beat.tick !== null && beat.tick !== undefined) return beat.tick;
  const actionTick =
    beat.kind === 'cast'
      ? beat.action?.castStartedAtTick
      : beat.kind === 'action'
        ? beat.action?.impactTick
        : null;
  if (actionTick !== null && actionTick !== undefined) return actionTick;
  for (const event of beat.rawEvents) {
    for (const key of [
      'tick',
      'interruptedAtTick',
      'launchedAtTick',
      'impactTick',
      'completedAtTick',
      'startedAtTick',
    ]) {
      const tick = numberValue(event[key]);
      if (tick !== null) return tick;
    }
  }
  return null;
}

function mergeConcurrentReplayBeats(beats: readonly TeamReplayBeat[]): readonly TeamReplayBeat[] {
  const merged: TeamReplayBeat[] = [];
  let index = 0;
  while (index < beats.length) {
    const first = beats[index]!;
    const tick = replayBeatTick(first);
    if (tick === null || !CONCURRENT_BEAT_KINDS.has(first.kind)) {
      merged.push(first);
      index += 1;
      continue;
    }
    const group = [first];
    let nextIndex = index + 1;
    while (nextIndex < beats.length) {
      const candidate = beats[nextIndex]!;
      if (!CONCURRENT_BEAT_KINDS.has(candidate.kind) || replayBeatTick(candidate) !== tick) break;
      group.push(candidate);
      nextIndex += 1;
    }
    const concurrentActorIds = [
      ...new Set(group.flatMap((beat) => beat.actorIds ?? (beat.actorId ? [beat.actorId] : []))),
    ];
    if (group.length === 1 || concurrentActorIds.length < 2) {
      merged.push(...group.map((beat) => Object.freeze({ ...beat, tick })));
      index = nextIndex;
      continue;
    }
    const actorIds = Object.freeze(concurrentActorIds);
    const targetIds = Object.freeze([...new Set(group.flatMap((beat) => beat.targetIds))]);
    const actions = Object.freeze(
      group.flatMap((beat) => beat.actions ?? (beat.action ? [beat.action] : [])),
    );
    const projectiles = Object.freeze(
      group.flatMap((beat) => beat.projectiles ?? (beat.projectile ? [beat.projectile] : [])),
    );
    merged.push(
      Object.freeze({
        id: `${first.id}:tick:${tick}`,
        kind: 'simultaneous' as const,
        round: group.at(-1)!.round,
        tick,
        durationMs: Math.max(...group.map((beat) => beat.durationMs)),
        narration: [...new Set(group.map((beat) => beat.narration))].join(' '),
        actorId: actorIds.length === 1 ? actorIds[0]! : null,
        actorIds,
        movingActorIds: Object.freeze([
          ...new Set(group.flatMap((beat) => beat.movingActorIds ?? [])),
        ]),
        movementAffinities: Object.freeze(group.flatMap((beat) => beat.movementAffinities ?? [])),
        targetIds,
        action: actions[0] ?? null,
        actions,
        projectile: projectiles[0],
        projectiles,
        stateBefore: first.stateBefore,
        stateAfter: group.at(-1)!.stateAfter,
        rawEvents: Object.freeze(group.flatMap((beat) => beat.rawEvents)),
      }),
    );
    index = nextIndex;
  }
  return Object.freeze(merged);
}

function compactCausalResolutionTicks(beats: readonly TeamReplayBeat[]): readonly TeamReplayBeat[] {
  let terminalImpact: { readonly tick: number; readonly combatantIds: ReadonlySet<string> } | null =
    null;

  return Object.freeze(
    beats.map((beat) => {
      const beforeById = new Map(
        beat.stateBefore.combatants.map((combatant) => [combatant.combatantId, combatant]),
      );
      const newlyZeroHealth = beat.stateAfter.combatants
        .filter((combatant) => {
          const before = beforeById.get(combatant.combatantId);
          return before !== undefined && before.health > 0 && combatant.health <= 0;
        })
        .map((combatant) => combatant.combatantId);
      const isDamageImpact =
        beat.action !== null ||
        beat.rawEvents.some((event) =>
          ['damage_applied', 'collision_damage_applied', 'field_effect_applied'].includes(
            eventKind(event),
          ),
        );
      const authoredTick = replayBeatTick(beat) ?? beat.tick ?? 0;

      if (newlyZeroHealth.length > 0 && isDamageImpact) {
        terminalImpact = {
          tick: authoredTick,
          combatantIds: new Set(newlyZeroHealth),
        };
        return beat.tick === authoredTick ? beat : Object.freeze({ ...beat, tick: authoredTick });
      }

      if (!terminalImpact) return beat;
      const resolvesTerminalCombatant = beat.targetIds.some((combatantId) =>
        terminalImpact!.combatantIds.has(combatantId),
      );
      if (resolvesTerminalCombatant && (beat.kind === 'defeat' || beat.kind === 'simultaneous')) {
        return Object.freeze({ ...beat, tick: terminalImpact.tick + 1 });
      }
      if (beat.kind === 'finish') {
        const compacted = Object.freeze({ ...beat, tick: terminalImpact.tick + 2 });
        terminalImpact = null;
        return compacted;
      }
      if (beat.kind === 'wait' || beat.kind === 'recovery') {
        return Object.freeze({ ...beat, tick: terminalImpact.tick + 1 });
      }
      if (
        beat.kind === 'action' ||
        beat.kind === 'cast' ||
        beat.kind === 'move' ||
        beat.kind === 'projectile'
      ) {
        terminalImpact = null;
      }
      return beat;
    }),
  );
}

function targetOutcome(
  targetId: string,
  events: readonly RawEvent[],
  after: TeamReplayState,
): TeamReplayTargetOutcome {
  const roll = events.find(
    (event) => eventKind(event) === 'target_roll' && stringValue(event.targetId) === targetId,
  );
  const damageEvents = events.filter(
    (event) =>
      eventKind(event) === 'damage_applied' && stringValue(event.targetCombatantId) === targetId,
  );
  const statusKeys = events
    .filter(
      (event) =>
        eventKind(event) === 'status_changed' &&
        stringValue(event.combatantId) === targetId &&
        ['applied', 'refreshed', 'stacked'].includes(stringValue(event.change) ?? ''),
    )
    .map((event) => stringValue(event.statusKey))
    .filter((value): value is string => value !== null);
  const finalTarget = after.combatants.find((candidate) => candidate.combatantId === targetId);
  return Object.freeze({
    targetId,
    hit: roll ? booleanValue(roll.hit) : null,
    damage: damageEvents.reduce((total, event) => {
      const before = numberValue(event.healthBefore);
      const afterHealth = numberValue(event.healthAfter);
      return (
        total +
        (before !== null && afterHealth !== null
          ? Math.max(0, before - afterHealth)
          : Math.max(0, numberValue(event.mitigatedDamage) ?? 0))
      );
    }, 0),
    barrierAbsorbed: damageEvents.reduce(
      (total, event) => total + Math.max(0, numberValue(event.barrierAbsorbed) ?? 0),
      0,
    ),
    defeated: finalTarget?.defeated ?? false,
    statusKeys: Object.freeze(statusKeys),
  });
}

function actionFrom(
  event: RawEvent,
  grouped: readonly RawEvent[],
  before: TeamReplayState,
  after: TeamReplayState,
): TeamReplayAction {
  const actorId = stringValue(event.actorId) ?? 'team:unknown';
  const actor = before.combatants.find((candidate) => candidate.combatantId === actorId);
  const targetIds = stringArray(event.targetIds);
  const outcomes = targetIds.map((targetId) => targetOutcome(targetId, grouped, after));
  const techniqueKey = stringValue(event.techniqueKey) ?? 'technique.unknown';
  const spatialProfile = spatialTechniqueProfileFromEvent(
    event.spatial,
    event.spatialProfileKey,
    techniqueKey,
    targetIds.length,
  );
  const castStartedAtTick =
    numberValue(event.castStartedAtTick) ?? numberValue(event.startedAtTick);
  const launchTick = numberValue(event.launchTick);
  const impactTick = numberValue(event.impactTick);
  const recoveryCompletedAtTick = numberValue(event.recoveryCompletedAtTick);
  return Object.freeze({
    actionId: stringValue(event.actionId),
    actorId,
    actorSide: actor?.side ?? 'alpha',
    techniqueKey,
    techniqueName: techniqueDisplayName(techniqueKey),
    behaviorProfileKey: stringValue(event.behaviorProfileKey) ?? 'balanced',
    utilityScore: numberValue(event.utilityScore),
    spatialProfile,
    primaryTargetId: stringValue(event.primaryTargetId),
    aimPosition: battlefieldPointFromMilliTiles(event.aimPosition),
    castStartedAtTick,
    launchTick,
    impactTick,
    recoveryCompletedAtTick,
    targetIds,
    outcomes: Object.freeze(outcomes),
    totalDamage: outcomes.reduce((total, outcome) => total + outcome.damage, 0),
    totalBarrierAbsorbed: outcomes.reduce((total, outcome) => total + outcome.barrierAbsorbed, 0),
  });
}

function nameFor(state: TeamReplayState, combatantId: string): string {
  return (
    state.combatants.find((candidate) => candidate.combatantId === combatantId)?.displayName ??
    combatantId
  );
}

function actionNarration(action: TeamReplayAction, before: TeamReplayState): string {
  const actorName = nameFor(before, action.actorId);
  const targetNames = action.targetIds.map((targetId) => nameFor(before, targetId));
  const connected = action.outcomes.filter((outcome) => outcome.hit === true).length;
  const clauses = [`${actorName} uses ${action.techniqueName} on ${targetNames.join(', ')}.`];
  if (action.outcomes.some((outcome) => outcome.hit !== null)) {
    clauses.push(`${connected} of ${action.outcomes.length} targets are hit.`);
  }
  if (action.totalDamage > 0)
    clauses.push(`${action.totalDamage} total health damage is resolved.`);
  if (action.totalBarrierAbsorbed > 0) {
    clauses.push(`Barriers absorb ${action.totalBarrierAbsorbed}.`);
  }
  const defeats = action.outcomes.filter((outcome) => outcome.defeated).length;
  if (defeats > 0) clauses.push(`${defeats} combatant${defeats === 1 ? '' : 's'} fall.`);
  return clauses.join(' ');
}

function makeTeamAnalysis(
  battle: MyTeamBattle,
  ownSide: TeamBattleSide,
  beats: readonly TeamReplayBeat[],
): TeamReplayAnalysis {
  const opponentSide = sideOpposite(ownSide);
  const actions = beats.flatMap((beat) => (beat.action ? [beat.action] : []));
  const ownActions = actions.filter((action) => action.actorSide === ownSide);
  const opponentActions = actions.filter((action) => action.actorSide === opponentSide);
  const secondaryDamage = (side: TeamBattleSide) =>
    beats.reduce((total, beat) => {
      if (!['field', 'collision'].includes(beat.kind) || !beat.actorId) return total;
      const actorSide = beat.stateBefore.combatants.find(
        (combatant) => combatant.combatantId === beat.actorId,
      )?.side;
      if (actorSide !== side) return total;
      return (
        total +
        beat.rawEvents.reduce((eventTotal, event) => {
          const kind = eventKind(event);
          if (
            kind !== 'collision_damage_applied' &&
            (kind !== 'field_effect_applied' || stringValue(event.effect) !== 'damage')
          ) {
            return eventTotal;
          }
          const before = numberValue(event.healthBefore);
          const after = numberValue(event.healthAfter);
          return eventTotal + (before !== null && after !== null ? Math.max(0, before - after) : 0);
        }, 0)
      );
    }, 0);
  const damage = (side: TeamBattleSide, sideActions: readonly TeamReplayAction[]) =>
    sideActions.reduce((total, action) => total + action.totalDamage, 0) + secondaryDamage(side);
  const hitRate = (sideActions: readonly TeamReplayAction[]) => {
    const outcomes = sideActions
      .flatMap((action) => action.outcomes)
      .filter((outcome) => outcome.hit !== null);
    return outcomes.length === 0
      ? 0
      : outcomes.filter((outcome) => outcome.hit).length / outcomes.length;
  };
  const finalState = beats.at(-1)?.stateAfter;
  const survivors = (side: TeamBattleSide) =>
    finalState?.combatants.filter((combatant) => combatant.side === side && !combatant.defeated)
      .length ?? 0;
  const waits = (side: TeamBattleSide) =>
    beats.filter((beat) => {
      if (beat.kind !== 'wait' || !beat.actorId) return false;
      const reason = beat.rawEvents
        .map((event) => stringValue(event.reason))
        .find((value) => value !== null);
      if (reason !== 'no_legal_technique') return false;
      return (
        beat.stateBefore.combatants.find((combatant) => combatant.combatantId === beat.actorId)
          ?.side === side
      );
    }).length;
  const factors = [
    {
      title: 'Team damage',
      own: damage(ownSide, ownActions),
      opponent: damage(opponentSide, opponentActions),
      evidence: `${damage(ownSide, ownActions)} dealt vs ${damage(opponentSide, opponentActions)} received`,
      good: 'Your roster created more combined health pressure.',
      bad: 'The opposing roster won the combined damage race.',
      next: 'Move focused damage earlier or improve target concentration.',
    },
    {
      title: 'Target reliability',
      own: hitRate(ownActions),
      opponent: hitRate(opponentActions),
      evidence: `${Math.round(hitRate(ownActions) * 100)}% hit rate vs ${Math.round(hitRate(opponentActions) * 100)}%`,
      good: 'Your team converted more selected targets into successful hits.',
      bad: 'Too many selected targets avoided the intended action.',
      next: 'Favor more accurate techniques or a lower-health target preference.',
    },
    {
      title: 'Roster survival',
      own: survivors(ownSide),
      opponent: survivors(opponentSide),
      evidence: `${survivors(ownSide)} survivors vs ${survivors(opponentSide)}`,
      good: 'More of your roster stayed active into the final exchange.',
      bad: 'Your action economy collapsed as partners were defeated.',
      next: 'Protect the first threatened partner instead of spreading barriers evenly.',
    },
    {
      title: 'Action economy',
      own: -waits(ownSide),
      opponent: -waits(opponentSide),
      evidence: `${waits(ownSide)} forced waits vs ${waits(opponentSide)}`,
      good: 'Your roster gave away fewer turns to energy or legality gaps.',
      bad: 'Forced waits reduced the number of meaningful team actions.',
      next: 'Lower energy costs across the roster or add legal fallback techniques.',
    },
  ];
  const reasons: TeamReplayAnalysisReason[] = factors
    .map((factor) => {
      const scale = Math.max(1, Math.abs(factor.own), Math.abs(factor.opponent));
      const advantage = (factor.own - factor.opponent) / scale;
      return Object.freeze({
        title: factor.title,
        detail: advantage >= 0 ? factor.good : factor.bad,
        evidence: factor.evidence,
        favorable: advantage >= 0,
        weight: Math.abs(advantage),
      });
    })
    .sort((left, right) => right.weight - left.weight || left.title.localeCompare(right.title))
    .slice(0, 3);
  const outcome =
    battle.winnerSide === ownSide
      ? 'victory'
      : battle.winnerSide === opponentSide
        ? 'defeat'
        : 'draw';
  const decisiveReason =
    reasons.find((reason) =>
      outcome === 'victory'
        ? reason.favorable
        : outcome === 'defeat'
          ? !reason.favorable
          : reason.weight <= 0.08,
    ) ?? reasons[0];
  const decisive = decisiveReason?.title.toLowerCase() ?? 'the final exchange';
  const weakest = factors
    .map((factor) => ({ factor, advantage: factor.own - factor.opponent }))
    .sort((left, right) => left.advantage - right.advantage)[0]!.factor;
  return Object.freeze({
    outcome,
    headline:
      outcome === 'victory'
        ? `Your team won through ${decisive}.`
        : outcome === 'defeat'
          ? `Your team lost around ${decisive}.`
          : 'Neither roster created a decisive team advantage.',
    reasons: Object.freeze(reasons),
    nextStep: weakest.next,
  });
}

export function buildTeamBattleReplayTimeline(
  battle: MyTeamBattle,
  combatants: readonly MyTeamBattleCombatant[],
  storedEvents: readonly MyTeamBattleEvent[],
  ownSide: TeamBattleSide,
): TeamReplayTimeline {
  const events = applyMovementCorrections(parseEvents(storedEvents));
  const battlefield = battlefieldFromEvents(events);
  const obstacles = obstaclesFromEvents(events);
  const mutable = createMutableState(combatants, events);
  const beats: TeamReplayBeat[] = [];
  const projectiles = new Map<string, TeamReplayProjectile>();
  const initial = freezeState(mutable);
  beats.push(
    Object.freeze({
      id: `${battle.id}:intro`,
      kind: 'intro',
      round: 0,
      durationMs: 2400,
      narration: `${battle.alphaCombatantCount} combatants face ${battle.betaCombatantCount}.`,
      actorId: null,
      targetIds: Object.freeze([]),
      action: null,
      stateBefore: initial,
      stateAfter: initial,
      rawEvents: Object.freeze(events.filter((event) => eventKind(event) === 'battle_started')),
    }),
  );

  let index = 0;
  while (index < events.length) {
    const event = events[index]!;
    const kind = eventKind(event);
    if (kind === 'battle_started') {
      index += 1;
      continue;
    }
    if (kind === 'round_started') {
      applyEvent(mutable, event);
      index += 1;
      continue;
    }
    if (kind === 'combatant_moved') {
      const movementWindowId = stringValue(event.movementWindowId);
      const grouped: RawEvent[] = [event];
      index += 1;
      while (
        movementWindowId !== null &&
        index < events.length &&
        eventKind(events[index]!) === 'combatant_moved' &&
        stringValue(events[index]!.movementWindowId) === movementWindowId
      ) {
        grouped.push(events[index]!);
        index += 1;
      }
      const before = freezeState(mutable);
      for (const movementEvent of grouped) applyEvent(mutable, movementEvent);
      const combatantIds = grouped.map(
        (movementEvent) => stringValue(movementEvent.combatantId) ?? 'team:unknown',
      );
      const durationTicks = Math.max(
        1,
        ...grouped.map((movementEvent) => numberValue(movementEvent.durationTicks) ?? 1),
      );
      const names = combatantIds.map((combatantId) => nameFor(before, combatantId));
      const interruptedIds = grouped
        .filter((movementEvent) => movementEvent.movementInterrupted === true)
        .map((movementEvent) => stringValue(movementEvent.combatantId) ?? 'team:unknown');
      const interruptedNames = interruptedIds.map((combatantId) => nameFor(before, combatantId));
      const replannedIds = grouped
        .filter((movementEvent) => movementEvent.movementReplanned === true)
        .map((movementEvent) => stringValue(movementEvent.combatantId) ?? 'team:unknown');
      const replannedNames = replannedIds.map((combatantId) => nameFor(before, combatantId));
      const movementAffinities = Object.freeze(
        grouped.flatMap((movementEvent) => {
          if (booleanValue(movementEvent.movementAffinityApplied) !== true) return [];
          const combatantId = stringValue(movementEvent.combatantId);
          const capability = stringValue(movementEvent.movementAffinityCapability);
          const obstacleId = stringValue(movementEvent.movementAffinityObstacleId);
          const speedBasisPoints = numberValue(movementEvent.movementAffinitySpeedBasisPoints);
          return combatantId && capability && obstacleId && speedBasisPoints !== null
            ? [{ combatantId, capability, obstacleId, speedBasisPoints }]
            : [];
        }),
      );
      const baseNarration =
        interruptedNames.length > 0
          ? names.length === 1
            ? `${names[0]} starts repositioning but is stopped before reaching the destination.`
            : `${names.join(', ')} reposition concurrently; ${interruptedNames.join(', ')} ${interruptedNames.length === 1 ? 'is' : 'are'} stopped before the destination.`
          : replannedNames.length > 0
            ? names.length === 1
              ? `${names[0]} adjusts the route after the battlefield opens and reaches technique range.`
              : `${names.join(', ')} reposition concurrently; ${replannedNames.join(', ')} adjust ${replannedNames.length === 1 ? 'its' : 'their'} route after the battlefield changes.`
            : names.length === 1
              ? `${names[0]} repositions into technique range.`
              : `${names.join(', ')} reposition concurrently into technique range.`;
      const affinityNarration = movementAffinities
        .map(
          (affinity) =>
            `${nameFor(before, affinity.combatantId)} uses ${techniqueDisplayName(affinity.capability)} affinity to move at ${Math.round(affinity.speedBasisPoints / 100)}% through terrain.`,
        )
        .join(' ');
      beats.push(
        Object.freeze({
          id: `${battle.id}:move:${beats.length}`,
          kind: 'move',
          round: mutable.round,
          durationMs: Math.max(450, Math.min(1600, durationTicks * 80)),
          narration: affinityNarration ? `${baseNarration} ${affinityNarration}` : baseNarration,
          actorId: combatantIds.length === 1 ? combatantIds[0]! : null,
          movingActorIds: Object.freeze(combatantIds),
          movementAffinities,
          targetIds: Object.freeze([]),
          action: null,
          stateBefore: before,
          stateAfter: freezeState(mutable),
          rawEvents: Object.freeze(grouped),
        }),
      );
      continue;
    }
    if (kind === 'movement_interrupted' || kind === 'movement_replanned') {
      applyEvent(mutable, event);
      index += 1;
      continue;
    }
    if (kind === 'forced_movement_applied') {
      const before = freezeState(mutable);
      applyEvent(mutable, event);
      const combatantId = stringValue(event.combatantId) ?? 'team:unknown';
      const actorId = stringValue(event.actorId) ?? null;
      const mode = stringValue(event.mode) ?? 'push';
      const distance = numberValue(event.actualDistanceMilliTiles) ?? 0;
      const requestedDistance = numberValue(event.requestedDistanceMilliTiles) ?? distance;
      const massAdjustedDistance =
        numberValue(event.massAdjustedDistanceMilliTiles) ?? requestedDistance;
      const massMilliUnits = numberValue(event.combatantMassMilliUnits) ?? 1000;
      const verb = mode === 'pull' ? 'pulled' : mode === 'dash' ? 'dashed' : 'pushed';
      const massText =
        mode === 'dash' || massAdjustedDistance === requestedDistance
          ? ''
          : ` Mass ${massMilliUnits} adjusts the authored ${requestedDistance} to ${massAdjustedDistance} milli-tiles.`;
      beats.push(
        Object.freeze({
          id: `${battle.id}:displacement:${beats.length}`,
          kind: 'displacement',
          round: mutable.round,
          durationMs: Math.max(420, Math.min(1100, distance)),
          narration: `${nameFor(before, combatantId)} is ${verb} ${distance} milli-tiles.${massText}`,
          actorId,
          movingActorIds: Object.freeze([combatantId]),
          targetIds: Object.freeze([combatantId]),
          action: null,
          stateBefore: before,
          stateAfter: freezeState(mutable),
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    if (kind === 'collision_damage_applied') {
      const before = freezeState(mutable);
      applyEvent(mutable, event);
      const combatantId = stringValue(event.combatantId) ?? 'team:unknown';
      const collisionKind = stringValue(event.collisionKind) ?? 'obstacle';
      const damage = Math.max(
        0,
        (numberValue(event.healthBefore) ?? 0) - (numberValue(event.healthAfter) ?? 0),
      );
      const barrierAbsorbed = Math.max(0, numberValue(event.barrierAbsorbed) ?? 0);
      const impactDistance = Math.max(0, numberValue(event.impactDistanceMilliTiles) ?? 0);
      const obstacleId = stringValue(event.obstacleId);
      const materialClass = stringValue(event.obstacleMaterialClass);
      const surface =
        collisionKind === 'battlefield_edge'
          ? 'the battlefield edge'
          : obstacleId
            ? `${materialClass ? `${techniqueDisplayName(materialClass)} ` : ''}terrain ${obstacleId}`
            : 'battlefield terrain';
      beats.push(
        Object.freeze({
          id: `${battle.id}:collision:${combatantId}:${beats.length}`,
          kind: 'collision',
          round: mutable.round,
          durationMs: 650,
          narration: `${nameFor(before, combatantId)} crashes into ${surface} with ${impactDistance} milli-tiles of blocked force and takes ${damage} collision damage.${barrierAbsorbed > 0 ? ` Barrier absorbs ${barrierAbsorbed}.` : ''}`,
          actorId: stringValue(event.actorId),
          targetIds: Object.freeze([combatantId]),
          action: null,
          stateBefore: before,
          stateAfter: freezeState(mutable),
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    if (kind === 'terrain_damaged') {
      const before = freezeState(mutable);
      applyEvent(mutable, event);
      const obstacleId = stringValue(event.obstacleId) ?? 'obstacle.unknown';
      const damage = numberValue(event.damage) ?? 0;
      const rawDamage = numberValue(event.rawDamage) ?? damage;
      const armourAbsorbed = numberValue(event.armourAbsorbed) ?? 0;
      const resistanceBasisPoints = numberValue(event.resistanceBasisPoints) ?? 10000;
      const durabilityAfter = numberValue(event.durabilityAfter) ?? 0;
      const destroyed = booleanValue(event.destroyed) ?? false;
      const source = stringValue(event.source) ?? 'technique';
      const materialClass = stringValue(event.materialClass) ?? 'terrain';
      const materialLabel = techniqueDisplayName(materialClass);
      const reductions: string[] = [];
      if (armourAbsorbed > 0) reductions.push(`${armourAbsorbed} blocked by armour`);
      if (resistanceBasisPoints < 10000) {
        reductions.push(`${100 - Math.round(resistanceBasisPoints / 100)}% resisted`);
      }
      const reductionText =
        reductions.length > 0 ? ` from ${rawDamage} (${reductions.join(', ')})` : '';
      beats.push(
        Object.freeze({
          id: `${battle.id}:terrain-damage:${obstacleId}:${beats.length}`,
          kind: 'terrain',
          round: mutable.round,
          durationMs: 650,
          narration:
            source === 'collision'
              ? destroyed
                ? `The collision deals ${damage} structural damage${reductionText} to ${materialLabel} terrain and shatters it.`
                : `The collision deals ${damage} structural damage${reductionText} to ${materialLabel} terrain, leaving ${durabilityAfter} durability.`
              : destroyed
                ? `${materialLabel} cover takes ${damage} structural damage${reductionText} and begins to collapse.`
                : `${materialLabel} cover takes ${damage} structural damage${reductionText} and remains at ${durabilityAfter} durability.`,
          actorId: stringValue(event.actorId),
          targetIds: Object.freeze([]),
          action: null,
          stateBefore: before,
          stateAfter: freezeState(mutable),
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    if (kind === 'terrain_repaired') {
      const before = freezeState(mutable);
      applyEvent(mutable, event);
      const obstacleId = stringValue(event.obstacleId) ?? 'obstacle.unknown';
      const repairedAmount = numberValue(event.repairedAmount) ?? 0;
      const requestedAmount = numberValue(event.requestedAmount) ?? repairedAmount;
      const effectiveAmount = numberValue(event.effectiveAmount) ?? requestedAmount;
      const materialClass = stringValue(event.materialClass) ?? 'terrain';
      const durabilityAfter = numberValue(event.durabilityAfter) ?? 0;
      const maximumDurability = numberValue(event.maximumDurability) ?? durabilityAfter;
      const efficiencyText =
        effectiveAmount === requestedAmount
          ? ''
          : ` (${effectiveAmount} effective from ${requestedAmount} requested)`;
      beats.push(
        Object.freeze({
          id: `${battle.id}:terrain-repair:${obstacleId}:${beats.length}`,
          kind: 'terrain',
          round: mutable.round,
          durationMs: 650,
          narration: `${techniqueDisplayName(materialClass)} cover restores ${repairedAmount} durability${efficiencyText} and reaches ${durabilityAfter}/${maximumDurability}.`,
          actorId: stringValue(event.actorId),
          targetIds: Object.freeze([]),
          action: null,
          stateBefore: before,
          stateAfter: freezeState(mutable),
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    if (kind === 'terrain_reinforced') {
      const before = freezeState(mutable);
      applyEvent(mutable, event);
      const obstacleId = stringValue(event.obstacleId) ?? 'obstacle.unknown';
      const addedDurability = numberValue(event.addedDurability) ?? 0;
      const requestedAmount = numberValue(event.requestedAmount) ?? addedDurability;
      const effectiveAmount = numberValue(event.effectiveAmount) ?? requestedAmount;
      const materialClass = stringValue(event.materialClass) ?? 'terrain';
      const maximumDurabilityAfter = numberValue(event.maximumDurabilityAfter) ?? 0;
      const armourBefore = stringValue(event.armourClassBefore) ?? 'fragile';
      const armourAfter = stringValue(event.armourClassAfter) ?? armourBefore;
      const armourText =
        armourBefore === armourAfter
          ? ''
          : ` Armour improves from ${armourBefore} to ${armourAfter}.`;
      const efficiencyText =
        effectiveAmount === requestedAmount
          ? ''
          : ` (${effectiveAmount} effective from ${requestedAmount} requested)`;
      beats.push(
        Object.freeze({
          id: `${battle.id}:terrain-reinforce:${obstacleId}:${beats.length}`,
          kind: 'terrain',
          round: mutable.round,
          durationMs: 720,
          narration: `${techniqueDisplayName(materialClass)} cover gains ${addedDurability} maximum durability${efficiencyText} and reaches a ${maximumDurabilityAfter} durability cap.${armourText}`,
          actorId: stringValue(event.actorId),
          targetIds: Object.freeze([]),
          action: null,
          stateBefore: before,
          stateAfter: freezeState(mutable),
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    if (kind === 'field_effect_applied') {
      const before = freezeState(mutable);
      applyEvent(mutable, event);
      const targetId = stringValue(event.targetCombatantId) ?? 'team:unknown';
      const fieldKey = stringValue(event.fieldKey) ?? 'field.unknown';
      const effect = stringValue(event.effect) ?? 'damage';
      const rawAmount = numberValue(event.rawAmount) ?? 0;
      const resolvedAmount = numberValue(event.resolvedAmount) ?? rawAmount;
      const resistedAmount = numberValue(event.resistedAmount) ?? 0;
      const barrierAbsorbed = numberValue(event.barrierAbsorbed) ?? 0;
      const capabilityImmunityApplied = booleanValue(event.capabilityImmunityApplied) ?? false;
      const matchedImmunityCapability = stringValue(event.matchedImmunityCapability);
      const effectiveAmount = Math.max(0, resolvedAmount - barrierAbsorbed);
      beats.push(
        Object.freeze({
          id: `${battle.id}:field-effect:${stringValue(event.obstacleId) ?? beats.length}:${targetId}:${beats.length}`,
          kind: 'field',
          round: mutable.round,
          durationMs: 650,
          narration:
            effect === 'healing'
              ? `${techniqueDisplayName(fieldKey)} restores ${Math.max(0, (numberValue(event.healthAfter) ?? 0) - (numberValue(event.healthBefore) ?? 0))} Health to ${nameFor(before, targetId)}.`
              : capabilityImmunityApplied
                ? `${nameFor(before, targetId)} is immune to ${techniqueDisplayName(fieldKey)} through ${techniqueDisplayName(matchedImmunityCapability ?? 'field adaptation')}.`
                : `${techniqueDisplayName(fieldKey)} deals ${effectiveAmount} field damage to ${nameFor(before, targetId)}${resistedAmount > 0 ? ` after ${resistedAmount} is resisted` : ''}${barrierAbsorbed > 0 ? ` and ${barrierAbsorbed} is absorbed by Barrier` : ''}.`,
          actorId: stringValue(event.sourceActorId),
          targetIds: Object.freeze([targetId]),
          action: null,
          stateBefore: before,
          stateAfter: freezeState(mutable),
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    if (kind === 'terrain_created' || kind === 'terrain_removed') {
      const before = freezeState(mutable);
      applyEvent(mutable, event);
      const after = freezeState(mutable);
      const fieldKey = stringValue(event.fieldKey) ?? 'field.unknown';
      const obstacleId =
        kind === 'terrain_created'
          ? stringValue(asRecord(event.obstacle)?.obstacleId)
          : stringValue(event.obstacleId);
      const actorId = stringValue(event.actorId);
      const change = stringValue(event.change);
      const reason = stringValue(event.reason);
      const narration =
        kind === 'terrain_created'
          ? change === 'refreshed'
            ? `${techniqueDisplayName(fieldKey)} is reinforced and remains on the battlefield.`
            : `${techniqueDisplayName(fieldKey)} rises and changes the battlefield.`
          : reason === 'expired'
            ? `${techniqueDisplayName(fieldKey)} expires and the route opens again.`
            : reason === 'replaced'
              ? `${techniqueDisplayName(fieldKey)} collapses as new terrain takes its place.`
              : `${techniqueDisplayName(fieldKey)} is destroyed and no longer blocks the field.`;
      beats.push(
        Object.freeze({
          id: `${battle.id}:terrain:${obstacleId ?? beats.length}:${beats.length}`,
          kind: 'terrain',
          round: mutable.round,
          durationMs: 800,
          narration,
          actorId,
          targetIds: Object.freeze([]),
          action: null,
          stateBefore: before,
          stateAfter: after,
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    if (kind === 'cast_started') {
      const before = freezeState(mutable);
      applyEvent(mutable, event);
      const after = freezeState(mutable);
      const action = actionFrom(event, [event], before, after);
      const castTicks =
        action.castStartedAtTick !== null &&
        (action.launchTick !== null || action.impactTick !== null)
          ? Math.max(
              1,
              (action.launchTick ?? action.impactTick ?? action.castStartedAtTick + 1) -
                action.castStartedAtTick,
            )
          : 1;
      beats.push(
        Object.freeze({
          id: `${battle.id}:cast:${beats.length}`,
          kind: 'cast',
          round: mutable.round,
          durationMs: Math.max(500, Math.min(2400, castTicks * 90)),
          narration: `${nameFor(before, action.actorId)} begins casting ${action.techniqueName}.`,
          actorId: action.actorId,
          targetIds: action.targetIds,
          action,
          stateBefore: before,
          stateAfter: after,
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    if (kind === 'cast_interrupted') {
      const before = freezeState(mutable);
      const actorId = stringValue(event.actorId) ?? 'team:unknown';
      const reason = stringValue(event.reason);
      const statusKey = stringValue(event.statusKey);
      beats.push(
        Object.freeze({
          id: `${battle.id}:interrupted:${beats.length}`,
          kind: 'interrupted',
          round: mutable.round,
          durationMs: 900,
          narration:
            reason === 'status' && statusKey
              ? `${nameFor(before, actorId)} loses the cast to ${techniqueDisplayName(statusKey)}.`
              : reason === 'target_lost'
                ? `${nameFor(before, actorId)} loses the target before impact.`
                : reason === 'no_longer_useful'
                  ? `${nameFor(before, actorId)} cancels a support cast that is no longer needed.`
                  : `${nameFor(before, actorId)} is defeated before the cast resolves.`,
          actorId,
          targetIds: Object.freeze([]),
          action: null,
          stateBefore: before,
          stateAfter: before,
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    if (kind === 'projectile_launched') {
      const before = freezeState(mutable);
      const projectileId = stringValue(event.projectileId) ?? 'projectile:unknown';
      const origin = battlefieldPointFromMilliTiles(event.origin);
      const destination = battlefieldPointFromMilliTiles(event.destination);
      if (origin && destination) {
        const projectile = Object.freeze({
          projectileId,
          origin,
          destination,
          impactPosition: destination,
          intendedTargetId: stringValue(event.intendedTargetId),
          targetCombatantId: null,
          obstacleId: null,
          launchedAtTick: numberValue(event.launchedAtTick) ?? 0,
          impactTick: numberValue(event.expectedImpactTick) ?? 0,
          intercepted: false,
        });
        projectiles.set(projectileId, projectile);
        const actorId = stringValue(event.actorId) ?? 'team:unknown';
        beats.push(
          Object.freeze({
            id: `${battle.id}:projectile-launch:${beats.length}`,
            kind: 'projectile',
            round: mutable.round,
            durationMs: 450,
            narration: `${nameFor(before, actorId)} launches ${techniqueDisplayName(
              stringValue(event.techniqueKey) ?? 'technique.unknown',
            )}.`,
            actorId,
            targetIds: Object.freeze(
              projectile.intendedTargetId ? [projectile.intendedTargetId] : [],
            ),
            action: null,
            projectile,
            stateBefore: before,
            stateAfter: before,
            rawEvents: Object.freeze([event]),
          }),
        );
      }
      index += 1;
      continue;
    }
    if (kind === 'projectile_travelled') {
      const grouped: RawEvent[] = [event];
      index += 1;
      while (index < events.length && !isBoundary(events[index]!)) {
        grouped.push(events[index]!);
        index += 1;
      }
      const before = freezeState(mutable);
      const projectileId = stringValue(event.projectileId) ?? 'projectile:unknown';
      const launched = projectiles.get(projectileId);
      const collision = grouped.find((candidate) => eventKind(candidate) === 'projectile_collided');
      const impact = grouped.find((candidate) => eventKind(candidate) === 'projectile_impacted');
      const targetCombatantId =
        stringValue(impact?.targetCombatantId) ?? stringValue(collision?.targetCombatantId);
      const obstacleId = stringValue(impact?.obstacleId) ?? stringValue(collision?.obstacleId);
      const impactPosition =
        battlefieldPointFromMilliTiles(impact?.position) ??
        battlefieldPointFromMilliTiles(collision?.position) ??
        launched?.destination ??
        Object.freeze({ x: 6, y: 4.5 });
      const projectile = Object.freeze({
        projectileId,
        origin: launched?.origin ?? impactPosition,
        destination: launched?.destination ?? impactPosition,
        impactPosition,
        intendedTargetId: launched?.intendedTargetId ?? stringValue(collision?.intendedTargetId),
        targetCombatantId,
        obstacleId,
        launchedAtTick: launched?.launchedAtTick ?? numberValue(event.startedAtTick) ?? 0,
        impactTick: numberValue(event.completedAtTick) ?? launched?.impactTick ?? 0,
        intercepted: collision?.intercepted === true,
      });
      projectiles.set(projectileId, projectile);
      const actorId = stringValue(event.actorId) ?? 'team:unknown';
      const techniqueName = techniqueDisplayName(
        stringValue(event.techniqueKey) ?? 'technique.unknown',
      );
      const travelTicks = Math.max(1, projectile.impactTick - projectile.launchedAtTick);
      const overlappingMovements = events.filter((candidate) => {
        if (eventKind(candidate) !== 'combatant_moved') return false;
        const startedAtTick = numberValue(candidate.startedAtTick);
        const completedAtTick = numberValue(candidate.completedAtTick);
        return (
          startedAtTick !== null &&
          completedAtTick !== null &&
          startedAtTick < projectile.impactTick &&
          completedAtTick > projectile.launchedAtTick
        );
      });
      const movingActorIds = Object.freeze(
        overlappingMovements
          .map((candidate) => stringValue(candidate.combatantId))
          .filter((combatantId): combatantId is string => combatantId !== null),
      );
      const stateAtLaunch = replayStateAtTick(before, events, projectile.launchedAtTick);
      const stateAtImpact = replayStateAtTick(before, events, projectile.impactTick);
      beats.push(
        Object.freeze({
          id: `${battle.id}:projectile-travel:${beats.length}`,
          kind: 'projectile',
          round: mutable.round,
          durationMs: Math.max(500, Math.min(2200, travelTicks * 110)),
          narration: projectile.obstacleId
            ? `${techniqueName} strikes battlefield terrain before reaching its target.`
            : projectile.intercepted
              ? `${techniqueName} is intercepted by ${targetCombatantId ? nameFor(stateAtImpact, targetCombatantId) : 'another combatant'}${movingActorIds.length > 0 ? ' during concurrent movement' : ''}.`
              : `${techniqueName} reaches its impact point${movingActorIds.length > 0 ? ' while combatants are moving' : ''}.`,
          actorId,
          movingActorIds,
          targetIds: Object.freeze(targetCombatantId ? [targetCombatantId] : []),
          action: null,
          projectile,
          stateBefore: stateAtLaunch,
          stateAfter: stateAtImpact,
          rawEvents: Object.freeze(grouped),
        }),
      );
      continue;
    }
    if (kind === 'technique_used') {
      const grouped: RawEvent[] = [event];
      index += 1;
      while (index < events.length && !isBoundary(events[index]!)) {
        grouped.push(events[index]!);
        index += 1;
      }
      const before = freezeState(mutable);
      for (const groupedEvent of grouped) applyEvent(mutable, groupedEvent);
      const after = freezeState(mutable);
      const action = actionFrom(event, grouped, before, after);
      const scheduledTicks =
        action.castStartedAtTick !== null && action.recoveryCompletedAtTick !== null
          ? Math.max(1, action.recoveryCompletedAtTick - action.castStartedAtTick)
          : null;
      beats.push(
        Object.freeze({
          id: `${battle.id}:action:${beats.length}`,
          kind: 'action',
          round: mutable.round,
          durationMs:
            action.actionId !== null
              ? action.targetIds.length > 2
                ? 1500
                : 1100
              : scheduledTicks === null
                ? action.targetIds.length > 2
                  ? 1900
                  : 1500
                : Math.max(800, Math.min(3200, scheduledTicks * 80)),
          narration: actionNarration(action, before),
          actorId: action.actorId,
          targetIds: action.targetIds,
          action,
          stateBefore: before,
          stateAfter: after,
          rawEvents: Object.freeze(grouped),
        }),
      );
      continue;
    }
    if (kind === 'recovery_completed') {
      const before = freezeState(mutable);
      const actorId = stringValue(event.actorId) ?? 'team:unknown';
      beats.push(
        Object.freeze({
          id: `${battle.id}:recovery:${beats.length}`,
          kind: 'recovery',
          round: mutable.round,
          durationMs: 450,
          narration: `${nameFor(before, actorId)} is ready to act again.`,
          actorId,
          targetIds: Object.freeze([]),
          action: null,
          stateBefore: before,
          stateAfter: before,
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    if (kind === 'combatant_waited' || kind === 'combatant_defeated') {
      const before = freezeState(mutable);
      applyEvent(mutable, event);
      const combatantId = stringValue(event.combatantId) ?? 'team:unknown';
      const waitReason = stringValue(event.reason);
      beats.push(
        Object.freeze({
          id: `${battle.id}:${kind}:${beats.length}`,
          kind: kind === 'combatant_waited' ? 'wait' : 'defeat',
          round: mutable.round,
          durationMs: kind === 'combatant_waited' ? 800 : 1250,
          narration:
            kind === 'combatant_waited'
              ? waitReason === 'recovering'
                ? `${nameFor(before, combatantId)} is still recovering while other combatants act.`
                : `${nameFor(before, combatantId)} cannot take a legal action.`
              : `${nameFor(before, combatantId)} is defeated.`,
          actorId: combatantId,
          targetIds: Object.freeze(kind === 'combatant_defeated' ? [combatantId] : []),
          action: null,
          stateBefore: before,
          stateAfter: freezeState(mutable),
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    if (kind === 'battle_finished') {
      const beforeResolution = freezeState(mutable);
      applyEvent(mutable, event);
      const newlyDefeatedIds: string[] = [];
      for (const persisted of combatants) {
        const current = mutable.combatants.get(persisted.combatantId);
        if (!current) continue;
        if (!current.defeated && persisted.defeated) newlyDefeatedIds.push(persisted.combatantId);
        current.health = persisted.finalHealth;
        current.energy = persisted.finalEnergy;
        current.barrier = persisted.finalBarrier;
        current.defeated = persisted.defeated;
      }
      const eventTick = numberValue(event.tick);
      const previousTick = Math.max(
        0,
        ...beats.map((beat) => replayBeatTick(beat) ?? beat.tick ?? 0),
      );
      const finishTick = Math.max(previousTick, eventTick ?? previousTick);
      if (newlyDefeatedIds.length > 0) {
        const resolved = freezeState(mutable);
        const defeatedNames = newlyDefeatedIds.map((combatantId) =>
          nameFor(beforeResolution, combatantId),
        );
        beats.push(
          Object.freeze({
            id: `${battle.id}:final-defeats`,
            kind: newlyDefeatedIds.length > 1 ? ('simultaneous' as const) : ('defeat' as const),
            round: mutable.round,
            tick: finishTick,
            durationMs: 1600,
            narration: `${defeatedNames.join(', ')} ${newlyDefeatedIds.length === 1 ? 'falls' : 'fall'} in the final exchange.`,
            actorId: newlyDefeatedIds.length === 1 ? newlyDefeatedIds[0]! : null,
            actorIds: Object.freeze(newlyDefeatedIds),
            targetIds: Object.freeze(newlyDefeatedIds),
            action: null,
            stateBefore: beforeResolution,
            stateAfter: resolved,
            rawEvents: Object.freeze([]),
          }),
        );
      }
      const before = freezeState(mutable);
      const winner = battle.winnerSide === ownSide ? 'Your roster' : 'The opposing roster';
      beats.push(
        Object.freeze({
          id: `${battle.id}:finish`,
          kind: 'finish',
          round: mutable.round,
          tick: finishTick,
          durationMs: 2800,
          narration:
            battle.winnerSide === null
              ? battle.reason === 'maximum_rounds'
                ? 'The team battle is resolved at the technical safety limit.'
                : 'The team battle ends without a winner.'
              : battle.reason === 'team_defeated'
                ? `${winner} wins by eliminating the opposing team.`
                : `${winner} wins on a technical decision.`,
          actorId: null,
          targetIds: Object.freeze([]),
          action: null,
          stateBefore: before,
          stateAfter: freezeState(mutable),
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    applyEvent(mutable, event);
    index += 1;
  }

  if (!beats.some((beat) => beat.kind === 'finish')) {
    for (const persisted of combatants) {
      const current = mutable.combatants.get(persisted.combatantId);
      if (!current) continue;
      current.health = persisted.finalHealth;
      current.energy = persisted.finalEnergy;
      current.barrier = persisted.finalBarrier;
      current.defeated = persisted.defeated;
    }
    mutable.round = battle.roundsCompleted;
    const finalState = freezeState(mutable);
    beats.push(
      Object.freeze({
        id: `${battle.id}:finish:fallback`,
        kind: 'finish',
        round: battle.roundsCompleted,
        durationMs: 2800,
        narration: 'The immutable team result is complete.',
        actorId: null,
        targetIds: Object.freeze([]),
        action: null,
        stateBefore: finalState,
        stateAfter: finalState,
        rawEvents: Object.freeze([]),
      }),
    );
  }

  const causalBeats = compactCausalResolutionTicks(beats);
  const concurrentBeats = mergeConcurrentReplayBeats(causalBeats);
  return Object.freeze({
    battleId: battle.id,
    ownSide,
    opponentSide: sideOpposite(ownSide),
    battlefield,
    tacticKeys: tacticKeysFromEvents(events),
    obstacles,
    beats: concurrentBeats,
    analysis: makeTeamAnalysis(battle, ownSide, concurrentBeats),
  });
}
