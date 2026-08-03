import type {
  MyPracticeBattle,
  MyRichPracticeBattle,
  MyTeamBattle,
} from '@digital-realms/contracts';
import { describe, expect, it } from 'vitest';

import { buildBattleHistory } from './battle-history';

const practice = {
  id: 'practice:one',
  playerDisplayName: 'Rotward',
  opponentDisplayName: 'Droid',
  encounterDisplayName: 'Calibration',
  winnerSide: 'player',
  roundsCompleted: 3,
  eventCount: 12,
  createdAt: '2026-08-01T20:00:00.000Z',
} as MyPracticeBattle;

const rich = {
  id: 'rich:one',
  playerDisplayName: 'Rotward',
  opponentDisplayName: 'Droid',
  techniqueDisplayName: 'Tail Sweep',
  winnerSide: 'opponent',
  roundsCompleted: 4,
  eventCount: 18,
  createdAt: '2026-08-01T21:00:00.000Z',
} as MyRichPracticeBattle;

const team = {
  id: 'team:one',
  mode: 'pvp',
  encounterDisplayName: 'Player team battle',
  winnerSide: 'beta',
  roundsCompleted: 2,
  eventCount: 24,
  alphaCombatantCount: 2,
  betaCombatantCount: 2,
  betaController: 'player',
  betaOwnerId: 'player:self',
  createdAt: '2026-08-01T22:00:00.000Z',
} as MyTeamBattle;

describe('battle history presenter', () => {
  it('merges all replay formats in newest-first order', () => {
    const history = buildBattleHistory([practice], [rich], [team], 'player:self');
    expect(history.map((entry) => entry.kind)).toEqual(['team', 'rich', 'practice']);
  });

  it('resolves a beta-side team result from caller ownership', () => {
    const [entry] = buildBattleHistory([], [], [team], 'player:self');
    expect(entry?.outcome).toBe('victory');
    expect(entry?.routeName).toBe('team-battle-replay');
  });
});
