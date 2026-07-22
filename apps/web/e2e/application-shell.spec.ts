import { expect, test } from '@playwright/test';

const routes = [
  ['/habitat', 'Habitat'],
  ['/partners', 'Partners'],
  ['/expeditions', 'Expeditions'],
  ['/battle', 'Battle'],
  ['/journal', 'Journal'],
] as const;

test('redirects the root route to Habitat', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/habitat$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Habitat' })).toBeVisible();
});

for (const [path, heading] of routes) {
  test(`renders the ${heading} route`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page).toHaveTitle(new RegExp(`^${heading} · Digital Realms$`));
  });
}

test('renders a useful not-found state', async ({ page }) => {
  await page.goto('/unknown-signal');
  await expect(page.getByRole('heading', { name: 'Signal not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Return to Habitat' })).toBeVisible();
});

test('shows reconnect and offline states without pretending commands are available', async ({
  page,
}) => {
  await page.goto('/habitat?systemState=reconnecting');
  await expect(page.getByRole('status')).toContainText('Reconnecting without repeating commands');

  await page.goto('/habitat?systemState=offline-readonly');
  await expect(page.getByRole('status')).toContainText('Authoritative actions are disabled');
});

test('uses the navigation appropriate to the viewport', async ({ page }, testInfo) => {
  await page.goto('/habitat');
  const mobileNavigation = page.getByTestId('mobile-primary-navigation');
  const desktopNavigation = page.getByTestId('desktop-primary-navigation');

  if (testInfo.project.name === 'mobile-chromium') {
    await expect(mobileNavigation).toBeVisible();
    await expect(desktopNavigation).toBeHidden();
  } else {
    await expect(desktopNavigation).toBeVisible();
    await expect(mobileNavigation).toBeHidden();
  }
});
