import { afterEach, describe, expect, it, vi } from 'vitest';
import { freshIds, startLiveRefresh } from './liveRefresh';

describe('freshIds', () => {
  it('ne marque rien au premier chargement, puis les seules lignes arrivées', () => {
    expect(freshIds(null, [{ id: 1 }])).toEqual([]);
    expect(freshIds(new Set([1, 2]), [{ id: 3 }, { id: 2 }, { id: 1 }])).toEqual([3]);
    expect(freshIds(new Set([1, 2]), [{ id: 2 }])).toEqual([]);
  });
});

/** Un document, une fenêtre et un service worker simulés (pas de DOM dans ces tests). */
function fakeTarget(extra = {}) {
  const listeners = {};
  return {
    ...extra,
    listeners,
    addEventListener: (type, fn) => { (listeners[type] ??= []).push(fn); },
    removeEventListener: (type, fn) => { listeners[type] = (listeners[type] ?? []).filter((f) => f !== fn); },
    emit: (type, event = {}) => (listeners[type] ?? []).forEach((fn) => fn(event)),
  };
}

describe('startLiveRefresh', () => {
  afterEach(() => vi.useRealTimers());

  it('relit à intervalle, se met en pause caché, relit en redevenant visible', () => {
    vi.useFakeTimers();
    const doc = fakeTarget({ visibilityState: 'visible' });
    const refresh = vi.fn();
    const stop = startLiveRefresh(refresh, { interval: 1000, doc, win: fakeTarget(), sw: fakeTarget() });
    vi.advanceTimersByTime(1000);
    expect(refresh).toHaveBeenCalledTimes(1);

    doc.visibilityState = 'hidden';
    vi.advanceTimersByTime(3000);
    expect(refresh).toHaveBeenCalledTimes(1);

    doc.visibilityState = 'visible';
    doc.emit('visibilitychange');
    expect(refresh).toHaveBeenCalledTimes(2);

    stop();
    vi.advanceTimersByTime(5000);
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('relit sur une notification reçue par le service worker et sur un événement de la page', () => {
    const doc = fakeTarget({ visibilityState: 'visible' });
    const win = fakeTarget();
    const sw = fakeTarget();
    const refresh = vi.fn();
    startLiveRefresh(refresh, { interval: 60000, doc, win, sw, alsoOn: ['sa-book-alerts'] });
    sw.emit('message', { data: { type: 'sa-push', topic: 'book_order' } });
    sw.emit('message', { data: { type: 'other' } });
    win.emit('sa-book-alerts');
    expect(refresh).toHaveBeenCalledTimes(2);
  });
});
