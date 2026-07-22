import { expect, test } from '@playwright/test';

test('registers a private player and restores the same identity after reload', async ({
  browser,
  page,
}) => {
  const username = `player_${Date.now().toString(36)}`;

  await page.goto('/habitat');
  await expect(page).toHaveURL(/\/onboarding$/, { timeout: 20_000 });

  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('First Signal');
  await page.getByRole('button', { name: 'Create profile' }).click();

  await expect(page).toHaveURL(/\/habitat$/, { timeout: 10_000 });
  await page.goto('/__diagnostics/spacetime');
  await expect(page.getByTestId('diagnostic-state')).toHaveText('ready', { timeout: 20_000 });
  await expect(page.getByTestId('player-username')).toHaveText(username);

  const playerId = await page.getByTestId('player-id').textContent();
  const identity = await page.getByTestId('identity').textContent();
  expect(playerId).toMatch(/^[0-9a-f-]{36}$/);
  expect(identity).toBeTruthy();

  await page.reload();
  await expect(page.getByTestId('diagnostic-state')).toHaveText('ready', { timeout: 20_000 });
  await expect(page.getByTestId('player-id')).toHaveText(playerId ?? '');
  await expect(page.getByTestId('player-username')).toHaveText(username);

  await page.goto('/onboarding');
  await expect(page).toHaveURL(/\/habitat$/);

  const secondContext = await browser.newContext();
  const secondPage = await secondContext.newPage();
  try {
    await secondPage.goto(`${new URL(page.url()).origin}/__diagnostics/spacetime`);
    await expect(secondPage.getByTestId('diagnostic-state')).toHaveText('ready', {
      timeout: 20_000,
    });
    await expect(secondPage.getByTestId('player-id')).toHaveText('Not registered');
    await expect(secondPage.getByTestId('player-username')).toHaveText('Not registered');

    await secondPage.goto(`${new URL(page.url()).origin}/onboarding`);
    await secondPage.getByLabel('Username').fill(username);
    await secondPage.getByLabel('Display name').fill('Duplicate Signal');
    await secondPage.getByLabel('Timezone').fill('UTC');
    await secondPage.getByLabel('Locale').fill('en');
    await secondPage.getByRole('button', { name: 'Create profile' }).click();
    await expect(secondPage.getByTestId('registration-error')).toContainText(
      'player.username_unavailable',
    );

    await secondPage.goto(`${new URL(page.url()).origin}/__diagnostics/spacetime`);
    await expect(secondPage.getByTestId('player-id')).toHaveText('Not registered');
  } finally {
    await secondContext.close();
  }
});
