/**
 * La page où vit une commande (BOOKS_STORE.md §4) — le pendant de `BookOrder::isEnded` et du
 * paramètre `scope` de `GET /admin/book-orders`. Une ligne qui change de page quitte la liste
 * en cours sans être supprimée.
 */
export function isEnded(order) {
  return order.deliveryStatus === 'delivered' || order.deliveryStatus === 'returned' || order.callStatus === 'cancelled';
}

/** `incomplete` | `ended` | `active`. */
export function orderScope(order) {
  if (order.kind === 'incomplete') return 'incomplete';
  return isEnded(order) ? 'ended' : 'active';
}

/** Un champ vide d'une ligne incomplète s'affiche « — », jamais « null ». */
export const shown = (value) => (value === null || value === undefined || String(value).trim() === '' ? '—' : value);
