import { DomainInvariantError } from '../common/errors.js';
import {
  regionalSeasonExpressionAt,
  worldSeasonalClimateAt,
  type FirstReachLocationKey,
} from '../world/index.js';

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
  readonly climate: ExpeditionClimateState;
  readonly startsAtMilliseconds: number;
  readonly endsAtMilliseconds: number;
}

export interface ExpeditionClimateState {
  readonly temperatureMilli: number;
  readonly moistureMilli: number;
  readonly pressureMilli: number;
  readonly windMilli: number;
  readonly instabilityMilli: number;
}

interface ExpeditionRegionWeatherWeight {
  readonly weatherKey: ExpeditionWeatherKey;
  readonly weight: number;
}

interface ExpeditionRegionWeatherProfile {
  readonly regionKey: string;
  readonly positionX: number;
  readonly positionY: number;
  readonly elevation: number;
  readonly temperatureBias: number;
  readonly moistureBias: number;
  readonly pressureBias: number;
  readonly windExposure: number;
  readonly instabilityBias: number;
  readonly weights: readonly ExpeditionRegionWeatherWeight[];
}

export interface ExpeditionWorldWeatherSimulationInput {
  readonly fromMilliseconds: number;
  readonly toMilliseconds: number;
  readonly regionKeys?: readonly string[];
  readonly worldSeed?: string;
  readonly maximumSnapshots?: number;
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
export const EXPEDITION_WEATHER_EPOCH_MILLISECONDS = 946_684_800_000;
export const EXPEDITION_WORLD_WEATHER_MODEL_VERSION = 'seeded-climate-fields-1';
export const EXPEDITION_WORLD_WEATHER_SEED =
  'digital-realms:world-weather:seeded-climate-fields:primary';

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
      positionX: -0.72,
      positionY: -0.28,
      elevation: -0.42,
      temperatureBias: 0.08,
      moistureBias: 0.42,
      pressureBias: -0.04,
      windExposure: -0.24,
      instabilityBias: -0.02,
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
      positionX: 0.02,
      positionY: 0.08,
      elevation: 0.16,
      temperatureBias: 0.2,
      moistureBias: -0.22,
      pressureBias: 0.08,
      windExposure: 0.02,
      instabilityBias: -0.04,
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
      positionX: 0.58,
      positionY: 0.52,
      elevation: 0.76,
      temperatureBias: -0.08,
      moistureBias: 0.02,
      pressureBias: -0.08,
      windExposure: 0.46,
      instabilityBias: 0.2,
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

function signedRandomUnit(seed: string): number {
  return randomUnit(seed) * 2 - 1;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value));
}

function interpolate(left: number, right: number, ratio: number): number {
  return left + (right - left) * ratio;
}

function smootherStep(value: number): number {
  const bounded = clamp(value, 0, 1);
  return bounded * bounded * bounded * (bounded * (bounded * 6 - 15) + 10);
}

function smoothValueNoise1D(seed: string, coordinate: number): number {
  const lower = Math.floor(coordinate);
  const ratio = smootherStep(coordinate - lower);
  return interpolate(
    signedRandomUnit(`${seed}:${lower}`),
    signedRandomUnit(`${seed}:${lower + 1}`),
    ratio,
  );
}

function smoothValueNoise3D(seed: string, x: number, y: number, z: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const z0 = Math.floor(z);
  const xRatio = smootherStep(x - x0);
  const yRatio = smootherStep(y - y0);
  const zRatio = smootherStep(z - z0);
  const lattice = (xOffset: number, yOffset: number, zOffset: number): number =>
    signedRandomUnit(`${seed}:${x0 + xOffset}:${y0 + yOffset}:${z0 + zOffset}`);
  const bottomNear = interpolate(lattice(0, 0, 0), lattice(1, 0, 0), xRatio);
  const bottomFar = interpolate(lattice(0, 1, 0), lattice(1, 1, 0), xRatio);
  const topNear = interpolate(lattice(0, 0, 1), lattice(1, 0, 1), xRatio);
  const topFar = interpolate(lattice(0, 1, 1), lattice(1, 1, 1), xRatio);
  return interpolate(
    interpolate(bottomNear, bottomFar, yRatio),
    interpolate(topNear, topFar, yRatio),
    zRatio,
  );
}

