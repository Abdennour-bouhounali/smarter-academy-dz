import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AdminCard, btnPrimary, btnSecondary, input, label } from '../adminUi';
import { ConfirmDialog } from '../../../components/admin/ui/Modal';
import { fetchWilayas } from '../../../features/books/bookService';
import { S } from '../../../features/books/strings';

const A = S.admin;
const I = A.incomplete;
// Ce qu'il faut pour faire d'une ligne incomplète une commande (le serveur refuse sinon : 422).
const REQUIRED = [['customerName', A.event.customer_name], ['wilaya', A.event.wilaya], ['commune', A.event.commune]];

/**
 * Une commande INCOMPLÈTE (formulaire rempli, jamais envoyé — BOOKS_STORE.md §2) : après
 * l'appel, l'administration complète le nom, la wilaya (la liste du formulaire public),
 * la commune et la quantité, puis la convertit en commande. Chaque champ changé est dans
 * l'historique ; le prix du livre est figé à la conversion.
 */
export default function IncompleteOrderCard({ order, busy, onSave, onConvert }) {
  const [wilayas, setWilayas] = useState([]);
  const [draft, setDraft] = useState({});
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    fetchWilayas().then((d) => setWilayas(d.wilayas ?? [])).catch(() => setWilayas([]));
  }, []);

  const value = (key) => draft[key] ?? order[key] ?? '';
  const set = (key) => (event) => setDraft((d) => ({ ...d, [key]: event.target.value }));
  const changed = Object.keys(draft).length > 0;
  const missing = REQUIRED.filter(([key]) => !String(order[key] ?? '').trim()).map(([, text]) => text);

  const save = async () => {
    const patch = {};
    Object.entries(draft).forEach(([key, v]) => {
      patch[key] = key === 'quantity' ? Math.min(10, Math.max(1, Number(v) || 1)) : (String(v).trim() || null);
    });
    if (await onSave(patch)) setDraft({});
  };

  return (
    <AdminCard title={I.title}>
      <p className="mb-4 font-inter text-sm text-slate-600">{I.hint}</p>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div>
          <label className={label} htmlFor="inc-name">{A.event.customer_name}</label>
          <input id="inc-name" className={input} value={value('customerName')} placeholder="—" onChange={set('customerName')} />
        </div>
        <div>
          <label className={label} htmlFor="inc-wilaya">{A.event.wilaya}</label>
          <select id="inc-wilaya" className={input} value={value('wilaya')} onChange={set('wilaya')}>
            <option value="">—</option>
            {/* Une wilaya enregistrée hors de la liste (ne devrait pas arriver) reste lisible. */}
            {order.wilaya && !wilayas.some((w) => w.label === order.wilaya) && <option value={order.wilaya}>{order.wilaya}</option>}
            {wilayas.map((w) => <option key={w.id} value={w.label}>{`${w.id} ${w.ar}`}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="inc-commune">{A.event.commune}</label>
          <input id="inc-commune" className={input} value={value('commune')} placeholder="—" onChange={set('commune')} />
        </div>
        <div>
          <label className={label} htmlFor="inc-qty">{A.event.quantity}</label>
          <input id="inc-qty" type="number" min="1" max="10" dir="ltr" className={input} value={value('quantity')} onChange={set('quantity')} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" disabled={busy || !changed} onClick={save} className={btnSecondary}>{A.save}</button>
        <button type="button" disabled={busy || changed || missing.length > 0} onClick={() => setConfirm(true)} className={btnPrimary}>
          <CheckCircle2 size={14} />{I.convert}
        </button>
        {missing.length > 0 && <p className="font-inter text-xs text-slate-500">{I.missing}{missing.join('، ')}</p>}
      </div>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={I.convert}
        message={I.confirmConvert}
        confirmLabel={I.convert}
        busy={busy}
        onConfirm={async () => { if (await onConvert()) setConfirm(false); }}
      />
    </AdminCard>
  );
}
