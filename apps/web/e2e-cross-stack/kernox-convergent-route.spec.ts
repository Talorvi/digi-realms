import { expect, test, type Page } from '@playwright/test';

type KernoxSource = 'gravemaw' | 'kilnkin' | 'tidecoil';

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

  await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve', {
    timeout: 10_000,
  });
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen');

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
    await page.getByTestId('environment-exposure-environment.shallow_water').click();
    await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
      'offered',
      { timeout: 5_000 },
    );
    await page.getByTestId('environment-exposure-environment.supervised_exploration').click();
    await page.getByTestId('environment-exposure-environment.shallow_water').click();
    await page.getByTestId('train-training.pulse_focus').click();
    await expect(page.getByTestId('mirebit-resonance-state')).toHaveText('Selected');
    await page.getByTestId('evolve-partner').click();
    await expect(page.getByTestId('partner-display-name')).toHaveText('Mirebit');
    return;
  }

  await page.getByTestId('environment-exposure-environment.warm_lamp').click();
  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'offered',
    { timeout: 5_000 },
  );
  await page.getByTestId('environment-exposure-environment.warm_lamp').click();
  await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText('Selected');
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText('Cinderlyn');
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

async function evolveRookieToChampion(page: Page, source: KernoxSource): Promise<void> {
  await page.goto('/habitat');
  if (source === 'gravemaw') {
    await page.getByTestId('train-training.controlled_impact').click();
    await page.getByTestId('feed-food.dense_training_ration').click();
  } else if (source === 'kilnkin') {
    await page.getByTestId('feed-food.balanced_meal').click();
    await page.getByTestId('environment-exposure-environment.thermal_rhythm_floor').click();
    await page.getByTestId('train-training.rhythm_vent').click();
  } else {
    await page.getByTestId('train-training.pressure_endurance').click();
    await page.getByTestId('environment-exposure-environment.deep_water_column').click();
  }

  await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve');
  await expect(page.getByTestId('evolve-partner')).toHaveText(
    `Evolve into ${expectedSourceNames[source]}`,
  );
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText(expectedSourceNames[source]);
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
    test.setTimeout(150_000);
    const username = `kern_${source}_${Date.now().toString(36)}`;
    const petId = await registerAndReachPollen(page, username, source);
    await evolvePollenToRookie(page, source);
    await completeRookiePractice(page, source);
    await evolveRookieToChampion(page, source);
    await expect(page.getByTestId('pet-id')).toHaveText(petId);
    await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(4);

    await completeChampionSequence(page);
    await page.goto('/habitat');
    await page.getByTestId('train-training.precision_release').click();
    await page
      .getByTestId('environment-exposure-environment.tri_core_calibration_platform')
      .click();

    await expect(page.getByRole('heading', { name: 'Kernox stabilization' })).toBeVisible();
    await expect(page.getByTestId('kernox-readiness')).toBeVisible();
    await expect(page.getByTestId('kernox-level-progress')).toHaveText('4 / 5');
    await expect(page.getByTestId('kernox-practice-progress')).toHaveText('1 / 8');
    await expect(page.getByTestId('kernox-training-progress')).toHaveText('1 / 3');
    await expect(page.getByTestId('kernox-sequence-progress')).toHaveText('1 / 3');
    await expect(page.getByTestId('kernox-route-mastery-progress')).toContainText('/ 4');
    await expect(page.getByTestId('kernox-environment-progress')).toHaveText('1 / 2');
    await expect(page.getByTestId('kernox-bond-progress')).toContainText('/ 40%');
    await expect(page.getByTestId('kernox-health-progress')).toHaveText('Healthy');
    await expect(page.getByTestId('kernox-inheritance-technique')).toHaveText(
      expectedInheritedTechniques[source],
    );
    await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve');
    await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Kernox');
    await page.getByTestId('evolve-partner').click();

    await expect(page.getByTestId('partner-display-name')).toHaveText('Kernox');
    await expect(page.getByTestId('pet-id')).toHaveText(petId);
    await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(5);
    await expect(page.getByTestId('evolution-decision-history')).toContainText('Kernox');

    await page.goto('/battle');
    await expect(page.locator('[data-testid^="known-technique-"]')).toHaveCount(8);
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

    await page.goto('/journal');
    await expect(page.getByTestId('species-journal').locator('article')).toHaveCount(5);
    await expect(page.getByTestId('species-journal-entry-species.kernox')).toContainText('Kernox');
    await page.getByTestId('journal-tab-techniques').click();
    await expect(page.getByTestId('technique-journal').locator('article')).toHaveCount(8);
    await expect(
      page.getByTestId(`technique-journal-entry-${inheritedTechniqueKeys[source]}`),
    ).toContainText('Equipped');
  });
}
