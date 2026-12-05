import { useCallback, useContext, useMemo, useState } from 'react';
import { AlertTriangle, Building2, RefreshCw } from 'lucide-react';
import WilayaDesksModal from './WilayaDesksModal';
import { AuthContext } from '../../../context/AuthContext';
import { AdminPage, AdminCard, formatDate, Num, btnPrimary, btnSecondary } from '../adminUi';
import DataTable from '../../../components/admin/ui/DataTable';
import { EmptyState } from '../../../components/admin/ui/states';
import { SearchInput } from '../../../components/admin/ui/FilterBar';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { fetchDeliveryFees, forgetDelivery, markDeliveryFeesSeen, refreshDeliveryFees } from '../../../features/books/bookService';
import { filterOptions } from '../../../features/books/dzSearch';
import { S, formatDa } from '../../../features/books/strings';

const A = S.admin;
const F = A.fees;

/** Un prix, ou « غير متوفر » quand le transporteur ne sert pas ce mode dans la wilaya. */
const price = (served, fee) => (served !== false && Number.isFinite(fee) ? <Num className="font-semibold text-slate-900">{formatDa(fee)}</Num> : <span className="text-slate-400">{F.unavailable}</span>);
/**
 * L'ancien prix ← le nouveau, dans le sens de la lecture arabe (l'ancien à droite). Chaque montant est
 * ISOLÉ (`bdi`) : dans une même ligne, « 450 دج → 500 دج » se réordonnait et se lisait à l'envers.
 */
const shift = (from, to) => (
  <span className="inline-block whitespace-nowrap">
    <bdi>{from === null ? F.unavailable : formatDa(from)}</bdi>
    <span aria-hidden="true" className="mx-1.5">←</span>
    <bdi>{to === null ? F.unavailable : formatDa(to)}</bdi>
  </span>
);

/** Une ligne de changement : wilaya, mode, ancien → nouveau prix, date. */
function ChangeLine({ change, muted }) {
  return (
    <li className={`flex flex-wrap items-baseline gap-x-2 gap-y-0.5 font-inter text-sm ${muted ? 'text-slate-500' : 'text-slate-800'}`}>
      <span className="font-semibold"><Num>{String(change.wilayaId).padStart(2, '0')}</Num> <bdi>{change.wilaya ?? '—'}</bdi></span>
      <span>· {F.modes[change.mode] ?? change.mode}</span>
      <span className={muted ? '' : 'font-bold'}>{shift(change.oldFee, change.newFee)}</span>
      <span className="text-xs text-slate-400">· {formatDate(change.at, { withTime: true })}</span>
    </li>
  );
}

/**
 * « أسعار التوصيل » (owner, 2026-12-02 : « add a page for the prices of delivery for all wilayas
 * desk and home, with an alert if the price changes ») — le tarif du transporteur, copié par le
 * serveur, wilaya par wilaya ; un prix qui change chez lui s'affiche en ALERTE en haut jusqu'à
 * « تم الاطّلاع », puis reste 60 jours dans l'historique. BOOKS_STORE.md §2octies.
 */
