import { describe, expect, it } from 'vitest';
import {
  autoPercent, channelChoices, channelLabel, chooseChannel, chooseCollector, choosePercentMode, emptyForm,
  formFromSale, liveTotal, saleBody, saleErrors,
} from './directSaleForm';

const TODAY = '2026-12-03';
const ONE_BOOK = [{ id: 4, title: 'كتاب', price: 1800 }];
const TWO_BOOKS = [{ id: 4, title: 'أ', price: 1800 }, { id: 5, title: 'ب', price: 1500 }];
const RULE = { capitalPercent: 65, sellerPercent: 40, wholesalePercent: 50, wholesaleAbove: 80 };

describe('le formulaire vide et les présélections', () => {
  it('le seul livre, aujourd’hui, part automatique, l’argent chez l’utilisateur — et AUCUN prix repris de la boutique', () => {
    expect(emptyForm(ONE_BOOK, 7, TODAY)).toMatchObject({
      id: null, bookId: 4, unitPrice: '', quantity: '', channel: '', date: TODAY, percentMode: 'auto', collectedBy: 7,
    });
  });

  it('plusieurs livres : aucun choisi, aucun prix', () => {
    expect(emptyForm(TWO_BOOKS, 7, TODAY)).toMatchObject({ bookId: null, unitPrice: '' });
  });
});

describe('la modification', () => {
  it('reprend une vente partagée avec un % convenu', () => {
    const form = formFromSale({
      id: 3, date: '2026-11-20', bookId: 4, quantity: 12, unitPrice: 1800, channel: 'library', note: 'مكتبة البلدية',
      agreedPercent: 30, sellerPercent: 30, collectedBy: { id: 2, name: 'سمير', side: 'seller' },
    });
    expect(form).toMatchObject({ id: 3, quantity: '12', unitPrice: '1800', channel: 'library', note: 'مكتبة البلدية', percentMode: 'agreed', sellerPercent: '30', collectedBy: 2 });
  });

  it('reprend une vente en règle automatique, sans encaisseur', () => {
    const form = formFromSale({ id: 2, date: '2026-10-01', bookId: 4, quantity: 1, unitPrice: 1800, channel: 'معرض الكتاب', note: null, agreedPercent: null });
    expect(form).toMatchObject({ percentMode: 'auto', sellerPercent: '', collectedBy: null, note: '', channel: 'معرض الكتاب' });
  });
});

describe('le total et la règle automatique', () => {
  it('quantité × prix, chiffres arabes et séparateurs lus', () => {
    expect(liveTotal({ quantity: '12', unitPrice: '1800' })).toBe(21600);
    expect(liveTotal({ quantity: '١٢', unitPrice: '1,800' })).toBe(21600);
    expect(liveTotal({ quantity: '', unitPrice: '1800' })).toBeNull();
    expect(liveTotal({ quantity: '2.5', unitPrice: '1800' })).toBeNull();
    expect(liveTotal({ quantity: '0', unitPrice: '1800' })).toBeNull();
  });

  it('au-delà du seuil la part « جملة », sinon la part directe', () => {
    expect(autoPercent('12', RULE)).toEqual({ percent: 40, wholesale: false });
    expect(autoPercent('80', RULE)).toEqual({ percent: 40, wholesale: false });
    expect(autoPercent('81', RULE)).toEqual({ percent: 50, wholesale: true });
    expect(autoPercent('', RULE)).toEqual({ percent: 40, wholesale: false });
    expect(autoPercent('81', null)).toBeNull();
  });
});

describe('une commande d’abord, vendue ensuite', () => {
  it('un ajout s’ouvre en commande', () => {
    expect(emptyForm(ONE_BOOK, 7, TODAY).status).toBe('pending');
  });

  it('une commande modifiée propose l’utilisateur comme encaisseur ; une vente garde le sien', () => {
    const row = { id: 1, bookId: 4, quantity: 2, unitPrice: 1500, channel: 'hand', date: TODAY, note: null, agreedPercent: null };
    expect(formFromSale({ ...row, status: 'pending', collectedBy: null }, 7)).toMatchObject({ status: 'pending', collectedBy: 7 });
    expect(formFromSale({ ...row, status: 'sold', collectedBy: { id: 2 } }, 7)).toMatchObject({ status: 'sold', collectedBy: 2 });
  });
});

