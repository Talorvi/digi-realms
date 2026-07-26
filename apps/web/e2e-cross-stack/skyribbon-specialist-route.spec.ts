import { expect, test, type Page } from '@playwright/test';

async function registerAndReachPollen(page: Page, username: string): Promise<string> {
  await page.goto('/onboarding');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Current Reader');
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
  await expect(page.getByTestId('random-event-status')).toHaveText(/resolved|expired/, {
    timeout: 10_000,
  });
  await page.getByTestId('dismiss-random-event').click();
  return petId;
}

async function evolvePollenToMirebit(page: Page): Promise<void> {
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
}

async function establishRecoveryHistory(page: Page): Promise<void> {
  const overclockSprint = page.getByTestId('train-training.overclock_sprint');
  await overclockSprint.click();
  await overclockSprint.click();
  await expect(page.getByTestId('partner-health-status')).toHaveText('condition', {
    timeout: 10_000,
  });
  await page.getByTestId('start-health-treatment').click();
  await page.waitForTimeout(1_100);
  await page.reload();
  await expect(page.getByTestId('partner-health-status')).toHaveText('healthy', {
    timeout: 20_000,
  });
}

async function completeRookiePractice(page: Page): Promise<number> {
  await page.goto('/battle');
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 3');
  await page.getByTestId('toggle-technique-technique.mirebit.silt_echo').click();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 1');
  return 1;
}

async function establishSkyribbonReadiness(page: Page): Promise<void> {
  await page.goto('/habitat');
  await page.getByTestId('feed-food.light_explorer_meal').click();
  await page.getByTestId('train-training.crosswind_balance').click();
  await page.getByTestId('environment-exposure-environment.open_air_current').click();

  await expect(page.getByRole('heading', { name: 'Skyribbon stabilization' })).toBeVisible();
  await expect(page.getByTestId('champion-level-progress')).toHaveText('3 / 5');
  await expect(page.getByTestId('champion-practice-progress')).toHaveText('1 / 5');
  await expect(page.getByTestId('champion-training-progress')).toHaveText('1 / 3');
  await expect(page.getByTestId('champion-environment-progress')).toHaveText('1 / 3');
  await expect(page.getByTestId('champion-care-action-progress')).toHaveText('1 / 3');
  await expect(page.getByTestId('champion-care-state-progress')).toContainText('max 85%');
  await expect(page.getByTestId('champion-identity-progress')).toContainText('/ 15%');
  await expect(page.getByTestId('champion-health-progress')).toHaveText('Healthy');
  await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve');
  await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Skyribbon');
}

test('selects Skyribbon over a ready Patchmire recovery fallback', async ({ page }) => {
  test.setTimeout(90_000);
  const username = `sky_${Date.now().toString(36)}`;
  const petId = await registerAndReachPollen(page, username);
  await evolvePollenToMirebit(page);
  await establishRecoveryHistory(page);
  const rookieLoadoutRevision = await completeRookiePractice(page);
  await establishSkyribbonReadiness(page);
  await page.getByTestId('evolve-partner').click();

  await expect(page.getByTestId('partner-display-name')).toHaveText('Skyribbon');
  await expect(page.getByTestId('pet-id')).toHaveText(petId);
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(4);
  await expect(page.getByTestId('evolution-decision-history')).toContainText('Skyribbon');

  await page.goto('/battle');
  await expect(page.getByTestId('combat-loadout-revision')).toContainText(
    `Revision ${rookieLoadoutRevision + 1}`,
  );
  await expect(page.locator('[data-testid^="known-technique-"]')).toHaveCount(5);
  await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Crosswind Spiral');
  await expect(page.getByTestId('combat-loadout-slot-2')).toContainText('Weather Glyph');
  await expect(page.getByTestId('combat-strategy-order').locator('li').first()).toContainText(
    'Crosswind Spiral',
  );
  const rookieBattleId = await page.getByTestId('practice-battle-id').textContent();
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-id')).not.toHaveText(rookieBattleId ?? '', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 4');

  await page.goto('/journal');
  await expect(page.getByTestId('species-journal').locator('article')).toHaveCount(4);
  await expect(page.getByTestId('species-journal-entry-species.skyribbon')).toContainText(
    'Skyribbon',
  );
  await page.getByTestId('journal-tab-techniques').click();
  await expect(page.getByTestId('technique-journal').locator('article')).toHaveCount(5);
  await expect(
    page.getByTestId('technique-journal-entry-technique.skyribbon.crosswind_spiral'),
  ).toContainText('Equipped');
  await expect(
    page.getByTestId('technique-journal-entry-technique.skyribbon.weather_glyph'),
  ).toContainText('Equipped');
});

test('keeps Tidecoil above an otherwise ready Skyribbon', async ({ page }) => {
  test.setTimeout(90_000);
  const username = `sky_priority_${Date.now().toString(36)}`;
  const petId = await registerAndReachPollen(page, username);
  await evolvePollenToMirebit(page);
  await completeRookiePractice(page);
  await establishSkyribbonReadiness(page);

  await page.getByTestId('train-training.pressure_endurance').click();
  await page.getByTestId('environment-exposure-environment.deep_water_column').click();
  await page.getByTestId('environment-exposure-environment.deep_water_column').click();
  await expect(page.getByRole('heading', { name: 'Tidecoil stabilization' })).toBeVisible();
  await expect(page.getByTestId('champion-training-progress')).toHaveText('1 / 3');
  await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Tidecoil');
  await page.getByTestId('evolve-partner').click();

  await expect(page.getByTestId('partner-display-name')).toHaveText('Tidecoil');
  await expect(page.getByTestId('pet-id')).toHaveText(petId);
  await expect(page.getByTestId('evolution-decision-history')).toContainText('Tidecoil');
  await expect(page.getByTestId('evolution-decision-history')).not.toContainText('Skyribbon');
});
