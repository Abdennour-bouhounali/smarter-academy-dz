import { apiBlob, apiRequest, ApiError, classifyStatus } from '../../services/apiClient';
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
    // Le corps de la réponse : un 409 `delivery_fee_changed` y porte le nouveau frais et le nouveau total.
    error.data = data;
    throw error;
  }
  return data;
}

/**
 * Tout le formulaire en UNE demande (`GET /books/delivery` : chaque wilaya avec son tarif et ses
 * `places: { communes, stopdesks } | null`), partagée par tous et gardée en mémoire : la page d'un
 * livre la lance à son ouverture (`prefetchDelivery`), et choisir une wilaya ne coûte plus aucun
 * aller-retour. Un échec n'est pas gardé : l'appel suivant réessaie.
 */
let deliveryMemo = null;
// Après `forgetDelivery` : la relecture passe outre le cache HTTP du navigateur (`max-age=300`),
// qui rendrait sinon l'ancien tarif ; l'ETag garde la relecture légère (304 si rien n'a changé).
let revalidate = false;
function loadDelivery() {
  if (!deliveryMemo) {
    const options = revalidate ? { cache: 'no-cache' } : undefined;
    revalidate = false;
    deliveryMemo = publicCall('/books/delivery', options, 'Impossible de charger les wilayas.').catch((error) => {
      deliveryMemo = null;
      throw error;
    });
  }
  return deliveryMemo;
}

/** Lance la lecture sans l'attendre (ouverture de la page d'un livre) ; ne lève jamais. */
export function prefetchDelivery() {
  loadDelivery().catch(() => {});
}

/** Oublie la copie en mémoire (le tarif a changé : 409 `delivery_fee_changed`) ; la suivante est relue. */
export function forgetDelivery() {
  deliveryMemo = null;
  revalidate = true;
  placesCache.clear();
}

// Les wilayas et leurs lieux viennent du TRANSPORTEUR, par notre API (owner, 2026-12-02) — jamais
// d'une liste figée. La réponse unique d'abord ; si elle échoue, l'ancienne liste seule.
export async function fetchWilayas() {
  try {
    const { wilayas } = await loadDelivery();
    return { wilayas: wilayas ?? [] };
  } catch {
    return publicCall('/books/wilayas', undefined, 'Impossible de charger les wilayas.');
  }
}

/**
 * Les communes et les bureaux d'une wilaya (`{ communes, stopdesks }`) : ceux de la réponse unique
 * quand elle les porte ; sinon (wilaya jamais relue, `places: null`, ou réponse unique en échec)
 * `GET /books/wilayas/{id}/places`, gardé en mémoire pour la session. Une réponse VIDE
 * (transporteur injoignable à sa première lecture) ou un échec ne sont pas gardés : la demande
 * suivante réessaie.
 */
