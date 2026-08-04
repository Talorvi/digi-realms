import { expect, test } from '@playwright/test';

test('starts a private expedition and exposes only reached timeline events', async ({ page }) => {
  test.setTimeout(90_000);
  const username = `expedition_${Date.now().toString(36)}`;

  await page.goto('/habitat');
  await expect(page).toHaveURL(/\/onboarding$/, { timeout: 20_000 });
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Field Listener');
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

  await page.goto('/expeditions');
  await expect(page.getByRole('heading', { name: 'Prepare a route' })).toBeVisible();
  await expect(page.getByTestId('expedition-weather-forecast')).toBeVisible();
  await expect(page.getByTestId('expedition-current-weather')).toBeVisible();
  await expect(page.getByTestId('expedition-weather-period-0')).toBeVisible();
  await expect(page.getByTestId('expedition-weather-period-1')).toBeVisible();
  await expect(page.getByTestId('expedition-weather-period-2')).toBeVisible();
  await expect(page.getByTestId('expedition-weather-period-3')).toBeVisible();
  await expect(page.getByText('1 in storage')).toHaveCount(2);
  const sampleCase = page.getByTestId('expedition-equipment-sample_case');
  await sampleCase.getByTestId('craft-equipment-sample_case').click();
  await expect(sampleCase).toContainText('6 / 6 durability');
  await sampleCase.getByRole('button', { name: /sealed sample case/i }).click();
  await page
    .getByTestId('expedition-provision-field_rations')
    .getByRole('button', { name: /field rations/i })
    .click();
  await page.getByRole('radio', { name: /5 events/i }).click();
  await page.getByTestId('start-expedition').click();

  await expect(page.getByTestId('active-expedition')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('expedition-departure-weather')).toBeVisible();
  await expect(page.getByTestId('expedition-event-weather')).toBeVisible();
  await expect(page.getByTestId('expedition-packed-preparation')).toContainText(
    'Field rations packed',
  );
  await expect(page.getByTestId('expedition-packed-preparation')).toContainText(
    'Sealed sample case equipped',
  );
  await expect(page.getByTestId('expedition-event-timeline').locator('li')).toHaveCount(5);
  await expect(page.getByTestId('expedition-event-0')).toContainText('?');
  await expect(page.getByTestId('expedition-event-1')).toContainText('?');
  await expect(page.getByTestId('expedition-event-2')).toContainText('?');
  await expect(page.getByTestId('expedition-event-3')).toContainText('?');
  await expect(page.getByTestId('expedition-event-4')).toContainText('?');

  await expect(page.getByText('Sheltered cache')).toHaveCount(0);
  await expect(page.getByText('Unstable bank')).toHaveCount(0);
  await expect(page.getByText('Sudden weather turn')).toHaveCount(0);

  await page.reload();
  await expect(page.getByTestId('active-expedition')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('active-expedition')).toHaveAttribute(
    'data-current-partner-species-key',
    'species.blinkseed',
  );
  await expect(page.getByTestId('expedition-event-timeline').locator('li')).toHaveCount(5);

  await expect(page.getByTestId('expedition-event-0')).not.toContainText('?', { timeout: 8_000 });
  await page.getByTestId('expedition-event-0').click();
  await expect(page.getByTestId('expedition-selected-event')).not.toContainText(
    'Unresolved route event',
  );
  await expect(page.getByTestId('expedition-selected-event')).not.toContainText(
    'The team has not reached this part of the route yet.',
  );

  const negativeEvent = page.locator('.event-node.is-negative').first();
  await expect(negativeEvent).toBeVisible({ timeout: 15_000 });
  await negativeEvent.click();
  await expect(page.getByTestId('expedition-event-consequence')).toContainText('Signal Strain');

  await expect(page.getByRole('heading', { name: 'Prepare a route' })).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.getByTestId('expedition-equipment-sample_case')).toContainText(
    '5 / 6 durability',
  );
  await expect(page.getByTestId('expedition-provision-field_rations')).toContainText(
    '0 in storage',
  );
});
