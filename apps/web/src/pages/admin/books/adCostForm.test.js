import { describe, expect, it } from 'vitest';
import {
  adCostBody,
  adCostErrors,
  emptyAdCostForm,
  formFromAdCost,
  formatRate,
  formatUsd,
  liveAmount,
} from './adCostForm';

const TODAY = '2026-12-08';

describe('adCostForm — « تكاليف الإعلانات »', () => {
  it("préremplit le prix du dollar du dernier paiement à l'ajout, et aujourd'hui", () => {
    expect(emptyAdCostForm(245.5, TODAY)).toEqual({ id: null, usd: '', rate: '245.5', date: TODAY, note: '' });
    expect(emptyAdCostForm(null, TODAY).rate).toBe('');
    expect(emptyAdCostForm(undefined, TODAY).rate).toBe('');
  });

  it('reprend un paiement existant pour le modifier', () => {
    expect(formFromAdCost({ id: 7, date: '2026-12-01', usd: 50.25, rate: 250, amount: 12563, note: null })).toEqual({
      id: 7,
      usd: '50.25',
      rate: '250',
      date: '2026-12-01',
      note: '',
    });
  });

  it('calcule le montant en direct, arrondi au dinar', () => {
    expect(liveAmount({ usd: '50', rate: '245' })).toBe(12250);
    expect(liveAmount({ usd: '50.25', rate: '245.5' })).toBe(12336);
    // Chiffres arabes, virgule décimale, espaces.
    expect(liveAmount({ usd: '٥٠,٥', rate: ' 2 4 0 ' })).toBe(12120);
    expect(liveAmount({ usd: '', rate: '245' })).toBeNull();
    expect(liveAmount({ usd: '10', rate: '0' })).toBeNull();
    expect(liveAmount({ usd: '1.234', rate: '245' })).toBeNull();
  });

  it('refuse les champs vides, nuls, négatifs, trop grands ou mal écrits, et une date future', () => {
    const ok = { usd: '50', rate: '245', date: TODAY, note: '' };
    expect(adCostErrors(ok, TODAY)).toEqual({});
    expect(adCostErrors({ ...ok, usd: '' }, TODAY)).toEqual({ usd: true });
    expect(adCostErrors({ ...ok, usd: '0' }, TODAY)).toEqual({ usd: true });
    expect(adCostErrors({ ...ok, usd: '-5' }, TODAY)).toEqual({ usd: true });
    expect(adCostErrors({ ...ok, usd: '1000001' }, TODAY)).toEqual({ usd: true });
    expect(adCostErrors({ ...ok, rate: '0.001' }, TODAY)).toEqual({ rate: true });
    expect(adCostErrors({ ...ok, rate: '100001' }, TODAY)).toEqual({ rate: true });
    expect(adCostErrors({ ...ok, rate: 'abc' }, TODAY)).toEqual({ rate: true });
    expect(adCostErrors({ ...ok, date: '2026-12-09' }, TODAY)).toEqual({ date: true });
    expect(adCostErrors({ ...ok, date: '' }, TODAY)).toEqual({ date: true });
  });

  it('envoie des nombres, jamais le montant, et une note vide comme null', () => {
    expect(adCostBody({ usd: '٥٠,٢٥', rate: '245,5', date: TODAY, note: '  recharge ' })).toEqual({
      date: TODAY,
      usd: 50.25,
      rate: 245.5,
      note: 'recharge',
    });
    expect(adCostBody({ usd: '10', rate: '250', date: TODAY, note: '   ' }).note).toBeNull();
  });

  it('écrit les dollars à deux décimales et le prix du dollar sans zéros inutiles', () => {
    expect(formatUsd(1250.5)).toBe('1,250.50 $');
    expect(formatUsd(0)).toBe('0.00 $');
    expect(formatRate(245)).toBe('245');
    expect(formatRate(245.5)).toBe('245.5');
  });
});
