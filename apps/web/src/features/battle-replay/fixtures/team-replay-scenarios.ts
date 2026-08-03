import type {
  MyTeamBattle,
  MyTeamBattleCombatant,
  MyTeamBattleEvent,
  TeamBattleEventKind,
  TeamBattleMode,
  TeamBattleReason,
  TeamBattleSide,
  TeamBattleTacticKey,
} from '@digital-realms/contracts';

export interface TeamReplayScenario {
  readonly key: string;
  readonly title: string;
  readonly eyebrow: string;
  readonly summary: string;
  readonly featureLabels: readonly string[];
  readonly expectedBeatKinds: readonly string[];
  readonly defaultOwnSide: TeamBattleSide;
  readonly battle: MyTeamBattle;
  readonly combatants: readonly MyTeamBattleCombatant[];
  readonly events: readonly MyTeamBattleEvent[];
}

interface RosterEntry {
  readonly speciesKey: string;
  readonly displayName: string;
  readonly behaviorProfileKey: string;
  readonly maximumHealth: number;
  readonly finalHealth: number;
  readonly finalEnergy?: number;
  readonly finalBarrier?: number;
}

interface FixtureObstacle {
  readonly obstacleId: string;
  readonly center: Readonly<{ xMilliTiles: number; yMilliTiles: number }>;
  readonly radiusMilliTiles: number;
  readonly blocksMovement: boolean;
  readonly blocksLineOfSight: boolean;
  readonly blocksProjectiles: boolean;
  readonly maximumDurability?: number;
  readonly durability?: number;
  readonly effectRadiusMilliTiles?: number;
  readonly fieldEffectTarget?: 'all' | 'allies' | 'enemies';
  readonly periodicDamage?: number;
  readonly periodicHealing?: number;
  readonly movementSpeedBasisPoints?: number;
  readonly materialClass?: 'organic' | 'mineral' | 'constructed' | 'energy';
  readonly armourClass?: 'fragile' | 'standard' | 'reinforced' | 'fortified';
  readonly massMilliUnits?: number;
  readonly resistanceTags?: readonly string[];
  readonly damageImmunityCapabilities?: readonly string[];
  readonly movementAffinityCapabilities?: readonly string[];
  readonly movementAffinitySpeedBasisPoints?: number;
}

interface ScenarioDefinition {
  readonly key: string;
  readonly title: string;
  readonly eyebrow: string;
  readonly summary: string;
  readonly featureLabels: readonly string[];
  readonly expectedBeatKinds: readonly string[];
  readonly mode: TeamBattleMode;
  readonly battlefield: Readonly<{
    profileKey: string;
    widthMilliTiles: number;
    heightMilliTiles: number;
  }>;
  readonly alphaTacticKey: TeamBattleTacticKey;
  readonly betaTacticKey: TeamBattleTacticKey;
  readonly alpha: readonly RosterEntry[];
  readonly beta: readonly RosterEntry[];
  readonly obstacles?: readonly FixtureObstacle[];
  readonly winnerSide: TeamBattleSide | null;
  readonly reason: TeamBattleReason;
  readonly roundsCompleted: number;
  readonly defaultOwnSide?: TeamBattleSide;
  readonly build: (context: ScenarioBuildContext) => void;
}

interface ScenarioBuildContext {
  readonly alphaIds: readonly string[];
  readonly betaIds: readonly string[];
  readonly battlefield: ScenarioDefinition['battlefield'];
  readonly obstacle: (obstacleId: string) => FixtureObstacle;
  readonly position: (
    combatantId: string,
  ) => Readonly<{ xMilliTiles: number; yMilliTiles: number }>;
  readonly center: Readonly<{ xMilliTiles: number; yMilliTiles: number }>;
  readonly push: (kind: TeamBattleEventKind, payload: Readonly<Record<string, unknown>>) => void;
  readonly round: (round: number, actionOrder?: readonly string[]) => void;
  readonly move: (
    round: number,
    combatantId: string,
    to: Readonly<{ xMilliTiles: number; yMilliTiles: number }>,
    options?: Readonly<{
      movementWindowId?: string;
      durationTicks?: number;
      affinityCapability?: string;
      affinityObstacleId?: string;
      affinitySpeedBasisPoints?: number;
    }>,
  ) => void;
  readonly technique: (
    round: number,
    actorId: string,
    techniqueKey: string,
    targetIds: readonly string[],
    options?: Readonly<{
      energyBefore?: number;
      energyAfter?: number;
      utilityScore?: number;
      spatialProfileKey?: string;
      spatial?: Readonly<Record<string, unknown>>;
      aimPosition?: Readonly<{ xMilliTiles: number; yMilliTiles: number }>;
      castStartedAtTick?: number;
      launchTick?: number;
      impactTick?: number;
      recoveryCompletedAtTick?: number;
    }>,
  ) => void;
  readonly damage: (
    round: number,
    actorId: string,
    targetId: string,
    techniqueKey: string,
    healthBefore: number,
    healthAfter: number,
    barrierAbsorbed?: number,
  ) => void;
  readonly status: (
    round: number,
    targetId: string,
    techniqueKey: string,
    statusKey: string,
    change?: 'applied' | 'refreshed' | 'stacked' | 'removed' | 'expired',
  ) => void;
  readonly barrier: (
    round: number,
    targetId: string,
    techniqueKey: string,
    before: number,
    after: number,
  ) => void;
  readonly defeat: (round: number, combatantId: string, side: TeamBattleSide) => void;
  readonly finish: () => void;
  readonly projectile: (
    round: number,
    actorId: string,
    techniqueKey: string,
    intendedTargetId: string,
    options: Readonly<{
      targetCombatantId?: string | null;
      obstacleId?: string | null;
      intercepted?: boolean;
      origin?: Readonly<{ xMilliTiles: number; yMilliTiles: number }>;
      destination?: Readonly<{ xMilliTiles: number; yMilliTiles: number }>;
      impactPosition?: Readonly<{ xMilliTiles: number; yMilliTiles: number }>;
      startedAtTick?: number;
      launchTick?: number;
      impactTick?: number;
      energyBefore?: number;
      energyAfter?: number;
      utilityScore?: number;
      spatialProfileKey?: string;
      spatial?: Readonly<Record<string, unknown>>;
    }>,
  ) => void;
}

const occurredAt = '2026-08-03T10:00:00.000Z';

const spatial = Object.freeze({
  rangedFast: Object.freeze({
    targeting: 'unit',
    shape: 'single',
    minimumRangeMilliTiles: 1500,
    maximumRangeMilliTiles: 5500,
    radiusMilliTiles: 650,
    widthMilliTiles: 1300,
    maximumTargets: 1,
    movement: 'kite',
    castTicks: 4,
    recoveryTicks: 8,
    requiresLineOfSight: true,
    friendlyFire: false,
    projectileSpeedMilliTilesPerTick: 1400,
    projectileRadiusMilliTiles: 250,
    projectileCollision: 'first_enemy',
  }),
  contact: Object.freeze({
    targeting: 'unit',
    shape: 'single',
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 1200,
    radiusMilliTiles: 650,
    widthMilliTiles: 1300,
    maximumTargets: 1,
    movement: 'engage',
    castTicks: 3,
    recoveryTicks: 9,
    requiresLineOfSight: false,
    friendlyFire: false,
  }),
  coneClose: Object.freeze({
    targeting: 'direction',
    shape: 'cone',
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 1800,
    radiusMilliTiles: 0,
    widthMilliTiles: 2800,
    maximumTargets: 3,
    movement: 'engage',
    castTicks: 4,
    recoveryTicks: 10,
    requiresLineOfSight: false,
    friendlyFire: false,
  }),
  coneMid: Object.freeze({
    targeting: 'direction',
    shape: 'cone',
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 4200,
    radiusMilliTiles: 0,
    widthMilliTiles: 3600,
    maximumTargets: 4,
    movement: 'engage',
    castTicks: 8,
    recoveryTicks: 13,
    requiresLineOfSight: true,
    friendlyFire: false,
  }),
  partyAura: Object.freeze({
    targeting: 'ground',
    shape: 'circle',
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 4500,
    radiusMilliTiles: 3000,
    widthMilliTiles: 6000,
    maximumTargets: 4,
    movement: 'hold',
    castTicks: 5,
    recoveryTicks: 10,
    requiresLineOfSight: false,
    friendlyFire: false,
  }),
  battlefieldField: Object.freeze({
    targeting: 'battlefield',
    shape: 'battlefield',
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 12000,
    radiusMilliTiles: 0,
    widthMilliTiles: 9000,
    maximumTargets: 0,
    movement: 'hold',
    castTicks: 18,
    recoveryTicks: 16,
    requiresLineOfSight: false,
    friendlyFire: false,
  }),
  lineArc: Object.freeze({
    targeting: 'direction',
    shape: 'line',
    minimumRangeMilliTiles: 700,
    maximumRangeMilliTiles: 5500,
    radiusMilliTiles: 0,
    widthMilliTiles: 1800,
    maximumTargets: 4,
    movement: 'engage',
    castTicks: 7,
    recoveryTicks: 12,
    requiresLineOfSight: true,
    friendlyFire: false,
  }),
  lineBarrage: Object.freeze({
    targeting: 'direction',
    shape: 'line',
    minimumRangeMilliTiles: 700,
    maximumRangeMilliTiles: 6000,
    radiusMilliTiles: 0,
    widthMilliTiles: 2400,
    maximumTargets: 5,
    movement: 'engage',
    castTicks: 8,
    recoveryTicks: 13,
    requiresLineOfSight: true,
    friendlyFire: false,
  }),
  lineFault: Object.freeze({
    targeting: 'direction',
    shape: 'line',
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 5500,
    radiusMilliTiles: 0,
    widthMilliTiles: 1800,
    maximumTargets: 5,
    movement: 'engage',
    castTicks: 10,
    recoveryTicks: 15,
    requiresLineOfSight: false,
    friendlyFire: false,
  }),
  circleControl: Object.freeze({
    targeting: 'ground',
    shape: 'circle',
    minimumRangeMilliTiles: 1000,
    maximumRangeMilliTiles: 5000,
    radiusMilliTiles: 2200,
    widthMilliTiles: 4400,
    maximumTargets: 5,
    movement: 'kite',
    castTicks: 8,
    recoveryTicks: 13,
    requiresLineOfSight: true,
    friendlyFire: false,
  }),
});

