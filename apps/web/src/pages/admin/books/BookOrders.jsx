import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, ChevronDown, Columns3, Copy, ExternalLink, MessageCircle, PackageSearch, Phone, Trash2, Truck } from 'lucide-react';
import { AdminPage, formatDate, Num, btnSecondary } from '../adminUi';
import DataTable from '../../../components/admin/ui/DataTable';
import Modal, { ConfirmDialog } from '../../../components/admin/ui/Modal';
import { EmptyState } from '../../../components/admin/ui/states';
import { Pagination } from '../../../components/admin/ui/FilterBar';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { useDebounced } from '../../../hooks/useDebounced';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { deleteBookOrder, fetchAdminBooks, fetchBookOrders, fetchBookOrderStats, markBookAlertsSeen, setBookOrderWhatsapp, syncCarrierParcels, updateBookOrderStatus } from '../../../features/books/bookService';
import { S, formatDa } from '../../../features/books/strings';
import { storage } from '../../../utils/storage';
import AdminNotifications from '../notifications/AdminNotifications';
import { AuthContext } from '../../../context/AuthContext';
import { CallControl, DeliveryControl, CopyPhone, Pill, UndoBar, WhatsappStatusSelect, describeCallChange } from './orderUi';
import { matchesFixed, orderScope, shown } from './orderScope';
import OrderDetailPanel from './OrderDetailPanel';
import { CarrierLine, CarrierSendPanel } from './CarrierCard';
import { announceBookAlerts, freshIds, useLiveRefresh } from './liveRefresh';
import WhatsappMessageCard from './WhatsappMessageCard';
import OrderExportButton from './OrderExportButton';
import OrderFilters from './OrderFilters';
import { whatsappLink } from './whatsappMessage';

const A = S.admin;
const W = A.customerWhatsapp;
const HIDDEN_COLUMNS_KEY = 'admin_book_orders_hidden_columns';
// L'état des colis est relu chez le transporteur à l'ouverture puis à ce rythme (le serveur borne aussi).
const CARRIER_SYNC_MS = 180000;

/**
 * Six pages, UNE liste (BOOKS_STORE.md §4) — la portée `scope` et le genre `kind` de l'API :
 * - `active` « طلبات الكتب » : en cours, avec les chiffres ;
 * - `ended` « المنتهية » : livrées, retournées ou annulées (corriger l'état ramène la commande) ;
 * - `delivered` / `cancelled` / `returned` : les mêmes, une fin chacune (filtre fixe `fixed`) ;
 * - `incomplete` « غير المكتملة » : les SEULES lignes incomplètes, en cours ou terminées
 *   (`scope=all`, `kind=incomplete` fixé).
 * `whatsapp` : la page porte le message WhatsApp envoyé à la main à chaque client (la carte en tête,
 * le bouton et l'état sur chaque ligne, le filtre).
 * Les lignes INCOMPLÈTES (formulaire jamais envoyé) vivent AUSSI dans les deux premières comme
 * les autres (owner, 2026-11-29) : marque « غير مكتمل », « — » pour ce qui manque, filtre `kind`,
 * suppression directe. Chaque page n'offre que les filtres d'état qui peuvent y exister.
 */
const ACTIVE_CALLS = ['new', 'contacted', 'no_answer', 'confirmed'];
const ACTIVE_DELIVERIES = ['none', 'shipped', 'in_transit'];
const ALL_CALLS = Object.keys(A.callStatus);
const ALL_DELIVERIES = Object.keys(A.deliveryStatus);
/**
 * `fixed` : un filtre d'état posé par la page et non modifiable (owner, 2026-12-05 : une page « Livrée »,
 * une « Annulée », une « Retour ») — même liste, portée `ended` ; une ligne qui n'y répond plus la quitte.
 */
