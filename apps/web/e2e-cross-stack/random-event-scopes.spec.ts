import { expect, test, type Page } from '@playwright/test';

async function reachPollen(page: Page, username: string): Promise<void> {
  await page.goto('/__diagnostics/spacetime');
  await expect(page.getByTestId('diagnostic-state')).toHaveText('ready', { timeout: 20_000 });
  await page.goto('/onboarding');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Event Scope');
  await page.getByLabel('Timezone').fill('UTC');
  await page.getByLabel('Locale').fill('en');
  await page.getByRole('button', { name: 'Create profile' }).click();
  await expect(page).toHaveURL(/\/starter$/);
  await page.getByRole('button', { name: 'Choose Pulseglass Egg' }).click();
  await expect(page).toHaveURL(/\/habitat$/);
  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();
  await expect(page.getByTestId('partner-display-name')).toHaveText('Blinkseed');
  await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
  await expect(page.getByTestId('evolve-partner')).toHaveCount(0);
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen', { timeout: 15_000 });
  await expect(page.getByTestId('random-event-card')).toBeVisible({ timeout: 10_000 });
}

test('resolves universal and origin-line events through the shared outcome engine', async ({
  browser,
}) => {
  const suffix = `${Date.now()}_${Math.floor(Math.random() * 1_000_000)}`;

  const universalContext = await browser.newContext();
  const universalPage = await universalContext.newPage();
  try {
    await reachPollen(universalPage, `event_universal_${suffix}`);
    await expect(universalPage.getByTestId('random-event-title')).toHaveText('A quiet interval');
    await expect(universalPage.getByTestId('random-event-status')).toHaveText('resolved');
    await expect(universalPage.getByTestId('random-event-outcomes').locator('li')).toHaveCount(2);
    await expect(
      universalPage.getByTestId('random-event-outcome-journal_observation'),
    ).toBeVisible();
    await expect(universalPage.getByTestId('random-event-outcome-care_delta')).toBeVisible();
    await universalPage.getByTestId('dismiss-random-event').click();
    await expect(
      universalPage.getByTestId('recent-random-event-outcomes').locator('li'),
    ).toHaveCount(2);
  } finally {
    await universalContext.close();
  }

  const lineContext = await browser.newContext();
  const linePage = await lineContext.newPage();
  try {
    await reachPollen(linePage, `event_line_${suffix}`);
    await expect(linePage.getByTestId('random-event-title')).toHaveText('Echo of the First Pulse');
    await expect(linePage.getByTestId('random-event-status')).toHaveText('offered');
    await linePage.getByTestId('random-event-choice-choice.pulseglass.listen').click();
    await expect(linePage.getByTestId('random-event-status')).toHaveText('resolved');
    await expect(linePage.getByTestId('random-event-outcomes').locator('li')).toHaveCount(2);
    await expect(linePage.getByTestId('random-event-outcome-research_clue')).toBeVisible();
    await expect(linePage.getByTestId('random-event-outcome-personality_impulse')).toBeVisible();
    await expect(linePage.getByTestId('personality-event-count')).toHaveText('1');
    await linePage.getByTestId('dismiss-random-event').click();
    await linePage.reload();
    await expect(linePage.getByTestId('recent-random-event-outcomes').locator('li')).toHaveCount(2);
  } finally {
    await lineContext.close();
  }
});