function deploymentPosition(
  side: TeamBattleSide,
  index: number,
  count: number,
  battlefield: ScenarioDefinition['battlefield'],
): Readonly<{ xMilliTiles: number; yMilliTiles: number }> {
  const front = index % 2 === 0;
  const alphaX = front ? 2800 : 1450;
  const relativeY = (index + 1) / (count + 1);
  return Object.freeze({
    xMilliTiles: side === 'alpha' ? alphaX : battlefield.widthMilliTiles - alphaX,
    yMilliTiles: Math.round(battlefield.heightMilliTiles * relativeY),
  });
}

function createScenario(definition: ScenarioDefinition): TeamReplayScenario {
  const battleId = `diagnostic:team-replay:${definition.key}` as MyTeamBattle['id'];
  const alphaOwnerId = 'diagnostic:player:alpha';
  const betaOwnerId =
    definition.mode === 'pvp' ? 'diagnostic:player:beta' : `diagnostic:encounter:${definition.key}`;
  const alphaIds = definition.alpha.map((_, index) => `alpha:${definition.key}:${index + 1}`);
  const betaIds = definition.beta.map((_, index) => `beta:${definition.key}:${index + 1}`);
  const positions = new Map<string, Readonly<{ xMilliTiles: number; yMilliTiles: number }>>();
  alphaIds.forEach((combatantId, index) => {
    positions.set(
      combatantId,
      deploymentPosition('alpha', index, alphaIds.length, definition.battlefield),
    );
  });
  betaIds.forEach((combatantId, index) => {
    positions.set(
      combatantId,
      deploymentPosition('beta', index, betaIds.length, definition.battlefield),
    );
  });

  const battleBase: MyTeamBattle = {
    id: battleId,
    mode: definition.mode,
    encounterKey: `encounter.diagnostic.${definition.key}`,
    encounterDisplayName: definition.title,
    status: 'completed',
    winnerSide: definition.winnerSide,
    reason: definition.reason,
    roundsCompleted: definition.roundsCompleted,
    eventCount: 0,
    randomRollsConsumed: 0,
    alphaController: 'player',
    alphaOwnerId,
    betaController: definition.mode === 'pvp' ? 'player' : 'computer',
    betaOwnerId,
    alphaCombatantCount: definition.alpha.length,
    betaCombatantCount: definition.beta.length,
    contentRelease: 'diagnostic-replay-suite-1',
    rulesetVersion: 'combat-team-3-pulseglass-utility-balance',
    createdAt: occurredAt,
  };

  const combatants = Object.freeze([
    ...definition.alpha.map((entry, index): MyTeamBattleCombatant => {
      const combatantId = alphaIds[index]!;
      return Object.freeze({
        id: `${battleId}:combatant:${combatantId}`,
        battleId,
        side: 'alpha',
        controller: 'player',
        ownerId: alphaOwnerId,
        combatantId,
        petId: `diagnostic:pet:${combatantId}` as NonNullable<MyTeamBattleCombatant['petId']>,
        speciesKey: entry.speciesKey,
        displayName: entry.displayName,
        ordinal: index,
        maximumHealth: entry.maximumHealth,
        finalHealth: entry.finalHealth,
        finalEnergy: entry.finalEnergy ?? 180,
        finalBarrier: entry.finalBarrier ?? 0,
        defeated: entry.finalHealth <= 0,
      });
    }),
    ...definition.beta.map((entry, index): MyTeamBattleCombatant => {
      const combatantId = betaIds[index]!;
      return Object.freeze({
        id: `${battleId}:combatant:${combatantId}`,
        battleId,
        side: 'beta',
        controller: definition.mode === 'pvp' ? 'player' : 'computer',
        ownerId: betaOwnerId,
        combatantId,
        petId:
          definition.mode === 'pvp'
            ? (`diagnostic:pet:${combatantId}` as NonNullable<MyTeamBattleCombatant['petId']>)
            : null,
        speciesKey: entry.speciesKey,
        displayName: entry.displayName,
        ordinal: index,
        maximumHealth: entry.maximumHealth,
        finalHealth: entry.finalHealth,
        finalEnergy: entry.finalEnergy ?? 180,
        finalBarrier: entry.finalBarrier ?? 0,
        defeated: entry.finalHealth <= 0,
      });
    }),
  ]);

  const profileByCombatantId = new Map<string, string>([
    ...definition.alpha.map(
      (entry, index) => [alphaIds[index]!, entry.behaviorProfileKey] as const,
    ),
    ...definition.beta.map((entry, index) => [betaIds[index]!, entry.behaviorProfileKey] as const),
  ]);
  const obstacles = Object.freeze([...(definition.obstacles ?? [])]);
  const obstacleById = new Map(obstacles.map((obstacle) => [obstacle.obstacleId, obstacle]));
  const events: MyTeamBattleEvent[] = [];
  const defeatedIds = new Set<string>();
  const push = (kind: TeamBattleEventKind, payload: Readonly<Record<string, unknown>>): void => {
    if (
      kind === 'forced_movement_applied' &&
      typeof payload.combatantId === 'string' &&
      typeof payload.to === 'object' &&
      payload.to !== null &&
      !Array.isArray(payload.to)
    ) {
      const destination = payload.to as Readonly<Record<string, unknown>>;
      if (
        typeof destination.xMilliTiles === 'number' &&
        typeof destination.yMilliTiles === 'number'
      ) {
        positions.set(
          payload.combatantId,
          Object.freeze({
            xMilliTiles: destination.xMilliTiles,
            yMilliTiles: destination.yMilliTiles,
          }),
        );
      }
    }
    const sequence = events.length;
    events.push(
      Object.freeze({
        id: `${battleId}:event:${sequence}`,
        battleId,
        sequence,
        kind,
        round: typeof payload.round === 'number' ? payload.round : null,
        eventJson: JSON.stringify({ sequence, kind, ...payload }),
        occurredAt,
      }),
    );
  };
  const center = Object.freeze({
    xMilliTiles: Math.round(definition.battlefield.widthMilliTiles / 2),
    yMilliTiles: Math.round(definition.battlefield.heightMilliTiles / 2),
  });

  push('battle_started', {
    battleId,
    seed: 20260803,
    rulesetVersion: battleBase.rulesetVersion,
    mode: definition.mode,
    alphaController: battleBase.alphaController,
    alphaOwnerId,
    betaController: battleBase.betaController,
    betaOwnerId,
    alphaTacticKey: definition.alphaTacticKey,
    betaTacticKey: definition.betaTacticKey,
    alphaCombatantIds: alphaIds,
    betaCombatantIds: betaIds,
    battlefield: definition.battlefield,
    deployments: [...alphaIds, ...betaIds].map((combatantId) => ({
      combatantId,
      side: combatantId.startsWith('alpha:') ? 'alpha' : 'beta',
      slotKey: null,
      behaviorProfileKey: profileByCombatantId.get(combatantId) ?? 'striker',
      position: positions.get(combatantId),
    })),
    obstacles,
    tickRatePerSecond: 10,
    timelineMode: 'continuous',
  });

  const context: ScenarioBuildContext = {
    alphaIds: Object.freeze(alphaIds),
    betaIds: Object.freeze(betaIds),
    battlefield: definition.battlefield,
    obstacle: (obstacleId) => {
      const value = obstacleById.get(obstacleId);
      if (!value) throw new Error(`Unknown diagnostic obstacle ${obstacleId}`);
      return value;
    },
    position: (combatantId) => {
      const value = positions.get(combatantId);
      if (!value) throw new Error(`Unknown diagnostic combatant ${combatantId}`);
      return value;
    },
    center,
    push,
    // Scenario blocks retain the compatibility index used by stored event payloads, but the
    // continuous replay deliberately emits no player-facing round boundary events.
    round: () => undefined,
    move: (round, combatantId, to, options = {}) => {
      const from = positions.get(combatantId)!;
      positions.set(combatantId, to);
      const durationTicks = options.durationTicks ?? 7;
      const startedAtTick = (round - 1) * 30;
      push('combatant_moved', {
        round,
        combatantId,
        techniqueKey: 'technique.shared.movement.positioning',
        reason: 'technique_range',
        from,
        to,
        distanceMilliTiles: Math.round(
          Math.hypot(to.xMilliTiles - from.xMilliTiles, to.yMilliTiles - from.yMilliTiles),
        ),
        durationTicks,
        startedAtTick,
        completedAtTick: startedAtTick + durationTicks,
        movementWindowId: options.movementWindowId ?? `movement:${definition.key}:${round}`,
        reservationPriority: 0,
        movementAffinityApplied: Boolean(options.affinityCapability),
        movementAffinityCapability: options.affinityCapability ?? null,
        movementAffinityObstacleId: options.affinityObstacleId ?? null,
        movementAffinitySpeedBasisPoints: options.affinitySpeedBasisPoints ?? null,
        path: [
          {
            tick: startedAtTick + durationTicks,
            position: to,
          },
        ],
      });
    },
    technique: (round, actorId, techniqueKey, targetIds, options = {}) => {
      const actorPosition = positions.get(actorId) ?? center;
      const targetPositions = targetIds
        .map((targetId) => positions.get(targetId) ?? null)
        .filter(
          (position): position is Readonly<{ xMilliTiles: number; yMilliTiles: number }> =>
            position !== null,
        );
      const defaultAim =
        targetPositions.length > 0
          ? Object.freeze({
              xMilliTiles: Math.round(
                targetPositions.reduce((total, position) => total + position.xMilliTiles, 0) /
                  targetPositions.length,
              ),
              yMilliTiles: Math.round(
                targetPositions.reduce((total, position) => total + position.yMilliTiles, 0) /
                  targetPositions.length,
              ),
            })
          : actorPosition;
      const castStartedAtTick = options.castStartedAtTick ?? (round - 1) * 30 + 8;
      const launchTick = options.launchTick ?? castStartedAtTick + 4;
      const impactTick = options.impactTick ?? launchTick;
      push('technique_used', {
        round,
        actionId: `${battleId}:action:${events.length}`,
        actorId,
        techniqueKey,
        behaviorProfileKey: profileByCombatantId.get(actorId) ?? 'striker',
        utilityScore: options.utilityScore ?? 900,
        targetIds,
        primaryTargetId: targetIds[0] ?? null,
        aimPosition: options.aimPosition ?? defaultAim,
        energyBefore: options.energyBefore ?? 450,
        energyAfter: options.energyAfter ?? 190,
        spatialProfileKey: options.spatialProfileKey ?? 'spatial.diagnostic',
        spatial: options.spatial ?? spatial.contact,
        castStartedAtTick,
        launchTick,
        impactTick,
        recoveryCompletedAtTick: options.recoveryCompletedAtTick ?? impactTick + 8,
      });
    },
    damage: (
      round,
      actorId,
      targetId,
      techniqueKey,
      healthBefore,
      healthAfter,
      barrierAbsorbed = 0,
    ) => {
      push('target_roll', {
        round,
        actorId,
        targetId,
        techniqueKey,
        accuracyBasisPoints: 9000,
        roll: 1000,
        hit: true,
      });
      push('damage_applied', {
        round,
        sourceCombatantId: actorId,
        targetCombatantId: targetId,
        techniqueKey,
        statusKey: null,
        rawDamage: Math.max(1, healthBefore - healthAfter + barrierAbsorbed),
        mitigatedDamage: Math.max(1, healthBefore - healthAfter + barrierAbsorbed),
        barrierAbsorbed,
        healthBefore,
        healthAfter,
      });
    },
    status: (round, targetId, techniqueKey, statusKey, change = 'applied') => {
      push('status_changed', {
        round,
        combatantId: targetId,
        techniqueKey,
        statusKey,
        change,
        remainingRounds: change === 'removed' || change === 'expired' ? 0 : 2,
        stacks: 1,
      });
    },
    barrier: (round, targetId, techniqueKey, before, after) => {
      push('barrier_changed', {
        round,
        combatantId: targetId,
        techniqueKey,
        before,
        after,
      });
    },
    defeat: (round, combatantId, side) => {
      if (defeatedIds.has(combatantId)) return;
      defeatedIds.add(combatantId);
      push('combatant_defeated', { round, tick: round * 30, combatantId, side });
    },
    finish: () => {
      const finishTick = definition.roundsCompleted * 30;
      if (definition.reason === 'team_defeated' && definition.winnerSide !== null) {
        const losingSide: TeamBattleSide = definition.winnerSide === 'alpha' ? 'beta' : 'alpha';
        const losingIds = losingSide === 'alpha' ? alphaIds : betaIds;
        const losingRoster = losingSide === 'alpha' ? definition.alpha : definition.beta;
        losingRoster.forEach((entry, index) => {
          if (entry.finalHealth > 0) {
            throw new Error(
              `Elimination fixture ${definition.key} leaves ${losingIds[index]} alive.`,
            );
          }
          const combatantId = losingIds[index]!;
          if (defeatedIds.has(combatantId)) return;
          defeatedIds.add(combatantId);
          push('combatant_defeated', {
            round: definition.roundsCompleted,
            tick: finishTick,
            combatantId,
            side: losingSide,
          });
        });
      }
      push('battle_finished', {
        round: definition.roundsCompleted,
        tick: finishTick,
        winnerSide: definition.winnerSide,
        reason: definition.reason,
      });
    },
    projectile: (round, actorId, techniqueKey, intendedTargetId, options) => {
      const projectileId = `${battleId}:projectile:${events.length}`;
      const origin = options.origin ?? positions.get(actorId) ?? center;
      const destination = options.destination ?? positions.get(intendedTargetId) ?? center;
      const impactPosition = options.impactPosition ?? destination;
      const startedAtTick = options.startedAtTick ?? (round - 1) * 30 + 5;
      const launchTick = options.launchTick ?? startedAtTick + 4;
      const impactTick = options.impactTick ?? launchTick + 5;
      const targetCombatantId = options.targetCombatantId ?? intendedTargetId;
      const projectileSpatial = options.spatial ?? spatial.rangedFast;
      push('cast_started', {
        round,
        actionId: `${battleId}:cast:${events.length}`,
        actorId,
        techniqueKey,
        behaviorProfileKey: profileByCombatantId.get(actorId) ?? 'striker',
        utilityScore: options.utilityScore ?? 980,
        targetIds: [intendedTargetId],
        primaryTargetId: intendedTargetId,
        aimPosition: destination,
        energyBefore: options.energyBefore ?? 450,
        energyAfter: options.energyAfter ?? 310,
        spatialProfileKey: options.spatialProfileKey ?? 'spatial.ranged_fast',
        spatial: projectileSpatial,
        startedAtTick,
        launchTick,
        impactTick,
        recoveryCompletedAtTick: impactTick + 8,
      });
      push('projectile_launched', {
        round,
        projectileId,
        actionId: `${battleId}:cast:${events.length - 1}`,
        actorId,
        techniqueKey,
        intendedTargetId,
        origin,
        destination,
        launchedAtTick: launchTick,
        expectedImpactTick: impactTick,
        speedMilliTilesPerTick: 1400,
        radiusMilliTiles: 250,
        collisionMode: 'first_enemy',
      });
      push('projectile_travelled', {
        round,
        projectileId,
        actionId: `${battleId}:cast:${events.length - 2}`,
        actorId,
        techniqueKey,
        startedAtTick: launchTick,
        completedAtTick: impactTick,
        path: [
          { tick: launchTick, position: origin },
          { tick: impactTick, position: impactPosition },
        ],
      });
      push('projectile_collided', {
        round,
        projectileId,
        actorId,
        techniqueKey,
        tick: impactTick,
        position: impactPosition,
        intendedTargetId,
        targetCombatantId,
        obstacleId: options.obstacleId ?? null,
        intercepted: options.intercepted ?? false,
      });
      push('projectile_impacted', {
        round,
        projectileId,
        actorId,
        techniqueKey,
        tick: impactTick,
        position: impactPosition,
        targetCombatantId,
        obstacleId: options.obstacleId ?? null,
      });
      context.technique(
        round,
        actorId,
        techniqueKey,
        [targetCombatantId].filter(Boolean) as string[],
        {
          energyBefore: options.energyBefore,
          energyAfter: options.energyAfter,
          utilityScore: options.utilityScore,
          spatialProfileKey: options.spatialProfileKey ?? 'spatial.ranged_fast',
          spatial: projectileSpatial,
          aimPosition: impactPosition,
          castStartedAtTick: startedAtTick,
          launchTick,
          impactTick,
          recoveryCompletedAtTick: impactTick + 8,
        },
      );
    },
  };

  definition.build(context);
  const battle = Object.freeze({ ...battleBase, eventCount: events.length });
  return Object.freeze({
    key: definition.key,
    title: definition.title,
    eyebrow: definition.eyebrow,
    summary: definition.summary,
    featureLabels: Object.freeze([...definition.featureLabels]),
    expectedBeatKinds: Object.freeze([...definition.expectedBeatKinds]),
    defaultOwnSide: definition.defaultOwnSide ?? 'alpha',
    battle,
    combatants,
    events: Object.freeze(events),
  });
}

