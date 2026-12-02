import { apiRequest, ApiError, classifyStatus } from '../../services/apiClient';
import { call, get, send, query } from '../../services/admin/adminClient';

const json = { 'Content-Type': 'application/json' };

/** Premier message de validation Laravel, sinon le message générique. */
function problem(data, fallback) {
  const first = data?.errors && Object.values(data.errors)[0]?.[0];
  return first || data?.message || fallback;
}

async function publicCall(path, options, fallback) {
  const { ok, status, data } = await apiRequest(path, options);
  if (!ok) {
    const error = new ApiError(problem(data, fallback), classifyStatus(status), status);
    // Les champs refusés (422) : le formulaire affiche SON message arabe sous chacun.
    error.fields = data?.errors ? Object.keys(data.errors) : [];
    throw error;
  }
  return data;
}

// Les wilayas et leurs lieux viennent du TRANSPORTEUR, par notre API (owner, 2026-12-02) — jamais d'une liste figée.
export const fetchWilayas = () => publicCall('/books/wilayas', undefined, 'Impossible de charger les wilayas.');

/**
 * Les communes et les bureaux d'une wilaya (`{ communes, stopdesks }`), gardés en mémoire pour la
 * session : changer de wilaya et revenir ne redemande rien. Une réponse VIDE (transporteur
 * injoignable à sa première lecture) ou un échec ne sont pas gardés : la demande suivante réessaie.
 */
const placesCache = new Map();
export function fetchWilayaPlaces(id) {
  const key = Number(id);
  if (!placesCache.has(key)) {
    const request = publicCall(`/books/wilayas/${key}/places`, undefined, 'Impossible de charger les communes.').then((data) => {
      const places = { communes: data?.communes ?? [], stopdesks: data?.stopdesks ?? [] };
      if (!places.communes.length && !places.stopdesks.length) placesCache.delete(key);
      return places;
    }, (error) => {
      placesCache.delete(key);
      throw error;
    });
    placesCache.set(key, request);
  }
  return placesCache.get(key);
}

export const submitBookOrder = (slug, payload) => publicCall(
  `/books/${encodeURIComponent(slug)}/orders`,
  { method: 'POST', headers: json, body: JSON.stringify(payload) },
  'Impossible d’envoyer la commande.',
);

/**
 * Le formulaire rempli mais pas envoyé (commande incomplète, BOOKS_STORE.md §4). SILENCIEUX :
 * aucune erreur ne remonte (le visiteur ne voit rien). `keepalive` : l'envoi survit à la
 * fermeture de la page (`pagehide`).
 */
export async function sendBookOrderDraft(slug, payload) {
  try {
    await apiRequest(`/books/${encodeURIComponent(slug)}/orders/draft`, {
      method: 'POST', headers: json, body: JSON.stringify(payload), keepalive: true,
    });
  } catch { /* hors ligne, page fermée : rien à dire au visiteur */ }
}

export const submitBookMessage = (payload) => publicCall(
  '/books/messages',
  { method: 'POST', headers: json, body: JSON.stringify(payload) },
  'Impossible d’envoyer le message.',
);

