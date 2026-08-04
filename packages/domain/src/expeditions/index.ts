import { DomainInvariantError } from '../common/errors.js';

export type ExpeditionEventTone = 'positive' | 'negative' | 'neutral';
export type ExpeditionHazardKind = 'terrain' | 'weather' | 'exertion' | 'contamination';
export type ExpeditionAdverseOutcome = 'none' | 'condition' | 'injury';
export type ExpeditionWeatherKey =
  | 'weather.clear_skies'
  | 'weather.soft_rain'
  | 'weather.heavy_rain'
  | 'weather.low_fog'
  | 'weather.strong_wind'
  | 'weather.dry_heat'
  | 'weather.cold_snap'
  | 'weather.thunderstorm';
export type ExpeditionWeatherSeverity = 'calm' | 'mild' | 'harsh' | 'severe';
export type ExpeditionMaterialKind =
  | 'organic_matter'
  | 'mineral_fragments'
  | 'salvaged_components'
  | 'medicinal_samples'
  | 'living_cultures'
  | 'anomalous_residue';
export type ExpeditionProvisionKey = 'provision.field_rations' | 'provision.medical_kit';
export type ExpeditionEquipmentKey =
  'equipment.weather_cloak' | 'equipment.climbing_harness' | 'equipment.sample_case';

export interface ExpeditionMaterialCost {
  readonly materialKind: ExpeditionMaterialKind;
  readonly amount: number;
}

export interface ExpeditionProvisionDefinition {
  readonly key: ExpeditionProvisionKey;
  readonly displayName: string;
  readonly summary: string;
  readonly costs: readonly ExpeditionMaterialCost[];
  readonly negativeToneReductionPermille: number;
  readonly riskReductionPermille: number;
  readonly partnerExperienceBonusPermille: number;
}

export interface ExpeditionEquipmentDefinition {
  readonly key: ExpeditionEquipmentKey;
  readonly displayName: string;
  readonly summary: string;
  readonly costs: readonly ExpeditionMaterialCost[];
  readonly repairCosts: readonly ExpeditionMaterialCost[];
  readonly maxDurability: number;
  readonly protectedHazards: readonly ExpeditionHazardKind[];
  readonly matchingHazardRiskReductionPermille: number;
  readonly materialBonusPermille: number;
}

export interface ExpeditionPreparationSelection {
  readonly provisionKeys: readonly ExpeditionProvisionKey[];
  readonly equipmentKey: ExpeditionEquipmentKey | null;
}

export interface ExpeditionRegionDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
  readonly difficulty: 'gentle' | 'standard' | 'demanding';
  readonly materialPool: readonly ExpeditionMaterialKind[];
}

export interface ExpeditionWeatherDefinition {
  readonly key: ExpeditionWeatherKey;
  readonly displayName: string;
  readonly summary: string;
  readonly severity: ExpeditionWeatherSeverity;
  readonly setbackShiftPermille: number;
  readonly hazardRiskModifiers: Readonly<Record<ExpeditionHazardKind, number>>;
  readonly materialBonusPermille: Readonly<Partial<Record<ExpeditionMaterialKind, number>>>;
}

export interface ExpeditionWeatherWindow {
  readonly regionKey: string;
  readonly sequence: number;
  readonly weather: ExpeditionWeatherDefinition;
  readonly startsAtMilliseconds: number;
  readonly endsAtMilliseconds: number;
}

interface ExpeditionRegionWeatherWeight {
  readonly weatherKey: ExpeditionWeatherKey;
  readonly weight: number;
}

interface ExpeditionRegionWeatherProfile {
  readonly regionKey: string;
  readonly weights: readonly ExpeditionRegionWeatherWeight[];
}

export interface ExpeditionDurationProfile {
  readonly durationMinutes: number;
  readonly displayName: string;
  readonly eventCount: number;
  readonly baseCurrencyReward: number;
  readonly basePartnerExperienceReward: number;
  readonly riskBonusPermille: number;
}

export interface GeneratedExpeditionTimelineEvent {
  readonly ordinal: number;
  readonly revealOffsetMilliseconds: number;
  readonly eventKey: string;
  readonly tone: ExpeditionEventTone;
  readonly title: string;
  readonly summary: string;
  readonly currencyReward: number;
  readonly materialKind: ExpeditionMaterialKind | null;
  readonly materialAmount: number;
  readonly partnerExperienceReward: number;
  readonly hazardKind: ExpeditionHazardKind | null;
  readonly rawRiskChancePermille: number;
  readonly riskChancePermille: number;
  readonly riskRollPermille: number;
  readonly adverseOutcome: ExpeditionAdverseOutcome;
  readonly mitigationKey: ExpeditionProvisionKey | ExpeditionEquipmentKey | null;
  readonly weatherKey: ExpeditionWeatherKey;
  readonly weatherDisplayName: string;
  readonly weatherSummary: string;
  readonly weatherSeverity: ExpeditionWeatherSeverity;
  readonly weatherWindowStartsAtMilliseconds: number;
  readonly weatherWindowEndsAtMilliseconds: number;
}

export interface GeneratedExpeditionTimeline {
  readonly region: ExpeditionRegionDefinition;
  readonly duration: ExpeditionDurationProfile;
  readonly events: readonly GeneratedExpeditionTimelineEvent[];
  readonly totalCurrencyReward: number;
  readonly totalPartnerExperienceReward: number;
  readonly materialRewards: Readonly<Record<ExpeditionMaterialKind, number>>;
  readonly conditionOutcomeCount: number;
  readonly injuryOutcomeCount: number;
  readonly mitigatedRiskCount: number;
  readonly preparation: ExpeditionPreparationSelection;
  readonly departureWeather: ExpeditionWeatherWindow;
}

