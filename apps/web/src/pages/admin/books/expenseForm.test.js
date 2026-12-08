import { describe, expect, it } from 'vitest';
import {
  categoryChoices, categoryLabel, chooseBook, chooseCategory, chooseKind, emptyForm, expenseBody, expenseErrors,
  filterExpenses, formFromExpense, liveTotal, peopleMeFirst, todayIso, toggleHidden,
} from './expenseForm';

const TODAY = '2026-12-03';
const ONE_BOOK = [{ id: 4, title: 'كتاب' }];
const TWO_BOOKS = [{ id: 4, title: 'أ' }, { id: 5, title: 'ب' }];

describe('le formulaire vide et les présélections', () => {
  it('commence sans catégorie, en « مبلغ إجمالي », sur « كل الكتب », aujourd’hui', () => {
    const form = emptyForm([], TODAY);
    expect(form).toMatchObject({ id: null, kind: 'lump', category: '', bookId: null, date: TODAY });
  });

  it('« الطباعة » présélectionne l’unité par copie, et le livre quand il est seul', () => {
    expect(chooseCategory(emptyForm([], TODAY), 'printing', ONE_BOOK)).toMatchObject({ kind: 'unit', unitOf: 'copy', bookId: 4 });
    expect(chooseCategory(emptyForm([], TODAY), 'printing', TWO_BOOKS)).toMatchObject({ kind: 'unit', unitOf: 'copy', bookId: null });
  });

  it('« التغليف » présélectionne l’unité par colis, sur « كل الكتب »', () => {
    expect(chooseCategory(emptyForm([], TODAY), 'packaging', ONE_BOOK)).toMatchObject({ kind: 'unit', unitOf: 'parcel', bookId: 4 });
    expect(chooseCategory(emptyForm([], TODAY), 'packaging', TWO_BOOKS)).toMatchObject({ kind: 'unit', unitOf: 'parcel', bookId: null });
  });

  it('ne touche plus ce que l’utilisateur a choisi lui-même', () => {
    let form = chooseKind(emptyForm([], TODAY), 'lump');
    form = chooseBook(form, null);
    form = chooseCategory(form, 'printing', ONE_BOOK);
    expect(form).toMatchObject({ kind: 'lump', bookId: null });
  });

  it('quitter « الطباعة » rend le défaut (« مبلغ إجمالي », « كل الكتب ») de ce qui n’a pas été choisi', () => {
    expect(chooseCategory(chooseCategory(emptyForm([], TODAY), 'printing', ONE_BOOK), 'design', ONE_BOOK)).toMatchObject({ kind: 'lump', bookId: 4 });
    // Un seul livre : il est choisi dès l'ouverture, quelle que soit la catégorie ; plusieurs : « كل الكتب ».
    expect(emptyForm(ONE_BOOK, TODAY).bookId).toBe(4);
    expect(emptyForm(TWO_BOOKS, TODAY).bookId).toBeNull();
    // « كل الكتب » choisi à la main n'est pas repris par un changement de catégorie.
    expect(chooseCategory(chooseBook(emptyForm(ONE_BOOK, TODAY), null), 'design', ONE_BOOK).bookId).toBeNull();
    const chosen = chooseBook(chooseCategory(emptyForm([], TODAY), 'printing', ONE_BOOK), 4);
    expect(chooseCategory(chosen, 'design', ONE_BOOK)).toMatchObject({ kind: 'lump', bookId: 4 });
  });

  it('en modification, rien n’est présélectionné', () => {
    const form = formFromExpense({ id: 9, kind: 'lump', category: 'design', bookId: null, amount: 15000, date: '2026-11-02', label: null });
    expect(chooseCategory(form, 'printing', ONE_BOOK)).toMatchObject({ kind: 'lump', bookId: null, category: 'printing' });
  });
});

