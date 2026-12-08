import { useCallback, useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Plus } from 'lucide-react';
import { AuthContext } from '../../../context/AuthContext';
import { AdminPage, Num, btnPrimary } from '../adminUi';
import { ConfirmDialog } from '../../../components/admin/ui/Modal';
import { ErrorState, LoadingState } from '../../../components/admin/ui/states';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { deleteBookExpense, fetchBookExpenses } from '../../../features/books/bookService';
import { S, formatDa } from '../../../features/books/strings';
import { PeriodFilter, Tile, usePeriod } from './analysisUi';
import { BookCosts, ByCategory, ByMonth, ByPayer, StockList } from './expenseFigures';
import { SaleTypesCard, ScopeFilter } from './SaleTypes';
import ExpenseList from './ExpenseList';
import FoldCard from './FoldCard';
import ExpenseSheet from './ExpenseSheet';

const E = S.admin.expenses;
const money = (n) => (n === null || n === undefined ? '—' : formatDa(Math.round(n)));
const signed = (n) => <span className={n < 0 ? 'text-rose-700' : n > 0 ? 'text-emerald-700' : ''}>{money(n)}</span>;

/**
 * « المصاريف » (`/admin/livres/depenses`) : les dépenses du projet du livre — impression, emballage, design… —
 * saisies par l'administrateur ou le « مسؤول المبيعات », souvent DEBOUT À L'IMPRIMERIE : la page est pensée pour
 * un téléphone de 390 px d'abord (l'action « إضافة مصروف » aussi en barre fixe sous le pouce, la saisie dans une
 * feuille plein écran), puis élargie jusqu'au portable. Les chiffres (coût de chaque livre, stock) sont calculés par
 * le serveur ; après chaque écriture la page relit tout. Les annonces ont leur page (« تكاليف الإعلانات »,
 * §6duodecies) : elles entrent dans le coût de chaque livre, et cette page n'en dit qu'UNE ligne, avec le lien.
 * L'administrateur choisit aussi le TYPE de vente compté (§6decies : « الكلّ · معًا · وحدي ») ; le gestionnaire ne
 * voit que « معًا » (le serveur l'impose), donc pas de choix pour lui.
 */