export const VIEWS = {
  active: { scope: 'active', title: A.ordersTitle, subtitle: A.ordersSubtitle, calls: ACTIVE_CALLS, deliveries: ACTIVE_DELIVERIES, stats: true },
  ended: { scope: 'ended', title: A.endedTitle, subtitle: A.endedSubtitle, calls: ALL_CALLS, deliveries: ALL_DELIVERIES, whatsapp: true },
  delivered: { scope: 'ended', fixed: { deliveryStatus: 'delivered' }, title: A.deliveredTitle, subtitle: A.deliveredSubtitle, calls: ALL_CALLS, deliveries: ALL_DELIVERIES, whatsapp: true },
  cancelled: { scope: 'ended', fixed: { callStatus: 'cancelled' }, title: A.cancelledTitle, subtitle: A.cancelledSubtitle, calls: ALL_CALLS, deliveries: ALL_DELIVERIES },
  returned: { scope: 'ended', fixed: { deliveryStatus: 'returned' }, title: A.returnedTitle, subtitle: A.returnedSubtitle, calls: ALL_CALLS, deliveries: ALL_DELIVERIES },
  incomplete: { scope: 'all', kind: 'incomplete', title: A.incompleteTitle, subtitle: A.incompleteSubtitle, calls: ALL_CALLS, deliveries: ALL_DELIVERIES },
};
const pick = (map, keys) => keys.map((value) => ({ value, label: map[value] }));
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Les filtres vivent dans l'ADRESSE (owner, 2026-12-13) : une page rechargée ou un lien envoyé les garde. Chacun est
 * relu et vérifié ici — une valeur que la page ne propose pas est ignorée. `bookId` : un nombre ; `from` / `to` : des
 * jours `YYYY-MM-DD` ; `duplicates` : `1`.
 */
function readFilters(params, v) {
  const one = (key, allowed) => (allowed.includes(params.get(key)) ? params.get(key) : undefined);
  const day = (key) => (DAY.test(params.get(key) ?? '') ? params.get(key) : undefined);
  return {
    callStatus: one('callStatus', v.calls),
    deliveryStatus: one('deliveryStatus', v.deliveries),
    deliveredBy: one('deliveredBy', ['carrier', 'self']),
    paymentStatus: one('paymentStatus', Object.keys(A.payment)),
    whatsappStatus: v.whatsapp ? one('whatsappStatus', Object.keys(W.status)) : undefined,
    kind: v.kind ? undefined : one('kind', ['incomplete', 'order']),
    bookId: /^\d+$/.test(params.get('bookId') ?? '') ? params.get('bookId') : undefined,
    from: day('from'),
    to: day('to'),
    duplicates: params.get('duplicates') === '1' ? '1' : undefined,
  };
}
const FILTER_KEYS = ['callStatus', 'deliveryStatus', 'deliveredBy', 'paymentStatus', 'whatsappStatus', 'kind', 'bookId', 'from', 'to', 'duplicates'];

