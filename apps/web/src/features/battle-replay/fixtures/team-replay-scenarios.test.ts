import { describe, expect, it } from 'vitest';

import { buildTeamBattleReplayTimeline } from '../team/team-battle-director';
import { teamReplayScenarios } from './team-replay-scenarios';

describe('team replay diagnostic scenarios', () => {
  it('uses canonical stage-appropriate matchups instead of synthetic diagnostic opponents', () => {
    const scenarios = new Map(teamReplayScenarios.map((scenario) => [scenario.key, scenario]));
    const speciesFor = (key: string): readonly string[] =>
      scenarios.get(key)?.combatants.map((combatant) => combatant.speciesKey) ?? [];
    const championSpecies = new Set([
      'species.rampartusk',
      'species.gravemaw',
      'species.veilwing',
      'species.kilnkin',
      'species.patchmire',
      'species.skyribbon',
      'species.tidecoil',
    ]);

    expect(speciesFor('rookie-projectile-duel')).toEqual(['species.cinderlyn', 'species.mirebit']);
    for (const key of [
      'guardian-support-formation',
      'terrain-control-trial',
      'four-by-four-crossfire',
    ]) {
      expect(
        speciesFor(key).every((speciesKey) => championSpecies.has(speciesKey)),
        key,
      ).toBe(true);
    }
    expect(
      teamReplayScenarios
        .flatMap((scenario) => scenario.combatants)
        .every((combatant) => !combatant.displayName.includes('Signal Drone')),
    ).toBe(true);
    expect(
      scenarios
        .get('one-versus-six-horde')
        ?.combatants.filter((combatant) => combatant.side === 'beta')
        .every((combatant) => combatant.displayName.startsWith('Wild ')),
    ).toBe(true);
  });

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

  it('keeps diagnostic technique geometry and forced movement aligned with canonical content', () => {
    const expectedSpatialProfiles = new Map([
      ['technique.shared.body.tail_sweep', 'spatial.cone_close'],
      ['technique.shared.body.rallying_roar', 'spatial.party_aura'],
      ['technique.shared.ember.cinder_fan', 'spatial.cone_mid'],
      ['technique.shared.current.riptide_arc', 'spatial.line_arc'],
      ['technique.shared.gale.crosswind_barrage', 'spatial.line_barrage'],
      ['technique.shared.gale.tailwind_path', 'spatial.party_aura'],
      ['technique.shared.stone.faultline_wave', 'spatial.line_fault'],
      ['technique.shared.stone.unstable_ground', 'spatial.battlefield_field'],
      ['technique.shared.resonance.resonant_wave', 'spatial.circle_control'],
      ['technique.shared.resonance.harmonic_lattice', 'spatial.party_aura'],
    ]);

    for (const scenario of teamReplayScenarios) {
      for (const storedEvent of scenario.events) {
        const event = JSON.parse(storedEvent.eventJson) as Record<string, unknown>;
        const techniqueKey = typeof event.techniqueKey === 'string' ? event.techniqueKey : null;
        if (storedEvent.kind === 'technique_used' && techniqueKey) {
          const expectedProfile = expectedSpatialProfiles.get(techniqueKey);
          if (expectedProfile) {
            expect(event.spatialProfileKey, `${scenario.key}:${techniqueKey}`).toBe(
              expectedProfile,
            );
          }
        }
        if (storedEvent.kind !== 'forced_movement_applied' || !techniqueKey) continue;
        if (techniqueKey === 'technique.shared.current.riptide_arc') {
          expect(event.mode, `${scenario.key}:${techniqueKey}`).toBe('pull');
        }
        if (techniqueKey === 'technique.shared.body.tail_sweep') {
          expect(event.mode, `${scenario.key}:${techniqueKey}`).toBe('push');
        }
      }
    }
  });
});
