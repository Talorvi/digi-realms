import { describe, expect, it } from 'vitest';

import {
  EXPEDITION_DURATION_PROFILES,
  EXPEDITION_WEATHER_WINDOW_MILLISECONDS,
  expeditionWeatherAt,
  expeditionWeatherForecast,
  generateExpeditionTimeline,
  normalizeExpeditionPreparation,
} from './index.js';

function firstWeatherWindow(regionKey: string, weatherKey: string): number {
  for (let sequence = 0; sequence < 20_000; sequence += 1) {
    const at = sequence * EXPEDITION_WEATHER_WINDOW_MILLISECONDS;
    if (expeditionWeatherAt(regionKey, at).weather.key === weatherKey) return at;
  }
  throw new Error(`Unable to find ${weatherKey} for ${regionKey}`);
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
