import type {
  MyTeamBattle,
  MyTeamBattleCombatant,
  MyTeamBattleEvent,
} from '@digital-realms/contracts';
import { describe, expect, it } from 'vitest';

import { buildTeamBattleReplayTimeline } from './team-battle-director';
import { deploymentPointForSlot } from './spatial-battlefield';

const battle: MyTeamBattle = {
  id: 'team-battle:one' as MyTeamBattle['id'],
  mode: 'pvp',
  encounterKey: 'encounter.team_test',
  encounterDisplayName: 'Team test',
  status: 'completed',
  winnerSide: 'alpha',
  reason: 'team_defeated',
  roundsCompleted: 1,
  eventCount: 9,
  randomRollsConsumed: 1,
  alphaController: 'player',
  alphaOwnerId: 'player:alpha',
  betaController: 'player',
  betaOwnerId: 'player:beta',
  alphaCombatantCount: 2,
  betaCombatantCount: 2,
  contentRelease: 'test',
  rulesetVersion: 'test',
  createdAt: '2026-08-02T00:00:00.000Z',
};

const combatants: readonly MyTeamBattleCombatant[] = [
  {
    id: 'combatant-row:a1',
    battleId: battle.id,
    side: 'alpha',
    controller: 'player',
    ownerId: 'player:alpha',
    combatantId: 'alpha:one',
    petId: 'pet:a1' as NonNullable<MyTeamBattleCombatant['petId']>,
    speciesKey: 'species.rotward',
    displayName: 'Rotward',
    ordinal: 0,
    maximumHealth: 100,
    finalHealth: 100,
    finalEnergy: 300,
    finalBarrier: 0,
    defeated: false,
  },
  {
    id: 'combatant-row:a2',
    battleId: battle.id,
    side: 'alpha',
    controller: 'player',
    ownerId: 'player:alpha',
    combatantId: 'alpha:two',
    petId: 'pet:a2' as NonNullable<MyTeamBattleCombatant['petId']>,
    speciesKey: 'species.mosscap',
    displayName: 'Mosscap',
    ordinal: 1,
    maximumHealth: 100,
    finalHealth: 100,
    finalEnergy: 500,
    finalBarrier: 0,
    defeated: false,
  },
  {
    id: 'combatant-row:b1',
    battleId: battle.id,
    side: 'beta',
    controller: 'player',
    ownerId: 'player:beta',
    combatantId: 'beta:one',
    petId: 'pet:b1' as NonNullable<MyTeamBattleCombatant['petId']>,
    speciesKey: 'species.replay_opponent',
    displayName: 'Beta One',
    ordinal: 0,
    maximumHealth: 100,
    finalHealth: 0,
    finalEnergy: 500,
    finalBarrier: 0,
    defeated: true,
  },
  {
    id: 'combatant-row:b2',
    battleId: battle.id,
    side: 'beta',
    controller: 'player',
    ownerId: 'player:beta',
    combatantId: 'beta:two',
    petId: 'pet:b2' as NonNullable<MyTeamBattleCombatant['petId']>,
    speciesKey: 'species.replay_opponent',
    displayName: 'Beta Two',
    ordinal: 1,
    maximumHealth: 100,
    finalHealth: 0,
    finalEnergy: 500,
    finalBarrier: 0,
    defeated: true,
  },
];

function event(
  sequence: number,
  kind: MyTeamBattleEvent['kind'],
  payload: Readonly<Record<string, unknown>>,
): MyTeamBattleEvent {
  return {
    id: `event:${sequence}`,
    battleId: battle.id,
    sequence,
    kind,
    round: typeof payload.round === 'number' ? payload.round : null,
    eventJson: JSON.stringify({ sequence, kind, ...payload }),
    occurredAt: '2026-08-02T00:00:00.000Z',
  };
}

const events: readonly MyTeamBattleEvent[] = [
  event(0, 'battle_started', {
    alphaCombatantIds: ['alpha:one', 'alpha:two'],
    betaCombatantIds: ['beta:one', 'beta:two'],
    alphaTacticKey: 'focus_fire',
    betaTacticKey: 'controlled_advance',
    deployments: [
      { combatantId: 'alpha:one', side: 'alpha', slotKey: 'back_4' },
      { combatantId: 'alpha:two', side: 'alpha', slotKey: 'front_1' },
      { combatantId: 'beta:one', side: 'beta', slotKey: 'front_2' },
      { combatantId: 'beta:two', side: 'beta', slotKey: 'back_3' },
    ],
  }),
  event(1, 'round_started', {
    round: 1,
    actionOrder: ['alpha:one', 'alpha:two', 'beta:one', 'beta:two'],
  }),
  event(2, 'combatant_moved', {
    round: 1,
    combatantId: 'alpha:one',
    techniqueKey: 'technique.shared.body.tail_sweep',
    reason: 'technique_range',
    from: { xMilliTiles: 1450, yMilliTiles: 7800 },
    to: { xMilliTiles: 6500, yMilliTiles: 3350 },
    distanceMilliTiles: 3500,
    durationTicks: 7,
    startedAtTick: 0,
    completedAtTick: 7,
    path: [
      { tick: 6, position: { xMilliTiles: 6000, yMilliTiles: 3350 } },
      { tick: 7, position: { xMilliTiles: 6500, yMilliTiles: 3350 } },
    ],
  }),
  event(3, 'technique_used', {
    round: 1,
    actorId: 'alpha:one',
    techniqueKey: 'technique.shared.body.tail_sweep',
    targetIds: ['beta:one', 'beta:two'],
    energyBefore: 500,
    energyAfter: 300,
    spatialProfileKey: 'spatial.cone_close',
    spatial: {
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
    },
    primaryTargetId: 'beta:one',
    aimPosition: { xMilliTiles: 8000, yMilliTiles: 3350 },
    castStartedAtTick: 7,
    impactTick: 11,
    recoveryCompletedAtTick: 21,
  }),
  event(4, 'target_roll', {
    round: 1,
    actorId: 'alpha:one',
    targetId: 'beta:one',
    techniqueKey: 'technique.tail_sweep',
    accuracyBasisPoints: 10000,
    roll: 1,
    hit: true,
  }),
  event(5, 'damage_applied', {
    round: 1,
    sourceCombatantId: 'alpha:one',
    targetCombatantId: 'beta:one',
    techniqueKey: 'technique.tail_sweep',
    rawDamage: 100,
    mitigatedDamage: 100,
    barrierAbsorbed: 0,
    healthBefore: 100,
    healthAfter: 0,
  }),
  event(6, 'combatant_defeated', { round: 1, combatantId: 'beta:one', side: 'beta' }),
  event(7, 'combatant_defeated', { round: 1, combatantId: 'beta:two', side: 'beta' }),
  event(8, 'battle_finished', { round: 1, winnerSide: 'alpha', reason: 'team_defeated' }),
];

