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
 * Le formulaire gardé dans `sessionStorage` (BOOKS_STORE.md §4) relu PROPREMENT : seulement les
 * clés de `empty`, au bon type. Un brouillon de l'ancien formulaire (sa wilaya était un libellé,
 * « الجزائر - Alger », avant le 2026-12-02) perd ses clés inconnues au lieu de casser le formulaire.
 */
export function restoreForm(saved, empty) {
  const raw = saved && typeof saved === 'object' ? saved : {};
  const out = { ...empty };
  for (const key of Object.keys(empty)) {
    if (!(key in raw)) continue;
    const value = raw[key];
    if (key === 'wilayaId') out.wilayaId = Number.isInteger(value) && value > 0 ? value : '';
    else if (key === 'quantity') out.quantity = Math.min(10, Math.max(1, Number(value) || 1));
    else if (typeof value === 'string' || value === null) out[key] = value ?? empty[key];
  }
  if (typeof raw.draftToken === 'string' && raw.draftToken) out.draftToken = raw.draftToken;
  return out;
}

/**
 * Le corps de `POST /books/:slug/orders/draft`, ou `null` tant que le téléphone n'est pas valide.
 * Pot de miel `website` rempli (un robot) : rien ne part (le serveur l'arrêterait aussi).
 * `source` : le dernier clic d'annonce (`adSource.js › readAdSource`), envoyé seulement s'il existe.
 */
export function draftPayload(form, token, source = null) {
  if (!token || form.website || !isValidPhone(form.phone)) return null;
  const text = (value) => (String(value ?? '').trim() || null);
  const quantity = Math.min(10, Math.max(1, Number(form.quantity) || 1));
  // Un courriel à moitié tapé ferait refuser TOUT le brouillon (422) : il part seulement complet.
  const email = text(form.email);
  return {
    draftToken: token,
    phone: normalizePhone(form.phone),
    customerName: text(form.customerName),
    wilayaId: Number(form.wilayaId) || null,
    commune: text(form.commune),
    // Le bureau n'a de sens qu'au bureau.
    stopdeskCode: form.deliveryMode === 'desk' ? form.stopdeskCode || null : null,
    email: email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null,
    customerNote: text(form.customerNote),
    quantity,
    deliveryMode: form.deliveryMode || null,
    ...(source ? { source } : {}),
  };
}