/** Une carte de chiffres : un libellé, une valeur, au plus une ligne de détail (une carte = 4 lignes au plus). */
function Stat({ label, value, hint, tone = 'text-slate-900' }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p dir="ltr" lang="fr" className="text-start font-inter text-xs font-semibold text-slate-500">{label}</p>
      <p dir="ltr" className={`mt-1 text-start font-space text-2xl font-bold ${tone}`}>{value}</p>
      {hint && <p dir="ltr" lang="fr" className="mt-0.5 text-start font-inter text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

function readHidden() {
  try {
    const parsed = JSON.parse(storage.getItem(HIDDEN_COLUMNS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** « الأعمدة » : une case par colonne ; le choix est gardé sur cet appareil. */
function ColumnsMenu({ columns, hidden, onToggle }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => { if (!ref.current?.contains(event.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={btnSecondary}>
        <Columns3 size={15} />{A.columnsMenu}
      </button>
      {open && (
        <div className="absolute end-0 z-20 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          {columns.map((c) => (
            <label key={c.key} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 font-inter text-sm text-slate-700 hover:bg-slate-50">
              <input type="checkbox" checked={!hidden.includes(c.key)} onChange={() => onToggle(c.key)} className="accent-violet-600" />
              {c.label}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * « طلبات الكتب » : les chiffres et la liste. L'appel et le colis se changent DANS la liste ;
 * un clic sur une ligne ouvre la fiche dans une fenêtre. `view` = `active` | `ended` | `incomplete` (VIEWS).
 * Une commande dont l'état change de portée quitte la page en cours.
 */
export default function AdminBookOrders({ view = 'active' }) {
  const v = VIEWS[view] ?? VIEWS.active;
  const { scope } = v;
  useDocumentMeta(v.title);
  const { user, token } = useContext(AuthContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const filters = useMemo(() => readFilters(searchParams, v), [searchParams, v]);
  // Un changement de filtre remplace l'adresse (sans entrée d'historique) et revient à la première page.
  const setFilters = useCallback((patch) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      Object.entries(patch).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
      return next;
    }, { replace: true });
    setPage(1);
  }, [setSearchParams]);
  const clearFilters = () => {
    setSearch('');
    setFilters(Object.fromEntries(FILTER_KEYS.map((key) => [key, undefined])));
  };
  // Un filtre FIXE de la page (Livrée, Annulée, Retour) l'emporte et n'est pas proposé.
  const callStatus = v.fixed?.callStatus ?? filters.callStatus;
  const deliveryStatus = v.fixed?.deliveryStatus ?? filters.deliveryStatus;
  // « أوصله أنا » ou la société de livraison (§2duodecies).
  const { deliveredBy, paymentStatus, whatsappStatus, bookId, from, to, duplicates } = filters;
  // Le texte écrit dans la carte « رسالة واتساب » (enregistré ou pas) : celui qu'ouvrent les boutons des lignes.
  const [waText, setWaText] = useState('');
  // `incomplete` | `order` : les lignes incomplètes seules (ou les vraies commandes seules).
  const kind = v.kind ?? filters.kind;
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [openRef, setOpenRef] = useState(null);
  const [hidden, setHidden] = useState(readHidden);
  const [rowProblem, setRowProblem] = useState(null);
  const q = useDebounced(search, 300);

  const params = useMemo(() => ({ scope, kind, search: q, callStatus, deliveryStatus, deliveredBy, paymentStatus, whatsappStatus, bookId, from, to, duplicates, page }), [scope, kind, q, callStatus, deliveryStatus, deliveredBy, paymentStatus, whatsappStatus, bookId, from, to, duplicates, page]);
  const loader = useCallback((t) => fetchBookOrders(t, params), [params]);
  const { data, loading, error, reload, setData } = useAdminResource(loader, [loader]);
  // Les chiffres : sur la page des commandes seulement (ils comptent TOUTES les commandes).
  const statsLoader = useCallback((t) => (v.stats ? fetchBookOrderStats(t, { bookId }) : Promise.resolve(null)), [bookId, v.stats]);
  const { data: stats, reload: reloadStats } = useAdminResource(statsLoader, [statsLoader]);
  const booksLoader = useCallback((t) => fetchAdminBooks(t), []);
  const { data: booksData } = useAdminResource(booksLoader, [booksLoader]);
  // Un seul livre au catalogue : la colonne et le filtre « الكتاب » n'apprennent rien.
  const severalBooks = (booksData?.books?.length ?? 0) > 1;

  // « منذ آخر زيارة » : ce compte regarde ce sujet maintenant ; ce qui est arrivé depuis sa visite
  // précédente est marqué « جديد » (BOOKS_STORE.md §6quater). La page « المرتجعة » : les colis revenus depuis
  // (`returnedAt`, donné par le serveur sur cette page seule).
  const returnsPage = v.fixed?.deliveryStatus === 'returned';
  const seenTopic = kind === 'incomplete' ? 'incomplete' : scope === 'active' ? 'book_order' : returnsPage ? 'returned' : null;
  const [seenSince, setSeenSince] = useState(null);
  const markSeen = useCallback((keepSince = false) => {
    if (!seenTopic || !token) return;
    markBookAlertsSeen(token, seenTopic)
      .then((r) => { if (!keepSince) setSeenSince(r.previous ?? null); announceBookAlerts(); })
      .catch(() => {});
  }, [seenTopic, token]);
  useEffect(() => { markSeen(); }, [markSeen]);

  // La liste se met à jour seule, SANS écran de chargement : la fenêtre ouverte, les filtres, la
  // page et le défilement restent ; une ligne arrivée entre-temps est marquée « جديد ».
  const knownRef = useRef({ key: null, ids: null });
  const [fresh, setFresh] = useState(() => new Set());
  useEffect(() => {
    if (!data?.orders) return;
    const key = JSON.stringify(params);
    const known = knownRef.current.key === key ? knownRef.current.ids : null;
    const arrived = freshIds(known, data.orders);
    knownRef.current = { key, ids: new Set(data.orders.map((o) => o.id)) };
    if (arrived.length) {
      setFresh((current) => new Set([...current, ...arrived]));
      markSeen(true);
    }
  }, [data, params, markSeen]);
  const silentRefresh = useCallback(async () => {
    if (!token) return;
    try {
      const next = await fetchBookOrders(token, params);
      setData(next);
    } catch { /* hors ligne un instant : le tour suivant réessaie */ }
    if (v.stats) reloadStats();
  }, [token, params, setData, v.stats]); // eslint-disable-line react-hooks/exhaustive-deps
  useLiveRefresh(silentRefresh);
  // Le transporteur : ses colis en cours sont relus, et la liste suit si un état a changé
  // (BOOKS_STORE.md §2septies). Une panne du transporteur ne dérange pas la liste.
  // `feeChanges` : des prix de livraison ont changé chez le transporteur, pas encore lus (« أسعار التوصيل »).
  const [feeChanges, setFeeChanges] = useState(0);
  const syncCarrier = useCallback(async () => {
    if (!token) return;
    try {
      const result = await syncCarrierParcels(token);
      setFeeChanges(Number(result.feeChanges) || 0);
      if (result.changed) silentRefresh();
    } catch { /* le tour suivant réessaie */ }
  }, [token, silentRefresh]);
  useEffect(() => { syncCarrier(); }, [token]); // eslint-disable-line react-hooks/exhaustive-deps
  useLiveRefresh(syncCarrier, { interval: CARRIER_SYNC_MS });
  const arrivedAt = (o) => (returnsPage ? (o.returnedAt ?? o.createdAt) : o.createdAt);
  const isNew = (o) => fresh.has(o.id) || (seenSince !== null && new Date(arrivedAt(o)) > new Date(seenSince));
  const newOnPage = (data?.orders ?? []).filter(isNew).length;

  const meta = data ? { current_page: data.page, last_page: data.lastPage, total: data.total, from: (data.page - 1) * 20 + 1, to: Math.min(data.page * 20, data.total) } : null;
  const searchFor = (value) => { setSearch(value); setPage(1); };
  // « مكرّر ×2 » : le téléphone revient sur une autre ligne — un clic cherche ce numéro.
  const duplicateMark = (o) => (o.samePhoneCount > 1 && (
    <button
      type="button"
      title={A.duplicateMarkHint}
      onClick={(e) => { e.stopPropagation(); searchFor(o.phone); }}
      className="mt-0.5 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-inter text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
    >
      <Copy size={11} aria-hidden="true" />{A.duplicateMark(o.samePhoneCount)}
    </button>
  ));

  // Une ligne changée (ici ou dans la fenêtre) remplace la sienne sans recharger la liste — et
  // la QUITTE si elle n'appartient plus à cette page (terminée, rouverte, convertie) : rien
  // n'est supprimé, elle est sur l'autre page.
  const replaceRow = useCallback((order) => {
    const stays = (scope === 'all' || orderScope(order) === scope) && (!kind || order.kind === kind) && matchesFixed(order, v.fixed);
    setData((current) => current && {
      ...current,
      orders: stays ? current.orders.map((o) => (o.id === order.id ? { ...o, ...order } : o)) : current.orders.filter((o) => o.id !== order.id),
      total: stays ? current.total : Math.max(0, current.total - (current.orders.some((o) => o.id === order.id) ? 1 : 0)),
    });
    reloadStats();
  }, [setData, reloadStats, scope, kind, v.fixed]);

  // L'APPEL se change dans la liste. L'état du COLIS ne s'y choisit pas quand le transporteur le porte (owner, 2026-11-30) : il
  // vient du transporteur ; une commande pas encore envoyée porte le bouton qui ouvre l'envoi.
  // Chaque changement de l'appel (état, nombre d'appels) se REPREND : la barre « تراجع » garde le
  // dernier (owner, 2026-12-05 — BOOKS_STORE.md §2nonies).
  const [lastChange, setLastChange] = useState(null);
  const [undoing, setUndoing] = useState(false);
  const changeStatus = async (order, patch) => {
    setRowProblem(null);
    try {
      const result = await updateBookOrderStatus(token, order.id, patch);
      replaceRow(result.order);
      const change = describeCallChange(order, result.order);
      if (change) setLastChange(change);
    } catch (caught) {
      setRowProblem(caught.message || A.statusUpdateFailed);
    }
  };
  const undoLast = async () => {
    if (!lastChange) return;
    setUndoing(true);
    setRowProblem(null);
    try {
      await updateBookOrderStatus(token, lastChange.id, lastChange.before);
      setLastChange(null);
      // La ligne a pu quitter la page (annulée) : la liste est relue pour qu'elle y revienne.
      await silentRefresh();
    } catch (caught) {
      setRowProblem(caught.message || A.statusUpdateFailed);
    } finally {
      setUndoing(false);
    }
  };
  // Un changement fait dans la FICHE se reprend aussi d'ici : elle remonte la ligne d'après et celle d'avant.
  const changedInSheet = (after, before) => {
    replaceRow(after);
    const change = before && describeCallChange(before, after);
    if (change) setLastChange(change);
  };

  // Le message WhatsApp : « إرسال » ouvre WhatsApp (un vrai lien, pas de bloqueur de fenêtre) et pose `sent`
  // tout seul ; l'état se corrige à la main (`no_whatsapp` après un essai). Il vient toujours de la liste relue.
  const changeWhatsapp = async (order, status) => {
    setRowProblem(null);
    try {
      const result = await setBookOrderWhatsapp(token, order.id, status);
      replaceRow(result.order);
    } catch (caught) {
      setRowProblem(caught.message || W.updateFailed);
    }
  };
  const whatsappCell = (o) => {
    const link = whatsappLink(o, waText);
    const status = o.whatsappStatus ?? 'not_sent';
    return (
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {link ? (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              title={W.sendTitle}
              onClick={(e) => { e.stopPropagation(); if (status !== 'sent') changeWhatsapp(o, 'sent'); }}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-emerald-600 px-3 py-1.5 font-inter text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle size={13} />{W.send}
            </a>
          ) : (
            <span title={W.invalidNumber} onClick={(e) => e.stopPropagation()}>
              <button type="button" disabled aria-label={`${W.send} — ${W.invalidNumber}`} className="inline-flex cursor-not-allowed items-center gap-1 whitespace-nowrap rounded-full bg-slate-200 px-3 py-1.5 font-inter text-xs font-semibold text-slate-500">
                <MessageCircle size={13} />{W.send}
              </button>
            </span>
          )}
          <WhatsappStatusSelect status={status} onChange={(value) => changeWhatsapp(o, value)} />
        </div>
        {status === 'sent' && o.whatsappSentAt && <span className="block whitespace-nowrap text-[11px] text-slate-400">{formatDate(o.whatsappSentAt, { withTime: true })}</span>}
      </div>
    );
  };

  // Une ligne incomplète se supprime d'ici, définitivement (une confirmation).
  const removeIncomplete = async () => {
    setDeleting(true);
    setRowProblem(null);
    try {
      await deleteBookOrder(token, toDelete.id);
      setToDelete(null);
      reload();
      reloadStats();
    } catch (caught) {
      setRowProblem(caught.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  // La commande dont la fenêtre d'envoi au transporteur est ouverte (bouton « إرسال » de la ligne).
  const [sendFor, setSendFor] = useState(null);
  const openOrder = (o) => { setOpenId(o.id); setOpenRef(o.kind === 'incomplete' ? A.incomplete.mark : o.reference); };
  const deliveryCell = (o) => (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-1.5">
        {/* « أوصله أنا » (§2duodecies) : l'état se choisit ici ; jamais de « إرسال » au transporteur. */}
        <DeliveryControl order={o} onChange={(deliveryStatus) => changeStatus(o, { deliveryStatus })} />
        {!o.carrier && o.deliveredBy !== 'self' && o.kind !== 'incomplete' && o.callStatus === 'confirmed' && o.deliveryStatus === null && (
          <button type="button" onClick={(e) => { e.stopPropagation(); setRowProblem(null); setSendFor(o); }} className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-violet-600 px-3 py-1.5 font-inter text-xs font-semibold text-white hover:bg-violet-700">
            <Truck size={13} />{A.carrier.sendShort}
          </button>
        )}
      </div>
      <CarrierLine carrier={o.carrier} />
    </div>
  );

  const toggleColumn = (key) => {
    setHidden((current) => {
      const next = current.includes(key) ? current.filter((k) => k !== key) : [...current, key];
      storage.setItem(HIDDEN_COLUMNS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const allColumns = useMemo(() => [
    {
      key: 'ref',
      label: A.columns.ref,
      render: (o) => (
        <div className="space-y-1">
          {/* Une ligne incomplète n'a pas encore de numéro (sa référence DRAFT-… est interne). */}
          {/* La corbeille est sur la ligne même (suppression définitive, une confirmation) : pas de colonne de plus. */}
          {o.kind === 'incomplete'
            ? (
              <div className="flex items-center gap-1">
                <span className="whitespace-nowrap"><Pill tone="bg-amber-50 text-amber-700 border-amber-200">{A.incomplete.mark}</Pill></span>
                <button
                  type="button"
                  aria-label={A.incomplete.delete}
                  title={A.incomplete.delete}
                  onClick={(e) => { e.stopPropagation(); setToDelete(o); }}
                  className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )
            : <span className="whitespace-nowrap font-mono-jetbrains text-xs font-semibold text-violet-700"><Num>{o.reference}</Num></span>}
          {isNew(o) && <div><Pill tone="bg-blue-50 text-blue-700 border-blue-200">{A.newMark}</Pill></div>}
        </div>
      ),
    },
    { key: 'customer', label: A.columns.customer, render: (o) => (<div><span className="block font-semibold text-slate-900">{shown(o.customerName)}</span><CopyPhone phone={o.phone} className="text-xs text-slate-500" />{duplicateMark(o)}</div>) },
    { key: 'call', label: A.columns.call, render: (o) => <CallControl order={o} onPatch={(patch) => changeStatus(o, patch)} /> },
    { key: 'delivery', label: A.columns.delivery, render: deliveryCell },
    ...(v.whatsapp ? [{ key: 'whatsapp', label: W.column, render: whatsappCell }] : []),
    ...(severalBooks ? [{ key: 'book', label: A.columns.book, render: (o) => o.book?.title ?? '—' }] : []),
    { key: 'wilaya', label: A.columns.wilaya, render: (o) => (<div><bdi>{shown(o.wilaya)}</bdi>{o.deliveryMode && <span className="block text-[11px] text-slate-400">{A.deliveryModes[o.deliveryMode]}</span>}{o.stopdesk && <bdi className="block text-[11px] text-slate-500">{o.stopdesk.name ?? o.stopdesk.code}</bdi>}</div>) },
    { key: 'qty', label: A.columns.qty, render: (o) => <Num>{o.quantity}</Num> },
    { key: 'total', label: A.columns.total, render: (o) => (<div><Num className="whitespace-nowrap">{formatDa(o.total)}</Num>{o.deliveryFee === null && <span className="block text-[11px] text-slate-400">{A.deliveryPending}</span>}</div>) },
    { key: 'date', label: A.columns.date, render: (o) => <span className="whitespace-nowrap text-slate-500">{formatDate(o.createdAt, { withTime: true })}</span> },
  ], [severalBooks, fresh, seenSince, waText, v.whatsapp]); // eslint-disable-line react-hooks/exhaustive-deps
  const columns = allColumns.filter((c) => !hidden.includes(c.key));

  // Sur téléphone, une commande est une CARTE : qui appeler, d'où, combien, et les deux états
  // — tout ce que montre la ligne du tableau, sans glisser de côté. Un toucher ouvre la fiche.
  const renderCard = (o) => (
    <div className="space-y-2.5 font-inter text-sm text-slate-700">
      <div className="flex items-center justify-between gap-2">
        <span className="flex flex-wrap items-center gap-1.5">
          {o.kind === 'incomplete'
            ? <Pill tone="bg-amber-50 text-amber-700 border-amber-200">{A.incomplete.mark}</Pill>
            : <span className="font-mono-jetbrains text-sm font-bold text-violet-700"><Num>{o.reference}</Num></span>}
          {isNew(o) && <Pill tone="bg-blue-50 text-blue-700 border-blue-200">{A.newMark}</Pill>}
        </span>
        <span className="flex items-center gap-1 text-xs text-slate-500">
          {formatDate(o.createdAt, { withTime: true })}
          {o.kind === 'incomplete' && (
            <button type="button" aria-label={A.incomplete.delete} onClick={(e) => { e.stopPropagation(); setToDelete(o); }} className="rounded-md p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={16} /></button>
          )}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-900">{shown(o.customerName)}</p>
          <CopyPhone phone={o.phone} className="text-slate-600" />
          {duplicateMark(o)}
        </div>
        <a href={`tel:${o.phone}`} onClick={(e) => e.stopPropagation()} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-700"><Phone size={16} />{A.call}</a>
      </div>
      <div className="flex items-end justify-between gap-2 text-xs text-slate-600">
        <span className="min-w-0 truncate"><bdi>{shown(o.wilaya)}</bdi>{o.deliveryMode && <span className="text-slate-400"> · {A.deliveryModes[o.deliveryMode]}</span>}{o.stopdesk && <span className="text-slate-500"> · <bdi>{o.stopdesk.name ?? o.stopdesk.code}</bdi></span>}</span>
        <span className="shrink-0 whitespace-nowrap"><Num>{o.quantity}</Num> × · <Num className="text-sm font-bold text-slate-900">{formatDa(o.total)}</Num></span>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
        <CallControl order={o} onPatch={(patch) => changeStatus(o, patch)} />
        {deliveryCell(o)}
      </div>
      {v.whatsapp && <div className="border-t border-slate-100 pt-2.5">{whatsappCell(o)}</div>}
    </div>
  );

  const inTransit = stats ? (stats.byDelivery.shipped ?? 0) + (stats.byDelivery.in_transit ?? 0) : 0;
  // Les colis SÉPARÉS : la société de livraison, puis moi (« أوصله أنا », BOOKS_STORE.md §2duodecies).
  const split = (...keys) => {
    const count = (by) => keys.reduce((sum, key) => sum + (stats?.byDeliverer?.[by]?.[key] ?? 0), 0);
    return `${A.stats.byCarrier} ${count('carrier')} · ${A.stats.bySelf} ${count('self')}`;
  };
  const closeModal = () => { setOpenId(null); setOpenRef(null); };
  const statCards = stats && (
    <>
      <Stat label={A.stats.total} value={stats.totalOrders} />
      <Stat label={A.stats.new} value={stats.byCall.new ?? 0} tone="text-amber-600" />
      <Stat label={A.stats.noAnswer} value={stats.byCall.no_answer ?? 0} tone="text-orange-600" />
      {/* Seulement ce qui reste à apporter au transporteur (ni parti, ni livré, ni retourné). */}
      <Stat label={A.stats.confirmed} value={stats.toShip?.orders ?? 0} tone="text-emerald-600" hint={`${A.stats.booksToShip} ${stats.toShip?.copies ?? 0}`} />
      {(stats.toDeliverSelf?.orders ?? 0) > 0 && <Stat label={A.stats.selfToDeliver} value={stats.toDeliverSelf.orders} tone="text-blue-700" hint={`${A.stats.booksToShip} ${stats.toDeliverSelf.copies}`} />}
      <Stat label={A.stats.inTransit} value={inTransit} tone="text-violet-600" hint={split('shipped', 'in_transit')} />
      <Stat label={A.stats.delivered} value={stats.byDelivery.delivered ?? 0} tone="text-emerald-600" hint={split('delivered')} />
      <Stat label={A.stats.returned} value={stats.byDelivery.returned ?? 0} tone="text-rose-600" hint={split('returned')} />
      <Stat label={A.stats.copies} value={stats.copiesDelivered} />
      <Stat label={A.stats.booksExpected} value={formatDa(stats.expectedBooksRevenue)} hint={`${A.stats.booksDelivered} ${formatDa(stats.deliveredBooksRevenue)}`} />
      <Stat label={A.stats.collected} value={formatDa(stats.collectedBooks)} tone="text-emerald-600" />
      <Stat label={A.stats.incomplete} value={stats.incompleteToCall ?? 0} tone="text-slate-500" />
    </>
  );

  return (
    <AdminPage eyebrow={A.eyebrow} title={v.title} subtitle={v.subtitle}>
      {/* Le gestionnaire de la librairie atterrit ici : ses notifications y sont. L'administrateur les a sur l'accueil. */}
      {scope === 'active' && user?.role === 'book_manager' && <AdminNotifications />}
      {/* Sur téléphone les commandes passent d'abord : les chiffres sont repliés (jamais retirés)
          derrière une ligne qui dit les deux nombres du jour — à appeler, confirmées. */}
      {/* Des prix de livraison ont changé chez le transporteur : une ligne, vers « أسعار التوصيل ». */}
      {feeChanges > 0 && (
        <Link to="/admin/livres/tarifs" role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 font-inter text-sm font-semibold text-amber-800 hover:bg-amber-100">
          <AlertTriangle size={16} aria-hidden="true" className="shrink-0" />{A.fees.listAlert(feeChanges)}
        </Link>
      )}
      {v.stats && stats && (
        <details className="group mb-4 rounded-2xl border border-slate-200 bg-white p-3 md:hidden">
          <summary dir="ltr" lang="fr" className="flex cursor-pointer list-none items-center justify-between gap-2 font-inter text-sm font-semibold text-slate-700">
            <span>{A.stats.new} <span className="text-amber-600">{stats.byCall.new ?? 0}</span> · {A.stats.confirmed} <span className="text-emerald-600">{stats.toShip?.orders ?? 0}</span> · {A.stats.inTransit} <span className="text-violet-600">{inTransit}</span></span>
            <ChevronDown size={16} className="shrink-0 text-slate-400 transition group-open:rotate-180" />
          </summary>
          <div className="mt-3 grid grid-cols-2 gap-2">{statCards}</div>
        </details>
      )}
      {v.stats && stats && <div className="mb-6 hidden gap-3 md:grid md:grid-cols-3 lg:grid-cols-5">{statCards}</div>}

      {/* Le message WhatsApp des commandes terminées : la carte en tête, les lignes l'ouvrent tel qu'il est écrit. */}
      {v.whatsapp && <WhatsappMessageCard token={token} previewOrder={data?.orders?.[0]} onText={setWaText} />}

      <div className="space-y-3">
        <OrderFilters
          search={search}
          onSearch={searchFor}
          values={filters}
          onChange={setFilters}
          onClear={clearFilters}
          duplicates={data?.duplicates}
          selects={[
            ...(severalBooks ? [{ key: 'bookId', label: A.columns.book, allLabel: A.allBooks, options: booksData.books.map((b) => ({ value: String(b.id), label: b.title })) }] : []),
            ...(!v.fixed?.callStatus ? [{ key: 'callStatus', label: A.columns.call, allLabel: A.allCallStatuses, options: pick(A.callStatus, v.calls) }] : []),
            ...(!v.fixed?.deliveryStatus ? [{ key: 'deliveryStatus', label: A.columns.delivery, allLabel: A.allDeliveryStatuses, options: pick(A.deliveryStatus, v.deliveries) }] : []),
            { key: 'deliveredBy', label: A.deliveredBy.label, allLabel: A.deliveredBy.filterAll, options: pick(A.deliveredBy, ['carrier', 'self']) },
            { key: 'paymentStatus', label: A.columns.payment, allLabel: A.allPayments, options: pick(A.payment, Object.keys(A.payment)) },
            ...(v.whatsapp ? [{ key: 'whatsappStatus', label: W.column, allLabel: W.allStatuses, options: pick(W.status, Object.keys(W.status)) }] : []),
            // Les lignes incomplètes seules — leur nombre (chiffres de la page des commandes).
            ...(!v.kind ? [{
              key: 'kind',
              label: A.filters.deliveryKind,
              allLabel: A.incomplete.filterAll,
              options: [
                { value: 'incomplete', label: stats ? `${A.incomplete.filterOnly} (${stats.incompleteOrders ?? 0})` : A.incomplete.filterOnly },
                { value: 'order', label: A.incomplete.filterOrders },
              ],
            }] : []),
          ]}
          actions={(
            <>
              {/* « تنزيل CSV » : toutes les commandes du site, sur la page des commandes (BOOKS_STORE.md §2undecies). */}
              {v.stats && <OrderExportButton token={token} />}
              {/* Le choix des colonnes ne concerne que le tableau (tablette et ordinateur). */}
              <div className="hidden md:block"><ColumnsMenu columns={allColumns} hidden={hidden} onToggle={toggleColumn} /></div>
            </>
          )}
        />
        {newOnPage > 0 && <p role="status" className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 font-inter text-sm text-blue-800">{returnsPage ? A.newReturnsSinceVisit(newOnPage) : A.newSinceVisit(newOnPage)}</p>}
        {rowProblem && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 font-inter text-sm text-rose-700">{rowProblem}</p>}

        {/* La pagination est EN TÊTE du tableau (owner) : on change de page sans descendre. */}
        <Pagination meta={meta} onPage={setPage} />
        <DataTable
          rows={data?.orders ?? []}
          loading={loading && !data}
          error={error}
          onRetry={reload}
          onRowClick={openOrder}
          empty={<EmptyState icon={PackageSearch} title={kind === 'incomplete' ? A.noIncomplete : A.noOrders} />}
          columns={columns}
          renderCard={renderCard}
        />
        <UndoBar change={lastChange} busy={undoing} onUndo={undoLast} onDismiss={() => setLastChange(null)} />
      </div>

      <Modal
        open={openId !== null}
        onClose={closeModal}
        size="xl"
        title={openRef ?? A.ordersTitle}
        closeLabel={A.back}
        footer={openId !== null && (
          <Link to={`/admin/livres/commandes/${openId}`} className={btnSecondary}><ExternalLink size={14} />{A.openFullPage}</Link>
        )}
      >
        {openId !== null && (
          <OrderDetailPanel
            orderId={openId}
            onChange={changedInSheet}
            onDeleted={() => { closeModal(); reload(); reloadStats(); }}
          />
        )}
      </Modal>

      {/* L'envoi au transporteur, depuis la liste : sans ouvrir la fiche (BOOKS_STORE.md §2septies). */}
      <Modal open={sendFor !== null} onClose={() => setSendFor(null)} size="lg" title={sendFor ? `${A.carrier.send} · ${sendFor.reference}` : A.carrier.send} closeLabel={A.carrier.cancel}>
        {sendFor !== null && (
          <CarrierSendPanel
            order={sendFor}
            token={token}
            onCancel={() => setSendFor(null)}
            onSent={(order) => { replaceRow(order); setSendFor(null); }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        onClose={() => setToDelete(null)}
        title={A.incomplete.delete}
        message={A.incomplete.confirmDelete}
        confirmLabel={A.incomplete.delete}
        tone="danger"
        busy={deleting}
        onConfirm={removeIncomplete}
      />
    </AdminPage>
  );
}
