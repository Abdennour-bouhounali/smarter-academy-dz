import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Minus, Pencil, Plus } from 'lucide-react';
import { AdminCard, Num, btnPrimary, btnSecondary, input } from '../adminUi';
import Modal from '../../../components/admin/ui/Modal';
import SearchSelect from '../../../features/books/SearchSelect';
import { fetchWilayaPlaces, fetchWilayas } from '../../../features/books/bookService';
import { deliveryFeeFor } from '../../../features/books/delivery';
import { isValidPhone, normalizePhone } from '../../../features/books/orderValidation';
import { communeOptions, pickStopdesk, wilayaOptions } from '../../../features/books/places';
import { S, formatDa } from '../../../features/books/strings';
import { customerErrors, customerPatch } from './customerEdit';

const A = S.admin;
const I = A.incomplete;
const E = A.editCustomer;
const C = A.carrier;

// Téléphone d'abord : 50 px de haut, 16 px de texte (iOS ne zoome pas dans le champ).
const field = 'h-[50px] w-full rounded-xl border bg-white px-3 font-inter text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200';
const fieldLabel = 'mb-1 block font-inter text-sm font-semibold text-slate-700';
const errorText = 'mt-1 font-inter text-sm text-rose-600';
const border = (bad) => (bad ? 'border-rose-400' : 'border-slate-300 focus:border-blue-500');
const stepButton = 'flex h-[50px] w-14 items-center justify-center text-slate-700 enabled:hover:bg-slate-100 enabled:active:bg-slate-200 disabled:opacity-30';

/** Les communes et les bureaux d'une wilaya du transporteur (`null` tant qu'ils ne sont pas lus). */
function useWilayaPlaces(wilayaId) {
  const [places, setPlaces] = useState(null);
  useEffect(() => {
    const id = Number(wilayaId);
    if (!id) return undefined;
    let alive = true;
    fetchWilayaPlaces(id)
      .then((loaded) => { if (alive) setPlaces({ id, ...loaded }); })
      .catch(() => { if (alive) setPlaces({ id, communes: [], stopdesks: [] }); });
    return () => { alive = false; };
  }, [wilayaId]);
  return places && places.id === Number(wilayaId) ? places : null;
}

/**
 * Le formulaire du client d'une commande — TÉLÉPHONE D'ABORD (owner, 2026-12-02 : « easy and
 * mobile first ») : une colonne sous `sm`, des champs de 50 px, le bon clavier pour chaque champ,
 * la wilaya et la commune par les listes À CHERCHER du formulaire public (`SearchSelect`), tirées
 * du TRANSPORTEUR (jamais d'une liste figée, owner 2026-12-02), le bureau d'une commande « au
 * bureau », la quantité au pouce (− / +), l'erreur en arabe sous son champ, et ce que la sauvegarde
 * change (frais, total) dit AVANT d'enregistrer. Les règles sont dans `customerEdit.js` (testé).
 * BOOKS_STORE.md §4.
 */
