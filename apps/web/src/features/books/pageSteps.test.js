import { describe, expect, it } from 'vitest';
import { markStep, whatsappOrderLink } from './pageSteps';

const memory = () => {
  const map = new Map();
  return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), map };
};

describe('markStep — un pas part une fois par visite et par livre', () => {
  it('la première fois seulement', () => {
    const store = memory();
    expect(markStep('livre-a', 'view', store)).toBe(true);
    expect(markStep('livre-a', 'view', store)).toBe(false);
    expect(markStep('livre-a', 'form_seen', store)).toBe(true);
    expect(JSON.parse(store.map.get('sa.books.steps:livre-a'))).toEqual(['view', 'form_seen']);
  });

  it('un rechargement de la page (mémoire vide, stockage gardé) ne recompte pas', () => {
    const store = memory();
    store.setItem('sa.books.steps:livre-b', JSON.stringify(['form_touched']));
    expect(markStep('livre-b', 'form_touched', store)).toBe(false);
    expect(markStep('livre-b', 'cta', store)).toBe(true);
  });

  it('chaque livre a ses pas ; un pas inconnu ne part jamais', () => {
    const store = memory();
    expect(markStep('livre-c', 'whatsapp', store)).toBe(true);
    expect(markStep('livre-d', 'whatsapp', store)).toBe(true);
    expect(markStep('livre-d', 'achat', store)).toBe(false);
    expect(markStep('', 'view', store)).toBe(false);
  });

  it('sans stockage, la mémoire de la page suffit', () => {
    expect(markStep('livre-e', 'view', null)).toBe(true);
    expect(markStep('livre-e', 'view', null)).toBe(false);
  });
});

describe('whatsappOrderLink', () => {
  it('écrit le numéro au format international sans « + », avec le message', () => {
    const link = whatsappOrderLink('0555 12 34 56', 'أريد طلب كتاب «SMART»');
    expect(link.startsWith('https://wa.me/213555123456?text=')).toBe(true);
    expect(decodeURIComponent(link.split('text=')[1])).toBe('أريد طلب كتاب «SMART»');
    expect(whatsappOrderLink('+213 555 12 34 56', 'x')).toBe('https://wa.me/213555123456?text=x');
  });

  it('pas de lien sans un mobile algérien', () => {
    for (const n of [undefined, '', '021 23 45 67', '12345']) expect(whatsappOrderLink(n, 'x')).toBeNull();
  });
});
