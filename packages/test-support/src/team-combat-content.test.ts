import { describe, expect, it } from 'vitest';

import {
  pulseglassSpeciesTechniqueCapabilities,
  pulseglassSharedRichStatusCatalog,
  pulseglassSharedTeamEffectCatalog,
  pulseglassSharedTechniqueCatalog,
} from '@digital-realms/content/generated/server';
import {
  compileTeamTechniqueSlice,
  resolveDeterministicTeamBattle,
  type TeamBattlefieldObstacle,
  type TeamCombatantInput,
  type TeamStatusSource,
  type TeamTechniqueDefinition,
} from '@digital-realms/domain/combat';

const reusedStatuses: readonly TeamStatusSource[] =
  pulseglassSharedTeamEffectCatalog.requiredSharedStatusKeys.map((statusKey) => {
    const source = pulseglassSharedRichStatusCatalog.statuses.find(
      (status) => status.key === statusKey,
    );
    if (!source) throw new Error(`Missing shared team status ${statusKey}`);
    const periodicEffects = source.periodicEffects as readonly {
      readonly kind: string;
      readonly amount: number;
    }[];
    return {
      key: source.key,
      displayName: source.displayName,
      durationRounds: source.durationRounds,
      maximumStacks: source.maximumStacks,
      stackingMode: source.stackingMode,
      attackDelta: source.attackDelta,
      defenceDelta: source.defenceDelta,
      speedDelta: source.speedDelta,
      accuracyDeltaBasisPoints: 0,
      periodicDamage: periodicEffects
        .filter((effect) => effect.kind === 'damage')
        .reduce((total, effect) => total + effect.amount, 0),
      periodicHealing: periodicEffects
        .filter((effect) => effect.kind === 'restore_health')
        .reduce((total, effect) => total + effect.amount, 0),
      interruptsCasting: false,
      interruptsMovement: false,
    };
  });

const fieldObstacleProfiles = Object.freeze({
  'field.unstable_ground': Object.freeze({
    radiusMilliTiles: 900,
    blocksMovement: true,
    blocksLineOfSight: true,
    blocksProjectiles: true,
    maximumDurability: 1200,
    effectRadiusMilliTiles: 2200,
    fieldEffectTarget: 'all',
    periodicDamage: 0,
    periodicHealing: 0,
    movementSpeedBasisPoints: 7000,
    materialClass: 'mineral',
    armourClass: 'reinforced',
    massMilliUnits: 1800,
    resistanceTags: Object.freeze(['structural.piercing']),
  }),
});

const compiled = compileTeamTechniqueSlice({
  rules: pulseglassSharedTeamEffectCatalog.teamRules,
  techniques: pulseglassSharedTechniqueCatalog.techniques,
  spatialProfiles: pulseglassSharedTechniqueCatalog.spatialProfiles,
  spatialAssignments: pulseglassSharedTechniqueCatalog.spatialAssignments,
  activatedTechniqueKeys: pulseglassSharedTeamEffectCatalog.activatedTechniqueKeys,
  statuses: [...reusedStatuses, ...pulseglassSharedTeamEffectCatalog.statuses],
  fieldObstacleProfiles,
});

function technique(techniqueKey: string): TeamTechniqueDefinition {
  const result = compiled.techniques.find((candidate) => candidate.key === techniqueKey);
  if (!result) throw new Error(`Missing compiled team technique ${techniqueKey}`);
  return result;
}

function combatant(
  combatantId: string,
  side: 'alpha' | 'beta',
  selected: TeamTechniqueDefinition,
  energy: number,
  speed: number,
): TeamCombatantInput {
  return {
    combatantId,
    side,
    displayName: combatantId,
    maximumHealth: 1800,
    health: selected.key.endsWith('cooling_mist') ? 1200 : 1800,
    energy,
    barrier: 0,
    attack: 520,
    defence: 160,
    speed,
    statuses: selected.key.endsWith('cooling_mist')
      ? [{ statusKey: 'status.burning', remainingRounds: 2, stacks: 1 }]
      : [],
    techniqueKeys: [selected.key],
    strategy: [{ techniqueKey: selected.key, targetPreference: 'lowest_health' }],
  };
}