function CustomerForm({ order, draft, setDraft, wilayas, touched, touch }) {
  const communeRef = useRef(null);
  const incomplete = order.kind === 'incomplete';
  const value = (key) => draft[key] ?? order[key] ?? '';
  const set = (key, next) => setDraft((d) => ({ ...d, [key]: next }));
  const errors = customerErrors({ ...order, ...draft }, incomplete);
  const shown = (key) => (touched[key] && errors[key] ? E.errors[errors[key]] : null);

  const wilayaId = value('wilayaId');
  const selectedWilaya = wilayas.find((w) => w.id === Number(wilayaId)) ?? null;
  const places = useWilayaPlaces(selectedWilaya?.id);
  const wilayaChoices = useMemo(() => {
    const list = wilayaOptions(wilayas);
    // Une ancienne commande sans numéro de wilaya garde son nom écrit, choisi, jusqu'à ce qu'on le change.
    return !order.wilayaId && order.wilaya ? [{ value: '', label: order.wilaya, terms: [order.wilaya] }, ...list] : list;
  }, [wilayas, order.wilayaId, order.wilaya]);
  const currentCommune = value('commune');
  const communeChoices = useMemo(() => {
    const list = communeOptions(places?.communes, order.deliveryMode, S.order.communeNotHome);
    // La commune déjà enregistrée, absente de la liste du transporteur (les anciennes commandes l'ont
    // en arabe), reste choisie.
    return currentCommune && !list.some((c) => c.value === currentCommune) ? [{ value: currentCommune, label: currentCommune, terms: [currentCommune] }, ...list] : list;
  }, [places, order.deliveryMode, currentCommune]);

  // Le bureau : seulement pour une commande « au bureau ». Une autre wilaya le remet à zéro ; son seul
  // bureau est alors présélectionné (le serveur fait de même).
  const desk = order.deliveryMode === 'desk';
  const wilayaChanged = draft.wilayaId !== undefined && Number(draft.wilayaId) !== Number(order.wilayaId ?? 0);
  const deskValue = draft.stopdeskCode !== undefined ? draft.stopdeskCode : (order.stopdesk?.code ?? '');
  useEffect(() => {
    if (!desk || !wilayaChanged || !places || draft.stopdeskCode) return;
    const only = pickStopdesk('', places.stopdesks);
    if (only) setDraft((d) => ({ ...d, stopdeskCode: only }));
  }, [desk, wilayaChanged, places, draft.stopdeskCode, setDraft]);
  const deskList = places?.stopdesks ?? [];
  // Le bureau déjà enregistré reste lisible tant que la liste n'est pas lue (ou s'il en est sorti).
  const deskShownInList = deskList.some((d) => d.code === deskValue);
  const chosenDesk = deskList.find((d) => d.code === deskValue) ?? null;

  const pickWilaya = useCallback((id) => {
    // Une autre wilaya : sa commune et son bureau sont à rechoisir (ceux d'avant n'en font pas partie).
    setDraft((d) => (Number(d.wilayaId ?? order.wilayaId ?? 0) === Number(id) ? d : { ...d, wilayaId: id, commune: '', stopdeskCode: '' }));
    touch('wilaya');
    requestAnimationFrame(() => communeRef.current?.focus());
  }, [order.wilayaId, setDraft, touch]);
  const pickCommune = useCallback((commune) => { setDraft((d) => ({ ...d, commune })); touch('commune'); }, [setDraft, touch]);

  const quantity = Number(value('quantity')) || 1;
  const step = (delta) => set('quantity', Math.min(10, Math.max(1, quantity + delta)));

  // Ce que la sauvegarde changera au montant : une wilaya changée prend son tarif (le serveur
  // fait de même), une quantité changée change le total.
  const fee = wilayaChanged && order.deliveryMode ? deliveryFeeFor(selectedWilaya, order.deliveryMode) : order.deliveryFee;
  const moneyChanges = !incomplete && (wilayaChanged || quantity !== order.quantity);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className={fieldLabel} htmlFor="cust-name">{A.event.customer_name}</label>
        <input
          id="cust-name" className={`${field} ${border(shown('customerName'))}`} value={value('customerName')} autoComplete="off" enterKeyHint="next"
          aria-invalid={Boolean(shown('customerName')) || undefined} onChange={(e) => set('customerName', e.target.value)} onBlur={() => touch('customerName')}
        />
        {shown('customerName') && <p className={errorText}>{shown('customerName')}</p>}
      </div>
      <div>
        <label className={fieldLabel} htmlFor="cust-phone">{E.phone}</label>
        <input
          id="cust-phone" type="tel" inputMode="tel" dir="ltr" autoComplete="off" enterKeyHint="next" className={`${field} text-start ${border(shown('phone'))}`}
          value={value('phone')} aria-invalid={Boolean(shown('phone')) || undefined} onChange={(e) => set('phone', e.target.value)}
          onBlur={() => { touch('phone'); if (isValidPhone(value('phone'))) set('phone', normalizePhone(value('phone'))); }}
        />
        {shown('phone') && <p className={errorText}>{shown('phone')}</p>}
      </div>
      <div className="min-w-0">
        <SearchSelect
          id="cust-wilaya" label={A.event.wilaya} value={wilayaId === '' || wilayaId === null ? '' : Number(wilayaId)} options={wilayaChoices} onChange={pickWilaya}
          placeholder={S.order.wilayaPlaceholder} searchPlaceholder={S.order.wilayaSearch} emptyText={S.order.wilayaEmpty}
          loading={!wilayas.length} invalid={Boolean(shown('wilaya'))}
        />
        {shown('wilaya') && <p className={errorText}>{shown('wilaya')}</p>}
      </div>
      <div className="min-w-0">
        <SearchSelect
          ref={communeRef} id="cust-commune" label={A.event.commune} value={currentCommune} options={communeChoices} onChange={pickCommune}
          placeholder={S.order.communePlaceholder} searchPlaceholder={S.order.communeSearch} emptyText={S.order.communeEmpty}
          disabled={!selectedWilaya && !currentCommune} disabledHint={S.order.communeDisabled} loading={Boolean(selectedWilaya) && !places} invalid={Boolean(shown('commune'))}
        />
        {shown('commune') && <p className={errorText}>{shown('commune')}</p>}
      </div>
      {desk && (
        <div className="min-w-0 sm:col-span-2">
          <label className={fieldLabel} htmlFor="cust-desk">{C.stopdesk}</label>
          {places && deskList.length === 0 ? <p className="font-inter text-sm text-amber-700">{C.noStopdesk}</p> : (
            <select id="cust-desk" dir="ltr" className={`${input} h-[50px] text-base`} value={deskValue} onChange={(e) => set('stopdeskCode', e.target.value)}>
              <option value="">{C.pickStopdesk}</option>
              {!deskShownInList && deskValue && order.stopdesk?.code === deskValue && <option value={deskValue}>{`${deskValue} — ${order.stopdesk.name ?? ''}`}</option>}
              {deskList.map((d) => <option key={d.code} value={d.code}>{`${d.code} — ${d.name}${d.commune ? ` (${d.commune})` : ''}`}</option>)}
            </select>
          )}
          {chosenDesk?.address && (
            <p className="mt-1 font-inter text-xs text-slate-500">
              <span dir="ltr" lang="fr">{chosenDesk.address}</span>
              {chosenDesk.map && <> · <a href={chosenDesk.map} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-700 hover:underline">{S.order.map}</a></>}
            </p>
          )}
        </div>
      )}
      <div>
        <span className={fieldLabel} id="cust-qty-label">{E.quantity}</span>
        <div role="group" aria-labelledby="cust-qty-label" className="flex h-[52px] items-center justify-between overflow-hidden rounded-xl border border-slate-300 bg-white">
          <button type="button" onClick={() => step(-1)} disabled={quantity <= 1} aria-label={E.less} className={stepButton}><Minus size={20} /></button>
          <Num className="font-space text-xl font-bold text-slate-900">{quantity}</Num>
          <button type="button" onClick={() => step(1)} disabled={quantity >= 10} aria-label={E.more} className={stepButton}><Plus size={20} /></button>
        </div>
      </div>
      <div>
        <label className={fieldLabel} htmlFor="cust-address">{E.address}</label>
        <input id="cust-address" className={`${field} ${border(false)}`} value={value('address')} autoComplete="off" enterKeyHint="done" onChange={(e) => set('address', e.target.value)} />
      </div>

      {moneyChanges && (
        <p className="rounded-xl bg-slate-50 p-3 font-inter text-sm text-slate-700 sm:col-span-2">
          {wilayaChanged && <span className="block">{E.newFee} <Num className="font-semibold text-slate-900">{fee === null ? A.deliveryUnset : formatDa(fee)}</Num></span>}
          <span className="block">{A.newTotal} <Num className="font-space font-bold text-slate-900">{formatDa(order.unitPrice * quantity + (fee ?? 0))}</Num></span>
        </p>
      )}
      {!incomplete && order.carrier && <p className="font-inter text-sm text-amber-700 sm:col-span-2">{E.carrierWarning}</p>}
    </div>
  );
}