function travellingClimateField(
  worldSeed: string,
  channel: string,
  sequence: number,
  profile: ExpeditionRegionWeatherProfile,
): number {
  const sample = (
    octave: string,
    temporalScale: number,
    spatialScale: number,
    driftX: number,
    driftY: number,
  ): number =>
    smoothValueNoise3D(
      `${worldSeed}:${EXPEDITION_WORLD_WEATHER_MODEL_VERSION}:${channel}:${octave}`,
      sequence / temporalScale,
      profile.positionX * spatialScale + (sequence / temporalScale) * driftX,
      profile.positionY * spatialScale + (sequence / temporalScale) * driftY,
    );
  const globalSynoptic = smoothValueNoise1D(
    `${worldSeed}:${EXPEDITION_WORLD_WEATHER_MODEL_VERSION}:${channel}:global-synoptic`,
    sequence / 28,
  );
  const globalSlow = smoothValueNoise1D(
    `${worldSeed}:${EXPEDITION_WORLD_WEATHER_MODEL_VERSION}:${channel}:global-slow`,
    sequence / 120,
  );
  return clamp(
    globalSynoptic * 0.35 +
      globalSlow * 0.15 +
      sample('synoptic', 32, 1.1, 0.08, -0.05) * 0.25 +
      sample('regional', 12, 1.7, -0.05, 0.09) * 0.15 +
      sample('local', 4, 2.5, 0.16, 0.04) * 0.1,
    -1,
    1,
  );
}

function quantizeSignedMilli(value: number): number {
  return Math.round(clamp(value, -1, 1) * 1000);
}

function quantizeUnsignedMilli(value: number): number {
  return Math.round(clamp(value, 0, 1) * 1000);
}