const mineralRidge = Object.freeze<FixtureObstacle>({
  obstacleId: 'obstacle.diagnostic.mineral_ridge',
  center: { xMilliTiles: 7000, yMilliTiles: 4200 },
  radiusMilliTiles: 850,
  blocksMovement: true,
  blocksLineOfSight: true,
  blocksProjectiles: true,
  maximumDurability: 900,
  durability: 900,
  materialClass: 'mineral',
  armourClass: 'reinforced',
  massMilliUnits: 4200,
  resistanceTags: ['structural.seismic'],
});

const organicThicket = Object.freeze<FixtureObstacle>({
  obstacleId: 'obstacle.diagnostic.organic_thicket',
  center: { xMilliTiles: 5200, yMilliTiles: 7800 },
  radiusMilliTiles: 950,
  blocksMovement: true,
  blocksLineOfSight: false,
  blocksProjectiles: true,
  maximumDurability: 580,
  durability: 580,
  materialClass: 'organic',
  armourClass: 'standard',
  massMilliUnits: 2200,
  movementAffinityCapabilities: ['affinity.bloom'],
  movementAffinitySpeedBasisPoints: 14500,
});

const constructedWall = Object.freeze<FixtureObstacle>({
  obstacleId: 'obstacle.diagnostic.constructed_wall',
  center: { xMilliTiles: 7000, yMilliTiles: 5500 },
  radiusMilliTiles: 700,
  blocksMovement: true,
  blocksLineOfSight: true,
  blocksProjectiles: true,
  maximumDurability: 1000,
  durability: 1000,
  materialClass: 'constructed',
  armourClass: 'fortified',
  massMilliUnits: 5200,
  resistanceTags: ['structural.impact'],
});

