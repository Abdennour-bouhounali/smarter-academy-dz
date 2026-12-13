import { useState } from 'react';
import { CalendarDays, Copy, Search, SlidersHorizontal, X } from 'lucide-react';
import { S } from '../../../features/books/strings';

const F = S.admin.filters;

/** Le jour algérien d'une date, en `YYYY-MM-DD` (les bornes de l'API — BOOKS_STORE.md §4). */
export function algiersDay(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Algiers', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

const DAY_MS = 86400000;
/** Les périodes en un clic : `from` / `to` calculés au jour d'aujourd'hui (Alger). */
export function periodRange(key, now = new Date()) {
  const daysAgo = (n) => algiersDay(new Date(now.getTime() - n * DAY_MS));
  switch (key) {
    case 'today': return { from: daysAgo(0), to: daysAgo(0) };
    case 'yesterday': return { from: daysAgo(1), to: daysAgo(1) };
    case '7d': return { from: daysAgo(6), to: daysAgo(0) };
    case '30d': return { from: daysAgo(29), to: daysAgo(0) };
    default: return { from: undefined, to: undefined };
  }
}
const PERIODS = ['all', 'today', 'yesterday', '7d', '30d'];

/** La période que montrent `from` / `to` : une des périodes en un clic, ou `custom`. */
export function periodOf(from, to, now = new Date()) {
  if (!from && !to) return 'all';
  return PERIODS.find((key) => key !== 'all' && periodRange(key, now).from === from && periodRange(key, now).to === to) ?? 'custom';
}

const chip = (active) => `inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 font-inter text-xs font-semibold transition ${
  active ? 'border-violet-600 bg-violet-600 text-white' : 'border-slate-300 bg-white text-slate-600 hover:border-violet-300 hover:text-violet-700'
}`;
const field = 'w-full rounded-xl border px-2.5 py-2 font-inter text-sm focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500';

/** Une liste déroulante AVEC son libellé visible (l'ancien filtre cachait le nom de ce qu'il filtrait). */
function LabeledSelect({ label, value, onChange, allLabel, options }) {
  return (
    <label className="block">
      <span className="mb-1 block font-inter text-[11px] font-semibold text-slate-500">{label}</span>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value || undefined)} className={`${field} ${value ? 'border-violet-400 bg-violet-50 text-violet-800' : 'border-slate-300 bg-white text-slate-700'}`}>
        <option value="">{allLabel}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

/**
 * Les filtres de la liste des commandes (BOOKS_STORE.md §4), en trois étages :
 * 1. toujours visibles — la recherche, « مكرّر » (les téléphones en double, avec leur nombre), le bouton « فلاتر »
 *    qui dit combien d'autres filtres sont posés, puis la période en un clic (ou deux dates) ;
 * 2. le panneau des listes, chacune avec son libellé visible ;
 * 3. les filtres posés en pastilles, chacune se retire d'un clic, et « مسح الكل ».
 *
 * `selects` : [{ key, label, allLabel, options }] — seulement ceux que la page propose. `values` / `onChange(patch)`.
 */
export default function OrderFilters({ search, onSearch, values, onChange, onClear, selects, duplicates, actions }) {
  const extraCount = selects.filter((s) => values[s.key]).length;
  const [open, setOpen] = useState(extraCount > 0);
  const period = periodOf(values.from, values.to);
  const [customOpen, setCustomOpen] = useState(period === 'custom');
  const showCustom = customOpen || period === 'custom';

  const setPeriod = (key) => {
    setCustomOpen(false);
    onChange(periodRange(key));
  };

  const active = [
    ...(period !== 'all' ? [{
      key: 'period',
      text: period === 'custom' ? F.range(values.from, values.to) : F.periods[period],
      clear: () => { setCustomOpen(false); onChange({ from: undefined, to: undefined }); },
    }] : []),
    ...(values.duplicates ? [{ key: 'duplicates', text: F.duplicatesOnly, clear: () => onChange({ duplicates: undefined }) }] : []),
    ...selects.filter((s) => values[s.key]).map((s) => ({
      key: s.key,
      text: `${s.label}: ${s.options.find((o) => o.value === values[s.key])?.label ?? values[s.key]}`,
      clear: () => onChange({ [s.key]: undefined }),
    })),
  ];

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            aria-label={F.search}
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={S.admin.searchPlaceholder}
            className="w-full rounded-xl border border-slate-300 bg-white py-2 ps-9 pe-3 font-inter text-sm text-slate-800 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
          />
        </div>
        <button
          type="button"
          aria-pressed={Boolean(values.duplicates)}
          title={F.duplicatesHint}
          onClick={() => onChange({ duplicates: values.duplicates ? undefined : '1' })}
          className={values.duplicates ? chip(true) : `${chip(false)} ${duplicates > 0 ? '!border-amber-300 !text-amber-800' : ''}`}
        >
          <Copy size={13} aria-hidden="true" />{F.duplicates}
          {typeof duplicates === 'number' && <span className={`rounded-full px-1.5 text-[11px] ${values.duplicates ? 'bg-white/20' : 'bg-amber-100 text-amber-800'}`}>{duplicates}</span>}
        </button>
        <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={chip(open)}>
          <SlidersHorizontal size={13} aria-hidden="true" />{F.more}
          {extraCount > 0 && <span className={`rounded-full px-1.5 text-[11px] ${open ? 'bg-white/20' : 'bg-violet-100 text-violet-700'}`}>{extraCount}</span>}
        </button>
        {actions && <div className="ms-auto flex items-center gap-2">{actions}</div>}
      </div>

      {/* La période : en un clic, ou deux dates (jours d'Alger, bornes comprises). */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={F.period}>
        <CalendarDays size={15} aria-hidden="true" className="me-1 text-slate-400" />
        {PERIODS.map((key) => (
          <button key={key} type="button" aria-pressed={period === key && !customOpen} onClick={() => setPeriod(key)} className={chip(period === key && !customOpen)}>
            {F.periods[key]}
          </button>
        ))}
        <button type="button" aria-pressed={showCustom} onClick={() => setCustomOpen(true)} className={chip(showCustom)}>{F.periods.custom}</button>
        {showCustom && (
          <span className="flex flex-wrap items-center gap-1.5 font-inter text-xs text-slate-500">
            <label className="flex items-center gap-1">{F.from}
              <input type="date" dir="ltr" value={values.from ?? ''} max={values.to || undefined} onChange={(e) => onChange({ from: e.target.value || undefined })} className="rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-700 focus:border-violet-500 focus:outline-none" />
            </label>
            <label className="flex items-center gap-1">{F.to}
              <input type="date" dir="ltr" value={values.to ?? ''} min={values.from || undefined} onChange={(e) => onChange({ to: e.target.value || undefined })} className="rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-700 focus:border-violet-500 focus:outline-none" />
            </label>
          </span>
        )}
      </div>

      {open && (
        <div className="grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-4">
          {selects.map((s) => (
            <LabeledSelect key={s.key} label={s.label} allLabel={s.allLabel} options={s.options} value={values[s.key]} onChange={(value) => onChange({ [s.key]: value })} />
          ))}
        </div>
      )}

      {active.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
          <span className="font-inter text-[11px] font-semibold text-slate-400">{F.active}</span>
          {active.map((a) => (
            <span key={a.key} className="inline-flex items-center gap-1 rounded-full bg-violet-50 py-1 ps-3 pe-1 font-inter text-xs font-semibold text-violet-800">
              <bdi>{a.text}</bdi>
              <button type="button" aria-label={`${F.remove} ${a.text}`} onClick={a.clear} className="rounded-full p-0.5 hover:bg-violet-200"><X size={12} /></button>
            </span>
          ))}
          <button type="button" onClick={() => { setCustomOpen(false); onClear(); }} className="ms-1 font-inter text-xs font-semibold text-rose-600 hover:underline">{F.clearAll}</button>
        </div>
      )}
    </div>
  );
}
