import { useState } from 'react';
import { Check, Copy, Minus, PhoneMissed, Plus, RotateCcw, Undo2, X } from 'lucide-react';
import { S } from '../../../features/books/strings';

const A = S.admin;

/**
 * Les petites pièces partagées par la liste des commandes (`BookOrders`) et la fiche
 * d'une commande (`OrderDetailPanel`) : couleurs des états, sélecteurs d'état en pastille,
 * bouton « copier le numéro ». Les états sont en FRANÇAIS (owner, 2026-11-24).
 */

const CALL_TONES = {
  new: 'bg-amber-50 text-amber-700 border-amber-200',
  contacted: 'bg-sky-50 text-sky-700 border-sky-200',
  no_answer: 'bg-orange-50 text-orange-700 border-orange-200',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

const DELIVERY_TONES = {
  none: 'bg-white text-slate-500 border-slate-200',
  shipped: 'bg-blue-50 text-blue-700 border-blue-200',
  in_transit: 'bg-violet-50 text-violet-700 border-violet-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  returned: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const PAYMENT_TONES = {
  unpaid: 'bg-slate-100 text-slate-600 border-slate-200',
  partial: 'bg-amber-50 text-amber-700 border-amber-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  overpaid: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function Pill({ tone, children }) {
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 font-inter text-xs font-semibold ${tone}`}>{children}</span>;
}

/** Le colis côté API (`null`) ↔ la clé d'affichage (`none`). */
export const deliveryKey = (status) => status ?? 'none';

/**
 * Une pastille qui EST le sélecteur : l'état se lit et se change au même endroit, à tout
 * moment (une erreur de clic se reprend). Le clic ne remonte pas à la ligne du tableau.
 */
function StatusSelect({ value, labels, tones, onChange, disabled, ariaLabel }) {
  return (
    <select
      dir="ltr"
      lang="fr"
      aria-label={ariaLabel}
      value={value}
      disabled={disabled}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => onChange(e.target.value)}
      className={`cursor-pointer rounded-full border py-1 pe-7 ps-2.5 font-inter text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-violet-400 disabled:opacity-60 ${tones[value]}`}
    >
      {Object.entries(labels).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  );
}

function CallStatusSelect({ status, onChange, disabled }) {
  return <StatusSelect ariaLabel={A.columns.call} value={status} labels={A.callStatus} tones={CALL_TONES} disabled={disabled} onChange={onChange} />;
}

/**
 * L'appel d'une commande, tel que la liste et la fiche le montrent (BOOKS_STORE.md §2nonies) :
 * - le sélecteur de l'état ;
 * - « Pas de réponse » : le nombre d'appels sans réponse et « +1 » (un appel de plus, l'état ne bouge pas) ;
 *   `withRemove` ajoute « −1 » (la fiche) ;
 * - « Annulée » : « استرجاع », qui remet l'état d'AVANT l'annulation (`previousCallStatus` du serveur).
 * `onPatch(patch)` reçoit ce qu'il faut envoyer à `PATCH …/status` ; le nombre d'appels y est toujours
 * redit quand l'état change par « استرجاع » (revenir à « Pas de réponse » ne compte pas un appel de plus).
 */
export function CallControl({ order, onPatch, disabled, withRemove = false }) {
  const attempts = order.callAttempts ?? 0;
  const previous = order.previousCallStatus;
  const canRestore = order.callStatus === 'cancelled' && previous && previous !== 'cancelled' && A.callStatus[previous];
  return (
    <div className="flex flex-wrap items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
      <CallStatusSelect status={order.callStatus} disabled={disabled} onChange={(callStatus) => onPatch({ callStatus })} />
      {order.callStatus === 'no_answer' && (
        <span title={A.callAttempts.count(attempts)} className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 py-0.5 pe-0.5 ps-2.5 font-inter text-sm font-bold text-orange-700">
          <PhoneMissed size={14} aria-hidden="true" />
          <span dir="ltr" className="mx-0.5">×{attempts}</span>
          <span className="sr-only">{A.callAttempts.count(attempts)}</span>
          {withRemove && attempts > 1 && (
            <button type="button" disabled={disabled} aria-label={A.callAttempts.remove} title={A.callAttempts.remove} onClick={() => onPatch({ callAttempts: attempts - 1 })} className="rounded-full p-1.5 hover:bg-orange-100 disabled:opacity-50"><Minus size={14} /></button>
          )}
          <button type="button" disabled={disabled} aria-label={A.callAttempts.add} title={A.callAttempts.add} onClick={() => onPatch({ callAttempts: attempts + 1 })} className="rounded-full bg-orange-600 p-1.5 text-white hover:bg-orange-700 disabled:opacity-50"><Plus size={14} /></button>
        </span>
      )}
      {canRestore && (
        <button
          type="button"
          disabled={disabled}
          title={A.undo.restoreTitle(A.callStatus[previous])}
          onClick={() => onPatch({ callStatus: previous, callAttempts: attempts })}
          className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 font-inter text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
        >
          <RotateCcw size={12} aria-hidden="true" />{A.undo.restore}
        </button>
      )}
    </div>
  );
}

/**
 * Ce qu'un changement de l'appel a défait, pour le reprendre : `{ id, ref, text, before }`, où `before` est
 * le corps qui remet la commande comme avant (état ET nombre d'appels). Null : rien à reprendre.
 */
export function describeCallChange(before, after) {
  const ref = before.kind === 'incomplete' ? A.incomplete.mark : before.reference;
  const undo = { callStatus: before.callStatus, callAttempts: before.callAttempts ?? 0 };
  if (before.callStatus !== after.callStatus) {
    return { id: before.id, ref, label: A.columns.call, from: A.callStatus[before.callStatus], to: A.callStatus[after.callStatus], before: undo, tone: after.callStatus === 'cancelled' ? 'danger' : 'info' };
  }
  if ((before.callAttempts ?? 0) !== (after.callAttempts ?? 0)) {
    return { id: before.id, ref, label: A.undo.attemptsLabel, from: String(before.callAttempts ?? 0), to: String(after.callAttempts ?? 0), before: undo, tone: 'info' };
  }
  return null;
}

/**
 * « C-012 · الاتصال : Confirmée → Annulée » — chaque morceau ISOLÉ (`bdi`) : le numéro et les états français se
 * lisent de gauche à droite dans la phrase arabe, la flèche va de l'ancien au nouveau.
 */
export function ChangeText({ change }) {
  return (
    <span className="font-semibold">
      <bdi dir="ltr" className="font-mono-jetbrains">{change.ref}</bdi>
      <span className="mx-1.5 text-slate-400">·</span>
      {change.label} :{' '}
      <bdi dir="ltr" lang="fr">{change.from} → {change.to}</bdi>
    </span>
  );
}

/**
 * La barre « تراجع » : le DERNIER changement de l'appel, gardé jusqu'à ce qu'on la ferme ou qu'un autre
 * changement la remplace (une annulation par erreur se voit tout de suite et se reprend en un clic).
 */
export function UndoBar({ change, onUndo, onDismiss, busy }) {
  if (!change) return null;
  const danger = change.tone === 'danger';
  return (
    <div role="status" className={`sticky bottom-3 z-30 mx-auto flex max-w-2xl flex-wrap items-center gap-3 rounded-2xl border px-4 py-2.5 font-inter text-sm shadow-lg ${danger ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-slate-200 bg-white text-slate-700'}`}>
      <span className="min-w-0 flex-1 text-start"><ChangeText change={change} /></span>
      <button type="button" disabled={busy} onClick={onUndo} className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60">
        <Undo2 size={14} aria-hidden="true" />{A.undo.undo}
      </button>
      <button type="button" onClick={onDismiss} aria-label={A.undo.dismiss} title={A.undo.dismiss} className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={15} /></button>
    </div>
  );
}

const WHATSAPP_TONES = {
  not_sent: 'bg-slate-100 text-slate-600 border-slate-200',
  sent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  no_whatsapp: 'bg-rose-50 text-rose-700 border-rose-200',
};

/** Le message WhatsApp d'une commande terminée : `sent` se pose seul au clic sur « إرسال », le reste à la main. */
export function WhatsappStatusSelect({ status, onChange, disabled }) {
  const W = A.customerWhatsapp;
  return <StatusSelect ariaLabel={W.column} value={status ?? 'not_sent'} labels={W.status} tones={WHATSAPP_TONES} disabled={disabled} onChange={onChange} />;
}

/**
 * L'état du colis CHOISI À LA MAIN : seulement pour une commande que l'administrateur porte lui-même
 * (« أوصله أنا », BOOKS_STORE.md §2duodecies) — `none` part comme `null`.
 */
export function DeliveryStatusSelect({ status, onChange, disabled }) {
  return (
    <StatusSelect
      ariaLabel={A.columns.delivery}
      value={deliveryKey(status)}
      labels={A.deliveryStatus}
      tones={DELIVERY_TONES}
      disabled={disabled}
      onChange={(value) => onChange(value === 'none' ? null : value)}
    />
  );
}

/** Le colis d'une commande, tel que la liste et la fiche le montrent : choisi à la main si je le porte, lu sinon. */
export function DeliveryControl({ order, onChange, disabled, mark = true }) {
  if (order.deliveredBy !== 'self') return <DeliveryPill status={order.deliveryStatus} />;
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
      <DeliveryStatusSelect status={order.deliveryStatus} disabled={disabled} onChange={onChange} />
      {mark && <SelfMark />}
    </span>
  );
}

