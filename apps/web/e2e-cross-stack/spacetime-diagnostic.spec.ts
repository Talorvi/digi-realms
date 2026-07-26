import { expect, test } from '@playwright/test';

import { FOUNDATION_SCHEMA_VERSION } from '../src/services/spacetime/foundation-contract';

test('connects through generated bindings and observes an explicit reducer call', async ({
  page,
}) => {
  await page.goto('/__diagnostics/spacetime');

  await expect(page.getByTestId('diagnostic-state')).toHaveText('ready', { timeout: 20_000 });
  await expect(page.getByTestId('module-name')).toHaveText('digital-realms-game');
  await expect(page.getByTestId('schema-version')).toHaveText(String(FOUNDATION_SCHEMA_VERSION));

  const count = page.getByTestId('ping-count');
  const initialCount = Number.parseInt((await count.textContent()) ?? '', 10);
  expect(Number.isNaN(initialCount)).toBe(false);

  await page.getByRole('button', { name: 'Send diagnostic ping' }).click();

  await expect(count).toHaveText(String(initialCount + 1), { timeout: 10_000 });
  await expect(page.getByTestId('last-ping-request-id')).toContainText('web-diagnostic-');
  await expect(page.getByRole('button', { name: 'Send diagnostic ping' })).toBeEnabled();
});
