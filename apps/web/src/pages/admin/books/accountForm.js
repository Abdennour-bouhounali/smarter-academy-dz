import { S } from '../../../features/books/strings';

/**
 * « الحساب بيننا » (§6decies) — la logique sans React (testée dans `accountForm.test.js`) : les noms des deux côtés,
 * les libellés des manières de vendre, et les deux formulaires datés de l'administrateur (l'accord, le payeur de
 * Meta). Les formulaires gardent des CHAÎNES ; `…Body` en fait les nombres envoyés.
 */

const A = S.admin.account;
const W = A.ways;
const ARABIC_DIGITS = /[٠-٩]/g;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Un entier tapé (chiffres arabes acceptés, espaces ignorés) ; null s'il n'en est pas un. */
export function toInt(text) {
  const clean = String(text ?? '').replace(ARABIC_DIGITS, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/\s/g, '');
  return /^\d+$/.test(clean) ? Number(clean) : null;
}

const percent = (text) => {
  const n = toInt(text);
  return n !== null && n <= 100 ? n : null;
};

/** Le vrai nom de chaque côté, quand il y a exactement UNE personne de ce côté ; sinon null (le titre suffit). */
export function sideNames(people = []) {
  const one = (side) => {
    const of = people.filter((p) => p.side === side);
    return of.length === 1 ? of[0].name : null;
  };
  return { owner: one('owner'), seller: one('seller') };
}

/** La part d'un côté dans un total (0..1), null quand le total est nul. */
export const shareOf = (part, total) => (total > 0 ? (part ?? 0) / total : null);

/** Le nom d'une manière de vendre : « الإعلانات » pour le site ; pour une vente directe, son canal (ou son texte). */
export function wayLabel(way) {
  if (way.type === 'ads') return W.ads;
  if (!way.channel) return W.channels.other;
  return W.channels[way.channel] ?? way.channel;
}

export const ruleLabel = (rule) => W.rules[rule] ?? rule;

/** L'historique d'un réglage daté ; vide → une ligne « منذ البداية » (`effectiveFrom: null`) avec `start`. */
export const historyRows = (rules = [], start = {}) => (rules.length > 0 ? rules : [{ id: 'start', effectiveFrom: null, ...start }]);

/* ── L'accord : capital / travail, part du vendeur, gros ─────────────────────────────────────────────────── */

/** Le formulaire d'un nouvel accord, prérempli avec les termes d'aujourd'hui. */
export function shareRuleForm(current = {}, today = '') {
  const text = (n) => (n === null || n === undefined ? '' : String(n));
  return {
    effectiveFrom: today,
    capitalPercent: text(current.capitalPercent),
    sellerPercent: text(current.sellerPercent),
    wholesalePercent: text(current.wholesalePercent),
    wholesaleAbove: text(current.wholesaleAbove),
  };
}

/** Les champs refusés (vrai = refusé) : trois pourcentages 0..100, un seuil de gros 1..100000, une date. */
export function shareRuleErrors(form) {
  const errors = {};
  if (!DAY.test(form.effectiveFrom ?? '')) errors.effectiveFrom = true;
  ['capitalPercent', 'sellerPercent', 'wholesalePercent'].forEach((key) => {
    if (percent(form[key]) === null) errors[key] = true;
  });
  const above = toInt(form.wholesaleAbove);
  if (above === null || above < 1 || above > 100000) errors.wholesaleAbove = true;
  return errors;
}

/** Le corps de `POST /admin/book-share-rule`. */
export const shareRuleBody = (form) => ({
  effectiveFrom: form.effectiveFrom,
  capitalPercent: percent(form.capitalPercent),
  sellerPercent: percent(form.sellerPercent),
  wholesalePercent: percent(form.wholesalePercent),
  wholesaleAbove: toInt(form.wholesaleAbove),
});

/* ── Qui paie Meta : la part du « مسؤول المبيعات » ─────────────────────────────────────────────────────────── */

/** La part de l'administrateur (le reste), pendant que l'on tape ; null tant que la saisie n'est pas un % valide. */
export const ownerRest = (sellerText) => {
  const n = percent(sellerText);
  return n === null ? null : 100 - n;
};

export const adPayerValid = (form) => DAY.test(form.effectiveFrom ?? '') && percent(form.sellerPercent) !== null;

/** Le corps de `POST /admin/book-ad-payer`. */
export const adPayerBody = (form) => ({ effectiveFrom: form.effectiveFrom, sellerPercent: percent(form.sellerPercent) });
