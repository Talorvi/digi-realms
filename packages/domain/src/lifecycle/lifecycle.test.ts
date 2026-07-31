import { describe, expect, it } from 'vitest';

import {
  advancePartnerCareState,
  applyCareEffect,
  applyCareAction,
  applyCleaning,
  calculateIncubationReadyAt,
  careStatMaximum,
  evaluateHatchReadiness,
  setPartnerSleepState,
} from './index.js';

describe('care effects', () => {
  it('applies bounded ambient deltas while preserving sleep state', () => {
    expect(
      applyCareEffect(
        { satiety: 99_500, energy: 500, hygiene: 50_000, mood: 50_000, asleep: true },
        { satiety: 2_000, energy: -1_000, hygiene: 0, mood: 500 },
      ),
    ).toEqual({
      satiety: 100_000,
      energy: 0,
      hygiene: 50_000,
      mood: 50_500,
      asleep: true,
    });
  });
});

describe('egg incubation lifecycle', () => {
  it('calculates readiness from an explicit duration', () => {
    expect(calculateIncubationReadyAt(1_000, 600)).toBe(601_000);
  });

  it('requires both elapsed time and acknowledgement', () => {
    expect(
      evaluateHatchReadiness({
        status: 'incubating',
        now: 599_999,
        readyAt: 600_000,
        acknowledgementCompletedAt: null,
        acknowledgementRequired: true,
      }),
    ).toEqual({
      ready: false,
      blockers: ['egg.not_mature', 'egg.acknowledgement_missing'],
    });

    expect(
      evaluateHatchReadiness({
        status: 'incubating',
        now: 600_000,
        readyAt: 600_000,
        acknowledgementCompletedAt: 100,
        acknowledgementRequired: true,
      }),
    ).toEqual({ ready: true, blockers: [] });
  });

  it('never marks an already hatched egg ready again', () => {
    expect(
      evaluateHatchReadiness({
        status: 'hatched',
        now: 900_000,
        readyAt: 600_000,
        acknowledgementCompletedAt: 100,
        acknowledgementRequired: true,
      }),
    ).toEqual({ ready: false, blockers: ['egg.already_hatched'] });
  });

  it('rejects invalid schedule inputs', () => {
    expect(() => calculateIncubationReadyAt(-1, 600)).toThrow(
      expect.objectContaining({ code: 'egg.invalid_started_at' }),
    );
    expect(() => calculateIncubationReadyAt(0, 1.5)).toThrow(
      expect.objectContaining({ code: 'egg.invalid_incubation_duration' }),
    );
  });
});

describe('elapsed-time partner care', () => {
  const rates = {
    awake: { satiety: -6000, energy: -3000, hygiene: -2000, mood: -1000 },
    asleep: { satiety: -3000, energy: 12000, hygiene: -1000, mood: 2000 },
  } as const;
  const snapshot = {
    satiety: 80_000,
    energy: 80_000,
    hygiene: 100_000,
    mood: 80_000,
    asleep: false,
  } as const;
  const remainders = { satiety: 0n, energy: 0n, hygiene: 0n, mood: 0n } as const;

  it('produces the same state for one long calculation and many short calculations', () => {
    const direct = advancePartnerCareState({
      snapshot,
      remainders,
      from: 0,
      to: 5_432_109,
      rates,
    });
    const first = advancePartnerCareState({
      snapshot,
      remainders,
      from: 0,
      to: 1_234_567,
      rates,
    });
    const second = advancePartnerCareState({
      snapshot: first.snapshot,
      remainders: first.remainders,
      from: 1_234_567,
      to: 5_432_109,
      rates,
    });

    expect(second).toEqual(direct);
  });

  it('recovers energy during sleep while freezing routine care decay', () => {
    const restRates = {
      ...rates,
      asleep: { satiety: 0, energy: 12_500, hygiene: 0, mood: 0 },
    } as const;
    const result = advancePartnerCareState({
      snapshot: { ...snapshot, asleep: true },
      remainders,
      from: 0,
      to: 3_600_000,
      rates: restRates,
    });

    expect(result.snapshot).toMatchObject({ satiety: 80_000, energy: 92_500, asleep: true });
  });

  it('clamps action effects and rejects training without enough energy', () => {
    expect(
      applyCareAction(snapshot, {
        satiety: 25_000,
        energy: 5_000,
        hygiene: -1_000,
        mood: 30_000,
      }),
    ).toMatchObject({ satiety: careStatMaximum, mood: careStatMaximum });
    expect(() =>
      applyCareAction(
        { ...snapshot, energy: 5_000 },
        { satiety: -3_000, energy: -10_000, hygiene: -1_000, mood: 2_000 },
      ),
    ).toThrow(/enough energy/);
  });

  it('supports cleaning and explicit sleep transitions', () => {
    const cleaned = applyCleaning({ ...snapshot, hygiene: 20_000 }, 100_000, 3_000);
    expect(cleaned).toMatchObject({ hygiene: 100_000, mood: 83_000 });
    expect(setPartnerSleepState(cleaned, true).asleep).toBe(true);
    expect(() => setPartnerSleepState({ ...cleaned, asleep: true }, true)).toThrow(
      /already asleep/,
    );
  });
});
