import { describe, expect, it } from 'vitest';

import type { TeamReplayBeat } from '../team/team-battle-types';
import { teamBattleAudioCueFor } from './team-battle-audio-director';

function beat(overrides: Partial<TeamReplayBeat>): TeamReplayBeat {
  const state = { round: 1, combatants: [], obstacles: [] } as const;
  return {
    id: 'team:beat',
    kind: 'round',
    round: 1,
    durationMs: 650,
    narration: 'Round 1 begins.',
    actorId: null,
    targetIds: [],
    action: null,
    stateBefore: state,
    stateAfter: state,
    rawEvents: [],
    ...overrides,
  };
}

describe('team battle audio cue director', () => {
  it('uses distinct collision timbres for every terrain material', () => {
    const materials = ['organic', 'mineral', 'constructed', 'energy'] as const;
    const cues = materials.map((materialClass) =>
      teamBattleAudioCueFor(
        beat({
          kind: 'collision',
          rawEvents: [{ kind: 'collision_damage_applied', obstacleMaterialClass: materialClass }],
        }),
      ),
    );
    expect(new Set(cues.map((cue) => cue?.frequency)).size).toBe(4);
    expect(new Set(cues.map((cue) => cue?.waveform)).size).toBe(4);
  });

  it('raises reinforcement and lowers damage for the same material', () => {
    const reinforced = teamBattleAudioCueFor(
      beat({
        kind: 'terrain',
        rawEvents: [{ kind: 'terrain_reinforced', materialClass: 'mineral' }],
      }),
    );
    const damaged = teamBattleAudioCueFor(
      beat({
        kind: 'terrain',
        rawEvents: [{ kind: 'terrain_damaged', materialClass: 'mineral' }],
      }),
    );
    expect(reinforced!.endingFrequency).toBeGreaterThan(reinforced!.frequency);
    expect(damaged!.endingFrequency).toBeLessThan(damaged!.frequency);
  });

  it('uses a rising cue for movement affinity', () => {
    const cue = teamBattleAudioCueFor(
      beat({
        kind: 'move',
        movementAffinities: [
          {
            combatantId: 'alpha:one',
            capability: 'affinity.stone',
            obstacleId: 'obstacle.field',
            speedBasisPoints: 11500,
          },
        ],
      }),
    );
    expect(cue!.endingFrequency).toBeGreaterThan(cue!.frequency);
  });
});
