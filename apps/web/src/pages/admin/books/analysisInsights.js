/**
 * « ما الذي تقوله الأرقام » — les CONCLUSIONS de la page d'analyse (BOOKS_STORE.md §6quinquies),
 * tirées de la réponse de `GET /admin/book-analytics`. Logique pure, testée.
 *
 * Une conclusion n'est écrite que si l'échantillon la porte (seuils ci-dessous) ; sous le seuil,
 * soit elle se tait, soit elle dit « pas encore fiable » — jamais un conseil sur trois commandes.
 * Chaque conclusion : { id, tone: 'good' | 'warn' | 'info', text }.
 */

/** Seuils d'échantillon — en dessous, la page ne conclut pas. */
export const MIN = {
  priceOrders: 20, // commandes par prix pour comparer deux prix
  priceDays: 5, // jours de vente par prix
  decided: 10, // commandes à l'issue connue pour un taux global
  wilayaParcels: 5, // colis arrivés ou revenus pour juger une wilaya ou un mode
  orders: 20, // commandes pour parler des jours, des heures, des quantités
  drafts: 5,
  toCall: 3,
};

export const pct = (rate) => (rate === null || rate === undefined ? '—' : `${Math.round(rate * 100)}%`);
const money = (n) => Number(n ?? 0).toLocaleString('en-US');
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));

/** Le nom arabe d'une wilaya depuis son libellé « وهران - Oran ». */
export const wilayaName = (label, fallback = '—') => (label ? String(label).split(' - ')[0] : fallback);

/** Un prix est comparable s'il a assez de commandes ET assez de jours. */
export const priceIsReliable = (row) => row.orders >= MIN.priceOrders && row.days >= MIN.priceDays;

/** Par livre : le meilleur prix (recette de livres attendue par jour) parmi ceux qui ont vendu. */
export function bestPrices(prices) {
  const byBook = new Map();
  for (const row of prices ?? []) {
    if (row.orders === 0) continue;
    byBook.set(row.bookId, [...(byBook.get(row.bookId) ?? []), row]);
  }
  const out = [];
  for (const rows of byBook.values()) {
    if (rows.length < 2) continue;
    const sorted = [...rows].sort((a, b) => b.expectedBooksRevenuePerDay - a.expectedBooksRevenuePerDay);
    out.push({ best: sorted[0], other: sorted[1], reliable: priceIsReliable(sorted[0]) && priceIsReliable(sorted[1]) });
  }
  return out;
}

/**
 * Le comptage des étapes de NOTRE site (page ouverte, formulaire vu / touché — §6septies) couvre-t-il
 * la période ? `none` : jamais commencé (`since` null) ; `partial` : commencé le premier jour de la
 * période ou après (ce premier jour n'est compté qu'en partie) — ces étapes couvrent alors moins de
 * jours que les commandes ; `full` sinon.
 */
export function stepsCoverage(since, from) {
  if (!since) return 'none';
  return from && since < from ? 'full' : 'partial';
}

/**
 * Un entonnoir en barres. `rows` : `[{ step, count, newBase? }]`. Chaque étape est rapportée à la
 * PRÉCÉDENTE (`share`), sauf la première et celles qui ouvrent une nouvelle base (`newBase` : des
 * nombres comptés autrement, ou sur d'autres jours) — leur barre est pleine, sans pourcentage.
 * `top` est le nombre de la base de son segment.
 */
export function funnelBars(rows) {
  let top = 0;
  return rows.map((row, index) => {
    const base = index === 0 || Boolean(row.newBase);
    const previous = base ? null : rows[index - 1].count;
    if (base) top = row.count;
    return { step: row.step, count: row.count, base, previous, top, share: previous > 0 ? row.count / previous : null };
  });
}

/** Les trois heures consécutives qui portent le plus de commandes. */
export function bestHourWindow(hours) {
  const count = (h) => hours?.[h % 24]?.orders ?? 0;
  let best = { from: 0, orders: -1 };
  for (let h = 0; h < 24; h += 1) {
    const orders = count(h) + count(h + 1) + count(h + 2);
    if (orders > best.orders) best = { from: h, orders };
  }
  return { from: best.from, to: (best.from + 3) % 24, orders: best.orders };
}

