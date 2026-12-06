import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, RefreshCw, Send, Trash2, Truck } from 'lucide-react';
import { AdminCard, formatDate, Num, btnPrimary, btnSecondary, btnDanger, input, label } from '../adminUi';
import {
  fetchCarrierOptions, sendOrderToCarrier, linkCarrierParcel, markCarrierParcelReady, deleteCarrierParcel, refreshCarrierParcel,
  pushCarrierChanges, acknowledgeCarrierChanges,
} from '../../../features/books/bookService';
import { LoadingState } from '../../../components/admin/ui/states';
import { S, formatDa } from '../../../features/books/strings';
import { matchCommune, pickStopdesk } from '../../../features/books/places';

const A = S.admin;
const C = A.carrier;

const Y = C.sync;

/** Ce que la commande porte et qu'AUCUNE réclamation en cours ne demande : à repousser ou à corriger à la main. */
const uncovered = (sync) => (sync?.pending ?? []).filter((field) => !(sync.covered ?? []).includes(field));
const outOfSync = (carrier) => uncovered(carrier?.sync).length > 0 || Boolean(carrier?.sync?.error);

/** Le numéro de suivi et ce que le transporteur dit du colis — liste et fiche. La liste y dit aussi un colis qui ne suit plus la commande. */
export function CarrierLine({ carrier, className = '' }) {
  if (!carrier) return null;
  return (
    <>
      <span dir="ltr" lang="fr" className={`block font-inter text-[11px] text-slate-500 ${className}`}>
        <span className="font-mono-jetbrains">{carrier.tracking}</span>{carrier.status ? ` · ${carrier.status}` : ''}
      </span>
      {outOfSync(carrier) && (
        <span className={`mt-0.5 flex items-center gap-1 font-inter text-[11px] font-semibold text-rose-700 ${className}`}>
          <AlertTriangle size={12} aria-hidden="true" />{Y.listWarning}
        </span>
      )}
    </>
  );
}

const fieldNames = (fields) => fields.map((field) => Y.fields[field] ?? field).join('، ');

/**
 * Une commande corrigée APRÈS l'envoi (BOOKS_STORE.md §2decies). Le serveur pousse l'écart tout seul à
 * l'enregistrement ; ici on voit ce qui reste : un écart refusé ou non réclamable (rouge — réessayer, ou
 * « صُحِّح يدويًا » après l'avoir corrigé sur le site du transporteur), une réclamation en cours (bleu), et
 * les dernières réclamations avec ce que le transporteur en a fait.
 */
