/**
 * Les règles de la correction du client d'une commande par l'administration (BOOKS_STORE.md §4) —
 * les mêmes que le serveur (`AdminBookOrderController::update`), pour qu'une erreur se lise sous
 * son champ AVANT d'enregistrer. Logique pure, testée.
 *
 * - Une COMMANDE ne perd ni son nom, ni son téléphone, ni sa wilaya, ni sa commune.
 * - Une ligne INCOMPLÈTE se complète peu à peu : seul son téléphone doit rester valide.
 * - La wilaya est le NUMÉRO du transporteur (`wilayaId`, 2026-12-02) ; une ancienne commande sans
 *   numéro garde son nom écrit (`wilaya`) comme valeur tant qu'on ne la change pas.
 * - Le bureau (`stopdeskCode`) ne se corrige que sur une commande « au bureau ».
 */
import { isValidPhone, normalizePhone } from '../../../features/books/orderValidation';

const TEXT = ['customerName', 'commune', 'address'];
const REQUIRED = { customerName: 'name', wilaya: 'wilaya', commune: 'commune' };
const clean = (value) => String(value ?? '').trim() || null;
const hasWilaya = (values) => Boolean(Number(values.wilayaId)) || Boolean(clean(values.wilaya));

/** Les champs en défaut → la clé de leur message (`S.admin.editCustomer.errors`). Vide = prêt. */
export function customerErrors(values, incomplete) {
  const errors = {};
  if (!isValidPhone(values.phone)) errors.phone = 'phone';
  if (!incomplete) {
    if (!clean(values.customerName)) errors.customerName = REQUIRED.customerName;
    if (!hasWilaya(values)) errors.wilaya = REQUIRED.wilaya;
    if (!clean(values.commune)) errors.commune = REQUIRED.commune;
  }
  return errors;
}

/**
 * Ce que les champs valent une fois nettoyés (texte rogné, vide → null, téléphone normalisé,
 * quantité 1–10, wilaya en numéro ; le bureau seulement au bureau).
 */
function normalized(values, desk) {
  const out = Object.fromEntries(TEXT.map((key) => [key, clean(values[key])]));
  out.phone = isValidPhone(values.phone) ? normalizePhone(values.phone) : clean(values.phone);
  out.quantity = Math.min(10, Math.max(1, Number(values.quantity) || 1));
  out.wilayaId = Number(values.wilayaId) || null;
  if (desk) out.stopdeskCode = clean(values.stopdeskCode !== undefined ? values.stopdeskCode : values.stopdesk?.code);
  return out;
}

/**
 * Le corps du PATCH, ou `null` quand il n'y a rien à enregistrer.
 * - COMMANDE : seulement les champs qui ont réellement changé.
 * - Ligne INCOMPLÈTE : tous les champs partent (le serveur n'historise que ceux qui changent) —
 *   une ligne déjà complète devient ainsi une commande d'un seul appui ; rien à envoyer tant
 *   qu'elle est inchangée ET qu'il lui manque quelque chose. Une wilaya sans numéro n'est pas
 *   envoyée (`wilayaId: null` l'effacerait).
 */
export function customerPatch(order, draft, incomplete) {
  const desk = order.deliveryMode === 'desk';
  const before = normalized(order, desk);
  const after = normalized({ ...order, ...draft }, desk);
  const changed = Object.keys(after).filter((key) => after[key] !== before[key]);
  if (incomplete) {
    const complete = { ...order, ...draft };
    const missing = !clean(complete.customerName) || !hasWilaya(complete) || !clean(complete.commune);
    if (changed.length === 0 && missing) return null;
    if (after.wilayaId === null) delete after.wilayaId;
    return after;
  }
  return changed.length === 0 ? null : Object.fromEntries(changed.map((key) => [key, after[key]]));
}
