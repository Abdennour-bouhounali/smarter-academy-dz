import { useCallback, useContext, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, RefreshCw, Save } from 'lucide-react';
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AuthContext } from '../../../context/AuthContext';
import { AdminCard, AdminPage, Num, btnPrimary, btnSecondary, formatDate, input, label } from '../adminUi';
import { EmptyState, ErrorState, LoadingState } from '../../../components/admin/ui/states';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { fetchBookAds, saveBookAdsRate, syncBookAds } from '../../../features/books/bookService';
import { S, formatDa } from '../../../features/books/strings';
import { Pill } from './orderUi';
import { MIN, pct, stepsCoverage } from './analysisInsights';
import { adCost, adExpectedCost, adIsSmall, adSoldCost, adTotal, adsFunnel, approx, buildAdsInsights, formatCurrency, summaryRatios } from './adsInsights';
import { AXIS, BLUE, BarRow, InsightList, LIGHT_BLUE, PeriodFilter, SortTh, TOOLTIP, Tile, dayLabel, td, th, usePeriod } from './analysisUi';

const A = S.admin;
const T = A.ads;
const SOURCE_KINDS = ['ad', 'meta', 'other', 'unknown', 'before'];
/** Les colonnes du tableau des annonces qui additionnent l'exact et l'estimé (§6sexies). */
const ESTIMATED_KEYS = ['orders', 'confirmed', 'delivered', 'returned'];
const UNIT_KEY = 'sa.books.adsUnit';
const toggle = (on) => `rounded-lg px-2.5 py-1 font-inter text-xs font-semibold ${on ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'} disabled:cursor-not-allowed disabled:opacity-40`;
/** Un taux de clic se lit au dixième (« 1.8% ») : arrondi à l'entier, il ne dirait rien. */
const pct1 = (rate) => (rate === null || rate === undefined ? '—' : `${(rate * 100).toFixed(1)}%`);
const today = () => new Date().toLocaleDateString('en-CA');
/** Le choix « دج » / devise du compte, gardé dans le navigateur (un échec est ignoré). */
const storedUnit = () => {
  try {
    return window.localStorage.getItem(UNIT_KEY) === 'currency' ? 'currency' : 'dzd';
  } catch {
    return 'dzd';
  }
};
const storeUnit = (unit) => {
  try {
    window.localStorage.setItem(UNIT_KEY, unit);
  } catch { /* stockage refusé : le choix vaut pour cette visite */ }
};
/** Le jour algérien d'un instant (le début du suivi). */
const algerianDay = (iso) => new Date(iso).toLocaleDateString('ar-DZ', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Algiers' });

/** « عرض المبالغ بـ » : دج (au taux saisi) ou la devise du compte. Sans taux : la devise, « دج » grisé. */
function UnitSwitch({ inDzd, hasRate, currency, onChange }) {
  const U = T.unit;
  return (
    <div>
      <span className={label}>{U.label}</span>
      <div className="flex gap-1.5">
        <button type="button" aria-pressed={inDzd} disabled={!hasRate} onClick={() => onChange('dzd')} className={toggle(inDzd)}>{U.dzd}</button>
        <button type="button" aria-pressed={!inDzd} onClick={() => onChange('currency')} className={toggle(!inDzd)} dir="ltr">{currency}</button>
      </div>
    </div>
  );
}

/** L'état du branchement : les étapes quand rien n'est configuré, l'erreur, sinon le compte et sa dernière lecture. */
function Connection({ data, problem }) {
  if (!data.configured) {
    const N = T.notConfigured;
    return (
      <AdminCard title={N.title}>
        <p className="font-inter text-sm text-slate-600">{N.hint}</p>
        <ol className="mt-3 list-decimal space-y-1.5 ps-5 font-inter text-sm leading-relaxed text-slate-800">
          {N.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <p className="mt-3 font-inter text-xs text-slate-500">{N.meanwhile}</p>
      </AdminCard>
    );
  }
  const account = data.account;
  return (
    <div className="space-y-2">
      <p className="flex flex-wrap gap-x-3 gap-y-1 font-inter text-xs text-slate-500">
        {account && (
          <span>{T.account} <bdi className="font-semibold text-slate-800">{account.name ?? account.id}</bdi> · <span dir="ltr">{account.currency} · {account.timezone}</span></span>
        )}
        <span>{T.syncedAt} {data.syncedAt ? formatDate(data.syncedAt, { withTime: true }) : T.never}</span>
      </p>
      {(problem || data.lastError) && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 font-inter text-sm text-rose-700">{T.syncError} {problem ?? data.lastError}</p>
      )}
    </div>
  );
}

/** Le taux de change (دج pour 1 unité de la devise du compte) et son historique. */
function RateBox({ data, onSaved }) {
  const { token } = useContext(AuthContext);
  const R = T.rate;
  const currency = data.account?.currency ?? '';
  const [rate, setRate] = useState('');
  const [from, setFrom] = useState(today);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const value = rate === '' ? null : Number(rate);
  const valid = value !== null && Number.isFinite(value) && value > 0;

  const save = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await saveBookAdsRate(token, { rate: value, effectiveFrom: from || undefined });
      setRate('');
      onSaved();
    } catch (caught) {
      setProblem(caught.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminCard title={R.title}>
      <p className="font-inter text-sm text-slate-700">
        {data.rate
          ? <>{R.current} <Num className="font-space text-lg font-bold text-slate-900">{data.rate.rate}</Num> {R.value(currency)} <span className="text-xs text-slate-500">· {R.from} {formatDate(data.rate.effectiveFrom)}</span></>
          : <span className="font-semibold text-amber-700">{R.none}</span>}
      </p>
      <p className="mt-1 font-inter text-xs text-slate-500">{R.hint}</p>
      {/* §6duodecies : ce taux ne sert qu'à lire cette page ; le coût compté dans les comptes est saisi ailleurs. */}
      <p className="mt-1 font-inter text-xs text-slate-500">
        {R.accounts} <Link to="/admin/livres/cout-publicites" className="font-semibold text-nav-accent underline">{R.accountsLink}</Link>
      </p>
      <div className="mt-3 grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-[10rem_10rem_auto] sm:items-end">
        <div>
          <label className={label} htmlFor="ads-rate">{R.value(currency)}</label>
          <input id="ads-rate" type="number" min="0" step="0.01" dir="ltr" className={input} value={rate} onChange={(e) => setRate(e.target.value)} />
        </div>
        <div>
          <label className={label} htmlFor="ads-rate-from">{R.from}</label>
          <input id="ads-rate-from" type="date" dir="ltr" className={input} value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <button type="button" disabled={busy || !valid} onClick={save} className={btnPrimary}><Save size={14} />{R.save}</button>
      </div>
      {problem && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-inter text-sm text-rose-700">{problem}</p>}
      {(data.rates ?? []).length > 0 && (
        <div className="mt-4">
          <h4 className="mb-2 font-inter text-xs font-semibold text-slate-500">{R.history}</h4>
          <ul className="divide-y divide-slate-100 font-inter text-sm">
            {data.rates.map((r) => (
              <li key={r.id ?? `${r.effectiveFrom}-${r.rate}`} className="flex flex-wrap gap-x-2 py-1.5">
                <Num className="font-semibold text-slate-900">{r.rate}</Num>
                <span className="text-slate-500">{R.value(currency)} · {R.from} {formatDate(r.effectiveFrom)}{r.by ? ` · ${R.by} ${r.by}` : ''}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </AdminCard>
  );
}

/** La ligne « URL parameters » à copier dans chaque annonce. */
function UrlParameters({ line }) {
  const P = T.params;
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(line);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* presse-papiers refusé : la ligne reste sélectionnable */ }
  };
  return (
    <AdminCard title={P.title} actions={<button type="button" onClick={copy} className={btnSecondary}>{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? P.copied : P.copy}</button>}>
      <pre dir="ltr" className="overflow-x-auto whitespace-pre rounded-lg bg-slate-50 p-3 text-start font-mono-jetbrains text-xs text-slate-800">{line}</pre>
      <p className="mt-2 font-inter text-xs leading-relaxed text-slate-500">{P.hint}</p>
    </AdminCard>
  );
}

/** Les commandes par origine (§6sexies c) : annonce connue, Facebook sans annonce, autre, inconnue. */
function SourcesTable({ sources }) {
  const C = T.sources;
  const rows = SOURCE_KINDS.map((kind) => sources.find((s) => s.kind === kind)).filter(Boolean);
  const total = rows.reduce((sum, s) => sum + (s.orders ?? 0), 0);
  return (
    <AdminCard title={C.title}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200">
              <th className={th}>{C.source}</th><th className={th}>{C.orders}</th><th className={th}>{C.confirmed}</th><th className={th}>{C.delivered}</th>
              <th className={th}>{C.returned}</th><th className={th}>{C.cancelled}</th><th className={th}>{C.success}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((s) => (
              <tr key={s.kind}>
                <td className={`${td} font-semibold`}>{C.kinds[s.kind]}</td>
                <td className={`${td} min-w-44`}><BarRow value={s.orders ?? 0} max={total} text={`${s.orders ?? 0} · ${pct(total > 0 ? (s.orders ?? 0) / total : null)}`} /></td>
                <td className={td}><Num>{s.confirmed ?? 0}</Num></td>
                <td className={td}><Num>{s.delivered ?? 0}</Num></td>
                <td className={td}><Num>{s.returned ?? 0}</Num></td>
                <td className={td}><Num>{s.cancelled ?? 0}</Num></td>
                <td className={td}><Num>{pct(s.successRate)}</Num></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminCard>
  );
}

/**
 * « الإعلانات » (BOOKS_STORE.md §6sexies e) : ce que Meta a dépensé, lu par le serveur, à côté de ce que
 * les annonces ont rapporté en commandes, confirmations et livraisons. Les ratios et les conclusions
 * viennent de `adsInsights.js` ; la mise en page reprend « تحليل المبيعات » (`analysisUi.jsx`).
 */
export default function AdminBookAds() {
  useDocumentMeta(T.title);
  const { token } = useContext(AuthContext);
  const period = usePeriod();
  const [sort, setSort] = useState({ key: 'spend', desc: true });
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const [unit, setUnit] = useState(storedUnit);
  const chooseUnit = (next) => {
    setUnit(next);
    storeUnit(next);
  };

  const key = JSON.stringify(period.query);
  const loader = useCallback((t) => fetchBookAds(t, JSON.parse(key)), [key]);
  const { data, loading, error, reload } = useAdminResource(loader, [loader]);

  const sync = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await syncBookAds(token);
      await reload();
    } catch (caught) {
      setProblem(caught.message);
    } finally {
      setBusy(false);
    }
  };

  const s = data?.summary;
  const all = s?.all ?? {};
  const currency = data?.account?.currency ?? '';
  const hasRate = Boolean(data?.rate) && s?.spendDzd !== null && s?.spendDzd !== undefined;
  // LE drapeau d'affichage : les montants en دج (un taux existe ET le choix est « دج »), sinon dans la
  // devise du compte — le même chemin que sans taux.
  const inDzd = hasRate && unit === 'dzd';
  const r = useMemo(() => summaryRatios(s), [s]);
  const insights = useMemo(() => buildAdsInsights(data, T.insights, { inDzd }), [data, inDzd]);

  // Un montant : en دج (inDzd), sinon dans la devise du compte (deux décimales et son code).
  const money = (dzd, raw) => {
    if (inDzd) return dzd === null || dzd === undefined ? '—' : formatDa(Math.round(dzd));
    return raw === null || raw === undefined ? '—' : formatCurrency(raw, currency);
  };
  const spendOf = (row) => (inDzd ? row.spendDzd : row.spend);

  // Les annonces triées (sur les totaux exact + estimé) ; un coût inconnu toujours à la fin.
  const ads = useMemo(() => {
    const value = (ad) => {
      if (sort.key === 'costPerOrder') return adCost(ad, inDzd);
      if (sort.key === 'costPerSold') return adSoldCost(ad, inDzd);
      if (sort.key === 'costPerExpected') return adExpectedCost(ad, inDzd);
      if (sort.key === 'spend') return (inDzd ? ad.spendDzd : ad.spend) ?? null;
      return ESTIMATED_KEYS.includes(sort.key) ? adTotal(ad, sort.key) : ad[sort.key] ?? null;
    };
    return [...(data?.ads ?? [])].map((ad) => ({ ...ad, cost: adCost(ad, inDzd), soldCost: adSoldCost(ad, inDzd), expectedCost: adExpectedCost(ad, inDzd) })).sort((a, b) => {
      const [x, y] = [value(a), value(b)];
      if (x === null || y === null) return x === null ? (y === null ? 0 : 1) : -1;
      return sort.desc ? y - x : x - y;
    });
  }, [data, sort, inDzd]);
  const sortBy = (k) => setSort((cur) => ({ key: k, desc: cur.key === k ? !cur.desc : !['costPerOrder', 'costPerSold', 'costPerExpected'].includes(k) }));
  const sortable = (k, text) => <SortTh sortKey={k} sort={sort} onSort={sortBy}>{text}</SortTh>;
  const maxSpend = Math.max(0, ...ads.map((ad) => spendOf(ad) ?? 0));

  const daily = data?.daily ?? [];
  const spendKey = inDzd ? 'spendDzd' : 'spend';
  const funnel = s ? adsFunnel(s, data?.from) : [];
  const steps = s?.steps;
  const coverage = stepsCoverage(steps?.since ?? null, data?.from);
  const hasNumbers = Boolean(s) && ((s.spend ?? 0) > 0 || (all.orders ?? 0) > 0 || (s.drafts ?? 0) > 0);

  return (
    <AdminPage
      eyebrow={A.eyebrow}
      title={T.title}
      subtitle={T.subtitle}
      actions={data?.configured && <button type="button" disabled={busy} onClick={sync} className={btnSecondary}><RefreshCw size={14} className={busy ? 'animate-spin' : ''} />{T.sync}</button>}
    >
      {loading && !data && <LoadingState rows={6} />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {data && (
        <div className={`space-y-8 ${loading ? 'opacity-60' : ''}`}>
          {/* 1. Le branchement à Meta. */}
          <Connection data={data} problem={problem} />

          {/* 2. La période. */}
          <PeriodFilter period={period} shown={data} idPrefix="ads">
            {data.configured && currency && <UnitSwitch inDzd={inDzd} hasRate={hasRate} currency={currency} onChange={chooseUnit} />}
          </PeriodFilter>

          {/* 3. Les conclusions d'abord. */}
          {(data.configured || insights.length > 0) && <InsightList title={T.insights.title} none={T.insights.none} insights={insights} />}

          {data.configured && !hasNumbers && <EmptyState title={T.empty} />}

          {data.configured && hasNumbers && (
            <>
              {/* 4. Les chiffres de la période. */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Tile
                  name={T.kpi.spend}
                  value={money(s.spendDzd, s.spend)}
                  hint={inDzd
                    ? <Num>{formatCurrency(s.spend, currency)}</Num>
                    : hasRate ? <Num>{formatDa(s.spendDzd)}</Num> : <span className="font-semibold text-amber-700">{T.kpi.noRate}</span>}
                />
                <Tile name={T.kpi.costPerOrder} value={money(r.costPerOrder, r.costPerOrderCurrency)} hint={T.kpi.costPerOrderHint} />
                <Tile
                  name={T.kpi.costPerDelivered}
                  value={money(r.costPerDelivered, r.costPerDeliveredCurrency)}
                  hint={(inDzd ? r.costPerDelivered : r.costPerDeliveredCurrency) === null ? T.kpi.costPerDeliveredWait(MIN.decided) : T.kpi.costPerDeliveredHint}
                />
                {/* Le coût PRÉVU par livre : les commandes confirmées ou livrées, sans annulées ni retours. */}
                <Tile
                  name={T.kpi.costPerExpectedBook}
                  value={money(r.costPerExpectedBook, r.costPerExpectedBookCurrency)}
                  hint={(all.expectedCopies ?? 0) > 0 ? T.kpi.costPerExpectedBookHint(all.expectedCopies) : T.kpi.costPerExpectedBookNone}
                />
                {/* Le coût par livre RÉELLEMENT vendu (commandes « مسلَّمة ») — pas le chiffre de Meta. */}
                <Tile
                  name={T.kpi.costPerSoldBook}
                  value={money(r.costPerSoldBook, r.costPerSoldBookCurrency)}
                  hint={(all.deliveredCopies ?? 0) > 0 ? T.kpi.costPerSoldBookHint(all.deliveredCopies, all.pending ?? 0) : T.kpi.costPerSoldBookNone}
                />
                {/* La valeur des livres (en دج : ils sont vendus en دج) pour 100 دج, ou pour 1 unité de la devise. */}
                <Tile
                  name={inDzd ? T.kpi.valuePer100 : T.kpi.valuePerUnit(currency)}
                  value={(() => {
                    const v = inDzd ? r.valuePer100 : r.valuePerUnit;
                    return v === null ? '—' : formatDa(Math.round(v));
                  })()}
                  hint={inDzd ? T.kpi.valuePer100Hint : T.kpi.valuePerUnitHint}
                />
                <Tile name={T.kpi.clickRate} value={pct1(r.clickRate)} hint={T.kpi.clickRateHint} />
                <Tile name={T.kpi.landingRate} value={pct(r.landingRate)} hint={T.kpi.landingRateHint} />
              </div>

              {/* 5. Jour par jour : la dépense (barres) et les commandes (ligne), deux axes. */}
              <AdminCard title={T.daily.title}>
                {/* Un axe du temps se lit du passé vers le futur : le graphique reste LTR. */}
                <div dir="ltr" className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={daily} margin={{ top: 12, right: 0, bottom: 4, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="date" tick={AXIS} tickLine={false} axisLine={false} tickFormatter={(value) => value.slice(5)} minTickGap={24} />
                      <YAxis yAxisId="spend" tick={AXIS} tickLine={false} axisLine={false} width={inDzd ? 56 : 44} />
                      <YAxis yAxisId="orders" orientation="right" tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} width={28} />
                      <Tooltip
                        cursor={{ fill: '#F1F5F9' }}
                        contentStyle={TOOLTIP}
                        itemStyle={{ color: '#334155' }}
                        labelFormatter={dayLabel}
                        formatter={(value, name) => [name === T.daily.spend ? money(value, value) : value, name]}
                      />
                      <Bar yAxisId="spend" dataKey={spendKey} name={T.daily.spend} fill={LIGHT_BLUE} radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
                      <Line yAxisId="orders" type="linear" dataKey="orders" name={T.daily.orders} stroke={BLUE} strokeWidth={2.5} dot={daily.length <= 45 ? { r: 2.5, fill: BLUE, strokeWidth: 0 } : false} activeDot={{ r: 5 }} isAnimationActive={false} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-inter text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-4 rounded-sm" style={{ background: LIGHT_BLUE }} />{T.daily.spend} ({inDzd ? S.list.currency : currency})</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-1 w-5 rounded" style={{ background: BLUE }} />{T.daily.orders}</span>
                  <span>{T.daily.hint}</span>
                </p>
              </AdminCard>

              {/* 6. De l'affichage au livre livré. */}
              <AdminCard title={T.funnel.title}>
                <div className="space-y-2.5">
                  {funnel.map((bar, index) => {
                    // Chaque barre est la part de l'étape PRÉCÉDENTE (le pourcentage écrit à côté) : rapportées
                    // aux affichages, toutes les étapes suivantes seraient invisibles. Une NOUVELLE base (nos
                    // étapes, comptées sur tous les visiteurs) est pleine, son nombre seul (§6septies).
                    const text = bar.share !== null ? `${bar.count} · ${pct1(bar.share)}` : bar.base && index > 0 ? `${bar.count} · ${T.funnel.newBase}` : bar.count;
                    return <BarRow key={bar.step} name={T.funnel.steps[bar.step]} value={bar.count} max={bar.base ? bar.count : bar.previous} valueWidth="w-32" text={text} />;
                  })}
                </div>
                {/* Deux gestes qui ne sont pas des étapes de l'entonnoir, comptés par notre site. */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <Tile name={T.funnel.cta} value={steps?.all?.cta ?? 0} />
                  <Tile name={T.funnel.whatsapp} value={steps?.all?.whatsapp ?? 0} />
                  <Tile name={T.funnel.viewFromMeta} value={steps?.meta?.view ?? 0} />
                </div>
                <p className="mt-3 font-inter text-xs text-slate-500">% {A.analysis.funnel.ofPrevious} · {T.funnel.hint}</p>
                {coverage === 'none' && <p className="mt-1 font-inter text-xs font-semibold text-amber-700">{A.analysis.funnel.notStarted}</p>}
                {coverage === 'partial' && <p className="mt-1 font-inter text-xs font-semibold text-amber-700">{A.analysis.funnel.since(dayLabel(steps.since))}</p>}
              </AdminCard>

              {/* 7. Les annonces, une par une. */}
              <AdminCard title={T.table.title}>
                {ads.length === 0 ? <p className="font-inter text-sm text-slate-500">{T.table.none}</p> : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px]">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className={th}>{T.table.ad}</th>
                          {sortable('spend', T.table.spend)}
                          {sortable('linkClicks', T.table.linkClicks)}
                          {sortable('orders', T.table.orders)}
                          {sortable('costPerOrder', T.table.costPerOrder)}
                          {sortable('confirmed', T.table.confirmed)}
                          {sortable('delivered', T.table.delivered)}
                          {sortable('costPerExpected', T.table.costPerExpected)}
                          {sortable('costPerSold', T.table.costPerSold)}
                          {sortable('returned', T.table.returned)}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {ads.map((ad) => {
                          const spent = spendOf(ad);
                          return (
                            <tr key={ad.adId}>
                              <td className="max-w-56 px-2.5 py-2.5 font-inter text-sm text-slate-800">
                                <span className="font-semibold"><bdi>{ad.adName ?? `${T.table.unnamed} ${ad.adId}`}</bdi></span>
                                <span className="ms-2 inline-flex gap-1 align-middle">
                                  {!spent && (ad.orders ?? 0) > 0 && <Pill tone="bg-slate-100 text-slate-600">{T.table.noSpend}</Pill>}
                                  {adIsSmall(ad) && <Pill tone="bg-amber-50 text-amber-700">{A.analysis.smallSample}</Pill>}
                                </span>
                                {(ad.adsetName || ad.campaignName) && (
                                  <span className="mt-0.5 block truncate text-xs text-slate-500"><bdi>{ad.adsetName ?? '—'}</bdi> · <bdi>{ad.campaignName ?? '—'}</bdi></span>
                                )}
                              </td>
                              <td className={`${td} min-w-32`}>{spent ? <BarRow value={spent} max={maxSpend} text={money(ad.spendDzd, ad.spend)} /> : <span className="text-slate-400">—</span>}</td>
                              <td className={td}><Num>{ad.linkClicks ?? 0}</Num></td>
                              <td className={td}><Num className="font-semibold">{approx(ad.orders, ad.estimated?.orders)}</Num></td>
                              <td className={td}>
                                <Num>
                                  {ad.cost === null ? '—' : `${(ad.estimated?.orders ?? 0) > 0 ? '≈ ' : ''}${inDzd ? formatDa(Math.round(ad.cost)) : formatCurrency(ad.cost, currency)}`}
                                </Num>
                              </td>
                              <td className={td}><Num>{approx(ad.confirmed, ad.estimated?.confirmed)}</Num></td>
                              <td className={td}><Num>{approx(ad.delivered, ad.estimated?.delivered)}</Num></td>
                              <td className={td}>
                                <Num>
                                  {ad.expectedCost === null ? '—' : `${(ad.estimated?.expectedCopies ?? 0) > 0 ? '≈ ' : ''}${inDzd ? formatDa(Math.round(ad.expectedCost)) : formatCurrency(ad.expectedCost, currency)}`}
                                </Num>
                              </td>
                              <td className={td}>
                                <Num className="font-semibold">
                                  {ad.soldCost === null ? '—' : `${(ad.estimated?.deliveredCopies ?? 0) > 0 ? '≈ ' : ''}${inDzd ? formatDa(Math.round(ad.soldCost)) : formatCurrency(ad.soldCost, currency)}`}
                                </Num>
                              </td>
                              <td className={td}><Num>{approx(ad.returned, ad.estimated?.returned)}</Num></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
                <p className="mt-2 font-inter text-xs text-slate-500">{T.table.hint}</p>
                {(data.estimate?.distributed ?? 0) > 0 && (
                  <p className="mt-1 font-inter text-xs leading-relaxed text-slate-500">
                    {T.table.estimateNote(data.estimate.distributed, algerianDay(data.estimate.since))}
                    {data.estimate.basis === 'mixed' && ` ${T.table.estimateMixed}`}
                    {data.estimate.orders > data.estimate.distributed && ` ${T.table.estimateUnattributed(data.estimate.orders - data.estimate.distributed)}`}
                  </p>
                )}
              </AdminCard>
            </>
          )}

          {/* 8. D'où viennent les commandes — sans Meta aussi. */}
          {(data.sources ?? []).length > 0 && <SourcesTable sources={data.sources} />}

          {/* 9. Le taux de change (il n'a de sens qu'avec un compte branché). */}
          {data.configured && <RateBox data={data} onSaved={reload} />}

          {/* 10. La ligne à coller dans chaque annonce — sans Meta aussi. */}
          {data.urlParameters && <UrlParameters line={data.urlParameters} />}
        </div>
      )}
    </AdminPage>
  );
}
