import { useEffect, useRef } from 'react';

/**
 * Le tableau de bord de la librairie se met à jour TOUT SEUL (owner, 2026-11-29) — BOOKS_STORE.md
 * §6quater : toutes les `interval` ms tant que l'onglet est visible (en pause caché), tout de suite
 * quand il redevient visible, et tout de suite quand le service worker reçoit une notification
 * (`sa-push`, voir public/sw.js). `onRefresh` doit être SILENCIEUX (pas d'écran de chargement).
 */
const LIVE_REFRESH_MS = 25000;

/** Les lignes qui n'étaient pas là au tour précédent (rien au tout premier chargement). */
export function freshIds(knownIds, rows) {
  if (knownIds === null) return [];
  return rows.filter((row) => !knownIds.has(row.id)).map((row) => row.id);
}

export const BOOK_ALERTS_EVENT = 'sa-book-alerts';

/** Un « vu » posé ou une ligne changée : la barre latérale relit ses pastilles. */
export const announceBookAlerts = () => window.dispatchEvent(new Event(BOOK_ALERTS_EVENT));

/**
 * Le cœur, sans React (testé seul) : appelle `refresh` à intervalle tant que la page est visible,
 * dès qu'elle le redevient, sur un message `sa-push` du service worker et sur les événements
 * `alsoOn` de la page. Rend la fonction qui arrête tout.
 */
export function startLiveRefresh(refresh, { interval = LIVE_REFRESH_MS, alsoOn = [], doc = document, win = window, sw = win.navigator?.serviceWorker } = {}) {
  const run = () => { if (doc.visibilityState !== 'hidden') refresh(); };
  const timer = setInterval(run, interval);
  const onVisible = () => { if (doc.visibilityState === 'visible') refresh(); };
  const onPush = (event) => { if (event.data?.type === 'sa-push') run(); };
  doc.addEventListener('visibilitychange', onVisible);
  sw?.addEventListener?.('message', onPush);
  alsoOn.forEach((name) => win.addEventListener(name, run));
  return () => {
    clearInterval(timer);
    doc.removeEventListener('visibilitychange', onVisible);
    sw?.removeEventListener?.('message', onPush);
    alsoOn.forEach((name) => win.removeEventListener(name, run));
  };
}

export function useLiveRefresh(onRefresh, { interval = LIVE_REFRESH_MS, enabled = true, alsoOn = [] } = {}) {
  const callback = useRef(onRefresh);
  useEffect(() => { callback.current = onRefresh; }, [onRefresh]);
  const events = alsoOn.join(' ');

  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return undefined;
    return startLiveRefresh(() => callback.current(), { interval, alsoOn: events ? events.split(' ') : [] });
  }, [enabled, interval, events]);
}