// ── Administration (le jeton est toujours le premier argument) ───────────
export const fetchAdminBooks = (token) => call('/admin/books', get(token), 'Impossible de charger les livres.');
export const saveAdminBook = (token, id, body) => call(id ? `/admin/books/${id}` : '/admin/books', send(id ? 'PUT' : 'POST', token, body), 'Enregistrement impossible.');
// Le prix : UNE action, qui écrit l'historique ; les commandes reçues gardent le leur (BOOKS_STORE.md §2ter).
export const changeAdminBookPrice = (token, id, body) => call(`/admin/books/${id}/price`, send('POST', token, body), 'Changement de prix impossible.');
export const fetchAdminBookPrices = (token, id) => call(`/admin/books/${id}/prices`, get(token), 'Impossible de charger l’historique du prix.');
// `filters.scope` : `active` (défaut) | `ended` | `all` ; `filters.kind` : `order` | `incomplete` (dans la portée).
export const fetchBookOrders = (token, filters) => call(`/admin/book-orders${query(filters)}`, get(token), 'Impossible de charger les commandes.');
export const fetchBookOrderStats = (token, filters) => call(`/admin/book-orders/stats${query(filters)}`, get(token), 'Impossible de charger les statistiques.');
// « تحليل المبيعات » : { bookId?, from?, to?, all? } — BOOKS_STORE.md §6quinquies.
export const fetchBookAnalytics = (token, filters) => call(`/admin/book-analytics${query(filters)}`, get(token), 'Impossible de charger l’analyse.');
export const fetchBookOrder = (token, id) => call(`/admin/book-orders/${id}`, get(token), 'Commande introuvable.');
export const updateBookOrder = (token, id, body) => call(`/admin/book-orders/${id}`, send('PATCH', token, body), 'Mise à jour impossible.');
// `patch` : { callStatus } et/ou { deliveryStatus } (null = pas encore expédiée) — libres, sans transition imposée.
export const updateBookOrderStatus = (token, id, patch) => call(`/admin/book-orders/${id}/status`, send('PATCH', token, patch), 'Changement d’état impossible.');
export const addBookOrderPayment = (token, id, body) => call(`/admin/book-orders/${id}/payments`, send('POST', token, body), 'Enregistrement impossible.');
export const removeBookOrderPayment = (token, paymentId) => call(`/admin/book-order-payments/${paymentId}`, send('DELETE', token), 'Suppression impossible.');
export const deleteBookOrder = (token, id) => call(`/admin/book-orders/${id}`, send('DELETE', token), 'Suppression impossible.');
// Le colis chez le transporteur (BOOKS_STORE.md §2septies) : un refus revient avec SON motif.
export const fetchCarrierOptions = (token, id) => call(`/admin/book-orders/${id}/carrier`, get(token), 'Impossible de joindre le transporteur.');
export const sendOrderToCarrier = (token, id, body) => call(`/admin/book-orders/${id}/carrier`, send('POST', token, body), 'Envoi au transporteur impossible.');
export const linkCarrierParcel = (token, id, tracking) => call(`/admin/book-orders/${id}/carrier/link`, send('POST', token, { tracking }), 'Rattachement impossible.');
export const markCarrierParcelReady = (token, id) => call(`/admin/book-orders/${id}/carrier/ready`, send('POST', token), 'Action impossible.');
export const deleteCarrierParcel = (token, id) => call(`/admin/book-orders/${id}/carrier`, send('DELETE', token), 'Suppression impossible.');
export const refreshCarrierParcel = (token, id) => call(`/admin/book-orders/${id}/carrier/sync`, send('POST', token), 'Lecture impossible.');
export const syncCarrierParcels = (token) => call('/admin/book-orders/carrier/sync', send('POST', token), 'Lecture impossible.');
// « أسعار التوصيل » : le tarif du transporteur par wilaya et ses changements (BOOKS_STORE.md §2octies).
export const fetchDeliveryFees = (token) => call('/admin/book-delivery-fees', get(token), 'Impossible de charger les prix de livraison.');
export const refreshDeliveryFees = (token) => call('/admin/book-delivery-fees/refresh', send('POST', token), 'Lecture impossible.');
export const markDeliveryFeesSeen = (token) => call('/admin/book-delivery-fees/seen', send('POST', token), 'Action impossible.');
// « منذ آخر زيارة » (BOOKS_STORE.md §6quater) : les nombres, et « vu » pour un sujet (rend le « vu » précédent).
export const fetchBookAlerts = (token) => call('/admin/book-alerts', get(token), 'Impossible de charger les nouveautés.');
export const markBookAlertsSeen = (token, topic) => call('/admin/book-alerts/seen', send('POST', token, { topic }), 'Impossible d’enregistrer la visite.');
export const fetchBookMessages = (token, filters) => call(`/admin/book-messages${query(filters)}`, get(token), 'Impossible de charger les messages.');
// « مسيّرو المكتبة » : l'administrateur seul (BOOKS_STORE.md §6ter).
export const fetchBookManagers = (token) => call('/admin/book-managers', get(token), 'Impossible de charger les gestionnaires.');
export const createBookManager = (token, body) => call('/admin/book-managers', send('POST', token, body), 'Création impossible.');
export const setBookManagerStatus = (token, id, status) => call(`/admin/book-managers/${id}/status`, send('PATCH', token, { status }), 'Changement impossible.');
export const resetBookManagerPassword = (token, id) => call(`/admin/book-managers/${id}/password`, send('POST', token), 'Réinitialisation impossible.');
export const updateBookMessage = (token, id, body) => call(`/admin/book-messages/${id}`, send('PATCH', token, body), 'Mise à jour impossible.');
