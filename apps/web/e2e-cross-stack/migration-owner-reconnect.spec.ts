import { expect, test } from '@playwright/test';

const storageStatePath = process.env.DIGITAL_REALMS_E2E_STORAGE_STATE;

test('reconnects the persisted migration owner after a module upgrade', async ({ browser }) => {
  test.skip(!storageStatePath, 'Migration owner storage state was not provided');
  const context = await browser.newContext({ storageState: storageStatePath });
  const page = await context.newPage();
  await page.goto('/habitat');
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('partner-display-name')).toHaveText('Bastiora');
  await expect(page.getByTestId('automatic-evolution-window')).toBeVisible({ timeout: 20_000 });
  await context.close();
});
