import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Minus, Phone, PhoneCall, Plus, CheckCircle2, Loader2, MapPin, Home, ShieldCheck, Store, ExternalLink, Truck, User } from 'lucide-react';
import { deliveryFeeChange, fetchWilayaPlaces, fetchWilayas, forgetDelivery, sendBookOrderDraft, submitBookOrder } from './bookService';
import { S, formatDa } from './strings';
import SearchSelect from './SearchSelect';
import { OrderCtaLabel } from './BookHero';
import { normalizePhone, validateOrder } from './orderValidation';
import { trackPixel, trackPurchase } from './metaPixel';
import { deliveryFeeFor, orderTotal } from './delivery';
import { draftPayload, newDraftToken, restoreForm } from './orderDraft';
import { readAdSource } from './adSource';
import { sendStep } from './pageSteps';
import { availableModes, communeOptions, pickStopdesk, resolveMode, sortStopdesks, wilayaOptions } from './places';

// Le libellé est DANS le champ (petit, en haut) au lieu d'une ligne au-dessus : le formulaire
// entier tient sur l'écran d'un téléphone de 360 × 600 sans défiler (2026-11-26).
// Une icône à DROITE de chaque champ tapé (la fiche est toujours en RTL ; le champ du téléphone est
// LTR, d'où des classes physiques `pr` / `right` et non `ps` / `start`). Fond doux, blanc au focus.
// La valeur tapée reste à 16 px (`text-base`) : en dessous, Safari sur iPhone ZOOME la page au toucher du champ.
const fieldBase = 'h-[46px] w-full rounded-2xl border bg-slate-50 pb-0.5 pl-3 pt-4 font-inter text-base sm:h-[50px] sm:pb-1 sm:pt-[18px] font-semibold text-slate-900 transition placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100';
const field = `${fieldBase} pr-9 sm:pr-11`;
const lbl = 'pointer-events-none absolute right-9 top-1.5 sm:right-11 font-inter text-[10.5px] font-semibold leading-none text-slate-500 sm:text-xs';
const fieldIcon = 'pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-blue-600 sm:right-3';
// Les trois garanties sous le bouton (`S.detail.trustShort`, dans cet ordre).
const TRUST_ICONS = [ShieldCheck, PhoneCall, Truck];
// Les champs repliés (courriel, note) : sans icône.
const plainField = `${fieldBase} pr-3`;
const plainLbl = 'pointer-events-none absolute right-3 top-1.5 font-inter text-[10.5px] font-semibold leading-none text-slate-500 sm:text-xs';
const errCls = 'mt-1 font-inter text-xs font-medium text-rose-600';

// `wilayaId` : le numéro de la wilaya CHEZ LE TRANSPORTEUR ; `commune` et `stopdeskCode` : ses noms et codes (2026-12-02).
const EMPTY = { customerName: '', phone: '', email: '', wilayaId: '', commune: '', stopdeskCode: '', customerNote: '', quantity: 1, deliveryMode: 'desk', website: '' };
// « مكتب التوصيل » est le mode PAR DÉFAUT d'un formulaire neuf (owner, 2026-12-02 : « the default input must be the
// desk not the home ») et sa carte vient donc en premier ; une wilaya sans bureau retombe sur le domicile
// (`resolveMode`), un brouillon repris garde SON mode.
const FORM_MODES = ['desk', 'home'];
// Le formulaire neuf : son jeton (commande incomplète, BOOKS_STORE.md §4) voyage avec le brouillon.
// Alger (16 chez le transporteur) est choisie d'avance dans un formulaire NEUF (owner, 2026-12-02 : « most orders came
// from there ») ; le client la change comme avant, et un brouillon repris garde SA wilaya. La commune reste à choisir.
const DEFAULT_WILAYA_ID = 16;
const fresh = () => ({ ...EMPTY, wilayaId: DEFAULT_WILAYA_ID, draftToken: newDraftToken() });
// Le brouillon part au serveur ~1,5 s après la dernière frappe (et à la fermeture de la page).
const DRAFT_DELAY = 1500;
// Un champ refusé par le serveur (422) → [le champ du formulaire, la clé de SON message arabe].
const SERVER_FIELD = {
  customerName: ['customerName', 'name'], phone: ['phone', 'phone'], wilaya: ['wilayaId', 'wilaya'], wilayaId: ['wilayaId', 'wilaya'],
  commune: ['commune', 'commune'], stopdeskCode: ['stopdeskCode', 'stopdesk'], quantity: ['quantity', 'quantity'],
};
// L'ordre des champs À L'ÉCRAN : le premier en défaut reçoit le curseur.
const FIELD_ORDER = ['phone', 'customerName', 'wilayaId', 'commune', 'stopdeskCode'];

