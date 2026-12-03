import { S } from '../../../features/books/strings';
import { todayIso } from './expenseForm';

/**
 * « البيع المباشر » / « مبيعاتي الخاصة » — la logique du formulaire d'une vente hors du site, sans React (testée dans
 * `directSaleForm.test.js`).
 *
 * Une vente : un livre, une quantité × un prix de la copie (entiers, en دج ; le serveur calcule le montant), une
 * « طريقة البيع » (une clé par défaut ou un texte libre), l'ACHETEUR (le nom de la personne ou de la librairie,
 * toujours demandé ; son téléphone s'il existe — owner, 2026-12-03), une date, une note. En `shared` (vendu ENSEMBLE) s'ajoutent
 * la part du vendeur (`sellerPercent` : null = la règle automatique du jour, sinon le % convenu) et qui a encaissé
 * (`collectedBy`, un identifiant d'utilisateur). En `personal` ces deux clés n'existent pas.
 *
 * Le formulaire garde des CHAÎNES (ce que l'on tape) ; `saleBody` en fait les nombres envoyés.
 */

const D = S.admin.directSales;

const INTEGER = /^\d+$/;
const ARABIC_DIGITS = /[٠-٩]/g;
const CHANNEL_MAX = 60;
const BUYER_MAX = 120;
const PHONE = /^\+?\d{8,19}$/;

/** Ce que l'on tape au téléphone : chiffres arabes (١٢), espaces et séparateurs de milliers → « 12 ». */
const clean = (text) => String(text ?? '')
  .replace(ARABIC_DIGITS, (d) => String(d.charCodeAt(0) - 0x0660))
  .replace(/[\s,٬]/g, '');

const positiveInt = (text) => {
  const value = clean(text);
  return INTEGER.test(value) && Number(value) >= 1 ? Number(value) : null;
};

/** Le nom d'une façon de vendre : la clé par défaut traduite, sinon le texte libre tel quel. */
export const channelLabel = (channel) => D.channels[channel] ?? channel;

/** Les façons proposées : celles de l'API (défauts puis libres déjà utilisées), plus celle de la vente modifiée. */
export function channelChoices(channels = [], current = '') {
  return current && !channels.includes(current) ? [...channels, current] : channels;
}

/**
 * Le formulaire vide d'un ajout : le SEUL livre quand il n'y en a qu'un, aucune façon de vendre, aujourd'hui, la
 * part automatique, l'argent chez `userId` (l'utilisateur connecté). Le PRIX est vide : hors publicités, c'est le
 * vendeur qui le fixe à chaque vente — jamais celui de la boutique repris d'office (owner, 2026-12-03). L'état est
 * `pending` : on saisit d'abord la COMMANDE, et « تمّ البيع » la passe à `sold` quand l'argent est reçu.
 */
export function emptyForm(books = [], userId = null, today = todayIso()) {
  const bookId = books.length === 1 ? books[0].id : null;
  return {
    id: null,
    status: 'pending',
    bookId,
    quantity: '',
    unitPrice: '',
    channel: '',
    customChannel: false,
    buyerName: '',
    buyerPhone: '',
    date: today,
    note: '',
    percentMode: 'auto',
    sellerPercent: '',
    collectedBy: userId,
  };
}

/** Le formulaire d'une vente existante (modification) ; une commande sans encaisseur propose `userId`. */
export function formFromSale(sale, userId = null) {
  const agreed = sale.agreedPercent !== null && sale.agreedPercent !== undefined;
  return {
    id: sale.id,
    status: sale.status === 'pending' ? 'pending' : 'sold',
    bookId: sale.bookId ?? null,
    quantity: String(sale.quantity ?? ''),
    unitPrice: String(sale.unitPrice ?? ''),
    channel: sale.channel ?? '',
    customChannel: false,
    buyerName: sale.buyerName ?? '',
    buyerPhone: sale.buyerPhone ?? '',
    date: sale.date ?? todayIso(),
    note: sale.note ?? '',
    percentMode: agreed ? 'agreed' : 'auto',
    sellerPercent: agreed ? String(sale.agreedPercent) : '',
    collectedBy: sale.collectedBy?.id ?? userId,
  };
}

