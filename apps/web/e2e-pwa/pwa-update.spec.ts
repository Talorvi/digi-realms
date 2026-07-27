import { expect, test } from '@playwright/test';

test('activates a new PWA release and refreshes the controlled page', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/');

  const initialEntry = await page.locator('script[type="module"]').getAttribute('src');
  expect(initialEntry).toBeTruthy();

  await page.waitForFunction(async () => {
    if (!('serviceWorker' in navigator)) return false;
    await navigator.serviceWorker.ready;
    return navigator.serviceWorker.controller !== null;
  });

  const installationMarkerExists = await page.evaluate(async () => {
    const metadataCache = await caches.open('digital-realms-pwa-metadata-v1');
    return Boolean(await metadataCache.match('/__digital-realms-pwa-installed__'));
  });
  expect(installationMarkerExists).toBe(true);

  const releaseSwitch = await page.evaluate(async () => {
    await fetch('/__switch-release', { cache: 'no-store' });
    const nextIndex = await fetch(`/index.html?probe=${Date.now()}`, { cache: 'no-store' }).then(
      (response) => response.text(),
    );
    const currentEntry = document.querySelector<HTMLScriptElement>('script[type="module"]')?.src;
    const nextEntry = nextIndex.match(/assets\/index-[^"']+\.js/)?.[0];

    const testWindow = window as Window & { __pwaControllerChanged?: boolean };
    testWindow.__pwaControllerChanged = false;
    navigator.serviceWorker.addEventListener(
      'controllerchange',
      () => {
        testWindow.__pwaControllerChanged = true;
      },
      { once: true },
    );

    const registration = await navigator.serviceWorker.ready;
    await registration.update();

    return { currentEntry, nextEntry };
  });

  expect(releaseSwitch.nextEntry).toBeTruthy();
  expect(releaseSwitch.currentEntry).not.toContain(releaseSwitch.nextEntry ?? '');

  await page.waitForFunction(
    () => (window as Window & { __pwaControllerChanged?: boolean }).__pwaControllerChanged === true,
  );

  await expect
    .poll(() => page.locator('script[type="module"]').getAttribute('src'), {
      timeout: 20_000,
    })
    .not.toBe(initialEntry);
});
