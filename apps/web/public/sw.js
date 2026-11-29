/*
 * Service worker de Smarter Academy — UNIQUEMENT les notifications du tableau de bord
 * (commandes, inscriptions, messages, بلاغات… — BOOKS_STORE.md §6quater). Il n'est enregistré
 * que sur l'appareil d'un administrateur ou d'un « مسيّر المكتبة » qui active les notifications,
 * jamais chez un élève.
 *
 * Volontairement SANS gestionnaire `fetch` : il ne met rien en cache et ne touche à aucune
 * page (le site reste servi exactement comme sans lui).
 */

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { title: 'طلب جديد', body: event.data && event.data.text() }; }
  const title = data.title || 'طلب جديد';
  // TOUJOURS une notification (iOS et Chrome retirent l'abonnement d'un service worker qui n'en
  // montre pas), et la page du tableau de bord ouverte est prévenue (`sa-push`) : elle recharge
  // sa liste tout de suite (BOOKS_STORE.md §6quater, 2026-11-29).
  event.waitUntil(Promise.all([
    self.registration.showNotification(title, {
      body: data.body || '',
      tag: data.tag || 'book-order',
      renotify: true,
      dir: 'rtl',
      lang: 'ar',
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      data: { url: data.url || '/admin' },
    }),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((windows) => windows.forEach((client) => client.postMessage({ type: 'sa-push', topic: data.topic || null })))
      .catch(() => {}),
  ]));
});

// Toucher la notification ouvre la commande : dans un onglet déjà ouvert du site si possible
// (s'il refuse de naviguer — onglet non contrôlé —, une nouvelle fenêtre), sinon une fenêtre.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || '/admin', self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if (new URL(client.url).origin !== self.location.origin) continue;
      try {
        await client.focus();
        if ('navigate' in client) {
          const moved = await client.navigate(url);
          if (moved) return moved;
        }
      } catch { /* onglet non contrôlé par ce service worker : on ouvre une fenêtre */ }
      break;
    }
    return self.clients.openWindow(url);
  })());
});
