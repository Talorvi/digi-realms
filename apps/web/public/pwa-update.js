/* global URL, Request, Response, caches, self, setTimeout */

async function refreshWindowClients() {
  const windowClients = await self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true,
  });

  await Promise.all(
    windowClients.map(async (client) => {
      try {
        const refreshUrl = new URL('/pwa-refresh.html', self.location.origin);
        refreshUrl.searchParams.set('target', client.url);
        await client.navigate(refreshUrl.href);
      } catch {
        // A closing or cross-origin client can no longer be refreshed.
      }
    }),
  );
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const metadataCache = await caches.open('digital-realms-pwa-metadata-v1');
      const markerRequest = new Request('/__digital-realms-pwa-installed__');
      const previousInstallation = await metadataCache.match(markerRequest);

      await metadataCache.put(
        markerRequest,
        new Response('installed', {
          headers: { 'Content-Type': 'text/plain' },
        }),
      );
      await self.clients.claim();

      if (previousInstallation) {
        setTimeout(() => void refreshWindowClients(), 0);
      }
    })(),
  );
});