/** Le brouillon survit à un rechargement ou à un aller-retour dans le navigateur de WhatsApp. */
const draftKey = (slug) => `sa-book-order:${slug}`;
function readDraft(slug) {
  try {
    const raw = window.sessionStorage.getItem(draftKey(slug));
    // `restoreForm` : un brouillon de l'ancien formulaire (wilaya-libellé) perd ses clés inconnues.
    const saved = raw ? { ...restoreForm(JSON.parse(raw), EMPTY), website: '' } : fresh();
    return saved.draftToken ? saved : { ...saved, draftToken: newDraftToken() };
  } catch { return fresh(); }
}
function writeDraft(slug, form) {
  try {
    const { website, ...rest } = form; // eslint-disable-line no-unused-vars
    window.sessionStorage.setItem(draftKey(slug), JSON.stringify(rest));
  } catch { /* stockage indisponible : le formulaire marche sans */ }
}
function clearDraft(slug) {
  try { window.sessionStorage.removeItem(draftKey(slug)); } catch { /* idem */ }
}

/**
 * Le formulaire de commande d'un livre — téléphone d'abord (BOOKS_STORE.md §4). Il est DANS le
 * premier écran de la fiche (`BookHero`, sous l'image) depuis le 2026-12-02, et son premier champ
 * est le numéro de téléphone.
 * AUCUN paiement en ligne. Le client choisit le mode de livraison (à domicile ou
 * stop-desk) ; le frais de SA wilaya (tarif du transporteur, `GET /books/wilayas`)
 * s'affiche dès la wilaya choisie, avec le total à payer à la réception. Le serveur
 * fige le prix et recalcule le frais lui-même ; le frais affiché part seulement comme
 * `deliveryFeeSeen` : s'il n'est plus le tarif, rien n'est enregistré (409), le tarif est
 * relu et le nouveau total est dit avant un second appui. Une wilaya sans tarif (`delivery: null`) : le frais se fixe à
 * l'appel de confirmation, et le total affiché dit qu'il est « دون التوصيل ».
 * Plus d'adresse (2026-11-13) : wilaya + commune, l'adresse exacte se demande au téléphone.
 *
 * - Wilayas, communes, bureaux et prix : SEULEMENT ce que répond notre API, copie de celle du
 *   transporteur, noms FRANÇAIS (owner, 2026-12-02 : jamais une liste figée, pour que la
 *   commande arrive chez le transporteur telle qu'il la connaît).
 * - Wilaya : numérotée, cherchée par numéro OU par nom.
 * - Commune : inactive tant qu'aucune wilaya n'est choisie, puis les communes du transporteur
 *   dans CETTE wilaya (déjà en mémoire : `GET /books/delivery`, lu à l'ouverture de la page) ; à domicile, une commune qu'il ne
 *   dessert pas se voit mais ne se choisit pas.
 * - Mode : un mode que le transporteur ne sert pas dans la wilaya est éteint ; aucun servi
 *   (wilayas 50, 54) → `deliveryMode: null`, frais fixé à l'appel.
 * - Bureau (mode « مكتب التوصيل ») : OBLIGATOIRE, choisi dans la liste des bureaux de la wilaya
 *   (nom, adresse, lien vers la carte) ; le seul bureau d'une wilaya est présélectionné ; ceux de
 *   la commune du client viennent d'abord.
 * - Chaque champ dit son erreur en arabe (au départ du champ, puis à l'envoi) ;
 *   un refus du serveur (422) revient sous le champ concerné.
 * - Le bouton (`.book-cta`, index.css) vit du chargement de la page jusqu'à la commande (owner,
 *   2026-12-03) : la commande partie, `data-book-ordered` est posé sur <html> et tout se repose —
 *   lui, les autres boutons de la fiche et le livre du premier écran. Jamais sous `prefers-reduced-motion`.
 * `website` est le pot de miel (champ caché) : un humain ne le remplit pas.
 * - Commande INCOMPLÈTE (2026-11-28) : dès que le téléphone est valide, ce qui est tapé part
 *   au serveur (`sendBookOrderDraft`) ~1,5 s après la dernière frappe et une fois à la
 *   fermeture / mise en arrière-plan de la page — jamais deux fois le même contenu, jamais
 *   après l'envoi, sans rien d'affiché (une ligne discrète le dit). L'envoi réel porte le même
 *   `draftToken` : la ligne incomplète devient la commande.
 */
