import { describe, expect, it } from 'vitest';
import { availableModes, communeOptions, matchCommune, pickStopdesk, resolveMode, sameName, sortStopdesks, wilayaOptions } from './places';

const alger = { id: 16, name: 'Alger', home: true, desk: true, delivery: { home: 500, desk: 300 } };
const deskOnly = { id: 33, name: 'Illizi', home: false, desk: true, delivery: { home: null, desk: 900 } };
const none = { id: 50, name: 'Bordj Badji Mokhtar', home: false, desk: false, delivery: { home: null, desk: null } };
const desks = [
  { code: '16L', name: 'Alger - Draria', commune: 'Draria', address: 'Draria Boudjemaa Temime Al Ansar.', map: 'https://maps.example/1' },
  { code: '16A', name: 'Alger - Bab Ezzouar', commune: 'Bab Ezzouar', address: 'Cité 5 Juillet', map: 'https://maps.example/2' },
  { code: '16B', name: 'Alger - Bab Ezzouar 2', commune: 'Bab-Ezzouar', address: 'Rue X', map: 'https://maps.example/3' },
];

describe('sameName', () => {
  it('ignores case, accents, hyphens and spaces — never an empty name', () => {
    expect(sameName('Sétif', 'SETIF')).toBe(true);
    expect(sameName(' Bab-Ezzouar ', 'bab ezzouar')).toBe(true);
    expect(sameName('Bab El Oued', 'Bab Ezzouar')).toBe(false);
    expect(sameName('', '')).toBe(false);
    expect(sameName(null, undefined)).toBe(false);
  });
});

describe('availableModes / resolveMode', () => {
  it('follows what the carrier serves in the wilaya', () => {
    expect(availableModes(null)).toEqual({ home: true, desk: true });
    expect(availableModes(alger)).toEqual({ home: true, desk: true });
    expect(availableModes(deskOnly)).toEqual({ home: false, desk: true });
    expect(availableModes(none)).toEqual({ home: false, desk: false });
  });

  it('turns the desk off once the list of desks is loaded and empty', () => {
    expect(availableModes(alger, { communes: [], stopdesks: [] })).toEqual({ home: true, desk: false });
    expect(availableModes(alger, { communes: [], stopdesks: desks })).toEqual({ home: true, desk: true });
  });

  it('keeps the chosen mode when served, switches to the other, or gives null', () => {
    expect(resolveMode('desk', { home: true, desk: true })).toBe('desk');
    expect(resolveMode('home', { home: false, desk: true })).toBe('desk');
    expect(resolveMode('desk', { home: true, desk: false })).toBe('home');
    expect(resolveMode('home', { home: false, desk: false })).toBeNull();
  });
});

describe('sortStopdesks / pickStopdesk', () => {
  it('puts the desks of the customer’s commune first, accents and hyphens ignored', () => {
    expect(sortStopdesks(desks, 'Bab Ezzouar').map((d) => d.code)).toEqual(['16A', '16B', '16L']);
    expect(sortStopdesks(desks, '').map((d) => d.code)).toEqual(['16L', '16A', '16B']);
    expect(sortStopdesks(undefined, 'x')).toEqual([]);
  });

  it('preselects the only desk, keeps a chosen desk of the list, else nothing', () => {
    expect(pickStopdesk('', [desks[0]])).toBe('16L');
    expect(pickStopdesk('16A', desks)).toBe('16A');
    expect(pickStopdesk('99Z', desks)).toBe('');
    expect(pickStopdesk('99Z', [desks[0]])).toBe('16L');
    expect(pickStopdesk('', desks)).toBe('');
    expect(pickStopdesk('', [])).toBe('');
  });
});

describe('matchCommune', () => {
  const communes = [{ name: 'Alger Centre' }, { name: 'Bab-Ezzouar' }, { name: 'Setif' }];
  it('finds the carrier name equal to the order’s commune, accents insensitive', () => {
    expect(matchCommune('Bab Ezzouar', communes)).toBe('Bab-Ezzouar');
    expect(matchCommune('Sétif', communes)).toBe('Setif');
    expect(matchCommune('  alger centre ', communes)).toBe('Alger Centre');
  });
  it('never guesses: an Arabic commune of an old order, or nothing, finds nothing', () => {
    expect(matchCommune('باب الزوار', communes)).toBe('');
    expect(matchCommune('Bab', communes)).toBe('');
    expect(matchCommune('', communes)).toBe('');
    expect(matchCommune('Setif', undefined)).toBe('');
  });
});

describe('options', () => {
  it('shows a commune not delivered at home as disabled, every commune at the desk', () => {
    const communes = [{ name: 'Bab Ezzouar', deliverable: true }, { name: 'Rais Hamidou', deliverable: false }];
    expect(communeOptions(communes, 'home', 'hint')).toEqual([
      { value: 'Bab Ezzouar', label: 'Bab Ezzouar', terms: ['Bab Ezzouar'] },
      { value: 'Rais Hamidou', label: 'Rais Hamidou', terms: ['Rais Hamidou'], disabled: true, hint: 'hint' },
    ]);
    expect(communeOptions(communes, 'desk', 'hint').some((o) => o.disabled)).toBe(false);
  });

  it('names a wilaya by the carrier’s name, its number as the code', () => {
    expect(wilayaOptions([alger])).toEqual([{ value: 16, label: 'Alger', code: 16, terms: ['Alger'] }]);
  });
});
