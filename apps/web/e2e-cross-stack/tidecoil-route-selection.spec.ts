import { expect, test } from '@playwright/test';

test('selects Tidecoil over the ready Mirebit recovery fallback', async ({ page }) => {
  test.setTimeout(90_000);
  const username = `tide_${Date.now().toString(36)}`;

  await page.goto('/onboarding');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Deep Current');
  await page.getByLabel('Timezone').fill('UTC');
  await page.getByLabel('Locale').fill('en');
  await page.getByRole('button', { name: 'Create profile' }).click();

  await page.getByRole('button', { name: 'Choose Pulseglass Egg' }).click();
  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeVisible({
    timeout: 10_000,
  });
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();
  const petId = await page.getByTestId('pet-id').textContent();

  await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve', {
    timeout: 10_000,
  });
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen');

  await expect(page.getByTestId('random-event-card')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('random-event-status')).toHaveText(/resolved|expired/, {
    timeout: 5_000,
  });
  await page.getByTestId('dismiss-random-event').click();
  await page.getByTestId('environment-exposure-environment.shallow_water').click();
  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'offered',
    { timeout: 5_000 },
  );
  await page.getByTestId('environment-exposure-environment.supervised_exploration').click();
  await page.getByTestId('environment-exposure-environment.shallow_water').click();
  await page.getByTestId('train-training.pulse_focus').click();
  await expect(page.getByTestId('mirebit-resonance-state')).toHaveText('Selected');
  await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Mirebit');
  await page.getByTestId('evolve-partner').click();

  await expect(page.getByTestId('partner-display-name')).toHaveText('Mirebit');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');

  await page.goto('/battle');
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 3');
  await page.getByTestId('toggle-technique-technique.mirebit.silt_echo').click();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 1');

  await page.goto('/habitat');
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

  await page.getByTestId('train-training.pressure_endurance').click();
  await page.getByTestId('environment-exposure-environment.deep_water_column').click();

  await expect(page.getByTestId('champion-readiness')).toBeVisible();
  await expect(page.getByTestId('champion-level-progress')).toHaveText('3 / 5');
  await expect(page.getByTestId('champion-practice-progress')).toHaveText('1 / 5');
  await expect(page.getByTestId('champion-training-progress')).toHaveText('1 / 3');
  await expect(page.getByTestId('champion-environment-progress')).toContainText('/ 50%');
  await expect(page.getByTestId('champion-health-progress')).toHaveText('Healthy');
  await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve');
  await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Tidecoil');
  await page.getByTestId('evolve-partner').click();

  await expect(page.getByTestId('partner-display-name')).toHaveText('Tidecoil');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(4);
  await expect(page.getByTestId('evolution-decision-history')).toContainText('Tidecoil');

  await page.goto('/battle');
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 2');
  await expect(page.locator('[data-testid^="known-technique-"]')).toHaveCount(5);
  await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Pressure Lock');
  await expect(page.getByTestId('combat-loadout-slot-2')).toContainText('Deep Current Guard');
  await expect(page.getByTestId('combat-strategy-order').locator('li').first()).toContainText(
    'Deep Current Guard',
  );
  const rookieBattleId = await page.getByTestId('practice-battle-id').textContent();
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-id')).not.toHaveText(rookieBattleId ?? '', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 4');

  await page.goto('/journal');
  await expect(page.getByTestId('species-journal').locator('article')).toHaveCount(4);
  await expect(page.getByTestId('species-journal-entry-species.tidecoil')).toContainText(
    'Tidecoil',
  );
  await page.getByTestId('journal-tab-techniques').click();
  await expect(page.getByTestId('technique-journal').locator('article')).toHaveCount(5);
  await expect(
    page.getByTestId('technique-journal-entry-technique.tidecoil.pressure_lock'),
  ).toContainText('Equipped');
  await expect(
    page.getByTestId('technique-journal-entry-technique.tidecoil.deep_current_guard'),
  ).toContainText('Equipped');
});
