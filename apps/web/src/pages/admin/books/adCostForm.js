import { DECIMAL, cleanNumber, todayIso } from './expenseForm';

/**
 * « تكاليف الإعلانات » — la logique du formulaire d'un paiement des annonces, sans React (testée dans
 * `adCostForm.test.js`). Un paiement = tant de dollars (`usd`) au prix du dollar payé (`rate`, دج pour 1 $) ; le
 * montant en دج = round(usd × rate), calculé par le SERVEUR (ici seulement montré en direct). BOOKS_STORE.md §6duodecies.
 *
 * Le formulaire garde des CHAÎNES (ce que l'on tape : chiffres arabes et virgule décimale acceptés, comme
 * « المصاريف ») ; `adCostBody` en fait les nombres envoyés.
 */

/** Le formulaire vide d'un ajout : le prix du dollar du dernier paiement saisi (`lastRate`), aujourd'hui. */
export function emptyAdCostForm(lastRate = null, today = todayIso()) {
  return {
    id: null,
    usd: '',
    rate: lastRate === null || lastRate === undefined ? '' : String(lastRate),
    date: today,
    note: '',
  };
}

/** Le formulaire d'un paiement existant (modification). */
export function formFromAdCost(cost) {
  return {
    id: cost.id,
    usd: cost.usd === null || cost.usd === undefined ? '' : String(cost.usd),
    rate: cost.rate === null || cost.rate === undefined ? '' : String(cost.rate),
    date: cost.date ?? todayIso(),
    note: cost.note ?? '',
  };
}

/** Un nombre > 0 à deux décimales au plus, sinon null. */
const positive = (text) => {
  const value = cleanNumber(text);
  return DECIMAL.test(value) && Number(value) > 0 ? Number(value) : null;
};

/** Le montant en direct : round(dollars × prix) au دج ; null tant qu'un des deux manque ou est faux. */
export function liveAmount(form) {
  const usd = positive(form.usd);
  const rate = positive(form.rate);
  return usd === null || rate === null ? null : Math.round(usd * rate);
}

/**
 * Les champs refusés : `{ usd?, rate?, date? }` (vrai = refusé). Un champ VIDE est refusé aussi (le bouton reste
 * éteint) ; la page n'écrit le message que sous un champ rempli. Les plafonds sont ceux du serveur.
 */
export function adCostErrors(form, today = todayIso()) {
  const errors = {};
  const usd = positive(form.usd);
  const rate = positive(form.rate);
  if (usd === null || usd > 1000000) errors.usd = true;
  if (rate === null || rate > 100000) errors.rate = true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date) || form.date > today) errors.date = true;
  return errors;
}

/** Le corps envoyé à `POST` / `PUT /admin/book-ad-costs` (jamais le montant : le serveur le calcule). */
export function adCostBody(form) {
  return {
    date: form.date,
    usd: Number(cleanNumber(form.usd)),
    rate: Number(cleanNumber(form.rate)),
    note: form.note.trim() || null,
  };
}

/** Des dollars : deux décimales et « $ » (« 1,250.50 $ »). */
export const formatUsd = (n) =>
  `${Number(n ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;

/** Un prix du dollar : ses centimes seulement s'il en a (« 245 », « 245.5 »). */
export const formatRate = (n) => Number(n ?? 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
