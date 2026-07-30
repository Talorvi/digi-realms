import { expect, test, type Page } from '@playwright/test';

import { waitForAutomaticEvolution } from './evolution-helpers';
import { establishTerrariumExposure } from './terrarium-helpers';
import { establishExtremeTrainingCondition, performTraining } from './training-helpers';

type KernoxSource = 'gravemaw' | 'kilnkin' | 'tidecoil';
const continueToMega = process.env.DIGITAL_REALMS_E2E_MEGA === '1';

const expectedSourceNames: Record<KernoxSource, string> = {
  gravemaw: 'Gravemaw',
  kilnkin: 'Kilnkin',
  tidecoil: 'Tidecoil',
};

const expectedInheritedTechniques: Record<KernoxSource, string> = {
  gravemaw: 'Mass Vector Release',
  kilnkin: 'Furnace Cadence Release',
  tidecoil: 'Depth Pressure Levy',
};

const inheritedTechniqueKeys: Record<KernoxSource, string> = {
  gravemaw: 'technique.kernox.mass_vector_release',
  kilnkin: 'technique.kernox.furnace_cadence_release',
  tidecoil: 'technique.kernox.depth_pressure_levy',
};

async function registerAndReachPollen(
  page: Page,
  username: string,
  source: KernoxSource,
): Promise<string> {
  await page.goto('/onboarding');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Compression Artisan');
  await page.getByLabel('Timezone').fill('UTC');
  await page.getByLabel('Locale').fill('en');
  await page.getByRole('button', { name: 'Create profile' }).click();

  await page.getByRole('button', { name: 'Choose Pulseglass Egg' }).click();
  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeVisible({
    timeout: 10_000,
  });
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();
  const petId = (await page.getByTestId('pet-id').textContent()) ?? '';
  expect(petId).toMatch(/^[0-9a-f-]{36}$/);

  await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
  await expect(page.getByTestId('evolve-partner')).toHaveCount(0);
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen', { timeout: 15_000 });

  await expect(page.getByTestId('random-event-card')).toBeVisible({ timeout: 10_000 });
  const eventStatus = await page.getByTestId('random-event-status').textContent();
  if (source !== 'tidecoil' && eventStatus === 'offered') {
    await page
      .locator('[data-testid^="random-event-choice-"]')
      .first()
      .click({ timeout: 2_000 })
      .catch(() => undefined);
  }
  await expect(page.getByTestId('random-event-status')).toHaveText(/resolved|expired/, {
    timeout: 10_000,
  });
  await page.getByTestId('dismiss-random-event').click();
  return petId;
}

async function evolvePollenToRookie(page: Page, source: KernoxSource): Promise<void> {
  if (source === 'tidecoil') {
    await establishTerrariumExposure(page, 'environment.shallow_water');
    await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
      'offered',
      { timeout: 5_000 },
    );
    await establishTerrariumExposure(page, 'environment.supervised_exploration');
    await establishTerrariumExposure(page, 'environment.shallow_water');
    await performTraining(page, 'training.pulse_focus');
    await expect(page.getByTestId('mirebit-resonance-state')).toHaveText('Selected');
    await waitForAutomaticEvolution(page, 'Mirebit');
    return;
  }

  await establishTerrariumExposure(page, 'environment.warm_lamp');
  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'offered',
    { timeout: 5_000 },
  );
  await establishTerrariumExposure(page, 'environment.warm_lamp');
  await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText('Selected');
  await waitForAutomaticEvolution(page, 'Cinderlyn');
}

async function completeRookiePractice(page: Page, source: KernoxSource): Promise<void> {
  await page.goto('/battle');
  if (source !== 'tidecoil') {
    await page.getByTestId('strategy-down-technique.cinderlyn.ember_relay').click();
  }
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 3');
  const unlockKey =
    source === 'tidecoil' ? 'technique.mirebit.silt_echo' : 'technique.cinderlyn.relay_pounce';
  await page.getByTestId(`toggle-technique-${unlockKey}`).click();
}

async function establishGravemawRecoveryHistory(page: Page): Promise<void> {
  await page.goto('/habitat');
  await establishExtremeTrainingCondition(page);
  await expect(page.getByTestId('partner-health-status')).toHaveText('condition', {
    timeout: 10_000,
  });
  await page.getByTestId('start-health-treatment').click();
  await expect(page.getByTestId('partner-health-status')).toHaveText('recovering', {
    timeout: 10_000,
  });
  await page.waitForTimeout(1_100);
  await page.reload();
  await expect(page.getByTestId('partner-health-status')).toHaveText('healthy', {
    timeout: 20_000,
  });
}

