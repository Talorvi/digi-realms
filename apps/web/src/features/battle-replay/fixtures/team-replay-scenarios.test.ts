import { describe, expect, it } from 'vitest';

import { buildTeamBattleReplayTimeline } from '../team/team-battle-director';
import { teamReplayScenarios } from './team-replay-scenarios';

describe('team replay diagnostic scenarios', () => {
  it('keeps every fixture complete, ordered and replayable from both perspectives', () => {
    for (const scenario of teamReplayScenarios) {
      expect(scenario.battle.eventCount, scenario.key).toBe(scenario.events.length);
      expect(
        scenario.combatants.filter((combatant) => combatant.side === 'alpha'),
        scenario.key,
      ).toHaveLength(scenario.battle.alphaCombatantCount);
      expect(
        scenario.combatants.filter((combatant) => combatant.side === 'beta'),
        scenario.key,
      ).toHaveLength(scenario.battle.betaCombatantCount);
      expect(
        scenario.events.map((event) => event.sequence),
        scenario.key,
      ).toEqual(scenario.events.map((_, index) => index));
      expect(scenario.events[0]?.kind, scenario.key).toBe('battle_started');
      expect(scenario.events.at(-1)?.kind, scenario.key).toBe('battle_finished');
      expect(
        scenario.events.some((event) => event.kind === 'round_started'),
        scenario.key,
      ).toBe(false);
      expect(JSON.parse(scenario.events[0]!.eventJson)).toMatchObject({
        timelineMode: 'continuous',
      });

      for (const ownSide of ['alpha', 'beta'] as const) {
        const timeline = buildTeamBattleReplayTimeline(
          scenario.battle,
          scenario.combatants,
          scenario.events,
          ownSide,
        );
        const beatKinds = new Set(timeline.beats.map((beat) => beat.kind));
        const finalBeat = timeline.beats.at(-1)!;
        expect(timeline.beats[0]?.kind, `${scenario.key}:${ownSide}`).toBe('intro');
        expect(finalBeat.kind, `${scenario.key}:${ownSide}`).toBe('finish');
        expect(finalBeat.tick, `${scenario.key}:${ownSide}:finish-tick`).toBeGreaterThanOrEqual(
          timeline.beats.at(-2)?.tick ?? 0,
        );
        if (scenario.battle.reason === 'team_defeated') {
          const losingSide = scenario.battle.winnerSide === 'alpha' ? 'beta' : 'alpha';
          expect(
            scenario.combatants
              .filter((combatant) => combatant.side === losingSide)
              .every((combatant) => combatant.defeated && combatant.finalHealth === 0),
            `${scenario.key}:persisted-elimination`,
          ).toBe(true);
          expect(
            finalBeat.stateAfter.combatants.filter(
              (combatant) =>
                combatant.side === losingSide && combatant.health > 0 && !combatant.defeated,
            ),
            `${scenario.key}:${ownSide}:visible-survivors`,
          ).toHaveLength(0);
          expect(finalBeat.narration, `${scenario.key}:${ownSide}:finish-copy`).toContain(
            'eliminating the opposing team',
          );
        }
        expect(
          new Set(timeline.beats.map((beat) => beat.id)).size,
          `${scenario.key}:${ownSide}`,
        ).toBe(timeline.beats.length);
        for (const expectedKind of scenario.expectedBeatKinds) {
          expect(beatKinds.has(expectedKind as never), `${scenario.key}:${expectedKind}`).toBe(
            true,
          );
        }
      }
    }
  });

  it('covers every supported roster density and adaptive battlefield profile', () => {
    const rosterShapes = new Set(
      teamReplayScenarios.map(
        (scenario) =>
          `${scenario.battle.alphaCombatantCount}v${scenario.battle.betaCombatantCount}`,
      ),
    );
    const battlefieldProfiles = new Set(
      teamReplayScenarios.map((scenario) => {
        const started = JSON.parse(scenario.events[0]!.eventJson) as {
          battlefield?: { profileKey?: string };
        };
        return started.battlefield?.profileKey;
      }),
    );

    expect(rosterShapes).toEqual(new Set(['1v1', '2v2', '3v3', '4v4', '1v6', '4v16']));
    expect(battlefieldProfiles).toEqual(
      new Set([
        'battlefield.compact',
        'battlefield.standard',
        'battlefield.large',
        'battlefield.horde',
      ]),
    );
    expect(
      Math.max(
        ...teamReplayScenarios.map(
          (scenario) => scenario.battle.alphaCombatantCount + scenario.battle.betaCombatantCount,
        ),
      ),
    ).toBe(20);
  });
});
