import { isValidPhone, normalizePhone } from './orderValidation';

/**
 * Le formulaire rempli mais pas (encore) envoyé — la « commande incomplète » (BOOKS_STORE.md §4,
 * 2026-11-28). Pièces PURES, testées : le jeton du formulaire et le corps envoyé au serveur.
 * Rien ne part sans un téléphone valide (même règle que le serveur).
 */

/** Un jeton par formulaire : relie les envois successifs à UNE ligne (un numéro corrigé compris). */
export function newDraftToken() {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  } catch { /* contexte non sécurisé (http) : le repli */ }
  const part = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');
  return `${Date.now().toString(36)}-${part()}-${part()}`;
}

/**
 * Le corps de `POST /books/:slug/orders/draft`, ou `null` tant que le téléphone n'est pas valide.
 * Pot de miel `website` rempli (un robot) : rien ne part (le serveur l'arrêterait aussi).
 */
export function draftPayload(form, token) {
  if (!token || form.website || !isValidPhone(form.phone)) return null;
  const text = (value) => (String(value ?? '').trim() || null);
  const quantity = Math.min(10, Math.max(1, Number(form.quantity) || 1));
  // Un courriel à moitié tapé ferait refuser TOUT le brouillon (422) : il part seulement complet.
  const email = text(form.email);
  return {
    draftToken: token,
    phone: normalizePhone(form.phone),
    customerName: text(form.customerName),
    wilaya: form.wilaya || null,
    commune: form.commune || null,
    email: email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null,
    customerNote: text(form.customerNote),
    quantity,
    deliveryMode: form.deliveryMode || null,
  };
}