const placesCache = new Map();
export async function fetchWilayaPlaces(id) {
  const key = Number(id);
  const known = await loadDelivery().then((d) => d?.wilayas?.find((w) => w.id === key)?.places ?? null, () => null);
  if (known) return { communes: known.communes ?? [], stopdesks: known.stopdesks ?? [] };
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

/**
 * La commande. `payload.deliveryFeeSeen` : le frais AFFICHÉ ; s'il n'est plus le tarif, rien n'est
 * enregistré et l'erreur porte `status === 409` et `data: { code: 'delivery_fee_changed', deliveryFee, total }`.
 */
export const submitBookOrder = (slug, payload) => publicCall(
  `/books/${encodeURIComponent(slug)}/orders`,
  { method: 'POST', headers: json, body: JSON.stringify(payload) },
  'Impossible d’envoyer la commande.',
);

/** Le tarif a changé entre l'affichage et l'envoi (409) : `{ deliveryFee, total }`, sinon null. */
export function deliveryFeeChange(error) {
  return error?.status === 409 && error.data?.code === 'delivery_fee_changed'
    ? { deliveryFee: error.data.deliveryFee ?? null, total: error.data.total }
    : null;
}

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

/**
 * Un pas du visiteur sur la fiche (`pageSteps.js`, BOOKS_STORE.md §6septies) : un compteur de
 * plus côté serveur, rien d'autre. SILENCIEUX comme le brouillon, et `keepalive` : un appui sur
 * « واتساب » quitte la page, l'envoi doit lui survivre.
 */
export async function sendBookEvent(slug, payload) {
  try {
    await apiRequest(`/books/${encodeURIComponent(slug)}/events`, {
      method: 'POST', headers: json, body: JSON.stringify(payload), keepalive: true,
    });
  } catch { /* hors ligne, page fermée : un pas non compté, rien à dire au visiteur */ }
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
// « تنزيل CSV » : toutes les lignes (commandes et incomplètes) en un fichier ; `filters` : { from?, to? } (jours
// algériens) — BOOKS_STORE.md §2undecies. Rend un Blob ; lève une ApiError si le serveur refuse.
export const downloadBookOrders = (token, filters) => apiBlob(`/admin/book-orders/export${query(filters)}`, get(token));
export const fetchBookOrderStats = (token, filters) => call(`/admin/book-orders/stats${query(filters)}`, get(token), 'Impossible de charger les statistiques.');
// « تحليل المبيعات » : { bookId?, from?, to?, all? } — BOOKS_STORE.md §6quinquies.
export const fetchBookAnalytics = (token, filters) => call(`/admin/book-analytics${query(filters)}`, get(token), 'Impossible de charger l’analyse.');
// « الإعلانات » : la dépense Meta à côté des commandes — BOOKS_STORE.md §6sexies d.
// `filters` : { from?, to?, all? } ; la relecture chez Meta (422 sous `ads` si refus ou rien de configuré) ;
// le taux de change { rate, effectiveFrom? } (une ligne d'historique de plus).
export const fetchBookAds = (token, filters) => call(`/admin/book-ads${query(filters)}`, get(token), 'Impossible de charger les annonces.');
export const syncBookAds = (token) => call('/admin/book-ads/sync', send('POST', token), 'Lecture impossible.');
export const saveBookAdsRate = (token, body) => call('/admin/book-ads/rate', send('POST', token, body), 'Enregistrement impossible.');
// « المصاريف » : les dépenses du projet et le coût de chaque livre. `filters` : { from?, to?, all?, scope? }
// (`scope` : 'all' | 'together' | 'mine' — lu pour l'administrateur seul). Un corps porte aussi `paidBy` (« من دفع »).
// Un corps « lump » : { date, category, bookId, label, kind, amount } ; « unit » : { …, unitPrice, quantity, unitOf }
// (le serveur calcule son montant). Après toute écriture la page relit tout : chaque chiffre en dépend.
export const fetchBookExpenses = (token, filters) => call(`/admin/book-expenses${query(filters)}`, get(token), 'Impossible de charger les dépenses.');
export const saveBookExpense = (token, body, id) => call(id ? `/admin/book-expenses/${id}` : '/admin/book-expenses', send(id ? 'PUT' : 'POST', token, body), 'Enregistrement impossible.');
export const deleteBookExpense = (token, id) => call(`/admin/book-expenses/${id}`, send('DELETE', token), 'Suppression impossible.');
// « تكاليف الإعلانات » : le coût des annonces saisi à la main (BOOKS_STORE.md §6duodecies).
export const fetchBookAdCosts = (token, filters) => call(`/admin/book-ad-costs${query(filters)}`, get(token), 'Impossible de charger les coûts des annonces.');
export const saveBookAdCost = (token, body, id) => call(id ? `/admin/book-ad-costs/${id}` : '/admin/book-ad-costs', send(id ? 'PUT' : 'POST', token, body), 'Enregistrement impossible.');
export const deleteBookAdCost = (token, id) => call(`/admin/book-ad-costs/${id}`, send('DELETE', token), 'Suppression impossible.');
// Les ventes HORS du site (BOOKS_STORE.md §6decies). `scope` choisit la PORTE : 'shared' — « البيع المباشر », vendu ensemble
// (administrateur et gestionnaire) ; 'personal' — « مبيعاتي الخاصة », l'administrateur seul (403 pour le gestionnaire).
// Corps : { date, bookId, quantity, unitPrice, channel, note } et, pour 'shared', { sellerPercent (null = la règle), collectedBy }.
const salesPath = (scope) => (scope === 'personal' ? '/admin/book-personal-sales' : '/admin/book-direct-sales');
export const fetchBookDirectSales = (token, scope, filters) => call(`${salesPath(scope)}${query(filters)}`, get(token), 'Impossible de charger les ventes.');
export const saveBookDirectSale = (token, scope, body, id) => call(id ? `${salesPath(scope)}/${id}` : salesPath(scope), send(id ? 'PUT' : 'POST', token, body), 'Enregistrement impossible.');
/** « تمّ البيع » : l'argent d'une commande est reçu — elle devient une vente, datée d'aujourd'hui. */
export const markBookDirectSaleSold = (token, scope, id) => call(`${salesPath(scope)}/${id}/sold`, send('POST', token, {}), 'Enregistrement impossible.');
export const deleteBookDirectSale = (token, scope, id) => call(`${salesPath(scope)}/${id}`, send('DELETE', token), 'Suppression impossible.');
// « الحساب بيننا » : la part de chacun dans ce qui est vendu ensemble. `filters` : { from?, to?, all? }.
// La règle de qui paie les annonces Meta (administrateur seul) : { effectiveFrom, sellerPercent }.
export const fetchBookAccount = (token, filters) => call(`/admin/book-account${query(filters)}`, get(token), 'Impossible de charger le compte.');
export const saveBookAdPayer = (token, body) => call('/admin/book-ad-payer', send('POST', token, body), 'Enregistrement impossible.');
// L'accord de partage à partir d'un jour (administrateur seul) : { effectiveFrom, capitalPercent, sellerPercent, wholesalePercent, wholesaleAbove }.
export const saveBookShareRule = (token, body) => call('/admin/book-share-rule', send('POST', token, body), 'Enregistrement impossible.');
export const fetchBookOrder = (token, id) => call(`/admin/book-orders/${id}`, get(token), 'Commande introuvable.');
export const updateBookOrder = (token, id, body) => call(`/admin/book-orders/${id}`, send('PATCH', token, body), 'Mise à jour impossible.');
// `patch` : { callStatus } et/ou { deliveryStatus } (null = pas encore expédiée) — libres, sans transition imposée.
export const updateBookOrderStatus = (token, id, patch) => call(`/admin/book-orders/${id}/status`, send('PATCH', token, patch), 'Changement d’état impossible.');
// Le message WhatsApp des commandes terminées, envoyé à la main : `status` = `not_sent` | `sent` | `no_whatsapp`.
export const setBookOrderWhatsapp = (token, id, status) => call(`/admin/book-orders/${id}/whatsapp`, send('PATCH', token, { status }), 'Changement impossible.');
// Le modèle du message (`{ text, isDefault, updatedAt }`), partagé par tous les comptes de la librairie.
export const fetchBookWhatsappMessage = (token) => call('/admin/book-whatsapp-message', get(token), 'Impossible de charger le message.');
export const saveBookWhatsappMessage = (token, text) => call('/admin/book-whatsapp-message', send('PUT', token, { text }), 'Enregistrement impossible.');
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
// Une commande corrigée après l'envoi (BOOKS_STORE.md §2decies) : repousser l'écart, ou le dire corrigé à la main.
export const pushCarrierChanges = (token, id) => call(`/admin/book-orders/${id}/carrier/push`, send('POST', token), 'Mise à jour du colis impossible.');
export const acknowledgeCarrierChanges = (token, id) => call(`/admin/book-orders/${id}/carrier/acknowledge`, send('POST', token), 'Action impossible.');
export const syncCarrierParcels = (token) => call('/admin/book-orders/carrier/sync', send('POST', token), 'Lecture impossible.');
// « أسعار التوصيل » : le tarif du transporteur par wilaya et ses changements (BOOKS_STORE.md §2octies).
export const fetchDeliveryFees = (token) => call('/admin/book-delivery-fees', get(token), 'Impossible de charger les prix de livraison.');
export const refreshDeliveryFees = (token) => call('/admin/book-delivery-fees/refresh', send('POST', token), 'Lecture impossible.');
export const markDeliveryFeesSeen = (token) => call('/admin/book-delivery-fees/seen', send('POST', token), 'Action impossible.');
// « منذ آخر زيارة » (BOOKS_STORE.md §6quater) : les nombres, et « vu » pour un sujet (rend le « vu » précédent).
export const fetchBookAlerts = (token) => call('/admin/book-alerts', get(token), 'Impossible de charger les nouveautés.');
export const markBookAlertsSeen = (token, topic) => call('/admin/book-alerts/seen', send('POST', token, { topic }), 'Impossible d’enregistrer la visite.');
export const fetchBookMessages = (token, filters) => call(`/admin/book-messages${query(filters)}`, get(token), 'Impossible de charger les messages.');
// « مسؤولو المبيعات » : l'administrateur seul (BOOKS_STORE.md §6ter).
export const fetchBookManagers = (token) => call('/admin/book-managers', get(token), 'Impossible de charger les gestionnaires.');
export const createBookManager = (token, body) => call('/admin/book-managers', send('POST', token, body), 'Création impossible.');
export const setBookManagerStatus = (token, id, status) => call(`/admin/book-managers/${id}/status`, send('PATCH', token, { status }), 'Changement impossible.');
export const resetBookManagerPassword = (token, id) => call(`/admin/book-managers/${id}/password`, send('POST', token), 'Réinitialisation impossible.');
export const updateBookMessage = (token, id, body) => call(`/admin/book-messages/${id}`, send('PATCH', token, body), 'Mise à jour impossible.');