describe('canonical shared team-technique content', () => {
  it('lets canonical Tail Sweep cause a mass-scaled wall impact', () => {
    const tailSweep = technique('technique.shared.body.tail_sweep');
    const idle = technique('technique.shared.body.rallying_roar');
    const wall: TeamBattlefieldObstacle = {
      obstacleId: 'obstacle.test.canonical_signal_wall',
      center: { xMilliTiles: 11100, yMilliTiles: 3350 },
      radiusMilliTiles: 350,
      blocksMovement: true,
      blocksLineOfSight: true,
      blocksProjectiles: true,
      materialClass: 'mineral',
      armourClass: 'fortified',
      massMilliUnits: 5000,
      resistanceTags: ['structural.impact'],
    };
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.content:tail-sweep-wall-impact',
      seed: 659,
      rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
      mode: 'pvp',
      teams: [
        { side: 'alpha', controller: 'player', ownerId: 'player:sweeper' },
        { side: 'beta', controller: 'player', ownerId: 'player:target' },
      ],
      rules: { ...compiled.rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: compiled.techniques,
      statuses: compiled.statuses,
      obstacles: [wall],
      combatants: [
        { ...combatant('alpha:sweeper', 'alpha', tailSweep, 1000, 700), deploymentSlot: 'back_2' },
        { ...combatant('beta:target', 'beta', idle, 0, 100), deploymentSlot: 'back_2' },
      ],
    });

    expect(result.events.find((event) => event.kind === 'collision_damage_applied')).toMatchObject({
      kind: 'collision_damage_applied',
      actorId: 'alpha:sweeper',
      combatantId: 'beta:target',
      techniqueKey: 'technique.shared.body.tail_sweep',
      collisionKind: 'obstacle',
      obstacleId: wall.obstacleId,
      obstacleMassMilliUnits: 5000,
      requestedDistanceMilliTiles: 700,
      actualDistanceMilliTiles: 350,
      impactDistanceMilliTiles: 350,
      rawDamage: 175,
      mitigatedDamage: 15,
    });
  });

  it('emits the canonical projectile lifecycle for Cinder Spit', () => {
    const active = technique('technique.shared.ember.cinder_spit');
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.content:cinder-spit-projectile',
      seed: 117,
      rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
      mode: 'pve',
      teams: [
        { side: 'alpha', controller: 'player', ownerId: 'player:content-test' },
        { side: 'beta', controller: 'computer', ownerId: 'encounter:content-test' },
      ],
      rules: { ...compiled.rules, maximumRounds: 1 },
      techniques: compiled.techniques,
      statuses: compiled.statuses,
      combatants: [
        combatant('alpha:actor', 'alpha', active, 1000, 500),
        combatant('beta:target', 'beta', active, 0, 100),
      ],
    });

    expect(result.events.map((event) => event.kind)).toEqual(
      expect.arrayContaining([
        'cast_started',
        'projectile_launched',
        'projectile_travelled',
        'projectile_collided',
        'projectile_impacted',
        'technique_used',
      ]),
    );
    expect(result.events.find((event) => event.kind === 'projectile_launched')).toMatchObject({
      collisionMode: 'first_enemy',
      speedMilliTilesPerTick: 1400,
      radiusMilliTiles: 250,
    });
  });

  it('compiles the exact twelve-technique activation set with reused Burning and Soaked', () => {
    expect(
      pulseglassSpeciesTechniqueCapabilities.profiles.find(
        (profile) => profile.speciesKey === 'species.rampartusk',
      ),
    ).toMatchObject({ combatMassMilliUnits: 1800 });
    expect(
      pulseglassSpeciesTechniqueCapabilities.profiles.find(
        (profile) => profile.speciesKey === 'species.veilwing',
      ),
    ).toMatchObject({ combatMassMilliUnits: 800 });
    expect(compiled.techniques.map((entry) => entry.key)).toEqual(
      pulseglassSharedTeamEffectCatalog.activatedTechniqueKeys,
    );
    expect(compiled.techniques).toHaveLength(12);
    expect(compiled.statuses.map((status) => status.key)).toEqual(
      expect.arrayContaining(['status.burning', 'status.soaked']),
    );
    expect(compiled.statuses).toHaveLength(8);
    expect(compiled.statuses.find((status) => status.key === 'status.staggered')).toMatchObject({
      interruptsCasting: true,
      interruptsMovement: true,
    });
    expect(
      compiled.statuses.find((status) => status.key === 'status.harmonic_guard'),
    ).toMatchObject({
      fieldDamageResistanceBasisPoints: 4000,
      fieldMovementResistanceBasisPoints: 5000,
    });
    expect(
      compiled.techniques
        .find((entry) => entry.key === 'technique.shared.stone.unstable_ground')
        ?.effects.find((effect) => effect.kind === 'create_obstacle'),
    ).toMatchObject({
      kind: 'create_obstacle',
      effectRadiusMilliTiles: 2200,
      fieldEffectTarget: 'all',
      periodicDamage: 0,
      periodicHealing: 0,
      movementSpeedBasisPoints: 7000,
    });
    expect(
      compiled.techniques
        .find((entry) => entry.key === 'technique.shared.current.cooling_mist')
        ?.effects.find((effect) => effect.kind === 'repair_obstacle'),
    ).toMatchObject({ amount: 240, maximumTargets: 1, fieldKey: null });
    expect(
      compiled.techniques
        .find((entry) => entry.key === 'technique.shared.resonance.harmonic_lattice')
        ?.effects.find((effect) => effect.kind === 'reinforce_obstacle'),
    ).toMatchObject({ amount: 260, maximumTargets: 1, armourSteps: 1, fieldKey: null });
  });

  it.each(pulseglassSharedTeamEffectCatalog.activatedTechniqueKeys)(
    'executes canonical team technique %s against a stable two-target roster',
    (techniqueKey) => {
      const active = technique(techniqueKey);
      const idle = technique('technique.shared.body.tail_sweep');
      const input = {
        battleId: `battle.team.content:${techniqueKey}`,
        seed: 20260726,
        rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
        mode: 'pve',
        teams: [
          { side: 'alpha', controller: 'player', ownerId: 'player:content-test' },
          { side: 'beta', controller: 'computer', ownerId: 'encounter:content-test' },
        ],
        rules: { ...compiled.rules, maximumRounds: 1 },
        techniques: compiled.techniques,
        statuses: compiled.statuses,
        combatants: [
          combatant('alpha:actor', 'alpha', active, 1000, 500),
          combatant('alpha:ally', 'alpha', idle, 0, 100),
          combatant('beta:first', 'beta', idle, 0, 120),
          combatant('beta:second', 'beta', idle, 0, 110),
        ],
      } as const;

      const first = resolveDeterministicTeamBattle(input);
      const replay = resolveDeterministicTeamBattle(input);
      const use = first.events.find(
        (event) => event.kind === 'technique_used' && event.actorId === 'alpha:actor',
      );

      expect(first).toEqual(replay);
      expect(use).toMatchObject({
        kind: 'technique_used',
        techniqueKey,
      });
      if (use?.kind === 'technique_used') {
        if (techniqueKey === 'technique.shared.stone.unstable_ground') {
          expect(use.targetIds).toEqual([]);
          expect(
            first.events.find(
              (event) =>
                event.kind === 'terrain_created' && event.fieldKey === 'field.unstable_ground',
            ),
          ).toMatchObject({
            kind: 'terrain_created',
            change: 'created',
            obstacle: {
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
          });
        } else {
          expect(use.targetIds.length).toBeGreaterThan(0);
        }
        expect(use.targetIds.length).toBeLessThanOrEqual(
          use.spatial.maximumTargets === 0 ? 20 : use.spatial.maximumTargets,
        );
        expect(use.launchTick).toBe(use.castStartedAtTick + use.spatial.castTicks);
        if (use.spatial.projectileSpeedMilliTilesPerTick !== undefined) {
          expect(use.impactTick).toBeGreaterThan(use.launchTick);
        } else {
          expect(use.impactTick).toBe(use.launchTick);
        }
        expect(use.recoveryCompletedAtTick).toBe(use.impactTick + use.spatial.recoveryTicks);
        expect(first.randomRollsConsumed).toBeGreaterThanOrEqual(use.targetIds.length);
      }
    },
  );

  it('lets canonical Faultline Wave damage canonical Unstable Ground durability', () => {
    const unstableGround = technique('technique.shared.stone.unstable_ground');
    const faultlineWave = technique('technique.shared.stone.faultline_wave');
    const fastUnstableGround: TeamTechniqueDefinition = {
      ...unstableGround,
      key: 'technique.test.fast_unstable_ground',
      spatialProfileKey: 'spatial.test.fast_unstable_ground',
      spatial: {
        ...unstableGround.spatial!,
        castTicks: 0,
        recoveryTicks: 1,
      },
    };
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.content:terrain-durability',
      seed: 612,
      rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
      mode: 'pvp',
      teams: [
        { side: 'alpha', controller: 'player', ownerId: 'player:breaker' },
        { side: 'beta', controller: 'player', ownerId: 'player:creator' },
      ],
      rules: { ...compiled.rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [...compiled.techniques, fastUnstableGround],
      statuses: compiled.statuses,
      combatants: [
        combatant('alpha:breaker', 'alpha', faultlineWave, 1000, 500),
        combatant('beta:creator', 'beta', fastUnstableGround, 1000, 900),
      ],
    });

    expect(result.events.find((event) => event.kind === 'terrain_damaged')).toMatchObject({
      kind: 'terrain_damaged',
      actorId: 'alpha:breaker',
      techniqueKey: 'technique.shared.stone.faultline_wave',
      rawDamage: 468,
      armourAbsorbed: 75,
      resistanceBasisPoints: 10000,
      matchedResistanceTags: [],
      resolvedDamage: 393,
      damage: 393,
      durabilityBefore: 1200,
      durabilityAfter: 807,
      destroyed: false,
    });
    expect(result.obstacles).toEqual([
      expect.objectContaining({ maximumDurability: 1200, durability: 807 }),
    ]);
  });

  it('executes the canonical damage, repair, and reinforcement terrain lifecycle', () => {
    const unstableGround = technique('technique.shared.stone.unstable_ground');
    const faultlineWave = technique('technique.shared.stone.faultline_wave');
    const coolingMist = technique('technique.shared.current.cooling_mist');
    const harmonicLattice = technique('technique.shared.resonance.harmonic_lattice');
    const battlefieldSpatial = {
      targeting: 'battlefield',
      shape: 'battlefield',
      minimumRangeMilliTiles: 0,
      maximumRangeMilliTiles: 12000,
      radiusMilliTiles: 0,
      widthMilliTiles: 9000,
      maximumTargets: 5,
      movement: 'hold',
      castTicks: 0,
      recoveryTicks: 1,
      requiresLineOfSight: false,
      friendlyFire: false,
    } as const;
    const fastUnstableGround: TeamTechniqueDefinition = {
      ...unstableGround,
      key: 'technique.test.support_unstable_ground',
      priority: 120,
      spatialProfileKey: 'spatial.test.support_unstable_ground',
      spatial: { ...battlefieldSpatial, maximumTargets: 0 },
    };
    const fastFaultlineWave: TeamTechniqueDefinition = {
      ...faultlineWave,
      key: 'technique.test.support_faultline_wave',
      priority: 100,
      spatialProfileKey: 'spatial.test.support_faultline_wave',
      spatial: battlefieldSpatial,
    };
    const fastCoolingMist: TeamTechniqueDefinition = {
      ...coolingMist,
      key: 'technique.test.support_cooling_mist',
      priority: 80,
      spatialProfileKey: 'spatial.test.support_cooling_mist',
      spatial: { ...battlefieldSpatial, maximumTargets: 4 },
    };
    const fastHarmonicLattice: TeamTechniqueDefinition = {
      ...harmonicLattice,
      key: 'technique.test.support_harmonic_lattice',
      priority: 60,
      spatialProfileKey: 'spatial.test.support_harmonic_lattice',
      spatial: { ...battlefieldSpatial, maximumTargets: 4 },
    };
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.content:terrain-support-lifecycle',
      seed: 613,
      rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
      mode: 'pvp',
      teams: [
        { side: 'alpha', controller: 'player', ownerId: 'player:support' },
        { side: 'beta', controller: 'player', ownerId: 'player:breaker' },
      ],
      rules: { ...compiled.rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [
        ...compiled.techniques,
        fastUnstableGround,
        fastFaultlineWave,
        fastCoolingMist,
        fastHarmonicLattice,
      ],
      statuses: compiled.statuses,
      combatants: [
        {
          ...combatant('alpha:creator', 'alpha', fastUnstableGround, 1000, 900),
          partyId: 'party:alpha',
        },
        {
          ...combatant('alpha:repairer', 'alpha', fastCoolingMist, 1000, 700),
          partyId: 'party:alpha',
          health: 900,
        },
        {
          ...combatant('alpha:reinforcer', 'alpha', fastHarmonicLattice, 1000, 500),
          partyId: 'party:alpha',
        },
        combatant('beta:breaker', 'beta', fastFaultlineWave, 1000, 800),
      ],
    });

    const created = result.events.find((event) => event.kind === 'terrain_created');
    const damaged = result.events.find((event) => event.kind === 'terrain_damaged');
    const repaired = result.events.find((event) => event.kind === 'terrain_repaired');
    const reinforced = result.events.find((event) => event.kind === 'terrain_reinforced');
    expect(damaged).toMatchObject({
      kind: 'terrain_damaged',
      rawDamage: 468,
      armourAbsorbed: 75,
      damage: 393,
      durabilityBefore: 1200,
      durabilityAfter: 807,
    });
    expect(repaired).toMatchObject({
      kind: 'terrain_repaired',
      requestedAmount: 240,
      materialClass: 'mineral',
      materialEfficiencyBasisPoints: 8000,
      materialAmountLimit: 300,
      effectiveAmount: 192,
      repairedAmount: 192,
      durabilityBefore: 807,
      durabilityAfter: 999,
      maximumDurability: 1200,
    });
    expect(reinforced).toMatchObject({
      kind: 'terrain_reinforced',
      requestedAmount: 260,
      materialClass: 'mineral',
      materialEfficiencyBasisPoints: 8000,
      materialAmountLimit: 300,
      effectiveAmount: 208,
      maximumDurabilityLimit: 10000,
      armourClassLimit: 'fortified',
      addedDurability: 208,
      durabilityBefore: 999,
      durabilityAfter: 1207,
      maximumDurabilityBefore: 1200,
      maximumDurabilityAfter: 1408,
      armourClassBefore: 'reinforced',
      armourClassAfter: 'fortified',
      armourStepsApplied: 1,
    });
    if (
      created?.kind === 'terrain_created' &&
      damaged?.kind === 'terrain_damaged' &&
      repaired?.kind === 'terrain_repaired' &&
      reinforced?.kind === 'terrain_reinforced'
    ) {
      expect(created.sequence).toBeLessThan(damaged.sequence);
      expect(damaged.sequence).toBeLessThan(repaired.sequence);
      expect(repaired.sequence).toBeLessThan(reinforced.sequence);
      expect(new Set([damaged.obstacleId, repaired.obstacleId, reinforced.obstacleId])).toEqual(
        new Set([created.obstacle.obstacleId]),
      );
    }
    expect(result.obstacles).toEqual([
      expect.objectContaining({
        maximumDurability: 1408,
        durability: 1207,
        armourClass: 'fortified',
      }),
    ]);
  });

  it('caps canonical area content in four-versus-sixteen PvE without changing target order', () => {
    const active = technique('technique.shared.ember.cinder_fan');
    const idle = technique('technique.shared.body.tail_sweep');
    const playerCombatants = Array.from({ length: 4 }, (_, index) =>
      combatant(
        `alpha:${String(index + 1).padStart(2, '0')}`,
        'alpha',
        index === 0 ? active : idle,
        index === 0 ? 1000 : 0,
        index === 0 ? 500 : 100,
      ),
    );
    const computerCombatants = Array.from({ length: 16 }, (_, index) =>
      combatant(`beta:${String(index + 1).padStart(2, '0')}`, 'beta', idle, 0, 50),
    );
    const input = {
      battleId: 'battle.team.content:four-versus-sixteen',
      seed: 416,
      rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
      mode: 'pve',
      teams: [
        { side: 'alpha', controller: 'player', ownerId: 'player:content-test' },
        { side: 'beta', controller: 'computer', ownerId: 'encounter:horde-test' },
      ],
      rules: { ...compiled.rules, maximumRounds: 1 },
      techniques: compiled.techniques,
      statuses: compiled.statuses,
      combatants: [...playerCombatants, ...computerCombatants],
    } as const;

    const result = resolveDeterministicTeamBattle(input);
    const replay = resolveDeterministicTeamBattle({
      ...input,
      combatants: [...input.combatants].reverse(),
    });
    const use = result.events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'alpha:01',
    );
    const replayUse = replay.events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'alpha:01',
    );

    expect(result.combatants).toHaveLength(20);
    expect(use).toMatchObject({
      kind: 'technique_used',
      spatialProfileKey: 'spatial.cone_mid',
      spatial: {
        shape: 'cone',
        maximumTargets: 4,
      },
    });
    let resolvedTargetCount = 0;
    if (use?.kind === 'technique_used' && replayUse?.kind === 'technique_used') {
      expect(use.targetIds.length).toBeGreaterThanOrEqual(1);
      expect(use.targetIds.length).toBeLessThanOrEqual(4);
      expect(use.targetIds).toEqual(replayUse.targetIds);
      expect(use.targetIds.every((targetId) => targetId.startsWith('beta:'))).toBe(true);
      resolvedTargetCount = use.targetIds.length;
    }
    expect(
      result.events.filter((event) => event.kind === 'target_roll' && event.actorId === 'alpha:01'),
    ).toHaveLength(resolvedTargetCount);
  });

  it('keeps a full eighteen-round four-versus-sixteen replay deterministic and bounded', () => {
    const support = technique('technique.shared.resonance.harmonic_lattice');
    const playerCombatants = Array.from({ length: 4 }, (_, index) => ({
      ...combatant(
        `alpha:${String(index + 1).padStart(2, '0')}`,
        'alpha',
        support,
        1000,
        300 - index,
      ),
      partyId: 'party:alpha',
    }));
    const computerCombatants = Array.from({ length: 16 }, (_, index) => ({
      ...combatant(
        `beta:${String(index + 1).padStart(2, '0')}`,
        'beta',
        support,
        1000,
        200 - index,
      ),
      partyId: `party:beta:${Math.floor(index / 4) + 1}`,
    }));
    const input = {
      battleId: 'battle.team.content:four-versus-sixteen-stress',
      seed: 418,
      rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
      mode: 'pve',
      teams: [
        { side: 'alpha', controller: 'player', ownerId: 'player:content-test' },
        { side: 'beta', controller: 'computer', ownerId: 'encounter:horde-stress' },
      ],
      rules: { ...compiled.rules, maximumRounds: 18 },
      techniques: compiled.techniques,
      statuses: compiled.statuses,
      combatants: [...playerCombatants, ...computerCombatants],
    } as const;

    const first = resolveDeterministicTeamBattle(input);
    const replay = resolveDeterministicTeamBattle(input);
    expect(first).toEqual(replay);
    expect(first.roundsCompleted).toBe(18);
    expect(first.events.length).toBeLessThan(7000);
    expect(
      first.events
        .filter((event) => event.kind === 'round_started')
        .every((event) => event.actionOrder.length === 20),
    ).toBe(true);
    expect(
      first.events.some(
        (event) =>
          event.kind === 'technique_used' &&
          event.actorId.startsWith('beta:') &&
          Number(event.actorId.slice(-2)) > 4,
      ),
    ).toBe(true);
  });
});