export const EXPEDITION_WEATHER_WINDOW_MILLISECONDS = 6 * 60 * 60 * 1000;
export const EXPEDITION_WEATHER_FORECAST_PERIODS = 4;

export const EXPEDITION_WEATHER: readonly ExpeditionWeatherDefinition[] = Object.freeze([
  Object.freeze({
    key: 'weather.clear_skies',
    displayName: 'Clear skies',
    summary: 'Stable light and mild air keep routes readable and make ordinary field work safer.',
    severity: 'calm',
    setbackShiftPermille: -60,
    hazardRiskModifiers: Object.freeze({
      terrain: -20,
      weather: -100,
      exertion: -30,
      contamination: 0,
    }),
    materialBonusPermille: Object.freeze({ organic_matter: 60 }),
  }),
  Object.freeze({
    key: 'weather.soft_rain',
    displayName: 'Soft rain',
    summary:
      'A steady, gentle rain wakes surface growth and freshens biological traces without closing the route.',
    severity: 'mild',
    setbackShiftPermille: -10,
    hazardRiskModifiers: Object.freeze({
      terrain: 40,
      weather: 30,
      exertion: 0,
      contamination: 10,
    }),
    materialBonusPermille: Object.freeze({
      organic_matter: 280,
      medicinal_samples: 220,
      living_cultures: 260,
    }),
  }),
  Object.freeze({
    key: 'weather.heavy_rain',
    displayName: 'Heavy rain',
    summary:
      'Persistent rainfall floods low passages, softens the ground, and exposes fresh organic material.',
    severity: 'harsh',
    setbackShiftPermille: 105,
    hazardRiskModifiers: Object.freeze({
      terrain: 150,
      weather: 190,
      exertion: 60,
      contamination: 45,
    }),
    materialBonusPermille: Object.freeze({
      organic_matter: 380,
      medicinal_samples: 240,
      living_cultures: 360,
    }),
  }),
  Object.freeze({
    key: 'weather.low_fog',
    displayName: 'Low fog',
    summary:
      'Dense ground fog muffles calls and hides landmarks while preserving moisture-sensitive traces.',
    severity: 'mild',
    setbackShiftPermille: 30,
    hazardRiskModifiers: Object.freeze({
      terrain: 70,
      weather: 40,
      exertion: 10,
      contamination: 85,
    }),
    materialBonusPermille: Object.freeze({
      medicinal_samples: 160,
      living_cultures: 180,
      anomalous_residue: 150,
    }),
  }),
  Object.freeze({
    key: 'weather.strong_wind',
    displayName: 'Strong wind',
    summary:
      'Powerful currents bend exposed growth, move loose debris, and make high crossings difficult.',
    severity: 'harsh',
    setbackShiftPermille: 85,
    hazardRiskModifiers: Object.freeze({
      terrain: 90,
      weather: 180,
      exertion: 100,
      contamination: -20,
    }),
    materialBonusPermille: Object.freeze({
      mineral_fragments: 180,
      salvaged_components: 220,
    }),
  }),
  Object.freeze({
    key: 'weather.dry_heat',
    displayName: 'Dry heat',
    summary:
      'Hot, dry air exposes stone and old structures but rapidly increases fatigue on open routes.',
    severity: 'harsh',
    setbackShiftPermille: 65,
    hazardRiskModifiers: Object.freeze({
      terrain: -20,
      weather: 70,
      exertion: 190,
      contamination: -35,
    }),
    materialBonusPermille: Object.freeze({
      mineral_fragments: 240,
      salvaged_components: 200,
    }),
  }),
  Object.freeze({
    key: 'weather.cold_snap',
    displayName: 'Cold snap',
    summary:
      'A sudden drop in temperature hardens wet ground and makes prolonged movement physically demanding.',
    severity: 'harsh',
    setbackShiftPermille: 75,
    hazardRiskModifiers: Object.freeze({
      terrain: 80,
      weather: 110,
      exertion: 130,
      contamination: -10,
    }),
    materialBonusPermille: Object.freeze({ mineral_fragments: 170 }),
  }),
  Object.freeze({
    key: 'weather.thunderstorm',
    displayName: 'Thunderstorm',
    summary:
      'Heavy wind, rain, and repeated electrical discharge make the region dangerous but disturb rare material.',
    severity: 'severe',
    setbackShiftPermille: 165,
    hazardRiskModifiers: Object.freeze({
      terrain: 150,
      weather: 280,
      exertion: 110,
      contamination: 40,
    }),
    materialBonusPermille: Object.freeze({
      mineral_fragments: 170,
      anomalous_residue: 360,
    }),
  }),
]);