describe('team battle director', () => {
  it('renders projectile launch and intercepted travel as authoritative replay beats', () => {
    const projectileEvents: readonly MyTeamBattleEvent[] = [
      events[0]!,
      events[1]!,
      event(2, 'cast_started', {
        round: 1,
        actionId: 'action:projectile',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.ember.cinder_spit',
        targetIds: ['beta:two'],
        primaryTargetId: 'beta:two',
        aimPosition: { xMilliTiles: 9550, yMilliTiles: 5650 },
        energyBefore: 500,
        energyAfter: 360,
        spatialProfileKey: 'spatial.ranged_fast',
        spatial: {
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
        },
        startedAtTick: 5,
        launchTick: 9,
        impactTick: 12,
        recoveryCompletedAtTick: 20,
      }),
      event(3, 'projectile_launched', {
        round: 1,
        projectileId: 'projectile:one',
        actionId: 'action:projectile',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.ember.cinder_spit',
        intendedTargetId: 'beta:two',
        origin: { xMilliTiles: 6000, yMilliTiles: 5650 },
        destination: { xMilliTiles: 9550, yMilliTiles: 5650 },
        launchedAtTick: 9,
        expectedImpactTick: 12,
        speedMilliTilesPerTick: 1400,
        radiusMilliTiles: 250,
        collisionMode: 'first_enemy',
      }),
      event(4, 'combatant_moved', {
        round: 2,
        combatantId: 'beta:one',
        techniqueKey: 'technique.shared.body.tail_sweep',
        reason: 'technique_range',
        from: { xMilliTiles: 8000, yMilliTiles: 3350 },
        to: { xMilliTiles: 8150, yMilliTiles: 5650 },
        distanceMilliTiles: 2305,
        durationTicks: 3,
        startedAtTick: 8,
        completedAtTick: 11,
        movementWindowId: 'movement:round:2',
        reservationPriority: 0,
        path: [
          { tick: 9, position: { xMilliTiles: 8050, yMilliTiles: 4100 } },
          { tick: 10, position: { xMilliTiles: 8100, yMilliTiles: 4900 } },
          { tick: 11, position: { xMilliTiles: 8150, yMilliTiles: 5650 } },
        ],
      }),
      event(5, 'projectile_travelled', {
        round: 1,
        projectileId: 'projectile:one',
        actionId: 'action:projectile',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.ember.cinder_spit',
        startedAtTick: 9,
        completedAtTick: 11,
        path: [
          { tick: 10, position: { xMilliTiles: 7200, yMilliTiles: 5650 } },
          { tick: 11, position: { xMilliTiles: 8150, yMilliTiles: 5650 } },
        ],
      }),
      event(6, 'projectile_collided', {
        round: 1,
        projectileId: 'projectile:one',
        actionId: 'action:projectile',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.ember.cinder_spit',
        tick: 11,
        position: { xMilliTiles: 8150, yMilliTiles: 5650 },
        intendedTargetId: 'beta:two',
        targetCombatantId: 'beta:one',
        intercepted: true,
      }),
      event(7, 'projectile_impacted', {
        round: 1,
        projectileId: 'projectile:one',
        actionId: 'action:projectile',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.ember.cinder_spit',
        tick: 11,
        position: { xMilliTiles: 8150, yMilliTiles: 5650 },
        targetCombatantId: 'beta:one',
      }),
      event(8, 'technique_used', {
        round: 1,
        actionId: 'action:projectile',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.ember.cinder_spit',
        targetIds: ['beta:one'],
        energyBefore: 500,
        energyAfter: 360,
        spatialProfileKey: 'spatial.ranged_fast',
        spatial: {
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
        },
        primaryTargetId: 'beta:one',
        aimPosition: { xMilliTiles: 8150, yMilliTiles: 5650 },
        castStartedAtTick: 5,
        launchTick: 9,
        impactTick: 11,
        recoveryCompletedAtTick: 19,
      }),
      event(9, 'battle_finished', {
        round: 1,
        winnerSide: null,
        reason: 'maximum_rounds',
      }),
    ];

    const timeline = buildTeamBattleReplayTimeline(battle, combatants, projectileEvents, 'alpha');
    const projectileBeats = timeline.beats.filter((beat) => beat.kind === 'projectile');
    const simultaneous = timeline.beats.find((beat) => beat.kind === 'simultaneous');
    const cast = timeline.beats.find((beat) => beat.kind === 'cast');

    expect(cast?.durationMs).toBe(500);
    expect(projectileBeats).toHaveLength(1);
    expect(simultaneous).toMatchObject({
      tick: 11,
      actorIds: ['beta:one', 'alpha:one'],
      movingActorIds: ['beta:one'],
      targetIds: ['beta:one'],
      projectiles: [
        {
          projectileId: 'projectile:one',
          intendedTargetId: 'beta:two',
          launchedAtTick: 9,
          impactTick: 11,
        },
      ],
    });
    expect(projectileBeats[0]).toMatchObject({
      targetIds: ['beta:two'],
      projectile: {
        impactPosition: { x: 9.55, y: 5.65 },
        targetCombatantId: null,
        intercepted: false,
      },
    });
    expect(simultaneous?.projectiles?.[0]).toMatchObject({
      impactPosition: { x: 8.15, y: 5.65 },
      targetCombatantId: 'beta:one',
      intercepted: true,
    });
    expect(simultaneous?.narration).toContain('during concurrent movement');
    expect(
      simultaneous?.stateAfter.combatants.find((combatant) => combatant.combatantId === 'beta:one')
        ?.presentationPosition,
    ).toEqual({ x: 8.15, y: 5.65 });
    expect(simultaneous?.actions?.[0]).toMatchObject({
      launchTick: 9,
      impactTick: 11,
      primaryTargetId: 'beta:one',
    });
  });

  it('restores static obstacles and narrates a projectile stopped by terrain', () => {
    const terrainEvents: readonly MyTeamBattleEvent[] = [
      event(0, 'battle_started', {
        alphaCombatantIds: ['alpha:one', 'alpha:two'],
        betaCombatantIds: ['beta:one', 'beta:two'],
        alphaTacticKey: 'focus_fire',
        betaTacticKey: 'controlled_advance',
        deployments: [
          { combatantId: 'alpha:one', side: 'alpha', slotKey: 'back_4' },
          { combatantId: 'alpha:two', side: 'alpha', slotKey: 'front_1' },
          { combatantId: 'beta:one', side: 'beta', slotKey: 'front_2' },
          { combatantId: 'beta:two', side: 'beta', slotKey: 'back_3' },
        ],
        obstacles: [
          {
            obstacleId: 'obstacle.test.basalt_column',
            center: { xMilliTiles: 6000, yMilliTiles: 4500 },
            radiusMilliTiles: 800,
            blocksMovement: true,
            blocksLineOfSight: true,
            blocksProjectiles: true,
          },
        ],
      }),
      event(1, 'round_started', {
        round: 1,
        actionOrder: ['alpha:one', 'alpha:two', 'beta:one', 'beta:two'],
      }),
      event(2, 'projectile_launched', {
        round: 1,
        projectileId: 'projectile:terrain',
        actionId: 'action:terrain',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.ember.cinder_spit',
        intendedTargetId: 'beta:one',
        origin: { xMilliTiles: 3000, yMilliTiles: 4500 },
        destination: { xMilliTiles: 8000, yMilliTiles: 4500 },
        launchedAtTick: 4,
        expectedImpactTick: 8,
        speedMilliTilesPerTick: 1400,
        radiusMilliTiles: 250,
        collisionMode: 'first_enemy',
      }),
      event(3, 'projectile_travelled', {
        round: 1,
        projectileId: 'projectile:terrain',
        actionId: 'action:terrain',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.ember.cinder_spit',
        startedAtTick: 4,
        completedAtTick: 6,
        path: [{ tick: 6, position: { xMilliTiles: 4950, yMilliTiles: 4500 } }],
      }),
      event(4, 'projectile_collided', {
        round: 1,
        projectileId: 'projectile:terrain',
        actionId: 'action:terrain',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.ember.cinder_spit',
        tick: 6,
        position: { xMilliTiles: 4950, yMilliTiles: 4500 },
        intendedTargetId: 'beta:one',
        targetCombatantId: null,
        obstacleId: 'obstacle.test.basalt_column',
        intercepted: false,
      }),
      event(5, 'projectile_impacted', {
        round: 1,
        projectileId: 'projectile:terrain',
        actionId: 'action:terrain',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.ember.cinder_spit',
        tick: 6,
        position: { xMilliTiles: 4950, yMilliTiles: 4500 },
        targetCombatantId: null,
        obstacleId: 'obstacle.test.basalt_column',
      }),
      event(6, 'battle_finished', {
        round: 1,
        winnerSide: null,
        reason: 'maximum_rounds',
      }),
    ];

    const timeline = buildTeamBattleReplayTimeline(battle, combatants, terrainEvents, 'alpha');
    const impact = timeline.beats.find(
      (beat) => beat.kind === 'projectile' && beat.projectile?.obstacleId !== null,
    );

    expect(timeline.obstacles).toEqual([
      {
        obstacleId: 'obstacle.test.basalt_column',
        center: { x: 6, y: 4.5 },
        radius: 0.8,
        blocksMovement: true,
        blocksLineOfSight: true,
        blocksProjectiles: true,
        maximumDurability: null,
        durability: null,
        effectRadius: null,
        fieldEffectTarget: null,
        periodicDamage: 0,
        periodicHealing: 0,
        movementSpeedBasisPoints: 10000,
        materialClass: null,
        armourClass: null,
        massMilliUnits: null,
        resistanceTags: [],
        damageImmunityCapabilities: [],
        movementAffinityCapabilities: [],
        movementAffinitySpeedBasisPoints: 10000,
      },
    ]);
    expect(impact?.projectile).toMatchObject({
      obstacleId: 'obstacle.test.basalt_column',
      impactPosition: { x: 4.95, y: 4.5 },
      targetCombatantId: null,
    });
    expect(impact?.narration).toContain('strikes battlefield terrain');
  });

  it('adds and removes dynamic terrain in the authoritative replay state', () => {
    const dynamicTerrainEvents: readonly MyTeamBattleEvent[] = [
      event(0, 'battle_started', {
        alphaCombatantIds: ['alpha:one', 'alpha:two'],
        betaCombatantIds: ['beta:one', 'beta:two'],
        alphaTacticKey: 'focus_fire',
        betaTacticKey: 'controlled_advance',
        deployments: [
          { combatantId: 'alpha:one', side: 'alpha', slotKey: 'back_4' },
          { combatantId: 'alpha:two', side: 'alpha', slotKey: 'front_1' },
          { combatantId: 'beta:one', side: 'beta', slotKey: 'front_2' },
          { combatantId: 'beta:two', side: 'beta', slotKey: 'back_3' },
        ],
        obstacles: [],
      }),
      event(1, 'round_started', {
        round: 1,
        actionOrder: ['alpha:one', 'alpha:two', 'beta:one', 'beta:two'],
      }),
      event(2, 'terrain_created', {
        round: 1,
        tick: 6,
        actionId: 'action:terrain:create',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.stone.unstable_ground',
        fieldKey: 'field.unstable_ground',
        expiresAfterRound: 2,
        change: 'created',
        obstacle: {
          obstacleId: 'action:terrain:create:terrain:00',
          center: { xMilliTiles: 6000, yMilliTiles: 4500 },
          radiusMilliTiles: 900,
          blocksMovement: true,
          blocksLineOfSight: true,
          blocksProjectiles: true,
          maximumDurability: 1200,
          durability: 1200,
          sourceSide: 'alpha',
          effectRadiusMilliTiles: 2200,
          fieldEffectTarget: 'all',
          periodicDamage: 0,
          periodicHealing: 0,
          movementSpeedBasisPoints: 7000,
          materialClass: 'mineral',
          armourClass: 'reinforced',
          massMilliUnits: 1800,
          resistanceTags: ['structural.piercing'],
        },
      }),
      event(3, 'terrain_removed', {
        round: 2,
        tick: 18,
        actionId: null,
        actorId: null,
        techniqueKey: null,
        fieldKey: 'field.unstable_ground',
        obstacleId: 'action:terrain:create:terrain:00',
        reason: 'expired',
      }),
      event(4, 'battle_finished', {
        round: 2,
        winnerSide: null,
        reason: 'maximum_rounds',
      }),
    ];

    const timeline = buildTeamBattleReplayTimeline(
      battle,
      combatants,
      dynamicTerrainEvents,
      'alpha',
    );
    const terrainBeats = timeline.beats.filter((beat) => beat.kind === 'terrain');

    expect(terrainBeats).toHaveLength(2);
    expect(terrainBeats[0]?.stateBefore.obstacles).toEqual([]);
    expect(terrainBeats[0]?.stateAfter.obstacles).toEqual([
      {
        obstacleId: 'action:terrain:create:terrain:00',
        center: { x: 6, y: 4.5 },
        radius: 0.9,
        blocksMovement: true,
        blocksLineOfSight: true,
        blocksProjectiles: true,
        maximumDurability: 1200,
        durability: 1200,
        effectRadius: 2.2,
        fieldEffectTarget: 'all',
        periodicDamage: 0,
        periodicHealing: 0,
        movementSpeedBasisPoints: 7000,
        materialClass: 'mineral',
        armourClass: 'reinforced',
        massMilliUnits: 1800,
        resistanceTags: ['structural.piercing'],
        damageImmunityCapabilities: [],
        movementAffinityCapabilities: [],
        movementAffinitySpeedBasisPoints: 10000,
      },
    ]);
    expect(terrainBeats[0]?.narration).toContain('changes the battlefield');
    expect(terrainBeats[1]?.stateBefore.obstacles).toHaveLength(1);
    expect(terrainBeats[1]?.stateAfter.obstacles).toEqual([]);
    expect(terrainBeats[1]?.narration).toContain('expires');
  });

  it('applies periodic field damage as a dedicated replay beat', () => {
    const obstacleId = 'action:field:damage:terrain:00';
    const fieldEvents: readonly MyTeamBattleEvent[] = [
      event(0, 'battle_started', {
        alphaCombatantIds: ['alpha:one', 'alpha:two'],
        betaCombatantIds: ['beta:one', 'beta:two'],
        alphaTacticKey: 'focus_fire',
        betaTacticKey: 'controlled_advance',
        deployments: [],
        obstacles: [],
      }),
      event(1, 'terrain_created', {
        round: 1,
        tick: 4,
        actionId: 'action:field:damage',
        actorId: 'alpha:one',
        techniqueKey: 'technique.test.damaging_field',
        fieldKey: 'field.test.damaging_ground',
        expiresAfterRound: 2,
        change: 'created',
        obstacle: {
          obstacleId,
          center: { xMilliTiles: 6000, yMilliTiles: 4500 },
          radiusMilliTiles: 700,
          blocksMovement: true,
          blocksLineOfSight: true,
          blocksProjectiles: true,
          maximumDurability: 1000,
          durability: 1000,
          sourceSide: 'alpha',
          effectRadiusMilliTiles: 2400,
          fieldEffectTarget: 'enemies',
          periodicDamage: 40,
          periodicHealing: 0,
          movementSpeedBasisPoints: 8000,
        },
      }),
      event(2, 'field_effect_applied', {
        round: 1,
        tick: 12,
        obstacleId,
        fieldKey: 'field.test.damaging_ground',
        sourceActorId: 'alpha:one',
        targetCombatantId: 'beta:one',
        effect: 'damage',
        rawAmount: 40,
        fieldResistanceBasisPoints: 2500,
        capabilityImmunityApplied: false,
        matchedImmunityCapability: null,
        resistedAmount: 10,
        resolvedAmount: 30,
        barrierAbsorbed: 10,
        healthBefore: 100,
        healthAfter: 80,
      }),
      event(3, 'battle_finished', {
        round: 1,
        winnerSide: 'alpha',
        reason: 'maximum_rounds',
      }),
    ];

    const timeline = buildTeamBattleReplayTimeline(battle, combatants, fieldEvents, 'alpha');
    const fieldBeat = timeline.beats.find((beat) => beat.kind === 'field');

    expect(fieldBeat?.targetIds).toEqual(['beta:one']);
    expect(
      fieldBeat?.stateBefore.combatants.find((entry) => entry.combatantId === 'beta:one')?.health,
    ).toBe(100);
    expect(
      fieldBeat?.stateAfter.combatants.find((entry) => entry.combatantId === 'beta:one')?.health,
    ).toBe(80);
    expect(fieldBeat?.narration).toContain('20 field damage');
    expect(fieldBeat?.narration).toContain('10 is resisted');
    expect(fieldBeat?.narration).toContain('10 is absorbed by Barrier');
    expect(fieldBeat?.stateAfter.obstacles[0]).toMatchObject({
      effectRadius: 2.4,
      fieldEffectTarget: 'enemies',
      periodicDamage: 40,
      movementSpeedBasisPoints: 8000,
    });
    expect(timeline.analysis.reasons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ title: 'Team damage', evidence: '20 dealt vs 0 received' }),
      ]),
    );
  });

  it('narrates capability-based field immunity without changing health or barrier', () => {
    const immunityEvents: readonly MyTeamBattleEvent[] = [
      event(0, 'battle_started', {
        alphaCombatantIds: ['alpha:one', 'alpha:two'],
        betaCombatantIds: ['beta:one', 'beta:two'],
        alphaTacticKey: 'focus_fire',
        betaTacticKey: 'controlled_advance',
        deployments: [],
        obstacles: [],
      }),
      event(1, 'field_effect_applied', {
        round: 1,
        tick: 12,
        obstacleId: 'action:field:immune:terrain:00',
        fieldKey: 'field.wildfire',
        sourceActorId: 'alpha:one',
        targetCombatantId: 'beta:one',
        effect: 'damage',
        rawAmount: 80,
        fieldResistanceBasisPoints: 10000,
        capabilityImmunityApplied: true,
        matchedImmunityCapability: 'heat_resistance',
        resistedAmount: 80,
        resolvedAmount: 0,
        barrierAbsorbed: 0,
        healthBefore: 100,
        healthAfter: 100,
      }),
      event(2, 'battle_finished', {
        round: 1,
        winnerSide: null,
        reason: 'maximum_rounds',
      }),
    ];

    const timeline = buildTeamBattleReplayTimeline(battle, combatants, immunityEvents, 'alpha');
    const fieldBeat = timeline.beats.find((beat) => beat.kind === 'field');

    expect(fieldBeat?.narration).toContain('is immune');
    expect(fieldBeat?.narration).toContain('Heat Resistance');
    expect(
      fieldBeat?.stateAfter.combatants.find((entry) => entry.combatantId === 'beta:one')?.health,
    ).toBe(100);
  });

  it('reconstructs terrain repair and reinforcement as authoritative terrain beats', () => {
    const obstacleId = 'action:terrain:support:terrain:00';
    const terrainSupportEvents: readonly MyTeamBattleEvent[] = [
      event(0, 'battle_started', {
        alphaCombatantIds: ['alpha:one', 'alpha:two'],
        betaCombatantIds: ['beta:one', 'beta:two'],
        alphaTacticKey: 'focus_fire',
        betaTacticKey: 'controlled_advance',
        deployments: [],
        obstacles: [],
      }),
      event(1, 'terrain_created', {
        round: 1,
        tick: 2,
        actionId: 'action:terrain:support',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.stone.unstable_ground',
        fieldKey: 'field.unstable_ground',
        expiresAfterRound: 3,
        change: 'created',
        obstacle: {
          obstacleId,
          center: { xMilliTiles: 6000, yMilliTiles: 4500 },
          radiusMilliTiles: 900,
          blocksMovement: true,
          blocksLineOfSight: true,
          blocksProjectiles: true,
          maximumDurability: 1200,
          durability: 700,
          materialClass: 'mineral',
          armourClass: 'fragile',
          massMilliUnits: 1800,
          resistanceTags: [],
        },
      }),
      event(2, 'terrain_repaired', {
        round: 1,
        tick: 5,
        actionId: 'action:terrain:repair',
        actorId: 'alpha:two',
        techniqueKey: 'technique.shared.current.cooling_mist',
        obstacleId,
        fieldKey: 'field.unstable_ground',
        requestedAmount: 300,
        materialClass: 'mineral',
        materialEfficiencyBasisPoints: 8000,
        materialAmountLimit: 300,
        effectiveAmount: 240,
        repairedAmount: 240,
        durabilityBefore: 700,
        durabilityAfter: 940,
        maximumDurability: 1200,
      }),
      event(3, 'terrain_reinforced', {
        round: 1,
        tick: 8,
        actionId: 'action:terrain:reinforce',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.resonance.harmonic_lattice',
        obstacleId,
        fieldKey: 'field.unstable_ground',
        requestedAmount: 400,
        materialClass: 'mineral',
        materialEfficiencyBasisPoints: 8000,
        materialAmountLimit: 300,
        effectiveAmount: 300,
        maximumDurabilityLimit: 10000,
        armourClassLimit: 'fortified',
        addedDurability: 300,
        durabilityBefore: 940,
        durabilityAfter: 1240,
        maximumDurabilityBefore: 1200,
        maximumDurabilityAfter: 1500,
        armourClassBefore: 'fragile',
        armourClassAfter: 'standard',
        armourStepsApplied: 1,
      }),
      event(4, 'battle_finished', {
        round: 1,
        winnerSide: null,
        reason: 'maximum_rounds',
      }),
    ];

    const timeline = buildTeamBattleReplayTimeline(
      battle,
      combatants,
      terrainSupportEvents,
      'alpha',
    );
    const terrainBeats = timeline.beats.filter((beat) => beat.kind === 'terrain');

    expect(terrainBeats).toHaveLength(3);
    expect(terrainBeats[1]?.stateBefore.obstacles[0]).toMatchObject({ durability: 700 });
    expect(terrainBeats[1]?.stateAfter.obstacles[0]).toMatchObject({ durability: 940 });
    expect(terrainBeats[1]?.narration).toContain('restores 240 durability');
    expect(terrainBeats[1]?.narration).toContain('240 effective from 300 requested');
    expect(terrainBeats[2]?.stateAfter.obstacles[0]).toMatchObject({
      durability: 1240,
      maximumDurability: 1500,
      armourClass: 'standard',
    });
    expect(terrainBeats[2]?.narration).toContain('gains 300 maximum durability');
    expect(terrainBeats[2]?.narration).toContain('300 effective from 400 requested');
    expect(terrainBeats[2]?.narration).toContain('fragile to standard');
  });

  it('tracks obstacle durability through structural damage and collapse', () => {
    const obstacleId = 'action:terrain:durability:terrain:00';
    const durabilityEvents: readonly MyTeamBattleEvent[] = [
      event(0, 'battle_started', {
        alphaCombatantIds: ['alpha:one', 'alpha:two'],
        betaCombatantIds: ['beta:one', 'beta:two'],
        alphaTacticKey: 'focus_fire',
        betaTacticKey: 'controlled_advance',
        deployments: [],
        obstacles: [],
      }),
      event(1, 'terrain_created', {
        round: 1,
        tick: 2,
        actionId: 'action:terrain:durability',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.stone.unstable_ground',
        fieldKey: 'field.unstable_ground',
        expiresAfterRound: 3,
        change: 'created',
        obstacle: {
          obstacleId,
          center: { xMilliTiles: 6000, yMilliTiles: 4500 },
          radiusMilliTiles: 900,
          blocksMovement: true,
          blocksLineOfSight: true,
          blocksProjectiles: true,
          maximumDurability: 1200,
          durability: 1200,
          materialClass: 'mineral',
          armourClass: 'reinforced',
          massMilliUnits: 1800,
          resistanceTags: ['structural.seismic'],
        },
      }),
      event(2, 'terrain_damaged', {
        round: 1,
        tick: 7,
        actionId: 'action:terrain:damage:one',
        actorId: 'beta:one',
        techniqueKey: 'technique.shared.stone.faultline_wave',
        obstacleId,
        rawDamage: 700,
        armourAbsorbed: 75,
        resistanceBasisPoints: 8000,
        matchedResistanceTags: ['structural.seismic'],
        resolvedDamage: 500,
        damage: 500,
        durabilityBefore: 1200,
        durabilityAfter: 700,
        destroyed: false,
      }),
      event(3, 'terrain_damaged', {
        round: 2,
        tick: 16,
        actionId: 'action:terrain:damage:two',
        actorId: 'beta:one',
        techniqueKey: 'technique.shared.stone.faultline_wave',
        obstacleId,
        rawDamage: 1000,
        armourAbsorbed: 125,
        resistanceBasisPoints: 8000,
        matchedResistanceTags: ['structural.seismic'],
        resolvedDamage: 700,
        damage: 700,
        durabilityBefore: 700,
        durabilityAfter: 0,
        destroyed: true,
      }),
      event(4, 'terrain_removed', {
        round: 2,
        tick: 16,
        actionId: 'action:terrain:damage:two',
        actorId: 'beta:one',
        techniqueKey: 'technique.shared.stone.faultline_wave',
        fieldKey: 'field.unstable_ground',
        obstacleId,
        reason: 'destroyed_by_damage',
      }),
      event(5, 'battle_finished', {
        round: 2,
        winnerSide: null,
        reason: 'maximum_rounds',
      }),
    ];

    const timeline = buildTeamBattleReplayTimeline(battle, combatants, durabilityEvents, 'alpha');
    const terrainBeats = timeline.beats.filter((beat) => beat.kind === 'terrain');

    expect(terrainBeats).toHaveLength(4);
    expect(terrainBeats[1]?.stateBefore.obstacles[0]).toMatchObject({ durability: 1200 });
    expect(terrainBeats[1]?.stateAfter.obstacles[0]).toMatchObject({ durability: 700 });
    expect(terrainBeats[1]?.narration).toContain('remains at 700 durability');
    expect(terrainBeats[1]?.narration).toContain('75 blocked by armour');
    expect(terrainBeats[1]?.narration).toContain('20% resisted');
    expect(terrainBeats[2]?.stateAfter.obstacles[0]).toMatchObject({ durability: 0 });
    expect(terrainBeats[2]?.narration).toContain('begins to collapse');
    expect(terrainBeats[3]?.stateAfter.obstacles).toEqual([]);
    expect(terrainBeats[3]?.narration).toContain('destroyed');
  });

  it('truncates a planned movement beat at the authoritative interruption point', () => {
    const interruptedMovementEvents: readonly MyTeamBattleEvent[] = [
      events[0]!,
      events[1]!,
      event(2, 'combatant_moved', {
        round: 1,
        combatantId: 'beta:one',
        techniqueKey: 'technique.shared.body.tail_sweep',
        reason: 'technique_range',
        from: { xMilliTiles: 8000, yMilliTiles: 3350 },
        to: { xMilliTiles: 5000, yMilliTiles: 5650 },
        distanceMilliTiles: 3780,
        durationTicks: 5,
        startedAtTick: 4,
        completedAtTick: 9,
        movementWindowId: 'movement:interrupted',
        reservationPriority: 0,
        path: [
          { tick: 5, position: { xMilliTiles: 7400, yMilliTiles: 3810 } },
          { tick: 6, position: { xMilliTiles: 6800, yMilliTiles: 4270 } },
          { tick: 7, position: { xMilliTiles: 6200, yMilliTiles: 4730 } },
          { tick: 8, position: { xMilliTiles: 5600, yMilliTiles: 5190 } },
          { tick: 9, position: { xMilliTiles: 5000, yMilliTiles: 5650 } },
        ],
      }),
      event(3, 'movement_interrupted', {
        round: 1,
        combatantId: 'beta:one',
        techniqueKey: 'technique.shared.body.tail_sweep',
        movementWindowId: 'movement:interrupted',
        interruptedAtTick: 7,
        reason: 'defeated',
        sourceCombatantId: 'alpha:one',
        statusKey: null,
        position: { xMilliTiles: 6200, yMilliTiles: 4730 },
        plannedDestination: { xMilliTiles: 5000, yMilliTiles: 5650 },
        plannedCompletedAtTick: 9,
        actualDistanceMilliTiles: 2268,
        path: [
          { tick: 5, position: { xMilliTiles: 7400, yMilliTiles: 3810 } },
          { tick: 6, position: { xMilliTiles: 6800, yMilliTiles: 4270 } },
          { tick: 7, position: { xMilliTiles: 6200, yMilliTiles: 4730 } },
        ],
      }),
      event(4, 'combatant_defeated', {
        round: 1,
        combatantId: 'beta:one',
        side: 'beta',
      }),
      event(5, 'battle_finished', {
        round: 1,
        winnerSide: null,
        reason: 'maximum_rounds',
      }),
    ];

    const timeline = buildTeamBattleReplayTimeline(
      battle,
      combatants,
      interruptedMovementEvents,
      'alpha',
    );
    const movement = timeline.beats.find((beat) => beat.kind === 'move');

    expect(movement?.narration).toContain('stopped before reaching the destination');
    expect(
      movement?.stateAfter.combatants.find((combatant) => combatant.combatantId === 'beta:one')
        ?.presentationPosition,
    ).toEqual({ x: 6.2, y: 4.73 });
    expect(movement?.rawEvents[0]).toMatchObject({
      movementInterrupted: true,
      completedAtTick: 7,
      durationTicks: 3,
      distanceMilliTiles: 2268,
    });
    expect(timeline.beats.filter((beat) => beat.kind === 'move')).toHaveLength(1);
  });

  it('folds a later occupancy replan into the original concurrent movement beat', () => {
    const replannedMovementEvents: readonly MyTeamBattleEvent[] = [
      events[0]!,
      events[1]!,
      event(2, 'combatant_moved', {
        round: 1,
        combatantId: 'beta:one',
        techniqueKey: 'technique.shared.body.tail_sweep',
        reason: 'technique_range',
        from: { xMilliTiles: 8000, yMilliTiles: 3350 },
        to: { xMilliTiles: 6200, yMilliTiles: 4730 },
        distanceMilliTiles: 2268,
        durationTicks: 3,
        startedAtTick: 4,
        completedAtTick: 7,
        movementWindowId: 'movement:replanned',
        reservationPriority: 0,
        path: [
          { tick: 5, position: { xMilliTiles: 7400, yMilliTiles: 3810 } },
          { tick: 6, position: { xMilliTiles: 6800, yMilliTiles: 4270 } },
          { tick: 7, position: { xMilliTiles: 6200, yMilliTiles: 4730 } },
        ],
      }),
      event(3, 'combatant_moved', {
        round: 1,
        combatantId: 'beta:two',
        techniqueKey: 'technique.shared.body.tail_sweep',
        reason: 'technique_range',
        from: { xMilliTiles: 9550, yMilliTiles: 5650 },
        to: { xMilliTiles: 4900, yMilliTiles: 4650 },
        distanceMilliTiles: 8500,
        durationTicks: 10,
        startedAtTick: 4,
        completedAtTick: 14,
        movementWindowId: 'movement:replanned',
        reservationPriority: 1,
        path: [
          { tick: 5, position: { xMilliTiles: 8700, yMilliTiles: 5650 } },
          { tick: 6, position: { xMilliTiles: 7850, yMilliTiles: 5650 } },
          { tick: 7, position: { xMilliTiles: 7000, yMilliTiles: 5650 } },
          { tick: 8, position: { xMilliTiles: 6500, yMilliTiles: 5200 } },
          { tick: 9, position: { xMilliTiles: 6100, yMilliTiles: 4800 } },
          { tick: 10, position: { xMilliTiles: 5700, yMilliTiles: 4500 } },
          { tick: 11, position: { xMilliTiles: 5400, yMilliTiles: 4700 } },
          { tick: 12, position: { xMilliTiles: 5200, yMilliTiles: 4500 } },
          { tick: 13, position: { xMilliTiles: 5000, yMilliTiles: 4700 } },
          { tick: 14, position: { xMilliTiles: 4900, yMilliTiles: 4650 } },
        ],
      }),
      event(4, 'movement_interrupted', {
        round: 1,
        combatantId: 'beta:one',
        techniqueKey: 'technique.shared.body.tail_sweep',
        movementWindowId: 'movement:replanned',
        interruptedAtTick: 7,
        reason: 'defeated',
        sourceCombatantId: 'alpha:one',
        statusKey: null,
        position: { xMilliTiles: 6200, yMilliTiles: 4730 },
        plannedDestination: { xMilliTiles: 6200, yMilliTiles: 4730 },
        plannedCompletedAtTick: 7,
        actualDistanceMilliTiles: 2268,
        path: [
          { tick: 5, position: { xMilliTiles: 7400, yMilliTiles: 3810 } },
          { tick: 6, position: { xMilliTiles: 6800, yMilliTiles: 4270 } },
          { tick: 7, position: { xMilliTiles: 6200, yMilliTiles: 4730 } },
        ],
      }),
      event(5, 'movement_replanned', {
        round: 1,
        combatantId: 'beta:two',
        techniqueKey: 'technique.shared.body.tail_sweep',
        movementWindowId: 'movement:replanned',
        replannedAtTick: 7,
        reason: 'occupancy_changed',
        sourceCombatantId: 'beta:one',
        sourceReason: 'defeated',
        sourceStatusKey: null,
        previousDestination: { xMilliTiles: 4900, yMilliTiles: 4650 },
        previousCompletedAtTick: 14,
        newDestination: { xMilliTiles: 4450, yMilliTiles: 5650 },
        newCompletedAtTick: 10,
        distanceMilliTiles: 5100,
        durationTicks: 6,
        path: [
          { tick: 5, position: { xMilliTiles: 8700, yMilliTiles: 5650 } },
          { tick: 6, position: { xMilliTiles: 7850, yMilliTiles: 5650 } },
          { tick: 7, position: { xMilliTiles: 7000, yMilliTiles: 5650 } },
          { tick: 8, position: { xMilliTiles: 6150, yMilliTiles: 5650 } },
          { tick: 9, position: { xMilliTiles: 5300, yMilliTiles: 5650 } },
          { tick: 10, position: { xMilliTiles: 4450, yMilliTiles: 5650 } },
        ],
      }),
      event(6, 'combatant_defeated', {
        round: 1,
        combatantId: 'beta:one',
        side: 'beta',
      }),
      event(7, 'battle_finished', {
        round: 1,
        winnerSide: null,
        reason: 'maximum_rounds',
      }),
    ];

    const timeline = buildTeamBattleReplayTimeline(
      battle,
      combatants,
      replannedMovementEvents,
      'alpha',
    );
    const movement = timeline.beats.find((beat) => beat.kind === 'move');
    const followerEvent = movement?.rawEvents.find((event) => event.combatantId === 'beta:two');

    expect(timeline.beats.filter((beat) => beat.kind === 'move')).toHaveLength(1);
    expect(followerEvent).toMatchObject({
      movementReplanned: true,
      completedAtTick: 10,
      durationTicks: 6,
      distanceMilliTiles: 5100,
      to: { xMilliTiles: 4450, yMilliTiles: 5650 },
    });
    expect(
      movement?.stateAfter.combatants.find((combatant) => combatant.combatantId === 'beta:two')
        ?.presentationPosition,
    ).toEqual({ x: 4.45, y: 5.65 });
  });

  it('renders forced displacement as a separate movement beat', () => {
    const forcedMovementEvents: readonly MyTeamBattleEvent[] = [
      events[0]!,
      events[1]!,
      event(2, 'forced_movement_applied', {
        round: 1,
        actionId: 'action:push',
        actorId: 'alpha:one',
        combatantId: 'beta:one',
        techniqueKey: 'technique.shared.body.tail_sweep',
        tick: 7,
        mode: 'push',
        requestedDistanceMilliTiles: 700,
        massAdjustedDistanceMilliTiles: 700,
        combatantMassMilliUnits: 1000,
        actualDistanceMilliTiles: 700,
        from: { xMilliTiles: 8000, yMilliTiles: 3350 },
        to: { xMilliTiles: 8700, yMilliTiles: 3350 },
        blocked: false,
        movementWindowId: 'movement:forced',
      }),
      event(3, 'battle_finished', {
        round: 1,
        winnerSide: null,
        reason: 'maximum_rounds',
      }),
    ];

    const timeline = buildTeamBattleReplayTimeline(
      battle,
      combatants,
      forcedMovementEvents,
      'alpha',
    );
    const displacement = timeline.beats.find((beat) => beat.kind === 'displacement');

    expect(displacement).toMatchObject({
      actorId: 'alpha:one',
      movingActorIds: ['beta:one'],
      targetIds: ['beta:one'],
    });
    expect(displacement?.narration).toContain('pushed 700 milli-tiles');
    expect(
      displacement?.stateAfter.combatants.find((combatant) => combatant.combatantId === 'beta:one')
        ?.presentationPosition,
    ).toEqual({ x: 8.7, y: 3.35 });
  });

  it('explains mass-adjusted forced movement and movement affinity in replay evidence', () => {
    const physicalMovementEvents: readonly MyTeamBattleEvent[] = [
      events[0]!,
      events[1]!,
      event(2, 'combatant_moved', {
        round: 1,
        combatantId: 'alpha:one',
        techniqueKey: 'technique.shared.stone.faultline_wave',
        reason: 'technique_range',
        from: { xMilliTiles: 3000, yMilliTiles: 3350 },
        to: { xMilliTiles: 4200, yMilliTiles: 3350 },
        distanceMilliTiles: 1200,
        durationTicks: 2,
        startedAtTick: 4,
        completedAtTick: 6,
        movementWindowId: 'movement:affinity',
        reservationPriority: 0,
        movementAffinityApplied: true,
        movementAffinityCapability: 'affinity.stone',
        movementAffinityObstacleId: 'obstacle.unstable-ground',
        movementAffinitySpeedBasisPoints: 11500,
        path: [
          { tick: 5, position: { xMilliTiles: 3600, yMilliTiles: 3350 } },
          { tick: 6, position: { xMilliTiles: 4200, yMilliTiles: 3350 } },
        ],
      }),
      event(3, 'forced_movement_applied', {
        round: 1,
        actionId: 'action:heavy-push',
        actorId: 'alpha:two',
        combatantId: 'beta:one',
        techniqueKey: 'technique.shared.body.tail_sweep',
        tick: 7,
        mode: 'push',
        requestedDistanceMilliTiles: 1000,
        massAdjustedDistanceMilliTiles: 500,
        combatantMassMilliUnits: 2000,
        actualDistanceMilliTiles: 500,
        from: { xMilliTiles: 8000, yMilliTiles: 3350 },
        to: { xMilliTiles: 8500, yMilliTiles: 3350 },
        blocked: false,
        movementWindowId: null,
      }),
      event(4, 'battle_finished', {
        round: 1,
        winnerSide: null,
        reason: 'maximum_rounds',
      }),
    ];

    const timeline = buildTeamBattleReplayTimeline(
      battle,
      combatants,
      physicalMovementEvents,
      'alpha',
    );
    const movement = timeline.beats.find((beat) => beat.kind === 'move');
    const displacement = timeline.beats.find((beat) => beat.kind === 'displacement');

    expect(movement?.movementAffinities).toEqual([
      {
        combatantId: 'alpha:one',
        capability: 'affinity.stone',
        obstacleId: 'obstacle.unstable-ground',
        speedBasisPoints: 11500,
      },
    ]);
    expect(movement?.narration).toContain('Stone affinity');
    expect(movement?.narration).toContain('115%');
    expect(displacement?.narration).toContain('Mass 2000');
    expect(displacement?.narration).toContain('authored 1000 to 500');
  });

  it('replays wall-impact damage after forced displacement and includes it in team analysis', () => {
    const collisionEvents: readonly MyTeamBattleEvent[] = [
      events[0]!,
      events[1]!,
      event(2, 'forced_movement_applied', {
        round: 1,
        actionId: 'action:wall-impact',
        actorId: 'alpha:one',
        combatantId: 'beta:one',
        techniqueKey: 'technique.shared.body.tail_sweep',
        tick: 7,
        mode: 'push',
        requestedDistanceMilliTiles: 3000,
        massAdjustedDistanceMilliTiles: 3000,
        combatantMassMilliUnits: 1000,
        actualDistanceMilliTiles: 500,
        from: { xMilliTiles: 8000, yMilliTiles: 3350 },
        to: { xMilliTiles: 8500, yMilliTiles: 3350 },
        blocked: true,
        movementWindowId: 'movement:forced',
      }),
      event(3, 'collision_damage_applied', {
        round: 1,
        tick: 7,
        actionId: 'action:wall-impact',
        actorId: 'alpha:one',
        combatantId: 'beta:one',
        techniqueKey: 'technique.shared.body.tail_sweep',
        collisionKind: 'obstacle',
        obstacleId: 'obstacle.test.impact_wall',
        obstacleMaterialClass: 'constructed',
        obstacleMassMilliUnits: 4000,
        combatantMassMilliUnits: 1000,
        requestedDistanceMilliTiles: 3000,
        massAdjustedDistanceMilliTiles: 3000,
        actualDistanceMilliTiles: 500,
        impactDistanceMilliTiles: 2500,
        impactPosition: { xMilliTiles: 8500, yMilliTiles: 3350 },
        rawDamage: 180,
        mitigatedDamage: 80,
        barrierAbsorbed: 0,
        healthBefore: 100,
        healthAfter: 20,
      }),
      event(4, 'terrain_damaged', {
        round: 1,
        tick: 7,
        actionId: 'action:wall-impact',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.body.tail_sweep',
        obstacleId: 'obstacle.test.impact_wall',
        source: 'collision',
        collisionCombatantId: 'beta:one',
        materialClass: 'constructed',
        rawDamage: 250,
        armourAbsorbed: 75,
        resistanceBasisPoints: 10000,
        matchedResistanceTags: [],
        resolvedDamage: 175,
        damage: 175,
        durabilityBefore: 1000,
        durabilityAfter: 825,
        destroyed: false,
      }),
      event(5, 'battle_finished', {
        round: 1,
        winnerSide: 'alpha',
        reason: 'decision',
      }),
    ];

    const timeline = buildTeamBattleReplayTimeline(battle, combatants, collisionEvents, 'alpha');
    const collision = timeline.beats.find((beat) => beat.kind === 'collision');
    const terrainImpact = timeline.beats.find(
      (beat) => beat.kind === 'terrain' && beat.rawEvents[0]?.source === 'collision',
    );

    expect(collision).toMatchObject({
      actorId: 'alpha:one',
      targetIds: ['beta:one'],
      stateBefore: {
        combatants: expect.arrayContaining([
          expect.objectContaining({ combatantId: 'beta:one', health: 100 }),
        ]),
      },
      stateAfter: {
        combatants: expect.arrayContaining([
          expect.objectContaining({ combatantId: 'beta:one', health: 20 }),
        ]),
      },
    });
    expect(collision?.narration).toContain('Constructed terrain obstacle.test.impact_wall');
    expect(collision?.narration).toContain('takes 80 collision damage');
    expect(terrainImpact?.narration).toContain('collision deals 175 structural damage');
    expect(terrainImpact?.narration).toContain('Constructed terrain');
    expect(timeline.analysis.reasons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ title: 'Team damage', evidence: '80 dealt vs 0 received' }),
      ]),
    );
  });

  it('renders cast, interruption and recovery as separate authoritative beats', () => {
    const lifecycleEvents: readonly MyTeamBattleEvent[] = [
      events[0]!,
      events[1]!,
      event(2, 'cast_started', {
        round: 1,
        actionId: 'action:long-cast',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.stone.faultline_wave',
        targetIds: ['beta:one'],
        primaryTargetId: 'beta:one',
        aimPosition: { xMilliTiles: 8000, yMilliTiles: 3350 },
        energyBefore: 500,
        energyAfter: 190,
        spatialProfileKey: 'spatial.line_fault',
        spatial: {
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
        },
        startedAtTick: 4,
        impactTick: 14,
        recoveryCompletedAtTick: 29,
      }),
      event(3, 'cast_interrupted', {
        round: 1,
        actionId: 'action:long-cast',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.stone.faultline_wave',
        interruptedAtTick: 8,
        reason: 'status',
        sourceCombatantId: 'beta:one',
        statusKey: 'status.staggered',
      }),
      event(4, 'recovery_completed', {
        round: 1,
        actionId: 'action:long-cast',
        actorId: 'alpha:one',
        techniqueKey: 'technique.shared.stone.faultline_wave',
        tick: 29,
        interrupted: true,
      }),
      event(5, 'battle_finished', {
        round: 1,
        winnerSide: null,
        reason: 'maximum_rounds',
      }),
    ];

    const timeline = buildTeamBattleReplayTimeline(battle, combatants, lifecycleEvents, 'alpha');
    const cast = timeline.beats.find((beat) => beat.kind === 'cast');
    const interrupted = timeline.beats.find((beat) => beat.kind === 'interrupted');
    const recovery = timeline.beats.find((beat) => beat.kind === 'recovery');

    expect(cast).toMatchObject({
      actorId: 'alpha:one',
      durationMs: 900,
      action: {
        techniqueName: 'Faultline Wave',
        castStartedAtTick: 4,
        impactTick: 14,
        recoveryCompletedAtTick: 29,
      },
    });
    expect(
      cast?.stateAfter.combatants.find((entry) => entry.combatantId === 'alpha:one')?.energy,
    ).toBe(190);
    expect(interrupted?.narration).toContain('Staggered');
    expect(recovery?.narration).toContain('ready to act again');
    expect(timeline.beats.some((beat) => beat.kind === 'action')).toBe(false);
  });

  it('groups a multi-target technique into one directed action beat', () => {
    const timeline = buildTeamBattleReplayTimeline(battle, combatants, events, 'alpha');
    const action = timeline.beats.find((beat) => beat.kind === 'action');
    expect(action?.action?.targetIds).toEqual(['beta:one', 'beta:two']);
    expect(action?.action?.totalDamage).toBe(100);
    expect(action?.narration).toContain('1 of 2 targets');
    expect(action?.action?.spatialProfile).toMatchObject({
      profileKey: 'spatial.cone_close',
      shape: 'cone',
      maximumTargets: 3,
      maximumRange: 1.8,
    });
    expect(action?.action).toMatchObject({
      primaryTargetId: 'beta:one',
      aimPosition: { x: 8, y: 3.35 },
      castStartedAtTick: 7,
      impactTick: 11,
      recoveryCompletedAtTick: 21,
    });
    expect(action?.durationMs).toBe(1120);
  });

  it('tracks partial defeats without removing surviving combatants', () => {
    const timeline = buildTeamBattleReplayTimeline(battle, combatants, events, 'alpha');
    const firstDefeat = timeline.beats.find((beat) => beat.kind === 'defeat');
    expect(
      firstDefeat?.stateAfter.combatants.find((candidate) => candidate.combatantId === 'beta:one')
        ?.defeated,
    ).toBe(true);
    expect(
      firstDefeat?.stateAfter.combatants.find((candidate) => candidate.combatantId === 'beta:two')
        ?.defeated,
    ).toBe(false);
  });

  it('creates an explicit movement beat from the authoritative event stream', () => {
    const timeline = buildTeamBattleReplayTimeline(battle, combatants, events, 'alpha');
    const movement = timeline.beats.find((beat) => beat.kind === 'move');
    expect(movement).toMatchObject({
      actorId: 'alpha:one',
      narration: 'Rotward repositions into technique range.',
    });
    expect(
      movement?.stateBefore.combatants.find((entry) => entry.combatantId === 'alpha:one')
        ?.presentationPosition.x,
    ).toBe(1.45);
    expect(
      movement?.stateAfter.combatants.find((entry) => entry.combatantId === 'alpha:one')
        ?.presentationPosition.x,
    ).toBe(6.5);
  });

  it('groups one authoritative movement window into a concurrent replay beat', () => {
    const concurrentEvents: readonly MyTeamBattleEvent[] = [
      event(0, 'battle_started', {
        alphaCombatantIds: ['alpha:one', 'alpha:two'],
        betaCombatantIds: ['beta:one', 'beta:two'],
      }),
      event(1, 'round_started', {
        round: 1,
        actionOrder: ['alpha:one', 'beta:one'],
      }),
      event(2, 'combatant_moved', {
        round: 1,
        combatantId: 'alpha:one',
        techniqueKey: 'technique.shared.body.tail_sweep',
        movementWindowId: 'battle:round:1:movement',
        reservationPriority: 0,
        from: { xMilliTiles: 1450, yMilliTiles: 7800 },
        to: { xMilliTiles: 5000, yMilliTiles: 5650 },
        distanceMilliTiles: 4150,
        durationTicks: 7,
        startedAtTick: 0,
        completedAtTick: 7,
        path: [],
      }),
      event(3, 'combatant_moved', {
        round: 1,
        combatantId: 'beta:one',
        techniqueKey: 'technique.shared.body.tail_sweep',
        movementWindowId: 'battle:round:1:movement',
        reservationPriority: 1,
        from: { xMilliTiles: 8000, yMilliTiles: 3350 },
        to: { xMilliTiles: 6900, yMilliTiles: 4050 },
        distanceMilliTiles: 1300,
        durationTicks: 4,
        startedAtTick: 0,
        completedAtTick: 4,
        path: [],
      }),
      event(4, 'battle_finished', { round: 1, winnerSide: null, reason: 'maximum_rounds' }),
    ];

    const timeline = buildTeamBattleReplayTimeline(
      { ...battle, eventCount: concurrentEvents.length, winnerSide: null },
      combatants,
      concurrentEvents,
      'alpha',
    );
    const movement = timeline.beats.find((beat) => beat.kind === 'move');
    expect(timeline.beats.filter((beat) => beat.kind === 'move')).toHaveLength(1);
    expect(movement).toMatchObject({
      actorId: null,
      movingActorIds: ['alpha:one', 'beta:one'],
      durationMs: 560,
    });
    expect(movement?.narration).toContain('reposition concurrently');
    expect(movement?.rawEvents).toHaveLength(2);
  });

  it('explains the result from team damage, reliability and survival', () => {
    const timeline = buildTeamBattleReplayTimeline(battle, combatants, events, 'alpha');
    expect(timeline.analysis.outcome).toBe('victory');
    expect(timeline.analysis.reasons).toHaveLength(3);
    expect(timeline.analysis.headline).toContain('Your team won');
  });

  it('resolves missing knockout events from the authoritative final snapshot before finishing', () => {
    const incompleteEvents: readonly MyTeamBattleEvent[] = [
      events[0]!,
      event(1, 'battle_finished', {
        round: 1,
        tick: 30,
        winnerSide: 'alpha',
        reason: 'team_defeated',
      }),
    ];
    const timeline = buildTeamBattleReplayTimeline(
      { ...battle, eventCount: incompleteEvents.length },
      combatants,
      incompleteEvents,
      'alpha',
    );
    const resolution = timeline.beats.at(-2);
    const finish = timeline.beats.at(-1);

    expect(resolution).toMatchObject({
      id: `${battle.id}:final-defeats`,
      kind: 'simultaneous',
      tick: 30,
      actorIds: ['beta:one', 'beta:two'],
      targetIds: ['beta:one', 'beta:two'],
    });
    expect(
      resolution?.stateAfter.combatants.filter(
        (combatant) => combatant.side === 'beta' && !combatant.defeated,
      ),
    ).toHaveLength(0);
    expect(finish).toMatchObject({
      kind: 'finish',
      tick: 30,
      narration: 'Your roster wins by eliminating the opposing team.',
    });
    expect(
      finish?.stateAfter.combatants.filter(
        (combatant) => combatant.side === 'beta' && combatant.health > 0,
      ),
    ).toHaveLength(0);
  });

  it('keeps the persisted winner as the explanation perspective', () => {
    const betaTimeline = buildTeamBattleReplayTimeline(battle, combatants, events, 'beta');
    expect(betaTimeline.analysis.outcome).toBe('defeat');
    expect(betaTimeline.analysis.headline).toContain('Your team lost');
    expect(betaTimeline.analysis.reasons.some((reason) => !reason.favorable)).toBe(true);
    expect(betaTimeline.tacticKeys).toEqual({
      alpha: 'focus_fire',
      beta: 'controlled_advance',
    });
  });

  it('uses the authoritative 450 initial Energy fallback for untouched combatants', () => {
    const timeline = buildTeamBattleReplayTimeline(battle, combatants, events, 'alpha');
    expect(
      timeline.beats[0]?.stateAfter.combatants.find(
        (combatant) => combatant.combatantId === 'beta:two',
      )?.energy,
    ).toBe(450);
  });

  it('reads adaptive battlefield dimensions and keeps a standard fallback for old replays', () => {
    const hordeEvents: readonly MyTeamBattleEvent[] = [
      event(0, 'battle_started', {
        alphaCombatantIds: ['alpha:one', 'alpha:two'],
        betaCombatantIds: ['beta:one', 'beta:two'],
        battlefield: {
          profileKey: 'battlefield.horde',
          widthMilliTiles: 16000,
          heightMilliTiles: 13000,
        },
        deployments: [
          { combatantId: 'alpha:one', side: 'alpha', slotKey: 'back_4' },
          { combatantId: 'alpha:two', side: 'alpha', slotKey: 'front_1' },
          { combatantId: 'beta:one', side: 'beta', slotKey: 'front_2' },
          { combatantId: 'beta:two', side: 'beta', slotKey: 'back_3' },
        ],
      }),
      ...events.slice(1),
    ];
    const hordeTimeline = buildTeamBattleReplayTimeline(
      { ...battle, eventCount: hordeEvents.length },
      combatants,
      hordeEvents,
      'alpha',
    );
    const legacyTimeline = buildTeamBattleReplayTimeline(battle, combatants, events, 'alpha');

    expect(hordeTimeline.battlefield).toEqual({
      profileKey: 'battlefield.horde',
      width: 16,
      height: 13,
    });
    expect(
      hordeTimeline.beats[0]?.stateAfter.combatants.find(
        (combatant) => combatant.combatantId === 'alpha:one',
      )?.presentationPosition,
    ).toEqual({ x: 3.95, y: 11.5 });
    expect(legacyTimeline.battlefield).toEqual({
      profileKey: 'battlefield.standard',
      width: 12,
      height: 9,
    });
  });

  it('derives persistent presentation movement from the immutable action stream', () => {
    const timeline = buildTeamBattleReplayTimeline(battle, combatants, events, 'alpha');
    const introActor = timeline.beats[0]?.stateAfter.combatants.find(
      (combatant) => combatant.combatantId === 'alpha:one',
    );
    const action = timeline.beats.find((beat) => beat.kind === 'action');
    const movedActor = action?.stateAfter.combatants.find(
      (combatant) => combatant.combatantId === 'alpha:one',
    );
    expect(introActor?.presentationPosition).toEqual(deploymentPointForSlot('alpha', 'back_4'));
    expect(movedActor?.presentationPosition.x).toBeGreaterThan(6);
  });
});
