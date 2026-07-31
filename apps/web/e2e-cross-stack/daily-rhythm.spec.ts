import { expect, test } from '@playwright/test';
import { earlyRestTimezone } from './timezone-helpers';

test('uses a fixed daily window and preserves early rest after reconnect', async ({ page }) => {
  test.setTimeout(90_000);
  const username = `rhythm_${Date.now().toString(36)}`;
  const timezone = earlyRestTimezone();

  await page.goto('/habitat');
  await expect(page).toHaveURL(/\/onboarding$/, { timeout: 20_000 });
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Night Keeper');
  await page.getByLabel('Timezone').fill(timezone);
  await page.getByRole('button', { name: 'Create profile' }).click();

  await page.getByRole('button', { name: 'Choose Pulseglass Egg' }).click();
  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeVisible({
    timeout: 10_000,
  });
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();

  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('daily-routine-panel')).toBeVisible();
  await expect(page.getByTestId('daily-routine-wake-time')).toHaveValue('07:00');
  await expect(page.getByTestId('partner-routine-state')).toHaveText('Active window');
  await expect(page.getByTestId('sleep-partner')).toBeEnabled();
  const sleepPreparationCall = page.locator(
    '[data-testid^="care-call-care_call.universal.prepare_for_sleep"]',
  );
  const sleepPreparationStatus = page.locator(
    '[data-testid^="care-call-status-care_call.universal.prepare_for_sleep"]',
  );
  await expect(sleepPreparationCall).toBeVisible();
  await expect(sleepPreparationStatus).toHaveText('offered');

  await page.getByTestId('sleep-partner').click();
  await expect(page.getByTestId('partner-sleep-state')).toHaveText('Asleep');
  await expect(page.getByTestId('partner-routine-state')).toHaveText('Early rest');
  await expect(page.getByTestId('automatic-wake-message')).toBeVisible();
  await expect(page.getByTestId('clean-partner')).toBeDisabled();
  await expect(sleepPreparationStatus).toHaveText('resolved');
  await expect(page.getByTestId('sleep-mistake-count')).toHaveText('0');

  await page.reload();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('partner-sleep-state')).toHaveText('Asleep');
  await expect(page.getByTestId('partner-routine-state')).toHaveText('Early rest');
  await expect(page.getByTestId('automatic-wake-message')).toBeVisible();

  await page.getByTestId('daily-routine-wake-time').fill('08:30');
  await page.getByTestId('update-daily-routine').click();
  await expect(page.getByTestId('daily-routine-pending')).toContainText('08:30');
});