const wildPulseglassRoster = Object.freeze([
  Object.freeze({
    speciesKey: 'species.cinderlyn',
    displayName: 'Cinderlyn',
    behaviorProfileKey: 'striker',
  }),
  Object.freeze({
    speciesKey: 'species.mirebit',
    displayName: 'Mirebit',
    behaviorProfileKey: 'controller',
  }),
  Object.freeze({
    speciesKey: 'species.patchmire',
    displayName: 'Patchmire',
    behaviorProfileKey: 'controller',
  }),
  Object.freeze({
    speciesKey: 'species.tidecoil',
    displayName: 'Tidecoil',
    behaviorProfileKey: 'controller',
  }),
  Object.freeze({
    speciesKey: 'species.veilwing',
    displayName: 'Veilwing',
    behaviorProfileKey: 'skirmisher',
  }),
  Object.freeze({
    speciesKey: 'species.kilnkin',
    displayName: 'Kilnkin',
    behaviorProfileKey: 'striker',
  }),
  Object.freeze({
    speciesKey: 'species.gravemaw',
    displayName: 'Gravemaw',
    behaviorProfileKey: 'bruiser',
  }),
  Object.freeze({
    speciesKey: 'species.rampartusk',
    displayName: 'Rampartusk',
    behaviorProfileKey: 'guardian',
  }),
] as const);

function wildPulseglassOpponent(index: number): RosterEntry {
  const template = wildPulseglassRoster[index % wildPulseglassRoster.length]!;
  const wave = Math.floor(index / wildPulseglassRoster.length) + 1;
  return Object.freeze({
    speciesKey: template.speciesKey,
    displayName: `Wild ${template.displayName}${wave > 1 ? ` ${wave}` : ''}`,
    behaviorProfileKey: template.behaviorProfileKey,
    maximumHealth: 900,
    finalHealth: 0,
    finalEnergy: 90,
  });
}

