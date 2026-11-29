import { useEffect, useState } from 'react';
import { AdminCard, btnPrimary, input, label } from '../adminUi';
import { fetchWilayas } from '../../../features/books/bookService';
import { S } from '../../../features/books/strings';
import { missingFields } from './orderScope';

const A = S.admin;
const I = A.incomplete;
const FIELD_LABEL = { customerName: A.event.customer_name, wilaya: A.event.wilaya, commune: A.event.commune };

/**
 * Une ligne INCOMPLÈTE (formulaire rempli, jamais envoyé — BOOKS_STORE.md §2quater) : au
 * téléphone, l'administration complète le nom, la wilaya (la liste du formulaire public), la
 * commune et la quantité. La sauvegarde qui rend les trois premiers présents en fait une
 * COMMANDE, toute seule (owner, 2026-11-29 : plus d'étape « convertir ») — prix figé au prix
 * en vigueur. Chaque champ changé est dans l'historique.
 */
export default function IncompleteOrderCard({ order, busy, onSave }) {
  const [wilayas, setWilayas] = useState([]);
  const [draft, setDraft] = useState({});
  useEffect(() => {
    fetchWilayas().then((d) => setWilayas(d.wilayas ?? [])).catch(() => setWilayas([]));
  }, []);

  const value = (key) => draft[key] ?? order[key] ?? '';
  const set = (key) => (event) => setDraft((d) => ({ ...d, [key]: event.target.value }));
  const changed = Object.keys(draft).length > 0;
  // Ce qui manquera APRÈS la sauvegarde : vide = elle fera de la ligne une commande.
  const missing = missingFields({ ...order, ...draft }).map((key) => FIELD_LABEL[key]);

  // Les quatre champs partent ensemble (le serveur n'historise que ceux qui changent) : une ligne
  // déjà complète (le visiteur avait tout rempli) devient ainsi une commande d'un clic.
  const save = async () => {
    const text = (key) => String(value(key)).trim() || null;
    const patch = {
      customerName: text('customerName'),
      wilaya: text('wilaya'),
      commune: text('commune'),
      quantity: Math.min(10, Math.max(1, Number(value('quantity')) || 1)),
    };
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
        <button type="button" disabled={busy || (!changed && missing.length > 0)} onClick={save} className={btnPrimary}>{A.save}</button>
        <p className="font-inter text-xs text-slate-500">{missing.length > 0 ? `${I.missing}${missing.join('، ')}` : I.becomesOrder}</p>
      </div>
    </AdminCard>
  );
}