export default function AdminBookDeliveryFees() {
  useDocumentMeta(F.title);
  const { token } = useContext(AuthContext);
  const loader = useCallback((t) => fetchDeliveryFees(t), []);
  const { data, loading, error, reload, setData } = useAdminResource(loader, [loader]);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  // La wilaya dont la fenêtre des bureaux est ouverte (owner, 2026-12-05).
  const [desksOf, setDesksOf] = useState(null);

  const run = async (action) => {
    setBusy(true);
    setProblem(null);
    try {
      setData(await action(token));
      // Le tarif vient d'être relu : la copie en mémoire des formulaires (correction du client) est oubliée.
      forgetDelivery();
    } catch (caught) {
      setProblem(caught.message);
    } finally {
      setBusy(false);
    }
  };

  const rows = useMemo(() => {
    const options = (data?.wilayas ?? []).map((w) => ({ ...w, code: w.id, terms: [w.name] }));
    return filterOptions(options, search);
  }, [data, search]);
  const changes = data?.changes ?? [];
  const unseen = changes.filter((c) => !c.seen);
  const seen = changes.filter((c) => c.seen);

  return (
    <AdminPage
      eyebrow={A.eyebrow}
      title={F.title}
      subtitle={F.subtitle}
      actions={<button type="button" disabled={busy} onClick={() => run(refreshDeliveryFees)} className={btnSecondary}><RefreshCw size={14} className={busy ? 'animate-spin' : ''} />{F.refresh}</button>}
    >
      <div className="space-y-4">
        <p className="font-inter text-xs text-slate-500">{F.syncedAt} {data?.syncedAt ? formatDate(data.syncedAt, { withTime: true }) : F.never}</p>
        {problem && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 font-inter text-sm text-rose-700">{problem}</p>}
        {data && data.configured === false && <p className="font-inter text-sm text-amber-700">{F.notConfigured}</p>}

        {/* L'ALERTE : chaque prix changé et pas encore lu, jusqu'à « تم الاطّلاع ». */}
        {unseen.length > 0 && (
          <section role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-space text-base font-bold text-amber-900"><AlertTriangle size={18} aria-hidden="true" />{F.alertTitle}</h2>
              <button type="button" disabled={busy} onClick={() => run(markDeliveryFeesSeen)} className={btnPrimary}>{F.seen}</button>
            </div>
            <ul className="space-y-1.5">{unseen.map((c) => <ChangeLine key={c.id} change={c} />)}</ul>
            <p className="mt-2 font-inter text-xs text-amber-800">{F.alertHint}</p>
          </section>
        )}

        <div className="max-w-sm"><SearchInput value={search} onChange={setSearch} placeholder={F.search} label={F.search} /></div>
        <p className="font-inter text-sm text-slate-600">{F.desks.hint}</p>
        <DataTable
          stackOnMobile
          rows={rows}
          loading={loading && !data}
          error={error}
          onRetry={reload}
          onRowClick={setDesksOf}
          empty={<EmptyState title={F.empty} />}
          columns={[
            { key: 'id', label: F.number, render: (w) => <Num className="font-space font-bold text-slate-500">{String(w.id).padStart(2, '0')}</Num> },
            { key: 'name', label: F.wilaya, render: (w) => <bdi className="font-semibold text-slate-900">{w.name}</bdi> },
            { key: 'home', label: F.home, render: (w) => price(w.home, w.delivery?.home) },
            { key: 'desk', label: F.desk, render: (w) => price(w.desk, w.delivery?.desk) },
            {
              key: 'desks',
              label: F.desks.column,
              // Le clic sur la ligne ouvre la même fenêtre ; le bouton la rend visible.
              render: (w) => (
                <button type="button" onClick={(e) => { e.stopPropagation(); setDesksOf(w); }} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-blue-200 bg-blue-50 px-3 py-1 font-inter text-xs font-semibold text-blue-700 hover:bg-blue-100">
                  <Building2 size={13} aria-hidden="true" />{F.desks.open(Array.isArray(w.places?.stopdesks) ? w.places.stopdesks.length : null)}
                </button>
              ),
            },
          ]}
        />
        <WilayaDesksModal wilaya={desksOf} onClose={() => setDesksOf(null)} />

        {/* L'historique : les changements déjà lus des 60 derniers jours, en retrait. */}
        {data && (
          <AdminCard title={F.history}>
            {seen.length === 0 ? <p className="font-inter text-sm text-slate-500">{F.noHistory}</p> : <ul className="space-y-1.5">{seen.map((c) => <ChangeLine key={c.id} change={c} muted />)}</ul>}
          </AdminCard>
        )}
      </div>
    </AdminPage>
  );
}
