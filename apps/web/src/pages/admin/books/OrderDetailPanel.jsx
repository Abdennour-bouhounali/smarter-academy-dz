import { useCallback, useContext, useEffect, useState } from 'react';
import { AlertTriangle, Phone, Trash2, MapPin, ChevronDown, Undo2 } from 'lucide-react';
import { AuthContext } from '../../../context/AuthContext';
import { AdminCard, formatDate, Num, btnPrimary, btnDanger, input, label } from '../adminUi';
import { ConfirmDialog } from '../../../components/admin/ui/Modal';
import { LoadingState, ErrorState } from '../../../components/admin/ui/states';
import { useAdminResource } from '../../../hooks/useAdminResource';
import {
  fetchBookOrder, updateBookOrder, updateBookOrderStatus,
  addBookOrderPayment, removeBookOrderPayment, deleteBookOrder, fetchWilayas,
} from '../../../features/books/bookService';
import { S, formatDa } from '../../../features/books/strings';
import { DELIVERY_MODES, deliveryFeeFor } from '../../../features/books/delivery';
import { Pill, PAYMENT_TONES, CallControl, ChangeText, DeliveryControl, CopyPhone, deliveryKey, describeCallChange } from './orderUi';
import { missingFields, shown } from './orderScope';
import CustomerEditCard from './CustomerEditCard';
import CarrierCard from './CarrierCard';

const A = S.admin;
/**
 * Toute commande se supprime depuis sa fiche (owner, 2026-12-13) — sauf un colis encore chez le transporteur
 * (envoyé, ni livré ni retourné) : il y serait orphelin. Le serveur applique la même règle (`BookOrder::isDeletable`).
 */
const heldByCarrier = (o) => Boolean(o.carrier) && !['delivered', 'returned'].includes(o.deliveryStatus);

/** L'avertissement de la suppression : QUELLE commande, ce qui disparaît avec elle, et que rien ne la ramène. */
function DeleteWarning({ order: o }) {
  const D = A.deleteWarning;
  const incomplete = o.kind === 'incomplete';
  const lost = [
    !incomplete && D.lostStats,
    o.paidAmount > 0 && D.lostPayments(formatDa(o.paidAmount)),
    o.carrier && D.lostCarrier,
    D.lostHistory,
  ].filter(Boolean);
  return (
    <div className="space-y-3 font-inter text-sm text-slate-700">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <p className="font-semibold text-slate-900">
          {incomplete ? A.incomplete.mark : <span className="font-mono-jetbrains text-violet-700"><Num>{o.reference}</Num></span>}
          {' · '}{shown(o.customerName)}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          <bdi dir="ltr">{o.phone}</bdi> · <Num>{formatDa(o.total)}</Num> · {A.callStatus[o.callStatus] ?? o.callStatus}
          {o.deliveryStatus && <> · {A.deliveryStatus[deliveryKey(o.deliveryStatus)] ?? o.deliveryStatus}</>}
        </p>
      </div>
      <div role="alert" className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-800">
        <AlertTriangle size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
        <div>
          <p className="font-semibold">{D.irreversible}</p>
          <ul className="mt-1 list-disc space-y-0.5 ps-4 text-xs">{lost.map((line) => <li key={line}>{line}</li>)}</ul>
        </div>
      </div>
      {/* Une commande vivante : le motif le plus fréquent d'une erreur — la dire en clair. */}
      {!incomplete && o.callStatus !== 'cancelled' && o.deliveryStatus !== 'returned' && <p className="text-xs text-slate-500">{D.preferCancel}</p>}
    </div>
  );
}

/** Le libellé d'une valeur d'événement de l'historique, selon son type. */
function eventValue(type, value) {
  if (type === 'call_status') return A.callStatus[value] ?? value;
  if (type === 'delivery_status') return A.deliveryStatus[deliveryKey(value)] ?? value;
  if (type === 'whatsapp_status') return A.customerWhatsapp.status[value] ?? value;
  if (type === 'delivered_by') return A.deliveredBy[value] ?? value;
  // `kind` (incomplète → commande) et la création d'une ligne incomplète.
  if (type === 'kind' || value === 'incomplete') return A.orderKind[value] ?? value;
  // `status` et `created` d'avant le 2026-11-24 : l'ancien état unique.
  return A.callStatus[value] ?? A.legacyStatus[value] ?? value;
}

