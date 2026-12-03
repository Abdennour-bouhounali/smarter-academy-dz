import { useCallback, useContext, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AdminCard, AdminPage, Num, btnSecondary, input, label } from '../adminUi';
import { EmptyState, ErrorState, LoadingState } from '../../../components/admin/ui/states';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { fetchAdminBooks, fetchBookAnalytics } from '../../../features/books/bookService';
import { S, formatDa } from '../../../features/books/strings';
import { Pill } from './orderUi';
import { bestPrices, buildInsights, funnelBars, pct, priceIsReliable, stepsCoverage, wilayaName } from './analysisInsights';
import { AXIS, BLUE, BarRow, InsightList, LIGHT_BLUE, PeriodFilter, SortTh, TOOLTIP, Tile, dayLabel, td, th, usePeriod } from './analysisUi';
import { SaleTypesCard, ScopeFilter } from './SaleTypes';

const A = S.admin;
const T = A.analysis;
const toggle = (on) => `rounded-lg px-2.5 py-1 font-inter text-xs font-semibold ${on ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`;
const TOP_WILAYAS = 12;

/** « تحليل المبيعات » : par jour, par prix, par wilaya — et ce que ces chiffres permettent de décider. */
export default function AdminBookAnalysis() {
  useDocumentMeta(T.title);
  const { user } = useContext(AuthContext);
  const [bookId, setBookId] = useState('');
  // Le choix « الكلّ · معًا · وحدي » ne filtre QUE la carte « حسب نوع البيع », dans le navigateur (§6decies).
  const [scope, setScope] = useState('all');
  const period = usePeriod();
  const [metric, setMetric] = useState('orders');
  const [shape, setShape] = useState('bars');
  const [sort, setSort] = useState({ key: 'orders', desc: true });
  const [allWilayas, setAllWilayas] = useState(false);

  const booksLoader = useCallback((t) => fetchAdminBooks(t), []);
  const { data: bookList } = useAdminResource(booksLoader, [booksLoader]);
  const filters = { bookId, ...period.query };
  const key = JSON.stringify(filters);
  const loader = useCallback((t) => fetchBookAnalytics(t, JSON.parse(key)), [key]);
  const { data, loading, error, reload } = useAdminResource(loader, [loader]);

  const insights = useMemo(
    () => buildInsights(data, { ...T.insights, dayNames: T.weekdays.names }, A.deliveryModes),
    [data],
  );
  const wilayas = useMemo(() => {
    const rows = [...(data?.wilayas ?? [])];
    const value = (w) => (sort.key === 'returnRate' ? w.returnRate ?? -1 : w[sort.key]);
    rows.sort((a, b) => (sort.desc ? value(b) - value(a) : value(a) - value(b)));
    return rows;
  }, [data, sort]);

  // La moyenne glissante sur 7 jours (moins au tout début de la période) de la mesure choisie.
  const daily = useMemo(() => (data?.daily ?? []).map((day, index, all) => {
    const window = all.slice(Math.max(0, index - 6), index + 1);
    return { ...day, average: Math.round((window.reduce((sum, d) => sum + d[metric], 0) / window.length) * 10) / 10 };
  }), [data, metric]);

  // Ce que les deux formes du graphique par jour partagent : grille, axes, infobulle, repères de prix.
  const money = (value) => (metric === 'booksRevenue' ? formatDa(value) : value);
  const frame = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
      <XAxis dataKey="date" tick={AXIS} tickLine={false} axisLine={false} tickFormatter={(value) => value.slice(5)} minTickGap={24} />
      <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
      <Tooltip
        cursor={{ fill: '#F1F5F9' }}
        contentStyle={TOOLTIP}
        itemStyle={{ color: '#334155' }}
        labelFormatter={dayLabel}
        formatter={(value, name, item) => [name === T.daily.average ? money(value) : `${money(value)} · ${T.daily.drafts}: ${item.payload.drafts}`, name]}
      />
      {(data?.priceChanges ?? []).map((change) => (
        <ReferenceLine key={`${change.date}-${change.price}-${change.bookTitle}`} x={change.date} stroke="#64748B" strokeDasharray="4 3" label={{ value: `${change.price}`, position: 'top', fontSize: 11, fill: '#475569' }} />
      ))}
    </>
  );

  const s = data?.summary;
  const best = new Map(bestPrices(data?.prices).map((b) => [b.best.bookId, b]));
  const maxPriceRevenue = Math.max(0, ...(data?.prices ?? []).map((p) => p.expectedBooksRevenuePerDay));
  const maxWilaya = Math.max(0, ...wilayas.map((w) => w.orders));
  const funnelCoverage = stepsCoverage(data?.funnelSince ?? null, data?.from);
  const sortBy = (k) => setSort((cur) => ({ key: k, desc: cur.key === k ? !cur.desc : true }));
  const sortable = (k, text) => <SortTh sortKey={k} sort={sort} onSort={sortBy}>{text}</SortTh>;

  return (
    <AdminPage title={T.title} subtitle={T.subtitle}>
      {/* Les filtres : une ligne, au-dessus de tout. */}
      <PeriodFilter period={period} shown={data} idPrefix="an">
        <div className="w-full sm:w-56">
          <label className={label} htmlFor="an-book">{T.book}</label>
          <select id="an-book" className={input} value={bookId} onChange={(e) => setBookId(e.target.value)}>
            <option value="">{T.allBooks}</option>
            {(bookList?.books ?? []).map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
          </select>
        </div>
      </PeriodFilter>

      {loading && !data && <LoadingState rows={6} />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && s.orders === 0 && s.drafts === 0 && <EmptyState title={T.empty} />}

      {data && (s.orders > 0 || s.drafts > 0) && (
        <div className={`space-y-8 ${loading ? 'opacity-60' : ''}`}>
          {/* 1. Les conclusions d'abord : ce qui mérite une décision. */}
          <InsightList
            title={T.insights.title}
            none={T.insights.none}
            insights={insights}
            extra={(item) => item.id === 'drafts' && <> <Link to="/admin/livres/incompletes" className="font-semibold text-blue-700 hover:underline">{A.incomplete.filterOnly}</Link></>}
          />

          {/* 2. Les chiffres de la période. */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Tile name={T.kpi.orders} value={s.orders} hint={<><Num>{s.ordersPerDay}</Num> {T.perDay}</>} />
            <Tile name={T.kpi.copies} value={s.copies} hint={<>{T.kpi.deliveredCopies}: <Num>{s.deliveredCopies}</Num></>} />
            <Tile name={T.kpi.revenue} value={formatDa(s.deliveredBooksRevenue)} hint={T.kpi.revenueHint} />
            <Tile name={T.kpi.success} value={pct(s.successRate)} hint={T.kpi.successHint} />
            <Tile name={T.kpi.returns} value={pct(s.returnRate)} hint={T.kpi.returnsHint} />
            <Tile name={T.kpi.drafts} value={s.drafts} hint={<>{T.kpi.draftsHint}: <Num>{pct(s.formConversion)}</Num></>} />
            <Tile name={T.kpi.basket} value={s.copiesPerOrder ?? '—'} hint={s.avgUnitPrice ? <>{T.kpi.basketHint}: <Num>{formatDa(s.avgUnitPrice)}</Num></> : null} />
            <Tile name={T.kpi.cancelled} value={s.cancelled} hint={<Num>{pct(s.cancelRate)}</Num>} />
          </div>

          {/* 2bis. Les ventes par type — site, direct, personnel ; le reste de la page ne parle que du site. */}
          {(data.byType ?? []).length > 0 && (
            <div className="space-y-2">
              <SaleTypesCard
                rows={data.byType}
                scope={user?.role === 'admin' ? scope : 'together'}
                actions={user?.role === 'admin' && <ScopeFilter value={scope} onChange={setScope} />}
              />
              <p className="font-inter text-xs text-slate-500">{T.onlyWebsite}</p>
            </div>
          )}

          {/* 3. Jour par jour, avec les changements de prix en repères. */}
          <AdminCard
            title={T.daily.title}
            actions={(
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(T.daily.shapes).map(([value, text]) => (
                  <button key={value} type="button" aria-pressed={shape === value} onClick={() => setShape(value)} className={toggle(shape === value)}>{text}</button>
                ))}
                <span className="mx-1 w-px bg-slate-200" aria-hidden="true" />
                {Object.entries(T.daily.metrics).map(([value, text]) => (
                  <button key={value} type="button" aria-pressed={metric === value} onClick={() => setMetric(value)} className={toggle(metric === value)}>{text}</button>
                ))}
              </div>
            )}
          >
            {/* Un axe du temps se lit du passé vers le futur : le graphique reste LTR (comme Platform.jsx). */}
            <div dir="ltr" className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                {shape === 'bars' ? (
                <BarChart data={daily} margin={{ top: 18, right: 8, bottom: 4, left: metric === 'booksRevenue' ? 8 : -20 }}>
                  {frame}
                  <Bar dataKey={metric} name={T.daily.metrics[metric]} fill={BLUE} radius={[4, 4, 0, 0]} maxBarSize={28} />
                </BarChart>
                ) : (
                <LineChart data={daily} margin={{ top: 18, right: 8, bottom: 4, left: metric === 'booksRevenue' ? 8 : -20 }}>
                  {frame}
                  <Line type="monotone" dataKey={metric} name={T.daily.metrics[metric]} stroke={LIGHT_BLUE} strokeWidth={2} dot={daily.length <= 45 ? { r: 2.5, fill: LIGHT_BLUE, strokeWidth: 0 } : false} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="average" name={T.daily.average} stroke={BLUE} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
                </LineChart>
                )}
              </ResponsiveContainer>
            </div>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-inter text-xs text-slate-500">
              {shape === 'line' && (
                <>
                  <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-5 rounded" style={{ background: LIGHT_BLUE }} />{T.daily.metrics[metric]}</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-1 w-5 rounded" style={{ background: BLUE }} />{T.daily.average}</span>
                </>
              )}
              {data.priceChanges.length > 0 && <span>┆ {T.daily.priceChange} ({S.list.currency})</span>}
            </p>
          </AdminCard>

          {/* 4. Le prix : ce que chaque prix vend PAR JOUR. */}
          <AdminCard title={T.prices.title}>
            <p className="mb-3 font-inter text-xs text-slate-500">
              {T.prices.hint} <Link to="/admin/livres/publicites" className="font-semibold text-blue-700 hover:underline">{T.prices.adsLink}</Link>
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className={th}>{T.prices.price}</th><th className={th}>{T.prices.days}</th><th className={th}>{T.prices.orders}</th>
                    <th className={th}>{T.prices.ordersPerDay}</th><th className={th}>{T.prices.copiesPerDay}</th><th className={th}>{T.prices.conversion}</th>
                    <th className={th}>{T.prices.success}</th><th className={th} title={T.prices.revenueHint}>{T.prices.revenuePerDay}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.prices.map((p) => {
                    const top = best.get(p.bookId);
                    return (
                      <tr key={`${p.bookId}-${p.price}`}>
                        <td className={td}>
                          <Num className="font-space font-bold">{formatDa(p.price)}</Num>
                          {!bookId && <span className="ms-2 text-xs text-slate-500">{p.bookTitle}</span>}
                          <span className="ms-2 inline-flex gap-1">
                            {p.current && <Pill tone="bg-blue-50 text-blue-700">{T.current}</Pill>}
                            {top?.reliable && top.best.price === p.price && <Pill tone="bg-emerald-50 text-emerald-700">{T.best}</Pill>}
                            {p.orders > 0 && !priceIsReliable(p) && <Pill tone="bg-amber-50 text-amber-700">{T.smallSample}</Pill>}
                          </span>
                        </td>
                        <td className={td}><Num>{p.days}</Num></td>
                        <td className={td}><Num>{p.orders}</Num></td>
                        <td className={td}><Num>{p.ordersPerDay}</Num></td>
                        <td className={td}><Num>{p.copiesPerDay}</Num></td>
                        <td className={td}><Num>{pct(p.formConversion)}</Num></td>
                        <td className={td}><Num>{pct(p.successRate)}</Num></td>
                        <td className={`${td} min-w-44`}><BarRow value={p.expectedBooksRevenuePerDay} max={maxPriceRevenue} text={formatDa(p.expectedBooksRevenuePerDay)} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-2 font-inter text-xs text-slate-500">{T.prices.revenuePerDay} = {T.prices.revenueHint}</p>
          </AdminCard>

          {/* 5. Où l'on perd des clients, et combien d'exemplaires par commande. */}
          <div className="grid gap-4 lg:grid-cols-2">
            <AdminCard title={T.funnel.title}>
              <div className="space-y-2.5">
                {/* Chaque barre est rapportée à la base de son segment ; « كتب رقم هاتفه » ouvre une nouvelle
                    base quand nos étapes (§6septies) ne couvrent pas toute la période. */}
                {funnelBars(data.funnel.map((row) => ({ ...row, newBase: row.step === 'started' && funnelCoverage !== 'full' }))).map((bar) => (
                  <BarRow key={bar.step} name={T.funnel.steps[bar.step]} value={bar.count} max={bar.top} text={bar.share !== null ? `${bar.count} · ${pct(bar.share)}` : bar.count} />
                ))}
              </div>
              <p className="mt-3 font-inter text-xs text-slate-500">% {T.funnel.ofPrevious} · {T.funnel.ownSteps}</p>
              {funnelCoverage === 'none' && <p className="mt-1 font-inter text-xs font-semibold text-amber-700">{T.funnel.notStarted}</p>}
              {funnelCoverage === 'partial' && <p className="mt-1 font-inter text-xs font-semibold text-amber-700">{T.funnel.since(dayLabel(data.funnelSince))}</p>}
            </AdminCard>
            <AdminCard title={T.quantities.title}>
              <div className="space-y-2.5">
                {data.quantities.map((q) => <BarRow key={q.quantity} name={T.quantities.labels[q.quantity]} value={q.orders} max={s.orders} text={`${q.orders} · ${pct(s.orders > 0 ? q.orders / s.orders : 0)}`} />)}
              </div>
            </AdminCard>
          </div>

          {/* 6. Les wilayas : où l'on vend, où ça revient. */}
          <AdminCard title={T.wilayas.title}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px]">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className={th}>{T.wilayas.wilaya}</th>
                    {sortable('orders', T.wilayas.orders)}
                    {sortable('copies', T.wilayas.copies)}
                    {sortable('delivered', T.wilayas.delivered)}
                    {sortable('returned', T.wilayas.returned)}
                    {sortable('cancelled', T.wilayas.cancelled)}
                    {sortable('returnRate', T.wilayas.returnRate)}
                    {sortable('deliveredBooksRevenue', T.wilayas.revenue)}
                    <th className={th}>{T.wilayas.modes}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(allWilayas ? wilayas : wilayas.slice(0, TOP_WILAYAS)).map((w) => (
                    <tr key={w.wilaya ?? 'none'}>
                      <td className={td}><span className="flex items-center gap-2">{w.id && <Num className="w-5 text-xs text-slate-400">{w.id}</Num>}<span className="font-semibold">{wilayaName(w.wilaya, T.unknown)}</span></span></td>
                      <td className={`${td} min-w-48`}><BarRow value={w.orders} max={maxWilaya} text={`${w.orders} · ${pct(w.share)}`} /></td>
                      <td className={td}><Num>{w.copies}</Num></td>
                      <td className={td}><Num>{w.delivered}</Num></td>
                      <td className={td}><Num>{w.returned}</Num></td>
                      <td className={td}><Num>{w.cancelled}</Num></td>
                      <td className={td}><Num className={w.returnRate >= 0.3 && w.delivered + w.returned >= 5 ? 'font-bold text-amber-700' : ''}>{pct(w.returnRate)}</Num></td>
                      <td className={td}><Num>{formatDa(w.deliveredBooksRevenue)}</Num></td>
                      <td className={td}><Num>{w.home} / {w.desk}</Num></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {wilayas.length > TOP_WILAYAS && (
              <button type="button" onClick={() => setAllWilayas((v) => !v)} className={`mt-3 ${btnSecondary}`}>{allWilayas ? T.showLess : `${T.showAll} (${wilayas.length})`}</button>
            )}
          </AdminCard>

          {/* 7. Quand : les jours de la semaine, les heures. */}
          <div className="grid gap-4 lg:grid-cols-2">
            <AdminCard title={T.weekdays.title}>
              <p className="mb-3 font-inter text-xs text-slate-500">{T.weekdays.hint}</p>
              <div className="space-y-2.5">
                {/* La semaine algérienne commence le samedi. */}
                {[6, 0, 1, 2, 3, 4, 5].map((day) => {
                  const row = data.weekdays[day];
                  return <BarRow key={day} name={T.weekdays.names[day]} value={row.avgPerDay} max={Math.max(...data.weekdays.map((d) => d.avgPerDay))} text={`${row.avgPerDay} (${row.orders})`} />;
                })}
              </div>
            </AdminCard>
            <AdminCard title={T.hours.title}>
              <p className="mb-3 font-inter text-xs text-slate-500">{T.hours.hint}</p>
              <div dir="ltr" className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.hours} margin={{ top: 4, right: 8, bottom: 4, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="hour" tick={AXIS} tickLine={false} axisLine={false} interval={2} tickFormatter={(h) => `${h}h`} />
                    <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip cursor={{ fill: '#F1F5F9' }} contentStyle={TOOLTIP} labelFormatter={(h) => `${h}:00 – ${(h + 1) % 24}:00`} formatter={(value) => [value, T.kpi.orders]} />
                    <Bar dataKey="orders" fill={BLUE} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </AdminCard>
          </div>

          {/* 8. Domicile ou bureau. */}
          <AdminCard title={T.modes.title}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px]">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className={th}>{T.modes.mode}</th><th className={th}>{T.wilayas.orders}</th><th className={th}>{T.wilayas.delivered}</th>
                    <th className={th}>{T.wilayas.returned}</th><th className={th}>{T.wilayas.cancelled}</th><th className={th}>{T.wilayas.returnRate}</th><th className={th}>{T.kpi.success}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.modes.map((m) => (
                    <tr key={m.mode}>
                      <td className={`${td} font-semibold`}>{A.deliveryModes[m.mode] ?? T.modes.unknown}</td>
                      <td className={td}><Num>{m.orders}</Num></td><td className={td}><Num>{m.delivered}</Num></td>
                      <td className={td}><Num>{m.returned}</Num></td><td className={td}><Num>{m.cancelled}</Num></td>
                      <td className={td}><Num>{pct(m.returnRate)}</Num></td><td className={td}><Num>{pct(m.successRate)}</Num></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminCard>
        </div>
      )}
    </AdminPage>
  );
}
