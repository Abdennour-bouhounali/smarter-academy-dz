import { useCallback, useContext, useState } from 'react';
import { Info, Pencil, Plus, Trash2 } from 'lucide-react';
import { AuthContext } from '../../../context/AuthContext';
import { AdminCard, AdminPage, Num, btnPrimary, formatDate } from '../adminUi';
import { ConfirmDialog } from '../../../components/admin/ui/Modal';
import { EmptyState, ErrorState, LoadingState } from '../../../components/admin/ui/states';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { deleteBookAdCost, fetchBookAdCosts } from '../../../features/books/bookService';
import { S, formatDa } from '../../../features/books/strings';
import { PeriodFilter, Tile, td, th, usePeriod } from './analysisUi';
import { ByMonth } from './expenseFigures';
import { editButton, removeButton } from './ExpenseList';
import FoldCard from './FoldCard';
import AdCostSheet from './AdCostSheet';
import { formatRate, formatUsd } from './adCostForm';

const C = S.admin.adCosts;
const L = C.list;
const money = (n) => (n === null || n === undefined ? '—' : formatDa(Math.round(n)));

/** « 50.00 $ × 245 » d'un paiement. */
const formula = (c) => `${formatUsd(c.usd)} × ${formatRate(c.rate)}`;

/** La liste des paiements : des CARTES au téléphone, un tableau dès `md` (cinq colonnes, les boutons toujours visibles). */
function AdCostList({ costs, onAdd, onEdit, onRemove }) {
  if (costs.length === 0) {
    return (
      <EmptyState
        title={L.empty}
        hint={L.emptyHint}
        action={
          <button type="button" onClick={onAdd} className={`${btnPrimary} min-h-11`}>
            <Plus size={16} />
            {C.add}
          </button>
        }
      />
    );
  }
  return (
    <AdminCard title={L.title}>
      <ul className="space-y-2 md:hidden">
        {costs.map((c) => (
          <li key={c.id} className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="font-inter text-xs text-slate-500">
                  {formatDate(c.date)}
                  {c.by && (
                    <>
                      {' '}
                      · {L.by} <bdi>{c.by}</bdi>
                    </>
                  )}
                </p>
                <p className="font-inter text-sm text-slate-700">
                  <Num className="whitespace-nowrap">{formula(c)}</Num>
                </p>
                {c.note && <p className="break-words font-inter text-sm text-slate-600">{c.note}</p>}
              </div>
              <Num className="shrink-0 font-space text-lg font-bold text-slate-900">{formatDa(c.amount)}</Num>
            </div>
            <div className="mt-2 flex justify-end gap-2">
              <button type="button" onClick={() => onEdit(c)} className={editButton}>
                <Pencil size={16} />
                {L.edit}
              </button>
              <button type="button" onClick={() => onRemove(c)} className={removeButton}>
                <Trash2 size={16} />
                {L.remove}
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200">
              <th className={th}>{L.date}</th>
              <th className={th}>{L.usd}</th>
              <th className={th}>{L.rate}</th>
              <th className={th}>{L.amount}</th>
              <th className={th}>{L.note}</th>
              <th className={th}>
                <span className="sr-only">{L.edit}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {costs.map((c) => (
              <tr key={c.id}>
                <td className={td}>
                  {formatDate(c.date)}
                  {c.by && (
                    <span className="block max-w-36 truncate text-xs text-slate-500">
                      {L.by} <bdi>{c.by}</bdi>
                    </span>
                  )}
                </td>
                <td className={td}>
                  <Num>{formatUsd(c.usd)}</Num>
                </td>
                <td className={td}>
                  <Num>{formatRate(c.rate)}</Num>
                </td>
                <td className={td}>
                  <Num className="font-bold">{formatDa(c.amount)}</Num>
                </td>
                <td className="max-w-72 px-2.5 py-2.5 font-inter text-sm text-slate-600">
                  {c.note ? <span className="break-words">{c.note}</span> : '—'}
                </td>
                <td className="px-2.5 py-1.5">
                  <div className="flex justify-end gap-1.5">
                    <button type="button" onClick={() => onEdit(c)} className={editButton} aria-label={L.edit}>
                      <Pencil size={15} />
                    </button>
                    <button type="button" onClick={() => onRemove(c)} className={removeButton} aria-label={L.remove}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminCard>
  );
}

/**
 * « تكاليف الإعلانات » (`/admin/livres/cout-publicites`, BOOKS_STORE.md §6duodecies — owner, 2026-12-08 : « separate the
 * ads cost from المصاريف page → i will enter them manually specifying how much in dollars and the price of dollar in
 * DA »). Chaque paiement des annonces : tant de dollars, au prix du dollar payé ; le montant en دج, calculé par le
 * serveur, entre dans le coût de chaque livre (« المصاريف ») et dans « الحساب بيننا ». Faite sur le modèle de « المصاريف »
 * et avec ses pièces : téléphone d'abord (barre fixe « إضافة تكلفة », feuille plein écran), puis le portable.
 */
export default function AdminBookAdCosts() {
  useDocumentMeta(C.title);
  const { token } = useContext(AuthContext);
  const period = usePeriod('all');
  // `null` fermé ; `{ cost: null }` un ajout ; `{ cost }` une modification.
  const [sheet, setSheet] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);

  const key = JSON.stringify(period.query);
  const loader = useCallback((t) => fetchBookAdCosts(t, JSON.parse(key)), [key]);
  const { data, loading, error, reload } = useAdminResource(loader, [loader]);

  const openAdd = () => setSheet({ cost: null });
  const saved = () => {
    setSheet(null);
    reload();
  };
  const remove = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await deleteBookAdCost(token, removing.id);
      setRemoving(null);
      reload();
    } catch (caught) {
      setProblem(caught.message);
    } finally {
      setBusy(false);
    }
  };

  const s = data?.summary;
  const addButton = (extra = '') => (
    <button type="button" onClick={openAdd} className={`${btnPrimary} ${extra}`}>
      <Plus size={16} />
      {C.add}
    </button>
  );

  return (
    <AdminPage
      eyebrow={S.admin.eyebrow}
      title={C.title}
      subtitle={C.subtitle}
      actions={addButton('hidden min-h-11 md:inline-flex')}
    >
      {/* La place de la barre fixe du téléphone : elle ne cache jamais la dernière ligne. */}
      <div className="pb-24 md:pb-0">
        <p className="mb-4 flex items-start gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-inter text-sm text-slate-700">
          <Info size={16} className="mt-0.5 shrink-0 text-nav-accent" aria-hidden="true" />
          <span>{C.intro}</span>
        </p>

        <PeriodFilter period={period} shown={data} idPrefix="adc" />

        {loading && !data && <LoadingState rows={5} />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {data && (
          <div className={`space-y-6 md:space-y-8 ${loading ? 'opacity-60' : ''}`}>
            {/* Les trois chiffres : 2 colonnes au téléphone, 3 au portable. */}
            <FoldCard id="adCostsKpi" title={C.kpi.title}>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                <Tile name={C.kpi.amount} value={money(s.amount)} hint={C.kpi.count(s.count)} />
                <Tile name={C.kpi.usd} value={formatUsd(s.usd)} />
                <Tile
                  name={C.kpi.avgRate}
                  value={s.avgRate === null ? '—' : formatRate(s.avgRate)}
                  hint={C.kpi.avgRateHint}
                />
              </div>
            </FoldCard>

            {(data.byMonth ?? []).length >= 2 && (
              <ByMonth rows={data.byMonth} id="adCostsByMonth" title={C.byMonth} name={C.kpi.amount} />
            )}

            <AdCostList
              costs={data.costs ?? []}
              onAdd={openAdd}
              onEdit={(cost) => setSheet({ cost })}
              onRemove={(cost) => {
                setProblem(null);
                setRemoving(cost);
              }}
            />
          </div>
        )}
      </div>

      {/* Le téléphone : l'action toujours sous le pouce, au-dessus de la marge de l'encoche. */}
      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white px-4 pt-3 md:hidden"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        {addButton('h-12 w-full justify-center')}
      </div>

      {sheet && (
        <AdCostSheet
          key={sheet.cost?.id ?? 'new'}
          cost={sheet.cost}
          lastRate={data?.lastRate ?? null}
          onClose={() => setSheet(null)}
          onSaved={saved}
        />
      )}

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title={L.remove}
        message={
          <>
            <p>{L.confirmRemove}</p>
            {removing && (
              <p className="mt-2 font-semibold text-slate-900">
                {formatDate(removing.date)} ·{' '}
                <Num>
                  {formula(removing)} = {formatDa(removing.amount)}
                </Num>
              </p>
            )}
            {problem && (
              <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">
                {problem}
              </p>
            )}
          </>
        }
        confirmLabel={L.remove}
        cancelLabel={C.form.cancel}
        closeLabel={C.form.close}
        tone="danger"
        busy={busy}
        onConfirm={remove}
      />
    </AdminPage>
  );
}
