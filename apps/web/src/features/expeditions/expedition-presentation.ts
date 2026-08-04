import type {
  ExpeditionEquipmentKey,
  ExpeditionMaterialKind,
  ExpeditionProvisionKey,
  ExpeditionWeatherKey,
  MyExpeditionPreparationOption,
  MyExpeditionRun,
  MyExpeditionTimelineEvent,
  MyExpeditionWeatherForecast,
} from '@digital-realms/contracts';

export interface ExpeditionClock {
  readonly progress: number;
  readonly elapsedMilliseconds: number;
  readonly remainingMilliseconds: number;
  readonly completed: boolean;
}

export const expeditionMaterialLabels: Readonly<Record<ExpeditionMaterialKind, string>> =
  Object.freeze({
    organic_matter: 'Organic Matter',
    mineral_fragments: 'Mineral Fragments',
    salvaged_components: 'Salvaged Components',
    medicinal_samples: 'Medicinal Samples',
    living_cultures: 'Living Cultures',
    anomalous_residue: 'Anomalous Residue',
  });

export const expeditionPreparationLabels: Readonly<
  Record<ExpeditionProvisionKey | ExpeditionEquipmentKey, string>
> = Object.freeze({
  'provision.field_rations': 'Field rations',
  'provision.medical_kit': 'Field medical kit',
  'equipment.weather_cloak': 'Weather cloak',
  'equipment.climbing_harness': 'Climbing harness',
  'equipment.sample_case': 'Sealed sample case',
});

export const expeditionWeatherSymbols: Readonly<Record<ExpeditionWeatherKey, string>> =
  Object.freeze({
    'weather.clear_skies': '○',
    'weather.soft_rain': '⋰',
    'weather.heavy_rain': '≋',
    'weather.low_fog': '≈',
    'weather.strong_wind': '↝',
    'weather.dry_heat': '◉',
    'weather.cold_snap': '✧',
    'weather.thunderstorm': 'ϟ',
  });

export function expeditionWeatherSymbol(weatherKey: ExpeditionWeatherKey | null): string {
  return weatherKey ? expeditionWeatherSymbols[weatherKey] : '·';
}

export function expeditionForecastPeriodLabel(
  forecast: MyExpeditionWeatherForecast,
  nowMilliseconds: number,
): string {
  if (forecast.current) return 'Now';
  const startsAt = Date.parse(forecast.startsAt);
  const today = new Date(nowMilliseconds);
  const starts = new Date(startsAt);
  const sameDay =
    today.getFullYear() === starts.getFullYear() &&
    today.getMonth() === starts.getMonth() &&
    today.getDate() === starts.getDate();
  return new Intl.DateTimeFormat(undefined, {
    ...(sameDay ? {} : { weekday: 'short' }),
    hour: '2-digit',
    minute: '2-digit',
  }).format(starts);
}

export function expeditionForecastRemainingLabel(
  forecast: MyExpeditionWeatherForecast,
  nowMilliseconds: number,
): string {
  const remaining = Math.max(0, Date.parse(forecast.endsAt) - nowMilliseconds);
  return forecast.current
    ? `${formatExpeditionDuration(remaining)} remaining`
    : `until ${new Intl.DateTimeFormat(undefined, {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(forecast.endsAt))}`;
}

export function expeditionPreparationCost(option: MyExpeditionPreparationOption): readonly {
  readonly kind: ExpeditionMaterialKind;
  readonly label: string;
  readonly amount: number;
}[] {
  const values: readonly [ExpeditionMaterialKind, number][] = [
    ['organic_matter', option.organicMatterCost],
    ['mineral_fragments', option.mineralFragmentsCost],
    ['salvaged_components', option.salvagedComponentsCost],
    ['medicinal_samples', option.medicinalSamplesCost],
    ['living_cultures', option.livingCulturesCost],
    ['anomalous_residue', option.anomalousResidueCost],
  ];
  return Object.freeze(
    values.flatMap(([kind, amount]) =>
      amount > 0 ? [{ kind, label: expeditionMaterialLabels[kind], amount }] : [],
    ),
  );
}

export function expeditionClock(run: MyExpeditionRun, nowMilliseconds: number): ExpeditionClock {
  const startedAt = Date.parse(run.startedAt);
  const endsAt = Date.parse(run.endsAt);
  const duration = Math.max(1, endsAt - startedAt);
  const elapsed = Math.max(0, Math.min(duration, nowMilliseconds - startedAt));
  const completed = run.status === 'completed' || nowMilliseconds >= endsAt;
  return Object.freeze({
    progress: completed ? 1 : elapsed / duration,
    elapsedMilliseconds: elapsed,
    remainingMilliseconds: completed ? 0 : Math.max(0, endsAt - nowMilliseconds),
    completed,
  });
}

export function formatExpeditionDuration(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
  if (minutes > 0) return `${minutes}m ${seconds.toString().padStart(2, '0')}s`;
  return `${seconds}s`;
}

export function expeditionEventMoment(
  event: MyExpeditionTimelineEvent,
  nowMilliseconds: number,
): 'revealed' | 'next' | 'future' {
  if (event.revealed) return 'revealed';
  return Date.parse(event.revealAt) <= nowMilliseconds ? 'next' : 'future';
}

export function nextExpeditionEvent(
  events: readonly MyExpeditionTimelineEvent[],
): MyExpeditionTimelineEvent | null {
  return (
    [...events]
      .filter((event) => !event.revealed)
      .sort(
        (left, right) =>
          Date.parse(left.revealAt) - Date.parse(right.revealAt) || left.ordinal - right.ordinal,
      )[0] ?? null
  );
}

export function expeditionRewardSummary(run: MyExpeditionRun): readonly {
  label: string;
  value: number;
}[] {
  const materials: readonly [ExpeditionMaterialKind, number | null][] = [
    ['organic_matter', run.organicMatterReward],
    ['mineral_fragments', run.mineralFragmentsReward],
    ['salvaged_components', run.salvagedComponentsReward],
    ['medicinal_samples', run.medicinalSamplesReward],
    ['living_cultures', run.livingCulturesReward],
    ['anomalous_residue', run.anomalousResidueReward],
  ];
  return Object.freeze([
    ...(run.currencyReward ? [{ label: 'Currency', value: run.currencyReward }] : []),
    ...(run.partnerExperienceReward
      ? [{ label: 'Partner XP', value: run.partnerExperienceReward }]
      : []),
    ...materials.flatMap(([kind, value]) =>
      value && value > 0 ? [{ label: expeditionMaterialLabels[kind], value }] : [],
    ),
  ]);
}
