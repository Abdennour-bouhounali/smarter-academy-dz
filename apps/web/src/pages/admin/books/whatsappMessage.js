/**
 * Le message WhatsApp envoyé À LA MAIN à chaque client d'une commande terminée (« الطلبات المنتهية ») :
 * un modèle à variables, rempli pour une commande, ouvert dans WhatsApp par un lien wa.me. Pur, sans React.
 */

/** Les variables du modèle, dans l'ordre des puces de la carte, et le champ de la commande qu'elles lisent. */
export const WHATSAPP_VARIABLES = [
  { token: '{الاسم}', key: 'customerName' },
  { token: '{الهاتف}', key: 'phone' },
  { token: '{الولاية}', key: 'wilaya' },
  { token: '{البلدية}', key: 'commune' },
  { token: '{الكتاب}', key: 'book.title' },
  { token: '{رقم الطلب}', key: 'reference' },
];

function valueOf(order, key) {
  // Une ligne incomplète n'a pas de numéro à donner au client (sa référence DRAFT-… est interne).
  if (key === 'reference' && order?.kind === 'incomplete') return '';
  const value = key.split('.').reduce((current, part) => current?.[part], order);
  return value === null || value === undefined ? '' : String(value).trim();
}

/**
 * Le modèle rempli pour une commande : chaque variable remplacée partout ; une valeur absente devient
 * vide, puis le texte est rangé (pas de double espace, pas d'espace avant « ، » ni en fin de ligne).
 * Une `{…}` inconnue reste telle quelle.
 */
export function fillWhatsappMessage(template, order) {
  let text = String(template ?? '');
  for (const { token, key } of WHATSAPP_VARIABLES) text = text.split(token).join(valueOf(order, key));
  return text
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+([،,.!؟?])/g, '$1')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .trim();
}

/**
 * Le numéro au format international de wa.me, chiffres seuls sans « + » : « 0555123456 » → « 213555123456 ».
 * `null` quand ce n'est pas un mobile algérien (05 / 06 / 07) : pas de lien.
 */
export function whatsappNumber(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  const national = digits.replace(/^(?:00)?213/, '');
  const mobile = /^0?([5-7]\d{8})$/.exec(national);
  return mobile ? `213${mobile[1]}` : null;
}

/** Le lien qui ouvre WhatsApp sur le numéro du client, le message déjà écrit ; `null` sans numéro valide. */
export function whatsappLink(order, template) {
  const number = whatsappNumber(order?.phone);
  if (!number) return null;
  const text = fillWhatsappMessage(template, order);
  return text ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : `https://wa.me/${number}`;
}
