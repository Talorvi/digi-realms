import { DomainInvariantError } from '../common/errors.js';

export const WORLD_DAY_MILLISECONDS = 24 * 60 * 60 * 1000;
export const WORLD_CALENDAR_RULESET_VERSION = 'first-reach-ifc-1';

export type WorldMonthKey =
  | 'month.brumel'
  | 'month.rivia'
  | 'month.viren'
  | 'month.floren'
  | 'month.aureth'
  | 'month.celes'
  | 'month.sol'
  | 'month.zephra'
  | 'month.fructa'
  | 'month.vesper'
  | 'month.nivara'
  | 'month.umbrin'
  | 'month.stillara';

export type WorldWeekdayKey =
  | 'weekday.luma'
  | 'weekday.terra'
  | 'weekday.virida'
  | 'weekday.caela'
  | 'weekday.fera'
  | 'weekday.vespera'
  | 'weekday.noctis';

export type WorldMonthPhaseKey = 'phase.opening' | 'phase.rising' | 'phase.crest' | 'phase.turning';

export type WorldSeasonKey =
  | 'season.rootwake'
  | 'season.bloomreach'
  | 'season.high_sol'
  | 'season.driftfall'
  | 'season.deepquiet';

export type WorldSpecialDayKey = 'special_day.leap_day' | 'special_day.year_day';

export interface WorldMonthDefinition {
  readonly key: WorldMonthKey;
  readonly displayName: string;
  readonly ordinal: number;
  readonly seasonKey: WorldSeasonKey;
}

export interface WorldWeekdayDefinition {
  readonly key: WorldWeekdayKey;
  readonly displayName: string;
  readonly ordinal: number;
}

export interface WorldMonthPhaseDefinition {
  readonly key: WorldMonthPhaseKey;
  readonly displayName: string;
  readonly ordinal: number;
}

export interface WorldSeasonDefinition {
  readonly key: WorldSeasonKey;
  readonly displayName: string;
  readonly summary: string;
  readonly temperatureBiasMilli: number;
  readonly moistureBiasMilli: number;
  readonly instabilityBiasMilli: number;
  readonly biologicalActivityMilli: number;
}

export interface WorldCalendarDate {
  readonly dateKey: string;
  readonly year: number;
  readonly gregorianDate: string;
  readonly dayOfYear: number;
  readonly leapYear: boolean;
  readonly monthKey: WorldMonthKey | null;
  readonly monthDisplayName: string | null;
  readonly monthOrdinal: number | null;
  readonly dayOfMonth: number | null;
  readonly weekOfMonth: number | null;
  readonly weekdayKey: WorldWeekdayKey | null;
  readonly weekdayDisplayName: string | null;
  readonly phaseKey: WorldMonthPhaseKey | null;
  readonly phaseDisplayName: string | null;
  readonly seasonKey: WorldSeasonKey;
  readonly seasonDisplayName: string;
  readonly specialDayKey: WorldSpecialDayKey | null;
  readonly specialDayDisplayName: string | null;
  readonly startsAtMilliseconds: number;
  readonly endsAtMilliseconds: number;
}

export interface WorldSeasonalClimateState {
  readonly seasonKey: WorldSeasonKey;
  readonly seasonDisplayName: string;
  readonly annualPhaseMilli: number;
  readonly temperatureDeltaMilli: number;
  readonly moistureDeltaMilli: number;
  readonly instabilityDeltaMilli: number;
  readonly biologicalActivityMilli: number;
}

export type FirstReachLocationKey =
  | 'settlement.nova_nest'
  | 'region.mosslight_shallows'
  | 'region.rootglass_ravine'
  | 'region.windscar_canopy';

export type FirstReachLocationKind = 'settlement' | 'expedition_region';

export interface FirstReachLocationDefinition {
  readonly key: FirstReachLocationKey;
  readonly kind: FirstReachLocationKind;
  readonly displayName: string;
  readonly summary: string;
  readonly positionXMilli: number;
  readonly positionYMilli: number;
  readonly elevationMilli: number;
  readonly adjacentLocationKeys: readonly FirstReachLocationKey[];
  readonly lockedContinuation: string;
}

