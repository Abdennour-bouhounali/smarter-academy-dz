import { removePushSubscription, savePushSubscription } from './pushApi';

/**
 * L'abonnement aux notifications de CET appareil suit la session du tableau de bord
 * (BOOKS_STORE.md §6quater, 2026-11-29) :
 * - à la connexion, un appareil qui a déjà donné la permission et garde son abonnement est
 *   ré-attaché au compte (le serveur l'avait oublié à la déconnexion) ;
 * - à la déconnexion VOLONTAIRE, il est détaché (le téléphone d'un compte déconnecté ne reçoit
 *   plus ses commandes) — l'abonnement du navigateur, lui, reste, pour la prochaine connexion.
 * Une session qui expire seule (30 jours sans ouvrir) ne détache rien : rien ne s'exécute.
 * Jamais d'erreur visible : ce sont des à-côtés de la connexion.
 */
async function currentSubscription() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || typeof Notification === 'undefined') return null;
  const reg = await navigator.serviceWorker.getRegistration('/');
  return (await reg?.pushManager?.getSubscription()) ?? null;
}

export async function reattachPushDevice(token) {
  try {
    if (Notification.permission !== 'granted') return;
    const sub = await currentSubscription();
    if (sub) await savePushSubscription(token, sub.toJSON());
  } catch { /* pas de service worker, pas de clés VAPID : rien à rattacher */ }
}

export async function detachPushDevice(token) {
  try {
    const sub = await currentSubscription();
    if (sub) await removePushSubscription(token, sub.endpoint);
  } catch { /* hors ligne : l'abonnement sera remplacé à la prochaine connexion */ }
}
