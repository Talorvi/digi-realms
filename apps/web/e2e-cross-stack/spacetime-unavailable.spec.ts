import { expect, test } from '@playwright/test';

test('surfaces an unavailable backend without enabling authoritative commands', async ({
  page,
}) => {
  await page.goto('/__diagnostics/spacetime');

  await expect(page.getByTestId('diagnostic-state')).toHaveText(/connection-error|reconnecting/, {
    timeout: 15_000,
  });
  await expect(page.getByRole('button', { name: 'Send diagnostic ping' })).toBeDisabled();
  await expect(page.getByTestId('diagnostic-message')).toBeVisible();
});