export interface RegionalSeasonExpression {
  readonly expressionKey: string;
  readonly locationKey: FirstReachLocationKey;
  readonly locationDisplayName: string;
  readonly seasonKey: WorldSeasonKey;
  readonly seasonDisplayName: string;
  readonly displayName: string;
  readonly summary: string;
  readonly temperatureModifierMilli: number;
  readonly moistureModifierMilli: number;
  readonly windModifierMilli: number;
  readonly instabilityModifierMilli: number;
  readonly biologicalActivityModifierMilli: number;
}

export const WORLD_MONTHS: readonly WorldMonthDefinition[] = Object.freeze([
  Object.freeze({
    key: 'month.brumel',
    displayName: 'Brumel',
    ordinal: 1,
    seasonKey: 'season.rootwake',
  }),
  Object.freeze({
    key: 'month.rivia',
    displayName: 'Rivia',
    ordinal: 2,
    seasonKey: 'season.rootwake',
  }),
  Object.freeze({
    key: 'month.viren',
    displayName: 'Viren',
    ordinal: 3,
    seasonKey: 'season.rootwake',
  }),
  Object.freeze({
    key: 'month.floren',
    displayName: 'Floren',
    ordinal: 4,
    seasonKey: 'season.bloomreach',
  }),
  Object.freeze({
    key: 'month.aureth',
    displayName: 'Aureth',
    ordinal: 5,
    seasonKey: 'season.bloomreach',
  }),
  Object.freeze({
    key: 'month.celes',
    displayName: 'Celes',
    ordinal: 6,
    seasonKey: 'season.bloomreach',
  }),
  Object.freeze({ key: 'month.sol', displayName: 'Sol', ordinal: 7, seasonKey: 'season.high_sol' }),
  Object.freeze({
    key: 'month.zephra',
    displayName: 'Zephra',
    ordinal: 8,
    seasonKey: 'season.driftfall',
  }),
  Object.freeze({
    key: 'month.fructa',
    displayName: 'Fructa',
    ordinal: 9,
    seasonKey: 'season.driftfall',
  }),
  Object.freeze({
    key: 'month.vesper',
    displayName: 'Vesper',
    ordinal: 10,
    seasonKey: 'season.driftfall',
  }),
  Object.freeze({
    key: 'month.nivara',
    displayName: 'Nivara',
    ordinal: 11,
    seasonKey: 'season.deepquiet',
  }),
  Object.freeze({
    key: 'month.umbrin',
    displayName: 'Umbrin',
    ordinal: 12,
    seasonKey: 'season.deepquiet',
  }),
  Object.freeze({
    key: 'month.stillara',
    displayName: 'Stillara',
    ordinal: 13,
    seasonKey: 'season.deepquiet',
  }),
]);

export const WORLD_WEEKDAYS: readonly WorldWeekdayDefinition[] = Object.freeze([
  Object.freeze({ key: 'weekday.luma', displayName: 'Luma', ordinal: 1 }),
  Object.freeze({ key: 'weekday.terra', displayName: 'Terra', ordinal: 2 }),
  Object.freeze({ key: 'weekday.virida', displayName: 'Virida', ordinal: 3 }),
  Object.freeze({ key: 'weekday.caela', displayName: 'Caela', ordinal: 4 }),
  Object.freeze({ key: 'weekday.fera', displayName: 'Fera', ordinal: 5 }),
  Object.freeze({ key: 'weekday.vespera', displayName: 'Vespera', ordinal: 6 }),
  Object.freeze({ key: 'weekday.noctis', displayName: 'Noctis', ordinal: 7 }),
]);

export const WORLD_MONTH_PHASES: readonly WorldMonthPhaseDefinition[] = Object.freeze([
  Object.freeze({ key: 'phase.opening', displayName: 'Opening', ordinal: 1 }),
  Object.freeze({ key: 'phase.rising', displayName: 'Rising', ordinal: 2 }),
  Object.freeze({ key: 'phase.crest', displayName: 'Crest', ordinal: 3 }),
  Object.freeze({ key: 'phase.turning', displayName: 'Turning', ordinal: 4 }),
]);