export default function OrderForm({ book }) {
  const [form, setForm] = useState(() => readDraft(book.slug));
  const [wilayas, setWilayas] = useState([]);
  // Les communes et les bureaux de la wilaya choisie : `{ id, communes, stopdesks }`, ou null.
  const [places, setPlaces] = useState(null);
  const [touched, setTouched] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  // Le tarif a changé à l'envoi (409) : `{ wilayaId, mode, quantity, total }` — dit tant que ces choix restent.
  const [feeChanged, setFeeChanged] = useState(null);
  const [done, setDone] = useState(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const startedRef = useRef(false);
  const nameRef = useRef(null);
  const phoneRef = useRef(null);
  const wilayaRef = useRef(null);
  const communeRef = useRef(null);
  const deskRef = useRef(null);
  const refs = { customerName: nameRef, phone: phoneRef, wilayaId: wilayaRef, commune: communeRef, stopdeskCode: deskRef };

  // La réponse unique (`/books/delivery`) est déjà lancée par la page du livre : ici, elle est en mémoire.
  const loadWilayas = useCallback(() => fetchWilayas().then((d) => setWilayas(d.wilayas ?? [])).catch(() => {}), []);
  useEffect(() => { loadWilayas(); }, [loadWilayas]);

  // Les lieux de la wilaya choisie (gardés en mémoire par `fetchWilayaPlaces`). Un échec : listes vides.
  useEffect(() => {
    const id = Number(form.wilayaId);
    if (!id) return undefined;
    let alive = true;
    fetchWilayaPlaces(id)
      .then((loaded) => { if (alive) setPlaces({ id, ...loaded }); })
      .catch(() => { if (alive) setPlaces({ id, communes: [], stopdesks: [] }); });
    return () => { alive = false; };
  }, [form.wilayaId]);

  const selectedWilaya = wilayas.find((w) => w.id === Number(form.wilayaId)) ?? null;
  const wilayaPlaces = selectedWilaya && places?.id === selectedWilaya.id ? places : null;
  const placesLoading = Boolean(selectedWilaya) && !wilayaPlaces;
  // Ce qui part vraiment : le mode SERVI dans la wilaya, et le bureau retenu (le seul est présélectionné).
  const modes = availableModes(selectedWilaya, wilayaPlaces);
  const mode = resolveMode(form.deliveryMode, modes);
  const stopdesks = useMemo(() => sortStopdesks(wilayaPlaces?.stopdesks, form.commune), [wilayaPlaces, form.commune]);
  const deskCode = mode === 'desk' ? pickStopdesk(form.stopdeskCode, stopdesks) : '';
  const effective = { ...form, deliveryMode: mode, stopdeskCode: deskCode };

  useEffect(() => { if (!done) writeDraft(book.slug, form); }, [book.slug, form, done]);

  // La commande incomplète : silencieuse, sans double envoi, arrêtée pendant et après l'envoi.
  const formRef = useRef(effective);
  const lastDraftRef = useRef(null);
  const draftOffRef = useRef(false);
  useEffect(() => { formRef.current = effective; });
  useEffect(() => { draftOffRef.current = busy || Boolean(done); }, [busy, done]);
  const flushDraft = useCallback(() => {
    if (draftOffRef.current) return;
    const payload = draftPayload(formRef.current, formRef.current.draftToken, readAdSource());
    if (!payload) return;
    const key = JSON.stringify(payload);
    if (key === lastDraftRef.current) return;
    lastDraftRef.current = key;
    sendBookOrderDraft(book.slug, payload);
  }, [book.slug]);
  useEffect(() => {
    if (done) return undefined;
    const timer = setTimeout(flushDraft, DRAFT_DELAY);
    return () => clearTimeout(timer);
  }, [form, done, flushDraft]);
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') flushDraft(); };
    window.addEventListener('pagehide', flushDraft);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', flushDraft);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [flushDraft]);

  // Le formulaire (long) est remplacé par le court message de succès : sans ce défilement, le
  // client se retrouve plus bas, sur la FAQ, et ne voit pas la confirmation (2026-11-25).
  // Centré (sous l'en-tête fixe), focus pour les lecteurs d'écran, sans animation si demandé.
  const successRef = useRef(null);
  useEffect(() => {
    const el = successRef.current;
    if (!done || !el) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView?.({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    el.focus?.({ preventScroll: true });
  }, [done]);

  // « Le formulaire est à l'écran » : un pas compté (pageSteps.js), une fois, dès que le tiers s'en voit.
  const formElRef = useRef(null);
  useEffect(() => {
    const el = formElRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      sendStep(book.slug, 'form_seen');
      observer.disconnect();
    }, { threshold: 0.3 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [book.slug, done]);

  const localErrors = validateOrder(effective, wilayaPlaces);
  const errors = { ...localErrors, ...serverErrors };
  const ready = Object.keys(localErrors).length === 0;

  // La commande est partie : les boutons de commande et le livre du premier écran se reposent (index.css).
  useEffect(() => {
    if (!done) return undefined;
    document.documentElement.setAttribute('data-book-ordered', '');
    return () => document.documentElement.removeAttribute('data-book-ordered');
  }, [done]);

  const clearServer = (...keys) => setServerErrors((e) => {
    const next = { ...e };
    keys.forEach((k) => delete next[k]);
    return next;
  });
  const set = (key) => (event) => {
    const { value } = event.target;
    setForm((f) => ({ ...f, [key]: value }));
    clearServer(key);
  };
  const touch = (key) => () => setTouched((t) => ({ ...t, [key]: true }));
  const setQty = (delta) => {
    setForm((f) => ({ ...f, quantity: Math.min(10, Math.max(1, (Number(f.quantity) || 1) + delta)) }));
    clearServer('quantity');
  };
  const shownError = (key) => ((touched[key] || serverErrors[key]) && errors[key] ? S.order.errors[errors[key]] : null);

  const wilayaChoices = useMemo(() => wilayaOptions(wilayas), [wilayas]);
  const communeChoices = useMemo(() => communeOptions(wilayaPlaces?.communes, mode, S.order.communeNotHome), [wilayaPlaces, mode]);
  // Le transporteur n'a pas pu être lu (liste vide) : la commune se TAPE plutôt que de bloquer la commande.
  const typeCommune = Boolean(wilayaPlaces) && wilayaPlaces.communes.length === 0;

  const pickWilaya = useCallback((id) => {
    // Une autre wilaya : sa commune et son bureau sont à rechoisir.
    setForm((f) => (Number(f.wilayaId) === id ? f : { ...f, wilayaId: id, commune: '', stopdeskCode: '' }));
    clearServer('wilayaId', 'commune', 'stopdeskCode');
    setTouched((t) => ({ ...t, wilayaId: true }));
    // Le champ suivant prend la main (sans s'ouvrir : deux listes plein écran d'affilée désorientent).
    requestAnimationFrame(() => communeRef.current?.focus());
  }, []);
  const pickCommune = useCallback((commune) => {
    setForm((f) => ({ ...f, commune }));
    clearServer('commune');
    setTouched((t) => ({ ...t, commune: true }));
  }, []);
  const pickMode = (value) => {
    setForm((f) => ({ ...f, deliveryMode: value }));
    clearServer('commune', 'stopdeskCode');
  };
  const pickDesk = (code) => {
    setForm((f) => ({ ...f, stopdeskCode: code }));
    clearServer('stopdeskCode');
    setTouched((t) => ({ ...t, stopdeskCode: true }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    if (!ready) {
      setTouched({ customerName: true, phone: true, wilayaId: true, commune: true, stopdeskCode: true });
      refs[FIELD_ORDER.find((k) => localErrors[k])]?.current?.focus();
      return;
    }
    draftOffRef.current = true; // plus de brouillon pendant l'envoi réel
    setBusy(true);
    setError(null);
    const desk = mode === 'desk' ? stopdesks.find((d) => d.code === deskCode) ?? null : null;
    const quantity = Math.min(10, Math.max(1, Number(form.quantity) || 1));
    // Le frais AFFICHÉ : le serveur refuse (409) s'il n'est plus le tarif — le total vu est le total payé.
    const feeSeen = deliveryFeeFor(selectedWilaya, mode);
    try {
      const result = await submitBookOrder(book.slug, {
        ...form,
        wilayaId: Number(form.wilayaId),
        commune: String(form.commune).trim(),
        phone: normalizePhone(form.phone),
        quantity,
        deliveryFeeSeen: feeSeen ?? undefined,
        // Aucun mode servi dans la wilaya : le frais se fixe à l'appel de confirmation.
        deliveryMode: mode,
        // Le bureau ne part qu'au bureau (`undefined` n'est pas sérialisé).
        stopdeskCode: desk ? desk.code : undefined,
        email: form.email || null,
        customerNote: form.customerNote || null,
        // Le dernier clic d'annonce (BOOKS_STORE.md §6sexies c) ; rien s'il n'y en a pas.
        source: readAdSource() ?? undefined,
      });
      // `subtotal` : le prix FIGÉ par le serveur (la page peut garder un ancien prix en cache 5 min).
      trackPixel('Lead', { content_name: book.title, content_ids: [book.slug], content_type: 'product', value: result.subtotal ?? book.price * (Number(form.quantity) || 1), currency: 'DZD', num_items: Number(form.quantity) || 1 });
      trackPurchase(book, form.quantity, result);
      clearDraft(book.slug);
      setFeeChanged(null);
      setDone({ reference: result.reference, total: result.total ?? null, deliveryFee: result.deliveryFee ?? null, desk });
      lastDraftRef.current = null;
      setForm(fresh());
      setTouched({});
    } catch (caught) {
      const changed = deliveryFeeChange(caught);
      if (changed) {
        // Rien n'est perdu : le formulaire reste tel quel, le tarif est relu, le nouveau total est dit.
        forgetDelivery();
        loadWilayas();
        setServerErrors({});
        setError(null);
        setFeeChanged({ wilayaId: Number(form.wilayaId), mode, quantity, total: changed.total });
        return;
      }
      const mapped = {};
      (caught.fields ?? []).forEach((f) => { if (SERVER_FIELD[f]) mapped[SERVER_FIELD[f][0]] = SERVER_FIELD[f][1]; });
      setServerErrors(mapped);
      // Un champ connu : son message est sous le champ. Sinon, le message général.
      setError(Object.keys(mapped).length ? null : S.order.failed);
      const first = FIELD_ORDER.find((k) => mapped[k]);
      if (first) refs[first].current?.focus();
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    const feeKnown = done.deliveryFee !== null && done.total !== null;
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="scroll-mt-24 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-center outline-none sm:p-8">
        <CheckCircle2 className="mx-auto mb-3 text-emerald-600" size={44} />
        <h3 className="font-space text-2xl font-bold text-slate-900">{S.order.successTitle}</h3>
        <p className="mx-auto mt-2 max-w-md font-inter text-slate-600">{feeKnown ? S.order.successBody : S.order.successBodyLater}</p>
        <p dir="ltr" className="mt-3 inline-block rounded-xl bg-white px-4 py-2 font-mono-jetbrains text-lg font-bold text-slate-900">{done.reference}</p>
        {feeKnown && (
          <p className="mt-3 font-inter text-slate-700">
            {S.order.successAmount} <span dir="ltr" className="font-space text-lg font-bold text-slate-900">{formatDa(done.total)}</span>
          </p>
        )}
        {done.desk && (
          <p className="mx-auto mt-2 max-w-md font-inter text-sm text-slate-600">
            {S.order.successDesk} <bdi className="font-semibold text-slate-800">{done.desk.name}</bdi>
            {done.desk.address && <span dir="ltr" lang="fr" className="block text-xs text-slate-500">{done.desk.address}</span>}
          </p>
        )}
        <div className="mt-5">
          <button type="button" onClick={() => setDone(null)} className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 font-inter text-sm font-semibold text-slate-700 hover:bg-slate-50">
            {S.order.another}
          </button>
        </div>
      </div>
    );
  }

  const fee = deliveryFeeFor(selectedWilaya, mode);
  const total = orderTotal(book.price, form.quantity, fee);
  const qty = Number(form.quantity) || 1;
  // Sous le total, en petit : son détail, ou pourquoi le frais n'y est pas encore.
  const breakdown = fee !== null
    ? <span dir="ltr">{`${qty} × ${book.price} + ${fee}`}</span>
    : (selectedWilaya ? S.order.deliveryLater : S.order.deliveryChooseWilaya);
  const border = (key) => (shownError(key) ? 'border-rose-400' : 'border-slate-200');
  const showMore = moreOpen || Boolean(form.email || form.customerNote);

  return (
    <form
      ref={formElRef}
      onSubmit={submit}
      // Premier champ touché = le visiteur COMMENCE sa commande (Meta : InitiateCheckout, une seule fois).
      onFocusCapture={() => {
        if (startedRef.current) return;
        startedRef.current = true;
        trackPixel('InitiateCheckout', { content_name: book.title, content_ids: [book.slug], content_type: 'product', value: book.price, currency: 'DZD' });
        sendStep(book.slug, 'form_touched');
      }}
      className="overflow-hidden rounded-3xl bg-white p-3 shadow-xl shadow-blue-900/10 ring-1 ring-slate-200 sm:p-6"
      noValidate
    >
      {/* Le titre, le paiement à la réception et les trois étapes en deux lignes : le formulaire est
          dans le premier écran de la fiche, il porte lui-même ce qui l'annonçait. */}
      {/* L'en-tête en DEUX moitiés, bord à bord comme deux onglets (maquette de l'owner, 2026-12-02) :
          ce que c'est, et comment on paie — la réponse à la première crainte, avant le premier champ. */}
      <div className="-mx-3 -mt-3 mb-3 grid grid-cols-2 border-b border-slate-200 sm:-mx-6 sm:-mt-6 sm:mb-5">
        <h2 className="-mb-px flex items-center justify-center gap-1.5 whitespace-nowrap border-b-2 border-blue-600 bg-blue-50 px-2 py-2 font-space text-[13.5px] font-bold text-blue-700 sm:gap-2 sm:py-2.5 sm:text-base">
          <BookOpen size={17} aria-hidden="true" className="flex-none" />{S.detail.orderTitle}
        </h2>
        <p className="flex items-center justify-center gap-1 whitespace-nowrap px-1 py-2 font-space text-[12.5px] font-bold text-slate-700 sm:gap-1.5 sm:py-2.5 sm:text-sm">
          <ShieldCheck size={16} aria-hidden="true" className="flex-none text-emerald-600" />{S.order.submitCod}
        </p>
      </div>

      <div className="grid gap-2.5 sm:gap-4">
        {/* Téléphone et nom sur TOUTE la largeur, l'un sous l'autre, à toutes les tailles : côte à côte, un
            numéro de dix chiffres et un nom complet étaient COUPÉS dans leur champ (owner, 2026-12-03, sur la
            page en ligne — à 360 px, et encore dans la demi-page d'un ordinateur). */}
        <div className="grid gap-2.5 sm:gap-4">
          {/* LE TÉLÉPHONE D'ABORD (owner, 2026-12-02) : dès qu'il est valide, ce qui est tapé est gardé
              (commande incomplète) — un visiteur qui s'arrête là laisse un numéro à rappeler. */}
          <div>
            <div className="relative">
              <Phone size={17} aria-hidden="true" className={fieldIcon} />
              <label className={lbl} htmlFor="bo-phone">{S.order.phone}</label>
              <input
                ref={phoneRef} id="bo-phone" type="tel" inputMode="tel" dir="ltr" autoComplete="tel" enterKeyHint="next"
                aria-invalid={Boolean(shownError('phone'))} aria-describedby="bo-phone-err"
                className={`${field} ${border('phone')} text-end tracking-wide`} value={form.phone}
                onChange={set('phone')} onBlur={touch('phone')}
              />
            </div>
            {shownError('phone') && <p id="bo-phone-err" className={errCls}>{shownError('phone')}</p>}
          </div>
          <div>
            <div className="relative">
              <User size={17} aria-hidden="true" className={fieldIcon} />
              <label className={lbl} htmlFor="bo-name">{S.order.name}</label>
              <input
                ref={nameRef} id="bo-name" autoComplete="name" enterKeyHint="next"
                aria-invalid={Boolean(shownError('customerName'))} aria-describedby="bo-name-err"
                className={`${field} ${border('customerName')}`} value={form.customerName}
                onChange={set('customerName')} onBlur={touch('customerName')}
              />
            </div>
            {shownError('customerName') && <p id="bo-name-err" className={errCls}>{shownError('customerName')}</p>}
          </div>
        </div>

        {/* La wilaya et la commune côte à côte, même sur 360 px : leur libellé est dans le champ. */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          <div className="min-w-0">
            <SearchSelect
              ref={wilayaRef} id="bo-wilaya" label={S.order.wilaya} value={form.wilayaId} options={wilayaChoices}
              onChange={pickWilaya}
              placeholder={S.order.wilayaPlaceholder} searchPlaceholder={S.order.wilayaSearch} emptyText={S.order.wilayaEmpty}
              loading={!wilayas.length} invalid={Boolean(shownError('wilayaId'))} describedBy="bo-wilaya-err"
            />
            {shownError('wilayaId') && <p id="bo-wilaya-err" className={errCls}>{shownError('wilayaId')}</p>}
          </div>
          <div className="min-w-0">
            {typeCommune ? (
              <div className="relative">
                <MapPin size={17} aria-hidden="true" className={fieldIcon} />
                <label className={lbl} htmlFor="bo-commune">{S.order.commune}</label>
                <input
                  ref={communeRef} id="bo-commune" autoComplete="address-level2" enterKeyHint="next" placeholder={S.order.communeType}
                  aria-invalid={Boolean(shownError('commune'))} aria-describedby="bo-commune-err"
                  className={`${field} ${border('commune')}`} value={form.commune}
                  onChange={set('commune')} onBlur={touch('commune')}
                />
              </div>
            ) : (
              <SearchSelect
                ref={communeRef} id="bo-commune" label={S.order.commune} value={form.commune} options={communeChoices}
                onChange={pickCommune} placeholder={S.order.communePlaceholder} searchPlaceholder={S.order.communeSearch}
                emptyText={S.order.communeEmpty} disabled={!selectedWilaya} disabledHint={S.order.communeDisabled}
                loading={placesLoading} invalid={Boolean(shownError('commune'))} describedBy="bo-commune-err"
              />
            )}
            {shownError('commune') && <p id="bo-commune-err" className={errCls}>{shownError('commune')}</p>}
          </div>
        </div>

        {/* Le mode de livraison : deux CARTES à bouton radio (maquette de l'owner), chacune dit SON frais.
            Après la wilaya, pas avant : c'est elle qui fixe les deux frais. */}
        <fieldset className="min-w-0">
          <legend className="mb-1 flex items-center gap-1.5 font-space text-[12.5px] font-bold text-slate-900 sm:mb-1.5 sm:text-sm">
            <Truck size={15} aria-hidden="true" className="flex-none text-blue-600" />{S.order.deliveryMode}
          </legend>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            {FORM_MODES.map((value) => {
              const served = modes[value];
              const checked = mode === value;
              const modeFee = served ? deliveryFeeFor(selectedWilaya, value) : null;
              const Icon = value === 'home' ? Home : Store;
              return (
                <label
                  key={value}
                  className={`flex min-h-[46px] min-w-0 items-center gap-1.5 rounded-2xl border px-2 py-1 sm:min-h-[54px] sm:py-1.5 transition sm:gap-2 sm:px-3 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-blue-100 ${!served ? 'cursor-not-allowed border-dashed border-slate-200 bg-slate-50 text-slate-400' : checked ? 'cursor-pointer border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'cursor-pointer border-slate-200 bg-white hover:border-blue-300'}`}
                >
                  <input
                    type="radio" name="bo-delivery" value={value} checked={checked} disabled={!served}
                    onChange={() => pickMode(value)}
                    className="sr-only"
                  />
                  <span aria-hidden="true" className={`flex h-[18px] w-[18px] flex-none items-center justify-center rounded-full border-2 bg-white ${checked ? 'border-blue-600' : 'border-slate-300'}`}>
                    {checked && <span className="h-2 w-2 rounded-full bg-blue-600" />}
                  </span>
                  <Icon size={20} aria-hidden="true" className={`hidden flex-none min-[400px]:block ${served ? 'text-blue-600' : 'text-slate-300'}`} />
                  <span className="min-w-0 leading-tight">
                    <span className={`block whitespace-nowrap font-inter text-[12.5px] font-bold sm:text-sm ${served ? 'text-slate-900' : ''}`}>{S.order.deliveryModes[value]}</span>
                    {!served
                      ? <span className="block font-inter text-[11.5px] sm:text-xs">{S.order.modeUnavailable}</span>
                      : modeFee !== null && <span dir="ltr" className={`block text-end font-space text-[11.5px] font-bold sm:text-xs ${checked ? 'text-blue-700' : 'text-slate-500'}`}>{formatDa(modeFee)}</span>}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Au bureau : LE bureau, obligatoire (owner, 2026-12-02) — nom, adresse, commune et le lien
            vers la carte ; ceux de la commune du client d'abord. Une longue liste (Alger : 14)
            défile DANS sa boîte, le formulaire ne s'allonge pas. */}
        {mode === 'desk' && selectedWilaya && (placesLoading || stopdesks.length > 0) && (
          <fieldset className="min-w-0" aria-describedby="bo-desk-err">
            <legend className="mb-1 font-inter text-[11.5px] font-semibold text-slate-500 sm:text-xs">{S.order.stopdesk}</legend>
            {placesLoading ? <p className="font-inter text-sm text-slate-400">…</p> : (
              <div
                ref={deskRef} tabIndex={-1}
                className={`max-h-[168px] space-y-1.5 overflow-y-auto sm:max-h-[232px] overscroll-contain rounded-xl border p-1.5 outline-none ${shownError('stopdeskCode') ? 'border-rose-400' : 'border-slate-300'}`}
              >
                {stopdesks.map((desk) => {
                  const checked = deskCode === desk.code;
                  return (
                    <div key={desk.code} className={`flex items-stretch gap-1 rounded-lg border transition ${checked ? 'border-blue-500 bg-blue-50/60 ring-1 ring-blue-500' : 'border-slate-200 bg-white'}`}>
                      <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-start gap-2 px-2 py-1.5 sm:gap-2.5 sm:px-2.5 sm:py-2 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-300">
                        <input
                          type="radio" name="bo-desk" value={desk.code} checked={checked} onChange={() => pickDesk(desk.code)}
                          className="mt-1 h-4 w-4 flex-none accent-blue-600"
                        />
                        {/* Le texte du transporteur est FRANÇAIS : lu de gauche à droite, aligné contre le bouton. */}
                        <span dir="ltr" lang="fr" className="min-w-0 flex-1 text-end font-inter leading-snug">
                          <span className="block text-[13.5px] font-bold text-slate-900 sm:text-base">{desk.name}</span>
                          {desk.address && <span className="block text-[11.5px] text-slate-600 sm:text-sm">{desk.address}</span>}
                          {desk.commune && <span className="block text-[10.5px] text-slate-500 sm:text-xs">{desk.commune}</span>}
                        </span>
                      </label>
                      {desk.map && (
                        <a
                          href={desk.map} target="_blank" rel="noopener noreferrer"
                          className="flex min-h-11 w-16 flex-none flex-col items-center justify-center gap-0.5 rounded-e-lg border-s border-slate-200 px-1 text-center font-inter text-[10.5px] sm:text-[11px] font-semibold leading-tight text-blue-700 hover:bg-blue-50"
                        >
                          <ExternalLink size={14} aria-hidden="true" />
                          {S.order.map}
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            {shownError('stopdeskCode') && <p id="bo-desk-err" className={errCls}>{shownError('stopdeskCode')}</p>}
          </fieldset>
        )}
      </div>

      {/* Pot de miel : hors écran, hors tabulation, hors lecteur d'écran. */}
      <div aria-hidden="true" style={{ position: 'absolute', insetInlineStart: '-9999px', height: 0, overflow: 'hidden' }}>
        <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} name="website" />
      </div>

      {/* La quantité et le total sur UNE ligne juste au-dessus du bouton : le client voit ce
          qu'il paiera. Jamais un total qui tait un frais CONNU : le libellé dit si le frais y est. */}
      <div className="mt-2.5 grid grid-cols-[auto_1px_1fr] items-center gap-3 rounded-2xl bg-blue-50 px-3 py-1.5 ring-1 ring-blue-100 sm:mt-5 sm:p-3">
        <div>
          <label htmlFor="bo-qty" className="mb-0.5 block text-center font-inter text-[10.5px] font-bold text-blue-700 sm:mb-1 sm:text-xs">{S.order.quantity}</label>
          <div className="inline-flex flex-none items-center rounded-xl bg-white shadow-sm ring-1 ring-blue-100">
            <button type="button" onClick={() => setQty(-1)} disabled={qty <= 1} aria-label="-" className="flex h-10 w-10 items-center justify-center rounded-s-xl sm:h-11 text-slate-700 enabled:hover:bg-slate-100 disabled:opacity-30"><Minus size={16} /></button>
            {/* Le nombre se TAPE aussi (chiffres arabes ou latins), borné à 1–10 ; vide le temps de la frappe. */}
            <input
              id="bo-qty" dir="ltr" type="text" inputMode="numeric" autoComplete="off" enterKeyHint="done"
              value={form.quantity}
              onChange={(event) => {
                const digits = event.target.value.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/\D/g, '');
                setForm((f) => ({ ...f, quantity: digits === '' ? '' : Math.min(10, Number(digits)) }));
                clearServer('quantity');
              }}
              onBlur={() => setForm((f) => ({ ...f, quantity: Math.max(1, Number(f.quantity) || 1) }))}
              onFocus={(event) => event.target.select()}
              className="h-10 w-9 border-0 bg-transparent sm:h-11 text-center font-space text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
            <button type="button" onClick={() => setQty(1)} disabled={Number(form.quantity) >= 10} aria-label="+" className="flex h-10 w-10 items-center justify-center rounded-e-xl sm:h-11 text-slate-700 enabled:hover:bg-slate-100 disabled:opacity-30"><Plus size={16} /></button>
          </div>
        </div>
        <div aria-hidden="true" className="h-12 bg-blue-200 sm:h-14" />
        <div className="min-w-0 text-center leading-tight" aria-live="polite">
          <p className="font-inter text-[10.5px] font-bold text-blue-700 sm:text-xs">{fee !== null ? S.order.totalOnDelivery : S.order.total}</p>
          <p dir="ltr" className="font-space text-lg font-bold leading-tight text-blue-700 sm:text-xl">{formatDa(total)}</p>
          <p className="whitespace-nowrap font-inter text-[10.5px] text-slate-500 sm:text-xs">{breakdown}</p>
        </div>
      </div>
      {serverErrors.quantity && <p className={errCls}>{S.order.errors.quantity}</p>}

      {feeChanged && feeChanged.wilayaId === Number(form.wilayaId) && feeChanged.mode === mode && feeChanged.quantity === qty && (
        <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 font-inter text-sm text-amber-800">
          {S.order.feeChanged} <span dir="ltr" className="font-space font-bold text-slate-900">{formatDa(feeChanged.total)}</span>
          <span className="block">{S.order.feeChangedConfirm}</span>
        </p>
      )}
      {error && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 font-inter text-sm text-rose-700">{error}</p>}

      {/* Le bouton dit ce que le client paiera, frais compris, dès que le frais est connu. */}
      <button type="submit" disabled={busy} data-ready={ready || undefined} className="book-cta mt-2.5 w-full sm:mt-5 sm:min-h-[60px]">
        <OrderCtaLabel
          title={busy ? S.order.sending : S.order.submit}
          hint={busy ? null : (fee !== null ? S.order.submitHint(formatDa(total)) : S.order.submitCod)}
          arrow={!busy}
          icon={busy ? <Loader2 size={18} className="animate-spin" /> : null}
        />
      </button>

      {/* Trois garanties SOUS le bouton, là où la main hésite (maquette de l'owner) — les mêmes faits
          vérifiés que sur le reste de la fiche : aucun paiement en ligne, un appel, toutes les wilayas. */}
      <ul className="mt-2.5 grid grid-cols-3 divide-x divide-x-reverse divide-slate-200 sm:mt-3">
        {S.detail.trustShort.map((label, i) => {
          const Icon = TRUST_ICONS[i] ?? ShieldCheck;
          return (
            <li key={label} className="flex items-center justify-center gap-1 px-1 text-center font-inter text-[11.5px] font-semibold leading-tight text-slate-600 sm:text-xs">
              <Icon size={14} aria-hidden="true" className="flex-none text-emerald-600" />{label}
            </li>
          );
        })}
      </ul>

      {/* Les champs FACULTATIFS sont repliés derrière un lien : chaque champ visible de plus
          coûte des commandes, surtout sur téléphone. Ouverts d'office s'ils sont déjà remplis.
          À côté, la ligne discrète de la commande incomplète. */}
      <div className="-mb-2 mt-1 flex items-center justify-between gap-3 font-inter text-[10.5px] sm:text-xs">
        <p className="min-w-0 text-slate-500">{S.order.draftNotice}</p>
        {!showMore && (
          <button type="button" onClick={() => setMoreOpen(true)} aria-expanded={false} aria-controls="bo-more" className="flex min-h-11 flex-none items-center font-semibold text-blue-700 hover:underline">
            {S.order.optionalMore}
          </button>
        )}
      </div>
      {showMore && (
        <div id="bo-more" className="mt-2 grid gap-2.5 sm:gap-4 md:grid-cols-2">
          <div className="relative">
            <label className={plainLbl} htmlFor="bo-email">{S.order.email}</label>
            <input id="bo-email" type="email" dir="ltr" autoComplete="email" className={`${plainField} border-slate-200 text-end`} value={form.email} onChange={set('email')} />
          </div>
          <div className="relative">
            <label className={plainLbl} htmlFor="bo-note">{S.order.note}</label>
            <input id="bo-note" className={`${plainField} border-slate-200`} value={form.customerNote} onChange={set('customerNote')} />
          </div>
        </div>
      )}
    </form>
  );
}
