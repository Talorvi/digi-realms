import { expect, test } from '@playwright/test';

test('connects through generated bindings and observes an explicit reducer call', async ({
  page,
}) => {
  await page.goto('/__diagnostics/spacetime');

  await expect(page.getByTestId('diagnostic-state')).toHaveText('ready', { timeout: 20_000 });
  await expect(page.getByTestId('module-name')).toHaveText('digital-realms-game');
  await expect(page.getByTestId('schema-version')).toHaveText('1');

  const count = page.getByTestId('ping-count');
  await expect(count).toHaveText('0');

  await page.getByRole('button', { name: 'Send diagnostic ping' }).click();

  await expect(count).toHaveText('1', { timeout: 10_000 });
  await expect(page.getByTestId('last-ping-request-id')).toContainText('web-diagnostic-');
  await expect(page.getByRole('button', { name: 'Send diagnostic ping' })).toBeEnabled();
});
