import { describe, expect, it } from 'vitest';
import { filterOptions, normalizeSearch } from './dzSearch';

const W = [
  { code: 1, terms: ['أدرار', 'Adrar'] },
  { code: 6, terms: ['بجاية', 'Béjaïa'] },
  { code: 10, terms: ['البويرة', 'Bouira'] },
  { code: 16, terms: ['الجزائر', 'Alger'] },
  { code: 31, terms: ['وهران', 'Oran'] },
];

describe('normalizeSearch', () => {
  it('folds Arabic spelling variants and Arabic-Indic digits', () => {
    expect(normalizeSearch('أدرار')).toBe(normalizeSearch('ادرار'));
    expect(normalizeSearch('البويرة')).toBe('البويره');
    expect(normalizeSearch('١٦')).toBe('16');
    expect(normalizeSearch('Béjaïa')).toBe('bejaia');
  });
});

describe('filterOptions', () => {
  it('finds a wilaya by its number, the exact code first', () => {
    expect(filterOptions(W, '1').map((o) => o.code)).toEqual([1, 10, 16]);
    expect(filterOptions(W, '16').map((o) => o.code)).toEqual([16]);
    expect(filterOptions(W, '١٦').map((o) => o.code)).toEqual([16]);
  });

  it('finds a wilaya by its Arabic name, with or without the article', () => {
    expect(filterOptions(W, 'جزائر').map((o) => o.code)).toEqual([16]);
    expect(filterOptions(W, 'ادرار').map((o) => o.code)).toEqual([1]);
    expect(filterOptions(W, 'بويره').map((o) => o.code)).toEqual([10]);
  });

  it('finds a wilaya by its Latin name too', () => {
    expect(filterOptions(W, 'oran').map((o) => o.code)).toEqual([31]);
    expect(filterOptions(W, 'bejaia').map((o) => o.code)).toEqual([6]);
  });

  it('returns everything for an empty query', () => {
    expect(filterOptions(W, '  ')).toBe(W);
  });
});

describe('filterOptions on the carrier names', () => {
  // The carrier's French names (BOOKS_STORE.md §4, 2026-12-02): found without accents, case or hyphens.
  const C = ['Bab Ezzouar', 'Bab El Oued', 'Béni Messous', 'El Harrach'].map((name) => ({ terms: [name] }));

  it('finds a commune by the start of any word, accents and case ignored', () => {
    expect(filterOptions(C, 'ezzou').map((o) => o.terms[0])).toEqual(['Bab Ezzouar']);
    expect(filterOptions(C, 'beni').map((o) => o.terms[0])).toEqual(['Béni Messous']);
    expect(filterOptions(C, 'BAB').map((o) => o.terms[0])).toEqual(['Bab Ezzouar', 'Bab El Oued']);
    expect(filterOptions(C, 'el-harrach').map((o) => o.terms[0])).toEqual(['El Harrach']);
  });
});
