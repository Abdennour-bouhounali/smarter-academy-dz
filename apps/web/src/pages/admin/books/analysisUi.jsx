import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { AdminSection, Num, btnPrimary, btnSecondary, input, label } from '../adminUi';
import { S } from '../../../features/books/strings';

/**
 * Les pièces communes des pages de chiffres de la librairie — « تحليل المبيعات » (§6quinquies),
 * « الإعلانات » (§6sexies) et « المصاريف » : la période, les conclusions, la tuile, la barre HTML, les tableaux, les
 * réglages des graphiques. Une page de chiffres de plus les prend ici au lieu de les recopier.
 */

const T = S.admin.analysis;

// Le bleu de la marque ; le bleu clair pour une seconde série (ou la valeur brute sous sa moyenne).
export const BLUE = '#2563EB';
export const LIGHT_BLUE = '#93C5FD';
export const AXIS = { fontSize: 11, fill: '#94A3B8' };
export const TOOLTIP = { fontSize: 12, borderRadius: 8, border: '1px solid #E2E8F0' };
export const th = 'px-2.5 py-2 text-start font-inter text-xs font-semibold text-slate-500 whitespace-nowrap';
export const td = 'px-2.5 py-2.5 font-inter text-sm text-slate-800 whitespace-nowrap';

const iso = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
/** Le jour d'une infobulle : « الثلاثاء 2 ديسمبر », chiffres latins. */
export const dayLabel = (value) => new Date(`${value}T12:00:00`).toLocaleDateString('ar-DZ', { weekday: 'long', day: 'numeric', month: 'long', numberingSystem: 'latn' });

const TONES = {
  good: { icon: CheckCircle2, box: 'border-emerald-200 bg-emerald-50', ink: 'text-emerald-700' },
  warn: { icon: AlertTriangle, box: 'border-amber-200 bg-amber-50', ink: 'text-amber-700' },
  info: { icon: Info, box: 'border-slate-200 bg-white', ink: 'text-blue-600' },
};

/** Une tuile : le chiffre, son nom, une précision. */
export function Tile({ name, value, hint }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="font-inter text-xs font-semibold text-slate-500">{name}</p>
      <Num className="mt-1 font-space text-2xl font-bold text-slate-900">{value}</Num>
      {hint && <p className="mt-0.5 font-inter text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

/**
 * Une barre horizontale en HTML : elle suit le sens de la page (RTL), contrairement à un axe.
 * Sans `name` (dans une cellule de tableau), la barre et sa valeur seules.
 */
export function BarRow({ name, value, max, text, valueWidth = 'w-24' }) {
  return (
    <div className="flex items-center gap-3 font-inter text-sm">
      {name && <span className="w-28 shrink-0 text-slate-700">{name}</span>}
      <span className={`h-3 flex-1 rounded-full bg-slate-100 ${name ? '' : 'min-w-10'}`}>
        <span className="block h-3 rounded-full bg-blue-600" style={{ width: `${max > 0 ? Math.max(value > 0 ? 2 : 0, (value / max) * 100) : 0}%` }} />
      </span>
      <Num className={`shrink-0 whitespace-nowrap text-end font-semibold text-slate-900 ${name ? valueWidth : ''}`}>{text ?? value}</Num>
    </div>
  );
}

/** « ما الذي تقوله الأرقام » : chaque conclusion avec son ton ; `extra(item)` ajoute un lien après la phrase. */
export function InsightList({ title, none, insights, extra }) {
  return (
    <AdminSection title={title}>
      {insights.length === 0 ? <p className="font-inter text-sm text-slate-500">{none}</p> : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {insights.map((item) => {
            const tone = TONES[item.tone];
            return (
              <li key={item.id} className={`flex items-start gap-3 rounded-xl border p-3 ${tone.box}`}>
                <tone.icon size={18} className={`mt-0.5 shrink-0 ${tone.ink}`} aria-hidden="true" />
                <p className="font-inter text-sm leading-relaxed text-slate-800">{item.text}{extra?.(item)}</p>
              </li>
            );
          })}
        </ul>
      )}
    </AdminSection>
  );
}

/**
 * La période choisie : 7 / 30 / 90 jours (jusqu'à aujourd'hui), « منذ البداية », ou deux dates.
 * `query` est ce que l'API attend : `{ from, to }` ou `{ all: 1 }`. `initial` : le préréglage du début
 * (« 30 » par défaut ; « المصاريف » s'ouvre sur « منذ البداية » : `usePeriod('all')`).
 */
export function usePeriod(initial = '30') {
  const [range, setRange] = useState(() => ({ preset: initial, from: daysAgo(29), to: daysAgo(0) }));
  const choose = (value) => () => setRange(value === 'all'
    ? { ...range, preset: 'all' }
    : { preset: value, from: daysAgo(Number(value) - 1), to: daysAgo(0) });
  const custom = (field) => (event) => event.target.value && setRange({ ...range, preset: 'custom', [field]: event.target.value });
  const query = range.preset === 'all' ? { all: 1 } : { from: range.from, to: range.to };
  return { range, query, choose, custom };
}

/** La ligne des filtres de période ; `children` (le choix du livre…) se place avant. `shown` : les dates rendues par l'API. */
export function PeriodFilter({ period, shown, idPrefix, children }) {
  const { range, choose, custom } = period;
  return (
    <div className="mb-6 flex flex-wrap items-end gap-3">
      {children}
      <div>
        <span className={label}>{T.period}</span>
        <div className="flex flex-wrap gap-2">
          {Object.entries(T.presets).map(([value, text]) => (
            <button key={value} type="button" aria-pressed={range.preset === value} onClick={choose(value)} className={range.preset === value ? btnPrimary : btnSecondary}>{text}</button>
          ))}
        </div>
      </div>
      <div>
        <label className={label} htmlFor={`${idPrefix}-from`}>{T.from}</label>
        <input id={`${idPrefix}-from`} type="date" dir="ltr" className={input} value={shown?.from ?? range.from} max={range.to} onChange={custom('from')} />
      </div>
      <div>
        <label className={label} htmlFor={`${idPrefix}-to`}>{T.to}</label>
        <input id={`${idPrefix}-to`} type="date" dir="ltr" className={input} value={shown?.to ?? range.to} min={range.from} max={daysAgo(0)} onChange={custom('to')} />
      </div>
    </div>
  );
}

/** Un en-tête de tableau triable : `sort = { key, desc }`, `onSort(key)`. */
export function SortTh({ sortKey, sort, onSort, children }) {
  const on = sort.key === sortKey;
  return (
    <th className={th} aria-sort={on ? (sort.desc ? 'descending' : 'ascending') : undefined}>
      <button type="button" onClick={() => onSort(sortKey)} className={`font-semibold hover:text-slate-900 ${on ? 'text-slate-900' : ''}`}>{children}{on ? (sort.desc ? ' ↓' : ' ↑') : ''}</button>
    </th>
  );
}
