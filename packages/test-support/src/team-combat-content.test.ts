import { describe, expect, it } from 'vitest';

import {
  pulseglassSharedRichStatusCatalog,
  pulseglassSharedTeamEffectCatalog,
  pulseglassSharedTechniqueCatalog,
} from '@digital-realms/content/generated/server';
import {
  compileTeamTechniqueSlice,
  resolveDeterministicTeamBattle,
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
    };
  });

const compiled = compileTeamTechniqueSlice({
  rules: pulseglassSharedTeamEffectCatalog.teamRules,
  techniques: pulseglassSharedTechniqueCatalog.techniques,
  activatedTechniqueKeys: pulseglassSharedTeamEffectCatalog.activatedTechniqueKeys,
  statuses: [...reusedStatuses, ...pulseglassSharedTeamEffectCatalog.statuses],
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
  it('compiles the exact ten-technique activation set with reused Burning and Soaked', () => {
    expect(compiled.techniques.map((entry) => entry.key)).toEqual(
      pulseglassSharedTeamEffectCatalog.activatedTechniqueKeys,
    );
    expect(compiled.statuses.map((status) => status.key)).toEqual(
      expect.arrayContaining(['status.burning', 'status.soaked']),
    );
    expect(compiled.statuses).toHaveLength(8);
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
      if (use?.kind === 'technique_used') expect(use.targetIds).toHaveLength(2);
      expect(first.randomRollsConsumed).toBeGreaterThanOrEqual(2);
    },
  );

  it('scales canonical area content to four-versus-sixteen PvE without changing target order', () => {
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
    const use = result.events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'alpha:01',
    );

    expect(result.combatants).toHaveLength(20);
    expect(use).toMatchObject({
      kind: 'technique_used',
      targetIds: computerCombatants.map((entry) => entry.combatantId),
    });
    expect(
      result.events.filter((event) => event.kind === 'target_roll' && event.actorId === 'alpha:01'),
    ).toHaveLength(16);
  });
});
