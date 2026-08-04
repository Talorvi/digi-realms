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
  readonly materialClass?: 'organic' | 'mineral' | 'constructed' | 'energy';
  readonly armourClass?: 'fragile' | 'standard' | 'reinforced' | 'fortified';
  readonly massMilliUnits?: number;
  readonly resistanceTags?: readonly string[];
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
  readonly center: Readonly<{ xMilliTiles: number; yMilliTiles: number }>;
  readonly position: (
    combatantId: string,
  ) => Readonly<{ xMilliTiles: number; yMilliTiles: number }>;
  readonly move: (
    round: number,
    combatantId: string,
    to: Readonly<{ xMilliTiles: number; yMilliTiles: number }>,
    options?: Readonly<{ movementWindowId?: string; durationTicks?: number }>,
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
  readonly projectile: (
    round: number,
    actorId: string,
    techniqueKey: string,
    intendedTargetId: string,
    options?: Readonly<{
      targetCombatantId?: string;
      intercepted?: boolean;
      energyBefore?: number;
      energyAfter?: number;
      impactPosition?: Readonly<{ xMilliTiles: number; yMilliTiles: number }>;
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
  ) => void;
  readonly barrier: (
    round: number,
    targetId: string,
    techniqueKey: string,
    before: number,
    after: number,
  ) => void;
  readonly push: (kind: TeamBattleEventKind, payload: Readonly<Record<string, unknown>>) => void;
  readonly defeat: (round: number, combatantId: string, side: TeamBattleSide) => void;
  readonly finish: () => void;
}

const occurredAt = '2026-08-04T00:00:00.000Z';

const spatial = Object.freeze({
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
  coneClose: Object.freeze({
    targeting: 'direction',
    shape: 'cone',
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 1800,
    radiusMilliTiles: 0,
    widthMilliTiles: 2800,
    maximumTargets: 4,
    movement: 'engage',
    castTicks: 4,
    recoveryTicks: 10,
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
});

const mineralRidge = Object.freeze<FixtureObstacle>({
  obstacleId: 'obstacle.diagnostic.mineral_ridge',
  center: { xMilliTiles: 6000, yMilliTiles: 4400 },
  radiusMilliTiles: 800,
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
  center: { xMilliTiles: 5200, yMilliTiles: 7900 },
  radiusMilliTiles: 950,
  blocksMovement: true,
  blocksLineOfSight: false,
  blocksProjectiles: true,
  maximumDurability: 620,
  durability: 620,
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

function deploymentPosition(
  side: TeamBattleSide,
  index: number,
  count: number,
  battlefield: ScenarioDefinition['battlefield'],
): Readonly<{ xMilliTiles: number; yMilliTiles: number }> {
  const frontline = index % 2 === 0;
  const alphaX = frontline ? 2800 : 1450;
  return Object.freeze({
    xMilliTiles: side === 'alpha' ? alphaX : battlefield.widthMilliTiles - alphaX,
    yMilliTiles: Math.round((battlefield.heightMilliTiles * (index + 1)) / (count + 1)),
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
    contentRelease: 'diagnostic-replay-suite-2',
    rulesetVersion: 'combat-team-cross-egg-open-roster-1',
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
  const behaviorById = new Map<string, string>([
    ...definition.alpha.map(
      (entry, index) => [alphaIds[index]!, entry.behaviorProfileKey] as const,
    ),
    ...definition.beta.map((entry, index) => [betaIds[index]!, entry.behaviorProfileKey] as const),
  ]);
  const events: MyTeamBattleEvent[] = [];
  const defeated = new Set<string>();
  const center = Object.freeze({
    xMilliTiles: Math.round(definition.battlefield.widthMilliTiles / 2),
    yMilliTiles: Math.round(definition.battlefield.heightMilliTiles / 2),
  });

  const push = (kind: TeamBattleEventKind, payload: Readonly<Record<string, unknown>>): void => {
    if (
      kind === 'forced_movement_applied' &&
      typeof payload.combatantId === 'string' &&
      typeof payload.to === 'object' &&
      payload.to !== null &&
      !Array.isArray(payload.to)
    ) {
      const destination = payload.to as { xMilliTiles?: unknown; yMilliTiles?: unknown };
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

  push('battle_started', {
    battleId,
    seed: 20260804,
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
      behaviorProfileKey: behaviorById.get(combatantId) ?? 'balanced',
      position: positions.get(combatantId),
    })),
    obstacles: definition.obstacles ?? [],
    tickRatePerSecond: 10,
    timelineMode: 'continuous',
  });

  const context: ScenarioBuildContext = {
    alphaIds: Object.freeze(alphaIds),
    betaIds: Object.freeze(betaIds),
    center,
    position: (combatantId) => {
      const position = positions.get(combatantId);
      if (!position) throw new Error(`Unknown diagnostic combatant ${combatantId}`);
      return position;
    },
    move: (round, combatantId, to, options = {}) => {
      const from = positions.get(combatantId);
      if (!from) throw new Error(`Unknown diagnostic combatant ${combatantId}`);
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
        movementAffinityApplied: false,
        movementAffinityCapability: null,
        movementAffinityObstacleId: null,
        movementAffinitySpeedBasisPoints: null,
        path: [{ tick: startedAtTick + durationTicks, position: to }],
      });
    },
    technique: (round, actorId, techniqueKey, targetIds, options = {}) => {
      const actorPosition = positions.get(actorId) ?? center;
      const targetPositions = targetIds
        .map((targetId) => positions.get(targetId) ?? null)
        .filter((position): position is Readonly<{ xMilliTiles: number; yMilliTiles: number }> =>
          Boolean(position),
        );
      const aimPosition =
        options.aimPosition ??
        (targetPositions.length > 0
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
          : actorPosition);
      const castStartedAtTick = options.castStartedAtTick ?? (round - 1) * 30 + 8;
      const launchTick = options.launchTick ?? castStartedAtTick + 4;
      const impactTick = options.impactTick ?? launchTick;
      push('technique_used', {
        round,
        actionId: `${battleId}:action:${events.length}`,
        actorId,
        techniqueKey,
        behaviorProfileKey: behaviorById.get(actorId) ?? 'balanced',
        utilityScore: options.utilityScore ?? 900,
        targetIds,
        primaryTargetId: targetIds[0] ?? null,
        aimPosition,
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
    projectile: (round, actorId, techniqueKey, intendedTargetId, options = {}) => {
      const projectileId = `${battleId}:projectile:${events.length}`;
      const origin = positions.get(actorId) ?? center;
      const destination = positions.get(intendedTargetId) ?? center;
      const impactPosition = options.impactPosition ?? destination;
      const targetCombatantId = options.targetCombatantId ?? intendedTargetId;
      const startedAtTick = (round - 1) * 30 + 5;
      const launchTick = startedAtTick + 4;
      const impactTick = launchTick + 5;
      push('cast_started', {
        round,
        actionId: `${battleId}:cast:${events.length}`,
        actorId,
        techniqueKey,
        behaviorProfileKey: behaviorById.get(actorId) ?? 'balanced',
        utilityScore: 980,
        targetIds: [intendedTargetId],
        primaryTargetId: intendedTargetId,
        aimPosition: destination,
        energyBefore: options.energyBefore ?? 450,
        energyAfter: options.energyAfter ?? 310,
        spatialProfileKey: 'spatial.ranged_fast',
        spatial: spatial.rangedFast,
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
        obstacleId: null,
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
        obstacleId: null,
      });
      context.technique(round, actorId, techniqueKey, [targetCombatantId], {
        energyBefore: options.energyBefore,
        energyAfter: options.energyAfter,
        spatialProfileKey: 'spatial.ranged_fast',
        spatial: spatial.rangedFast,
        aimPosition: impactPosition,
        castStartedAtTick: startedAtTick,
        launchTick,
        impactTick,
        recoveryCompletedAtTick: impactTick + 8,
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
    status: (round, targetId, techniqueKey, statusKey) => {
      push('status_changed', {
        round,
        combatantId: targetId,
        techniqueKey,
        statusKey,
        change: 'applied',
        remainingRounds: 2,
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
    push,
    defeat: (round, combatantId, side) => {
      if (defeated.has(combatantId)) return;
      defeated.add(combatantId);
      push('combatant_defeated', {
        round,
        tick: round * 30 - 5,
        combatantId,
        side,
      });
    },
    finish: () => {
      if (definition.reason === 'team_defeated' && definition.winnerSide !== null) {
        const losingSide = definition.winnerSide === 'alpha' ? 'beta' : 'alpha';
        const losingEntries = losingSide === 'alpha' ? definition.alpha : definition.beta;
        const losingIds = losingSide === 'alpha' ? alphaIds : betaIds;
        losingEntries.forEach((entry, index) => {
          if (entry.finalHealth > 0) {
            throw new Error(
              `Elimination fixture ${definition.key} leaves ${losingIds[index]} alive.`,
            );
          }
          context.defeat(definition.roundsCompleted, losingIds[index]!, losingSide);
        });
      }
      push('battle_finished', {
        round: definition.roundsCompleted,
        tick: definition.roundsCompleted * 30,
        winnerSide: definition.winnerSide,
        reason: definition.reason,
      });
    },
  };

  definition.build(context);
  return Object.freeze({
    key: definition.key,
    title: definition.title,
    eyebrow: definition.eyebrow,
    summary: definition.summary,
    featureLabels: Object.freeze([...definition.featureLabels]),
    expectedBeatKinds: Object.freeze([...definition.expectedBeatKinds]),
    defaultOwnSide: definition.defaultOwnSide ?? 'alpha',
    battle: Object.freeze({ ...battleBase, eventCount: events.length }),
    combatants,
    events: Object.freeze(events),
  });
}

export const teamReplayScenarios: readonly TeamReplayScenario[] = Object.freeze([
  createScenario({
    key: 'open-roster-duel',
    title: 'Cinderlyn vs Puffskip',
    eyebrow: '1v1 · Open Egg roster',
    summary:
      'A cross-Egg Rookie duel showing that a player can field a partner from either family without changing the replay pipeline.',
    featureLabels: ['Pulseglass vs Underbloom', 'Projectile travel', 'Route mobility'],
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
        finalHealth: 620,
      },
    ],
    beta: [
      {
        speciesKey: 'species.puffskip',
        displayName: 'Puffskip',
        behaviorProfileKey: 'skirmisher',
        maximumHealth: 980,
        finalHealth: 0,
      },
    ],
    winnerSide: 'alpha',
    reason: 'team_defeated',
    roundsCompleted: 2,
    build: (context) => {
      const [cinderlyn] = context.alphaIds;
      const [puffskip] = context.betaIds;
      context.move(1, cinderlyn!, { xMilliTiles: 3500, yMilliTiles: 3500 });
      context.move(1, puffskip!, { xMilliTiles: 5500, yMilliTiles: 3500 });
      context.projectile(1, cinderlyn!, 'technique.shared.ember.cinder_spit', puffskip!, {
        energyBefore: 450,
        energyAfter: 310,
      });
      context.damage(1, cinderlyn!, puffskip!, 'technique.shared.ember.cinder_spit', 980, 610);
      context.status(1, puffskip!, 'technique.shared.ember.cinder_spit', 'status.burning');
      context.technique(1, puffskip!, 'technique.puffskip.burstbound', [puffskip!], {
        utilityScore: 1180,
        spatialProfileKey: 'spatial.party_aura',
        spatial: spatial.partyAura,
      });
      context.status(
        1,
        puffskip!,
        'technique.puffskip.burstbound',
        'status.underbloom.route_memory',
      );
      context.push('forced_movement_applied', {
        round: 1,
        actionId: 'diagnostic:puffskip-burstbound',
        actorId: puffskip,
        combatantId: puffskip,
        techniqueKey: 'technique.puffskip.burstbound',
        tick: 23,
        mode: 'dash',
        requestedDistanceMilliTiles: 900,
        massAdjustedDistanceMilliTiles: 900,
        combatantMassMilliUnits: 700,
        actualDistanceMilliTiles: 900,
        from: { xMilliTiles: 5500, yMilliTiles: 3500 },
        to: { xMilliTiles: 4600, yMilliTiles: 3500 },
        blocked: false,
        movementWindowId: null,
      });
      context.technique(2, cinderlyn!, 'technique.shared.body.tail_sweep', [puffskip!], {
        utilityScore: 1440,
        spatialProfileKey: 'spatial.cone_close',
        spatial: spatial.coneClose,
      });
      context.damage(2, cinderlyn!, puffskip!, 'technique.shared.body.tail_sweep', 610, 0);
      context.defeat(2, puffskip!, 'beta');
      context.finish();
    },
  }),
  createScenario({
    key: 'mixed-duo-counterplay',
    title: 'Rampartusk & Orchidwisp vs Bracketusk & Skyribbon',
    eyebrow: '2v2 · Mixed Egg teams',
    summary:
      'Both players combine one Pulseglass partner with one Underbloom partner, contrasting protection, healing, terrain pressure and a coordinated finish.',
    featureLabels: ['Mixed rosters', 'Guardian + support', 'Terrain damage', 'Party protection'],
    expectedBeatKinds: ['action', 'terrain', 'finish'],
    mode: 'pvp',
    battlefield: {
      profileKey: 'battlefield.standard',
      widthMilliTiles: 12000,
      heightMilliTiles: 9000,
    },
    alphaTacticKey: 'controlled_advance',
    betaTacticKey: 'break_frontline',
    alpha: [
      {
        speciesKey: 'species.rampartusk',
        displayName: 'Rampartusk',
        behaviorProfileKey: 'guardian',
        maximumHealth: 1600,
        finalHealth: 980,
      },
      {
        speciesKey: 'species.orchidwisp',
        displayName: 'Orchidwisp',
        behaviorProfileKey: 'support',
        maximumHealth: 1050,
        finalHealth: 510,
      },
    ],
    beta: [
      {
        speciesKey: 'species.bracketusk',
        displayName: 'Bracketusk',
        behaviorProfileKey: 'guardian',
        maximumHealth: 1500,
        finalHealth: 0,
      },
      {
        speciesKey: 'species.skyribbon',
        displayName: 'Skyribbon',
        behaviorProfileKey: 'support',
        maximumHealth: 900,
        finalHealth: 0,
      },
    ],
    obstacles: [mineralRidge],
    winnerSide: 'alpha',
    reason: 'team_defeated',
    roundsCompleted: 3,
    build: (context) => {
      const [rampartusk, orchidwisp] = context.alphaIds;
      const [bracketusk, skyribbon] = context.betaIds;
      context.technique(
        1,
        orchidwisp!,
        'technique.orchidwisp.threefold_bloom',
        [rampartusk!, orchidwisp!],
        {
          utilityScore: 1580,
          spatialProfileKey: 'spatial.party_aura',
          spatial: spatial.partyAura,
        },
      );
      context.status(
        1,
        rampartusk!,
        'technique.orchidwisp.threefold_bloom',
        'status.underbloom.reciprocal_bloom',
      );
      context.status(
        1,
        orchidwisp!,
        'technique.orchidwisp.threefold_bloom',
        'status.underbloom.reciprocal_bloom',
      );
      context.technique(
        1,
        skyribbon!,
        'technique.shared.resonance.harmonic_lattice',
        [bracketusk!, skyribbon!],
        {
          utilityScore: 1520,
          spatialProfileKey: 'spatial.party_aura',
          spatial: spatial.partyAura,
        },
      );
      context.barrier(1, bracketusk!, 'technique.shared.resonance.harmonic_lattice', 0, 220);
      context.barrier(1, skyribbon!, 'technique.shared.resonance.harmonic_lattice', 0, 220);
      context.technique(2, bracketusk!, 'technique.bracketusk.shelfguard_ram', [rampartusk!], {
        utilityScore: 1390,
        spatialProfileKey: 'spatial.lunge',
        spatial: spatial.contact,
      });
      context.damage(
        2,
        bracketusk!,
        rampartusk!,
        'technique.bracketusk.shelfguard_ram',
        1600,
        1120,
      );
      context.barrier(2, bracketusk!, 'technique.bracketusk.shelfguard_ram', 0, 280);
      context.technique(
        2,
        rampartusk!,
        'technique.shared.stone.faultline_wave',
        [bracketusk!, skyribbon!],
        {
          utilityScore: 1680,
          spatialProfileKey: 'spatial.line_fault',
          spatial: spatial.lineFault,
        },
      );
      context.damage(
        2,
        rampartusk!,
        bracketusk!,
        'technique.shared.stone.faultline_wave',
        1500,
        760,
        280,
      );
      context.damage(
        2,
        rampartusk!,
        skyribbon!,
        'technique.shared.stone.faultline_wave',
        900,
        620,
        220,
      );
      context.push('terrain_damaged', {
        round: 2,
        tick: 45,
        actionId: 'diagnostic:mixed-duo-ridge',
        actorId: rampartusk,
        techniqueKey: 'technique.shared.stone.faultline_wave',
        obstacleId: mineralRidge.obstacleId,
        source: 'technique',
        collisionCombatantId: null,
        materialClass: 'mineral',
        rawDamage: 620,
        armourAbsorbed: 160,
        resistanceBasisPoints: 5000,
        matchedResistanceTags: ['structural.seismic'],
        resolvedDamage: 230,
        damage: 230,
        durabilityBefore: 900,
        durabilityAfter: 670,
        destroyed: false,
      });
      context.technique(
        2,
        skyribbon!,
        'technique.shared.gale.crosswind_barrage',
        [rampartusk!, orchidwisp!],
        {
          utilityScore: 1370,
          spatialProfileKey: 'spatial.line_barrage',
          spatial: spatial.lineBarrage,
        },
      );
      context.damage(
        2,
        skyribbon!,
        rampartusk!,
        'technique.shared.gale.crosswind_barrage',
        1120,
        980,
      );
      context.damage(
        2,
        skyribbon!,
        orchidwisp!,
        'technique.shared.gale.crosswind_barrage',
        1050,
        510,
      );
      context.technique(
        3,
        orchidwisp!,
        'technique.shared.resonance.resonant_wave',
        [bracketusk!, skyribbon!],
        {
          utilityScore: 1810,
          spatialProfileKey: 'spatial.circle_control',
          spatial: spatial.circleControl,
        },
      );
      context.damage(
        3,
        orchidwisp!,
        bracketusk!,
        'technique.shared.resonance.resonant_wave',
        760,
        0,
      );
      context.damage(
        3,
        orchidwisp!,
        skyribbon!,
        'technique.shared.resonance.resonant_wave',
        620,
        0,
      );
      context.defeat(3, bracketusk!, 'beta');
      context.defeat(3, skyribbon!, 'beta');
      context.finish();
    },
  }),
  createScenario({
    key: 'mixed-roster-field-clash',
    title: 'Cross-Egg Field Clash',
    eyebrow: '4v4 · Mixed Egg teams',
    summary:
      'Two complete teams blend Pulseglass and Underbloom roles, demonstrating support chains, interception, route control, terrain collisions and a coordinated area finish.',
    featureLabels: [
      '2 + 2 family split',
      'Projectile interception',
      'Terrain collision',
      'AoE control',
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
    alphaTacticKey: 'controlled_advance',
    betaTacticKey: 'focus_fire',
    alpha: [
      {
        speciesKey: 'species.gravemaw',
        displayName: 'Gravemaw',
        behaviorProfileKey: 'bruiser',
        maximumHealth: 1750,
        finalHealth: 850,
      },
      {
        speciesKey: 'species.sporehorn',
        displayName: 'Sporehorn',
        behaviorProfileKey: 'skirmisher',
        maximumHealth: 1250,
        finalHealth: 1250,
      },
      {
        speciesKey: 'species.skyribbon',
        displayName: 'Skyribbon',
        behaviorProfileKey: 'support',
        maximumHealth: 900,
        finalHealth: 900,
      },
      {
        speciesKey: 'species.mazeplasmod',
        displayName: 'Mazeplasmod',
        behaviorProfileKey: 'controller',
        maximumHealth: 1300,
        finalHealth: 1300,
      },
    ],
    beta: [
      {
        speciesKey: 'species.bracketusk',
        displayName: 'Bracketusk',
        behaviorProfileKey: 'guardian',
        maximumHealth: 1600,
        finalHealth: 0,
      },
      {
        speciesKey: 'species.kilnkin',
        displayName: 'Kilnkin',
        behaviorProfileKey: 'striker',
        maximumHealth: 1000,
        finalHealth: 0,
      },
      {
        speciesKey: 'species.orchidwisp',
        displayName: 'Orchidwisp',
        behaviorProfileKey: 'support',
        maximumHealth: 1050,
        finalHealth: 0,
      },
      {
        speciesKey: 'species.tidecoil',
        displayName: 'Tidecoil',
        behaviorProfileKey: 'controller',
        maximumHealth: 1350,
        finalHealth: 0,
      },
    ],
    obstacles: [organicThicket, constructedWall],
    winnerSide: 'alpha',
    reason: 'team_defeated',
    roundsCompleted: 3,
    build: (context) => {
      const [gravemaw, sporehorn, skyribbon, mazeplasmod] = context.alphaIds;
      const [bracketusk, kilnkin, orchidwisp, tidecoil] = context.betaIds;
      const movementWindowId = 'mixed-field:opening';
      context.move(1, gravemaw!, { xMilliTiles: 4300, yMilliTiles: 2500 }, { movementWindowId });
      context.move(1, sporehorn!, { xMilliTiles: 4900, yMilliTiles: 5200 }, { movementWindowId });
      context.move(1, bracketusk!, { xMilliTiles: 9300, yMilliTiles: 2600 }, { movementWindowId });
      context.move(1, tidecoil!, { xMilliTiles: 8800, yMilliTiles: 7600 }, { movementWindowId });
      context.technique(
        1,
        skyribbon!,
        'technique.shared.resonance.harmonic_lattice',
        context.alphaIds,
        {
          utilityScore: 2040,
          spatialProfileKey: 'spatial.party_aura',
          spatial: spatial.partyAura,
        },
      );
      context.alphaIds.forEach((combatantId) => {
        context.barrier(1, combatantId, 'technique.shared.resonance.harmonic_lattice', 0, 220);
      });
      context.technique(1, orchidwisp!, 'technique.orchidwisp.threefold_bloom', context.betaIds, {
        utilityScore: 1990,
        spatialProfileKey: 'spatial.party_aura',
        spatial: spatial.partyAura,
      });
      context.betaIds.forEach((combatantId) => {
        context.status(
          1,
          combatantId,
          'technique.orchidwisp.threefold_bloom',
          'status.underbloom.reciprocal_bloom',
        );
      });
      context.projectile(1, kilnkin!, 'technique.shared.ember.cinder_spit', sporehorn!, {
        targetCombatantId: gravemaw,
        intercepted: true,
        impactPosition: context.position(gravemaw!),
      });
      context.damage(1, kilnkin!, gravemaw!, 'technique.shared.ember.cinder_spit', 1750, 1650, 220);
      context.status(1, gravemaw!, 'technique.shared.ember.cinder_spit', 'status.burning');
      context.technique(1, mazeplasmod!, 'technique.mazeplasmod.memory_trail', context.betaIds, {
        utilityScore: 1870,
        spatialProfileKey: 'spatial.circle_control',
        spatial: spatial.circleControl,
      });
      context.betaIds.forEach((combatantId) => {
        context.status(
          1,
          combatantId,
          'technique.mazeplasmod.memory_trail',
          'status.underbloom.root_bound',
        );
      });
      context.technique(1, tidecoil!, 'technique.shared.current.riptide_arc', [gravemaw!], {
        utilityScore: 1600,
        spatialProfileKey: 'spatial.line_arc',
        spatial: spatial.lineArc,
      });
      context.damage(1, tidecoil!, gravemaw!, 'technique.shared.current.riptide_arc', 1650, 1420);
      context.push('forced_movement_applied', {
        round: 1,
        tick: 27,
        actionId: 'diagnostic:mixed-field-riptide',
        actorId: tidecoil,
        combatantId: gravemaw,
        techniqueKey: 'technique.shared.current.riptide_arc',
        mode: 'pull',
        requestedDistanceMilliTiles: 1800,
        massAdjustedDistanceMilliTiles: 1500,
        combatantMassMilliUnits: 1500,
        actualDistanceMilliTiles: 900,
        from: context.position(gravemaw!),
        to: { xMilliTiles: 7700, yMilliTiles: 5500 },
        blocked: true,
        movementWindowId: null,
      });
      context.push('collision_damage_applied', {
        round: 1,
        tick: 27,
        actionId: 'diagnostic:mixed-field-riptide',
        actorId: tidecoil,
        combatantId: gravemaw,
        techniqueKey: 'technique.shared.current.riptide_arc',
        collisionKind: 'obstacle',
        obstacleId: constructedWall.obstacleId,
        obstacleMaterialClass: 'constructed',
        obstacleMassMilliUnits: 5200,
        combatantMassMilliUnits: 1500,
        requestedDistanceMilliTiles: 1800,
        massAdjustedDistanceMilliTiles: 1500,
        actualDistanceMilliTiles: 900,
        impactDistanceMilliTiles: 650,
        impactPosition: { xMilliTiles: 7700, yMilliTiles: 5500 },
        rawDamage: 340,
        mitigatedDamage: 270,
        barrierAbsorbed: 0,
        healthBefore: 1420,
        healthAfter: 1150,
      });
      context.push('terrain_damaged', {
        round: 1,
        tick: 27,
        actionId: 'diagnostic:mixed-field-riptide',
        actorId: tidecoil,
        techniqueKey: 'technique.shared.current.riptide_arc',
        obstacleId: constructedWall.obstacleId,
        source: 'collision',
        collisionCombatantId: gravemaw,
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
      context.technique(2, sporehorn!, 'technique.sporehorn.bellowsprint', [sporehorn!], {
        utilityScore: 1330,
        spatialProfileKey: 'spatial.party_aura',
        spatial: spatial.partyAura,
      });
      context.status(
        2,
        sporehorn!,
        'technique.sporehorn.bellowsprint',
        'status.underbloom.route_memory',
      );
      context.push('forced_movement_applied', {
        round: 2,
        tick: 37,
        actionId: 'diagnostic:sporehorn-bellowsprint',
        actorId: sporehorn,
        combatantId: sporehorn,
        techniqueKey: 'technique.sporehorn.bellowsprint',
        mode: 'dash',
        requestedDistanceMilliTiles: 1200,
        massAdjustedDistanceMilliTiles: 1200,
        combatantMassMilliUnits: 850,
        actualDistanceMilliTiles: 1200,
        from: context.position(sporehorn!),
        to: { xMilliTiles: 6100, yMilliTiles: 5200 },
        blocked: false,
        movementWindowId: null,
      });
      context.technique(2, bracketusk!, 'technique.bracketusk.shelfguard_ram', [gravemaw!], {
        utilityScore: 1510,
        spatialProfileKey: 'spatial.lunge',
        spatial: spatial.contact,
      });
      context.damage(2, bracketusk!, gravemaw!, 'technique.bracketusk.shelfguard_ram', 1150, 850);
      context.technique(2, gravemaw!, 'technique.shared.stone.faultline_wave', context.betaIds, {
        utilityScore: 2260,
        spatialProfileKey: 'spatial.line_fault',
        spatial: spatial.lineFault,
      });
      context.damage(
        2,
        gravemaw!,
        bracketusk!,
        'technique.shared.stone.faultline_wave',
        1600,
        1220,
      );
      context.damage(2, gravemaw!, kilnkin!, 'technique.shared.stone.faultline_wave', 1000, 650);
      context.damage(2, gravemaw!, orchidwisp!, 'technique.shared.stone.faultline_wave', 1050, 720);
      context.damage(2, gravemaw!, tidecoil!, 'technique.shared.stone.faultline_wave', 1350, 970);
      context.push('terrain_damaged', {
        round: 2,
        tick: 45,
        actionId: 'diagnostic:mixed-field-thicket',
        actorId: gravemaw,
        techniqueKey: 'technique.shared.stone.faultline_wave',
        obstacleId: organicThicket.obstacleId,
        source: 'technique',
        collisionCombatantId: null,
        materialClass: 'organic',
        rawDamage: 720,
        armourAbsorbed: 90,
        resistanceBasisPoints: 0,
        matchedResistanceTags: [],
        resolvedDamage: 630,
        damage: 620,
        durabilityBefore: 620,
        durabilityAfter: 0,
        destroyed: true,
      });
      context.technique(2, skyribbon!, 'technique.shared.gale.crosswind_barrage', context.betaIds, {
        utilityScore: 2110,
        spatialProfileKey: 'spatial.line_barrage',
        spatial: spatial.lineBarrage,
      });
      context.damage(
        2,
        skyribbon!,
        bracketusk!,
        'technique.shared.gale.crosswind_barrage',
        1220,
        840,
      );
      context.damage(2, skyribbon!, kilnkin!, 'technique.shared.gale.crosswind_barrage', 650, 310);
      context.damage(
        2,
        skyribbon!,
        orchidwisp!,
        'technique.shared.gale.crosswind_barrage',
        720,
        390,
      );
      context.damage(2, skyribbon!, tidecoil!, 'technique.shared.gale.crosswind_barrage', 970, 610);
      context.technique(
        3,
        mazeplasmod!,
        'technique.shared.resonance.resonant_wave',
        context.betaIds,
        {
          utilityScore: 2520,
          spatialProfileKey: 'spatial.circle_control',
          spatial: spatial.circleControl,
        },
      );
      context.damage(
        3,
        mazeplasmod!,
        bracketusk!,
        'technique.shared.resonance.resonant_wave',
        840,
        0,
      );
      context.damage(3, mazeplasmod!, kilnkin!, 'technique.shared.resonance.resonant_wave', 310, 0);
      context.damage(
        3,
        mazeplasmod!,
        orchidwisp!,
        'technique.shared.resonance.resonant_wave',
        390,
        0,
      );
      context.damage(
        3,
        mazeplasmod!,
        tidecoil!,
        'technique.shared.resonance.resonant_wave',
        610,
        0,
      );
      context.betaIds.forEach((combatantId) => context.defeat(3, combatantId, 'beta'));
      context.finish();
    },
  }),
]);

export function teamReplayScenario(key: string): TeamReplayScenario {
  return teamReplayScenarios.find((scenario) => scenario.key === key) ?? teamReplayScenarios[0]!;
}
