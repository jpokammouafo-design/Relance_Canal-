// Squelette du service worker — complété à la Tâche 12 (cache versionné,
// bannière de mise à jour).
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});
