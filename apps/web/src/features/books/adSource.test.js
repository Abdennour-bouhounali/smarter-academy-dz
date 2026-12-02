import { describe, expect, it } from 'vitest';
import { captureAdSource, readAdSource } from './adSource';

const memory = () => {
  const map = new Map();
  return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), map };
};
const DAY = 24 * 60 * 60 * 1000;
const T0 = Date.UTC(2026, 11, 2, 10);

describe('adSource', () => {
  it('garde les utm et la PRÉSENCE de fbclid, jamais sa valeur', () => {
    const store = memory();
    captureAdSource('?utm_source=facebook&utm_medium=paid&utm_campaign=120&utm_term=121&utm_content=122&fbclid=SECRET', T0, store);
    expect(readAdSource(T0 + DAY, store)).toEqual({
      utmSource: 'facebook', utmMedium: 'paid', utmCampaign: '120', utmTerm: '121', utmContent: '122', metaClick: true,
    });
    expect([...store.map.values()].join('')).not.toContain('SECRET');
  });

  it('fbclid seul suffit ; une adresse sans paramètre ne touche pas à ce qui est gardé', () => {
    const store = memory();
    captureAdSource('?fbclid=x', T0, store);
    expect(readAdSource(T0, store)).toMatchObject({ utmSource: null, metaClick: true });
    expect(captureAdSource('?page=2', T0 + 1000, store)).toBeNull();
    expect(readAdSource(T0 + 2000, store)).toMatchObject({ metaClick: true });
  });

  it('le dernier clic remplace le précédent', () => {
    const store = memory();
    captureAdSource('?utm_source=facebook&utm_content=1&fbclid=a', T0, store);
    captureAdSource('?utm_source=newsletter', T0 + DAY, store);
    expect(readAdSource(T0 + DAY, store)).toEqual({
      utmSource: 'newsletter', utmMedium: null, utmCampaign: null, utmTerm: null, utmContent: null, metaClick: false,
    });
  });

  it('coupe à 100 caractères, enlève les espaces, oublie après 7 jours', () => {
    const store = memory();
    captureAdSource(`?utm_source=%20%20fb%20&utm_campaign=${'x'.repeat(150)}`, T0, store);
    const read = readAdSource(T0 + 7 * DAY, store);
    expect(read.utmSource).toBe('fb');
    expect(read.utmCampaign).toHaveLength(100);
    expect(readAdSource(T0 + 7 * DAY + 1, store)).toBeNull();
  });

  it('rien de gardé, illisible ou stockage refusé : null, sans erreur', () => {
    expect(readAdSource(T0, memory())).toBeNull();
    const broken = memory();
    broken.setItem('sa.books.adSource', '{not json');
    expect(readAdSource(T0, broken)).toBeNull();
    const refusing = { getItem: () => { throw new Error('private'); }, setItem: () => { throw new Error('quota'); } };
    expect(() => captureAdSource('?utm_source=fb', T0, refusing)).not.toThrow();
    expect(readAdSource(T0, refusing)).toBeNull();
    expect(readAdSource(T0, null)).toBeNull();
  });
});
