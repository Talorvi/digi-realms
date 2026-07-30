import { describe, expect, it } from 'vitest';

import {
  assessHigherEvolutionBattleRecord,
  createPartnerBattleRecord,
  enterBattleRecordForm,
  partnerLifetimeWinRatioPermille,
  recordPartnerBattleOutcome,
  resolveHigherEvolutionBattleRoll,
} from './battle-record.js';

function recordMany(outcomes: readonly ('win' | 'loss' | 'draw')[], formSequence = 0) {
  return outcomes.reduce(recordPartnerBattleOutcome, createPartnerBattleRecord(formSequence));
}

describe('partner battle records', () => {
  it('tracks wins, losses, and draws in both scopes', () => {
    const snapshot = recordMany(['win', 'loss', 'draw', 'win']);
    expect(snapshot).toMatchObject({
      currentFormBattles: 4,
      currentFormWins: 2,
      currentFormLosses: 1,
      currentFormDraws: 1,
      lifetimeBattles: 4,
      lifetimeWins: 2,
      lifetimeLosses: 1,
      lifetimeDraws: 1,
    });
    expect(partnerLifetimeWinRatioPermille(snapshot)).toBe(500);
  });

  it('resets only current-form counters on evolution', () => {
    const before = recordMany(['win', 'loss', 'win'], 2);
    const after = enterBattleRecordForm(before, 3);
    expect(after).toMatchObject({
      formSequence: 3,
      currentFormBattles: 0,
      currentFormWins: 0,
      lifetimeBattles: 3,
      lifetimeWins: 2,
      lifetimeLosses: 1,
    });
  });

  it('requires fifteen battles in the current form before assigning a chance band', () => {
    const snapshot = recordMany(Array.from({ length: 14 }, () => 'win' as const));
    expect(assessHigherEvolutionBattleRecord(snapshot)).toMatchObject({
      band: 'insufficient_battles',
      chancePermille: 0,
      currentFormBattlesReady: false,
    });
  });

  it.each([
    { wins: 12, losses: 3, band: 'guaranteed', chancePermille: 1_000 },
    { wins: 11, losses: 4, band: 'elevated', chancePermille: 700 },
    { wins: 6, losses: 9, band: 'possible', chancePermille: 400 },
    { wins: 5, losses: 10, band: 'blocked', chancePermille: 0 },
  ] as const)(
    'maps $wins wins and $losses losses to $band',
    ({ wins, losses, band, chancePermille }) => {
      const snapshot = recordMany([
        ...Array.from({ length: wins }, () => 'win' as const),
        ...Array.from({ length: losses }, () => 'loss' as const),
      ]);
      expect(assessHigherEvolutionBattleRecord(snapshot)).toMatchObject({
        band,
        chancePermille,
        currentFormBattlesReady: true,
      });
    },
  );

  it('counts a draw as a completed battle but not as a win', () => {
    const snapshot = recordMany([
      ...Array.from({ length: 12 }, () => 'win' as const),
      ...Array.from({ length: 3 }, () => 'draw' as const),
    ]);
    expect(partnerLifetimeWinRatioPermille(snapshot)).toBe(800);
    expect(assessHigherEvolutionBattleRecord(snapshot).band).toBe('guaranteed');
  });

  it('does not consume random rolls for blocked or guaranteed bands', () => {
    const blocked = assessHigherEvolutionBattleRecord(
      recordMany(Array.from({ length: 15 }, () => 'loss' as const)),
    );
    expect(resolveHigherEvolutionBattleRoll(blocked, null)).toEqual({
      outcome: 'blocked',
      chancePermille: 0,
      rollPermille: null,
      succeeded: false,
    });

    const guaranteed = assessHigherEvolutionBattleRecord(
      recordMany(Array.from({ length: 15 }, () => 'win' as const)),
    );
    expect(resolveHigherEvolutionBattleRoll(guaranteed, null)).toEqual({
      outcome: 'succeeded',
      chancePermille: 1_000,
      rollPermille: null,
      succeeded: true,
    });
  });

  it('resolves probabilistic bands at the strict permille boundary', () => {
    const possible = assessHigherEvolutionBattleRecord(
      recordMany([
        ...Array.from({ length: 6 }, () => 'win' as const),
        ...Array.from({ length: 9 }, () => 'loss' as const),
      ]),
    );
    expect(resolveHigherEvolutionBattleRoll(possible, 399).succeeded).toBe(true);
    expect(resolveHigherEvolutionBattleRoll(possible, 400).succeeded).toBe(false);
  });

  it('rejects missing rolls for probabilistic bands', () => {
    const possible = assessHigherEvolutionBattleRecord(
      recordMany([
        ...Array.from({ length: 6 }, () => 'win' as const),
        ...Array.from({ length: 9 }, () => 'loss' as const),
      ]),
    );
    expect(() => resolveHigherEvolutionBattleRoll(possible, null)).toThrow(
      'A probabilistic higher-evolution band requires a roll between 0 and 999',
    );
  });
});
