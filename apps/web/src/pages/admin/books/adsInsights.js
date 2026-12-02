/**
 * « الإعلانات » — les RATIOS et les CONCLUSIONS de la page des annonces (BOOKS_STORE.md §6sexies e),
 * tirés de la réponse de `GET /admin/book-ads`. Une seule source : l'API ne calcule aucun ratio.
 * Logique pure, testée.
 *
 * Chaque ratio rend `null` quand son dénominateur est nul ou que la dépense n'est pas connue.
 * Une conclusion n'est écrite que si l'échantillon la porte (`MIN` de la page d'analyse, `ADS_MIN`).
 */
import { formatDa } from '../../../features/books/strings';
import { MIN, funnelBars, pct, stepsCoverage } from './analysisInsights';

/** Seuils propres aux annonces — en dessous, la page ne conclut pas. */
export const ADS_MIN = {
  clicks: 100, // nuance « clics → pages chargées »
  adOrders: 10, // commandes rattachées à une annonce pour la juger
};
/** Plus d'un clic sur quatre sans page chargée : la page est lente (ou le clic accidentel). */
const LOST_CLICKS = 0.25;

const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
const ratio = (a, b) => (a === null || a === undefined || !b ? null : a / b);

/** Un montant dans la devise du compte : deux décimales et son code (« 12.50 USD »). */
export const formatCurrency = (amount, currency) =>
  `${Number(amount ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency ?? ''}`.trim();

/** La dépense ÷ les commandes (en دج ou dans la devise du compte, selon ce qu'on lui donne). */
export const costPerOrder = (spend, orders) => ratio(spend, orders);

/**
 * Le coût attendu d'une commande LIVRÉE = coût par commande ÷ taux de réussite, dit seulement à partir
 * de `MIN.decided` issues connues (« dépense ÷ livrées à ce jour » serait faux tant que des colis roulent).
 */
function costPerDelivered(cost, tally) {
  if (cost === null || !tally || (tally.decided ?? 0) < MIN.decided || !tally.successRate) return null;
  return cost / tally.successRate;
}

/** Les commandes encore vivantes (ni annulées ni retournées) et la valeur moyenne de leurs livres. */
function liveOrderValue(tally) {
  const live = (tally?.orders ?? 0) - (tally?.cancelled ?? 0) - (tally?.returned ?? 0);
  return ratio(tally?.liveBooksRevenue ?? 0, live);
}

/**
 * Le total d'un compteur d'annonce : les commandes EXACTES (son `utm_content`) plus leur part ESTIMÉE
 * des commandes d'avant le suivi (`ad.estimated`, §6sexies — fractions à une décimale).
 */
export const adTotal = (ad, key) => (ad?.[key] ?? 0) + (ad?.estimated?.[key] ?? 0);

/** Un nombre d'au plus une décimale, sans « .0 » (« 22 », « 3.5 »). */
const oneDecimal = (n) => {
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
};

/** Une cellule « exact + estimé » : « ≈ » devant dès qu'une part estimée existe, sinon le nombre exact. */
export const approx = (exact, estimated) =>
  (estimated ?? 0) > 0 ? `≈ ${oneDecimal((exact ?? 0) + estimated)}` : String(exact ?? 0);

/** Une annonce trop peu commandée pour être jugée (« عيّنة صغيرة ») — commandes exactes + estimées. */
export const adIsSmall = (ad) => adTotal(ad, 'orders') < ADS_MIN.adOrders;

/**
 * Ce que l'annonce a coûté par livre RÉELLEMENT vendu : la dépense ÷ les exemplaires des commandes
 * « مسلَّمة » à ce jour. Ce n'est pas le chiffre de Meta (qui divise par les commandes acceptées) ;
 * il baisse à mesure que les colis en route sont livrés. `null` tant qu'aucun livre n'est livré.
 */
export const costPerSoldBook = (spend, deliveredCopies) => ratio(spend, deliveredCopies);

