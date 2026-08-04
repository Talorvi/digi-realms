import { expect, test } from '@playwright/test';

test('shows the shared fixed calendar and regional season expressions', async ({ page }) => {
  test.setTimeout(60_000);
  const username = `calendar_${Date.now().toString(36)}`;

  await page.goto('/calendar');
  await expect(page).toHaveURL(/\/onboarding$/, { timeout: 20_000 });
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Calendar Keeper');
  await page.getByRole('button', { name: 'Create profile' }).click();
  await expect(page).toHaveURL(/\/starter$/, { timeout: 10_000 });
  await page.getByRole('button', { name: 'Choose Pulseglass Egg' }).click();
  await expect(page).toHaveURL(/\/habitat$/, { timeout: 10_000 });

  await page.goto('/calendar');
  await expect(page.getByTestId('world-calendar-view')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('world-calendar-date')).not.toHaveText('World date unavailable');
  await expect(page.getByTestId('current-world-season')).toBeVisible();
  await expect(page.getByTestId('world-month-select').locator('option')).toHaveCount(13);
  await expect(page.getByTestId('world-region-season')).toHaveCount(4);
  await expect(page.locator('[data-location-key="settlement.nova_nest"]')).toBeVisible();
  await expect(page.locator('[data-location-key="region.mosslight_shallows"]')).toBeVisible();
  await expect(page.locator('[data-location-key="region.rootglass_ravine"]')).toBeVisible();
  await expect(page.locator('[data-location-key="region.windscar_canopy"]')).toBeVisible();

  await page.getByTestId('world-month-select').selectOption('7');
  await expect(page.getByRole('heading', { name: 'Sol', exact: true })).toBeVisible();
  await expect(page.getByText('The Between Day', { exact: true })).toBeVisible();
  await expect(page.getByText('Day of Returning Paths', { exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByTestId('world-calendar-view')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('world-region-season')).toHaveCount(4);
});