/** La marque « أوصله أنا » d'une ligne. */
export function SelfMark() {
  return <span className="whitespace-nowrap rounded-full bg-blue-50 px-2 py-0.5 font-inter text-[11px] font-bold text-blue-700">{A.deliveredBy.self}</span>;
}

/**
 * L'état du colis en LECTURE SEULE : il vient du transporteur (BOOKS_STORE.md §2septies), il ne
 * se choisit pas. Les libellés et les couleurs sont ceux du sélecteur.
 */
export function DeliveryPill({ status }) {
  const key = deliveryKey(status);
  return <span dir="ltr" lang="fr" className="whitespace-nowrap"><Pill tone={DELIVERY_TONES[key]}>{A.deliveryStatus[key] ?? key}</Pill></span>;
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Navigateur sans API presse-papiers (http, ancien WebView) : la vieille méthode.
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

/** Le numéro, et à côté un bouton qui le copie en un toucher. */
export function CopyPhone({ phone, className = '' }) {
  const [copied, setCopied] = useState(false);
  const copy = async (event) => {
    event.stopPropagation();
    if (await copyText(phone)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };
  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <span dir="ltr" className="font-mono-jetbrains">{phone}</span>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? A.phoneCopied : A.copyPhone}
        title={copied ? A.phoneCopied : A.copyPhone}
        className={`rounded-md p-1.5 ${copied ? 'text-emerald-600' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'}`}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
    </span>
  );
}