/** Le même coût pour UNE annonce (exemplaires livrés exacts + estimés). */
export function adSoldCost(ad, inDzd) {
  return costPerSoldBook(inDzd ? ad.spendDzd ?? null : ad.spend ?? null, adTotal(ad, 'deliveredCopies'));
}

/**
 * Le coût PRÉVU par livre : la dépense ÷ les exemplaires des commandes confirmées ou livrées (sans les
 * retours ni les annulées) — `expectedCopies`. Entre le chiffre de Meta (toutes les commandes acceptées)
 * et le coût par livre déjà livré : ce que le livre coûtera si les colis confirmés arrivent tous.
 */
export function adExpectedCost(ad, inDzd) {
  return costPerSoldBook(inDzd ? ad.spendDzd ?? null : ad.spend ?? null, adTotal(ad, 'expectedCopies'));
}

/** Tous les ratios du résumé, en دج quand un taux existe, et dans la devise du compte. */
export function summaryRatios(summary) {
  const s = summary ?? {};
  const all = s.all ?? {};
  const dzd = costPerOrder(s.spendDzd ?? null, all.orders);
  const currency = costPerOrder(s.spend ?? null, all.orders);
  return {
    costPerOrder: dzd,
    costPerOrderCurrency: currency,
    costPerExpectedBook: costPerSoldBook(s.spendDzd ?? null, all.expectedCopies),
    costPerExpectedBookCurrency: costPerSoldBook(s.spend ?? null, all.expectedCopies),
    costPerSoldBook: costPerSoldBook(s.spendDzd ?? null, all.deliveredCopies),
    costPerSoldBookCurrency: costPerSoldBook(s.spend ?? null, all.deliveredCopies),
    costPerDelivered: costPerDelivered(dzd, all),
    costPerDeliveredCurrency: costPerDelivered(currency, all),
    // La valeur des livres commandés (ni annulés ni retournés) pour 100 دج d'annonce.
    valuePer100: s.spendDzd ? ((all.liveBooksRevenue ?? 0) / s.spendDzd) * 100 : null,
    // La même valeur (en دج) pour 1 unité de la devise du compte dépensée — sans taux de change.
    valuePerUnit: ratio(all.liveBooksRevenue ?? 0, s.spend),
    clickRate: ratio(s.linkClicks ?? null, s.impressions),
    landingRate: ratio(s.landingPageViews ?? null, s.linkClicks),
    orderValue: liveOrderValue(all),
  };
}

/**
 * L'entonnoir « من الظهور إلى التسليم » (§6sexies e, §6septies) : les trois étapes de META (son trafic
 * seulement), puis celles de NOTRE site (toutes sources : page ouverte, formulaire vu, premier champ
 * touché — `summary.steps.all`), puis les commandes. « فتح الصفحة » ouvre une NOUVELLE base (on ne la
 * rapporte pas aux pages chargées de Meta) ; « كتب رقم هاتفه » aussi quand nos étapes ne couvrent pas
 * toute la période (`stepsCoverage` ≠ full). Rend les lignes de `funnelBars`.
 */
export function adsFunnel(summary, from) {
  const s = summary ?? {};
  const all = s.all ?? {};
  const own = s.steps?.all ?? {};
  const covered = stepsCoverage(s.steps?.since ?? null, from) === 'full';
  return funnelBars([
    { step: 'impressions', count: s.impressions ?? 0 },
    { step: 'linkClicks', count: s.linkClicks ?? 0 },
    { step: 'landingPageViews', count: s.landingPageViews ?? 0 },
    { step: 'view', count: own.view ?? 0, newBase: true },
    { step: 'formSeen', count: own.formSeen ?? 0 },
    { step: 'formTouched', count: own.formTouched ?? 0 },
    { step: 'started', count: (s.drafts ?? 0) + (all.orders ?? 0), newBase: !covered },
    { step: 'orders', count: all.orders ?? 0 },
    { step: 'confirmed', count: all.confirmed ?? 0 },
    { step: 'delivered', count: all.delivered ?? 0 },
  ]);
}

