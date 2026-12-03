import { useCallback, useContext, useState } from 'react';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { AuthContext } from '../../../context/AuthContext';
import { AdminCard, AdminPage, Num, btnPrimary, formatDate } from '../adminUi';
import { ConfirmDialog } from '../../../components/admin/ui/Modal';
import { EmptyState, ErrorState, LoadingState } from '../../../components/admin/ui/states';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { deleteBookDirectSale, fetchBookDirectSales, markBookDirectSaleSold } from '../../../features/books/bookService';
import { S, formatDa } from '../../../features/books/strings';
import { PeriodFilter, Tile, td, th, usePeriod } from './analysisUi';
import { Pill } from './orderUi';
import { channelLabel } from './directSaleForm';
import DirectSaleSheet from './DirectSaleSheet';

const D = S.admin.directSales;
const L = D.list;
const money = (n) => (n === null || n === undefined ? '—' : formatDa(Math.round(n)));
const CHANNEL = 'border-violet-200 bg-violet-50 text-violet-700';
const WHOLESALE = 'border-amber-200 bg-amber-50 text-amber-700';
const PENDING = 'border-amber-300 bg-amber-50 text-amber-800';
/** Les boutons d'une ligne : 44 px au moins, pour le pouce (comme « سجلّ المصاريف »). */
const rowButton = 'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border px-3 font-inter text-sm font-semibold';
const editButton = `${rowButton} border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;
const removeButton = `${rowButton} border-rose-200 bg-white text-rose-700 hover:bg-rose-50`;
const soldButton = `${rowButton} whitespace-nowrap border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700`;

/** Le nom de qui a l'argent : « أنا » pour l'utilisateur connecté, « غير محدّد » sans personne. */
const personName = (person, userId) => (!person ? D.collected.nobody : person.id === userId ? D.me : person.name);

/** La façon de vendre, la pastille « جملة » au-delà du seuil. */
function Channel({ sale }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {sale.status === 'pending' && <Pill tone={PENDING}>{D.pending.pill}</Pill>}
      <Pill tone={CHANNEL}>{channelLabel(sale.channel)}</Pill>
      {sale.wholesale && <Pill tone={WHOLESALE}>{D.wholesale}</Pill>}
    </span>
  );
}

/** La part du vendeur d'une vente partagée : « 40% » et sa règle. */
const SellerPart = ({ sale }) => (
  <>
    <Num className="font-semibold">{sale.sellerPercent}%</Num> <span className="text-xs text-slate-500">· {D.rules[sale.sellerRule] ?? sale.sellerRule}</span>
  </>
);

/** L'acheteur d'une ligne : son nom, et son téléphone (un lien d'appel) s'il existe. Rien sur une vente d'avant cette règle. */
const Buyer = ({ sale, className = '' }) => (sale.buyerName ? (
  <span className={`block break-words font-inter text-sm font-semibold text-slate-800 ${className}`}>
    <bdi>{sale.buyerName}</bdi>
    {sale.buyerPhone && <a href={`tel:${sale.buyerPhone}`} dir="ltr" className="block w-fit font-space text-xs font-medium text-blue-700 underline">{sale.buyerPhone}</a>}
  </span>
) : null);

/** Le jour d'une ligne : celui de la vente, et dessous celui de la commande quand elle a attendu son argent. */
const OrderedOn = ({ sale }) => (sale.orderedOn && sale.orderedOn !== sale.date
  ? <span className="block text-xs text-slate-500">{D.pending.orderedOn} {formatDate(sale.orderedOn)}</span>
  : null);

/**
 * « البيع المباشر » (`scope="shared"`, `/admin/livres/ventes-directes`) et « مبيعاتي الخاصة » (`scope="personal"`,
 * `/admin/livres/mes-ventes`) : les ventes faites HORS DU SITE — de la main à la main, en bibliothèque, en salon, en
 * gros. La première est vendue ENSEMBLE par l'administrateur et le « مسؤول المبيعات » (part du vendeur, qui a
 * encaissé) ; la seconde, l'administrateur seul (le gérant ne la voit pas). Même gabarit que « المصاريف » : téléphone
 * d'abord (barre fixe « إضافة بيع », feuille plein écran, cartes), un tableau dès `md`. Le serveur calcule montants,
 * règles et totaux ; après chaque écriture la page relit tout.
 *
 * Une vente se saisit d'abord comme une COMMANDE (« لم يُبَع بعد », en tête de liste quelle que soit la période, hors de
 * tous les chiffres) ; « تمّ البيع » la passe à vendue quand l'argent est reçu (owner, 2026-12-03 ; §6decies).
 */
export default function BookDirectSales({ scope }) {
  const shared = scope === 'shared';
  const title = D.titles[scope];
  useDocumentMeta(title);
  const { token, user } = useContext(AuthContext);
  const period = usePeriod('all');
  // `null` fermé ; `{ sale: null }` un ajout ; `{ sale }` une modification.
  const [sheet, setSheet] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [selling, setSelling] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);

  const key = JSON.stringify(period.query);
  const loader = useCallback((t) => fetchBookDirectSales(t, scope, JSON.parse(key)), [scope, key]);
  const { data, loading, error, reload } = useAdminResource(loader, [loader]);

  const openAdd = () => setSheet({ sale: null });
  const saved = () => {
    setSheet(null);
    reload();
  };
  const askRemove = (sale) => {
    setProblem(null);
    setRemoving(sale);
  };
  const remove = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await deleteBookDirectSale(token, scope, removing.id);
      setRemoving(null);
      reload();
    } catch (caught) {
      setProblem(caught.message);
    } finally {
      setBusy(false);
    }
  };

  const askSold = (sale) => {
    setProblem(null);
    setSelling(sale);
  };
  const markSold = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await markBookDirectSaleSold(token, scope, selling.id);
      setSelling(null);
      reload();
    } catch (caught) {
      setProblem(caught.message);
    } finally {
      setBusy(false);
    }
  };

  const s = data?.summary;
  const sales = data?.sales ?? [];
  const rule = data?.rule ?? null;
  const addButton = (extra = '') => <button type="button" onClick={openAdd} className={`${btnPrimary} ${extra}`}><Plus size={16} />{D.add}</button>;

  return (
    <AdminPage eyebrow={S.admin.eyebrow} title={title} subtitle={D.subtitles[scope]} actions={addButton('hidden min-h-11 md:inline-flex')}>
      {/* La place de la barre fixe du téléphone : elle ne cache jamais la dernière ligne. */}
      <div className="pb-24 md:pb-0">
        <PeriodFilter period={period} shown={data} idPrefix={`sale-${scope}`} />

        {loading && !data && <LoadingState rows={6} />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {data && (
          <div className={`space-y-6 md:space-y-8 ${loading ? 'opacity-60' : ''}`}>
            {/* Les chiffres : la 4e tuile (copies en gros) n'a de sens que pour la vente partagée, qui a la règle. */}
            <div className={`grid grid-cols-2 gap-3 ${shared ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
              <Tile name={D.kpi.copies} value={s.copies ?? 0} hint={D.kpi.copiesHint(s.sales ?? 0)} />
              <Tile name={D.kpi.revenue} value={money(s.revenue)} />
              <Tile name={D.kpi.avgPrice} value={money(s.avgPrice)} />
              {shared && <Tile name={D.kpi.wholesale} value={s.wholesaleCopies ?? 0} hint={rule ? D.kpi.wholesaleHint(rule.wholesaleAbove) : null} />}
            </div>

            {/* Ce qui attend son argent : dit à part, jamais compté. */}
            {(s.pending?.sales ?? 0) > 0 && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 font-inter text-sm text-amber-900">
                <strong>{D.pending.tile}:</strong> <Num className="font-space font-bold">{formatDa(s.pending.amount)}</Num>
                <span className="block text-xs">{D.pending.tileHint(s.pending.sales, s.pending.copies)}</span>
              </p>
            )}

            {/* Vendu ensemble : qui garde l'argent encaissé. */}
            {shared && (
              <AdminCard title={D.collected.title}>
                {(s.collected ?? []).length === 0 ? <p className="font-inter text-sm text-slate-500">{D.collected.none}</p> : (
                  <ul className="divide-y divide-slate-100">
                    {s.collected.map((c) => (
                      <li key={c.person?.id ?? 'none'} className="flex items-center justify-between gap-3 py-2 font-inter text-sm">
                        <bdi className="text-slate-700">{personName(c.person, user?.id)}</bdi>
                        <Num className="font-space font-bold text-slate-900">{formatDa(c.amount)}</Num>
                      </li>
                    ))}
                  </ul>
                )}
              </AdminCard>
            )}

            {sales.length === 0 ? (
              <EmptyState title={L.empty} hint={L.emptyHint} action={addButton('min-h-11')} />
            ) : (
              <AdminCard title={L.title}>
                {/* Le téléphone : une carte par vente. */}
                <ul className="space-y-2 md:hidden">
                  {sales.map((sale) => (
                    <li key={sale.id} className="rounded-xl border border-slate-200 bg-white p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <p className="flex flex-wrap items-center gap-1.5 font-inter text-xs text-slate-500">
                            <span>{formatDate(sale.date)}</span>
                            <Channel sale={sale} />
                          </p>
                          <OrderedOn sale={sale} />
                          <p className="font-inter text-sm font-semibold text-slate-800"><bdi>{sale.bookTitle}</bdi></p>
                          <p className="font-inter text-xs text-slate-500"><Num>{sale.quantity} × {formatDa(sale.unitPrice)}</Num></p>
                          {shared && (
                            <p className="font-inter text-xs text-slate-600">
                              {L.sellerPart}: <SellerPart sale={sale} />{sale.status !== 'pending' && <> · {L.collectedBy}: <bdi>{personName(sale.collectedBy, user?.id)}</bdi></>}
                            </p>
                          )}
                          <Buyer sale={sale} />
                          {sale.note && <p className="break-words font-inter text-sm text-slate-600">{sale.note}</p>}
                        </div>
                        <Num className="shrink-0 font-space text-lg font-bold text-slate-900">{formatDa(sale.amount)}</Num>
                      </div>
                      <div className="mt-2 flex flex-wrap justify-end gap-2">
                        {sale.status === 'pending' && <button type="button" onClick={() => askSold(sale)} className={soldButton}><Check size={16} />{D.pending.markSold}</button>}
                        <button type="button" onClick={() => setSheet({ sale })} className={editButton}><Pencil size={16} />{L.edit}</button>
                        <button type="button" onClick={() => askRemove(sale)} className={removeButton}><Trash2 size={16} />{L.remove}</button>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Dès `md` : un tableau. Sept colonnes au plus (partagé) : à 1366 px il tient dans sa carte, les deux
                    boutons visibles ; l'auteur se lit sous la date, la note sous la façon de vendre, la règle sous la part. */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className={th}>{L.date}</th><th className={th}>{L.book}</th><th className={th}>{L.channel} · {L.buyer}</th>
                        <th className={th}>{L.detail}</th><th className={th}>{L.amount}</th>
                        {shared && <th className={th}>{L.sellerPart}</th>}
                        <th className={th}><span className="sr-only">{L.edit}</span></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sales.map((sale) => (
                        <tr key={sale.id}>
                          <td className={td}>
                            {formatDate(sale.date)}
                            <OrderedOn sale={sale} />
                            {sale.by && <span className="block max-w-36 truncate text-xs text-slate-500">{sale.by}</span>}
                          </td>
                          <td className="max-w-56 px-2.5 py-2.5 font-inter text-sm text-slate-800"><bdi>{sale.bookTitle}</bdi></td>
                          <td className="max-w-56 px-2.5 py-2.5 font-inter text-sm text-slate-800">
                            <Channel sale={sale} />
                            <Buyer sale={sale} className="mt-1" />
                            {sale.note && <span className="block break-words text-xs text-slate-500">{sale.note}</span>}
                          </td>
                          <td className={td}><Num>{sale.quantity} × {formatDa(sale.unitPrice)}</Num></td>
                          <td className={td}><Num className="font-bold">{formatDa(sale.amount)}</Num></td>
                          {shared && (
                            <td className={td}>
                              <SellerPart sale={sale} />
                              {sale.status !== 'pending' && <span className="block text-xs text-slate-500">{L.collectedBy}: <bdi>{personName(sale.collectedBy, user?.id)}</bdi></span>}
                            </td>
                          )}
                          <td className="px-2.5 py-1.5">
                            <div className="flex justify-end gap-1.5">
                              {sale.status === 'pending' && <button type="button" onClick={() => askSold(sale)} className={soldButton}><Check size={15} />{D.pending.markSold}</button>}
                              <button type="button" onClick={() => setSheet({ sale })} className={editButton} aria-label={L.edit}><Pencil size={15} /></button>
                              <button type="button" onClick={() => askRemove(sale)} className={removeButton} aria-label={L.remove}><Trash2 size={15} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </AdminCard>
            )}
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

      {sheet && data && (
        <DirectSaleSheet
          key={sheet.sale?.id ?? 'new'}
          scope={scope}
          sale={sheet.sale}
          books={data.books ?? []}
          channels={data.channels ?? []}
          people={data.people ?? []}
          rule={rule}
          onClose={() => setSheet(null)}
          onSaved={saved}
        />
      )}

      <ConfirmDialog
        open={Boolean(selling)}
        onClose={() => setSelling(null)}
        title={D.pending.confirmTitle}
        message={(
          <>
            <p>{D.pending.confirm}</p>
            {selling && <p className="mt-2 font-semibold text-slate-900"><bdi>{selling.bookTitle}</bdi> · <Num>{selling.quantity} × {formatDa(selling.unitPrice)} = {formatDa(selling.amount)}</Num></p>}
            {problem && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">{problem}</p>}
          </>
        )}
        confirmLabel={D.pending.markSold}
        cancelLabel={D.form.cancel}
        closeLabel={D.form.close}
        busy={busy}
        onConfirm={markSold}
      />

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title={L.remove}
        message={(
          <>
            <p>{L.confirmRemove}</p>
            {removing && <p className="mt-2 font-semibold text-slate-900"><bdi>{removing.bookTitle}</bdi> · <Num>{removing.quantity} × {formatDa(removing.unitPrice)} = {formatDa(removing.amount)}</Num></p>}
            {problem && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">{problem}</p>}
          </>
        )}
        confirmLabel={L.remove}
        cancelLabel={D.form.cancel}
        closeLabel={D.form.close}
        tone="danger"
        busy={busy}
        onConfirm={remove}
      />
    </AdminPage>
  );
}
