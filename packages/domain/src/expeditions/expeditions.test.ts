import { describe, expect, it } from 'vitest';

import {
  EXPEDITION_DURATION_PROFILES,
  EXPEDITION_WEATHER_EPOCH_MILLISECONDS,
  EXPEDITION_WEATHER_WINDOW_MILLISECONDS,
  EXPEDITION_WORLD_WEATHER_SEED,
  expeditionWeatherAt,
  expeditionWeatherAtSequence,
  expeditionWeatherForecast,
  generateExpeditionTimeline,
  normalizeExpeditionPreparation,
  simulateExpeditionWorldWeather,
} from './index.js';

function firstWeatherWindow(regionKey: string, weatherKey: string): number {
  for (let sequence = 0; sequence < 20_000; sequence += 1) {
    const at = sequence * EXPEDITION_WEATHER_WINDOW_MILLISECONDS;
    if (expeditionWeatherAt(regionKey, at).weather.key === weatherKey) return at;
  }
  throw new Error(`Unable to find ${weatherKey} for ${regionKey}`);
}

function correlation(left: readonly number[], right: readonly number[]): number {
  const leftMean = left.reduce((total, value) => total + value, 0) / left.length;
  const rightMean = right.reduce((total, value) => total + value, 0) / right.length;
  let numerator = 0;
  let leftVariance = 0;
  let rightVariance = 0;
  for (let index = 0; index < left.length; index += 1) {
    const leftDelta = (left[index] ?? 0) - leftMean;
    const rightDelta = (right[index] ?? 0) - rightMean;
    numerator += leftDelta * rightDelta;
    leftVariance += leftDelta * leftDelta;
    rightVariance += rightDelta * rightDelta;
  }
  return numerator / Math.sqrt(leftVariance * rightVariance);
}