export function buildInsights(data, T, modeLabels = {}) {
  if (!data) return [];
  const { summary: s, wilayas = [], weekdays = [], hours = [], modes = [], quantities = [], calls = {} } = data;
  const out = [];
  const add = (id, tone, template, values = {}) => out.push({ id, tone, text: fill(template, values) });

  // 1. Le prix.
  for (const { best, other, reliable } of bestPrices(data.prices)) {
    if (reliable) {
      add(`price-${best.bookId}`, 'good', T.priceBest, {
        best: money(best.price), bestRev: money(best.expectedBooksRevenuePerDay),
        other: money(other.price), otherRev: money(other.expectedBooksRevenuePerDay), book: best.bookTitle,
      });
    } else {
      add(`price-${best.bookId}`, 'info', T.priceWeak, {
        a: money(Math.min(best.price, other.price)), b: money(Math.max(best.price, other.price)),
        book: best.bookTitle, min: MIN.priceOrders, days: MIN.priceDays,
      });
    }
  }

  // 2. Les retours, d'abord (ils coûtent deux livraisons).
  if (s.delivered + s.returned >= MIN.decided && s.returnRate >= 0.2) {
    add('returns', 'warn', T.returnsHigh, { one: Math.max(2, Math.round(1 / s.returnRate)), rate: pct(s.returnRate) });
  } else if (s.decided >= MIN.decided && s.successRate !== null) {
    add('success', 'good', T.successGood, { rate: pct(s.successRate) });
  }
  const risky = wilayas
    .filter((w) => w.wilaya && w.delivered + w.returned >= MIN.wilayaParcels && w.returnRate >= 0.3)
    .sort((a, b) => b.returnRate - a.returnRate)
    .slice(0, 3);
  if (risky.length > 0) {
    add('risky', 'warn', T.riskyWilayas, { names: risky.map((w) => `${wilayaName(w.wilaya)} (${pct(w.returnRate)})`).join('، ') });
  }

  // 3. Ce qui attend un geste aujourd'hui.
  const toCall = (calls.new ?? 0) + (calls.no_answer ?? 0);
  if (toCall >= MIN.toCall) add('to-call', 'warn', T.toCall, { n: toCall });
  if (s.drafts >= MIN.drafts) add('drafts', 'info', T.drafts, { n: s.drafts });

  // 4. Où et quand vendre.
  const named = wilayas.filter((w) => w.wilaya);
  if (s.orders >= MIN.orders && named.length > 5) {
    const top = named.slice(0, 5);
    add('concentration', 'info', T.concentration, {
      n: top.length, share: pct(top.reduce((sum, w) => sum + w.share, 0)), names: top.map((w) => wilayaName(w.wilaya)).join('، '),
    });
  }
  if (s.orders >= MIN.orders && data.days >= 14) {
    const sorted = [...weekdays].sort((a, b) => b.avgPerDay - a.avgPerDay);
    const [bestDay, worstDay] = [sorted[0], sorted[sorted.length - 1]];
    if (bestDay && bestDay.avgPerDay > worstDay.avgPerDay) {
      add('weekday', 'info', T.weekday, {
        day: T.dayNames[bestDay.day], avg: bestDay.avgPerDay, worst: T.dayNames[worstDay.day], worstAvg: worstDay.avgPerDay,
      });
    }
  }
  if (s.orders >= MIN.orders) {
    const window = bestHourWindow(hours);
    add('hours', 'info', T.hours, { from: `${window.from}:00`, to: `${window.to}:00`, share: pct(window.orders / s.orders) });
  }

  // 5. Le mode de livraison.
  const judged = modes.filter((m) => m.mode !== 'unknown' && m.delivered + m.returned >= MIN.wilayaParcels);
  if (judged.length === 2) {
    const [worse, better] = [...judged].sort((a, b) => b.returnRate - a.returnRate);
    if (worse.returnRate - better.returnRate >= 0.1) {
      add('mode', 'info', T.mode, {
        worse: modeLabels[worse.mode] ?? worse.mode, worseRate: pct(worse.returnRate),
        better: modeLabels[better.mode] ?? better.mode, betterRate: pct(better.returnRate),
      });
    }
  }

  // 6. La quantité : une offre sur deux exemplaires ?
  if (s.orders >= MIN.orders) {
    const multi = quantities.filter((q) => q.quantity !== '1').reduce((sum, q) => sum + q.orders, 0) / s.orders;
    add('bundle', 'info', multi < 0.1 ? T.bundleLow : T.bundleOk, { share: pct(multi) });
  }

  return out;
}