/** Une façon de vendre de la liste (ou, avec `custom`, le texte libre que l'on tape). */
export const chooseChannel = (form, channel, custom = false) => ({ ...form, channel, customChannel: custom });

/** La part du vendeur : « auto » (la règle du jour) ou « agreed » (un % convenu). */
export const choosePercentMode = (form, percentMode) => ({ ...form, percentMode });

export const chooseCollector = (form, collectedBy) => ({ ...form, collectedBy });

/** Le montant en direct : quantité × prix ; null si incomplet. */
export function liveTotal(form) {
  const quantity = positiveInt(form.quantity);
  const price = positiveInt(form.unitPrice);
  return quantity === null || price === null ? null : quantity * price;
}

/**
 * La règle automatique pour une quantité : au-delà de `wholesaleAbove` copies dans UNE vente, la part « جملة »,
 * sinon la part « بيع مباشر ». → `{ percent, wholesale }`, ou null sans règle.
 */
export function autoPercent(quantity, rule) {
  if (!rule) return null;
  const q = positiveInt(quantity) ?? 0;
  const wholesale = q > rule.wholesaleAbove;
  return { percent: wholesale ? rule.wholesalePercent : rule.sellerPercent, wholesale };
}

/**
 * Les champs refusés : `{ bookId?, quantity?, unitPrice?, channel?, buyerName?, buyerPhone?, date?, sellerPercent?, collectedBy? }` (vrai =
 * refusé). Un champ VIDE est refusé aussi (le bouton reste éteint) ; la page n'écrit le message que sous un champ rempli.
 */
export function saleErrors(form, scope, today = todayIso()) {
  const errors = {};
  if (form.bookId === null || form.bookId === undefined) errors.bookId = true;
  if (positiveInt(form.quantity) === null) errors.quantity = true;
  if (positiveInt(form.unitPrice) === null) errors.unitPrice = true;
  const channel = form.channel.trim();
  if (!channel || channel.length > CHANNEL_MAX) errors.channel = true;
  const buyer = form.buyerName.trim();
  if (!buyer || buyer.length > BUYER_MAX) errors.buyerName = true;
  // Le téléphone est facultatif ; rempli, c'est un numéro (8 chiffres au moins, « + » permis).
  if (form.buyerPhone.trim() && !PHONE.test(clean(form.buyerPhone))) errors.buyerPhone = true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date) || form.date > today) errors.date = true;
  if (scope === 'shared') {
    if (form.percentMode === 'agreed') {
      const value = clean(form.sellerPercent);
      if (!INTEGER.test(value) || Number(value) > 100) errors.sellerPercent = true;
    }
    // Personne n'a encore l'argent d'une commande : l'encaisseur n'est demandé qu'une fois vendue.
    if (form.status === 'sold' && (form.collectedBy === null || form.collectedBy === undefined)) errors.collectedBy = true;
  }
  return errors;
}

/** Le corps envoyé à `POST` / `PUT` ; en `personal`, ni `sellerPercent` ni `collectedBy` ; pas d'encaisseur en attente. */
export function saleBody(form, scope) {
  const body = {
    date: form.date,
    status: form.status,
    bookId: form.bookId,
    quantity: Number(clean(form.quantity)),
    unitPrice: Number(clean(form.unitPrice)),
    channel: form.channel.trim(),
    buyerName: form.buyerName.trim(),
    buyerPhone: form.buyerPhone.trim() ? clean(form.buyerPhone) : null,
    note: form.note.trim() || null,
  };
  if (scope !== 'shared') return body;
  return {
    ...body,
    sellerPercent: form.percentMode === 'agreed' ? Number(clean(form.sellerPercent)) : null,
    collectedBy: form.status === 'sold' ? form.collectedBy : null,
  };
}