export const WORLD_SEASONS: readonly WorldSeasonDefinition[] = Object.freeze([
  Object.freeze({
    key: 'season.rootwake',
    displayName: 'Rootwake',
    summary: 'Cold ground loosens, channels reopen, and the first migrations begin.',
    temperatureBiasMilli: -180,
    moistureBiasMilli: 100,
    instabilityBiasMilli: -30,
    biologicalActivityMilli: 520,
  }),
  Object.freeze({
    key: 'season.bloomreach',
    displayName: 'Bloomreach',
    summary: 'Growth, nesting, medicinal abundance, and territorial activity reach outward.',
    temperatureBiasMilli: 140,
    moistureBiasMilli: 120,
    instabilityBiasMilli: 80,
    biologicalActivityMilli: 840,
  }),
  Object.freeze({
    key: 'season.high_sol',
    displayName: 'High Sol',
    summary: 'Heat, storms, rapid flowering, and short-lived anomalies peak together.',
    temperatureBiasMilli: 360,
    moistureBiasMilli: -20,
    instabilityBiasMilli: 280,
    biologicalActivityMilli: 920,
  }),
  Object.freeze({
    key: 'season.driftfall',
    displayName: 'Driftfall',
    summary: 'Seeds travel, water recedes, resources mature, and long migrations cross the Reach.',
    temperatureBiasMilli: 80,
    moistureBiasMilli: -160,
    instabilityBiasMilli: 20,
    biologicalActivityMilli: 680,
  }),
  Object.freeze({
    key: 'season.deepquiet',
    displayName: 'Deepquiet',
    summary: 'Dormancy, cold clarity, exposed ruins, and preserved traces shape the land.',
    temperatureBiasMilli: -360,
    moistureBiasMilli: -40,
    instabilityBiasMilli: -180,
    biologicalActivityMilli: 260,
  }),
]);

export const FIRST_REACH_LOCATIONS: readonly FirstReachLocationDefinition[] = Object.freeze([
  Object.freeze({
    key: 'settlement.nova_nest',
    kind: 'settlement',
    displayName: 'Nova Nest',
    summary: 'A sheltered nursery settlement where the mapped roads of the First Reach meet.',
    positionXMilli: 0,
    positionYMilli: 0,
    elevationMilli: 80,
    adjacentLocationKeys: Object.freeze<FirstReachLocationKey[]>([
      'region.mosslight_shallows',
      'region.rootglass_ravine',
      'region.windscar_canopy',
    ]),
    lockedContinuation: 'Western paths hint at Bloomhollow and the Verdant Bloomwilds.',
  }),
  Object.freeze({
    key: 'region.mosslight_shallows',
    kind: 'expedition_region',
    displayName: 'Mosslight Shallows',
    summary: 'A flooded lowland of shallow channels, moss, roots, fog, and medicinal growth.',
    positionXMilli: -360,
    positionYMilli: 420,
    elevationMilli: -420,
    adjacentLocationKeys: Object.freeze<FirstReachLocationKey[]>(['settlement.nova_nest']),
    lockedContinuation: 'A southern waterway continues toward Moonroot Marsh and the coast.',
  }),
  Object.freeze({
    key: 'region.rootglass_ravine',
    kind: 'expedition_region',
    displayName: 'Rootglass Ravine',
    summary: 'Living roots cross translucent mineral strata and the remains of buried structures.',
    positionXMilli: 520,
    positionYMilli: 80,
    elevationMilli: 160,
    adjacentLocationKeys: Object.freeze<FirstReachLocationKey[]>(['settlement.nova_nest']),
    lockedContinuation: 'The eastern descent leads toward Deep Circuit ruins and Gearford.',
  }),
  Object.freeze({
    key: 'region.windscar_canopy',
    kind: 'expedition_region',
    displayName: 'Windscar Canopy',
    summary: 'An elevated forest edge of suspended paths, migrating seeds, and exposed currents.',
    positionXMilli: 120,
    positionYMilli: -520,
    elevationMilli: 760,
    adjacentLocationKeys: Object.freeze<FirstReachLocationKey[]>(['settlement.nova_nest']),
    lockedContinuation:
      'A northern pass rises toward Thunderpeak, Stormwatch, and Cloudveil routes.',
  }),
]);