async function evolveRookieToChampion(page: Page, source: KernoxSource): Promise<void> {
  await page.goto('/habitat');
  if (source === 'gravemaw') {
    await performTraining(page, 'training.controlled_impact');
    await performTraining(page, 'training.controlled_impact');
    await page.getByTestId('feed-food.dense_training_ration').click();
  } else if (source === 'kilnkin') {
    await page.getByTestId('feed-food.balanced_meal').click();
    await establishTerrariumExposure(page, 'environment.thermal_rhythm_floor');
    await performTraining(page, 'training.rhythm_vent');
  } else {
    await performTraining(page, 'training.pressure_endurance');
    await establishTerrariumExposure(page, 'environment.deep_water_column');
  }

  await waitForAutomaticEvolution(page, expectedSourceNames[source]);
}

async function completeChampionSequence(page: Page): Promise<void> {
  await page.goto('/battle');
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 4');
}

for (const source of ['gravemaw', 'kilnkin', 'tidecoil'] as const) {
  test(`evolves ${source} into Kernox with a distinct compression release`, async ({ page }) => {
    test.setTimeout(continueToMega ? 240_000 : 150_000);
    const username = continueToMega
      ? `mega_k_${source.slice(0, 3)}_${Date.now().toString(36).slice(-7)}`
      : `kern_${source}_${Date.now().toString(36)}`;
    const petId = await registerAndReachPollen(page, username, source);
    await evolvePollenToRookie(page, source);
    if (source === 'gravemaw') {
      await establishGravemawRecoveryHistory(page);
    }
    await completeRookiePractice(page, source);
    await evolveRookieToChampion(page, source);
    await expect(page.getByTestId('pet-id')).toHaveText(petId);
    await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(4);

    await completeChampionSequence(page);
    await page.goto('/habitat');
    await performTraining(page, 'training.precision_release');
    await establishTerrariumExposure(page, 'environment.tri_core_calibration_platform');

    await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
    await expect(page.getByTestId('current-form-battles')).toContainText('1 / 1');
    await expect(page.getByTestId('evolve-partner')).toHaveCount(0);
    await waitForAutomaticEvolution(page, 'Kernox');

    await expect(page.getByTestId('pet-id')).toHaveText(petId);
    await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(5);
    await expect(page.getByTestId('evolution-decision-history')).toContainText('Kernox');

    if (continueToMega && source === 'gravemaw') {
      const balancedMeal = page.getByTestId('feed-food.balanced_meal');
      for (let index = 0; index < 4; index += 1) {
        await balancedMeal.click();
        await expect(balancedMeal).toBeEnabled({ timeout: 10_000 });
      }
      await performTraining(page, 'training.precision_release');
      await establishTerrariumExposure(page, 'environment.tri_core_calibration_platform');
    }

    await page.goto('/battle');
    await expect
      .poll(() => page.locator('[data-testid^="known-technique-"]').count())
      .toBeGreaterThanOrEqual(10);
    await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Core Compression');
    await expect(page.getByTestId('combat-loadout-slot-2')).toContainText('Judgment Release');
    await expect(page.getByTestId('combat-loadout-slot-3')).toContainText(
      expectedInheritedTechniques[source],
    );
    await expect(page.getByTestId('combat-strategy-order')).toContainText(
      expectedInheritedTechniques[source],
    );
    const championBattleId = await page.getByTestId('practice-battle-id').textContent();
    await page.getByTestId('start-practice-battle').click();
    await expect(page.getByTestId('practice-battle-id')).not.toHaveText(championBattleId ?? '', {
      timeout: 10_000,
    });

    if (continueToMega && source === 'gravemaw') {
      await page.goto('/habitat');
      await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
      await expect(page.getByTestId('current-form-battles')).toContainText('1 / 1');
      await expect(page.getByTestId('evolve-partner')).toHaveCount(0);
      await waitForAutomaticEvolution(page, 'Kinetarch', 120_000);
      await expect(page.getByTestId('pet-id')).toHaveText(petId);
      await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(6);
      await expect(page.getByTestId('evolution-decision-history')).toContainText('Kinetarch');
      await page.goto('/battle');
      await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Judgment Ring');
      await expect(page.getByTestId('combat-loadout-slot-2')).toContainText(
        'Zero-Momentum Verdict',
      );
      await page.getByTestId('start-practice-battle').click();
      await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
        timeout: 10_000,
      });
    }

    await page.goto('/journal');
    await expect(page.getByTestId('species-journal').locator('article')).toHaveCount(
      continueToMega && source === 'gravemaw' ? 6 : 5,
    );
    await expect(page.getByTestId('species-journal-entry-species.kernox')).toContainText('Kernox');
    if (continueToMega && source === 'gravemaw') {
      await expect(page.getByTestId('species-journal-entry-species.kinetarch')).toContainText(
        'Kinetarch',
      );
    }
    await page.getByTestId('journal-tab-techniques').click();
    await expect
      .poll(() => page.getByTestId('technique-journal').locator('article').count())
      .toBeGreaterThanOrEqual(10);
    await expect(
      page.getByTestId(`technique-journal-entry-${inheritedTechniqueKeys[source]}`),
    ).toContainText(continueToMega && source === 'gravemaw' ? 'Known by 1 partner' : 'Equipped');
  });
}
