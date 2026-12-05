/**
 * Meta Pixel — LIMITÉ aux pages de la librairie (`/books/:slug`, 2026-11-13).
 *
 * Pourquoi seulement là : c'est la page où arrivent les publicités Facebook. Le reste de la
 * plateforme (espace élève, espace parent, administration) ne charge JAMAIS ce script :
 * la promesse faite aux parents est qu'aucun site tiers n'observe un élève (PARENT_SPACE.md,
 * « jardin clos »). Aucune donnée personnelle (nom, téléphone, adresse) n'est envoyée :
 * seulement le nom de l'événement, le titre du livre, la valeur et la devise.
 *
 * Événements : PageView + ViewContent (arrivée sur la fiche), InitiateCheckout (premier
 * champ du formulaire touché), Lead (commande envoyée) et Purchase (2026-11-25 : la commande
 * est acceptée par le serveur et l'écran « تم استلام طلبك » s'affiche — la commande se fait
 * sur la même page, il n'y a pas d'URL de remerciement à cibler dans Meta). `Purchase` porte
 * `eventID` = numéro de commande : si le serveur envoie le même événement (Conversions API),
 * Meta le compte une seule fois. Il ne mesure que « commande acceptée » ; annulations et
 * retours ne sont pas renvoyés à Meta.
 *
 * En local (localhost) rien n'est envoyé, sauf avec `?pixel=1` dans l'URL (test).
 *
 * `PageView` PART DU HTML (2026-12-02) : sur la page d'un livre écrite par le build
 * (vite-plugin-share-pages.js), `earlyPageViewScript` est posé dans le <head> et envoie
 * `PageView` dès le premier octet, sans attendre le lot d'entrée, le lot de la fiche ni
 * React. Avant, le pixel ne partait qu'après tout cela : la fiche était à l'écran vers 1 s,
 * `PageView` plusieurs secondes plus tard, et Meta comptait « page non chargée » tout
 * visiteur reparti entre les deux (32 % des clics le 2026-12-02). La fiche React ne renvoie
 * pas ce `PageView` (`trackPageView`) ; `ViewContent` reste envoyé par elle, avec le prix
 * relu à l'API. Toujours limité aux pages des livres : aucune autre page ne reçoit ce script.
 */
// Avec l'extension : ce module est aussi chargé par la configuration de Vite (vite-plugin-share-pages.js), en Node.
import { PREVIEW_PARAM, STAFF_DEVICE_KEY, isStaffVisit } from './staffPreview.js';

const META_PIXEL_ID = '29440028942323985';
const FBEVENTS_URL = 'https://connect.facebook.net/en_US/fbevents.js';
/** Le drapeau posé par le HTML : le slug dont `PageView` est déjà parti. */
const EARLY_FLAG = '__SA_PIXEL_PAGEVIEW__';

/**
 * Le script du <head> de la page d'un livre : charge le pixel et envoie `PageView` tout de
 * suite. Même règle qu'ici pour localhost. Texte pur (le build l'écrit, rien ne l'exécute ici).
 */
export function earlyPageViewScript(slug) {
  // Un appareil du tableau de bord ou une page ouverte par « صفحات الزوار » (`staffPreview.js`) : rien ne part.
  return `(function(w,d){var l=w.location,h=l.hostname;if((h==='localhost'||h==='127.0.0.1')&&!/[?&]pixel=1\\b/.test(l.search))return;`
    + `if(/[?&]${PREVIEW_PARAM}=1\\b/.test(l.search))return;try{if(w.localStorage.getItem('${STAFF_DEVICE_KEY}')==='1')return;}catch(e){}`
    + `if(!w.fbq){var n=w.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!w._fbq)w._fbq=n;`
    + `n.push=n;n.loaded=true;n.version='2.0';n.queue=[];var t=d.createElement('script');t.async=true;t.src='${FBEVENTS_URL}';`
    + `d.head.appendChild(t);w.fbq('init','${META_PIXEL_ID}');}`
    + `w.fbq('track','PageView');w.${EARLY_FLAG}=${JSON.stringify(String(slug)).replace(/</g, '\\u003c')};})(window,document);`;
}

function allowed() {
  if (typeof window === 'undefined') return false;
  const { hostname, search } = window.location;
  const local = hostname === 'localhost' || hostname === '127.0.0.1';
  if (isStaffVisit()) return false;
  return !local || /[?&]pixel=1\b/.test(search);
}

/** Le code officiel de Meta (init sans PageView : la fiche envoie ses événements elle-même). */
function loadMetaPixel() {
  if (!allowed() || window.fbq) return;
  // eslint-disable-next-line
  (function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    t = b.createElement(e); t.async = true; t.src = v;
    s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, 'script', FBEVENTS_URL));
  window.fbq('init', META_PIXEL_ID);
}

export function trackPixel(event, params, eventId) {
  if (!allowed()) return;
  loadMetaPixel();
  if (!window.fbq) return;
  if (eventId) window.fbq('track', event, params, { eventID: eventId });
  else window.fbq('track', event, params);
}

/**
 * `PageView` de la fiche d'un livre — une seule fois par arrivée : si le HTML du build l'a
 * déjà envoyé pour CE livre (`earlyPageViewScript`), rien ne repart. Le drapeau est consommé :
 * revenir sur la fiche par la navigation interne envoie un nouveau `PageView`.
 */
export function trackPageView(slug) {
  if (typeof window !== 'undefined' && window[EARLY_FLAG]) {
    const early = window[EARLY_FLAG];
    window[EARLY_FLAG] = null;
    if (early === slug) return;
  }
  trackPixel('PageView');
}

/**
 * `Purchase` d'une commande ACCEPTÉE par le serveur (jamais au clic sur le bouton).
 * Valeur = ce que le client paie à la réception (livre + livraison) ; si le frais n'est pas
 * encore connu (`total` nul), le prix des exemplaires. `reference` = eventID de déduplication.
 */
export function trackPurchase(book, quantity, result) {
  const qty = Number(quantity) || 1;
  const value = result?.total ?? book.price * qty;
  trackPixel('Purchase', {
    value, currency: 'DZD', content_ids: [book.slug], content_name: book.title, content_type: 'product', num_items: qty,
  }, result?.reference);
}