const seasonExpressionSeed: Readonly<
  Record<
    FirstReachLocationKey,
    Readonly<
      Record<
        WorldSeasonKey,
        Omit<
          RegionalSeasonExpression,
          | 'expressionKey'
          | 'locationKey'
          | 'locationDisplayName'
          | 'seasonKey'
          | 'seasonDisplayName'
        >
      >
    >
  >
> = {
  'settlement.nova_nest': {
    'season.rootwake': {
      displayName: 'Open Channels',
      summary: 'Runoff returns to the settlement gardens and field paths reopen.',
      temperatureModifierMilli: -40,
      moistureModifierMilli: 60,
      windModifierMilli: 0,
      instabilityModifierMilli: 0,
      biologicalActivityModifierMilli: 60,
    },
    'season.bloomreach': {
      displayName: 'Nursery Bloom',
      summary: 'Courtyards fill with nursery growth, pollinators, and medicinal stalls.',
      temperatureModifierMilli: 40,
      moistureModifierMilli: 60,
      windModifierMilli: 0,
      instabilityModifierMilli: 20,
      biologicalActivityModifierMilli: 120,
    },
    'season.high_sol': {
      displayName: 'Lantern Sol',
      summary:
        'Shade cloths, storm bells, and night markets keep the settlement active through the heat.',
      temperatureModifierMilli: 80,
      moistureModifierMilli: -20,
      windModifierMilli: 20,
      instabilityModifierMilli: 80,
      biologicalActivityModifierMilli: 80,
    },
    'season.driftfall': {
      displayName: 'Returning Paths',
      summary: 'Migrants, seed traders, and expedition crews converge before the cold.',
      temperatureModifierMilli: 20,
      moistureModifierMilli: -40,
      windModifierMilli: 20,
      instabilityModifierMilli: 0,
      biologicalActivityModifierMilli: 20,
    },
    'season.deepquiet': {
      displayName: 'Hearth Archive',
      summary:
        'Public halls become warm archives for stories, repairs, and preserved field records.',
      temperatureModifierMilli: -60,
      moistureModifierMilli: 0,
      windModifierMilli: -20,
      instabilityModifierMilli: -40,
      biologicalActivityModifierMilli: -40,
    },
  },
  'region.mosslight_shallows': {
    'season.rootwake': {
      displayName: 'Channelwake',
      summary: 'Cold fog lifts from reopened channels while new shoots break the waterline.',
      temperatureModifierMilli: -80,
      moistureModifierMilli: 140,
      windModifierMilli: -20,
      instabilityModifierMilli: 0,
      biologicalActivityModifierMilli: 100,
    },
    'season.bloomreach': {
      displayName: 'Medicine Bloom',
      summary: 'Medicinal mats, living cultures, and nesting life spread across the warm shallows.',
      temperatureModifierMilli: 40,
      moistureModifierMilli: 180,
      windModifierMilli: -20,
      instabilityModifierMilli: 40,
      biologicalActivityModifierMilli: 180,
    },
    'season.high_sol': {
      displayName: 'Sporetempest',
      summary: 'Warm rain, sudden spores, and compact storms transform familiar water routes.',
      temperatureModifierMilli: 120,
      moistureModifierMilli: 180,
      windModifierMilli: 40,
      instabilityModifierMilli: 220,
      biologicalActivityModifierMilli: 160,
    },
    'season.driftfall': {
      displayName: 'Rootwalk',
      summary:
        'Receding water exposes root bridges, caches, and tracks hidden during wetter months.',
      temperatureModifierMilli: 20,
      moistureModifierMilli: -120,
      windModifierMilli: 20,
      instabilityModifierMilli: -20,
      biologicalActivityModifierMilli: -20,
    },
    'season.deepquiet': {
      displayName: 'Stillwater Memory',
      summary:
        'Cold, motionless pools preserve prints, fragments, and old paths with unusual clarity.',
      temperatureModifierMilli: -120,
      moistureModifierMilli: 40,
      windModifierMilli: -60,
      instabilityModifierMilli: -100,
      biologicalActivityModifierMilli: -80,
    },
  },
  'region.rootglass_ravine': {
    'season.rootwake': {
      displayName: 'Mineral Seep',
      summary: 'Thaw pressure pushes mineral-rich water through fresh root fractures.',
      temperatureModifierMilli: -40,
      moistureModifierMilli: 100,
      windModifierMilli: 0,
      instabilityModifierMilli: 20,
      biologicalActivityModifierMilli: 40,
    },
    'season.bloomreach': {
      displayName: 'Root Pressure',
      summary: 'Rapid root growth widens old cracks and exposes unstable layers.',
      temperatureModifierMilli: 80,
      moistureModifierMilli: 80,
      windModifierMilli: 0,
      instabilityModifierMilli: 60,
      biologicalActivityModifierMilli: 80,
    },
    'season.high_sol': {
      displayName: 'Glassheat',
      summary:
        'Stored heat makes deep seams visible while the ravine floor becomes exhausting to cross.',
      temperatureModifierMilli: 260,
      moistureModifierMilli: -160,
      windModifierMilli: 20,
      instabilityModifierMilli: 100,
      biologicalActivityModifierMilli: -20,
    },
    'season.driftfall': {
      displayName: 'Dust Reveal',
      summary: 'Dry currents uncover salvage, inscriptions, and mineral edges along old terraces.',
      temperatureModifierMilli: 80,
      moistureModifierMilli: -180,
      windModifierMilli: 60,
      instabilityModifierMilli: 20,
      biologicalActivityModifierMilli: -40,
    },
    'season.deepquiet': {
      displayName: 'Frost Fracture',
      summary: 'Cold opens hairline cracks and creates precise but hazardous mineral routes.',
      temperatureModifierMilli: -180,
      moistureModifierMilli: -40,
      windModifierMilli: 0,
      instabilityModifierMilli: -80,
      biologicalActivityModifierMilli: -100,
    },
  },
  'region.windscar_canopy': {
    'season.rootwake': {
      displayName: 'Rising Currents',
      summary: 'New thermal currents carry nesting calls and the first long-distance scouts.',
      temperatureModifierMilli: -60,
      moistureModifierMilli: 40,
      windModifierMilli: 100,
      instabilityModifierMilli: 60,
      biologicalActivityModifierMilli: 100,
    },
    'season.bloomreach': {
      displayName: 'Seedflight',
      summary: 'Dense growth releases vast seed flights through crowded aerial routes.',
      temperatureModifierMilli: 40,
      moistureModifierMilli: 80,
      windModifierMilli: 100,
      instabilityModifierMilli: 80,
      biologicalActivityModifierMilli: 160,
    },
    'season.high_sol': {
      displayName: 'Storm Crown',
      summary: 'Lightning, violent updrafts, and charged canopy bridges dominate the heights.',
      temperatureModifierMilli: 100,
      moistureModifierMilli: 60,
      windModifierMilli: 220,
      instabilityModifierMilli: 260,
      biologicalActivityModifierMilli: 80,
    },
    'season.driftfall': {
      displayName: 'Long Migration',
      summary: 'Heavy seed fall and migrating flocks turn stable routes into moving corridors.',
      temperatureModifierMilli: 20,
      moistureModifierMilli: -80,
      windModifierMilli: 140,
      instabilityModifierMilli: 40,
      biologicalActivityModifierMilli: 80,
    },
    'season.deepquiet': {
      displayName: 'Clear Horizon',
      summary: 'Icy currents strip haze from the canopy and reveal distant locked routes.',
      temperatureModifierMilli: -220,
      moistureModifierMilli: -60,
      windModifierMilli: 120,
      instabilityModifierMilli: -60,
      biologicalActivityModifierMilli: -100,
    },
  },
};