/**
 * La source d'une commande en une ligne : l'annonce et sa campagne quand elles sont connues,
 * « فيسبوك / إنستغرام » sans annonce connue, le `utm_source` d'une autre origine ; `null` sinon.
 */
function sourceText(source) {
  if (!source) return null;
  const O = A.orderSource;
  if (source.kind === 'ad') {
    const name = source.adName ?? `${O.ad} ${source.adId ?? ''}`.trim();
    return source.campaignName ? `${name} · ${source.campaignName}` : name;
  }
  if (source.kind === 'meta') return O.meta;
  if (source.kind === 'other') return source.utmSource ?? O.other;
  return null;
}

/**
 * La fiche d'une commande, rangée de haut en bas dans l'ordre du travail : qui appeler,
 * où en est la commande, combien, puis la livraison, les paiements et l'historique.
 * Montée dans la fenêtre ouverte depuis la liste (`BookOrders`) et dans la page
 * `/admin/livres/commandes/:id` (lien d'une notification).
 */
export default function OrderDetailPanel({ orderId, onLoaded, onChange, onDeleted }) {
  const { token } = useContext(AuthContext);
  const loader = useCallback((t) => fetchBookOrder(t, orderId), [orderId]);
  const { data, loading, error, reload, setData } = useAdminResource(loader, [loader]);

  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const [fee, setFee] = useState(null);
  const [note, setNote] = useState(null);
  const [mode, setMode] = useState(null);
  // Le frais a-t-il été saisi À LA MAIN (il fait alors autorité), ou posé par le changement de mode ?
  const [feeManual, setFeeManual] = useState(false);
  const [wilayas, setWilayas] = useState([]);
  useEffect(() => { fetchWilayas().then((d) => setWilayas(d.wilayas ?? [])).catch(() => setWilayas([])); }, []);
  const [pay, setPay] = useState({ kind: 'payment', amount: '', method: 'cash_on_delivery', note: '' });
  const [confirmDelete, setConfirmDelete] = useState(false);
  // Le dernier changement de l'appel fait ICI, pour « تراجع » (§2nonies) — la page seule n'a pas la barre de la liste.
  const [sheetChange, setSheetChange] = useState(null);
  const loaded = data?.order;
  // Le titre de la fenêtre ou de la page (la référence) vient de la fiche chargée.
  useEffect(() => { if (loaded) onLoaded?.(loaded); }, [loaded?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <LoadingState rows={6} />;
  if (error || !data) return <ErrorState message={error} onRetry={reload} />;
  const o = data.order;

  const run = async (action) => {
    setBusy(true);
    setProblem(null);
    try {
      const result = await action();
      if (result?.order) {
        setData({ order: result.order });
        // La commande d'AVANT aussi : la liste en tire la barre « تراجع » (§2nonies).
        onChange?.(result.order, o);
      }
      return true;
    } catch (caught) {
      setProblem(caught.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const feeValue = fee ?? (o.deliveryFee ?? '');
  const noteValue = note ?? (o.adminNote ?? '');
  // Changer le mode CHANGE le frais (owner, 2026-12-02) : dès le choix, le champ montre le tarif de
  // la wilaya pour ce mode — ce que l'on voit est ce qui sera enregistré. Le serveur applique la
  // même règle (`DeliveryFees::whenModeBecomes`) même si le tarif n'a pas pu être chargé ici.
  // Un frais retapé à la main ensuite fait autorité (`deliveryFeeManual`).
  const modeValue = mode ?? (o.deliveryMode ?? '');
  const modeChanged = mode !== null && mode !== (o.deliveryMode ?? '');
  const tariffFor = (value) => deliveryFeeFor(wilayas.find((w) => w.id === o.wilayaId), value);
  const pickMode = (value) => {
    setMode(value);
    const tariff = value === (o.deliveryMode ?? '') ? null : tariffFor(value);
    setFee(tariff === null ? null : String(tariff));
    setFeeManual(false);
  };
  const feeFollowsMode = modeChanged && !feeManual && fee !== null;
  const saveDetails = () => run(() => updateBookOrder(token, o.id, {
    deliveryFee: feeValue === '' ? null : Number(feeValue),
    deliveryFeeManual: feeManual,
    adminNote: noteValue,
    ...(mode !== null ? { deliveryMode: mode === '' ? null : mode } : {}),
  })).then((ok) => { if (ok) { setFee(null); setNote(null); setMode(null); setFeeManual(false); } });

  const submitPayment = async (event) => {
    event.preventDefault();
    const ok = await run(() => addBookOrderPayment(token, o.id, { ...pay, amount: Number(pay.amount), note: pay.note || null }));
    if (ok) setPay({ kind: 'payment', amount: '', method: 'cash_on_delivery', note: '' });
  };

  const remaining = Math.max(0, o.total - o.paidAmount);
  const incomplete = o.kind === 'incomplete';
  const missing = missingFields(o);
  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
      <p className="font-inter text-xs text-slate-500">
        {o.book?.title ?? ''} · {formatDate(o.createdAt, { withTime: true })}
        {/* Renumérotée le 2026-11-29 : l'ancien numéro, celui que le client a reçu. */}
        {o.legacyReference && o.kind !== 'incomplete' && <> · {A.legacyReference} <span dir="ltr" className="font-mono-jetbrains">{o.legacyReference}</span></>}
        {/* D'où vient la commande (BOOKS_STORE.md §6sexies c) : rien quand elle est inconnue. */}
        {sourceText(o.source) && <> · {A.orderSource.label}: <bdi className="text-slate-700">{sourceText(o.source)}</bdi></>}
      </p>
        {/* « حذف الطلب » en tête de la fiche, toujours visible ; un colis chez le transporteur le désactive (le motif au survol). */}
        <span title={heldByCarrier(o) ? A.deleteWarning.blockedByCarrier : undefined} className="shrink-0">
          <button type="button" disabled={busy || heldByCarrier(o)} onClick={() => setConfirmDelete(true)} className={`${btnDanger} disabled:cursor-not-allowed disabled:opacity-50`}>
            <Trash2 size={14} />{A.deleteOrder}
          </button>
        </span>
      </div>
      {heldByCarrier(o) && <p className="-mt-3 text-end font-inter text-[11px] text-slate-400">{A.deleteWarning.blockedByCarrier}</p>}
      {problem && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 font-inter text-sm text-rose-700">{problem}</p>}

      {/* 1. Le client et les deux états : tout ce qu'il faut pour l'appel. */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* « تعديل » : la feuille du client, plein écran sur téléphone (CustomerEditCard). */}
        <AdminCard title={A.customer} actions={<CustomerEditCard variant="button" order={o} busy={busy} problem={problem} onSave={(patch) => run(() => updateBookOrder(token, o.id, patch))} />}>
          <p className="font-space text-lg font-bold text-slate-900">{shown(o.customerName)}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2 font-inter text-sm font-semibold text-slate-800">
            <CopyPhone phone={o.phone} />
            <a href={`tel:${o.phone}`} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"><Phone size={13} />{A.call}</a>
          </div>
          {o.email && <a href={`mailto:${o.email}`} dir="ltr" className="block font-inter text-sm text-blue-700 hover:underline">{o.email}</a>}
          <dl className="mt-3 space-y-2 font-inter text-sm">
            <div className="flex items-start gap-1.5"><MapPin size={14} className="mt-0.5 shrink-0 text-slate-400" /><dd><bdi>{shown(o.wilaya)}</bdi> — <bdi>{shown(o.commune)}</bdi>{o.deliveryMode && <span className="text-slate-500"> · {A.deliveryModes[o.deliveryMode]}</span>}{o.stopdesk && <span className="text-slate-500"> · <bdi className="font-semibold text-slate-700">{o.stopdesk.name ?? o.stopdesk.code}</bdi></span>}</dd></div>
            {/* Plus demandée depuis le 2026-11-13 : seules les commandes plus anciennes en ont une. */}
            {o.address && <div><dt className="text-xs text-slate-500">{A.address}</dt><dd>{o.address}</dd></div>}
            {o.customerNote && <div><dt className="text-xs text-slate-500">{A.customerNote}</dt><dd>{o.customerNote}</dd></div>}
          </dl>
        </AdminCard>

        <AdminCard title={A.columns.status}>
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="font-inter text-xs font-semibold text-slate-500">{A.columns.call}</span>
              <CallControl
                order={o}
                disabled={busy}
                withRemove
                onPatch={async (patch) => {
                  const before = o;
                  let after = null;
                  const ok = await run(async () => { const r = await updateBookOrderStatus(token, o.id, patch); after = r.order; return r; });
                  if (ok && after) setSheetChange(describeCallChange(before, after));
                }}
              />
            </div>
            {sheetChange && (
              <p className="flex flex-wrap items-center justify-end gap-2 font-inter text-xs text-slate-500">
                <ChangeText change={sheetChange} />
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => { if (await run(() => updateBookOrderStatus(token, o.id, sheetChange.before))) setSheetChange(null); }}
                  className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-1 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  <Undo2 size={12} aria-hidden="true" />{A.undo.undo}
                </button>
              </p>
            )}
            {/* Qui porte le colis (BOOKS_STORE.md §2duodecies) : la société, ou moi — « أوصله أنا ». */}
            <div className="flex items-center justify-between gap-3">
              <span className="font-inter text-xs font-semibold text-slate-500">{A.deliveredBy.label}</span>
              <div role="radiogroup" aria-label={A.deliveredBy.label} className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-0.5">
                {['carrier', 'self'].map((by) => {
                  const on = (o.deliveredBy ?? 'carrier') === by;
                  const locked = by === 'self' && Boolean(o.carrier);
                  return (
                    <button
                      key={by}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      disabled={busy || locked}
                      title={locked ? A.deliveredBy.carrierLocked : undefined}
                      onClick={() => !on && run(() => updateBookOrderStatus(token, o.id, { deliveredBy: by }))}
                      className={`rounded-full px-3 py-1 font-inter text-xs font-bold transition disabled:cursor-not-allowed ${on ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-white disabled:opacity-50'}`}
                    >
                      {A.deliveredBy[by]}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-inter text-xs font-semibold text-slate-500">{A.columns.delivery}</span>
              {/* Le transporteur : l'état se LIT, il vient de lui (owner, 2026-11-30). Moi : je le choisis. */}
              <DeliveryControl order={o} mark={false} disabled={busy} onChange={(deliveryStatus) => run(() => updateBookOrderStatus(token, o.id, { deliveryStatus }))} />
            </div>
            {o.deliveredBy === 'self' && <p className="font-inter text-xs text-blue-700">{A.deliveredBy.selfHint}</p>}
            {/* Une ligne incomplète : le colis attend nom, wilaya et commune — la fiche le dit. */}
            {incomplete && missing.length > 0 && <p className="font-inter text-xs text-amber-700">{A.incomplete.noParcel}</p>}
            <div className="flex items-center justify-between gap-3">
              <span className="font-inter text-xs font-semibold text-slate-500">{A.columns.payment}</span>
              <Pill tone={PAYMENT_TONES[o.paymentStatus]}>{A.payment[o.paymentStatus]}</Pill>
            </div>
          </div>
        </AdminCard>
      </div>

      {/* 1bis. Une ligne incomplète : la compléter au téléphone ; complète, elle devient une commande. */}
      <CustomerEditCard order={o} busy={busy} onSave={(patch) => run(() => updateBookOrder(token, o.id, patch))} />

      {/* 1ter. Le transporteur : envoyer la commande confirmée en un clic, puis suivre son colis. */}
      {o.deliveredBy !== 'self' && <CarrierCard order={o} token={token} busy={busy} run={run} />}

      {/* 2. Les montants. */}
      <div className="grid grid-cols-2 gap-3 text-center md:grid-cols-4">
        <div className="rounded-xl bg-slate-50 p-3"><p className="font-inter text-xs text-slate-500">{formatDa(o.unitPrice)} × <Num>{o.quantity}</Num></p>{incomplete && <p className="font-inter text-[11px] text-slate-400">{A.incomplete.currentPrice}</p>}<Num className="font-space text-lg font-bold">{formatDa(o.subtotal)}</Num></div>
        <div className="rounded-xl bg-slate-50 p-3"><p className="font-inter text-xs text-slate-500">{S.order.delivery}</p>{o.deliveryFee === null ? <p className="font-inter text-sm text-slate-500">{A.deliveryUnset}</p> : <Num className="font-space text-lg font-bold">{formatDa(o.deliveryFee)}</Num>}</div>
        <div className="rounded-xl bg-emerald-50 p-3"><p className="font-inter text-xs text-emerald-700">{A.paid}</p><Num className="font-space text-lg font-bold text-emerald-700">{formatDa(o.paidAmount)}</Num></div>
        <div className="rounded-xl bg-amber-50 p-3"><p className="font-inter text-xs text-amber-700">{A.remaining}{' / '}{formatDa(o.total)}</p><Num className="font-space text-lg font-bold text-amber-700">{formatDa(remaining)}</Num></div>
      </div>

      {/* 3. Livraison et note interne. */}
      <AdminCard title={A.deliveryFee}>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className={label} htmlFor="dmode">{A.deliveryMode}</label>
            <select id="dmode" className={input} value={modeValue} onChange={(e) => pickMode(e.target.value)}>
              <option value="">—</option>
              {DELIVERY_MODES.map((m) => <option key={m} value={m}>{A.deliveryModes[m]}</option>)}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="fee">{A.deliveryFee}</label>
            <input id="fee" type="number" min="0" dir="ltr" placeholder={A.deliveryUnset} className={input} value={feeValue} onChange={(e) => { setFee(e.target.value); setFeeManual(true); }} />
            {feeFollowsMode && <p className="mt-1 font-inter text-xs font-semibold text-emerald-700">{A.feeFollowsMode}</p>}
          </div>
          <div>
            <label className={label} htmlFor="anote">{A.adminNote}</label>
            <input id="anote" className={input} value={noteValue} onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>
        {modeChanged && o.carrier && <p className="mt-3 font-inter text-xs text-amber-700">{o.carrier.ready ? A.editCustomer.carrierWillClaim : A.editCustomer.carrierWillUpdate}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" disabled={busy || (fee === null && note === null && mode === null)} onClick={saveDetails} className={btnPrimary}>{A.save}</button>
          {/* Le total qui sera demandé au client, avant même d'enregistrer. */}
          {fee !== null && <p className="font-inter text-sm text-slate-700">{A.newTotal} <Num className="font-space font-bold text-slate-900">{formatDa(o.subtotal + (Number(feeValue) || 0))}</Num></p>}
        </div>
      </AdminCard>

      {/* 4. Paiements — repliés : « Livrée » encaisse toute seule (ligne automatique, BOOKS_STORE.md
          §2quinquies). On les ouvre pour une correction, un remboursement, un CCP avant livraison. */}
      <details className="group rounded-2xl border border-slate-200 bg-white p-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-space text-sm font-bold text-slate-900">
          <span>{A.payments} <span className="font-inter text-xs font-semibold text-slate-500">· {A.paid} <Num>{formatDa(o.paidAmount)}</Num></span></span>
          <ChevronDown size={16} className="text-slate-400 transition group-open:rotate-180" />
        </summary>
        <div className="mt-3">
        {o.payments.length === 0 ? <p className="mb-4 font-inter text-sm text-slate-500">{A.noPayments}</p> : (
          <ul className="mb-4 divide-y divide-slate-100">
            {o.payments.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 font-inter text-sm">
                <span>
                  <span className={p.kind === 'refund' ? 'font-bold text-rose-600' : 'font-bold text-emerald-700'}>{A.kind[p.kind]} <Num>{formatDa(p.amount)}</Num></span>
                  <span className="text-slate-500"> · {p.automatic ? A.automaticPayment : A.method[p.method]} · {formatDate(p.receivedAt, { withTime: true })}{p.note ? ` · ${p.note}` : ''}</span>
                </span>
                {/* La ligne automatique suit l'état « Livrée » : elle ne se supprime pas à la main. */}
                {p.automatic
                  ? <span className="font-inter text-[11px] text-slate-400">{A.automaticHint}</span>
                  : <button type="button" disabled={busy} aria-label={A.remove} onClick={() => window.confirm(A.confirmRemovePayment) && run(() => removeBookOrderPayment(token, p.id))} className="text-slate-400 hover:text-rose-600"><Trash2 size={15} /></button>}
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={submitPayment} className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 xl:grid-cols-4">
          <select aria-label={A.addPayment} className={input} value={pay.kind} onChange={(e) => setPay({ ...pay, kind: e.target.value })}>
            {Object.entries(A.kind).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <input required type="number" min="1" dir="ltr" placeholder={A.amount} aria-label={A.amount} className={input} value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} />
          <select aria-label={A.method_} className={input} value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}>
            {Object.entries(A.method).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <input placeholder={A.paymentNote} aria-label={A.paymentNote} className={input} value={pay.note} onChange={(e) => setPay({ ...pay, note: e.target.value })} />
          <div className="col-span-2 flex justify-end xl:col-span-4"><button type="submit" disabled={busy} className={btnPrimary}>{A.addPayment}</button></div>
        </form>
        </div>
      </details>

      {/* 5. Historique, replié : on le consulte, on ne le lit pas à chaque appel. */}
      <details className="group rounded-2xl border border-slate-200 bg-white p-4">
        <summary className="flex cursor-pointer list-none items-center justify-between font-space text-sm font-bold text-slate-900">
          {A.history} <ChevronDown size={16} className="text-slate-400 transition group-open:rotate-180" />
        </summary>
        <ol className="mt-3 space-y-2 font-inter text-sm">
          {o.events.map((e) => (
            <li key={e.id} className="flex flex-wrap gap-x-2 text-slate-700">
              <span className="font-semibold">{A.event[e.type] ?? e.type}</span>
              {(e.from || e.to) && (
                <span className="text-slate-500">
                  {['status', 'call_status', 'delivery_status', 'whatsapp_status'].includes(e.type) && <span dir="ltr" lang="fr">{eventValue(e.type, e.from)} → {eventValue(e.type, e.to)}</span>}
                  {e.type === 'call_attempts' && <span dir="ltr"><Num>{e.from}</Num> → <Num>{e.to}</Num></span>}
                  {e.type === 'created' && <span dir="ltr" lang="fr">{eventValue(e.type, e.to)}</span>}
                  {e.type === 'kind' && <span dir="ltr" lang="fr">{eventValue(e.type, e.from)} → {eventValue(e.type, e.to)}</span>}
                  {['customer_name', 'phone', 'wilaya', 'commune', 'stopdesk', 'address', 'quantity'].includes(e.type) && <span><bdi>{shown(e.from)}</bdi> ← <bdi>{shown(e.to)}</bdi></span>}
                  {e.type === 'delivery_mode' && (A.deliveryModes[e.to] ?? '—')}
                  {e.type === 'delivered_by' && <span><bdi>{eventValue(e.type, e.from)}</bdi> ← <bdi>{eventValue(e.type, e.to)}</bdi></span>}
                  {['payment', 'refund', 'delivery_fee'].includes(e.type) && (e.to ? formatDa(e.to) : A.deliveryUnset)}
                  {e.type === 'auto_payment' && formatDa(e.to)}
                  {e.type === 'auto_payment_removed' && formatDa(e.from)}
                  {['carrier_sent', 'carrier_ready', 'carrier_deleted'].includes(e.type) && <span dir="ltr" className="font-mono-jetbrains">{e.to ?? e.from}</span>}
                  {e.type === 'carrier_status' && <span dir="ltr" lang="fr">{e.to}</span>}
                  {e.type === 'carrier_updated' && (e.from ?? '').split(',').filter(Boolean).map((f) => A.carrier.sync.fields[f] ?? f).join('، ')}
                  {e.type === 'carrier_claim' && <span dir="ltr" lang="fr">{A.carrier.sync.claimTypes[e.from] ? `${e.to ?? ''}` : `${e.from ?? ''} → ${e.to ?? ''}`}</span>}
                  {e.type === 'carrier_claim' && A.carrier.sync.claimTypes[e.from] && ` · ${A.carrier.sync.claimTypes[e.from]}`}
                  {e.type === 'carrier_ack' && <span dir="ltr" className="font-mono-jetbrains">{e.to}</span>}
                </span>
              )}
              <span className="text-slate-400">· {formatDate(e.createdAt, { withTime: true })}{e.by ? ` · ${e.by}` : ''}</span>
            </li>
          ))}
        </ol>
      </details>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={A.deleteWarning.title}
        message={<DeleteWarning order={o} />}
        confirmLabel={A.deleteWarning.confirm}
        tone="danger"
        busy={busy}
        onConfirm={async () => { if (await run(() => deleteBookOrder(token, o.id))) { setConfirmDelete(false); onDeleted?.(); } }}
      />
    </div>
  );
}
