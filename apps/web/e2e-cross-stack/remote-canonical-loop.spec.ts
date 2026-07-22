import { expect, test } from '@playwright/test';

test.skip(
  process.env.DIGITAL_REALMS_REMOTE_CANONICAL_LOOP !== 'true',
  'Canonical incubation runs only when explicitly enabled against shared staging.',
);

test('completes the canonical Vercel to Maincloud partner loop', async ({ page }) => {
  test.setTimeout(15 * 60 * 1000);
  const username = `g2_${Date.now().toString(36)}`;

  await page.goto('/habitat');
  await expect(page).toHaveURL(/\/onboarding$/, { timeout: 30_000 });
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('G2 First Signal');
  await page.getByRole('button', { name: 'Create profile' }).click();

  await expect(page).toHaveURL(/\/starter$/, { timeout: 20_000 });
  await page.getByRole('button', { name: 'Choose Pulseglass Egg' }).click();
  await expect(page).toHaveURL(/\/habitat$/, { timeout: 20_000 });
  await expect(page.getByTestId('incubating-egg')).toBeVisible();

  const eggId = await page.getByTestId('egg-id').textContent();
  expect(eggId).toMatch(/^[0-9a-f-]{36}$/);
  const initialCountdownText = await page.getByTestId('egg-countdown').textContent();
  const initialCountdown = Number(initialCountdownText?.replace(/\D/g, ''));
  expect(initialCountdown).toBeGreaterThan(0);
  expect(initialCountdown).toBeLessThanOrEqual(620);

  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await expect(page.getByTestId('egg-acknowledgement')).toHaveText('Complete');
  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeHidden();

  await page.reload();
  await expect(page.getByTestId('egg-id')).toHaveText(eggId ?? '', { timeout: 30_000 });
  await expect(page.getByTestId('egg-acknowledgement')).toHaveText('Complete');

  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeVisible({
    timeout: (initialCountdown + 30) * 1000,
  });
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();

  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 30_000 });
  const petId = await page.getByTestId('pet-id').textContent();
  expect(petId).toMatch(/^[0-9a-f-]{36}$/);
  const beforeCareRevision = Number(await page.getByTestId('partner-state-revision').textContent());

  await page.getByTestId('feed-food.balanced_meal').click();
  await expect(page.getByTestId('partner-state-revision')).toHaveText(
    String(beforeCareRevision + 1),
  );

  await page.reload();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  expect(Number(await page.getByTestId('partner-state-revision').textContent())).toBeGreaterThan(
    beforeCareRevision,
  );
});