export const teamReplayScenarios: readonly TeamReplayScenario[] = Object.freeze([
  createScenario({
    key: 'rookie-projectile-duel',
    title: 'Cinderlyn vs Mirebit',
    eyebrow: '1v1 · Compact battlefield',
    summary:
      'A grounded Rookie matchup between Cinderlyn pressure and Mirebit control, including a travelling projectile, status effects, displacement and a close-range finish.',
    featureLabels: ['Rookie matchup', 'Projectile travel', 'Forced movement', 'Status effects'],
    expectedBeatKinds: ['move', 'projectile', 'action', 'displacement', 'defeat', 'finish'],
    mode: 'pvp',
    battlefield: {
      profileKey: 'battlefield.compact',
      widthMilliTiles: 9000,
      heightMilliTiles: 7000,
    },
    alphaTacticKey: 'focus_fire',
    betaTacticKey: 'controlled_advance',
    alpha: [
      {
        speciesKey: 'species.cinderlyn',
        displayName: 'Cinderlyn',
        behaviorProfileKey: 'striker',
        maximumHealth: 1100,
        finalHealth: 760,
      },
    ],
    beta: [
      {
        speciesKey: 'species.mirebit',
        displayName: 'Mirebit',
        behaviorProfileKey: 'controller',
        maximumHealth: 1300,
        finalHealth: 0,
      },
    ],
    winnerSide: 'alpha',
    reason: 'team_defeated',
    roundsCompleted: 2,
    build: (context) => {
      const [cinderlyn] = context.alphaIds;
      const [mirebit] = context.betaIds;
      context.round(1, [cinderlyn!, mirebit!]);
      context.move(1, cinderlyn!, { xMilliTiles: 3500, yMilliTiles: 3500 });
      context.projectile(1, cinderlyn!, 'technique.shared.ember.cinder_spit', mirebit!, {
        targetCombatantId: mirebit,
        energyBefore: 450,
        energyAfter: 310,
      });
      context.damage(1, cinderlyn!, mirebit!, 'technique.shared.ember.cinder_spit', 1300, 920);
      context.status(1, mirebit!, 'technique.shared.ember.cinder_spit', 'status.burning');
      context.technique(1, mirebit!, 'technique.shared.current.riptide_arc', [cinderlyn!], {
        energyBefore: 450,
        energyAfter: 160,
        utilityScore: 1040,
        spatialProfileKey: 'spatial.line_arc',
        spatial: spatial.lineArc,
      });
      context.damage(1, mirebit!, cinderlyn!, 'technique.shared.current.riptide_arc', 1100, 760);
      context.status(1, cinderlyn!, 'technique.shared.current.riptide_arc', 'status.soaked');
      context.push('forced_movement_applied', {
        round: 1,
        actionId: 'diagnostic:riptide-pull',
        actorId: mirebit,
        combatantId: cinderlyn,
        techniqueKey: 'technique.shared.current.riptide_arc',
        tick: 22,
        mode: 'pull',
        requestedDistanceMilliTiles: 900,
        massAdjustedDistanceMilliTiles: 700,
        combatantMassMilliUnits: 950,
        actualDistanceMilliTiles: 700,
        from: { xMilliTiles: 3500, yMilliTiles: 3500 },
        to: { xMilliTiles: 4200, yMilliTiles: 3500 },
        blocked: false,
        movementWindowId: null,
      });
      context.round(2, [cinderlyn!, mirebit!]);
      context.technique(2, cinderlyn!, 'technique.shared.body.tail_sweep', [mirebit!], {
        energyBefore: 460,
        energyAfter: 210,
        utilityScore: 1390,
        spatialProfileKey: 'spatial.cone_close',
        spatial: spatial.coneClose,
      });
      context.damage(2, cinderlyn!, mirebit!, 'technique.shared.body.tail_sweep', 920, 0);
      context.defeat(2, mirebit!, 'beta');
      context.finish();
    },
  }),
  createScenario({
    key: 'guardian-support-formation',
    title: 'Gravemaw & Kilnkin vs Rampartusk & Skyribbon',
    eyebrow: '2v2 · Standard battlefield',
    summary:
      'An aggressive Champion duo attacks a defensive Guardian–Support formation, showing barriers, beneficial statuses, area pressure and a complete elimination.',
    featureLabels: ['Champion matchup', 'Party barriers', 'AoE attacks', 'Role contrast'],
    expectedBeatKinds: ['action', 'defeat', 'finish'],
    mode: 'pve',
    battlefield: {
      profileKey: 'battlefield.standard',
      widthMilliTiles: 12000,
      heightMilliTiles: 9000,
    },
    alphaTacticKey: 'controlled_advance',
    betaTacticKey: 'break_frontline',
    alpha: [
      {
        speciesKey: 'species.kilnkin',
        displayName: 'Kilnkin',
        behaviorProfileKey: 'striker',
        maximumHealth: 1000,
        finalHealth: 390,
      },
      {
        speciesKey: 'species.gravemaw',
        displayName: 'Gravemaw',
        behaviorProfileKey: 'bruiser',
        maximumHealth: 1700,
        finalHealth: 1320,
      },
    ],
    beta: [
      {
        speciesKey: 'species.skyribbon',
        displayName: 'Skyribbon',
        behaviorProfileKey: 'support',
        maximumHealth: 900,
        finalHealth: 0,
      },
      {
        speciesKey: 'species.rampartusk',
        displayName: 'Rampartusk',
        behaviorProfileKey: 'guardian',
        maximumHealth: 1600,
        finalHealth: 0,
      },
    ],
    winnerSide: 'alpha',
    reason: 'team_defeated',
    roundsCompleted: 3,
    build: (context) => {
      const [kilnkin, gravemaw] = context.alphaIds;
      const [skyribbon, rampartusk] = context.betaIds;
      context.round(1, [skyribbon!, kilnkin!, rampartusk!, gravemaw!]);
      context.technique(
        1,
        skyribbon!,
        'technique.shared.resonance.harmonic_lattice',
        [skyribbon!, rampartusk!],
        {
          utilityScore: 1540,
          spatialProfileKey: 'spatial.party_aura',
          spatial: spatial.partyAura,
        },
      );
      context.barrier(1, skyribbon!, 'technique.shared.resonance.harmonic_lattice', 0, 220);
      context.barrier(1, rampartusk!, 'technique.shared.resonance.harmonic_lattice', 0, 220);
      context.status(
        1,
        skyribbon!,
        'technique.shared.resonance.harmonic_lattice',
        'status.harmonic_guard',
      );
      context.status(
        1,
        rampartusk!,
        'technique.shared.resonance.harmonic_lattice',
        'status.harmonic_guard',
      );
      context.technique(
        1,
        kilnkin!,
        'technique.shared.ember.cinder_fan',
        [skyribbon!, rampartusk!],
        {
          utilityScore: 1260,
          spatialProfileKey: 'spatial.cone_mid',
          spatial: spatial.coneMid,
        },
      );
      context.damage(1, kilnkin!, skyribbon!, 'technique.shared.ember.cinder_fan', 900, 860, 180);
      context.damage(
        1,
        kilnkin!,
        rampartusk!,
        'technique.shared.ember.cinder_fan',
        1600,
        1550,
        170,
      );
      context.technique(
        1,
        rampartusk!,
        'technique.shared.body.rallying_roar',
        [skyribbon!, rampartusk!],
        {
          utilityScore: 1210,
          spatialProfileKey: 'spatial.party_aura',
          spatial: spatial.partyAura,
        },
      );
      context.status(1, skyribbon!, 'technique.shared.body.rallying_roar', 'status.rallying_roar');
      context.status(1, rampartusk!, 'technique.shared.body.rallying_roar', 'status.rallying_roar');
      context.round(2, [gravemaw!, skyribbon!, rampartusk!, kilnkin!]);
      context.technique(
        2,
        gravemaw!,
        'technique.shared.stone.faultline_wave',
        [skyribbon!, rampartusk!],
        {
          utilityScore: 1320,
          spatialProfileKey: 'spatial.line_fault',
          spatial: spatial.lineFault,
        },
      );
      context.damage(
        2,
        gravemaw!,
        skyribbon!,
        'technique.shared.stone.faultline_wave',
        860,
        510,
        40,
      );
      context.damage(
        2,
        gravemaw!,
        rampartusk!,
        'technique.shared.stone.faultline_wave',
        1550,
        1180,
        50,
      );
      context.status(2, skyribbon!, 'technique.shared.stone.faultline_wave', 'status.staggered');
      context.technique(
        2,
        skyribbon!,
        'technique.shared.gale.crosswind_barrage',
        [kilnkin!, gravemaw!],
        {
          utilityScore: 1180,
          spatialProfileKey: 'spatial.line_barrage',
          spatial: spatial.lineBarrage,
        },
      );
      context.damage(2, skyribbon!, kilnkin!, 'technique.shared.gale.crosswind_barrage', 1000, 590);
      context.damage(
        2,
        skyribbon!,
        gravemaw!,
        'technique.shared.gale.crosswind_barrage',
        1700,
        1320,
      );
      context.status(
        2,
        kilnkin!,
        'technique.shared.gale.crosswind_barrage',
        'status.accuracy_down',
      );
      context.round(3, [rampartusk!, kilnkin!, gravemaw!, skyribbon!]);
      context.technique(3, rampartusk!, 'technique.shared.body.tail_sweep', [kilnkin!], {
        utilityScore: 1490,
        spatialProfileKey: 'spatial.cone_close',
        spatial: spatial.coneClose,
      });
      context.damage(3, rampartusk!, kilnkin!, 'technique.shared.body.tail_sweep', 590, 390);
      context.technique(3, gravemaw!, 'technique.shared.body.tail_sweep', [rampartusk!], {
        utilityScore: 820,
        spatialProfileKey: 'spatial.cone_close',
        spatial: spatial.coneClose,
      });
      context.damage(3, gravemaw!, rampartusk!, 'technique.shared.body.tail_sweep', 1180, 0);
      context.defeat(3, rampartusk!, 'beta');
      context.technique(3, kilnkin!, 'technique.shared.ember.cinder_fan', [skyribbon!], {
        utilityScore: 1370,
        spatialProfileKey: 'spatial.cone_mid',
        spatial: spatial.coneMid,
      });
      context.damage(3, kilnkin!, skyribbon!, 'technique.shared.ember.cinder_fan', 510, 0);
      context.defeat(3, skyribbon!, 'beta');
      context.finish();
    },
  }),
  createScenario({
    key: 'terrain-control-trial',
    title: 'Rampartusk–Kilnkin Team vs Tidecoil–Gravemaw Team',
    eyebrow: '3v3 · Large battlefield',
    summary:
      'A Champion team fight built around terrain control: Rampartusk anchors the field, Skyribbon supports and Kilnkin pressures a mobile current-and-stone lineup.',
    featureLabels: ['Champion 3v3', 'Dynamic terrain', 'Terrain affinity', 'Pull displacement'],
    expectedBeatKinds: ['terrain', 'move', 'field', 'displacement', 'finish'],
    mode: 'pve',
    battlefield: {
      profileKey: 'battlefield.large',
      widthMilliTiles: 14000,
      heightMilliTiles: 11000,
    },
    alphaTacticKey: 'balanced',
    betaTacticKey: 'controlled_advance',
    alpha: [
      {
        speciesKey: 'species.rampartusk',
        displayName: 'Rampartusk',
        behaviorProfileKey: 'guardian',
        maximumHealth: 1600,
        finalHealth: 1450,
      },
      {
        speciesKey: 'species.skyribbon',
        displayName: 'Skyribbon',
        behaviorProfileKey: 'support',
        maximumHealth: 900,
        finalHealth: 640,
      },
      {
        speciesKey: 'species.kilnkin',
        displayName: 'Kilnkin',
        behaviorProfileKey: 'striker',
        maximumHealth: 1000,
        finalHealth: 540,
      },
    ],
    beta: [
      {
        speciesKey: 'species.tidecoil',
        displayName: 'Tidecoil',
        behaviorProfileKey: 'controller',
        maximumHealth: 1350,
        finalHealth: 0,
      },
      {
        speciesKey: 'species.veilwing',
        displayName: 'Veilwing',
        behaviorProfileKey: 'skirmisher',
        maximumHealth: 1050,
        finalHealth: 0,
      },
      {
        speciesKey: 'species.gravemaw',
        displayName: 'Gravemaw',
        behaviorProfileKey: 'bruiser',
        maximumHealth: 1750,
        finalHealth: 0,
      },
    ],
    obstacles: [mineralRidge, organicThicket],
    winnerSide: 'alpha',
    reason: 'team_defeated',
    roundsCompleted: 3,
    build: (context) => {
      const [rampartusk, skyribbon, kilnkin] = context.alphaIds;
      const [tidecoil, veilwing, gravemaw] = context.betaIds;
      const unstableGround: FixtureObstacle = {
        obstacleId: 'obstacle.diagnostic.unstable_ground',
        center: context.center,
        radiusMilliTiles: 1500,
        blocksMovement: false,
        blocksLineOfSight: false,
        blocksProjectiles: false,
        maximumDurability: 420,
        durability: 420,
        effectRadiusMilliTiles: 2600,
        fieldEffectTarget: 'enemies',
        periodicDamage: 120,
        movementSpeedBasisPoints: 6500,
        materialClass: 'energy',
        armourClass: 'fragile',
        massMilliUnits: 500,
        damageImmunityCapabilities: ['affinity.gale'],
      };
      context.round(1, [rampartusk!, veilwing!, tidecoil!, skyribbon!, kilnkin!, gravemaw!]);
      context.technique(1, rampartusk!, 'technique.shared.stone.unstable_ground', [], {
        utilityScore: 1610,
        spatialProfileKey: 'spatial.battlefield_field',
        spatial: spatial.battlefieldField,
        aimPosition: context.center,
      });
      context.push('terrain_created', {
        round: 1,
        tick: 12,
        actionId: 'diagnostic:unstable-ground',
        actorId: rampartusk,
        techniqueKey: 'technique.shared.stone.unstable_ground',
        fieldKey: 'field.unstable_ground',
        obstacle: unstableGround,
        expiresAfterRound: 3,
        change: 'created',
      });
      context.move(
        1,
        tidecoil!,
        { xMilliTiles: 8800, yMilliTiles: 3200 },
        { movementWindowId: 'terrain:advance:1' },
      );
      context.move(
        1,
        veilwing!,
        { xMilliTiles: 7900, yMilliTiles: 5500 },
        {
          movementWindowId: 'terrain:advance:1',
          affinityCapability: 'affinity.gale',
          affinityObstacleId: unstableGround.obstacleId,
          affinitySpeedBasisPoints: 14500,
        },
      );
      context.move(
        1,
        gravemaw!,
        { xMilliTiles: 9200, yMilliTiles: 8200 },
        { movementWindowId: 'terrain:advance:1' },
      );
      context.push('field_effect_applied', {
        round: 1,
        tick: 20,
        obstacleId: unstableGround.obstacleId,
        fieldKey: 'field.unstable_ground',
        sourceActorId: rampartusk,
        targetCombatantId: tidecoil,
        effect: 'damage',
        rawAmount: 120,
        fieldResistanceBasisPoints: 10000,
        capabilityImmunityApplied: false,
        matchedImmunityCapability: null,
        resistedAmount: 0,
        resolvedAmount: 120,
        barrierAbsorbed: 0,
        healthBefore: 1350,
        healthAfter: 1230,
      });
      context.push('field_effect_applied', {
        round: 1,
        tick: 20,
        obstacleId: unstableGround.obstacleId,
        fieldKey: 'field.unstable_ground',
        sourceActorId: rampartusk,
        targetCombatantId: veilwing,
        effect: 'damage',
        rawAmount: 120,
        fieldResistanceBasisPoints: 0,
        capabilityImmunityApplied: true,
        matchedImmunityCapability: 'affinity.gale',
        resistedAmount: 120,
        resolvedAmount: 0,
        barrierAbsorbed: 0,
        healthBefore: 1050,
        healthAfter: 1050,
      });
      context.technique(
        1,
        skyribbon!,
        'technique.shared.resonance.harmonic_lattice',
        [rampartusk!, skyribbon!, kilnkin!],
        {
          utilityScore: 1420,
          spatialProfileKey: 'spatial.party_aura',
          spatial: spatial.partyAura,
        },
      );
      context.push('terrain_reinforced', {
        round: 1,
        tick: 24,
        actionId: 'diagnostic:reinforce-thicket',
        actorId: skyribbon,
        techniqueKey: 'technique.shared.resonance.harmonic_lattice',
        obstacleId: organicThicket.obstacleId,
        fieldKey: 'field.organic_thicket',
        requestedAmount: 260,
        materialClass: 'organic',
        materialEfficiencyBasisPoints: 12500,
        materialAmountLimit: 400,
        effectiveAmount: 325,
        maximumDurabilityLimit: 1200,
        armourClassLimit: 'reinforced',
        addedDurability: 325,
        durabilityBefore: 580,
        durabilityAfter: 905,
        maximumDurabilityBefore: 580,
        maximumDurabilityAfter: 905,
        armourClassBefore: 'standard',
        armourClassAfter: 'reinforced',
        armourStepsApplied: 1,
      });
      context.round(2, [gravemaw!, tidecoil!, kilnkin!, rampartusk!, veilwing!, skyribbon!]);
      context.technique(
        2,
        gravemaw!,
        'technique.shared.stone.faultline_wave',
        [skyribbon!, kilnkin!],
        {
          utilityScore: 1510,
          spatialProfileKey: 'spatial.line_fault',
          spatial: spatial.lineFault,
        },
      );
      context.damage(2, gravemaw!, skyribbon!, 'technique.shared.stone.faultline_wave', 900, 640);
      context.damage(2, gravemaw!, kilnkin!, 'technique.shared.stone.faultline_wave', 1000, 760);
      context.push('terrain_damaged', {
        round: 2,
        tick: 39,
        actionId: 'diagnostic:faultline-thicket',
        actorId: gravemaw,
        techniqueKey: 'technique.shared.stone.faultline_wave',
        obstacleId: organicThicket.obstacleId,
        source: 'technique',
        collisionCombatantId: null,
        materialClass: 'organic',
        rawDamage: 900,
        armourAbsorbed: 120,
        resistanceBasisPoints: 5000,
        matchedResistanceTags: [],
        resolvedDamage: 390,
        damage: 390,
        durabilityBefore: 905,
        durabilityAfter: 515,
        destroyed: false,
      });
      context.technique(2, tidecoil!, 'technique.shared.current.riptide_arc', [kilnkin!], {
        utilityScore: 1360,
        spatialProfileKey: 'spatial.line_arc',
        spatial: spatial.lineArc,
      });
      context.damage(2, tidecoil!, kilnkin!, 'technique.shared.current.riptide_arc', 760, 540);
      context.push('forced_movement_applied', {
        round: 2,
        tick: 44,
        actionId: 'diagnostic:riptide-ridge',
        actorId: tidecoil,
        combatantId: kilnkin,
        techniqueKey: 'technique.shared.current.riptide_arc',
        mode: 'pull',
        requestedDistanceMilliTiles: 600,
        massAdjustedDistanceMilliTiles: 450,
        combatantMassMilliUnits: 1350,
        actualDistanceMilliTiles: 450,
        from: context.position(kilnkin!),
        to: { xMilliTiles: 3144, yMilliTiles: 7960 },
        blocked: false,
        movementWindowId: null,
      });
      context.round(3, [rampartusk!, kilnkin!, veilwing!, tidecoil!, gravemaw!, skyribbon!]);
      context.push('terrain_removed', {
        round: 3,
        tick: 60,
        actionId: null,
        actorId: null,
        techniqueKey: null,
        fieldKey: 'field.unstable_ground',
        obstacleId: unstableGround.obstacleId,
        reason: 'expired',
      });
      context.technique(
        3,
        kilnkin!,
        'technique.shared.ember.cinder_fan',
        [tidecoil!, veilwing!, gravemaw!],
        {
          utilityScore: 1740,
          spatialProfileKey: 'spatial.cone_mid',
          spatial: spatial.coneMid,
        },
      );
      context.damage(3, kilnkin!, tidecoil!, 'technique.shared.ember.cinder_fan', 1230, 710);
      context.damage(3, kilnkin!, veilwing!, 'technique.shared.ember.cinder_fan', 1050, 650);
      context.damage(3, kilnkin!, gravemaw!, 'technique.shared.ember.cinder_fan', 1750, 980);
      context.finish();
    },
  }),
  createScenario({
    key: 'four-by-four-crossfire',
    title: 'Gale–Current Formation vs Stone–Mire Formation',
    eyebrow: '4v4 · Large battlefield',
    summary:
      'A full Champion 4v4 between a fast gale-and-current formation and a heavier stone-and-mire lineup, preserving interception, displacement and cover interactions.',
    featureLabels: [
      'Champion 4v4',
      'Projectile interception',
      'Concurrent movement',
      'Cover collision',
    ],
    expectedBeatKinds: [
      'simultaneous',
      'projectile',
      'displacement',
      'collision',
      'terrain',
      'finish',
    ],
    mode: 'pvp',
    battlefield: {
      profileKey: 'battlefield.large',
      widthMilliTiles: 14000,
      heightMilliTiles: 11000,
    },
    alphaTacticKey: 'focus_fire',
    betaTacticKey: 'break_frontline',
    alpha: [
      {
        speciesKey: 'species.kilnkin',
        displayName: 'Kilnkin',
        behaviorProfileKey: 'striker',
        maximumHealth: 1000,
        finalHealth: 580,
      },
      {
        speciesKey: 'species.tidecoil',
        displayName: 'Tidecoil',
        behaviorProfileKey: 'controller',
        maximumHealth: 1350,
        finalHealth: 880,
      },
      {
        speciesKey: 'species.veilwing',
        displayName: 'Veilwing',
        behaviorProfileKey: 'skirmisher',
        maximumHealth: 1050,
        finalHealth: 520,
      },
      {
        speciesKey: 'species.skyribbon',
        displayName: 'Skyribbon',
        behaviorProfileKey: 'support',
        maximumHealth: 900,
        finalHealth: 480,
      },
    ],
    beta: [
      {
        speciesKey: 'species.rampartusk',
        displayName: 'Rampartusk',
        behaviorProfileKey: 'guardian',
        maximumHealth: 1600,
        finalHealth: 0,
      },
      {
        speciesKey: 'species.tidecoil',
        displayName: 'Tidecoil',
        behaviorProfileKey: 'controller',
        maximumHealth: 1350,
        finalHealth: 0,
      },
      {
        speciesKey: 'species.gravemaw',
        displayName: 'Gravemaw',
        behaviorProfileKey: 'bruiser',
        maximumHealth: 1750,
        finalHealth: 0,
      },
      {
        speciesKey: 'species.patchmire',
        displayName: 'Patchmire',
        behaviorProfileKey: 'controller',
        maximumHealth: 1250,
        finalHealth: 0,
      },
    ],
    obstacles: [constructedWall],
    winnerSide: 'alpha',
    reason: 'team_defeated',
    roundsCompleted: 2,
    build: (context) => {
      const [kilnkin, alphaTidecoil, veilwing, skyribbon] = context.alphaIds;
      const [rampartusk, betaTidecoil, gravemaw, patchmire] = context.betaIds;
      context.round(1, [
        veilwing!,
        gravemaw!,
        kilnkin!,
        betaTidecoil!,
        alphaTidecoil!,
        rampartusk!,
        skyribbon!,
        patchmire!,
      ]);
      context.move(
        1,
        veilwing!,
        { xMilliTiles: 4800, yMilliTiles: 2600 },
        { movementWindowId: 'crossfire:movement:1' },
      );
      context.move(
        1,
        gravemaw!,
        { xMilliTiles: 9000, yMilliTiles: 3900 },
        { movementWindowId: 'crossfire:movement:1' },
      );
      context.move(
        1,
        alphaTidecoil!,
        { xMilliTiles: 4300, yMilliTiles: 7200 },
        { movementWindowId: 'crossfire:movement:1' },
      );
      context.move(
        1,
        rampartusk!,
        { xMilliTiles: 9300, yMilliTiles: 7600 },
        { movementWindowId: 'crossfire:movement:1' },
      );
      context.projectile(1, kilnkin!, 'technique.shared.ember.cinder_spit', betaTidecoil!, {
        targetCombatantId: gravemaw,
        intercepted: true,
        impactPosition: context.position(gravemaw!),
        energyBefore: 450,
        energyAfter: 310,
      });
      context.damage(1, kilnkin!, gravemaw!, 'technique.shared.ember.cinder_spit', 1750, 1480);
      context.status(1, gravemaw!, 'technique.shared.ember.cinder_spit', 'status.burning');
      context.technique(
        1,
        patchmire!,
        'technique.shared.resonance.resonant_wave',
        [kilnkin!, alphaTidecoil!, veilwing!, skyribbon!],
        {
          utilityScore: 1550,
          spatialProfileKey: 'spatial.circle_control',
          spatial: spatial.circleControl,
        },
      );
      context.damage(
        1,
        patchmire!,
        kilnkin!,
        'technique.shared.resonance.resonant_wave',
        1000,
        800,
      );
      context.damage(
        1,
        patchmire!,
        alphaTidecoil!,
        'technique.shared.resonance.resonant_wave',
        1350,
        1130,
      );
      context.damage(
        1,
        patchmire!,
        veilwing!,
        'technique.shared.resonance.resonant_wave',
        1050,
        820,
      );
      context.damage(
        1,
        patchmire!,
        skyribbon!,
        'technique.shared.resonance.resonant_wave',
        900,
        690,
      );
      for (const targetId of [kilnkin!, alphaTidecoil!, veilwing!, skyribbon!]) {
        context.status(
          1,
          targetId,
          'technique.shared.resonance.resonant_wave',
          'status.disoriented',
        );
      }
      context.technique(1, alphaTidecoil!, 'technique.shared.current.riptide_arc', [rampartusk!], {
        utilityScore: 1410,
        spatialProfileKey: 'spatial.line_arc',
        spatial: spatial.lineArc,
      });
      context.damage(
        1,
        alphaTidecoil!,
        rampartusk!,
        'technique.shared.current.riptide_arc',
        1600,
        1390,
      );
      context.push('forced_movement_applied', {
        round: 1,
        tick: 25,
        actionId: 'diagnostic:undertow-wall',
        actorId: alphaTidecoil,
        combatantId: rampartusk,
        techniqueKey: 'technique.shared.current.riptide_arc',
        mode: 'pull',
        requestedDistanceMilliTiles: 1800,
        massAdjustedDistanceMilliTiles: 1500,
        combatantMassMilliUnits: 900,
        actualDistanceMilliTiles: 850,
        from: context.position(rampartusk!),
        to: { xMilliTiles: 7700, yMilliTiles: 5700 },
        blocked: true,
        movementWindowId: null,
      });
      context.push('collision_damage_applied', {
        round: 1,
        tick: 25,
        actionId: 'diagnostic:undertow-wall',
        actorId: alphaTidecoil,
        combatantId: rampartusk,
        techniqueKey: 'technique.shared.current.riptide_arc',
        collisionKind: 'obstacle',
        obstacleId: constructedWall.obstacleId,
        obstacleMaterialClass: 'constructed',
        obstacleMassMilliUnits: 5200,
        combatantMassMilliUnits: 900,
        requestedDistanceMilliTiles: 1800,
        massAdjustedDistanceMilliTiles: 1500,
        actualDistanceMilliTiles: 850,
        impactDistanceMilliTiles: 650,
        impactPosition: { xMilliTiles: 7700, yMilliTiles: 5700 },
        rawDamage: 420,
        mitigatedDamage: 370,
        barrierAbsorbed: 0,
        healthBefore: 1390,
        healthAfter: 1020,
      });
      context.push('terrain_damaged', {
        round: 1,
        tick: 25,
        actionId: 'diagnostic:undertow-wall',
        actorId: alphaTidecoil,
        techniqueKey: 'technique.shared.current.riptide_arc',
        obstacleId: constructedWall.obstacleId,
        source: 'collision',
        collisionCombatantId: rampartusk,
        materialClass: 'constructed',
        rawDamage: 250,
        armourAbsorbed: 130,
        resistanceBasisPoints: 8000,
        matchedResistanceTags: ['structural.impact'],
        resolvedDamage: 96,
        damage: 96,
        durabilityBefore: 1000,
        durabilityAfter: 904,
        destroyed: false,
      });
      context.round(2, [
        skyribbon!,
        veilwing!,
        betaTidecoil!,
        gravemaw!,
        kilnkin!,
        patchmire!,
        alphaTidecoil!,
        rampartusk!,
      ]);
      context.technique(
        2,
        skyribbon!,
        'technique.shared.gale.tailwind_path',
        [kilnkin!, alphaTidecoil!, veilwing!, skyribbon!],
        {
          utilityScore: 1270,
          spatialProfileKey: 'spatial.party_aura',
          spatial: spatial.partyAura,
        },
      );
      for (const targetId of [kilnkin!, alphaTidecoil!, veilwing!, skyribbon!]) {
        context.status(2, targetId, 'technique.shared.gale.tailwind_path', 'status.tailwind_route');
      }
      context.technique(
        2,
        betaTidecoil!,
        'technique.shared.current.riptide_arc',
        [kilnkin!, alphaTidecoil!, veilwing!, skyribbon!],
        {
          utilityScore: 1510,
          spatialProfileKey: 'spatial.line_arc',
          spatial: spatial.lineArc,
        },
      );
      context.damage(2, betaTidecoil!, kilnkin!, 'technique.shared.current.riptide_arc', 800, 580);
      context.damage(
        2,
        betaTidecoil!,
        alphaTidecoil!,
        'technique.shared.current.riptide_arc',
        1130,
        880,
      );
      context.damage(2, betaTidecoil!, veilwing!, 'technique.shared.current.riptide_arc', 820, 520);
      context.damage(
        2,
        betaTidecoil!,
        skyribbon!,
        'technique.shared.current.riptide_arc',
        690,
        480,
      );
      context.technique(
        2,
        veilwing!,
        'technique.shared.gale.crosswind_barrage',
        [rampartusk!, betaTidecoil!, gravemaw!, patchmire!],
        {
          utilityScore: 1620,
          spatialProfileKey: 'spatial.line_barrage',
          spatial: spatial.lineBarrage,
        },
      );
      context.damage(
        2,
        veilwing!,
        betaTidecoil!,
        'technique.shared.gale.crosswind_barrage',
        1350,
        730,
      );
      context.damage(2, veilwing!, gravemaw!, 'technique.shared.gale.crosswind_barrage', 1480, 980);
      context.damage(
        2,
        veilwing!,
        patchmire!,
        'technique.shared.gale.crosswind_barrage',
        1250,
        690,
      );
      context.finish();
    },
  }),
  createScenario({
    key: 'one-versus-six-horde',
    title: 'Auralith Sovereign vs Six-Creature Raid',
    eyebrow: '1v6 · Large battlefield',
    summary:
      'A Mega-stage guardian withstands a mixed Pulseglass raid party, providing a believable boss encounter with dense presentation, wide attacks and recovery windows.',
    featureLabels: ['Boss encounter', 'Mixed raid party', 'All-enemy AoE', 'Wait states'],
    expectedBeatKinds: ['action', 'wait', 'simultaneous', 'finish'],
    mode: 'pve',
    battlefield: {
      profileKey: 'battlefield.large',
      widthMilliTiles: 14000,
      heightMilliTiles: 11000,
    },
    alphaTacticKey: 'break_frontline',
    betaTacticKey: 'focus_fire',
    alpha: [
      {
        speciesKey: 'species.auralith_sovereign',
        displayName: 'Auralith Sovereign',
        behaviorProfileKey: 'guardian',
        maximumHealth: 3000,
        finalHealth: 1780,
        finalBarrier: 180,
      },
    ],
    beta: Array.from({ length: 6 }, (_, index) => wildPulseglassOpponent(index)),
    winnerSide: 'alpha',
    reason: 'team_defeated',
    roundsCompleted: 2,
    build: (context) => {
      const [sovereign] = context.alphaIds;
      context.round(1, [sovereign!, ...context.betaIds]);
      context.technique(1, sovereign!, 'technique.shared.stone.faultline_wave', context.betaIds, {
        utilityScore: 2460,
        spatialProfileKey: 'spatial.line_fault',
        spatial: spatial.lineFault,
      });
      context.betaIds.forEach((targetId, index) => {
        context.damage(
          1,
          sovereign!,
          targetId,
          'technique.shared.stone.faultline_wave',
          900,
          index < 2 ? 360 : 520,
        );
        context.status(1, targetId, 'technique.shared.stone.faultline_wave', 'status.staggered');
      });
      context.betaIds.slice(0, 3).forEach((combatantId) => {
        context.push('combatant_waited', {
          round: 1,
          tick: 20,
          combatantId,
          reason: 'no_legal_technique',
          legalTechniqueCount: 0,
          cooldownBlockedTechniqueCount: 1,
          energyBlockedTechniqueCount: 0,
          notUsefulTechniqueCount: 0,
        });
      });
      context.round(2, [sovereign!, ...context.betaIds]);
      context.technique(
        2,
        sovereign!,
        'technique.shared.resonance.resonant_wave',
        context.betaIds,
        {
          utilityScore: 2840,
          spatialProfileKey: 'spatial.circle_control',
          spatial: spatial.circleControl,
        },
      );
      context.betaIds.forEach((targetId, index) => {
        const before = index < 2 ? 360 : 520;
        const after = index < 4 ? 0 : 420;
        context.damage(
          2,
          sovereign!,
          targetId,
          'technique.shared.resonance.resonant_wave',
          before,
          after,
        );
        if (after === 0) context.defeat(2, targetId, 'beta');
      });
      context.barrier(2, sovereign!, 'technique.shared.resonance.resonant_wave', 0, 180);
      context.finish();
    },
  }),
  createScenario({
    key: 'maximum-roster-stress',
    title: 'Hearthline Defense',
    eyebrow: '4v16 · Horde battlefield',
    summary:
      'A four-creature high-stage expedition defends a habitat line against sixteen weakened wild Pulseglass creatures while exercising the maximum supported roster.',
    featureLabels: ['Habitat defense', 'Maximum 20 units', 'Wild horde', 'Large AoE payload'],
    expectedBeatKinds: ['move', 'action', 'wait', 'simultaneous', 'finish'],
    mode: 'pve',
    battlefield: {
      profileKey: 'battlefield.horde',
      widthMilliTiles: 16000,
      heightMilliTiles: 13000,
    },
    alphaTacticKey: 'controlled_advance',
    betaTacticKey: 'focus_fire',
    alpha: [
      {
        speciesKey: 'species.auralith_sovereign',
        displayName: 'Auralith Sovereign',
        behaviorProfileKey: 'guardian',
        maximumHealth: 3000,
        finalHealth: 2400,
      },
      {
        speciesKey: 'species.kinetarch',
        displayName: 'Kinetarch',
        behaviorProfileKey: 'setup_striker',
        maximumHealth: 2200,
        finalHealth: 1810,
      },
      {
        speciesKey: 'species.bastiora',
        displayName: 'Bastiora',
        behaviorProfileKey: 'guardian',
        maximumHealth: 1900,
        finalHealth: 1580,
      },
      {
        speciesKey: 'species.hearthloom',
        displayName: 'Hearthloom',
        behaviorProfileKey: 'support',
        maximumHealth: 1200,
        finalHealth: 980,
      },
    ],
    beta: Array.from({ length: 16 }, (_, index) => wildPulseglassOpponent(index)),
    winnerSide: 'alpha',
    reason: 'team_defeated',
    roundsCompleted: 2,
    build: (context) => {
      const [sovereign, kinetarch, bastiora, hearthloom] = context.alphaIds;
      context.round(1, [...context.alphaIds, ...context.betaIds]);
      [...context.alphaIds, ...context.betaIds.slice(0, 8)].forEach((combatantId, index) => {
        const current = context.position(combatantId);
        const direction = combatantId.startsWith('alpha:') ? 1 : -1;
        context.move(
          1,
          combatantId,
          {
            xMilliTiles: current.xMilliTiles + direction * (500 + (index % 3) * 120),
            yMilliTiles: current.yMilliTiles,
          },
          { movementWindowId: 'stress:movement:1', durationTicks: 5 + (index % 3) },
        );
      });
      context.technique(
        1,
        hearthloom!,
        'technique.shared.resonance.harmonic_lattice',
        context.alphaIds,
        {
          utilityScore: 2380,
          spatialProfileKey: 'spatial.party_aura',
          spatial: spatial.partyAura,
        },
      );
      context.alphaIds.forEach((targetId) => {
        context.barrier(1, targetId, 'technique.shared.resonance.harmonic_lattice', 0, 220);
      });
      context.technique(1, kinetarch!, 'technique.shared.ember.cinder_fan', context.betaIds, {
        utilityScore: 3380,
        spatialProfileKey: 'spatial.cone_mid',
        spatial: spatial.coneMid,
      });
      context.betaIds.forEach((targetId) => {
        context.damage(1, kinetarch!, targetId, 'technique.shared.ember.cinder_fan', 900, 690);
      });
      context.technique(1, sovereign!, 'technique.shared.stone.faultline_wave', context.betaIds, {
        utilityScore: 3820,
        spatialProfileKey: 'spatial.line_fault',
        spatial: spatial.lineFault,
      });
      context.betaIds.forEach((targetId, index) => {
        context.damage(
          1,
          sovereign!,
          targetId,
          'technique.shared.stone.faultline_wave',
          690,
          index < 4 ? 0 : 420,
        );
        if (index < 4) context.defeat(1, targetId, 'beta');
      });
      context.betaIds.slice(8, 14).forEach((combatantId) => {
        context.push('combatant_waited', {
          round: 1,
          tick: 27,
          combatantId,
          reason: 'recovering',
          legalTechniqueCount: 0,
          cooldownBlockedTechniqueCount: 0,
          energyBlockedTechniqueCount: 0,
          notUsefulTechniqueCount: 0,
        });
      });
      context.round(2, [...context.betaIds.slice(4), ...context.alphaIds]);
      context.technique(
        2,
        context.betaIds[4]!,
        'technique.shared.gale.crosswind_barrage',
        context.alphaIds,
        {
          utilityScore: 2210,
          spatialProfileKey: 'spatial.line_barrage',
          spatial: spatial.lineBarrage,
        },
      );
      context.damage(
        2,
        context.betaIds[4]!,
        sovereign!,
        'technique.shared.gale.crosswind_barrage',
        3000,
        2400,
        220,
      );
      context.damage(
        2,
        context.betaIds[4]!,
        kinetarch!,
        'technique.shared.gale.crosswind_barrage',
        2200,
        1810,
        220,
      );
      context.damage(
        2,
        context.betaIds[4]!,
        bastiora!,
        'technique.shared.gale.crosswind_barrage',
        1900,
        1580,
        220,
      );
      context.damage(
        2,
        context.betaIds[4]!,
        hearthloom!,
        'technique.shared.gale.crosswind_barrage',
        1200,
        980,
        220,
      );
      context.finish();
    },
  }),
]);

export function teamReplayScenario(key: string): TeamReplayScenario {
  return teamReplayScenarios.find((scenario) => scenario.key === key) ?? teamReplayScenarios[0]!;
}
