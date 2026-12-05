/**
 * Le texte d'un bureau du transporteur, prêt à coller dans WhatsApp (« أسعار التوصيل » → un bureau,
 * « نسخ المكتب كاملًا ») : nom, adresse, commune, téléphone, lien de la carte — une ligne chacun, les vides omis.
 */
export function deskText(desk) {
  return [desk.name, desk.address, desk.commune, desk.phone, desk.map].filter((part) => part && String(part).trim()).join('\n');
}