const EXPEDITION_REGION_WEATHER_PROFILES: readonly ExpeditionRegionWeatherProfile[] = Object.freeze(
  [
    Object.freeze({
      regionKey: 'region.mosslight_shallows',
      weights: Object.freeze([
        Object.freeze({ weatherKey: 'weather.clear_skies', weight: 240 }),
        Object.freeze({ weatherKey: 'weather.soft_rain', weight: 310 }),
        Object.freeze({ weatherKey: 'weather.heavy_rain', weight: 130 }),
        Object.freeze({ weatherKey: 'weather.low_fog', weight: 190 }),
        Object.freeze({ weatherKey: 'weather.strong_wind', weight: 35 }),
        Object.freeze({ weatherKey: 'weather.cold_snap', weight: 55 }),
        Object.freeze({ weatherKey: 'weather.thunderstorm', weight: 40 }),
      ]),
    }),
    Object.freeze({
      regionKey: 'region.rootglass_ravine',
      weights: Object.freeze([
        Object.freeze({ weatherKey: 'weather.clear_skies', weight: 300 }),
        Object.freeze({ weatherKey: 'weather.soft_rain', weight: 80 }),
        Object.freeze({ weatherKey: 'weather.heavy_rain', weight: 70 }),
        Object.freeze({ weatherKey: 'weather.low_fog', weight: 140 }),
        Object.freeze({ weatherKey: 'weather.strong_wind', weight: 100 }),
        Object.freeze({ weatherKey: 'weather.dry_heat', weight: 160 }),
        Object.freeze({ weatherKey: 'weather.cold_snap', weight: 80 }),
        Object.freeze({ weatherKey: 'weather.thunderstorm', weight: 70 }),
      ]),
    }),
    Object.freeze({
      regionKey: 'region.windscar_canopy',
      weights: Object.freeze([
        Object.freeze({ weatherKey: 'weather.clear_skies', weight: 180 }),
        Object.freeze({ weatherKey: 'weather.soft_rain', weight: 80 }),
        Object.freeze({ weatherKey: 'weather.heavy_rain', weight: 60 }),
        Object.freeze({ weatherKey: 'weather.low_fog', weight: 60 }),
        Object.freeze({ weatherKey: 'weather.strong_wind', weight: 340 }),
        Object.freeze({ weatherKey: 'weather.dry_heat', weight: 100 }),
        Object.freeze({ weatherKey: 'weather.cold_snap', weight: 60 }),
        Object.freeze({ weatherKey: 'weather.thunderstorm', weight: 120 }),
      ]),
    }),
  ],
);

export const EXPEDITION_PROVISIONS: readonly ExpeditionProvisionDefinition[] = Object.freeze([
  Object.freeze({
    key: 'provision.field_rations',
    displayName: 'Field rations',
    summary:
      'A compact food and water reserve that improves route discipline, slightly reduces setbacks, and supports partner growth.',
    costs: Object.freeze([
      Object.freeze({ materialKind: 'organic_matter', amount: 2 }),
    ] satisfies ExpeditionMaterialCost[]),
    negativeToneReductionPermille: 50,
    riskReductionPermille: 60,
    partnerExperienceBonusPermille: 100,
  }),
  Object.freeze({
    key: 'provision.medical_kit',
    displayName: 'Field medical kit',
    summary:
      'Sterile wraps, stabilizing compounds, and simple diagnostic tools that substantially reduce expedition health risks.',
    costs: Object.freeze([
      Object.freeze({ materialKind: 'medicinal_samples', amount: 2 }),
      Object.freeze({ materialKind: 'organic_matter', amount: 1 }),
    ] satisfies ExpeditionMaterialCost[]),
    negativeToneReductionPermille: 0,
    riskReductionPermille: 180,
    partnerExperienceBonusPermille: 0,
  }),
]);

export const EXPEDITION_EQUIPMENT: readonly ExpeditionEquipmentDefinition[] = Object.freeze([
  Object.freeze({
    key: 'equipment.weather_cloak',
    displayName: 'Weather cloak',
    summary:
      'A layered organic mantle that protects against sudden rain, wind, temperature changes, and airborne debris.',
    costs: Object.freeze([
      Object.freeze({ materialKind: 'organic_matter', amount: 3 }),
      Object.freeze({ materialKind: 'salvaged_components', amount: 2 }),
    ] satisfies ExpeditionMaterialCost[]),
    repairCosts: Object.freeze([
      Object.freeze({ materialKind: 'organic_matter', amount: 1 }),
    ] satisfies ExpeditionMaterialCost[]),
    maxDurability: 6,
    protectedHazards: Object.freeze(['weather'] satisfies ExpeditionHazardKind[]),
    matchingHazardRiskReductionPermille: 300,
    materialBonusPermille: 0,
  }),
  Object.freeze({
    key: 'equipment.climbing_harness',
    displayName: 'Climbing harness',
    summary:
      'A flexible harness and anchor line designed for unstable banks, exposed roots, ravines, and canopy crossings.',
    costs: Object.freeze([
      Object.freeze({ materialKind: 'mineral_fragments', amount: 3 }),
      Object.freeze({ materialKind: 'salvaged_components', amount: 2 }),
    ] satisfies ExpeditionMaterialCost[]),
    repairCosts: Object.freeze([
      Object.freeze({ materialKind: 'mineral_fragments', amount: 1 }),
    ] satisfies ExpeditionMaterialCost[]),
    maxDurability: 6,
    protectedHazards: Object.freeze(['terrain'] satisfies ExpeditionHazardKind[]),
    matchingHazardRiskReductionPermille: 300,
    materialBonusPermille: 0,
  }),
  Object.freeze({
    key: 'equipment.sample_case',
    displayName: 'Sealed sample case',
    summary:
      'A rigid field case that preserves fragile biological and anomalous finds and limits exposure to contaminated material.',
    costs: Object.freeze([
      Object.freeze({ materialKind: 'salvaged_components', amount: 3 }),
      Object.freeze({ materialKind: 'living_cultures', amount: 2 }),
    ] satisfies ExpeditionMaterialCost[]),
    repairCosts: Object.freeze([
      Object.freeze({ materialKind: 'salvaged_components', amount: 1 }),
    ] satisfies ExpeditionMaterialCost[]),
    maxDurability: 6,
    protectedHazards: Object.freeze(['contamination'] satisfies ExpeditionHazardKind[]),
    matchingHazardRiskReductionPermille: 180,
    materialBonusPermille: 500,
  }),
]);