function SyncNotice({ order, token, busy, run }) {
  const sync = order.carrier?.sync;
  if (!sync) return null;
  const left = uncovered(sync);
  const waiting = (sync.covered ?? []).length > 0;
  if (!left.length && !sync.error && !waiting && !(sync.claims ?? []).length) return null;
  return (
    <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
      {(left.length > 0 || sync.error) && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 font-inter text-sm text-rose-800">
          <p className="flex items-center gap-1.5 font-bold"><AlertTriangle size={15} aria-hidden="true" />{Y.title}</p>
          {left.length > 0 && <p className="mt-1 font-semibold">{fieldNames(left)}</p>}
          {sync.error && <p dir="ltr" lang="fr" className="mt-1 text-start text-xs">{sync.error}</p>}
          <p className="mt-1 text-xs">{sync.retryAt ? Y.retrySoon : Y.manualHint}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => run(() => pushCarrierChanges(token, order.id))} className={btnSecondary}><RefreshCw size={14} />{Y.retry}</button>
            <button type="button" disabled={busy} onClick={() => window.confirm(Y.confirmAcknowledge) && run(() => acknowledgeCarrierChanges(token, order.id))} className={btnSecondary}>{Y.acknowledge}</button>
          </div>
        </div>
      )}
      {waiting && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 font-inter text-sm text-blue-800">
          <p className="font-bold">{Y.claimedTitle} · <span className="font-semibold">{fieldNames(sync.covered)}</span></p>
          <p className="mt-1 text-xs">{Y.claimedHint}</p>
        </div>
      )}
      {(sync.claims ?? []).length > 0 && (
        <div>
          <p className="mb-1 font-inter text-xs text-slate-500">{Y.claims}</p>
          <ul className="space-y-1">
            {sync.claims.map((claim) => (
              <li key={claim.id} className="flex flex-wrap items-baseline gap-x-2 font-inter text-xs text-slate-700">
                <bdi dir="ltr" className="font-mono-jetbrains font-semibold">{claim.reference}</bdi>
                <span>{Y.claimTypes[claim.type] ?? claim.type}</span>
                <bdi dir="ltr" lang="fr" className={`font-semibold ${claim.status === 3 ? 'text-rose-700' : claim.status === 2 ? 'text-emerald-700' : 'text-blue-700'}`}>{claim.statusLabel}</bdi>
                {claim.remark && <bdi dir="ltr" lang="fr" className="text-slate-500">{claim.remark}</bdi>}
                <span className="text-slate-400">{formatDate(claim.at, { withTime: true })}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/**
 * Le formulaire d'envoi, DÉJÀ REMPLI de ce que le client a choisi (owner, 2026-12-02 : quand il
 * clique « إرسال », tout est rempli correctement — il vérifie et confirme) : le mode, la commune
 * (le nom du transporteur, retrouvé exactement), le bureau choisi par le client (ou le seul bureau
 * de la wilaya), l'adresse. Une ancienne commande (commune en arabe) : la commune est à choisir.
 * Nom, téléphone, quantité et montant viennent de la commande.
 */
function SendForm({ order, options, busy, onSend, onCancel }) {
  const suggested = useMemo(() => matchCommune(order.commune, options.communes), [order.commune, options.communes]);
  const [stopdesk, setStopdesk] = useState(order.deliveryMode === 'desk');
  const [commune, setCommune] = useState(suggested);
  const [stopdeskCode, setStopdeskCode] = useState(() => pickStopdesk(order.stopdesk?.code, options.stopdesks));
  const [address, setAddress] = useState(order.address ?? '');
  const [phone2, setPhone2] = useState('');
  const [article, setArticle] = useState(options.article);
  const [note, setNote] = useState('');
  const [ready, setReady] = useState(false);

  // Le montant à ramasser dépend du mode choisi ICI : envoyer « au bureau » une commande « à
  // domicile » change le frais (tarif de la wilaya), et le serveur crée le colis avec ce total.
  const total = options.totals?.[stopdesk ? 'desk' : 'home'] ?? options.total;
  const modeDiffers = Boolean(order.deliveryMode) && (order.deliveryMode === 'desk') !== stopdesk;
  // À domicile, une commune que le transporteur ne dessert pas ne part pas.
  const communeBlocked = !stopdesk && options.communes.some((c) => c.name === commune && c.deliverable === false);
  const chosenDesk = options.stopdesks.find((d) => d.code === stopdeskCode) ?? null;
  const complete = article.trim() && (stopdesk ? stopdeskCode : commune && !communeBlocked);
  const submit = (event) => {
    event.preventDefault();
    onSend({
      stopdesk,
      ...(stopdesk ? { stopdeskCode } : { commune }),
      address: address.trim() || null,
      phone2: phone2.trim() || null,
      article: article.trim(),
      note: note.trim() || null,
      ready,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {[false, true].map((desk) => (
          <button
            key={String(desk)}
            type="button"
            aria-pressed={stopdesk === desk}
            onClick={() => setStopdesk(desk)}
            className={`rounded-xl border px-3 py-2.5 font-inter text-sm font-semibold ${stopdesk === desk ? 'border-violet-500 bg-violet-50 text-violet-700' : 'border-slate-300 bg-white text-slate-600'}`}
          >
            {A.deliveryModes[desk ? 'desk' : 'home']}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {stopdesk ? (
          <div className="md:col-span-2">
            <label className={label} htmlFor="car-desk">{C.stopdesk}</label>
            {options.stopdesks.length === 0 ? <p className="font-inter text-sm text-amber-700">{C.noStopdesk}</p> : (
              <select id="car-desk" required className={input} dir="ltr" value={stopdeskCode} onChange={(e) => setStopdeskCode(e.target.value)}>
                <option value="">{C.pickStopdesk}</option>
                {options.stopdesks.map((d) => <option key={d.code} value={d.code}>{`${d.code} — ${d.name}${d.commune ? ` (${d.commune})` : ''}`}</option>)}
              </select>
            )}
            {chosenDesk && (chosenDesk.address || chosenDesk.map) && (
              <p className="mt-1 font-inter text-xs text-slate-500">
                {chosenDesk.address && <span dir="ltr" lang="fr">{chosenDesk.address}</span>}
                {chosenDesk.address && chosenDesk.map && ' · '}
                {chosenDesk.map && <a href={chosenDesk.map} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-700 hover:underline">{S.order.map}</a>}
              </p>
            )}
          </div>
        ) : (
          <>
            <div>
              <label className={label} htmlFor="car-commune">{C.commune}</label>
              <select id="car-commune" required className={input} dir="ltr" value={commune} onChange={(e) => setCommune(e.target.value)}>
                <option value="">{C.pickCommune}</option>
                {options.communes.map((c) => <option key={c.name} value={c.name} disabled={!c.deliverable}>{c.deliverable ? c.name : `${c.name} — ${C.notDeliverable}`}</option>)}
              </select>
              {!suggested && !commune && order.commune && <p className="mt-1 font-inter text-xs text-amber-700">{C.communeNotFound(order.commune)}</p>}
              {communeBlocked && <p className="mt-1 font-inter text-xs text-amber-700">{C.communeNotDeliverable}</p>}
            </div>
            <div>
              <label className={label} htmlFor="car-address">{C.address}</label>
              <input id="car-address" maxLength={100} className={input} value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
          </>
        )}
        <div>
          <label className={label} htmlFor="car-article">{C.article}</label>
          <input id="car-article" required maxLength={255} className={input} value={article} onChange={(e) => setArticle(e.target.value)} />
        </div>
        <div>
          <label className={label} htmlFor="car-phone2">{C.phone2}</label>
          <input id="car-phone2" type="tel" dir="ltr" maxLength={25} className={input} value={phone2} onChange={(e) => setPhone2(e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className={label} htmlFor="car-note">{C.note}</label>
          <input id="car-note" maxLength={255} className={input} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 p-3">
        <p className="flex items-baseline justify-between gap-3 font-inter text-sm text-slate-600">
          <span>{C.total} · <Num>{order.quantity}</Num> ×</span>
          <Num className="font-space text-lg font-bold text-slate-900">{formatDa(total)}</Num>
        </p>
        {modeDiffers && total !== options.total && (
          <p className="mt-1 font-inter text-xs font-semibold text-amber-700">{C.totalChanges} <Num>{formatDa(options.total)}</Num> ← <Num>{formatDa(total)}</Num></p>
        )}
        <p className="mt-1 font-inter text-xs text-slate-500">{C.totalHint}</p>
      </div>

      <label className="flex cursor-pointer items-start gap-2 font-inter text-sm text-slate-700">
        <input type="checkbox" checked={ready} onChange={(e) => setReady(e.target.checked)} className="mt-1 accent-violet-600" />
        {C.ready}
      </label>

      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy || !complete} className={btnPrimary}><Send size={15} />{C.confirmSend}</button>
        <button type="button" disabled={busy} onClick={onCancel} className={btnSecondary}>{C.cancel}</button>
      </div>
    </form>
  );
}

/**
 * L'envoi d'UNE commande, DEPUIS LA LISTE (owner, 2026-11-30 : « outside, not in the sheet ») : le
 * contenu de la fenêtre ouverte par le bouton « إرسال » d'une ligne. Les communes et les bureaux du
 * transporteur sont lus à l'ouverture ; `onSent` reçoit la commande mise à jour.
 */
export function CarrierSendPanel({ order, token, onSent, onCancel }) {
  const [options, setOptions] = useState(null);
  const [problem, setProblem] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchCarrierOptions(token, order.id)
      .then((loaded) => { if (alive) { if (loaded.configured) setOptions(loaded); else setProblem(C.notConfigured); } })
      .catch((caught) => { if (alive) setProblem(caught.message); });
    return () => { alive = false; };
  }, [token, order.id]);

  const send = async (body) => {
    setBusy(true);
    setProblem(null);
    try {
      const result = await sendOrderToCarrier(token, order.id, body);
      onSent(result.order);
    } catch (caught) {
      setProblem(caught.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <p className="font-inter text-sm text-slate-700">
        <span className="font-semibold text-slate-900">{order.customerName}</span>
        {' · '}<span dir="ltr" className="font-mono-jetbrains">{order.phone}</span>
        {' · '}{order.wilaya}{order.commune ? ` — ${order.commune}` : ''}
      </p>
      {problem && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 font-inter text-sm text-rose-700">{problem}</p>}
      {options
        ? <SendForm order={order} options={options} busy={busy} onSend={send} onCancel={onCancel} />
        : !problem && <LoadingState rows={4} />}
    </div>
  );
}

/**
 * La carte « شركة التوصيل » de la fiche (BOOKS_STORE.md §2septies). Sans colis : le bouton qui
 * envoie la commande au transporteur après l'appel de confirmation. Avec un colis : son numéro,
 * ce que le transporteur en dit, et — tant qu'il est en préparation — « prêt à expédier » ou sa
 * suppression. `run` est celui de la fiche (occupé, erreur, ligne remplacée).
 */
export default function CarrierCard({ order, token, busy, run }) {
  const [options, setOptions] = useState(null);
  const [problem, setProblem] = useState(null);
  const [opening, setOpening] = useState(false);
  const [tracking, setTracking] = useState('');
  const carrier = order.carrier;
  const link = (event) => {
    event.preventDefault();
    run(() => linkCarrierParcel(token, order.id, tracking.trim()));
  };

  const open = async () => {
    setOpening(true);
    setProblem(null);
    try {
      const loaded = await fetchCarrierOptions(token, order.id);
      if (loaded.configured) setOptions(loaded);
      else setProblem(C.notConfigured);
    } catch (caught) {
      setProblem(caught.message);
    } finally {
      setOpening(false);
    }
  };

  if (carrier) {
    return (
      <AdminCard title={C.title}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-inter text-xs text-slate-500">{C.tracking}</p>
            <p dir="ltr" className="text-end font-mono-jetbrains text-lg font-bold text-slate-900">{carrier.tracking}</p>
            <p dir="ltr" lang="fr" className="mt-1 text-end font-inter text-sm font-semibold text-violet-700">{carrier.status ?? (carrier.ready ? '' : C.preparing)}</p>
            <p className="mt-1 font-inter text-xs text-slate-500">
              {carrier.syncedAt ? <>{C.syncedAt} {formatDate(carrier.syncedAt, { withTime: true })}</> : C.notRead}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => run(() => refreshCarrierParcel(token, order.id))} className={btnSecondary}><RefreshCw size={14} />{C.refresh}</button>
            {!carrier.ready && (
              <>
                <button type="button" disabled={busy} onClick={() => run(() => markCarrierParcelReady(token, order.id))} className={btnPrimary}><Truck size={15} />{C.markReady}</button>
                <button type="button" disabled={busy} onClick={() => window.confirm(C.confirmDelete) && run(() => deleteCarrierParcel(token, order.id))} className={btnDanger}><Trash2 size={14} />{C.deleteParcel}</button>
              </>
            )}
          </div>
        </div>
        <SyncNotice order={order} token={token} busy={busy} run={run} />
      </AdminCard>
    );
  }

  return (
    <AdminCard title={C.title}>
      {problem && <p role="alert" className="mb-3 font-inter text-sm text-rose-700">{problem}</p>}
      {options ? (
        <SendForm
          order={order}
          options={options}
          busy={busy}
          onCancel={() => setOptions(null)}
          onSend={(body) => run(() => sendOrderToCarrier(token, order.id, body)).then((ok) => { if (ok) setOptions(null); })}
        />
      ) : order.kind === 'incomplete' ? <p className="font-inter text-sm text-amber-700">{C.incompleteFirst}</p> : order.callStatus !== 'confirmed' ? <p className="font-inter text-sm text-amber-700">{C.confirmFirst}</p> : (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={busy || opening} onClick={open} className={btnPrimary}><Truck size={15} />{C.send}</button>
          <p className="min-w-0 flex-1 basis-56 font-inter text-xs text-slate-500">{C.sendHint}</p>
        </div>
      )}
      {/* Une commande expédiée à la main sur le site du transporteur : la rattacher par son numéro. */}
      {!options && order.kind !== 'incomplete' && (
        <form onSubmit={link} className="mt-4 border-t border-slate-100 pt-3">
          <p className="mb-2 font-inter text-xs text-slate-500">{C.linkTitle}</p>
          <div className="flex gap-2">
            <input dir="ltr" maxLength={40} aria-label={C.linkPlaceholder} placeholder={C.linkPlaceholder} className={`${input} max-w-xs font-mono-jetbrains`} value={tracking} onChange={(e) => setTracking(e.target.value)} />
            <button type="submit" disabled={busy || !tracking.trim()} className={btnSecondary}>{C.link}</button>
          </div>
        </form>
      )}
    </AdminCard>
  );
}