export default function AdminBookExpenses() {
  useDocumentMeta(E.title);
  const { token, user } = useContext(AuthContext);
  const isAdmin = user?.role === 'admin';
  const period = usePeriod('all');
  const [scope, setScope] = useState('all');
  // `null` fermé ; `{ expense: null }` un ajout ; `{ expense }` une modification.
  const [sheet, setSheet] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);

  const key = JSON.stringify(isAdmin ? { ...period.query, scope } : period.query);
  const loader = useCallback((t) => fetchBookExpenses(t, JSON.parse(key)), [key]);
  const { data, loading, error, reload } = useAdminResource(loader, [loader]);

  const openAdd = () => setSheet({ expense: null });
  const saved = () => {
    setSheet(null);
    reload();
  };
  const remove = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await deleteBookExpense(token, removing.id);
      setRemoving(null);
      reload();
    } catch (caught) {
      setProblem(caught.message);
    } finally {
      setBusy(false);
    }
  };

  const s = data?.summary;
  const adCosts = data?.adCosts;
  const books = data?.books ?? [];
  const people = data?.people ?? [];
  const addButton = (extra = '') => <button type="button" onClick={openAdd} className={`${btnPrimary} ${extra}`}><Plus size={16} />{E.add}</button>;

  return (
    <AdminPage eyebrow={S.admin.eyebrow} title={E.title} subtitle={E.subtitle} actions={addButton('hidden min-h-11 md:inline-flex')}>
      {/* La place de la barre fixe du téléphone : elle ne cache jamais la dernière ligne. */}
      <div className="pb-24 md:pb-0">
        <PeriodFilter period={period} shown={data} idPrefix="exp">
          {isAdmin && <ScopeFilter value={scope} onChange={setScope} />}
        </PeriodFilter>

        {loading && !data && <LoadingState rows={6} />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {data && (
          <div className={`space-y-6 md:space-y-8 ${loading ? 'opacity-60' : ''}`}>
            {/* Ce que veulent dire les chiffres, en deux mots — et la ligne des annonces, saisies sur leur page. */}
            <div className="space-y-2">
              {data.scope === 'mine' && (
                <p className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 font-inter text-sm text-blue-800">
                  <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{E.notes.mine}</span>
                </p>
              )}
              {/* Sous « وحدي », aucune annonce n'est comptée (la note du dessus le dit) : pas de ligne. */}
              {adCosts && data.scope !== 'mine' && (
                <p className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-inter text-sm text-slate-700">
                  {adCosts.amount > 0
                    ? <>{E.adCosts.countedLead} <Num className="font-semibold text-slate-900">{formatDa(adCosts.amount)}</Num> {E.adCosts.countedTail}</>
                    : E.adCosts.none}{' '}
                  <Link to="/admin/livres/cout-publicites" className="font-semibold text-nav-accent underline">{E.adCosts.link}</Link>
                </p>
              )}
              <FoldCard id="notes" title={E.notes.title}>
                <div className="flex items-start gap-2 font-inter text-xs leading-relaxed text-slate-600 md:text-sm">
                  <Info size={16} className="mt-0.5 shrink-0 text-blue-600" aria-hidden="true" />
                  <div className="space-y-1">
                    <p>{E.notes.kinds}</p>
                    <p>{E.notes.shared}</p>
                    <p>{E.notes.direct}</p>
                  </div>
                </div>
              </FoldCard>
            </div>

            <FoldCard id="kpi" title={E.kpi.title}>
            {/* Les quatre chiffres : 2 colonnes au téléphone, 4 au portable. */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Tile name={E.kpi.spent} value={money(s.spent)} hint={E.kpi.spentHint} />
              <Tile name={E.kpi.costPerCopy} value={money(s.costPerCopy)} hint={E.kpi.costPerCopyHint(s.deliveredCopies ?? 0)} />
              <Tile name={E.kpi.profit} value={signed(s.profit)} hint={E.kpi.profitHint} />
              <Tile name={E.kpi.stock} value={money(s.stockValue)} hint={E.kpi.stockHint} />
            </div>
            </FoldCard>

            {(data.byType ?? []).length > 0 && <SaleTypesCard rows={data.byType} scope={data.scope ?? scope} fold />}

            {(data.perBook ?? []).length > 0 && <BookCosts books={data.perBook} />}

            {((data.byCategory ?? []).length > 0 || (data.byMonth ?? []).length >= 2) && (
              <div className="grid items-start gap-4 lg:grid-cols-2">
                {(data.byCategory ?? []).length > 0 && <ByCategory rows={data.byCategory} />}
                {(data.byMonth ?? []).length >= 2 && <ByMonth rows={data.byMonth} />}
              </div>
            )}

            {(data.byPayer ?? []).length > 0 && <ByPayer rows={data.byPayer} />}

            {(data.stock ?? []).length > 0 && <StockList rows={data.stock} />}

            <ExpenseList
              expenses={data.expenses ?? []}
              books={books}
              people={people}
              onAdd={openAdd}
              onEdit={(expense) => setSheet({ expense })}
              onRemove={(expense) => {
                setProblem(null);
                setRemoving(expense);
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
        <ExpenseSheet
          key={sheet.expense?.id ?? 'new'}
          expense={sheet.expense}
          books={books}
          categories={data?.categories ?? []}
          people={people}
          onClose={() => setSheet(null)}
          onSaved={saved}
        />
      )}

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title={E.list.remove}
        message={(
          <>
            <p>{E.list.confirmRemove}</p>
            {removing && <p className="mt-2 font-semibold text-slate-900">{removing.bookTitle ?? E.allBooks} · <Num>{formatDa(removing.amount)}</Num></p>}
            {problem && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">{problem}</p>}
          </>
        )}
        confirmLabel={E.list.remove}
        cancelLabel={E.form.cancel}
        closeLabel={E.form.close}
        tone="danger"
        busy={busy}
        onConfirm={remove}
      />
    </AdminPage>
  );
}