export const EXPEDITION_REGIONS: readonly ExpeditionRegionDefinition[] = Object.freeze([
  Object.freeze({
    key: 'region.mosslight_shallows',
    displayName: 'Mosslight Shallows',
    summary:
      'A flooded rootland of shallow channels, soft banks, medicinal growth, and patient biological traces.',
    difficulty: 'gentle',
    materialPool: Object.freeze([
      'organic_matter',
      'medicinal_samples',
      'living_cultures',
    ] satisfies ExpeditionMaterialKind[]),
  }),
  Object.freeze({
    key: 'region.rootglass_ravine',
    displayName: 'Rootglass Ravine',
    summary:
      'A mineral ravine where old roots pass through fractured stone, abandoned structures, and quiet residual anomalies.',
    difficulty: 'standard',
    materialPool: Object.freeze([
      'mineral_fragments',
      'salvaged_components',
      'anomalous_residue',
    ] satisfies ExpeditionMaterialKind[]),
  }),
  Object.freeze({
    key: 'region.windscar_canopy',
    displayName: 'Windscar Canopy',
    summary:
      'An exposed high canopy crossed by unstable bridges, airborne seeds, and routes that change with every strong current.',
    difficulty: 'demanding',
    materialPool: Object.freeze([
      'organic_matter',
      'mineral_fragments',
      'salvaged_components',
    ] satisfies ExpeditionMaterialKind[]),
  }),
]);

export const EXPEDITION_DURATION_PROFILES: readonly ExpeditionDurationProfile[] = Object.freeze([
  Object.freeze({
    durationMinutes: 30,
    displayName: 'Local scouting',
    eventCount: 3,
    baseCurrencyReward: 35,
    basePartnerExperienceReward: 4,
    riskBonusPermille: 0,
  }),
  Object.freeze({
    durationMinutes: 120,
    displayName: 'Short expedition',
    eventCount: 5,
    baseCurrencyReward: 110,
    basePartnerExperienceReward: 10,
    riskBonusPermille: 30,
  }),
  Object.freeze({
    durationMinutes: 360,
    displayName: 'Full expedition',
    eventCount: 8,
    baseCurrencyReward: 280,
    basePartnerExperienceReward: 24,
    riskBonusPermille: 70,
  }),
  Object.freeze({
    durationMinutes: 720,
    displayName: 'Long-range expedition',
    eventCount: 12,
    baseCurrencyReward: 520,
    basePartnerExperienceReward: 42,
    riskBonusPermille: 110,
  }),
]);

interface ExpeditionEventTemplate {
  readonly key: string;
  readonly tone: ExpeditionEventTone;
  readonly title: string;
  readonly summary: string;
  readonly hazardKind: ExpeditionHazardKind | null;
  readonly baseRiskChancePermille: number;
}

const EVENT_TEMPLATES: Readonly<Record<ExpeditionEventTone, readonly ExpeditionEventTemplate[]>> =
  Object.freeze({
    positive: Object.freeze([
      Object.freeze({
        key: 'event.sheltered_cache',
        tone: 'positive',
        title: 'Sheltered cache',
        summary:
          'The team notices material deliberately protected beneath natural cover and secures it without disturbing the surrounding habitat.',
        hazardKind: null,
        baseRiskChancePermille: 0,
      }),
      Object.freeze({
        key: 'event.clear_field_sign',
        tone: 'positive',
        title: 'Clear field sign',
        summary:
          'A readable trail reveals how local organisms move through the region and leads the team toward a productive route.',
        hazardKind: null,
        baseRiskChancePermille: 0,
      }),
      Object.freeze({
        key: 'event.safe_crossing',
        tone: 'positive',
        title: 'Safe crossing',
        summary:
          'Careful observation exposes a stable passage that saves energy and leaves time to gather useful material nearby.',
        hazardKind: null,
        baseRiskChancePermille: 0,
      }),
      Object.freeze({
        key: 'event.unusual_sample',
        tone: 'positive',
        title: 'Unusual sample',
        summary:
          'The team recovers a small but well-preserved sample whose structure may support later ecological research.',
        hazardKind: null,
        baseRiskChancePermille: 0,
      }),
      Object.freeze({
        key: 'event.helpful_current',
        tone: 'positive',
        title: 'Helpful current',
        summary:
          'A temporary shift in water or air opens an efficient route before the landscape settles again.',
        hazardKind: null,
        baseRiskChancePermille: 0,
      }),
    ]),
    negative: Object.freeze([
      Object.freeze({
        key: 'event.unstable_bank',
        tone: 'negative',
        title: 'Unstable bank',
        summary:
          'Loose ground gives way beneath the route and forces the team to retreat, brace itself, and approach from a slower direction.',
        hazardKind: 'terrain',
        baseRiskChancePermille: 240,
      }),
      Object.freeze({
        key: 'event.territorial_warning',
        tone: 'negative',
        title: 'Territorial warning',
        summary:
          'A nearby creature signals that the direct route is occupied, so the team gives it space and loses gathering time.',
        hazardKind: 'exertion',
        baseRiskChancePermille: 80,
      }),
      Object.freeze({
        key: 'event.weather_turn',
        tone: 'negative',
        title: 'Sudden weather turn',
        summary:
          'The local conditions change more quickly than expected and force the team to protect itself instead of searching the area.',
        hazardKind: 'weather',
        baseRiskChancePermille: 220,
      }),
      Object.freeze({
        key: 'event.false_trail',
        tone: 'negative',
        title: 'False trail',
        summary:
          'A promising trace ends at an old disturbance. The detour costs time but becomes a useful warning for future visits.',
        hazardKind: 'exertion',
        baseRiskChancePermille: 120,
      }),
      Object.freeze({
        key: 'event.damaged_find',
        tone: 'negative',
        title: 'Damaged find',
        summary:
          'The discovered material is too degraded to bring home safely, so the team records its location and moves on.',
        hazardKind: 'contamination',
        baseRiskChancePermille: 160,
      }),
    ]),
    neutral: Object.freeze([
      Object.freeze({
        key: 'event.distant_call',
        tone: 'neutral',
        title: 'Distant call',
        summary:
          'An unfamiliar call follows the team for several minutes, but its source remains outside the safe route.',
        hazardKind: null,
        baseRiskChancePermille: 0,
      }),
      Object.freeze({
        key: 'event.forked_route',
        tone: 'neutral',
        title: 'Forked route',
        summary:
          'The team compares two passages and marks the unused branch for a later expedition.',
        hazardKind: null,
        baseRiskChancePermille: 0,
      }),
      Object.freeze({
        key: 'event.quiet_observation',
        tone: 'neutral',
        title: 'Quiet observation',
        summary:
          'The team pauses to watch the region settle, recording ordinary behaviour that may become meaningful with more evidence.',
        hazardKind: null,
        baseRiskChancePermille: 0,
      }),
      Object.freeze({
        key: 'event.old_marker',
        tone: 'neutral',
        title: 'Old route marker',
        summary:
          'A weathered marker confirms that another traveller once used this path, although it reveals no immediate reward.',
        hazardKind: null,
        baseRiskChancePermille: 0,
      }),
    ]),
  });