/** Les listes et l'état partagés par la carte (ligne incomplète) et la feuille (commande). */
function useCustomerEdit(order, onSave) {
  const [wilayas, setWilayas] = useState([]);
  const [draft, setDraft] = useState({});
  const [touched, setTouched] = useState({});
  useEffect(() => {
    fetchWilayas().then((d) => setWilayas(d.wilayas ?? [])).catch(() => setWilayas([]));
  }, []);
  const touch = useCallback((key) => setTouched((t) => (t[key] ? t : { ...t, [key]: true })), []);
  const incomplete = order.kind === 'incomplete';
  const errors = customerErrors({ ...order, ...draft }, incomplete);
  const patch = customerPatch(order, draft, incomplete);
  const reset = () => { setDraft({}); setTouched({}); };
  const save = async () => {
    if (Object.keys(errors).length > 0) {
      setTouched({ customerName: true, phone: true, wilaya: true, commune: true });
      return false;
    }
    const ok = await onSave(patch);
    if (ok) reset();
    return ok;
  };
  return { form: { order, draft, setDraft, wilayas, touched, touch }, errors, patch, save, reset };
}

/** Ligne INCOMPLÈTE : la carte ouverte « إتمام الطلب » — complète, elle devient une commande. */
function IncompleteCard({ order, busy, onSave }) {
  const { form, errors, patch, save } = useCustomerEdit(order, onSave);
  const values = { ...order, ...form.draft };
  const missing = [
    [!String(values.customerName ?? '').trim(), 'customer_name'],
    [!Number(values.wilayaId) && !String(values.wilaya ?? '').trim(), 'wilaya'],
    [!String(values.commune ?? '').trim(), 'commune'],
  ].filter(([absent]) => absent).map(([, name]) => A.event[name]);
  return (
    <AdminCard title={I.title}>
      <p className="mb-4 font-inter text-sm text-slate-600">{I.hint}</p>
      <CustomerForm {...form} />
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        <button type="button" disabled={busy || Object.keys(errors).length > 0 || patch === null} onClick={save} className={`${btnPrimary} h-12 justify-center px-6 text-base sm:h-auto sm:text-sm`}>{A.save}</button>
        <p className="font-inter text-sm text-slate-500">{missing.length > 0 ? `${I.missing}${missing.join('، ')}` : I.becomesOrder}</p>
      </div>
    </AdminCard>
  );
}

