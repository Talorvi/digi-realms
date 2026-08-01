import { describe, expect, it } from 'vitest';

import type { BattleReplayBeat } from '../types';
import { resolveBattleCameraFrame } from './camera-presentation';

const beat = {
  id: 'battle:action:1',
  kind: 'action',
  round: 1,
  durationMs: 1500,
  narration: 'Quick Claw lands.',
  pressureLevel: 0,
  importance: 'critical',
  cameraCue: 'tracking_contact',
  stateBefore: {},
  stateAfter: {},
  rawEvents: [],
  action: {
    actorSide: 'player',
    targetSide: 'opponent',
    archetype: 'contact',
    trajectory: 'dash',
    screenShake: 'medium',
  },
} as unknown as BattleReplayBeat;

describe('battle camera presentation', () => {
  it('moves from actor anticipation to target impact', () => {
    expect(resolveBattleCameraFrame(beat, 'anticipation')).toMatchObject({
      focus: 'player',
      xPercent: 7.5,
    });
    expect(resolveBattleCameraFrame(beat, 'impact')).toMatchObject({
      focus: 'opponent',
      xPercent: -7.5,
      zoom: 1.12,
      shakePixels: 4,
    });
  });

  it('returns to a neutral frame during recovery', () => {
    expect(resolveBattleCameraFrame(beat, 'recovery')).toEqual({
      focus: 'center',
      xPercent: 0,
      yPercent: 0,
      zoom: 1,
      shakePixels: 0,
    });
  });
});