describe('la modification', () => {
  it('reprend une dépense à l’unité en chaînes', () => {
    const form = formFromExpense({ id: 3, kind: 'unit', category: 'printing', bookId: 4, unitPrice: 350.5, quantity: 500, unitOf: 'copy', amount: 175250, date: '2026-11-20', label: 'مطبعة' });
    expect(form).toMatchObject({ id: 3, kind: 'unit', unitPrice: '350.5', quantity: '500', unitOf: 'copy', amount: '', label: 'مطبعة' });
  });

  it('reprend une dépense globale', () => {
    const form = formFromExpense({ id: 2, kind: 'lump', category: 'تصوير', bookId: null, unitPrice: null, quantity: null, unitOf: null, amount: 8000, date: '2026-10-01', label: null });
    expect(form).toMatchObject({ kind: 'lump', amount: '8000', unitPrice: '', unitOf: 'copy', label: '', category: 'تصوير' });
  });
});

describe('le total en direct', () => {
  it('prix × quantité, arrondi au dinar', () => {
    expect(liveTotal({ kind: 'unit', unitPrice: '350', quantity: '500' })).toBe(175000);
    expect(liveTotal({ kind: 'unit', unitPrice: '12.35', quantity: '3' })).toBe(37);
    expect(liveTotal({ kind: 'unit', unitPrice: '0.5', quantity: '3' })).toBe(2);
  });

  it('lit la virgule et les chiffres arabes du téléphone', () => {
    expect(liveTotal({ kind: 'unit', unitPrice: '20,5', quantity: '١٠٠٠' })).toBe(20500);
  });

  it('null tant que c’est incomplet ou mal écrit', () => {
    expect(liveTotal({ kind: 'unit', unitPrice: '350', quantity: '' })).toBeNull();
    expect(liveTotal({ kind: 'unit', unitPrice: '3.505', quantity: '2' })).toBeNull();
    expect(liveTotal({ kind: 'lump', amount: '12.5' })).toBeNull();
    expect(liveTotal({ kind: 'lump', amount: '15000' })).toBe(15000);
  });
});

describe('la validation', () => {
  const unit = { ...chooseCategory(emptyForm([], TODAY), 'printing', ONE_BOOK), unitPrice: '350', quantity: '500' };

  it('une dépense complète passe', () => {
    expect(expenseErrors(unit, TODAY)).toEqual({});
    expect(expenseErrors({ ...emptyForm([], TODAY), category: 'design', amount: '15000' }, TODAY)).toEqual({});
  });

  it('refuse le vide, le zéro, trop de décimales, une quantité décimale', () => {
    expect(expenseErrors(emptyForm([], TODAY), TODAY)).toEqual({ category: true, amount: true });
    expect(expenseErrors({ ...unit, unitPrice: '0' }, TODAY)).toEqual({ unitPrice: true });
    expect(expenseErrors({ ...unit, unitPrice: '1.234' }, TODAY)).toEqual({ unitPrice: true });
    expect(expenseErrors({ ...unit, quantity: '2.5' }, TODAY)).toEqual({ quantity: true });
    expect(expenseErrors({ ...unit, category: '   ' }, TODAY)).toEqual({ category: true });
  });

  it('refuse une date future', () => {
    expect(expenseErrors({ ...unit, date: '2026-12-04' }, TODAY)).toEqual({ date: true });
    expect(expenseErrors({ ...unit, date: '' }, TODAY)).toEqual({ date: true });
  });
});

describe('le corps envoyé', () => {
  it('à l’unité : prix, quantité, unité — jamais de montant', () => {
    const form = { ...chooseCategory(emptyForm([], TODAY), 'printing', ONE_BOOK), unitPrice: '350,5', quantity: '500', label: '  ' };
    expect(expenseBody(form)).toEqual({ date: TODAY, category: 'printing', bookId: 4, label: null, kind: 'unit', unitPrice: 350.5, quantity: 500, unitOf: 'copy' });
  });

  it('global : le montant seul, la catégorie libre nettoyée', () => {
    const form = { ...chooseCategory(emptyForm([], TODAY), ' تصوير ', [], true), amount: '8000', label: ' المصوّر ' };
    expect(expenseBody(form)).toEqual({ date: TODAY, category: 'تصوير', bookId: null, label: 'المصوّر', kind: 'lump', amount: 8000 });
  });
});