/** COMMANDE : le bouton « تعديل » de la carte du client, et sa feuille (plein écran sur téléphone). */
function OrderEdit({ order, busy, onSave, problem }) {
  const [open, setOpen] = useState(false);
  const { form, patch, save, reset } = useCustomerEdit(order, onSave);
  const close = () => { setOpen(false); reset(); };
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`${btnSecondary} h-11 px-4`}><Pencil size={15} />{E.edit}</button>
      <Modal
        sheet open={open} onClose={close} title={E.title} closeLabel={A.back} size="lg"
        footer={(
          <button type="button" disabled={busy || patch === null} onClick={async () => { if (await save()) setOpen(false); }} className={`${btnPrimary} h-12 flex-1 justify-center text-base sm:h-auto sm:flex-none sm:px-6 sm:text-sm`}>
            {E.save}
          </button>
        )}
      >
        {problem && <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 font-inter text-sm text-rose-700">{problem}</p>}
        <CustomerForm {...form} />
        <p className="mt-4 font-inter text-xs text-slate-500">{E.feeHint}</p>
      </Modal>
    </>
  );
}

/**
 * Les informations du client, corrigeables À TOUT MOMENT par l'administrateur et le « مسؤول
 * المبيعات » (owner, 2026-12-02). `variant="button"` : le bouton « تعديل » (dans la carte du
 * client d'une commande) ; sinon la carte « إتمام الطلب » d'une ligne incomplète.
 */
export default function CustomerEditCard({ order, busy, onSave, problem, variant }) {
  if (variant === 'button') return order.kind === 'incomplete' ? null : <OrderEdit order={order} busy={busy} onSave={onSave} problem={problem} />;
  return order.kind === 'incomplete' ? <IncompleteCard order={order} busy={busy} onSave={onSave} /> : null;
}
