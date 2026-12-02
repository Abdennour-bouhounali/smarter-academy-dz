import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Le formulaire public lit TOUT en une demande (`GET /books/delivery`), gardée en mémoire ; une
 * wilaya jamais relue (`places: null`) ou une réponse unique en échec retombent sur les anciennes
 * demandes ; un 409 `delivery_fee_changed` porte le nouveau frais (BOOKS_STORE.md §4).
 */
const apiRequest = vi.fn();
vi.mock('../../services/apiClient', async (importOriginal) => ({ ...(await importOriginal()), apiRequest: (...args) => apiRequest(...args) }));

const service = await import('./bookService');
const { deliveryFeeChange, fetchWilayaPlaces, fetchWilayas, forgetDelivery, prefetchDelivery, submitBookOrder } = service;

const ALGER = { communes: [{ name: 'Hydra', deliverable: true }], stopdesks: [{ code: '16B', name: 'Alger - Bab Ezzouar' }] };
const DELIVERY = {
  wilayas: [
    { id: 16, name: 'Alger', home: true, desk: true, delivery: { home: 500, desk: 300 }, places: ALGER },
    { id: 9, name: 'Blida', home: true, desk: true, delivery: { home: 600, desk: 400 }, places: null },
  ],
};
const ok = (data) => ({ ok: true, status: 200, data });
const paths = () => apiRequest.mock.calls.map(([path]) => path);

function answer(routes) {
  apiRequest.mockImplementation(async (path) => {
    const route = routes[path];
    if (route instanceof Error) throw route;
    return route ?? { ok: false, status: 404, data: null };
  });
}

beforeEach(() => {
  forgetDelivery();
  apiRequest.mockReset();
});

describe('la réponse unique /books/delivery', () => {
  it('ne fait QU’UNE demande pour la page, les wilayas et les lieux', async () => {
    answer({ '/books/delivery': ok(DELIVERY) });
    prefetchDelivery();
    const [list] = await Promise.all([fetchWilayas(), fetchWilayas(), fetchWilayaPlaces(16), fetchWilayaPlaces('16')]);

    expect(list.wilayas.map((w) => w.id)).toEqual([16, 9]);
    expect(list.wilayas[0].delivery).toEqual({ home: 500, desk: 300 });
    expect(await fetchWilayaPlaces(16)).toEqual(ALGER);
    expect(paths()).toEqual(['/books/delivery']);
  });

  it('une wilaya jamais relue (`places: null`) demande ses lieux, une seule fois', async () => {
    const blida = { communes: [{ name: 'Blida', deliverable: true }], stopdesks: [] };
    answer({ '/books/delivery': ok(DELIVERY), '/books/wilayas/9/places': ok(blida) });

    expect(await fetchWilayaPlaces(9)).toEqual(blida);
    expect(await fetchWilayaPlaces(9)).toEqual(blida);
    expect(paths()).toEqual(['/books/delivery', '/books/wilayas/9/places']);
  });

  it('en échec, retombe sur les anciennes demandes, puis réessaie la réponse unique', async () => {
    const old = { wilayas: [{ id: 16, name: 'Alger', home: true, desk: true, delivery: { home: 500, desk: 300 } }] };
    answer({ '/books/delivery': { ok: false, status: 500, data: null }, '/books/wilayas': ok(old), '/books/wilayas/31/places': ok(ALGER) });

    expect(await fetchWilayas()).toEqual(old);
    expect(await fetchWilayaPlaces(31)).toEqual(ALGER);
    expect(paths()).toEqual(['/books/delivery', '/books/wilayas', '/books/delivery', '/books/wilayas/31/places']);

    // Le serveur répond de nouveau : la demande suivante la relit (l'échec n'était pas gardé).
    answer({ '/books/delivery': ok(DELIVERY) });
    expect((await fetchWilayas()).wilayas).toHaveLength(2);
  });

  it('prefetchDelivery ne lève jamais, même hors ligne', async () => {
    answer({ '/books/delivery': new Error('offline') });
    expect(() => prefetchDelivery()).not.toThrow();
    await Promise.resolve();
  });

  it('après forgetDelivery, la relecture passe outre le cache HTTP du navigateur', async () => {
    answer({ '/books/delivery': ok(DELIVERY) });
    await fetchWilayas();
    forgetDelivery();
    await fetchWilayas();
    await fetchWilayas();

    expect(paths()).toEqual(['/books/delivery', '/books/delivery']);
    expect(apiRequest.mock.calls[1][1]).toEqual({ cache: 'no-cache' });
  });
});

describe('le garde-fou du prix', () => {
  it('un 409 `delivery_fee_changed` expose le nouveau frais et le nouveau total', async () => {
    answer({ '/books/smart/orders': { ok: false, status: 409, data: { code: 'delivery_fee_changed', deliveryFee: 550, total: 3350 } } });

    const caught = await submitBookOrder('smart', { deliveryFeeSeen: 500 }).catch((e) => e);
    expect(caught.status).toBe(409);
    expect(deliveryFeeChange(caught)).toEqual({ deliveryFee: 550, total: 3350 });
    expect(JSON.parse(apiRequest.mock.calls[0][1].body)).toEqual({ deliveryFeeSeen: 500 });
  });

  it('les autres erreurs ne sont pas un changement de prix', async () => {
    answer({ '/books/smart/orders': { ok: false, status: 422, data: { errors: { phone: ['x'] } } } });
    const caught = await submitBookOrder('smart', {}).catch((e) => e);
    expect(caught.fields).toEqual(['phone']);
    expect(deliveryFeeChange(caught)).toBeNull();
  });
});