function climateStateFor(
  worldSeed: string,
  sequence: number,
  profile: ExpeditionRegionWeatherProfile,
): ExpeditionClimateState {
  const atMilliseconds =
    EXPEDITION_WEATHER_EPOCH_MILLISECONDS + sequence * EXPEDITION_WEATHER_WINDOW_MILLISECONDS;
  const worldSeason = worldSeasonalClimateAt(atMilliseconds);
  const regionalSeason = regionalSeasonExpressionAt(
    profile.regionKey as FirstReachLocationKey,
    atMilliseconds,
  );
  const longClimateCycle = smoothValueNoise1D(
    `${worldSeed}:${EXPEDITION_WORLD_WEATHER_MODEL_VERSION}:multi-year-cycle`,
    sequence / (1461 * 5),
  );
  const stormTrack = travellingClimateField(worldSeed, 'storm-track', sequence, profile);
  const pressureField = travellingClimateField(worldSeed, 'pressure', sequence, profile);
  const moistureField = travellingClimateField(worldSeed, 'moisture', sequence, profile);
  const airMassField = travellingClimateField(worldSeed, 'air-mass', sequence, profile);
  const windField = travellingClimateField(worldSeed, 'wind', sequence, profile);
  const instabilityField = travellingClimateField(worldSeed, 'instability', sequence, profile);
  const localTemperature = smoothValueNoise1D(
    `${worldSeed}:${profile.regionKey}:temperature`,
    sequence / 18,
  );
  const localMoisture = smoothValueNoise1D(
    `${worldSeed}:${profile.regionKey}:moisture`,
    sequence / 14,
  );
  const previousStormTrack = travellingClimateField(
    worldSeed,
    'storm-track',
    sequence - 1,
    profile,
  );
  const nextStormTrack = travellingClimateField(worldSeed, 'storm-track', sequence + 1, profile);
  const stormGradient = Math.abs(nextStormTrack - previousStormTrack);
  const temperature =
    profile.temperatureBias -
    profile.elevation * 0.34 +
    (worldSeason.temperatureDeltaMilli / 1000) * 0.54 +
    (regionalSeason.temperatureModifierMilli / 1000) * 0.36 +
    airMassField * 0.28 +
    longClimateCycle * 0.1 +
    localTemperature * 0.12;
  const moisture =
    profile.moistureBias +
    stormTrack * 0.46 +
    moistureField * 0.3 -
    (worldSeason.temperatureDeltaMilli / 1000) * 0.08 +
    (worldSeason.moistureDeltaMilli / 1000) * 0.35 +
    (regionalSeason.moistureModifierMilli / 1000) * 0.45 +
    localMoisture * 0.12;
  const pressure =
    profile.pressureBias - stormTrack * 0.5 + pressureField * 0.42 + longClimateCycle * 0.08;
  const wind =
    0.16 +
    profile.windExposure +
    Math.abs(stormTrack) * 0.18 +
    stormGradient * 0.95 +
    (regionalSeason.windModifierMilli / 1000) * 0.42 +
    Math.max(0, windField) * 0.26;
  const instability =
    0.12 +
    profile.instabilityBias +
    (worldSeason.instabilityDeltaMilli / 1000) * 0.38 +
    (regionalSeason.instabilityModifierMilli / 1000) * 0.46 +
    Math.max(0, temperature) * 0.22 +
    Math.max(0, moisture) * 0.3 +
    Math.max(0, -pressure) * 0.3 +
    Math.max(0, instabilityField) * 0.22;
  return Object.freeze({
    temperatureMilli: quantizeSignedMilli(temperature),
    moistureMilli: quantizeSignedMilli(moisture),
    pressureMilli: quantizeSignedMilli(pressure),
    windMilli: quantizeUnsignedMilli(wind),
    instabilityMilli: quantizeUnsignedMilli(instability),
  });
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

function weatherScore(
  weatherKey: ExpeditionWeatherKey,
  profile: ExpeditionRegionWeatherProfile,
  climate: ExpeditionClimateState,
  sequence: number,
  worldSeed: string,
): number {
  const archetypes: Readonly<
    Record<ExpeditionWeatherKey, readonly [number, number, number, number, number]>
  > = {
    'weather.clear_skies': [100, -250, 350, 250, 100],
    'weather.soft_rain': [100, 300, -100, 180, 180],
    'weather.heavy_rain': [100, 650, -400, 350, 450],
    'weather.low_fog': [-50, 450, 100, 100, 100],
    'weather.strong_wind': [0, 0, 0, 700, 300],
    'weather.dry_heat': [650, -550, 250, 300, 150],
    'weather.cold_snap': [-650, -100, 200, 300, 150],
    'weather.thunderstorm': [250, 650, -550, 700, 700],
  };
  const target = archetypes[weatherKey];
  const values = [
    climate.temperatureMilli,
    climate.moistureMilli,
    climate.pressureMilli,
    climate.windMilli,
    climate.instabilityMilli,
  ] as const;
  const dimensionWeights = [2, 4, 3, 2, 2] as const;
  const distance = values.reduce((total, value, index) => {
    const delta = value - (target[index] ?? 0);
    return total + Math.round((delta * delta * (dimensionWeights[index] ?? 1)) / 1000);
  }, 0);
  const priorWeight = profile.weights.find((entry) => entry.weatherKey === weatherKey)?.weight ?? 0;
  const regime = smoothValueNoise1D(
    `${worldSeed}:${EXPEDITION_WORLD_WEATHER_MODEL_VERSION}:${profile.regionKey}:${weatherKey}:regime`,
    sequence / 4,
  );
  const tieBreak = signedRandomUnit(
    `${worldSeed}:${EXPEDITION_WORLD_WEATHER_MODEL_VERSION}:${profile.regionKey}:${sequence}:${weatherKey}:tie`,
  );
  return -distance + priorWeight * 3 + Math.round(regime * 700) + Math.round(tieBreak * 120);
}

function climateWeatherKey(
  profile: ExpeditionRegionWeatherProfile,
  climate: ExpeditionClimateState,
  sequence: number,
  worldSeed: string,
): ExpeditionWeatherKey {
  const candidates = profile.weights.filter((entry) => entry.weight > 0);
  if (candidates.length === 0) {
    throw new DomainInvariantError(
      'expedition.weather_profile_empty',
      'The expedition weather profile has no positive weights',
    );
  }
  return candidates.reduce((selected, candidate) =>
    weatherScore(candidate.weatherKey, profile, climate, sequence, worldSeed) >
    weatherScore(selected.weatherKey, profile, climate, sequence, worldSeed)
      ? candidate
      : selected,
  ).weatherKey;
}

function normalizeWorldWeatherSeed(worldSeed: string | undefined): string {
  const normalized = worldSeed?.trim() || EXPEDITION_WORLD_WEATHER_SEED;
  if (normalized.length > 200) {
    throw new DomainInvariantError(
      'expedition.weather_seed_invalid',
      'The expedition weather seed is too long',
    );
  }
  return normalized;
}

export function expeditionWeatherAtSequence(
  regionKey: string,
  sequence: number,
  worldSeed?: string,
): ExpeditionWeatherWindow {
  assertInteger(sequence, 'sequence');
  if (!Number.isSafeInteger(sequence)) {
    throw new DomainInvariantError(
      'expedition.weather_sequence_invalid',
      'The expedition weather sequence must be a safe integer',
    );
  }
  const profile = weatherProfileForRegion(regionKey);
  const normalizedSeed = normalizeWorldWeatherSeed(worldSeed);
  const startsAtMilliseconds =
    EXPEDITION_WEATHER_EPOCH_MILLISECONDS + sequence * EXPEDITION_WEATHER_WINDOW_MILLISECONDS;
  if (!Number.isSafeInteger(startsAtMilliseconds)) {
    throw new DomainInvariantError(
      'expedition.weather_time_invalid',
      'The expedition weather window is outside the supported time range',
    );
  }
  const climate = climateStateFor(normalizedSeed, sequence, profile);
  return Object.freeze({
    regionKey,
    sequence,
    weather: requireExpeditionWeather(
      climateWeatherKey(profile, climate, sequence, normalizedSeed),
    ),
    climate,
    startsAtMilliseconds,
    endsAtMilliseconds: startsAtMilliseconds + EXPEDITION_WEATHER_WINDOW_MILLISECONDS,
  });
}

export function expeditionWeatherAt(
  regionKey: string,
  atMilliseconds: number,
  worldSeed?: string,
): ExpeditionWeatherWindow {
  assertInteger(atMilliseconds, 'atMilliseconds');
  if (!Number.isSafeInteger(atMilliseconds)) {
    throw new DomainInvariantError(
      'expedition.weather_time_invalid',
      'Expedition weather time must be a safe integer',
    );
  }
  const sequence = Math.floor(
    (atMilliseconds - EXPEDITION_WEATHER_EPOCH_MILLISECONDS) /
      EXPEDITION_WEATHER_WINDOW_MILLISECONDS,
  );
  return expeditionWeatherAtSequence(regionKey, sequence, worldSeed);
}

export function expeditionWeatherForecast(input: {
  readonly regionKey: string;
  readonly atMilliseconds: number;
  readonly periods?: number;
  readonly worldSeed?: string;
}): readonly ExpeditionWeatherWindow[] {
  const periods = input.periods ?? EXPEDITION_WEATHER_FORECAST_PERIODS;
  assertInteger(periods, 'periods');
  if (periods < 1 || periods > 4096) {
    throw new DomainInvariantError(
      'expedition.weather_forecast_periods_invalid',
      'Expedition weather forecast must contain between 1 and 4096 periods',
    );
  }
  const current = expeditionWeatherAt(input.regionKey, input.atMilliseconds, input.worldSeed);
  return Object.freeze(
    Array.from({ length: periods }, (_, index) =>
      expeditionWeatherAtSequence(input.regionKey, current.sequence + index, input.worldSeed),
    ),
  );
}

export function simulateExpeditionWorldWeather(
  input: ExpeditionWorldWeatherSimulationInput,
): readonly ExpeditionWeatherWindow[] {
  assertInteger(input.fromMilliseconds, 'fromMilliseconds');
  assertInteger(input.toMilliseconds, 'toMilliseconds');
  if (
    !Number.isSafeInteger(input.fromMilliseconds) ||
    !Number.isSafeInteger(input.toMilliseconds) ||
    input.toMilliseconds <= input.fromMilliseconds
  ) {
    throw new DomainInvariantError(
      'expedition.weather_simulation_range_invalid',
      'The expedition weather simulation requires a valid ascending time range',
    );
  }
  const maximumSnapshots = input.maximumSnapshots ?? 500_000;
  assertInteger(maximumSnapshots, 'maximumSnapshots');
  if (maximumSnapshots < 1 || maximumSnapshots > 2_000_000) {
    throw new DomainInvariantError(
      'expedition.weather_simulation_limit_invalid',
      'The expedition weather simulation limit must be between 1 and 2000000 snapshots',
    );
  }
  const regionKeys = input.regionKeys ?? EXPEDITION_REGIONS.map((region) => region.key);
  if (regionKeys.length === 0 || new Set(regionKeys).size !== regionKeys.length) {
    throw new DomainInvariantError(
      'expedition.weather_simulation_regions_invalid',
      'The expedition weather simulation requires unique region keys',
    );
  }
  for (const regionKey of regionKeys) requireExpeditionRegion(regionKey);
  const firstSequence = expeditionWeatherAt(
    regionKeys[0] ?? '',
    input.fromMilliseconds,
    input.worldSeed,
  ).sequence;
  const finalSequence = expeditionWeatherAt(
    regionKeys[0] ?? '',
    input.toMilliseconds - 1,
    input.worldSeed,
  ).sequence;
  const snapshotCount = (finalSequence - firstSequence + 1) * regionKeys.length;
  if (snapshotCount > maximumSnapshots) {
    throw new DomainInvariantError(
      'expedition.weather_simulation_too_large',
      'The expedition weather simulation exceeds its configured snapshot limit',
    );
  }
  const windows: ExpeditionWeatherWindow[] = [];
  for (let sequence = firstSequence; sequence <= finalSequence; sequence += 1) {
    for (const regionKey of regionKeys) {
      windows.push(expeditionWeatherAtSequence(regionKey, sequence, input.worldSeed));
    }
  }
  return Object.freeze(windows);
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
