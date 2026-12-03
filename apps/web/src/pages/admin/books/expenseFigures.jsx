import { AlertTriangle } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Num } from '../adminUi';
import FoldCard from './FoldCard';
import { S, formatDa } from '../../../features/books/strings';
import { AXIS, BLUE, BarRow, LIGHT_BLUE, TOOLTIP, td, th } from './analysisUi';
import { categoryLabel } from './expenseForm';

/**
 * « المصاريف » — les chiffres : le coût de chaque livre, par catégorie, par mois, le stock. Tout est calculé
 * par le serveur (`GET /admin/book-expenses`) ; ici on ne fait que l'écrire, téléphone d'abord.
 */

const E = S.admin.expenses;
const money = (n) => (n === null || n === undefined ? '—' : formatDa(Math.round(n)));
/** Un prix unitaire garde ses centimes (une enveloppe à 12.50 دج). */
const unitMoney = (n) => (n === null || n === undefined ? '—' : formatDa(Math.round(n * 100) / 100));
/** Une marge, un profit : émeraude au-dessus de zéro, rose en dessous. */
const signTone = (n) => (n > 0 ? 'text-emerald-700' : n < 0 ? 'text-rose-700' : 'text-slate-900');

function Warn({ children }) {
  return (
    <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 font-inter text-xs font-semibold leading-relaxed text-amber-800">
      <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/** « تكلفة كل كتاب » : une carte par livre — ses quatre chiffres, puis ses lignes de coût. */
export function BookCosts({ books }) {
  const P = E.perBook;
  return (
    <FoldCard id="perBook" title={P.title}>
      <ul className="grid gap-3 lg:grid-cols-2">
        {books.map((b) => (
          <li key={b.bookId} className="space-y-3 rounded-xl border border-slate-200 p-3">
            <h4 className="font-space text-base font-bold text-slate-900"><bdi>{b.title}</bdi></h4>
            <dl className="grid grid-cols-2 gap-2 font-inter sm:grid-cols-4">
              {[
                [P.delivered, b.deliveredCopies ?? 0, 'text-slate-900'],
                [P.avgPrice, money(b.avgPrice), 'text-slate-900'],
                [P.costPerCopy, money(b.costPerCopy), 'text-slate-900'],
                [P.margin, money(b.marginPerCopy), signTone(b.marginPerCopy ?? 0)],
              ].map(([name, value, tone]) => (
                <div key={name} className="rounded-lg bg-slate-50 px-2.5 py-2">
                  <dt className="text-xs text-slate-500">{name}</dt>
                  <dd><Num className={`font-space text-base font-bold ${tone}`}>{value}</Num></dd>
                </div>
              ))}
            </dl>
            {(b.lines ?? []).length === 0 ? <p className="font-inter text-sm text-slate-500">{P.noLines}</p> : (
              <ul className="divide-y divide-slate-100 font-inter text-sm">
                {b.lines.map((line) => (
                  <li key={`${line.category}-${line.basis}`} className="flex items-baseline justify-between gap-3 py-1.5">
                    <span className="min-w-0 text-slate-700">
                      {categoryLabel(line.category)} <span className="text-xs text-slate-500">· {E.bases[line.basis] ?? line.basis}</span>
                    </span>
                    <Num className="shrink-0 font-semibold text-slate-900">{money(line.amount)}</Num>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-2 font-inter text-sm">
              <span className="text-slate-600">{P.cost} <Num className="font-bold text-slate-900">{money(b.cost)}</Num></span>
              <span className="text-slate-600">{P.profit} <Num className={`font-bold ${signTone(b.profit ?? 0)}`}>{money(b.profit)}</Num></span>
            </div>
            {b.missingCopyCost && <Warn>{P.missingCopyCost}</Warn>}
          </li>
        ))}
      </ul>
    </FoldCard>
  );
}

/** « حسب الفئة » : une barre par catégorie (Meta comprise quand elle est lue). */
export function ByCategory({ rows }) {
  const max = Math.max(0, ...rows.map((r) => r.amount ?? 0));
  return (
    <FoldCard id="byCategory" title={E.byCategory}>
      <div className="space-y-2.5">
        {rows.map((r) => <BarRow key={r.category} name={categoryLabel(r.category)} value={r.amount ?? 0} max={max} valueWidth="w-28" text={money(r.amount)} />)}
      </div>
    </FoldCard>
  );
}

/**
 * « حسب من دفع » (§6decies) : une barre par payeur — l'argent de chacun est son capital. `paidBy` null (compte
 * supprimé, dépense ancienne) → « غير محدّد ».
 */
export function ByPayer({ rows }) {
  const P = E.byPayer;
  const max = Math.max(0, ...rows.map((r) => r.amount ?? 0));
  return (
    <FoldCard id="byPayer" title={P.title}>
      <div className="space-y-2.5">
        {rows.map((r) => (
          <BarRow
            key={r.paidBy?.id ?? 'none'}
            name={<><bdi className="block truncate">{r.paidBy?.name ?? P.unknown}</bdi><span className="block text-xs text-slate-500"><Num>{r.count ?? 0}</Num> {P.count}</span></>}
            value={r.amount ?? 0}
            max={max}
            valueWidth="w-28"
            text={money(r.amount)}
          />
        ))}
      </div>
    </FoldCard>
  );
}

/** « حسب الشهر » : les dépenses saisies et, empilée dessus, la dépense Meta. Rien sous deux mois. */
export function ByMonth({ rows }) {
  const M = E.byMonth;
  const withAds = rows.some((r) => (r.ads ?? 0) > 0);
  return (
    <FoldCard id="byMonth" title={M.title}>
      {/* Un axe du temps se lit du passé vers le futur : le graphique reste LTR (comme les autres pages). */}
      <div dir="ltr" className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 4, bottom: 4, left: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis dataKey="month" tick={AXIS} tickLine={false} axisLine={false} />
            <YAxis tick={AXIS} tickLine={false} axisLine={false} width={56} />
            <Tooltip cursor={{ fill: '#F1F5F9' }} contentStyle={TOOLTIP} itemStyle={{ color: '#334155' }} formatter={(value, name) => [money(value), name]} />
            <Bar dataKey="amount" stackId="m" name={M.entered} fill={BLUE} maxBarSize={36} isAnimationActive={false} />
            {withAds && <Bar dataKey="ads" stackId="m" name={M.ads} fill={LIGHT_BLUE} radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />}
          </BarChart>
        </ResponsiveContainer>
      </div>
      {withAds && (
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-inter text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-4 rounded-sm" style={{ background: BLUE }} />{M.entered}</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-4 rounded-sm" style={{ background: LIGHT_BLUE }} />{M.ads}</span>
        </p>
      )}
    </FoldCard>
  );
}

/** Le nom d'une ligne de stock : la catégorie, le livre (ou « كل الكتب »), l'unité. */
const stockName = (row) => `${categoryLabel(row.category)} · ${row.bookTitle ?? E.allBooks}`;

/** « المخزون » : cartes au téléphone, tableau dès `md`. Un reste NÉGATIF (achat jamais saisi) en ambre. */
export function StockList({ rows }) {
  const T = E.stock;
  const negative = rows.some((r) => r.remaining < 0);
  const remaining = (r) => <Num className={r.remaining < 0 ? 'font-bold text-amber-700' : 'font-semibold text-slate-900'}>{r.remaining}</Num>;
  return (
    <FoldCard id="stock" title={T.title}>
      <p className="mb-3 font-inter text-xs leading-relaxed text-slate-500">{T.hint}</p>
      <ul className="space-y-2 md:hidden">
        {rows.map((r) => (
          <li key={`${r.bookId}-${r.category}-${r.unitOf}`} className={`rounded-xl border p-3 ${r.remaining < 0 ? 'border-amber-300' : 'border-slate-200'}`}>
            <p className="font-inter text-sm font-semibold text-slate-900"><bdi>{stockName(r)}</bdi> <span className="text-xs font-normal text-slate-500">({E.units[r.unitOf] ?? r.unitOf})</span></p>
            <dl className="mt-2 grid grid-cols-3 gap-x-2 gap-y-1.5 font-inter text-xs">
              {[[T.bought, <Num key="b">{r.bought}</Num>], [T.used, <Num key="u">{r.used}</Num>], [T.enRoute, <Num key="e">{r.enRoute}</Num>],
                [T.remaining, remaining(r)], [T.avgUnitPrice, <Num key="p">{unitMoney(r.avgUnitPrice)}</Num>], [T.value, <Num key="v" className="font-semibold">{money(r.value)}</Num>]].map(([name, value]) => (
                <div key={name}><dt className="text-slate-500">{name}</dt><dd className="text-sm text-slate-800">{value}</dd></div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200">
              <th className={th}>{T.item}</th><th className={th}>{T.bought}</th><th className={th}>{T.used}</th><th className={th}>{T.enRoute}</th>
              <th className={th}>{T.remaining}</th><th className={th}>{T.avgUnitPrice}</th><th className={th}>{T.value}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={`${r.bookId}-${r.category}-${r.unitOf}`} className={r.remaining < 0 ? 'bg-amber-50/60' : undefined}>
                <td className={`${td} font-semibold`}><bdi>{stockName(r)}</bdi> <span className="text-xs font-normal text-slate-500">({E.units[r.unitOf] ?? r.unitOf})</span></td>
                <td className={td}><Num>{r.bought}</Num></td>
                <td className={td}><Num>{r.used}</Num></td>
                <td className={td}><Num>{r.enRoute}</Num></td>
                <td className={td}>{remaining(r)}</td>
                <td className={td}><Num>{unitMoney(r.avgUnitPrice)}</Num></td>
                <td className={td}><Num className="font-semibold">{money(r.value)}</Num></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {negative && <div className="mt-3"><Warn>{T.negative}</Warn></div>}
    </FoldCard>
  );
}