function makeUtcDate(year: number, monthIndex: number, day: number): Date {
  const date = new Date(0);
  date.setUTCFullYear(year, monthIndex, day);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

function assertValidTimestamp(timestampMilliseconds: number): Date {
  if (!Number.isSafeInteger(timestampMilliseconds)) {
    throw new DomainInvariantError('world.timestamp_invalid', 'World time must be a safe integer');
  }
  const date = new Date(timestampMilliseconds);
  if (Number.isNaN(date.getTime())) {
    throw new DomainInvariantError(
      'world.timestamp_invalid',
      'World time is outside the supported date range',
    );
  }
  return date;
}

export function isGregorianLeapYear(year: number): boolean {
  if (!Number.isInteger(year)) {
    throw new DomainInvariantError('world.year_invalid', 'World year must be an integer');
  }
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function requireWorldSeason(key: WorldSeasonKey): WorldSeasonDefinition {
  const definition = WORLD_SEASONS.find((entry) => entry.key === key);
  if (!definition) {
    throw new DomainInvariantError('world.season_unknown', `Unknown world season: ${key}`);
  }
  return definition;
}

export function requireFirstReachLocation(key: string): FirstReachLocationDefinition {
  const definition = FIRST_REACH_LOCATIONS.find((entry) => entry.key === key);
  if (!definition) {
    throw new DomainInvariantError(
      'world.location_unknown',
      `Unknown First Reach location: ${key}`,
    );
  }
  return definition;
}

export function worldCalendarAt(timestampMilliseconds: number): WorldCalendarDate {
  const source = assertValidTimestamp(timestampMilliseconds);
  const year = source.getUTCFullYear();
  const startsAt = makeUtcDate(year, source.getUTCMonth(), source.getUTCDate()).getTime();
  const endsAt = startsAt + WORLD_DAY_MILLISECONDS;
  const yearStart = makeUtcDate(year, 0, 1).getTime();
  const dayOfYear = Math.floor((startsAt - yearStart) / WORLD_DAY_MILLISECONDS) + 1;
  const leapYear = isGregorianLeapYear(year);
  const yearLength = leapYear ? 366 : 365;
  const gregorianDate = `${year.toString().padStart(4, '0')}-${String(source.getUTCMonth() + 1).padStart(2, '0')}-${String(source.getUTCDate()).padStart(2, '0')}`;

  if (dayOfYear === yearLength) {
    const season = requireWorldSeason('season.deepquiet');
    return Object.freeze({
      dateKey: `world-date:${year}:year-day`,
      year,
      gregorianDate,
      dayOfYear,
      leapYear,
      monthKey: null,
      monthDisplayName: null,
      monthOrdinal: null,
      dayOfMonth: null,
      weekOfMonth: null,
      weekdayKey: null,
      weekdayDisplayName: null,
      phaseKey: null,
      phaseDisplayName: null,
      seasonKey: season.key,
      seasonDisplayName: season.displayName,
      specialDayKey: 'special_day.year_day',
      specialDayDisplayName: 'Day of Returning Paths',
      startsAtMilliseconds: startsAt,
      endsAtMilliseconds: endsAt,
    });
  }

  if (leapYear && dayOfYear === 169) {
    const season = requireWorldSeason('season.high_sol');
    return Object.freeze({
      dateKey: `world-date:${year}:leap-day`,
      year,
      gregorianDate,
      dayOfYear,
      leapYear,
      monthKey: null,
      monthDisplayName: null,
      monthOrdinal: null,
      dayOfMonth: null,
      weekOfMonth: null,
      weekdayKey: null,
      weekdayDisplayName: null,
      phaseKey: null,
      phaseDisplayName: null,
      seasonKey: season.key,
      seasonDisplayName: season.displayName,
      specialDayKey: 'special_day.leap_day',
      specialDayDisplayName: 'The Between Day',
      startsAtMilliseconds: startsAt,
      endsAtMilliseconds: endsAt,
    });
  }

  const regularDayIndex = leapYear && dayOfYear > 169 ? dayOfYear - 2 : dayOfYear - 1;
  const monthIndex = Math.floor(regularDayIndex / 28);
  const month = WORLD_MONTHS[monthIndex];
  if (!month) {
    throw new DomainInvariantError('world.calendar_invalid', 'Unable to resolve world month');
  }
  const dayOfMonth = (regularDayIndex % 28) + 1;
  const weekOfMonth = Math.floor((dayOfMonth - 1) / 7) + 1;
  const weekday = WORLD_WEEKDAYS[(dayOfMonth - 1) % 7];
  const phase = WORLD_MONTH_PHASES[weekOfMonth - 1];
  const season = requireWorldSeason(month.seasonKey);
  if (!weekday || !phase) {
    throw new DomainInvariantError('world.calendar_invalid', 'Unable to resolve world week data');
  }
  return Object.freeze({
    dateKey: `world-date:${year}:${month.key}:${dayOfMonth}`,
    year,
    gregorianDate,
    dayOfYear,
    leapYear,
    monthKey: month.key,
    monthDisplayName: month.displayName,
    monthOrdinal: month.ordinal,
    dayOfMonth,
    weekOfMonth,
    weekdayKey: weekday.key,
    weekdayDisplayName: weekday.displayName,
    phaseKey: phase.key,
    phaseDisplayName: phase.displayName,
    seasonKey: season.key,
    seasonDisplayName: season.displayName,
    specialDayKey: null,
    specialDayDisplayName: null,
    startsAtMilliseconds: startsAt,
    endsAtMilliseconds: endsAt,
  });
}

export function worldSeasonalClimateAt(timestampMilliseconds: number): WorldSeasonalClimateState {
  const calendar = worldCalendarAt(timestampMilliseconds);
  const season = requireWorldSeason(calendar.seasonKey);
  const yearStart = makeUtcDate(calendar.year, 0, 1).getTime();
  const nextYearStart = makeUtcDate(calendar.year + 1, 0, 1).getTime();
  const annualPhase = (calendar.startsAtMilliseconds - yearStart) / (nextYearStart - yearStart);
  const annualTemperatureWave = -Math.cos(annualPhase * Math.PI * 2);
  return Object.freeze({
    seasonKey: season.key,
    seasonDisplayName: season.displayName,
    annualPhaseMilli: Math.round(annualPhase * 1000),
    temperatureDeltaMilli: Math.round(
      annualTemperatureWave * 420 + season.temperatureBiasMilli * 0.35,
    ),
    moistureDeltaMilli: season.moistureBiasMilli,
    instabilityDeltaMilli: season.instabilityBiasMilli,
    biologicalActivityMilli: season.biologicalActivityMilli,
  });
}

export function regionalSeasonExpression(
  locationKey: FirstReachLocationKey,
  seasonKey: WorldSeasonKey,
): RegionalSeasonExpression {
  const location = requireFirstReachLocation(locationKey);
  const season = requireWorldSeason(seasonKey);
  const seed = seasonExpressionSeed[locationKey][seasonKey];
  return Object.freeze({
    expressionKey: `${locationKey}:${seasonKey}`,
    locationKey,
    locationDisplayName: location.displayName,
    seasonKey,
    seasonDisplayName: season.displayName,
    ...seed,
  });
}

export function regionalSeasonExpressionAt(
  locationKey: FirstReachLocationKey,
  timestampMilliseconds: number,
): RegionalSeasonExpression {
  return regionalSeasonExpression(locationKey, worldCalendarAt(timestampMilliseconds).seasonKey);
}

export function worldCalendarDisplayName(calendar: WorldCalendarDate): string {
  if (calendar.specialDayDisplayName) return `${calendar.specialDayDisplayName}, ${calendar.year}`;
  return `${calendar.weekdayDisplayName}, ${calendar.dayOfMonth} ${calendar.monthDisplayName} ${calendar.year}`;
}
