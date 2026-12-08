import { S } from '../../../features/books/strings';

/**
 * « المصاريف » — la logique du formulaire d'une dépense, sans React (testée dans `expenseForm.test.js`).
 *
 * Une dépense est « lump » (un montant compté entier) ou « unit » (du STOCK : un prix unitaire × une
 * quantité, servant une copie « copy » ou un colis « parcel » ; le serveur calcule son montant). Elle
 * appartient à un livre ou à « كل الكتب » (`bookId: null`).
 *
 * Le formulaire garde des CHAÎNES (ce que l'on tape) ; `expenseBody` en fait les nombres envoyés.
 */

const E = S.admin.expenses;

/** Le prix unitaire : jusqu'à deux décimales ; une quantité et un montant : des entiers. `DECIMAL` sert aussi « تكاليف الإعلانات ». */
export const DECIMAL = /^\d+(\.\d{1,2})?$/;
const INTEGER = /^\d+$/;
const ARABIC_DIGITS = /[٠-٩]/g;

/** Le jour local `YYYY-MM-DD`. */
export const todayIso = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

/**
 * Ce que l'on tape au téléphone : chiffres arabes (٣٥٠), virgule décimale (350,5), espaces → « 350.5 ». Partagé avec
 * `adCostForm.js` (dollars et prix du dollar).
 */
export const cleanNumber = (text) => String(text ?? '')
  .replace(ARABIC_DIGITS, (d) => String(d.charCodeAt(0) - 0x0660))
  .replace(/[,٫]/g, '.')
  .replace(/\s/g, '');

/** Le nom d'une catégorie : la clé par défaut traduite, sinon le texte libre tel quel. */
export const categoryLabel = (category) => E.categories[category] ?? category;

/** Le livre d'un ajout : le SEUL livre quand il n'y en a qu'un (owner, 2026-12-03), sinon « كل الكتب ». */
const onlyBook = (books) => (books.length === 1 ? books[0].id : null);

/**
 * Ce qu'un choix de catégorie présélectionne, en AJOUT seulement et tant que l'utilisateur n'a pas choisi
 * lui-même : « الطباعة » → unité, par copie ; « التغليف » → unité, par colis ; une autre → « مبلغ إجمالي ». Le livre
 * reste le seul livre s'il n'y en a qu'un, sinon « كل الكتب ».
 */
function preselect(form, books) {
  if (form.id) return form;
  const next = { ...form };
  if (!form.kindChosen) {
    if (form.category === 'printing') Object.assign(next, { kind: 'unit', unitOf: 'copy' });
    else if (form.category === 'packaging') Object.assign(next, { kind: 'unit', unitOf: 'parcel' });
    else next.kind = 'lump';
  }
  if (!form.bookChosen) next.bookId = onlyBook(books);
  return next;
}

/**
 * Le formulaire vide d'un ajout : aucune catégorie, « مبلغ إجمالي », le seul livre (sinon « كل الكتب »), aujourd'hui,
 * payé par l'utilisateur connecté (`userId`).
 */
export function emptyForm(books = [], today = todayIso(), userId = null) {
  return {
    id: null,
    paidBy: userId ?? null,
    kind: 'lump',
    category: '',
    customCategory: false,
    bookId: onlyBook(books),
    unitPrice: '',
    quantity: '',
    unitOf: 'copy',
    amount: '',
    date: today,
    label: '',
    kindChosen: false,
    bookChosen: false,
  };
}

/** Le formulaire d'une dépense existante (modification) : rien n'y est plus présélectionné. */
export function formFromExpense(expense) {
  const unit = expense.kind === 'unit';
  return {
    id: expense.id,
    paidBy: expense.paidBy?.id ?? null,
    kind: unit ? 'unit' : 'lump',
    category: expense.category ?? '',
    customCategory: false,
    bookId: expense.bookId ?? null,
    unitPrice: unit && expense.unitPrice !== null && expense.unitPrice !== undefined ? String(expense.unitPrice) : '',
    quantity: unit && expense.quantity !== null && expense.quantity !== undefined ? String(expense.quantity) : '',
    unitOf: expense.unitOf ?? 'copy',
    amount: unit ? '' : String(expense.amount ?? ''),
    date: expense.date ?? todayIso(),
    label: expense.label ?? '',
    kindChosen: true,
    bookChosen: true,
  };
}

/** Une catégorie de la liste (ou, avec `custom`, le texte libre que l'on tape). */
export function chooseCategory(form, category, books = [], custom = false) {
  return preselect({ ...form, category, customCategory: custom }, books);
}