/** Le coût par commande d'une annonce (commandes exactes + estimées), en دج ou dans la devise du compte. */
export function adCost(ad, inDzd) {
  return costPerOrder(inDzd ? ad.spendDzd ?? null : ad.spend ?? null, adTotal(ad, 'orders'));
}

/**
 * « ما الذي تقوله الأرقام » : une courte liste `{ id, tone: good|warn|info, text }`.
 * `T` = `S.admin.ads.insights`. `inDzd` : les montants des annonces en دج (le choix de la page, possible
 * seulement avec un taux) ; absent : en دج dès qu'un taux existe.
 */
export function buildAdsInsights(data, T, { inDzd } = {}) {
  if (!data) return [];
  const out = [];
  const add = (id, tone, template, values = {}) => out.push({ id, tone, text: fill(template, values) });
  const s = data.summary ?? {};
  const all = s.all ?? {};
  const currency = data.account?.currency ?? '';
  const hasRate = Boolean(data.rate) && s.spendDzd !== null && s.spendDzd !== undefined;
  const r = summaryRatios(s);
  const adsInDzd = hasRate && (inDzd ?? true);

  // 1. Sans taux, aucun montant en دج : le dire d'abord.
  if (data.configured && (s.spend ?? 0) > 0 && !data.rate) add('rate', 'warn', T.noRate, { currency });

  // 2. Ce que coûte une commande, comparé à la valeur de ses livres (en دج, dès qu'un taux existe : les
  //    livres sont vendus en دج — quel que soit le choix de la page).
  if (hasRate && all.orders >= MIN.orders && r.costPerOrder !== null && r.orderValue) {
    const values = { cost: formatDa(Math.round(r.costPerOrder)), value: formatDa(Math.round(r.orderValue)) };
    if (r.costPerDelivered !== null) {
      const share = r.costPerDelivered / r.orderValue;
      add('cost', share >= 0.5 ? 'warn' : 'info', T.costDelivered, {
        ...values, rate: pct(all.successRate), delivered: formatDa(Math.round(r.costPerDelivered)), share: pct(share),
      });
    } else {
      const share = r.costPerOrder / r.orderValue;
      add('cost', share >= 0.5 ? 'warn' : 'info', T.cost, { ...values, share: pct(share) });
    }
  }

  // 3. La meilleure et la pire annonce, quand chacune a assez de commandes.
  const judged = (data.ads ?? [])
    .filter((ad) => !adIsSmall(ad) && adCost(ad, adsInDzd) !== null)
    .sort((a, b) => adCost(a, adsInDzd) - adCost(b, adsInDzd));
  if (judged.length >= 2) {
    const [best, worst] = [judged[0], judged[judged.length - 1]];
    const show = (ad) => (adsInDzd ? formatDa(Math.round(adCost(ad, true))) : formatCurrency(adCost(ad, false), currency));
    if (adCost(best, adsInDzd) < adCost(worst, adsInDzd)) {
      add('best-worst', 'info', T.bestWorst, {
        best: best.adName ?? best.adId, bestCost: show(best), worst: worst.adName ?? worst.adId, worstCost: show(worst),
      });
    }
  }

  // 4. Des clics qui ne chargent jamais la page.
  if ((s.linkClicks ?? 0) >= ADS_MIN.clicks && r.landingRate !== null && 1 - r.landingRate > LOST_CLICKS) {
    add('slow-page', 'warn', T.slowPage, { lost: pct(1 - r.landingRate) });
  }

  // 5. Des commandes venues de Facebook sans annonce connue : les « URL parameters » manquent.
  const untagged = (data.sources ?? []).find((row) => row.kind === 'meta')?.orders ?? 0;
  if (untagged > 0) add('untagged', 'info', T.untagged, { n: untagged });

  // 6. Le jour de Meta n'est pas le jour algérien.
  if (data.configured && data.timezoneDiffers && data.account?.timezone) {
    add('timezone', 'info', T.timezone, { timezone: data.account.timezone });
  }

  return out;
}
