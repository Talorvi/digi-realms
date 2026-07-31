import { expect, test } from '@playwright/test';

import { performTraining } from './training-helpers';
import { activeWindowTimezone } from './timezone-helpers';

test('records an exhaustion care mistake while the player is offline', async ({
  context,
  page,
}) => {
  test.setTimeout(60_000);
  const username = `care_offline_${Date.now().toString(36)}`;

  await page.goto('/habitat');
  await expect(page).toHaveURL(/\/onboarding$/, { timeout: 20_000 });
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Offline Keeper');
  await page.getByLabel('Timezone').fill(activeWindowTimezone());
  await page.getByRole('button', { name: 'Create profile' }).click();

  await expect(page).toHaveURL(/\/starter$/, { timeout: 10_000 });
  await page.getByRole('button', { name: 'Choose Pulseglass Egg' }).click();
  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeVisible({
    timeout: 5_000,
  });
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 10_000 });

  await performTraining(page, 'training.pulse_focus');
  await expect(page.locator('[data-testid^="care-call-care_call.universal.strength"]')).toBeVisible(
    {
      timeout: 10_000,
    },
  );
  await expect(page.getByTestId('care-mistake-count')).toContainText('0');

  await page.close();
  await new Promise((resolve) => setTimeout(resolve, 5_500));

  const reconnectedPage = await context.newPage();
  await reconnectedPage.goto('/habitat');
  await expect(reconnectedPage.getByTestId('active-partner')).toBeVisible({ timeout: 20_000 });
  await expect
    .poll(async () => {
      const text = await reconnectedPage.getByTestId('care-mistake-count').textContent();
      return Number(text?.match(/\d+/)?.[0] ?? 0);
    })
    .toBeGreaterThanOrEqual(2);
  await expect
    .poll(async () =>
      Number(await reconnectedPage.getByTestId('exhaustion-mistake-count').textContent()),
    )
    .toBeGreaterThanOrEqual(2);
  await expect(reconnectedPage.getByTestId('care-mistake-history')).toBeVisible();
  await expect
    .poll(() => reconnectedPage.getByTestId('care-mistake-event-exhaustion').count())
    .toBeGreaterThanOrEqual(2);
  await expect(reconnectedPage.getByTestId('care-mistake-event-exhaustion').first()).toContainText(
    'Condition',
  );
});
