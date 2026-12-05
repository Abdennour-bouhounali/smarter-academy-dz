/**
 * Les pages des visiteurs ouvertes depuis le tableau de bord (owner, 2026-12-05 : « add easy access to the
 * purchase page for the library manager, and for the admin all the visitor pages » — BOOKS_STORE.md §6undecies).
 *
 * - `previewPath(path)` : l'adresse ouverte par le menu « صفحات الزوار » — `?apercu=1`. Sur « / », ce paramètre
 *   laisse un compte connecté voir l'accueil au lieu d'être renvoyé à son espace (`HomeRedirect`).
 * - `markStaffDevice()` : l'appareil d'un administrateur ou d'un gestionnaire est marqué (localStorage). Ses
 *   visites des pages d'un livre ne partent ni au Pixel de Meta ni dans les pas de visite (§6septies) : elles
 *   fausseraient les chiffres des annonces. Le script du <head> (`metaPixel.js › earlyPageViewScript`) lit la
 *   même marque. Les COMMANDES, elles, partent toujours (une commande saisie pour un client reste une commande).
 */
export const PREVIEW_PARAM = 'apercu';
export const STAFF_DEVICE_KEY = 'sa_staff_device';

export function previewPath(path) {
  return `${path}${path.includes('?') ? '&' : '?'}${PREVIEW_PARAM}=1`;
}

function isPreviewUrl(search) {
  return new RegExp(`[?&]${PREVIEW_PARAM}=1\\b`).test(search ?? '');
}

export function markStaffDevice() {
  try {
    window.localStorage.setItem(STAFF_DEVICE_KEY, '1');
  } catch {
    /* stockage refusé : seules les visites par `?apercu=1` sont écartées */
  }
}

/** Vrai sur l'appareil d'un compte du tableau de bord, ou pour une page ouverte avec `?apercu=1`. */
export function isStaffVisit() {
  if (typeof window === 'undefined') return false;
  if (isPreviewUrl(window.location.search)) return true;
  try {
    return window.localStorage.getItem(STAFF_DEVICE_KEY) === '1';
  } catch {
    return false;
  }
}
