import { describe, expect, it } from 'vitest';

import {
  defaultTeamDeploymentSlots,
  isTeamDeploymentSlotKey,
  teamDeploymentSlots,
  teamTactics,
} from './team-tactics';

describe('predefined team tactics', () => {
  it('offers a bounded list of player-facing tactical intents', () => {
    expect(teamTactics.map((tactic) => tactic.key)).toEqual([
      'balanced',
      'focus_fire',
      'break_frontline',
      'controlled_advance',
    ]);
  });

  it('exposes the complete 4x2 deployment zone', () => {
    expect(teamDeploymentSlots.map((slot) => slot.key)).toEqual([
      'front_1',
      'front_2',
      'front_3',
      'front_4',
      'back_1',
      'back_2',
      'back_3',
      'back_4',
    ]);
    expect(isTeamDeploymentSlotKey('back_4')).toBe(true);
    expect(isTeamDeploymentSlotKey('middle_2')).toBe(false);
  });

  it('creates unique default deployment slots inside the four-partner bound', () => {
    expect(defaultTeamDeploymentSlots(4)).toEqual(['front_1', 'front_2', 'front_3', 'front_4']);
    expect(defaultTeamDeploymentSlots(20)).toHaveLength(4);
    expect(defaultTeamDeploymentSlots(-2)).toEqual([]);
  });
});