describe('la validation', () => {
  const ok = { ...chooseChannel(emptyForm(ONE_BOOK, 7, TODAY), 'hand'), quantity: '3', unitPrice: '1800', buyerName: 'مكتبة النور' };

  it('une vente complète passe, dans les deux portées', () => {
    expect(saleErrors(ok, 'shared', TODAY)).toEqual({});
    expect(saleErrors({ ...ok, collectedBy: null }, 'personal', TODAY)).toEqual({});
  });

  it('refuse le vide, le zéro, un prix décimal, une façon trop longue', () => {
    expect(saleErrors(emptyForm(TWO_BOOKS, 7, TODAY), 'personal', TODAY)).toEqual({ bookId: true, quantity: true, unitPrice: true, channel: true, buyerName: true });
    expect(saleErrors({ ...ok, quantity: '0' }, 'personal', TODAY)).toEqual({ quantity: true });
    expect(saleErrors({ ...ok, unitPrice: '1800.5' }, 'personal', TODAY)).toEqual({ unitPrice: true });
    expect(saleErrors({ ...ok, channel: '   ' }, 'personal', TODAY)).toEqual({ channel: true });
    expect(saleErrors({ ...ok, channel: 'x'.repeat(61) }, 'personal', TODAY)).toEqual({ channel: true });
  });

  it('l’acheteur : un nom toujours ; le téléphone facultatif, mais un numéro s’il est rempli', () => {
    expect(saleErrors({ ...ok, buyerName: '  ' }, 'personal', TODAY)).toEqual({ buyerName: true });
    expect(saleErrors({ ...ok, buyerPhone: '' }, 'personal', TODAY)).toEqual({});
    expect(saleErrors({ ...ok, buyerPhone: '+213 555 12 34 56' }, 'personal', TODAY)).toEqual({});
    expect(saleErrors({ ...ok, buyerPhone: 'abc' }, 'personal', TODAY)).toEqual({ buyerPhone: true });
    expect(saleErrors({ ...ok, buyerPhone: '123' }, 'personal', TODAY)).toEqual({ buyerPhone: true });
    expect(saleBody({ ...ok, buyerPhone: '  ' }, 'personal').buyerPhone).toBeNull();
  });

  it('refuse une date future', () => {
    expect(saleErrors({ ...ok, date: '2026-12-04' }, 'personal', TODAY)).toEqual({ date: true });
  });

  it('en partagé : un % convenu entre 0 et 100, et un encaisseur', () => {
    const agreed = choosePercentMode(ok, 'agreed');
    expect(saleErrors(agreed, 'shared', TODAY)).toEqual({ sellerPercent: true });
    expect(saleErrors({ ...agreed, sellerPercent: '0' }, 'shared', TODAY)).toEqual({});
    expect(saleErrors({ ...agreed, sellerPercent: '101' }, 'shared', TODAY)).toEqual({ sellerPercent: true });
    // Une commande n'a pas encore d'encaisseur ; une vente en demande un.
    expect(saleErrors(chooseCollector(ok, null), 'shared', TODAY)).toEqual({});
    expect(saleErrors({ ...chooseCollector(ok, null), status: 'sold' }, 'shared', TODAY)).toEqual({ collectedBy: true });
  });
});

describe('le corps envoyé', () => {
  const form = { ...chooseChannel(emptyForm(ONE_BOOK, 7, TODAY), '  سوق الحيّ ', true), quantity: '١٢', unitPrice: '1800', buyerName: ' مكتبة النور ', buyerPhone: ' ٠٥٥٥ 12 34 56 ', note: '  ' };

  it('personnel : ni part du vendeur ni encaisseur', () => {
    expect(saleBody(form, 'personal')).toEqual({ date: TODAY, status: 'pending', bookId: 4, quantity: 12, unitPrice: 1800, channel: 'سوق الحيّ', buyerName: 'مكتبة النور', buyerPhone: '0555123456', note: null });
  });

  it('partagé automatique : sellerPercent null ; l’encaisseur seulement une fois vendue', () => {
    expect(saleBody(form, 'shared')).toMatchObject({ status: 'pending', sellerPercent: null, collectedBy: null });
    expect(saleBody({ ...form, status: 'sold' }, 'shared')).toMatchObject({ status: 'sold', collectedBy: 7 });
  });

  it('partagé convenu : le % en nombre', () => {
    const agreed = { ...choosePercentMode(form, 'agreed'), sellerPercent: '٣٠', note: ' دفعة أولى ' };
    expect(saleBody({ ...agreed, status: 'sold' }, 'shared')).toMatchObject({ sellerPercent: 30, collectedBy: 7, note: 'دفعة أولى' });
  });
});

describe('les petites aides', () => {
  it('nomme les façons par défaut, garde le texte libre', () => {
    expect(channelLabel('hand')).toBe('يدًا بيد');
    expect(channelLabel('bookshop')).toBe('مكتبة (بائع كتب)');
    expect(channelLabel('معرض الجامعة')).toBe('معرض الجامعة');
  });

  it('propose la façon de la vente modifiée même absente de la liste', () => {
    expect(channelChoices(['hand'], 'جامعة')).toEqual(['hand', 'جامعة']);
    expect(channelChoices(['hand'], 'hand')).toEqual(['hand']);
  });
});
