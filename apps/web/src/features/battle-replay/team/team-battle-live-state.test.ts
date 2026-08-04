import { describe, expect, it } from 'vitest';

import type { TeamReplayBeat, TeamReplayState } from './team-battle-types';
import {
  interpolateTeamReplayState,
  replayFeedbackProgress,
  replayImpactProgress,
  replayProjectileProgress,
} from './team-battle-live-state';

function state(x: number, health: number, defeated: boolean): TeamReplayState {
  return Object.freeze({
    round: 1,
    obstacles: Object.freeze([]),
    combatants: Object.freeze([
      Object.freeze({
        combatantId: 'beta:target',
        side: 'beta' as const,
        speciesKey: 'species.target',
        displayName: 'Target',
        ordinal: 0,
        maximumHealth: 1000,
        health,
        energy: 300,
        barrier: health > 0 ? 200 : 0,
        defeated,
        statuses: Object.freeze([]),
        presentationPosition: Object.freeze({ x, y: 3 }),
      }),
    ]),
  });
}

const beat: TeamReplayBeat = Object.freeze({
  id: 'beat:live',
  kind: 'move',
  round: 1,
  tick: 10,
  durationMs: 1000,
  narration: 'Target moves and is defeated.',
  actorId: 'beta:target',
  movingActorIds: Object.freeze(['beta:target']),
  targetIds: Object.freeze(['beta:target']),
  action: null,
  stateBefore: state(2, 1000, false),
  stateAfter: state(8, 0, true),
  rawEvents: Object.freeze([]),
});

describe('live team replay state', () => {
  it('moves continuously while delaying resolved health and defeat until impact', () => {
    const halfway = interpolateTeamReplayState(beat, 0.5).combatants[0]!;
    const resolving = interpolateTeamReplayState(beat, 0.84).combatants[0]!;
    const complete = interpolateTeamReplayState(beat, 1).combatants[0]!;

    expect(halfway.presentationPosition.x).toBeCloseTo(5);
    expect(halfway.health).toBe(1000);
    expect(halfway.defeated).toBe(false);
    expect(resolving.health).toBe(500);
    expect(resolving.barrier).toBe(100);
    expect(resolving.defeated).toBe(false);
    expect(complete.presentationPosition.x).toBe(8);
    expect(complete.health).toBe(0);
    expect(complete.defeated).toBe(true);
  });

  it('interpolates forced displacement at impact instead of teleporting', () => {
    const displacementBeat: TeamReplayBeat = Object.freeze({
      ...beat,
      id: 'beat:displacement',
      kind: 'displacement',
      actorId: null,
      movingActorIds: Object.freeze([]),
    });

    expect(
      interpolateTeamReplayState(displacementBeat, 0.5).combatants[0]!.presentationPosition.x,
    ).toBe(2);
    expect(
      interpolateTeamReplayState(displacementBeat, 0.84).combatants[0]!.presentationPosition.x,
    ).toBeCloseTo(5);
    expect(
      interpolateTeamReplayState(displacementBeat, 1).combatants[0]!.presentationPosition.x,
    ).toBe(8);
  });

  it('derives projectile, impact and feedback phases from one replay clock', () => {
    expect(replayProjectileProgress(0.34)).toBeCloseTo(0.5);
    expect(replayImpactProgress(0.5)).toBe(0);
    expect(replayImpactProgress(0.84)).toBeCloseTo(0.5);
    expect(replayFeedbackProgress(0.68)).toBe(0);
    expect(replayFeedbackProgress(1)).toBe(1);
  });
});
