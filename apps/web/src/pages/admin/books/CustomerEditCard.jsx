import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AdminCard, btnPrimary, input, label } from '../adminUi';
import { fetchWilayas } from '../../../features/books/bookService';
import { S } from '../../../features/books/strings';
import { missingFields } from './orderScope';

const A = S.admin;
const I = A.incomplete;
const E = A.editCustomer;
const FIELD_LABEL = { customerName: A.event.customer_name, wilaya: A.event.wilaya, commune: A.event.commune };

/**
 * Les informations du client, corrigeables À TOUT MOMENT par l'administrateur et le « مسيّر
 * المكتبة » (owner, 2026-12-02) — nom, téléphone, wilaya (la liste du formulaire public),
 * commune, adresse, quantité ; chaque champ changé est dans l'historique (BOOKS_STORE.md §4).
 * - Ligne INCOMPLÈTE : la carte est ouverte (« إتمام الطلب ») ; la sauvegarde qui rend nom,
 *   wilaya et commune présents en fait une COMMANDE, toute seule (owner, 2026-11-29).
 * - COMMANDE : la carte est repliée ; nom, téléphone, wilaya et commune ne se vident pas (le
 *   serveur refuse). Une wilaya changée prend son tarif. Un colis déjà chez le transporteur
 *   n'est PAS modifié chez lui : la carte le dit.
 */
export default function CustomerEditCard({ order, busy, onSave }) {
  const [wilayas, setWilayas] = useState([]);
  const [draft, setDraft] = useState({});
  useEffect(() => {
    fetchWilayas().then((d) => setWilayas(d.wilayas ?? [])).catch(() => setWilayas([]));
  }, []);

  const incomplete = order.kind === 'incomplete';
  const value = (key) => draft[key] ?? order[key] ?? '';
  const set = (key) => (event) => setDraft((d) => ({ ...d, [key]: event.target.value }));
  const changed = Object.keys(draft).length > 0;
  // Ce qui manquera APRÈS la sauvegarde : vide = elle fera d'une ligne incomplète une commande.
  const missing = missingFields({ ...order, ...draft }).map((key) => FIELD_LABEL[key]);
  const blocked = incomplete ? !changed && missing.length > 0 : !changed || missing.length > 0 || !String(value('phone')).trim();

  // Une ligne incomplète : tous les champs partent (une ligne déjà complète devient une commande
  // d'un clic). Une commande : seulement ce qui a changé.
  const save = async () => {
    const text = (key) => String(value(key)).trim() || null;
    const all = {
      customerName: text('customerName'),
      phone: text('phone'),
      wilaya: text('wilaya'),
      commune: text('commune'),
      address: text('address'),
      quantity: Math.min(10, Math.max(1, Number(value('quantity')) || 1)),
    };
    const patch = incomplete ? all : Object.fromEntries(Object.keys(draft).map((key) => [key, all[key]]));
    if (incomplete && !patch.phone) delete patch.phone;
    if (await onSave(patch)) setDraft({});
  };

  const fields = (
    <>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div>
          <label className={label} htmlFor="cust-name">{A.event.customer_name}</label>
          <input id="cust-name" className={input} value={value('customerName')} placeholder="—" onChange={set('customerName')} />
        </div>
        <div>
          <label className={label} htmlFor="cust-phone">{E.phone}</label>
          <input id="cust-phone" type="tel" dir="ltr" className={input} value={value('phone')} onChange={set('phone')} />
        </div>
        <div>
          <label className={label} htmlFor="cust-qty">{A.event.quantity}</label>
          <input id="cust-qty" type="number" min="1" max="10" dir="ltr" className={input} value={value('quantity')} onChange={set('quantity')} />
        </div>
        <div>
          <label className={label} htmlFor="cust-wilaya">{A.event.wilaya}</label>
          <select id="cust-wilaya" className={input} value={value('wilaya')} onChange={set('wilaya')}>
            <option value="">—</option>
            {/* Une wilaya enregistrée hors de la liste (ne devrait pas arriver) reste lisible. */}
            {order.wilaya && !wilayas.some((w) => w.label === order.wilaya) && <option value={order.wilaya}>{order.wilaya}</option>}
            {wilayas.map((w) => <option key={w.id} value={w.label}>{`${w.id} ${w.ar}`}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="cust-commune">{A.event.commune}</label>
          <input id="cust-commune" className={input} value={value('commune')} placeholder="—" onChange={set('commune')} />
        </div>
        <div>
          <label className={label} htmlFor="cust-address">{A.address}</label>
          <input id="cust-address" className={input} value={value('address')} placeholder="—" onChange={set('address')} />
        </div>
      </div>
      {!incomplete && order.carrier && <p className="mt-3 font-inter text-xs text-amber-700">{E.carrierWarning}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" disabled={busy || blocked} onClick={save} className={btnPrimary}>{A.save}</button>
        <p className="font-inter text-xs text-slate-500">
          {missing.length > 0 ? `${incomplete ? I.missing : E.required}${missing.join('، ')}` : incomplete ? I.becomesOrder : E.feeHint}
        </p>
      </div>
    </>
  );

  if (incomplete) {
    return (
      <AdminCard title={I.title}>
        <p className="mb-4 font-inter text-sm text-slate-600">{I.hint}</p>
        {fields}
      </AdminCard>
    );
  }
  return (
    <details className="group rounded-2xl border border-slate-200 bg-white p-4">
      <summary className="flex cursor-pointer list-none items-center justify-between font-space text-sm font-bold text-slate-900">
        {E.title} <ChevronDown size={16} className="text-slate-400 transition group-open:rotate-180" />
      </summary>
      <div className="mt-4">{fields}</div>
    </details>
  );
}