describe('expedition timeline generation', () => {
  it.each(EXPEDITION_DURATION_PROFILES)(
    'creates $eventCount ordered events for $durationMinutes minutes',
    (profile) => {
      const timeline = generateExpeditionTimeline({
        seed: `duration-${profile.durationMinutes}`,
        regionKey: 'region.mosslight_shallows',
        durationMinutes: profile.durationMinutes,
      });

      expect(timeline.events).toHaveLength(profile.eventCount);
      expect(timeline.events.map((event) => event.ordinal)).toEqual(
        Array.from({ length: profile.eventCount }, (_, index) => index),
      );
      expect(
        timeline.events.every(
          (event, index) =>
            event.revealOffsetMilliseconds > 0 &&
            event.revealOffsetMilliseconds < profile.durationMinutes * 60_000 &&
            (index === 0 ||
              event.revealOffsetMilliseconds >
                (timeline.events[index - 1]?.revealOffsetMilliseconds ?? 0)),
        ),
      ).toBe(true);
    },
  );

  it('is deterministic for the same seed and inputs', () => {
    const input = {
      seed: 'player:pet:run-1',
      regionKey: 'region.rootglass_ravine',
      durationMinutes: 360,
    } as const;

    expect(generateExpeditionTimeline(input)).toEqual(generateExpeditionTimeline(input));
  });

  it('changes the route for a different seed', () => {
    const first = generateExpeditionTimeline({
      seed: 'route-a',
      regionKey: 'region.windscar_canopy',
      durationMinutes: 720,
    });
    const second = generateExpeditionTimeline({
      seed: 'route-b',
      regionKey: 'region.windscar_canopy',
      durationMinutes: 720,
    });

    expect(first.events).not.toEqual(second.events);
  });

  it('keeps longer routes mixed between positive and negative events', () => {
    for (const durationMinutes of [120, 360, 720]) {
      const timeline = generateExpeditionTimeline({
        seed: `mixed-${durationMinutes}`,
        regionKey: 'region.mosslight_shallows',
        durationMinutes,
      });
      expect(timeline.events.some((event) => event.tone === 'positive')).toBe(true);
      expect(timeline.events.some((event) => event.tone === 'negative')).toBe(true);
    }
  });

  it('aggregates event rewards into the expedition totals', () => {
    const timeline = generateExpeditionTimeline({
      seed: 'reward-ledger',
      regionKey: 'region.rootglass_ravine',
      durationMinutes: 120,
    });
    const profile = EXPEDITION_DURATION_PROFILES.find(
      (candidate) => candidate.durationMinutes === 120,
    );

    expect(timeline.totalCurrencyReward).toBe(
      (profile?.baseCurrencyReward ?? 0) +
        timeline.events.reduce((total, event) => total + event.currencyReward, 0),
    );
    expect(timeline.totalPartnerExperienceReward).toBe(
      (profile?.basePartnerExperienceReward ?? 0) +
        timeline.events.reduce((total, event) => total + event.partnerExperienceReward, 0),
    );
    expect(Object.values(timeline.materialRewards).every((amount) => amount >= 0)).toBe(true);
  });

  it('reduces deterministic health risk when a medical kit is packed', () => {
    const base = generateExpeditionTimeline({
      seed: 'risk-mitigation-ledger',
      regionKey: 'region.windscar_canopy',
      durationMinutes: 720,
    });
    const prepared = generateExpeditionTimeline({
      seed: 'risk-mitigation-ledger',
      regionKey: 'region.windscar_canopy',
      durationMinutes: 720,
      preparation: {
        provisionKeys: ['provision.medical_kit'],
        equipmentKey: null,
      },
    });

    expect(prepared.events.map((event) => event.eventKey)).toEqual(
      base.events.map((event) => event.eventKey),
    );
    expect(
      prepared.events.every(
        (event, index) => event.riskChancePermille <= (base.events[index]?.riskChancePermille ?? 0),
      ),
    ).toBe(true);
    expect(
      prepared.events.some(
        (event, index) => event.riskChancePermille < (base.events[index]?.riskChancePermille ?? 0),
      ),
    ).toBe(true);
  });

  it('lets field rations reduce setbacks across a deterministic route sample', () => {
    let baseNegativeEvents = 0;
    let rationNegativeEvents = 0;
    for (let index = 0; index < 40; index += 1) {
      baseNegativeEvents += generateExpeditionTimeline({
        seed: `ration-sample-${index}`,
        regionKey: 'region.rootglass_ravine',
        durationMinutes: 30,
      }).events.filter((event) => event.tone === 'negative').length;
      rationNegativeEvents += generateExpeditionTimeline({
        seed: `ration-sample-${index}`,
        regionKey: 'region.rootglass_ravine',
        durationMinutes: 30,
        preparation: {
          provisionKeys: ['provision.field_rations'],
          equipmentKey: null,
        },
      }).events.filter((event) => event.tone === 'negative').length;
    }

    expect(rationNegativeEvents).toBeLessThan(baseNegativeEvents);
  });

  it('uses the sealed sample case to preserve additional materials', () => {
    let baseMaterialTotal = 0;
    let preparedMaterialTotal = 0;
    for (let index = 0; index < 20; index += 1) {
      baseMaterialTotal += Object.values(
        generateExpeditionTimeline({
          seed: `sample-case-${index}`,
          regionKey: 'region.mosslight_shallows',
          durationMinutes: 120,
        }).materialRewards,
      ).reduce((total, amount) => total + amount, 0);
      preparedMaterialTotal += Object.values(
        generateExpeditionTimeline({
          seed: `sample-case-${index}`,
          regionKey: 'region.mosslight_shallows',
          durationMinutes: 120,
          preparation: {
            provisionKeys: [],
            equipmentKey: 'equipment.sample_case',
          },
        }).materialRewards,
      ).reduce((total, amount) => total + amount, 0);
    }

    expect(preparedMaterialTotal).toBeGreaterThan(baseMaterialTotal);
  });

  it('rejects duplicate packed provisions', () => {
    expect(() =>
      normalizeExpeditionPreparation({
        provisionKeys: ['provision.field_rations', 'provision.field_rations'],
        equipmentKey: null,
      }),
    ).toThrowError(/cannot be packed twice/i);
  });

  it('builds a deterministic contiguous regional forecast', () => {
    const atMilliseconds = Date.parse('2026-08-04T11:00:00.000Z');
    const first = expeditionWeatherForecast({
      regionKey: 'region.mosslight_shallows',
      atMilliseconds,
    });
    const second = expeditionWeatherForecast({
      regionKey: 'region.mosslight_shallows',
      atMilliseconds,
    });

    expect(first).toEqual(second);
    expect(first).toHaveLength(4);
    expect(first[0]?.startsAtMilliseconds).toBeLessThanOrEqual(atMilliseconds);
    expect(first[0]?.endsAtMilliseconds).toBeGreaterThan(atMilliseconds);
    expect(
      first.every(
        (window, index) =>
          index === 0 || window.startsAtMilliseconds === first[index - 1]?.endsAtMilliseconds,
      ),
    ).toBe(true);
  });

  it('reconstructs the same seeded climate centuries backward and forward', () => {
    const tropicalYearMilliseconds = Math.round(365.2425 * 24 * 60 * 60 * 1000);
    const ancientTime = EXPEDITION_WEATHER_EPOCH_MILLISECONDS - tropicalYearMilliseconds * 500;
    const distantTime = EXPEDITION_WEATHER_EPOCH_MILLISECONDS + tropicalYearMilliseconds * 500;
    const ancient = expeditionWeatherAt('region.rootglass_ravine', ancientTime);
    const distant = expeditionWeatherAt('region.rootglass_ravine', distantTime);

    expect(ancient.sequence).toBeLessThan(0);
    expect(distant.sequence).toBeGreaterThan(0);
    expect(expeditionWeatherAt('region.rootglass_ravine', ancientTime)).toEqual(ancient);
    expect(expeditionWeatherAt('region.rootglass_ravine', distantTime)).toEqual(distant);
    expect(expeditionWeatherAtSequence('region.rootglass_ravine', ancient.sequence)).toEqual(
      ancient,
    );
  });

  it('creates a different complete weather history for a different world seed', () => {
    const first = expeditionWeatherForecast({
      regionKey: 'region.mosslight_shallows',
      atMilliseconds: EXPEDITION_WEATHER_EPOCH_MILLISECONDS,
      periods: 128,
      worldSeed: EXPEDITION_WORLD_WEATHER_SEED,
    });
    const second = expeditionWeatherForecast({
      regionKey: 'region.mosslight_shallows',
      atMilliseconds: EXPEDITION_WEATHER_EPOCH_MILLISECONDS,
      periods: 128,
      worldSeed: 'alternate-world-seed',
    });

    expect(second).toEqual(
      expeditionWeatherForecast({
        regionKey: 'region.mosslight_shallows',
        atMilliseconds: EXPEDITION_WEATHER_EPOCH_MILLISECONDS,
        periods: 128,
        worldSeed: 'alternate-world-seed',
      }),
    );
    expect(second.map((window) => window.climate)).not.toEqual(
      first.map((window) => window.climate),
    );
  });

  it('keeps global pressure systems correlated while preserving regional climates', () => {
    const regions = [
      'region.mosslight_shallows',
      'region.rootglass_ravine',
      'region.windscar_canopy',
    ] as const;
    const pressureByRegion = new Map<string, number[]>(regions.map((regionKey) => [regionKey, []]));
    for (let sequence = 0; sequence < 1024; sequence += 1) {
      for (const regionKey of regions) {
        pressureByRegion
          .get(regionKey)
          ?.push(expeditionWeatherAtSequence(regionKey, sequence).climate.pressureMilli);
      }
    }

    expect(
      correlation(pressureByRegion.get(regions[0]) ?? [], pressureByRegion.get(regions[1]) ?? []),
    ).toBeGreaterThan(0.5);
    expect(
      correlation(pressureByRegion.get(regions[1]) ?? [], pressureByRegion.get(regions[2]) ?? []),
    ).toBeGreaterThan(0.5);
    const mosslight = expeditionWeatherForecast({
      regionKey: regions[0],
      atMilliseconds: EXPEDITION_WEATHER_EPOCH_MILLISECONDS,
      periods: 512,
    });
    const averagePressureChange =
      mosslight
        .slice(1)
        .reduce(
          (total, window, index) =>
            total +
            Math.abs(
              window.climate.pressureMilli -
                (mosslight[index]?.climate.pressureMilli ?? window.climate.pressureMilli),
            ),
          0,
        ) / 511;
    expect(averagePressureChange).toBeGreaterThan(0);
    expect(averagePressureChange).toBeLessThan(100);
  });

  it('simulates distinct multi-year regional weather distributions', () => {
    const tropicalYearMilliseconds = Math.round(365.2425 * 24 * 60 * 60 * 1000);
    const simulation = simulateExpeditionWorldWeather({
      fromMilliseconds: EXPEDITION_WEATHER_EPOCH_MILLISECONDS,
      toMilliseconds: EXPEDITION_WEATHER_EPOCH_MILLISECONDS + tropicalYearMilliseconds * 2,
    });
    const count = (regionKey: string, weatherKeys: readonly string[]): number =>
      simulation.filter(
        (window) => regionKey === window.regionKey && weatherKeys.includes(window.weather.key),
      ).length;
    const regionWindowCount = simulation.length / 3;

    expect(
      count('region.mosslight_shallows', [
        'weather.soft_rain',
        'weather.heavy_rain',
        'weather.low_fog',
        'weather.thunderstorm',
      ]),
    ).toBeGreaterThan(regionWindowCount * 0.75);
    expect(
      count('region.rootglass_ravine', ['weather.clear_skies', 'weather.dry_heat']),
    ).toBeGreaterThan(regionWindowCount * 0.6);
    expect(
      count('region.windscar_canopy', ['weather.strong_wind', 'weather.thunderstorm']),
    ).toBeGreaterThan(regionWindowCount * 0.75);
  });

  it('lets severe weather increase route setbacks and raw hazard pressure', () => {
    const regionKey = 'region.windscar_canopy';
    const clearAt = firstWeatherWindow(regionKey, 'weather.clear_skies');
    const stormAt = firstWeatherWindow(regionKey, 'weather.thunderstorm');
    let clearSetbacks = 0;
    let stormSetbacks = 0;
    let clearRisk = 0;
    let stormRisk = 0;

    for (let index = 0; index < 80; index += 1) {
      const clear = generateExpeditionTimeline({
        seed: `weather-pressure-${index}`,
        regionKey,
        durationMinutes: 30,
        startedAtMilliseconds: clearAt,
      });
      const storm = generateExpeditionTimeline({
        seed: `weather-pressure-${index}`,
        regionKey,
        durationMinutes: 30,
        startedAtMilliseconds: stormAt,
      });
      clearSetbacks += clear.events.filter((event) => event.tone === 'negative').length;
      stormSetbacks += storm.events.filter((event) => event.tone === 'negative').length;
      clearRisk += clear.events.reduce((total, event) => total + event.rawRiskChancePermille, 0);
      stormRisk += storm.events.reduce((total, event) => total + event.rawRiskChancePermille, 0);
    }

    expect(stormSetbacks).toBeGreaterThan(clearSetbacks);
    expect(stormRisk).toBeGreaterThan(clearRisk);
  });

  it('snapshots weather on every route event and lets the weather cloak mitigate it', () => {
    const regionKey = 'region.windscar_canopy';
    const stormAt = firstWeatherWindow(regionKey, 'weather.thunderstorm');
    let unpreparedWeatherRisk = 0;
    let preparedWeatherRisk = 0;

    for (let index = 0; index < 80; index += 1) {
      const base = generateExpeditionTimeline({
        seed: `weather-cloak-${index}`,
        regionKey,
        durationMinutes: 30,
        startedAtMilliseconds: stormAt,
      });
      const prepared = generateExpeditionTimeline({
        seed: `weather-cloak-${index}`,
        regionKey,
        durationMinutes: 30,
        startedAtMilliseconds: stormAt,
        preparation: {
          provisionKeys: [],
          equipmentKey: 'equipment.weather_cloak',
        },
      });
      expect(base.departureWeather.weather.key).toBe('weather.thunderstorm');
      expect(base.events.every((event) => event.weatherKey === 'weather.thunderstorm')).toBe(true);
      unpreparedWeatherRisk += base.events
        .filter((event) => event.hazardKind === 'weather')
        .reduce((total, event) => total + event.riskChancePermille, 0);
      preparedWeatherRisk += prepared.events
        .filter((event) => event.hazardKind === 'weather')
        .reduce((total, event) => total + event.riskChancePermille, 0);
    }

    expect(preparedWeatherRisk).toBeLessThan(unpreparedWeatherRisk);
  });
});
