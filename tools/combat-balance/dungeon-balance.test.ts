import { describe, expect, it } from 'vitest';

import {
  resolveDeterministicTeamBattle,
  teamBattlefieldForRoster,
  type TeamCombatantInput,
} from '../../packages/domain/src/combat/index.js';
import {
  requireDungeonDefinition,
  type DungeonEnemyDefinition,
  type DungeonFloorDefinition,
} from '../../packages/domain/src/dungeons/index.js';
import {
  pulseglassUtilityRules,
  pulseglassUtilitySpecies,
  pulseglassUtilityTeamSlice,
  utilityBattlefieldObstacles,
  utilityCombatant,
} from './pulseglass-team-utility.js';
import { pulseglassCombatRuleset } from '../../packages/content/src/generated/server-runtime-content.js';

function enemyCombatant(
  dungeonKey: string,
  floor: DungeonFloorDefinition,
  enemy: DungeonEnemyDefinition,
  ordinal: number,
): TeamCombatantInput {
  const suffix = String(ordinal + 1).padStart(2, '0');
  return Object.freeze({
    combatantId: `beta:${floor.ordinal}:${enemy.speciesKey}:${suffix}`,
    side: 'beta',
    partyId: `dungeon:${dungeonKey}:floor:${floor.ordinal}`,
    behaviorProfileKey: enemy.behaviorProfileKey,
    displayName: enemy.displayName,
    maximumHealth: enemy.maximumHealth,
    health: enemy.maximumHealth,
    energy: pulseglassCombatRuleset.initialEnergy,
    barrier: 0,
    attack: enemy.attack,
    defence: enemy.defence,
    speed: Math.max(1, enemy.speed - ordinal),
    massMilliUnits: enemy.massMilliUnits,
    capabilities: Object.freeze([enemy.fieldFauna ? 'field_fauna' : 'training_construct']),
    statuses: Object.freeze([]),
    techniqueKeys: enemy.techniqueKeys,
    strategy: Object.freeze(
      enemy.techniqueKeys.map((techniqueKey) =>
        Object.freeze({ techniqueKey, targetPreference: enemy.targetPreference }),
      ),
    ),
  });
}

function resolveFloor(
  dungeonKey: string,
  floor: DungeonFloorDefinition,
  playerSpeciesKeys: readonly string[],
  seed: number,
) {
  const combatants = Object.freeze([
    ...playerSpeciesKeys.map((speciesKey, ordinal) =>
      utilityCombatant(speciesKey, 'alpha', ordinal, 'balanced'),
    ),
    ...floor.enemies.map((enemy, ordinal) => enemyCombatant(dungeonKey, floor, enemy, ordinal)),
  ]);
  const battlefield = teamBattlefieldForRoster(combatants);
  return resolveDeterministicTeamBattle({
    battleId: `dungeon-balance:${dungeonKey}:${floor.ordinal}:${seed}`,
    seed,
    rulesetVersion: 'dungeons-first-reach-1',
    mode: 'pve',
    teams: Object.freeze([
      Object.freeze({
        side: 'alpha' as const,
        controller: 'player' as const,
        ownerId: 'balance:player',
        tacticKey: 'balanced' as const,
      }),
      Object.freeze({
        side: 'beta' as const,
        controller: 'computer' as const,
        ownerId: 'balance:dungeon',
        tacticKey: 'controlled_advance' as const,
      }),
    ]),
    rules: Object.freeze({
      ...pulseglassUtilityRules,
      timelineMode: 'continuous' as const,
      upkeepIntervalTicks: 10,
      maximumSimulationTicks: 3600,
    }),
    balance: pulseglassCombatRuleset.balance,
    techniques: pulseglassUtilityTeamSlice.techniques,
    statuses: pulseglassUtilityTeamSlice.statuses,
    combatants,
    battlefield,
    obstacles:
      dungeonKey === 'dungeon.nova_nest.underlodge_trial'
        ? Object.freeze([])
        : utilityBattlefieldObstacles(battlefield),
  });
}

describe('First Reach dungeon balance baseline', () => {
  it('keeps the complete tutorial measurable for every current Pulseglass Rookie and Champion', () => {
    const dungeon = requireDungeonDefinition('dungeon.nova_nest.underlodge_trial');
    const candidates = pulseglassUtilitySpecies.filter(
      (species) => species.stage === 'Rookie' || species.stage === 'Champion',
    );
    const samples = 120;
    const summaries = candidates.map((species) => {
      let clears = 0;
      const floorWins = dungeon.floors.map(() => 0);
      for (let sample = 1; sample <= samples; sample += 1) {
        let cleared = true;
        for (const floor of dungeon.floors) {
          const result = resolveFloor(
            dungeon.key,
            floor,
            [species.speciesKey],
            sample * 100 + floor.ordinal,
          );
          if (result.winnerSide !== 'alpha') {
            cleared = false;
            break;
          }
          floorWins[floor.ordinal - 1] = (floorWins[floor.ordinal - 1] ?? 0) + 1;
        }
        if (cleared) clears += 1;
      }
      return Object.freeze({
        species: species.displayName,
        stage: species.stage,
        clears,
        clearRate: clears / samples,
        floorWinRates: floorWins.map((wins) => wins / samples),
      });
    });

    console.table(
      summaries.map((summary) => ({
        species: summary.species,
        stage: summary.stage,
        clears: `${summary.clears}/${samples}`,
        clearRate: `${(summary.clearRate * 100).toFixed(1)}%`,
        floors: summary.floorWinRates.map((rate) => `${(rate * 100).toFixed(0)}%`).join(' / '),
      })),
    );

    for (const summary of summaries) {
      expect(summary.clearRate, summary.species).toBeGreaterThanOrEqual(0.65);
    }
  });

  it('resolves the authored maximum 4v16 floor through the production team engine', () => {
    const dungeon = requireDungeonDefinition('dungeon.windscar.stormsplit_crown');
    const floor = dungeon.floors.at(-1)!;
    const roster = [
      'species.auralith_sovereign',
      'species.kinetarch',
      'species.bastiora',
      'species.kernox',
    ] as const;
    expect(floor.playerCombatantCount).toBe(4);
    expect(floor.enemies).toHaveLength(16);
    for (let seed = 1; seed <= 5; seed += 1) {
      const result = resolveFloor(dungeon.key, floor, roster, seed);
      expect(result.events[0]?.kind).toBe('battle_started');
      expect(result.events.at(-1)?.kind).toBe('battle_finished');
      expect(result.winnerSide).not.toBeNull();
    }
  });
});