describe('les petites aides de la page', () => {
  const expenses = [
    { id: 1, category: 'printing', bookId: 4 },
    { id: 2, category: 'design', bookId: null },
    { id: 3, category: 'printing', bookId: 5 },
  ];

  it('filtre par catégorie, par livre, ou les dépenses « كل الكتب »', () => {
    expect(filterExpenses(expenses).map((e) => e.id)).toEqual([1, 2, 3]);
    expect(filterExpenses(expenses, { category: 'printing' }).map((e) => e.id)).toEqual([1, 3]);
    expect(filterExpenses(expenses, { book: '5' }).map((e) => e.id)).toEqual([3]);
    expect(filterExpenses(expenses, { book: 'shared' }).map((e) => e.id)).toEqual([2]);
    expect(filterExpenses(expenses, { category: 'design', book: '4' })).toEqual([]);
  });

  it('nomme les catégories par défaut, garde le texte libre', () => {
    expect(categoryLabel('printing')).toBe('الطباعة');
    expect(categoryLabel('meta_ads')).toBe('الإعلانات');
    expect(categoryLabel('ads')).toBe('الإعلانات');
    expect(categoryLabel('تصوير')).toBe('تصوير');
  });

  it('propose la catégorie de la dépense modifiée même absente de la liste', () => {
    expect(categoryChoices(['printing'], 'تصوير')).toEqual(['printing', 'تصوير']);
    expect(categoryChoices(['printing'], 'printing')).toEqual(['printing']);
  });

  it("ne propose plus « الإعلانات » à l'ajout, mais la garde pour une ancienne dépense de cette catégorie", () => {
    expect(categoryChoices(['printing', 'ads', 'design'], '')).toEqual(['printing', 'design']);
    expect(categoryChoices(['printing', 'ads', 'design'], 'printing')).toEqual(['printing', 'design']);
    expect(categoryChoices(['printing', 'ads', 'design'], 'ads')).toEqual(['printing', 'ads', 'design']);
  });

  it('le jour local', () => {
    expect(todayIso(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });

  it('une partie repliée entre dans la liste, puis en sort', () => {
    expect(toggleHidden([], 'stock')).toEqual(['stock']);
    expect(toggleHidden(['kpi', 'stock'], 'stock')).toEqual(['kpi']);
  });
});

describe('qui a payé (§6decies)', () => {
  const people = [{ id: 1, name: 'المدير', side: 'owner' }, { id: 7, name: 'المسيّر', side: 'seller' }];

  it('un ajout est payé par l’utilisateur connecté ; une modification garde son payeur', () => {
    expect(emptyForm([], TODAY, 7).paidBy).toBe(7);
    expect(emptyForm([], TODAY).paidBy).toBeNull();
    expect(formFromExpense({ id: 2, kind: 'lump', category: 'design', amount: 10, date: TODAY, paidBy: { id: 1, name: 'المدير', side: 'owner' } }).paidBy).toBe(1);
    expect(formFromExpense({ id: 2, kind: 'lump', category: 'design', amount: 10, date: TODAY, paidBy: null }).paidBy).toBeNull();
  });

  it('le corps porte `paidBy` quand il est connu', () => {
    const form = { ...emptyForm([], TODAY, 7), category: 'design', amount: '500' };
    expect(expenseBody(form)).toEqual({ date: TODAY, category: 'design', bookId: null, label: null, kind: 'lump', amount: 500, paidBy: 7 });
    expect(expenseBody({ ...form, paidBy: null })).not.toHaveProperty('paidBy');
  });

  it('filtre par payeur, ou les dépenses sans payeur', () => {
    const expenses = [{ id: 1, paidBy: people[0] }, { id: 2, paidBy: people[1] }, { id: 3, paidBy: null }];
    expect(filterExpenses(expenses, { payer: '7' }).map((e) => e.id)).toEqual([2]);
    expect(filterExpenses(expenses, { payer: 'none' }).map((e) => e.id)).toEqual([3]);
    expect(filterExpenses(expenses, { payer: '' }).map((e) => e.id)).toEqual([1, 2, 3]);
  });

  it('met l’utilisateur connecté en tête des personnes', () => {
    expect(peopleMeFirst(people, 7).map((p) => p.id)).toEqual([7, 1]);
    expect(peopleMeFirst(people, 1).map((p) => p.id)).toEqual([1, 7]);
    expect(peopleMeFirst(people, null).map((p) => p.id)).toEqual([1, 7]);
  });
});
