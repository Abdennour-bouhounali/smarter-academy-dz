/**
 * La page où vit une commande (BOOKS_STORE.md §4) — le pendant de `BookOrder::isEnded` et du
 * paramètre `scope` de `GET /admin/book-orders`. Une ligne incomplète vit dans la même liste
 * (owner, 2026-11-29). Une ligne qui change de page quitte la liste en cours sans être supprimée.
 */
export function isEnded(order) {
  return order.deliveryStatus === 'delivered' || order.deliveryStatus === 'returned' || order.callStatus === 'cancelled';
}

/** `ended` | `active` — quel que soit le genre de la ligne. */
export function orderScope(order) {
  return isEnded(order) ? 'ended' : 'active';
}

/**
 * La ligne répond-elle encore au filtre FIXE d'une page (« الطلبات المسلَّمة » : `{ deliveryStatus: 'delivered' }`,
 * « الملغاة » : `{ callStatus: 'cancelled' }`…) ? Le colis `null` se lit `none`, comme le paramètre de l'API.
 */
export function matchesFixed(order, fixed) {
  return Object.entries(fixed ?? {}).every(([key, value]) => (key === 'deliveryStatus' ? (order.deliveryStatus ?? 'none') : order[key]) === value);
}

/**
 * Ce qui manque à une ligne incomplète pour être une commande (et pour qu'un colis parte) :
 * les clés de l'API, dans l'ordre du formulaire. Vide = la ligne devient une commande à la
 * sauvegarde (le serveur le fait seul).
 */
export function missingFields(order) {
  return ['customerName', 'wilaya', 'commune'].filter((key) => !String(order[key] ?? '').trim());
}

/** Un champ vide d'une ligne incomplète s'affiche « — », jamais « null ». */
export const shown = (value) => (value === null || value === undefined || String(value).trim() === '' ? '—' : value);
