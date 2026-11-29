import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * `public/sw.js` (notifications du tableau de bord, BOOKS_STORE.md §6quater) exécuté contre un
 * `self` simulé : une notification TOUJOURS montrée, la page ouverte prévenue, le toucher qui
 * retombe sur une nouvelle fenêtre quand l'onglet refuse de naviguer.
 */
const code = readFileSync(join(__dirname, '../../../public/sw.js'), 'utf8');

function load({ windows = [] } = {}) {
  const listeners = {};
  const self = {
    addEventListener: (type, fn) => { listeners[type] = fn; },
    skipWaiting: vi.fn(),
    location: { origin: 'https://smarter-academy.com' },
    registration: { showNotification: vi.fn(() => Promise.resolve()) },
    clients: {
      claim: vi.fn(() => Promise.resolve()),
      matchAll: vi.fn(() => Promise.resolve(windows)),
      openWindow: vi.fn((url) => Promise.resolve({ url })),
    },
  };
  new Function('self', code)(self);
  const fire = async (type, event) => {
    let done;
    listeners[type]({ ...event, waitUntil: (p) => { done = p; } });
    await done;
  };
  return { self, fire };
}

describe('sw.js', () => {
  it('montre la notification et prévient la page ouverte', async () => {
    const page = { url: 'https://smarter-academy.com/admin/livres/commandes', postMessage: vi.fn() };
    const { self, fire } = load({ windows: [page] });
    await fire('push', { data: { json: () => ({ title: 'طلب جديد · A-001', body: 'الجزائر', url: '/admin/livres/commandes/7', tag: 'book-order-7', topic: 'book_order' }) } });
    expect(self.registration.showNotification).toHaveBeenCalledWith('طلب جديد · A-001', expect.objectContaining({ tag: 'book-order-7', data: { url: '/admin/livres/commandes/7' } }));
    expect(page.postMessage).toHaveBeenCalledWith({ type: 'sa-push', topic: 'book_order' });
  });

  it('montre quand même une notification pour un message illisible', async () => {
    const { self, fire } = load();
    await fire('push', { data: { json: () => { throw new Error('bad'); }, text: () => 'x' } });
    expect(self.registration.showNotification).toHaveBeenCalledWith('طلب جديد', expect.any(Object));
  });

  it('ouvre une fenêtre quand l’onglet ouvert refuse de naviguer', async () => {
    const tab = { url: 'https://smarter-academy.com/admin', focus: vi.fn(() => Promise.resolve()), navigate: vi.fn(() => Promise.reject(new TypeError('not controlled'))) };
    const { self, fire } = load({ windows: [tab] });
    await fire('notificationclick', { notification: { close: vi.fn(), data: { url: '/admin/livres/commandes/7' } } });
    expect(self.clients.openWindow).toHaveBeenCalledWith('https://smarter-academy.com/admin/livres/commandes/7');
  });

  it('réutilise l’onglet ouvert quand il navigue', async () => {
    const tab = { url: 'https://smarter-academy.com/admin', focus: vi.fn(() => Promise.resolve()), navigate: vi.fn((u) => Promise.resolve({ url: u })) };
    const { self, fire } = load({ windows: [tab] });
    await fire('notificationclick', { notification: { close: vi.fn(), data: { url: '/admin/livres/commandes/7' } } });
    expect(tab.navigate).toHaveBeenCalled();
    expect(self.clients.openWindow).not.toHaveBeenCalled();
  });
});
