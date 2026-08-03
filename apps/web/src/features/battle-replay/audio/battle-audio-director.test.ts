import { describe, expect, it } from 'vitest';

import type { BattleReplayBeat } from '../types';
import { battleAudioCueFor } from './battle-audio-director';

function beat(overrides: Partial<BattleReplayBeat>): BattleReplayBeat {
  return {
    id: 'battle:beat',
    kind: 'round',
    round: 1,
    durationMs: 650,
    narration: 'Round 1 begins.',
    pressureLevel: 0,
    importance: 'routine',
    cameraCue: 'wide',
    stateBefore: {} as BattleReplayBeat['stateBefore'],
    stateAfter: {} as BattleReplayBeat['stateAfter'],
    action: null,
    rawEvents: [],
    ...overrides,
  };
}

describe('battle audio cue director', () => {
  it('raises the round cue when battle pressure is active', () => {
    const calm = battleAudioCueFor(beat({ pressureLevel: 0 }));
    const pressured = battleAudioCueFor(beat({ pressureLevel: 3 }));
    expect(pressured!.frequency).toBeGreaterThan(calm!.frequency);
  });

  it('uses a longer resolving cue for the finish beat', () => {
    expect(battleAudioCueFor(beat({ kind: 'finish' }))!.durationMs).toBeGreaterThan(
      battleAudioCueFor(beat({ kind: 'round' }))!.durationMs,
    );
  });
});
