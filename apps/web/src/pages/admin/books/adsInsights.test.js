import { describe, expect, it } from 'vitest';
import { ADS_MIN, adCost, adExpectedCost, adIsSmall, adSoldCost, adTotal, adsFunnel, approx, buildAdsInsights, costPerOrder, costPerSoldBook, formatCurrency, summaryRatios } from './adsInsights';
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
    expect(r.valuePerUnit).toBe(450); // 36 000 دج de livres ÷ 80 USD
    expect(summaryRatios(summary({ spend: 0, all: tally({ liveBooksRevenue: 1000 }) })).valuePerUnit).toBeNull();
    // Moins de 10 issues connues : pas de coût par livrée.
    expect(summaryRatios({ ...s, all: { ...s.all, decided: MIN.decided - 1 } }).costPerDelivered).toBeNull();
  });

  it('formate la devise du compte avec deux décimales et marque une petite annonce', () => {
    expect(formatCurrency(1234.5, 'USD')).toBe('1,234.50 USD');
    expect(adIsSmall({ orders: ADS_MIN.adOrders - 1 })).toBe(true);
    expect(adIsSmall({ orders: ADS_MIN.adOrders })).toBe(false);
  });
});

describe('adsInsights — exact + estimé (commandes d’avant le suivi)', () => {
  const ad = { adId: '1', spend: 30, spendDzd: 7500, orders: 1, delivered: 0, estimated: { orders: 4, delivered: 2.5 } };

  it('additionne l’exact et l’estimé pour le coût par commande et la petite annonce', () => {
    expect(adTotal(ad, 'orders')).toBe(5);
    expect(adTotal({ orders: 2 }, 'orders')).toBe(2);
    expect(adCost(ad, true)).toBe(1500);
    expect(adCost(ad, false)).toBe(6);
    expect(adIsSmall({ orders: 4, estimated: { orders: ADS_MIN.adOrders - 4 } })).toBe(false);
    expect(adIsSmall({ orders: 4, estimated: { orders: ADS_MIN.adOrders - 4.5 } })).toBe(true);
  });

  it('écrit « ≈ » seulement quand une part estimée existe, une décimale si le total n’est pas entier', () => {
    expect(approx(1, 21)).toBe('≈ 22');
    expect(approx(0, 3.5)).toBe('≈ 3.5');
    expect(approx(1, 2.3)).toBe('≈ 3.3');
    expect(approx(7, 0)).toBe('7');
    expect(approx(7, undefined)).toBe('7');
  });

  it('juge la meilleure et la pire annonce sur les totaux, dans l’unité choisie', () => {
    const ads = [
      { adId: '1', adName: 'Vidéo', spend: 40, spendDzd: 10000, orders: 0, estimated: { orders: ADS_MIN.adOrders } },
      { adId: '2', adName: 'Photo', spend: 20, spendDzd: 5000, orders: 2, estimated: { orders: ADS_MIN.adOrders - 2 } },
    ];
    const inDzd = buildAdsInsights(base({ ads }), T).find((i) => i.id === 'best-worst');
    expect(inDzd.text).toContain('500 دج');
    const inUsd = buildAdsInsights(base({ ads }), T, { inDzd: false }).find((i) => i.id === 'best-worst');
    expect(inUsd.text).toContain('2.00 USD');
    expect(inUsd.text).not.toContain('دج');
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

describe('le coût par livre réellement vendu', () => {
  it('divise la dépense par les exemplaires livrés, et se tait sans livre livré', () => {
    expect(costPerSoldBook(5000, 10)).toBe(500);
    expect(costPerSoldBook(5000, 0)).toBeNull();
    expect(costPerSoldBook(null, 10)).toBeNull();
    const r = summaryRatios({ spend: 20, spendDzd: 5000, all: { orders: 26, deliveredCopies: 8 } });
    expect(r.costPerSoldBook).toBe(625);
    expect(r.costPerSoldBookCurrency).toBe(2.5);
  });

  it('par annonce : exemplaires livrés exacts + estimés, dans l’unité choisie', () => {
    const ad = { spend: 15, spendDzd: 3750, deliveredCopies: 1, estimated: { deliveredCopies: 6.5 } };
    expect(adSoldCost(ad, true)).toBe(500);
    expect(adSoldCost(ad, false)).toBe(2);
    expect(adSoldCost({ spend: 2, spendDzd: 500, deliveredCopies: 0 }, true)).toBeNull();
  });
});

describe('le coût prévu par livre (confirmées + livrées)', () => {
  it('divise la dépense par les exemplaires confirmés ou livrés', () => {
    const r = summaryRatios({ spend: 20, spendDzd: 5000, all: { orders: 26, deliveredCopies: 8, expectedCopies: 20 } });
    expect(r.costPerExpectedBook).toBe(250);
    expect(r.costPerExpectedBookCurrency).toBe(1);
    expect(summaryRatios({ spend: 20, spendDzd: 5000, all: { orders: 3, expectedCopies: 0 } }).costPerExpectedBook).toBeNull();
  });

  it('par annonce : exact + estimé', () => {
    const ad = { spend: 15, spendDzd: 3750, expectedCopies: 1, estimated: { expectedCopies: 14 } };
    expect(adExpectedCost(ad, true)).toBe(250);
    expect(adExpectedCost(ad, false)).toBe(1);
  });
});

describe('adsInsights — l’entonnoir (§6septies)', () => {
  const steps = (since) => ({ since, all: { view: 298, formSeen: 120, formTouched: 60, cta: 40, whatsapp: 3 }, meta: { view: 250 } });
  const s = (since) => summary({ impressions: 10000, linkClicks: 400, landingPageViews: 300, drafts: 7, steps: steps(since), all: tally({ orders: 20, confirmed: 15, delivered: 9 }) });

  it('met nos étapes après celles de Meta, « فتح الصفحة » en nouvelle base', () => {
    const bars = adsFunnel(s('2026-11-01'), '2026-11-05');
    expect(bars.map((b) => b.step)).toEqual(['impressions', 'linkClicks', 'landingPageViews', 'view', 'formSeen', 'formTouched', 'started', 'orders', 'confirmed', 'delivered']);
    expect(bars.map((b) => b.count)).toEqual([10000, 400, 300, 298, 120, 60, 27, 20, 15, 9]);
    const view = bars[3];
    expect(view).toMatchObject({ base: true, share: null });
    // Comptage couvrant toute la période : « كتب رقم هاتفه » est une part de « لمس أول حقل ».
    expect(bars[6]).toMatchObject({ base: false, share: 27 / 60 });
  });

  it('coupe la base avant « كتب رقم هاتفه » quand le comptage a commencé pendant la période ou jamais', () => {
    expect(adsFunnel(s('2026-11-10'), '2026-11-05')[6]).toMatchObject({ base: true, share: null });
    const none = adsFunnel(summary({ drafts: 2, all: tally({ orders: 3 }) }), '2026-11-05');
    expect(none.slice(3, 6).map((b) => b.count)).toEqual([0, 0, 0]);
    expect(none[6]).toMatchObject({ count: 5, base: true });
  });
});
