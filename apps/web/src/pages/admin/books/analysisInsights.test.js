import { describe, it, expect } from 'vitest';
import { bestHourWindow, bestPrices, buildInsights, funnelBars, MIN, pct, stepsCoverage, wilayaName } from './analysisInsights';
import { S } from '../../../features/books/strings';

const T = { ...S.admin.analysis.insights, dayNames: S.admin.analysis.weekdays.names };
const price = (over) => ({ bookId: 1, bookTitle: 'SMART', price: 1000, orders: 30, days: 10, expectedBooksRevenuePerDay: 3000, ...over });
const summary = (over) => ({ orders: 0, delivered: 0, returned: 0, cancelled: 0, decided: 0, successRate: null, returnRate: null, drafts: 0, ...over });
const base = (over) => ({ days: 30, summary: summary(), prices: [], wilayas: [], weekdays: [], hours: [], modes: [], quantities: [], calls: {}, ...over });
const ids = (data) => buildInsights(data, T, S.admin.deliveryModes).map((i) => i.id);

describe('analysisInsights', () => {
  it('formate un taux et le nom arabe d’une wilaya', () => {
    expect(pct(0.256)).toBe('26%');
    expect(pct(null)).toBe('—');
    expect(wilayaName('وهران - Oran')).toBe('وهران');
  });

  it('compare deux prix par la recette de livres par jour, et dit quand l’échantillon est trop petit', () => {
    const solid = [price(), price({ price: 1200, expectedBooksRevenuePerDay: 3400 })];
    expect(bestPrices(solid)[0]).toMatchObject({ best: { price: 1200 }, other: { price: 1000 }, reliable: true });
    const text = buildInsights(base({ prices: solid }), T)[0];
    expect(text.tone).toBe('good');
    expect(text.text).toContain('1,200');
    expect(text.text).not.toMatch(/\{\w+\}/);

    const weak = [price(), price({ price: 1200, orders: MIN.priceOrders - 1, expectedBooksRevenuePerDay: 9000 })];
    expect(bestPrices(weak)[0].reliable).toBe(false);
    expect(buildInsights(base({ prices: weak }), T)[0].tone).toBe('info');
    // Un seul prix, ou un prix sans commande : rien à comparer.
    expect(bestPrices([price(), price({ price: 1200, orders: 0 })])).toEqual([]);
  });

  it('ne conclut rien sur une période presque vide', () => {
    expect(ids(base({ summary: summary({ orders: 3, delivered: 1, decided: 1, successRate: 1 }) }))).toEqual([]);
  });

  it('signale les retours, les wilayas à risque, les appels et les formulaires en attente', () => {
    const data = base({
      summary: summary({ orders: 40, delivered: 15, returned: 5, decided: 22, successRate: 0.68, returnRate: 0.25, drafts: 6 }),
      wilayas: [
        { wilaya: 'الجزائر - Alger', delivered: 9, returned: 1, returnRate: 0.1, share: 0.5 },
        { wilaya: 'ورقلة - Ouargla', delivered: 3, returned: 3, returnRate: 0.5, share: 0.2 },
        { wilaya: 'أدرار - Adrar', delivered: 1, returned: 1, returnRate: 0.5, share: 0.05 },
      ],
      calls: { new: 2, no_answer: 2 },
      quantities: [{ quantity: '1', orders: 38 }, { quantity: '2', orders: 2 }],
      hours: Array.from({ length: 24 }, (_, hour) => ({ hour, orders: hour === 21 ? 20 : 0 })),
    });
    const list = buildInsights(data, T);
    expect(list.map((i) => i.id)).toEqual(['returns', 'risky', 'to-call', 'drafts', 'hours', 'bundle']);
    const risky = list.find((i) => i.id === 'risky').text;
    expect(risky).toContain('ورقلة');
    expect(risky).not.toContain('أدرار'); // deux colis : trop peu pour juger
    expect(list.find((i) => i.id === 'bundle').text).toBe(T.bundleLow.replace('{share}', '5%'));
  });

  it('trouve la fenêtre de trois heures la plus chargée, même à cheval sur minuit', () => {
    const hours = Array.from({ length: 24 }, (_, hour) => ({ hour, orders: [23, 0].includes(hour) ? 5 : 0 }));
    expect(bestHourWindow(hours)).toMatchObject({ orders: 10 });
    expect([22, 23]).toContain(bestHourWindow(hours).from);
  });

  it('compare domicile et bureau quand les deux ont assez de colis', () => {
    const modes = [
      { mode: 'home', delivered: 6, returned: 4, returnRate: 0.4 },
      { mode: 'desk', delivered: 9, returned: 1, returnRate: 0.1 },
    ];
    const list = buildInsights(base({ modes }), T, S.admin.deliveryModes);
    expect(list.map((i) => i.id)).toEqual(['mode']);
    expect(list[0].text).toContain(S.admin.deliveryModes.desk);
  });
});

describe('analysisInsights — l’entonnoir et les étapes de notre site (§6septies)', () => {
  it('dit si le comptage couvre la période', () => {
    expect(stepsCoverage(null, '2026-11-01')).toBe('none');
    expect(stepsCoverage('2026-12-02', '2026-11-03')).toBe('partial');
    expect(stepsCoverage('2026-12-02', '2026-12-02')).toBe('partial'); // le premier jour n'est compté qu'en partie
    expect(stepsCoverage('2026-12-02', '2026-12-03')).toBe('full');
  });

  it('rapporte chaque barre à la précédente, sauf la première et une nouvelle base', () => {
    const bars = funnelBars([
      { step: 'a', count: 200 },
      { step: 'b', count: 50 },
      { step: 'c', count: 300, newBase: true },
      { step: 'd', count: 0 },
      { step: 'e', count: 7 },
    ]);
    expect(bars.map((b) => b.base)).toEqual([true, false, true, false, false]);
    expect(bars.map((b) => b.share)).toEqual([null, 0.25, null, 0, null]); // après 0 : pas de pourcentage
    expect(bars.map((b) => b.previous)).toEqual([null, 200, null, 300, 0]);
    expect(bars.map((b) => b.top)).toEqual([200, 200, 300, 300, 300]);
  });
});
