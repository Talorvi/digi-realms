import { expect, test } from '@playwright/test';

test('persists a terrarium background for the owned partner after reload', async ({ page }) => {
  test.setTimeout(45_000);
  const username = `habitat_${Date.now().toString(36)}`;

  await page.goto('/habitat');
  await expect(page).toHaveURL(/\/onboarding$/, { timeout: 20_000 });
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Habitat Keeper');
  await page.getByRole('button', { name: 'Create profile' }).click();

  await expect(page).toHaveURL(/\/starter$/, { timeout: 10_000 });
  await page.getByRole('button', { name: 'Choose Pulseglass Egg' }).click();
  await expect(page).toHaveURL(/\/habitat$/, { timeout: 10_000 });
  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeVisible({
    timeout: 5_000,
  });
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();

  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 10_000 });
  const particles = page.getByTestId('terrarium-particles');
  await expect(particles).toBeVisible();
  await expect(particles).toHaveAttribute('data-particle-theme', 'background.wetland_grotto');
  await expect(particles).toHaveClass(/terrarium-particles--wetland/);
  await expect
    .poll(async () =>
      particles.evaluate((canvas: HTMLCanvasElement) => {
        const context = canvas.getContext('2d');
        if (!context || canvas.width === 0 || canvas.height === 0) return false;

        return context
          .getImageData(0, 0, canvas.width, canvas.height)
          .data.some((value) => value > 0);
      }),
    )
    .toBe(true);
  const petId = await page.getByTestId('pet-id').textContent();
  expect(petId).toMatch(/^[0-9a-f-]{36}$/);

  await page.getByTestId('terrarium-tab-backgrounds').click();
  const frostBackground = page.getByTestId('terrarium-background-background.frost_canopy');
  await expect(frostBackground).toHaveAttribute('aria-pressed', 'false');
  await frostBackground.click();
  await expect(frostBackground).toHaveAttribute('aria-pressed', 'true');
  await expect(particles).toHaveAttribute('data-particle-theme', 'background.frost_canopy');
  await expect(particles).toHaveClass(/terrarium-particles--frost/);

  await page.reload();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await page.getByTestId('terrarium-tab-backgrounds').click();
  await expect(page.getByTestId('terrarium-background-background.frost_canopy')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});
