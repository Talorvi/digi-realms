import { expect, type Page } from '@playwright/test';

const decorationKeysByExposure = Object.freeze({
  'environment.warm_lamp': Object.freeze(['terrarium.heat_lamp', 'terrarium.heating_stone']),
  'environment.shallow_water': Object.freeze([
    'terrarium.shallow_water_basin',
    'terrarium.humidifier',
  ]),
  'environment.supervised_exploration': Object.freeze(['terrarium.daylight_panel']),
  'environment.deep_water_column': Object.freeze([
    'terrarium.deep_water_column',
    'terrarium.pressure_bubbler',
  ]),
  'environment.thermal_rhythm_floor': Object.freeze(['terrarium.heating_stone']),
  'environment.open_air_current': Object.freeze(['terrarium.cooling_fan']),
  'environment.low_light_listening_post': Object.freeze(['terrarium.dimming_canopy']),
  'environment.community_repair_project': Object.freeze(['terrarium.dimming_canopy']),
  'environment.tri_core_calibration_platform': Object.freeze([
    'terrarium.pressure_bubbler',
    'terrarium.pressure_bubbler',
  ]),
  'environment.settlement_evacuation_corridor': Object.freeze([
    'terrarium.daylight_panel',
    'terrarium.daylight_panel',
  ]),
} as const);

const replacementControlByKey = Object.freeze({
  'terrarium.heating_stone': 'terrarium.heat_lamp',
  'terrarium.pressure_bubbler': 'terrarium.deep_water_column',
  'terrarium.daylight_panel': 'terrarium.dimming_canopy',
  'terrarium.humidifier': 'terrarium.dehumidifier',
} as const);

type SupportedEnvironmentExposure = keyof typeof decorationKeysByExposure;

const exposureUseCounts = new WeakMap<Page, Map<SupportedEnvironmentExposure, number>>();

export async function establishTerrariumExposure(
  page: Page,
  exposureKey: SupportedEnvironmentExposure,
): Promise<void> {
  const useCounts = exposureUseCounts.get(page) ?? new Map<SupportedEnvironmentExposure, number>();
  exposureUseCounts.set(page, useCounts);
  const useCount = useCounts.get(exposureKey) ?? 0;
  const decorationKeys = decorationKeysByExposure[exposureKey];
  const decorationKey = decorationKeys[useCount];

  if (!decorationKey) {
    throw new Error(
      `No unused functional terrarium object is configured for ${exposureKey} occurrence ${useCount + 1}`,
    );
  }

  const terrariumControl = page.getByTestId(`terrarium-place-${decorationKey}`);
  const legacyControl = page.getByTestId(`environment-exposure-${exposureKey}`);
  await expect(terrariumControl.or(legacyControl)).toBeVisible({ timeout: 10_000 });
  if (await terrariumControl.isVisible()) {
    if (await terrariumControl.isDisabled()) {
      const replacementKey =
        replacementControlByKey[decorationKey as keyof typeof replacementControlByKey];
      if (!replacementKey) {
        throw new Error(`No replacement control can reactivate ${decorationKey}`);
      }
      const replacementControl = page.getByTestId(`terrarium-place-${replacementKey}`);
      await expect(replacementControl).toBeEnabled({ timeout: 10_000 });
      await replacementControl.click();
      await expect(terrariumControl).toBeEnabled({ timeout: 10_000 });
    }
    await terrariumControl.click();
    await expect(terrariumControl).toBeDisabled({ timeout: 10_000 });
  } else {
    // Compatibility for previously deployed environments that still expose the
    // temporary direct-affinity controls from ADR 0006.
    await legacyControl.click();
  }

  useCounts.set(exposureKey, useCount + 1);
}