function assertInteger(value: number, label: string): void {
  if (!Number.isInteger(value)) {
    throw new DomainInvariantError('expedition.invalid_number', `${label} must be an integer`);
  }
}

function stableHash(value: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function randomUnit(seed: string): number {
  let state = stableHash(seed) || 0x6d2b79f5;
  state ^= state << 13;
  state ^= state >>> 17;
  state ^= state << 5;
  return (state >>> 0) / 0x1_0000_0000;
}

function deterministicIndex(seed: string, length: number): number {
  if (length <= 0) {
    throw new DomainInvariantError('expedition.empty_catalog', 'Expedition catalog is empty');
  }
  return Math.min(length - 1, Math.floor(randomUnit(seed) * length));
}

function requireExpeditionWeather(weatherKey: ExpeditionWeatherKey): ExpeditionWeatherDefinition {
  const weather = EXPEDITION_WEATHER.find((candidate) => candidate.key === weatherKey);
  if (!weather) {
    throw new DomainInvariantError(
      'expedition.weather_unknown',
      'The requested expedition weather is unavailable',
    );
  }
  return weather;
}

function weatherProfileForRegion(regionKey: string): ExpeditionRegionWeatherProfile {
  requireExpeditionRegion(regionKey);
  const profile = EXPEDITION_REGION_WEATHER_PROFILES.find(
    (candidate) => candidate.regionKey === regionKey,
  );
  if (!profile) {
    throw new DomainInvariantError(
      'expedition.weather_profile_missing',
      'The expedition region does not have a weather profile',
    );
  }
  return profile;
}

function weightedWeatherKey(
  profile: ExpeditionRegionWeatherProfile,
  sequence: number,
): ExpeditionWeatherKey {
  const totalWeight = profile.weights.reduce((total, entry) => total + entry.weight, 0);
  if (totalWeight <= 0) {
    throw new DomainInvariantError(
      'expedition.weather_profile_empty',
      'The expedition weather profile has no positive weights',
    );
  }
  let roll = randomUnit(`expedition-weather-1:${profile.regionKey}:${sequence}`) * totalWeight;
  for (const entry of profile.weights) {
    roll -= entry.weight;
    if (roll < 0) return entry.weatherKey;
  }
  return profile.weights.at(-1)?.weatherKey ?? 'weather.clear_skies';
}

export function expeditionWeatherAt(
  regionKey: string,
  atMilliseconds: number,
): ExpeditionWeatherWindow {
  assertInteger(atMilliseconds, 'atMilliseconds');
  if (atMilliseconds < 0) {
    throw new DomainInvariantError(
      'expedition.weather_time_invalid',
      'Expedition weather time cannot be negative',
    );
  }
  const profile = weatherProfileForRegion(regionKey);
  const sequence = Math.floor(atMilliseconds / EXPEDITION_WEATHER_WINDOW_MILLISECONDS);
  const startsAtMilliseconds = sequence * EXPEDITION_WEATHER_WINDOW_MILLISECONDS;
  return Object.freeze({
    regionKey,
    sequence,
    weather: requireExpeditionWeather(weightedWeatherKey(profile, sequence)),
    startsAtMilliseconds,
    endsAtMilliseconds: startsAtMilliseconds + EXPEDITION_WEATHER_WINDOW_MILLISECONDS,
  });
}

export function expeditionWeatherForecast(input: {
  readonly regionKey: string;
  readonly atMilliseconds: number;
  readonly periods?: number;
}): readonly ExpeditionWeatherWindow[] {
  const periods = input.periods ?? EXPEDITION_WEATHER_FORECAST_PERIODS;
  assertInteger(periods, 'periods');
  if (periods < 1 || periods > 12) {
    throw new DomainInvariantError(
      'expedition.weather_forecast_periods_invalid',
      'Expedition weather forecast must contain between 1 and 12 periods',
    );
  }
  const current = expeditionWeatherAt(input.regionKey, input.atMilliseconds);
  return Object.freeze(
    Array.from({ length: periods }, (_, index) =>
      expeditionWeatherAt(
        input.regionKey,
        current.startsAtMilliseconds + index * EXPEDITION_WEATHER_WINDOW_MILLISECONDS,
      ),
    ),
  );
}

export function expeditionWeatherRiskSummary(weather: ExpeditionWeatherDefinition): string {
  const entries = Object.entries(weather.hazardRiskModifiers)
    .filter(([, value]) => value !== 0)
    .sort((left, right) => Math.abs(right[1]) - Math.abs(left[1]));
  const strongest = entries[0];
  if (!strongest) return 'No meaningful hazard change.';
  const [hazard, value] = strongest;
  return value > 0
    ? `Higher ${hazard} risk during this front.`
    : `Lower ${hazard} risk during this front.`;
}

export function expeditionWeatherResourceSummary(weather: ExpeditionWeatherDefinition): string {
  const entries = Object.entries(weather.materialBonusPermille).sort(
    (left, right) => (right[1] ?? 0) - (left[1] ?? 0),
  );
  const strongest = entries[0];
  if (!strongest || !strongest[1]) return 'No notable material shift.';
  return `Improved chance of additional ${strongest[0].replaceAll('_', ' ')}.`;
}

function toneFor(
  seed: string,
  negativeToneReductionPermille: number,
  weatherSetbackShiftPermille: number,
): ExpeditionEventTone {
  const rollPermille = Math.floor(randomUnit(seed) * 1000);
  const boundedReduction = Math.max(0, Math.min(250, negativeToneReductionPermille));
  const boundedWeatherShift = Math.max(-180, Math.min(220, weatherSetbackShiftPermille));
  const positiveThreshold = Math.max(
    220,
    Math.min(720, 480 + boundedReduction - boundedWeatherShift),
  );
  const negativeBand = Math.max(100, Math.min(560, 300 - boundedReduction + boundedWeatherShift));
  const negativeThreshold = Math.min(940, positiveThreshold + negativeBand);
  if (rollPermille < positiveThreshold) return 'positive';
  if (rollPermille < negativeThreshold) return 'negative';
  return 'neutral';
}

function enforceToneVariety(
  tones: ExpeditionEventTone[],
  seed: string,
): readonly ExpeditionEventTone[] {
  if (tones.length < 5) return tones;
  if (!tones.includes('positive')) {
    tones[deterministicIndex(`${seed}:required-positive`, tones.length)] = 'positive';
  }
  if (!tones.includes('negative')) {
    let index = deterministicIndex(`${seed}:required-negative`, tones.length);
    if (tones[index] === 'positive' && tones.filter((tone) => tone === 'positive').length === 1) {
      index = (index + 1) % tones.length;
    }
    tones[index] = 'negative';
  }
  return tones;
}

function emptyMaterialRewards(): Record<ExpeditionMaterialKind, number> {
  return {
    organic_matter: 0,
    mineral_fragments: 0,
    salvaged_components: 0,
    medicinal_samples: 0,
    living_cultures: 0,
    anomalous_residue: 0,
  };
}

export function requireExpeditionRegion(regionKey: string): ExpeditionRegionDefinition {
  const region = EXPEDITION_REGIONS.find((candidate) => candidate.key === regionKey);
  if (!region) {
    throw new DomainInvariantError(
      'expedition.region_unknown',
      'The requested expedition region is unavailable',
    );
  }
  return region;
}

export function requireExpeditionDuration(durationMinutes: number): ExpeditionDurationProfile {
  assertInteger(durationMinutes, 'durationMinutes');
  const duration = EXPEDITION_DURATION_PROFILES.find(
    (candidate) => candidate.durationMinutes === durationMinutes,
  );
  if (!duration) {
    throw new DomainInvariantError(
      'expedition.duration_unsupported',
      'The requested expedition duration is unavailable',
    );
  }
  return duration;
}

export function requireExpeditionProvision(provisionKey: string): ExpeditionProvisionDefinition {
  const provision = EXPEDITION_PROVISIONS.find((candidate) => candidate.key === provisionKey);
  if (!provision) {
    throw new DomainInvariantError(
      'expedition.provision_unknown',
      'The requested expedition provision is unavailable',
    );
  }
  return provision;
}

export function requireExpeditionEquipment(equipmentKey: string): ExpeditionEquipmentDefinition {
  const equipment = EXPEDITION_EQUIPMENT.find((candidate) => candidate.key === equipmentKey);
  if (!equipment) {
    throw new DomainInvariantError(
      'expedition.equipment_unknown',
      'The requested expedition equipment is unavailable',
    );
  }
  return equipment;
}

export function normalizeExpeditionPreparation(
  input: Partial<ExpeditionPreparationSelection> | undefined,
): ExpeditionPreparationSelection {
  const provisionKeys = [...(input?.provisionKeys ?? [])];
  if (new Set(provisionKeys).size !== provisionKeys.length) {
    throw new DomainInvariantError(
      'expedition.provision_duplicate',
      'The same expedition provision cannot be packed twice',
    );
  }
  for (const provisionKey of provisionKeys) requireExpeditionProvision(provisionKey);
  if (input?.equipmentKey) requireExpeditionEquipment(input.equipmentKey);
  return Object.freeze({
    provisionKeys: Object.freeze(provisionKeys),
    equipmentKey: input?.equipmentKey ?? null,
  });
}

function regionRiskBonusPermille(region: ExpeditionRegionDefinition): number {
  if (region.difficulty === 'demanding') return 90;
  if (region.difficulty === 'standard') return 40;
  return 0;
}

function riskMitigationFor(
  preparation: ExpeditionPreparationSelection,
  hazardKind: ExpeditionHazardKind | null,
): {
  readonly totalReductionPermille: number;
  readonly strongestMitigationKey: ExpeditionProvisionKey | ExpeditionEquipmentKey | null;
} {
  let totalReductionPermille = 0;
  let strongestReductionPermille = 0;
  let strongestMitigationKey: ExpeditionProvisionKey | ExpeditionEquipmentKey | null = null;
  for (const provisionKey of preparation.provisionKeys) {
    const provision = requireExpeditionProvision(provisionKey);
    totalReductionPermille += provision.riskReductionPermille;
    if (provision.riskReductionPermille > strongestReductionPermille) {
      strongestReductionPermille = provision.riskReductionPermille;
      strongestMitigationKey = provision.key;
    }
  }
  if (preparation.equipmentKey && hazardKind) {
    const equipment = requireExpeditionEquipment(preparation.equipmentKey);
    if (equipment.protectedHazards.includes(hazardKind)) {
      totalReductionPermille += equipment.matchingHazardRiskReductionPermille;
      if (equipment.matchingHazardRiskReductionPermille > strongestReductionPermille) {
        strongestMitigationKey = equipment.key;
      }
    }
  }
  return Object.freeze({ totalReductionPermille, strongestMitigationKey });
}

function adverseOutcomeForHazard(
  hazardKind: ExpeditionHazardKind | null,
): ExpeditionAdverseOutcome {
  if (hazardKind === null) return 'none';
  return hazardKind === 'terrain' ? 'injury' : 'condition';
}

export function generateExpeditionTimeline(input: {
  readonly seed: string;
  readonly regionKey: string;
  readonly durationMinutes: number;
  readonly preparation?: Partial<ExpeditionPreparationSelection>;
  readonly startedAtMilliseconds?: number;
}): GeneratedExpeditionTimeline {
  if (!input.seed.trim()) {
    throw new DomainInvariantError('expedition.seed_missing', 'Expedition seed is required');
  }
  const region = requireExpeditionRegion(input.regionKey);
  const duration = requireExpeditionDuration(input.durationMinutes);
  const preparation = normalizeExpeditionPreparation(input.preparation);
  const provisions = preparation.provisionKeys.map(requireExpeditionProvision);
  const equipment = preparation.equipmentKey
    ? requireExpeditionEquipment(preparation.equipmentKey)
    : null;
  const negativeToneReductionPermille = provisions.reduce(
    (total, provision) => total + provision.negativeToneReductionPermille,
    0,
  );
  const partnerExperienceBonusPermille = provisions.reduce(
    (total, provision) => total + provision.partnerExperienceBonusPermille,
    0,
  );
  const startedAtMilliseconds = input.startedAtMilliseconds ?? 0;
  assertInteger(startedAtMilliseconds, 'startedAtMilliseconds');
  if (startedAtMilliseconds < 0) {
    throw new DomainInvariantError(
      'expedition.started_at_invalid',
      'Expedition start time cannot be negative',
    );
  }
  const durationMilliseconds = duration.durationMinutes * 60_000;
  const intervalMilliseconds = durationMilliseconds / (duration.eventCount + 1);
  const revealOffsets = Array.from({ length: duration.eventCount }, (_, ordinal) => {
    const jitter =
      (randomUnit(`${input.seed}:offset:${ordinal}`) - 0.5) * intervalMilliseconds * 0.36;
    return Math.max(
      1_000,
      Math.min(
        durationMilliseconds - 1_000,
        Math.round(intervalMilliseconds * (ordinal + 1) + jitter),
      ),
    );
  });
  const eventWeather = revealOffsets.map((offset) =>
    expeditionWeatherAt(region.key, startedAtMilliseconds + offset),
  );
  const tones = enforceToneVariety(
    Array.from({ length: duration.eventCount }, (_, ordinal) =>
      toneFor(
        `${input.seed}:tone:${ordinal}`,
        negativeToneReductionPermille,
        eventWeather[ordinal]?.weather.setbackShiftPermille ?? 0,
      ),
    ),
    input.seed,
  );
  const materials = emptyMaterialRewards();
  let totalCurrencyReward = duration.baseCurrencyReward;
  let totalPartnerExperienceReward = Math.floor(
    (duration.basePartnerExperienceReward * (1000 + partnerExperienceBonusPermille)) / 1000,
  );

  const events = tones.map((tone, ordinal) => {
    const weatherWindow = eventWeather[ordinal];
    if (!weatherWindow) {
      throw new DomainInvariantError(
        'expedition.weather_event_missing',
        'Expedition event weather could not be resolved',
      );
    }
    const templates = EVENT_TEMPLATES[tone];
    const template =
      templates[deterministicIndex(`${input.seed}:template:${ordinal}`, templates.length)];
    if (!template) {
      throw new DomainInvariantError(
        'expedition.template_missing',
        'Expedition event template could not be resolved',
      );
    }
    const revealOffsetMilliseconds = revealOffsets[ordinal] ?? 1_000;
    const rewardRoll = randomUnit(`${input.seed}:reward:${ordinal}`);
    const currencyReward =
      tone === 'positive'
        ? 18 + Math.floor(rewardRoll * 35)
        : tone === 'neutral'
          ? 4 + Math.floor(rewardRoll * 10)
          : 0;
    const materialKind =
      tone === 'positive' || (tone === 'neutral' && rewardRoll > 0.78)
        ? (region.materialPool[
            deterministicIndex(`${input.seed}:material:${ordinal}`, region.materialPool.length)
          ] ?? null)
        : null;
    const materialAmount = materialKind
      ? tone === 'positive'
        ? 1 + Math.floor(randomUnit(`${input.seed}:material-amount:${ordinal}`) * 3)
        : 1
      : 0;
    const equipmentMaterialBonus =
      materialKind && equipment && equipment.materialBonusPermille > 0
        ? Math.floor(randomUnit(`${input.seed}:equipment-material:${ordinal}`) * 1000) <
          equipment.materialBonusPermille
          ? 1
          : 0
        : 0;
    const weatherMaterialBonusPermille = materialKind
      ? (weatherWindow.weather.materialBonusPermille[materialKind] ?? 0)
      : 0;
    const weatherMaterialBonus =
      materialKind && weatherMaterialBonusPermille > 0
        ? Math.floor(randomUnit(`${input.seed}:weather-material:${ordinal}`) * 1000) <
          weatherMaterialBonusPermille
          ? 1
          : 0
        : 0;
    const finalMaterialAmount = materialAmount + equipmentMaterialBonus + weatherMaterialBonus;
    const basePartnerExperienceReward = tone === 'negative' ? 1 : tone === 'neutral' ? 1 : 2;
    const partnerExperienceReward = Math.max(
      1,
      Math.floor((basePartnerExperienceReward * (1000 + partnerExperienceBonusPermille)) / 1000),
    );
    const rawRiskChancePermille = template.hazardKind
      ? Math.min(
          950,
          Math.max(
            0,
            template.baseRiskChancePermille +
              regionRiskBonusPermille(region) +
              duration.riskBonusPermille +
              weatherWindow.weather.hazardRiskModifiers[template.hazardKind],
          ),
        )
      : 0;
    const riskMitigation = riskMitigationFor(preparation, template.hazardKind);
    const riskChancePermille = Math.max(
      0,
      rawRiskChancePermille - riskMitigation.totalReductionPermille,
    );
    const riskRollPermille = Math.floor(randomUnit(`${input.seed}:risk:${ordinal}`) * 1000);
    const adverseOutcome =
      riskChancePermille > 0 && riskRollPermille < riskChancePermille
        ? adverseOutcomeForHazard(template.hazardKind)
        : 'none';
    const mitigationKey =
      adverseOutcome === 'none' &&
      rawRiskChancePermille > 0 &&
      riskRollPermille < rawRiskChancePermille &&
      riskMitigation.strongestMitigationKey
        ? riskMitigation.strongestMitigationKey
        : null;
    totalCurrencyReward += currencyReward;
    totalPartnerExperienceReward += partnerExperienceReward;
    if (materialKind) materials[materialKind] += finalMaterialAmount;
    return Object.freeze({
      ordinal,
      revealOffsetMilliseconds,
      eventKey: template.key,
      tone,
      title: template.title,
      summary: template.summary,
      currencyReward,
      materialKind,
      materialAmount: finalMaterialAmount,
      partnerExperienceReward,
      hazardKind: template.hazardKind,
      rawRiskChancePermille,
      riskChancePermille,
      riskRollPermille,
      adverseOutcome,
      mitigationKey,
      weatherKey: weatherWindow.weather.key,
      weatherDisplayName: weatherWindow.weather.displayName,
      weatherSummary: weatherWindow.weather.summary,
      weatherSeverity: weatherWindow.weather.severity,
      weatherWindowStartsAtMilliseconds: weatherWindow.startsAtMilliseconds,
      weatherWindowEndsAtMilliseconds: weatherWindow.endsAtMilliseconds,
    } satisfies GeneratedExpeditionTimelineEvent);
  });

  events.sort(
    (left, right) =>
      left.revealOffsetMilliseconds - right.revealOffsetMilliseconds ||
      left.ordinal - right.ordinal,
  );
  const orderedEvents = events.map((event, ordinal) => Object.freeze({ ...event, ordinal }));
  const conditionOutcomeCount = orderedEvents.filter(
    (event) => event.adverseOutcome === 'condition',
  ).length;
  const injuryOutcomeCount = orderedEvents.filter(
    (event) => event.adverseOutcome === 'injury',
  ).length;
  const mitigatedRiskCount = orderedEvents.filter((event) => event.mitigationKey !== null).length;
  return Object.freeze({
    region,
    duration,
    events: Object.freeze(orderedEvents),
    totalCurrencyReward,
    totalPartnerExperienceReward,
    materialRewards: Object.freeze(materials),
    conditionOutcomeCount,
    injuryOutcomeCount,
    mitigatedRiskCount,
    preparation,
    departureWeather: expeditionWeatherAt(region.key, startedAtMilliseconds),
  });
}
