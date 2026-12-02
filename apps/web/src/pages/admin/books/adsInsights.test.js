import { describe, expect, it } from 'vitest';
import { ADS_MIN, adIsSmall, buildAdsInsights, costPerOrder, formatCurrency, summaryRatios } from './adsInsights';
import { MIN } from './analysisInsights';
import { S } from '../../../features/books/strings';

const T = S.admin.ads.insights;
const tally = (over) => ({ orders: 0, cancelled: 0, returned: 0, delivered: 0, decided: 0, successRate: null, liveBooksRevenue: 0, ...over });
const summary = (over) => ({ spend: 0, spendDzd: 0, impressions: 0, linkClicks: 0, landingPageViews: 0, drafts: 0, all: tally(), meta: tally(), ...over });
const base = (over) => ({
  configured: true, account: { currency: 'USD', timezone: 'Africa/Algiers' }, timezoneDiffers: false,
  rate: { rate: 250, effectiveFrom: '2026-11-01' }, summary: summary(), ads: [], sources: [], ...over,
});
const ids = (data) => buildAdsInsights(data, T).map((i) => i.id);

describe('adsInsights — les ratios', () => {
  it('rend null quand le dénominateur est nul ou la dépense inconnue', () => {
    expect(costPerOrder(1000, 0)).toBeNull();
    expect(costPerOrder(null, 4)).toBeNull();
    expect(costPerOrder(1000, 4)).toBe(250);
    const r = summaryRatios(summary({ spend: 10, spendDzd: null, all: tally({ orders: 0 }) }));
    expect(r).toMatchObject({ costPerOrder: null, costPerOrderCurrency: null, valuePer100: null, clickRate: null, landingRate: null });
  });

  it('calcule coût par commande, coût par livrée attendu (à partir de 10 issues), valeur pour 100 دج, clics', () => {
    const s = summary({
      spend: 80, spendDzd: 20000, impressions: 10000, linkClicks: 200, landingPageViews: 150,
      all: tally({ orders: 40, cancelled: 4, returned: 6, delivered: 20, decided: 30, successRate: 0.5, liveBooksRevenue: 36000 }),
    });
    const r = summaryRatios(s);
    expect(r.costPerOrder).toBe(500);
    expect(r.costPerOrderCurrency).toBe(2);
    expect(r.costPerDelivered).toBe(1000);
    expect(r.valuePer100).toBe(180);
    expect(r.clickRate).toBe(0.02);
    expect(r.landingRate).toBe(0.75);
    expect(r.orderValue).toBe(1200); // 36 000 ÷ (40 − 4 − 6)
    // Moins de 10 issues connues : pas de coût par livrée.
    expect(summaryRatios({ ...s, all: { ...s.all, decided: MIN.decided - 1 } }).costPerDelivered).toBeNull();
  });

  it('formate la devise du compte avec deux décimales et marque une petite annonce', () => {
    expect(formatCurrency(1234.5, 'USD')).toBe('1,234.50 USD');
    expect(adIsSmall({ orders: ADS_MIN.adOrders - 1 })).toBe(true);
    expect(adIsSmall({ orders: ADS_MIN.adOrders })).toBe(false);
  });
});

describe('adsInsights — les conclusions', () => {
  it('se tait sur une période presque vide', () => {
    expect(ids(base({ summary: summary({ spend: 5, spendDzd: 1250, all: tally({ orders: 3 }) }) }))).toEqual([]);
  });

  it('compare le coût d’une commande livrée à la valeur de ses livres', () => {
    const data = base({
      summary: summary({ spend: 80, spendDzd: 20000, all: tally({ orders: 40, delivered: 20, decided: 30, successRate: 0.5, cancelled: 4, returned: 6, liveBooksRevenue: 36000 }) }),
    });
    const [cost] = buildAdsInsights(data, T);
    expect(cost.id).toBe('cost');
    expect(cost.tone).toBe('warn'); // 1 000 دج pour 1 200 دج de livres
    expect(cost.text).toContain('1,000 دج');
    expect(cost.text).not.toMatch(/\{\w+\}/);
  });

  it('sans taux : demande le taux et ne parle pas de دج', () => {
    const data = base({ rate: null, summary: summary({ spend: 80, spendDzd: null, all: tally({ orders: 40, liveBooksRevenue: 40000 }) }) });
    expect(ids(data)).toEqual(['rate']);
    expect(buildAdsInsights(data, T)[0].text).toContain('USD');
  });

  it('nomme la meilleure et la pire annonce quand chacune a assez de commandes', () => {
    const ad = (over) => ({ adId: '1', adName: 'A', spend: 10, spendDzd: 2500, orders: ADS_MIN.adOrders, ...over });
    const ads = [ad({ adName: 'Vidéo', spendDzd: 5000 }), ad({ adId: '2', adName: 'Photo', spendDzd: 2000 }), ad({ adId: '3', adName: 'Petite', spendDzd: 100, orders: 2 })];
    const item = buildAdsInsights(base({ ads }), T).find((i) => i.id === 'best-worst');
    expect(item.text).toContain('Photo');
    expect(item.text).toContain('Vidéo');
    expect(item.text).not.toContain('Petite');
    expect(ids(base({ ads: [ads[0], ads[2]] }))).not.toContain('best-worst');
  });

  it('signale les clics perdus, les commandes Facebook sans annonce, le fuseau du compte', () => {
    const data = base({
      timezoneDiffers: true,
      account: { currency: 'USD', timezone: 'America/Los_Angeles' },
      summary: summary({ linkClicks: 200, landingPageViews: 120 }),
      sources: [{ kind: 'meta', orders: 4 }, { kind: 'ad', orders: 9 }],
    });
    expect(ids(data)).toEqual(['slow-page', 'untagged', 'timezone']);
    expect(buildAdsInsights(data, T)[0].text).toContain('40%');
    // 30 clics : trop peu pour parler de la page.
    expect(ids({ ...data, summary: summary({ linkClicks: 30, landingPageViews: 10 }) })).not.toContain('slow-page');
  });
});
