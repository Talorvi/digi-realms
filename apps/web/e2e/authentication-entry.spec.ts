import { expect, test } from '@playwright/test';

test('requires the configured social identity and presents Google and Discord', async ({
  page,
}) => {
  test.skip(process.env.PLAYWRIGHT_EXPECT_OIDC !== 'true', 'Dedicated OIDC UI smoke only');

  await page.goto('/habitat');
  await expect(page).toHaveURL(/\/login\?returnTo=\/habitat$/, { timeout: 10_000 });
  await expect(page.getByTestId('login-view')).toBeVisible();
  await expect(page.getByText('Google', { exact: true })).toBeVisible();
  await expect(page.getByText('Discord', { exact: true })).toBeVisible();
  await expect(page.getByTestId('social-sign-in')).toHaveText('Choose Google or Discord');
  await expect(page.getByTestId('desktop-primary-navigation')).toHaveCount(0);
  await expect(page.getByTestId('mobile-primary-navigation')).toHaveCount(0);
});