export const chooseKind = (form, kind) => ({ ...form, kind, kindChosen: true });
export const chooseBook = (form, bookId) => ({ ...form, bookId, bookChosen: true });

/** Le montant en direct : prix × quantité arrondi au dinar (unité), ou le montant (global) ; null si incomplet. */
export function liveTotal(form) {
  if (form.kind === 'unit') {
    const price = cleanNumber(form.unitPrice);
    const quantity = cleanNumber(form.quantity);
    if (!DECIMAL.test(price) || !INTEGER.test(quantity)) return null;
    return Math.round(Number(price) * Number(quantity));
  }
  const amount = cleanNumber(form.amount);
  return INTEGER.test(amount) ? Number(amount) : null;
}

/**
 * Les champs refusés : `{ unitPrice?, quantity?, amount?, date?, category? }` (vrai = refusé). Un champ
 * VIDE est refusé aussi (le bouton reste éteint) ; la page n'écrit le message que sous un champ rempli.
 */
export function expenseErrors(form, today = todayIso()) {
  const errors = {};
  if (!form.category.trim()) errors.category = true;
  if (form.kind === 'unit') {
    const price = cleanNumber(form.unitPrice);
    const quantity = cleanNumber(form.quantity);
    if (!DECIMAL.test(price) || Number(price) <= 0) errors.unitPrice = true;
    if (!INTEGER.test(quantity) || Number(quantity) <= 0) errors.quantity = true;
    if (!['copy', 'parcel'].includes(form.unitOf)) errors.unitOf = true;
  } else {
    const amount = cleanNumber(form.amount);
    if (!INTEGER.test(amount) || Number(amount) <= 0) errors.amount = true;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date) || form.date > today) errors.date = true;
  return errors;
}

/** Le corps envoyé à `POST` / `PUT /admin/book-expenses`. */
export function expenseBody(form) {
  const common = {
    date: form.date,
    category: form.category.trim(),
    bookId: form.bookId ?? null,
    label: form.label.trim() || null,
    // Le payeur (§6decies) ; absent, le serveur garde celui de la dépense (ou l'auteur d'un ajout).
    ...(form.paidBy ? { paidBy: form.paidBy } : {}),
  };
  if (form.kind === 'unit') {
    return { ...common, kind: 'unit', unitPrice: Number(cleanNumber(form.unitPrice)), quantity: Number(cleanNumber(form.quantity)), unitOf: form.unitOf };
  }
  return { ...common, kind: 'lump', amount: Number(cleanNumber(form.amount)) };
}

/**
 * Les filtres de la liste (côté navigateur). `category` : '' = toutes ; `book` : '' = tout,
 * 'shared' = les dépenses « كل الكتب », sinon l'identifiant d'un livre ; `payer` : '' = tous, 'none' = payeur
 * inconnu, sinon l'identifiant d'une personne.
 */
export function filterExpenses(expenses, { category = '', book = '', payer = '' } = {}) {
  return expenses.filter((e) => (!category || e.category === category)
    && (!book || (book === 'shared' ? e.bookId === null || e.bookId === undefined : String(e.bookId) === String(book)))
    && (!payer || (payer === 'none' ? !e.paidBy : String(e.paidBy?.id) === String(payer))));
}

/** Les personnes qui peuvent payer, l'utilisateur connecté d'abord (puis l'ordre du serveur : l'administrateur en tête). */
export const peopleMeFirst = (people = [], userId = null) => [
  ...people.filter((p) => String(p.id) === String(userId)),
  ...people.filter((p) => String(p.id) !== String(userId)),
];

/**
 * La catégorie « الإعلانات » n'est plus proposée (2026-12-08) : le coût des annonces a sa page, « تكاليف الإعلانات ».
 * Une ancienne dépense de cette catégorie garde sa puce quand on la modifie.
 */
const RETIRED = ['ads'];

/** Les catégories proposées : celles de l'API (défauts puis libres déjà utilisées), plus celle de la dépense modifiée. */
export function categoryChoices(categories = [], current = '') {
  const offered = categories.filter((c) => !RETIRED.includes(c) || c === current);
  return current && !offered.includes(current) ? [...offered, current] : offered;
}

/** Les parties repliées de la page (`FoldCard`) : `id` entre dans la liste, ou en sort. */
export const toggleHidden = (hidden, id) => (hidden.includes(id) ? hidden.filter((x) => x !== id) : [...hidden, id]);
