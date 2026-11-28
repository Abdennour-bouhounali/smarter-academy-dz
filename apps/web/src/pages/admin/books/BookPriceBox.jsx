import { useCallback, useContext, useState } from 'react';
import { Tag } from 'lucide-react';
import { AuthContext } from '../../../context/AuthContext';
import { formatDate, Num, btnPrimary, input, label } from '../adminUi';
import { ConfirmDialog } from '../../../components/admin/ui/Modal';
import { LoadingState, ErrorState } from '../../../components/admin/ui/states';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { changeAdminBookPrice, fetchAdminBookPrices } from '../../../features/books/bookService';
import { S, formatDa } from '../../../features/books/strings';

const P = S.admin.priceBox;

/**
 * Le prix d'un livre et son historique (BOOKS_STORE.md §2ter) : le prix en vigueur, l'action
 * « تغيير السعر » (nouveau prix, note facultative, une phrase de confirmation qui dit que les
 * commandes reçues gardent leur prix) et, dessous, chaque prix avec ses chiffres — commandes,
 * exemplaires, valeur des livres des commandes vivantes (calculés par le serveur).
 */
export default function BookPriceBox({ book, onChanged }) {
  const { token } = useContext(AuthContext);
  const loader = useCallback((t) => fetchAdminBookPrices(t, book.id), [book.id]);
  const { data, loading, error, reload, setData } = useAdminResource(loader, [loader]);
  const [price, setPrice] = useState('');
  const [note, setNote] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);

  const current = data?.prices?.find((p) => p.current)?.price ?? book.price;
  const next = price === '' ? null : Number(price);
  const valid = next !== null && Number.isInteger(next) && next >= 0;

  const submit = async () => {
    setBusy(true);
    setProblem(null);
    try {
      const result = await changeAdminBookPrice(token, book.id, { price: next, note: note.trim() || null });
      setData({ prices: result.prices });
      setPrice('');
      setNote('');
      setConfirm(false);
      onChanged?.(result.book);
    } catch (caught) {
      setProblem(caught.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mb-5 space-y-4 rounded-2xl border border-slate-200 bg-white p-4" aria-labelledby="price-box-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="price-box-title" className="font-space text-sm font-bold text-slate-900">{P.title}</h3>
        <p className="font-inter text-sm text-slate-600">{P.current} <Num className="font-space text-lg font-bold text-slate-900">{formatDa(current)}</Num></p>
      </div>

      <div className="grid gap-3 rounded-xl bg-slate-50 p-3 md:grid-cols-[10rem_1fr_auto] md:items-end">
        <div>
          <label className={label} htmlFor="new-price">{P.newPrice}</label>
          <input id="new-price" type="number" min="0" dir="ltr" className={input} value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div>
          <label className={label} htmlFor="price-note">{P.note}</label>
          <input id="price-note" maxLength={255} className={input} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <button type="button" disabled={busy || !valid || next === current} onClick={() => setConfirm(true)} className={btnPrimary}>
          <Tag size={14} />{P.change}
        </button>
        <p className="font-inter text-xs text-slate-500 md:col-span-3">{valid && next === current ? P.same : P.rule}</p>
      </div>
      {problem && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-inter text-sm text-rose-700">{problem}</p>}

      <div>
        <h4 className="mb-2 font-inter text-xs font-semibold text-slate-500">{P.history}</h4>
        {loading && !data && <LoadingState rows={2} />}
        {error && !data && <ErrorState message={error} onRetry={reload} />}
        {data && (data.prices.length === 0 ? <p className="font-inter text-sm text-slate-500">{P.empty}</p> : (
          <div className="overflow-x-auto">
            <table className="w-full font-inter text-sm">
              <thead>
                <tr className="text-start text-xs text-slate-500">
                  {[S.admin.price, P.from, P.until, P.orders, P.copies, P.liveValue, P.by].map((h) => <th key={h} className="px-2 py-1.5 text-start font-semibold">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.prices.map((p) => (
                  <tr key={p.id} className={p.current ? 'bg-emerald-50/60' : undefined}>
                    <td className="whitespace-nowrap px-2 py-2 font-semibold text-slate-900"><Num>{formatDa(p.price)}</Num></td>
                    <td className="whitespace-nowrap px-2 py-2 text-slate-600">{formatDate(p.from)}</td>
                    <td className="whitespace-nowrap px-2 py-2 text-slate-600">{p.until ? formatDate(p.until) : <span className="font-semibold text-emerald-700">{P.inForce}</span>}</td>
                    <td className="px-2 py-2"><Num>{p.ordersCount}</Num></td>
                    <td className="px-2 py-2"><Num>{p.copies}</Num></td>
                    <td className="whitespace-nowrap px-2 py-2"><Num>{formatDa(p.liveBooksValue)}</Num></td>
                    <td className="px-2 py-2 text-slate-500">{p.by ?? '—'}{p.note ? ` · ${p.note}` : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={P.change}
        message={`${P.confirm(formatDa(current), formatDa(next))} ${P.rule}`}
        confirmLabel={P.change}
        busy={busy}
        onConfirm={submit}
      />
    </section>
  );
}
