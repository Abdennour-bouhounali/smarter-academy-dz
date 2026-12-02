/**
 * Validation du formulaire de commande d'un livre, AVANT l'envoi — les mêmes règles
 * que le serveur (`BookStoreController::PHONE`, longueurs) pour qu'un client ne
 * découvre jamais une erreur après avoir appuyé. Seule erreur fatale pour une vente
 * payée à la livraison : un numéro qui ne sonne pas (on appelle chaque client).
 */

const ARABIC_DIGITS = /[٠-٩۰-۹]/g;

/** « ٠٥٥٥ 12-34.56 », « +213 555… », « 00213 555… » → « 0555123456 » ; sinon les chiffres tapés. */
export function normalizePhone(raw) {
  const digits = String(raw ?? '')
    .replace(ARABIC_DIGITS, (d) => String((d.charCodeAt(0) & 0xf) % 10))
    .replace(/[^\d+]/g, '');
  // L'indicatif sous TOUTES ses formes (« +213 », « 00213 », « 213 » sans le plus), puis le 0
  // que beaucoup gardent après lui (« +213 0555… », « +213 (0) 555… ») : jamais un refus pour ça.
  const national = digits.replace(/^(?:\+|00)?213/, '');
  const mobile = /^0?([5-7]\d{8})$/.exec(national);
  return mobile ? `0${mobile[1]}` : digits;
}

export const isValidPhone = (raw) => /^0[5-7]\d{8}$/.test(normalizePhone(raw));

/**
 * Les champs requis en défaut → leur clé de message (`S.order.errors`). Vide = prêt.
 * `form` porte le mode et le bureau RETENUS (le mode servi, le seul bureau présélectionné).
 * `places` : les communes et les bureaux de la wilaya, une fois chargés (le serveur a les mêmes
 * règles) — au bureau, un bureau est OBLIGATOIRE dès que la wilaya en a (owner, 2026-12-02) ;
 * tant que la liste n'est pas là, on attend qu'elle le dise ; à domicile, une commune que le
 * transporteur ne dessert pas est refusée.
 */
export function validateOrder(form, places) {
  const errors = {};
  if (String(form.customerName ?? '').trim().length < 3) errors.customerName = 'name';
  if (!isValidPhone(form.phone)) errors.phone = String(form.phone ?? '').trim() ? 'phone' : 'phoneEmpty';
  if (!form.wilayaId) errors.wilayaId = 'wilaya';
  if (!String(form.commune ?? '').trim()) errors.commune = 'commune';
  else if (form.deliveryMode === 'home' && places?.communes?.some((c) => c.name === form.commune && c.deliverable === false)) errors.commune = 'communeHome';
  const desksKnown = Array.isArray(places?.stopdesks);
  if (form.wilayaId && form.deliveryMode === 'desk' && !form.stopdeskCode && (!desksKnown || places.stopdesks.length > 0)) errors.stopdeskCode = 'stopdesk';
  return errors;
}
