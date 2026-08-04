import { describe, expect, it } from 'vitest';

import type {
  MyExpeditionPreparationOption,
  MyExpeditionRun,
  MyExpeditionTimelineEvent,
  MyExpeditionWeatherForecast,
} from '@digital-realms/contracts';

import {
  expeditionClock,
  expeditionEventMoment,
  expeditionForecastPeriodLabel,
  expeditionForecastRemainingLabel,
  expeditionPreparationCost,
  expeditionWeatherSymbol,
  formatExpeditionDuration,
  nextExpeditionEvent,
} from './expedition-presentation';

const run = {
  runId: 'run-1',
  petId: 'pet-1',
  petDisplayName: 'Mirebit',
  speciesKey: 'species.mirebit',
  speciesDisplayName: 'Mirebit',
  regionKey: 'region.mosslight_shallows',
  regionDisplayName: 'Mosslight Shallows',
  durationMinutes: 120,
  status: 'active',
  eventCount: 5,
  revealedEventCount: 1,
  fieldRationsPacked: false,
  medicalKitPacked: false,
  equipmentKey: null,
  departureWeatherKey: null,
  departureWeatherDisplayName: null,
  departureWeatherSummary: null,
  departureWeatherSeverity: null,
  conditionOutcomeCount: 0,
  injuryOutcomeCount: 0,
  mitigatedRiskCount: 0,
  currencyReward: null,
  partnerExperienceReward: null,
  organicMatterReward: null,
  mineralFragmentsReward: null,
  salvagedComponentsReward: null,
  medicinalSamplesReward: null,
  livingCulturesReward: null,
  anomalousResidueReward: null,
  startedAt: '2026-08-04T08:00:00.000Z',
  endsAt: '2026-08-04T10:00:00.000Z',
  completedAt: null,
  rewardsAwardedAt: null,
} as MyExpeditionRun;

describe('expedition presentation', () => {
  it('calculates bounded live progress', () => {
    expect(expeditionClock(run, Date.parse('2026-08-04T09:00:00.000Z'))).toMatchObject({
      progress: 0.5,
      remainingMilliseconds: 3_600_000,
      completed: false,
    });
    expect(expeditionClock(run, Date.parse('2026-08-04T12:00:00.000Z')).progress).toBe(1);
  });

  it('formats compact countdowns', () => {
    expect(formatExpeditionDuration(3_661_000)).toBe('1h 01m');
    expect(formatExpeditionDuration(61_000)).toBe('1m 01s');
    expect(formatExpeditionDuration(9_000)).toBe('9s');
  });

  it('finds the next unrevealed event in chronological order', () => {
    const events = [
      { ordinal: 2, revealAt: '2026-08-04T09:30:00.000Z', revealed: false },
      { ordinal: 0, revealAt: '2026-08-04T08:30:00.000Z', revealed: true },
      { ordinal: 1, revealAt: '2026-08-04T09:00:00.000Z', revealed: false },
    ] as MyExpeditionTimelineEvent[];
    expect(nextExpeditionEvent(events)?.ordinal).toBe(1);
    expect(expeditionEventMoment(events[0]!, Date.parse('2026-08-04T09:00:00.000Z'))).toBe(
      'future',
    );
  });

  it('formats only non-zero preparation material costs', () => {
    const option = {
      organicMatterCost: 2,
      mineralFragmentsCost: 0,
      salvagedComponentsCost: 1,
      medicinalSamplesCost: 0,
      livingCulturesCost: 0,
      anomalousResidueCost: 0,
    } as MyExpeditionPreparationOption;

    expect(expeditionPreparationCost(option)).toEqual([
      { kind: 'organic_matter', label: 'Organic Matter', amount: 2 },
      { kind: 'salvaged_components', label: 'Salvaged Components', amount: 1 },
    ]);
  });

  it('formats weather symbols and forecast timing', () => {
    const forecast = {
      current: true,
      weatherKey: 'weather.thunderstorm',
      startsAt: '2026-08-04T08:00:00.000Z',
      endsAt: '2026-08-04T14:00:00.000Z',
    } as MyExpeditionWeatherForecast;

    expect(expeditionWeatherSymbol(forecast.weatherKey)).toBe('ϟ');
    expect(expeditionForecastPeriodLabel(forecast, Date.parse('2026-08-04T10:00:00.000Z'))).toBe(
      'Now',
    );
    expect(expeditionForecastRemainingLabel(forecast, Date.parse('2026-08-04T10:00:00.000Z'))).toBe(
      '4h 00m remaining',
    );
  });
});
