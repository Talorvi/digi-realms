import { describe, expect, it } from 'vitest';

import {
  FIRST_REACH_LOCATIONS,
  WORLD_MONTHS,
  WORLD_WEEKDAYS,
  isGregorianLeapYear,
  regionalSeasonExpressionAt,
  worldCalendarAt,
  worldCalendarDisplayName,
  worldSeasonalClimateAt,
} from './index.js';

function utc(year: number, monthIndex: number, day: number): number {
  const date = new Date(0);
  date.setUTCFullYear(year, monthIndex, day);
  date.setUTCHours(12, 0, 0, 0);
  return date.getTime();
}

describe('International Fixed Calendar world time', () => {
  it('defines thirteen original months and seven stable weekdays', () => {
    expect(WORLD_MONTHS.map((month) => month.displayName)).toEqual([
      'Brumel',
      'Rivia',
      'Viren',
      'Floren',
      'Aureth',
      'Celes',
      'Sol',
      'Zephra',
      'Fructa',
      'Vesper',
      'Nivara',
      'Umbrin',
      'Stillara',
    ]);
    expect(WORLD_WEEKDAYS.map((weekday) => weekday.displayName)).toEqual([
      'Luma',
      'Terra',
      'Virida',
      'Caela',
      'Fera',
      'Vespera',
      'Noctis',
    ]);
  });

  it('maps ordinary dates into equal 28-day months', () => {
    const first = worldCalendarAt(utc(2026, 0, 1));
    const twentyEighth = worldCalendarAt(utc(2026, 0, 28));
    const nextMonth = worldCalendarAt(utc(2026, 0, 29));

    expect(first).toMatchObject({
      monthDisplayName: 'Brumel',
      dayOfMonth: 1,
      weekdayDisplayName: 'Luma',
      weekOfMonth: 1,
      phaseDisplayName: 'Opening',
    });
    expect(twentyEighth).toMatchObject({
      monthDisplayName: 'Brumel',
      dayOfMonth: 28,
      weekdayDisplayName: 'Noctis',
      weekOfMonth: 4,
      phaseDisplayName: 'Turning',
    });
    expect(nextMonth).toMatchObject({
      monthDisplayName: 'Rivia',
      dayOfMonth: 1,
      weekdayDisplayName: 'Luma',
    });
  });

  it('places Leap Day outside weeks between Celes and Sol', () => {
    const before = worldCalendarAt(utc(2028, 5, 16));
    const leapDay = worldCalendarAt(utc(2028, 5, 17));
    const after = worldCalendarAt(utc(2028, 5, 18));

    expect(before).toMatchObject({
      monthDisplayName: 'Celes',
      dayOfMonth: 28,
      weekdayDisplayName: 'Noctis',
    });
    expect(leapDay).toMatchObject({
      specialDayKey: 'special_day.leap_day',
      specialDayDisplayName: 'The Between Day',
      monthKey: null,
      weekdayKey: null,
      seasonKey: 'season.high_sol',
    });
    expect(after).toMatchObject({
      monthDisplayName: 'Sol',
      dayOfMonth: 1,
      weekdayDisplayName: 'Luma',
    });
  });

  it('places Year Day outside the final month and week', () => {
    const finalMonthDay = worldCalendarAt(utc(2026, 11, 30));
    const yearDay = worldCalendarAt(utc(2026, 11, 31));

    expect(finalMonthDay).toMatchObject({
      monthDisplayName: 'Stillara',
      dayOfMonth: 28,
      weekdayDisplayName: 'Noctis',
    });
    expect(yearDay).toMatchObject({
      specialDayKey: 'special_day.year_day',
      specialDayDisplayName: 'Day of Returning Paths',
      monthKey: null,
      weekdayKey: null,
      seasonKey: 'season.deepquiet',
    });
  });

  it('uses the Gregorian leap-year rule including century exceptions', () => {
    expect(isGregorianLeapYear(1900)).toBe(false);
    expect(isGregorianLeapYear(2000)).toBe(true);
    expect(isGregorianLeapYear(2100)).toBe(false);
    expect(isGregorianLeapYear(2400)).toBe(true);
  });

  it('resolves stable seasons, regional expressions, and display names', () => {
    const highSol = worldCalendarAt(utc(2026, 5, 20));
    const deepquiet = worldCalendarAt(utc(2026, 9, 10));
    const mosslight = regionalSeasonExpressionAt('region.mosslight_shallows', utc(2026, 5, 20));
    const rootglass = regionalSeasonExpressionAt('region.rootglass_ravine', utc(2026, 5, 20));

    expect(highSol.seasonKey).toBe('season.high_sol');
    expect(deepquiet.seasonKey).toBe('season.deepquiet');
    expect(mosslight.displayName).toBe('Sporetempest');
    expect(rootglass.displayName).toBe('Glassheat');
    expect(mosslight.moistureModifierMilli).toBeGreaterThan(rootglass.moistureModifierMilli);
    expect(worldCalendarDisplayName(highSol)).toContain('Sol');
    expect(FIRST_REACH_LOCATIONS).toHaveLength(4);
  });

  it('provides continuous annual climate context with seasonal biases', () => {
    const winter = worldSeasonalClimateAt(utc(2026, 0, 10));
    const sol = worldSeasonalClimateAt(utc(2026, 5, 25));

    expect(winter.seasonKey).toBe('season.rootwake');
    expect(sol.seasonKey).toBe('season.high_sol');
    expect(sol.temperatureDeltaMilli).toBeGreaterThan(winter.temperatureDeltaMilli);
    expect(sol.instabilityDeltaMilli).toBeGreaterThan(winter.instabilityDeltaMilli);
  });
});
