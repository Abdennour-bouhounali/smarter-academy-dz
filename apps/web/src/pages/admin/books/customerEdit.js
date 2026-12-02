/**
 * Les règles de la correction du client d'une commande par l'administration (BOOKS_STORE.md §4) —
 * les mêmes que le serveur (`AdminBookOrderController::update`), pour qu'une erreur se lise sous
 * son champ AVANT d'enregistrer. Logique pure, testée.
 *
 * - Une COMMANDE ne perd ni son nom, ni son téléphone, ni sa wilaya, ni sa commune.
 * - Une ligne INCOMPLÈTE se complète peu à peu : seul son téléphone doit rester valide.
 */
import { isValidPhone, normalizePhone } from '../../../features/books/orderValidation';

const TEXT = ['customerName', 'wilaya', 'commune', 'address'];
const REQUIRED = { customerName: 'name', wilaya: 'wilaya', commune: 'commune' };
const clean = (value) => String(value ?? '').trim() || null;

/** Les champs en défaut → la clé de leur message (`S.admin.editCustomer.errors`). Vide = prêt. */
export function customerErrors(values, incomplete) {
  const errors = {};
  if (!isValidPhone(values.phone)) errors.phone = 'phone';
  if (!incomplete) {
    for (const [key, message] of Object.entries(REQUIRED)) {
      if (!clean(values[key])) errors[key] = message;
    }
  }
  return errors;
}

/** Ce que les champs valent une fois nettoyés (texte rogné, vide → null, téléphone normalisé, quantité 1–10). */
function normalized(values) {
  const out = Object.fromEntries(TEXT.map((key) => [key, clean(values[key])]));
  out.phone = isValidPhone(values.phone) ? normalizePhone(values.phone) : clean(values.phone);
  out.quantity = Math.min(10, Math.max(1, Number(values.quantity) || 1));
  return out;
}

/**
 * Le corps du PATCH, ou `null` quand il n'y a rien à enregistrer.
 * - COMMANDE : seulement les champs qui ont réellement changé.
 * - Ligne INCOMPLÈTE : tous les champs partent (le serveur n'historise que ceux qui changent) —
 *   une ligne déjà complète devient ainsi une commande d'un seul appui ; rien à envoyer tant
 *   qu'elle est inchangée ET qu'il lui manque quelque chose.
 */
export function customerPatch(order, draft, incomplete) {
  const before = normalized(order);
  const after = normalized({ ...order, ...draft });
  const changed = Object.keys(after).filter((key) => after[key] !== before[key]);
  if (incomplete) {
    const missing = Object.keys(REQUIRED).some((key) => !after[key]);
    return changed.length === 0 && missing ? null : after;
  }
  return changed.length === 0 ? null : Object.fromEntries(changed.map((key) => [key, after[key]]));
}
