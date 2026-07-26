import { describe, expect, it } from 'vitest';

import { pulseglassCombatRuleset } from '@digital-realms/content/generated/server';
import { resolveDeterministicBattle, type CombatantSnapshot } from '@digital-realms/domain/combat';

function profileSnapshot(
  profileKey: string,
  combatantId: string,
  side: 'player' | 'opponent',
): CombatantSnapshot {
  const profile = pulseglassCombatRuleset.combatantProfiles.find(
    (candidate) => candidate.key === profileKey,
  );
  if (!profile) throw new Error(`Missing combat profile ${profileKey}`);

  return {
    combatantId,
    side,
    speciesKey: profile.speciesKey ?? 'practice.signal_droid',
    displayName: profile.displayName,
    maximumHealth: profile.maximumHealth,
    attack: profile.attack,
    defence: profile.defence,
    speed: profile.speed,
    techniqueKeys: profile.initialTechniqueKeys,
    strategyTechniqueKeys: profile.strategyTechniqueKeys,
  };
}

describe('Pulseglass combat foundation scenario', () => {
  for (const [profileKey, speciesKey] of [
    ['combatant.species.cinderlyn.foundation', 'species.cinderlyn'],
    ['combatant.species.mirebit.foundation', 'species.mirebit'],
  ] as const) {
    it(`resolves ${speciesKey} against the reward-free practice droid reproducibly`, () => {
      const input = {
        battleId: `battle.practice.${speciesKey}`,
        seed: 20260724,
        ruleset: pulseglassCombatRuleset,
        techniques: pulseglassCombatRuleset.techniques,
        statuses: pulseglassCombatRuleset.statuses,
        player: profileSnapshot(profileKey, `player:${speciesKey}`, 'player'),
        opponent: profileSnapshot(
          'combatant.practice.signal_droid',
          'opponent:signal-droid',
          'opponent',
        ),
      } as const;

      const first = resolveDeterministicBattle(input);
      const replay = resolveDeterministicBattle(input);

      expect(first).toEqual(replay);
      expect(first.roundsCompleted).toBeLessThanOrEqual(pulseglassCombatRuleset.maximumRounds);
      expect(first.events.some((event) => event.kind === 'damage_applied')).toBe(true);
      expect(first.events.at(-1)).toMatchObject({ kind: 'battle_finished' });
      expect(pulseglassCombatRuleset.practiceEncounters[0]?.rewardPolicy).toBe('none');
    });
  }

  it('resolves Hearthloom recovery conversion with healing, cleanse, and barrier evidence', () => {
    const result = resolveDeterministicBattle({
      battleId: 'battle.practice.hearthloom-recovery',
      seed: 20260726,
      ruleset: pulseglassCombatRuleset,
      techniques: pulseglassCombatRuleset.techniques,
      statuses: pulseglassCombatRuleset.statuses,
      player: profileSnapshot(
        'combatant.species.hearthloom.foundation',
        'player:species.hearthloom',
        'player',
      ),
      opponent: profileSnapshot(
        'combatant.practice.recovery_droid',
        'opponent:recovery-droid',
        'opponent',
      ),
    });

    expect(result.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'health_changed',
          combatantId: 'player:species.hearthloom',
        }),
        expect.objectContaining({
          kind: 'status_changed',
          combatantId: 'player:species.hearthloom',
          statusKey: 'status.exposed',
          change: 'removed',
        }),
        expect.objectContaining({
          kind: 'barrier_changed',
          combatantId: 'player:species.hearthloom',
        }),
      ]),
    );
  });
});
