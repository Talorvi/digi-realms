import { expect, test, type Page } from '@playwright/test';

async function hatchMortalityPartner(page: Page, username: string): Promise<string> {
  await page.goto('/habitat');
  await expect(page).toHaveURL(/\/onboarding$/, { timeout: 20_000 });
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Lasting Signal');
  await page.getByRole('button', { name: 'Create profile' }).click();
  await expect(page).toHaveURL(/\/starter$/, { timeout: 10_000 });
  await page.getByRole('button', { name: 'Choose Pulseglass Egg' }).click();
  await expect(page).toHaveURL(/\/habitat$/, { timeout: 10_000 });
  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeVisible({
    timeout: 10_000,
  });
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('partner-lifecycle')).toBeVisible({ timeout: 10_000 });
  const petId = await page.getByTestId('pet-id').textContent();
  expect(petId).toMatch(/^[0-9a-f-]{36}$/);
  return petId ?? '';
}

test('rescues a naturally critical partner and preserves the result after reconnect', async ({
  page,
}) => {
  test.setTimeout(90_000);
  const username = `mort_rescue_${Date.now().toString(36)}`;
  const petId = await hatchMortalityPartner(page, username);

  await expect(page.getByTestId('mortality-critical-notice')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('partner-life-stage')).toHaveText('Frail');
  await page.getByTestId('acknowledge-mortality-notice').click();
  await expect(page.getByTestId('mortality-rescue')).toBeVisible({ timeout: 5_000 });

  const rescueInput = page.getByTestId('mortality-rescue-input');
  await rescueInput.dispatchEvent('pointerdown');
  await page.waitForTimeout(3_000);
  if (await rescueInput.isVisible().catch(() => false)) {
    await rescueInput.dispatchEvent('pointerup');
  }

  await expect(page.getByTestId('mortality-rescue')).toBeHidden({ timeout: 10_000 });
  await expect(page.getByTestId('partner-rescue-count')).toHaveText('1');
  await expect(page.getByTestId('pet-id')).toHaveText(petId);

  await page.reload();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('pet-id')).toHaveText(petId);
  await expect(page.getByTestId('partner-rescue-count')).toHaveText('1');
  await expect(page.getByTestId('mortality-critical-notice')).toHaveCount(0);
  await expect(page.getByTestId('mortality-rescue')).toHaveCount(0);
});

test('finalizes an unrescued partner, frees capacity, and creates a Legacy Egg memorial', async ({
  page,
}) => {
  test.setTimeout(90_000);
  const username = `mort_death_${Date.now().toString(36)}`;
  const petId = await hatchMortalityPartner(page, username);

  await expect(page.getByTestId('mortality-critical-notice')).toBeVisible({ timeout: 20_000 });
  await page.getByTestId('acknowledge-mortality-notice').click();
  await expect(page.getByTestId('mortality-rescue')).toBeVisible({ timeout: 5_000 });
  await expect(page.getByTestId('mortality-rescue')).toBeHidden({ timeout: 25_000 });
  await expect(page.getByTestId('incubating-egg')).toBeVisible({ timeout: 15_000 });

  await page.goto('/partners');
  await expect(page.getByTestId('partner-memorial')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId(`memorial-partner-${petId}`)).toBeVisible();
  await expect(page.getByTestId(`legacy-record-${petId}`)).toContainText('Legacy Egg');
  await expect(page.getByTestId('raising-capacity')).toHaveText('0 / 1');
  await expect(page.getByTestId('library-capacity')).toHaveText('0 / 4');
});
