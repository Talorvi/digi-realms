import { describe, expect, it } from 'vitest';

import {
  advancePartnerCareAcrossRoutine,
  resolveDailyRoutineWindow,
  splitDailyRoutineSegments,
  type DailyRoutineConfig,
} from './index.js';

const warsawRoutine: DailyRoutineConfig = Object.freeze({
  timezone: 'Europe/Warsaw',
  wakeLocalMinute: 7 * 60,
  activeDurationMinutes: 16 * 60,
  restDurationMinutes: 8 * 60,
});

describe('daily partner rhythm', () => {
  it('uses a fixed 07:00–23:00 local active window', () => {
    const atWake = resolveDailyRoutineWindow(Date.UTC(2026, 6, 31, 5, 0), warsawRoutine);
    expect(atWake).toMatchObject({
      state: 'awake',
      startedAt: Date.UTC(2026, 6, 31, 5, 0),
      endsAt: Date.UTC(2026, 6, 31, 21, 0),
    });
    expect(resolveDailyRoutineWindow(Date.UTC(2026, 6, 31, 21, 0), warsawRoutine)).toMatchObject({
      state: 'scheduled_rest',
      endsAt: Date.UTC(2026, 7, 1, 5, 0),
    });
  });

  it('respects DST while preserving local wake and rest times', () => {
    const springRest = resolveDailyRoutineWindow(Date.UTC(2026, 2, 29, 1, 30), warsawRoutine);
    expect(springRest).toMatchObject({
      state: 'scheduled_rest',
      startedAt: Date.UTC(2026, 2, 28, 22, 0),
      endsAt: Date.UTC(2026, 2, 29, 5, 0),
    });
    const autumnRest = resolveDailyRoutineWindow(Date.UTC(2026, 9, 25, 2, 30), warsawRoutine);
    expect(autumnRest).toMatchObject({
      state: 'scheduled_rest',
      startedAt: Date.UTC(2026, 9, 24, 21, 0),
      endsAt: Date.UTC(2026, 9, 25, 6, 0),
    });
  });

  it('splits long offline intervals into deterministic active and rest segments', () => {
    const segments = splitDailyRoutineSegments({
      from: Date.UTC(2026, 6, 31, 20, 0),
      to: Date.UTC(2026, 7, 1, 6, 0),
      config: warsawRoutine,
    });
    expect(segments).toEqual([
      { state: 'awake', from: Date.UTC(2026, 6, 31, 20, 0), to: Date.UTC(2026, 6, 31, 21, 0) },
      {
        state: 'scheduled_rest',
        from: Date.UTC(2026, 6, 31, 21, 0),
        to: Date.UTC(2026, 7, 1, 5, 0),
      },
      { state: 'awake', from: Date.UTC(2026, 7, 1, 5, 0), to: Date.UTC(2026, 7, 1, 6, 0) },
    ]);
  });

  it('freezes hunger and hygiene while recovering energy during scheduled rest', () => {
    const result = advancePartnerCareAcrossRoutine({
      snapshot: {
        satiety: 80_000,
        energy: 20_000,
        hygiene: 80_000,
        mood: 80_000,
        asleep: false,
      },
      remainders: { satiety: 0n, energy: 0n, hygiene: 0n, mood: 0n },
      from: Date.UTC(2026, 6, 31, 20, 0),
      to: Date.UTC(2026, 7, 1, 6, 0),
      rates: {
        awake: { satiety: -6_000, energy: -3_000, hygiene: -2_000, mood: -1_000 },
        asleep: { satiety: 0, energy: 12_500, hygiene: 0, mood: 0 },
      },
      routine: warsawRoutine,
    });
    expect(result.snapshot).toEqual({
      satiety: 68_000,
      energy: 97_000,
      hygiene: 76_000,
      mood: 78_000,
      asleep: false,
    });
  });

  it('allows an early rest interval without changing the next wake time', () => {
    const segments = splitDailyRoutineSegments({
      from: Date.UTC(2026, 6, 31, 19, 0),
      to: Date.UTC(2026, 7, 1, 6, 0),
      config: warsawRoutine,
      forcedRest: {
        from: Date.UTC(2026, 6, 31, 19, 30),
        to: Date.UTC(2026, 7, 1, 5, 0),
      },
    });
    expect(segments).toEqual([
      { state: 'awake', from: Date.UTC(2026, 6, 31, 19, 0), to: Date.UTC(2026, 6, 31, 19, 30) },
      {
        state: 'scheduled_rest',
        from: Date.UTC(2026, 6, 31, 19, 30),
        to: Date.UTC(2026, 7, 1, 5, 0),
      },
      { state: 'awake', from: Date.UTC(2026, 7, 1, 5, 0), to: Date.UTC(2026, 7, 1, 6, 0) },
    ]);
  });
});
