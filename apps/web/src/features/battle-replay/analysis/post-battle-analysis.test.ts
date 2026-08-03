import { describe, expect, it } from 'vitest';

import type { BattleReplayBeat, BattleReplaySummary } from '../types';
import { buildPostBattleAnalysis } from './post-battle-analysis';

const state = {
  round: 1,
  field: null,
  player: {
    combatantId: 'pet:one',
    displayName: 'Rotward',
    speciesKey: 'species.rotward',
    maximumHealth: 100,
    health: 100,
    energy: 500,
    barrier: 0,
    barrierStyle: null,
    statuses: [],
  },
  opponent: {
    combatantId: 'droid:one',
    displayName: 'Droid',
    speciesKey: 'species.replay_opponent',
    maximumHealth: 100,
    health: 100,
    energy: 500,
    barrier: 0,
    barrierStyle: null,
    statuses: [],
  },
} as const;

function summary(winnerSide: BattleReplaySummary['winnerSide']): BattleReplaySummary {
  return {
    id: 'battle:one',
    kind: 'practice',
    playerSpeciesKey: 'species.rotward',
    playerDisplayName: 'Rotward',
    opponentDisplayName: 'Droid',
    winnerSide,
    reason: 'team_defeated',
    roundsCompleted: 3,
    eventCount: 8,
    playerMaximumHealth: 100,
    playerFinalHealth: winnerSide === 'player' ? 70 : 0,
    playerFinalEnergy: 100,
    playerFinalBarrier: 0,
    opponentMaximumHealth: 100,
    opponentFinalHealth: winnerSide === 'opponent' ? 70 : 0,
    opponentFinalEnergy: 100,
    opponentFinalBarrier: 0,
  };
}

function actionBeat(
  actorSide: 'player' | 'opponent',
  damage: number,
  hit = true,
): BattleReplayBeat {
  const targetSide = actorSide === 'player' ? 'opponent' : 'player';
  return {
    id: `${actorSide}:${damage}`,
    kind: 'action',
    round: 1,
    durationMs: 1000,
    narration: 'Action.',
    pressureLevel: 0,
    importance: 'routine',
    cameraCue: 'wide',
    stateBefore: state,
    stateAfter: state,
    action: {
      actorSide,
      targetSide,
      techniqueKey: 'technique.quick_claw',
      techniqueName: 'Quick Claw',
      hit,
      damage,
      barrierAbsorbed: 0,
      healing: 0,
      barrierGain: 0,
      statusChanges: [],
      fieldChange: null,
      reactionTriggered: false,
      school: 'body',
      archetype: 'contact',
      motion: 'slash',
      trajectory: 'dash',
      impactStyle: 'physical',
      barrierStyle: 'neutral',
      durationClass: 'quick',
      screenShake: 'subtle',
      preferredCameraCue: 'tracking_contact',
      occurrence: 1,
    },
    rawEvents: [],
  };
}

describe('post battle analysis', () => {
  it('explains a victory from measurable replay differences', () => {
    const analysis = buildPostBattleAnalysis(
      [actionBeat('player', 80), actionBeat('opponent', 20, false)],
      summary('player'),
    );
    expect(analysis.outcome).toBe('victory');
    expect(analysis.headline).toContain('You won because');
    expect(analysis.reasons).toHaveLength(3);
    expect(analysis.reasons.some((reason) => reason.key === 'damage')).toBe(true);
  });

  it('turns the largest disadvantage into an actionable next step', () => {
    const analysis = buildPostBattleAnalysis(
      [actionBeat('player', 0, false), actionBeat('opponent', 90)],
      summary('opponent'),
    );
    expect(analysis.outcome).toBe('defeat');
    expect(analysis.headline).toContain('You lost because');
    expect(analysis.nextStep.length).toBeGreaterThan(20);
  });

  it('uses a favorable factor in a victory headline even when a disadvantage is larger', () => {
    const narrowVictory = {
      ...summary('player'),
      playerFinalHealth: 10,
      opponentFinalHealth: 0,
    };
    const analysis = buildPostBattleAnalysis(
      [actionBeat('player', 10), actionBeat('opponent', 90)],
      narrowVictory,
    );
    expect(analysis.headline).toBe('You won because survival margin.');
  });
});
