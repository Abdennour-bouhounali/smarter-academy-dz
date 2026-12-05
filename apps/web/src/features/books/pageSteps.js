import { sendBookEvent } from './bookService';
import { isStaffVisit } from './staffPreview';
import { readAdSource } from './adSource';
import { normalizePhone } from './orderValidation';

/**
 * Les pas du visiteur sur la fiche d'un livre, comptés par NOTRE site (BOOKS_STORE.md §6septies) :
 * entre « la page s'est chargée » (Meta) et « un téléphone valide est tapé » (commande incomplète)
 * rien n'était mesuré — impossible de dire où partaient 9 visiteurs sur 10 (owner, 2026-12-02).
 *
 * Chaque pas part UNE fois par visite (onglet) et par livre : `view` (la fiche est ouverte),
 * `form_seen` (le formulaire est à l'écran), `form_touched` (premier champ touché), `cta` (un
 * bouton « اطلب نسختك » appuyé), `whatsapp` (le bouton de commande par WhatsApp appuyé).
 * Aucune donnée personnelle : le nom du pas et la source d'annonce déjà gardée (`adSource.js`).
 */
const PAGE_STEPS = ['view', 'form_seen', 'form_touched', 'cta', 'whatsapp'];

const key = (slug) => `sa.books.steps:${slug}`;
// Le repli quand `sessionStorage` est refusé (navigation privée) : la mémoire de la page.
const memory = new Set();

function defaultStorage() {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

/** Note le pas ; `true` seulement la PREMIÈRE fois de la visite (c'est alors qu'il part). */
export function markStep(slug, step, storage = defaultStorage()) {
  if (!slug || !PAGE_STEPS.includes(step)) return false;
  const id = `${slug}:${step}`;
  if (memory.has(id)) return false;
  memory.add(id);
  if (!storage) return true;
  try {
    const saved = JSON.parse(storage.getItem(key(slug)) ?? '[]');
    const done = Array.isArray(saved) ? saved : [];
    if (done.includes(step)) return false;
    storage.setItem(key(slug), JSON.stringify([...done, step]));
  } catch {
    /* stockage illisible ou plein : la mémoire de la page suffit */
  }
  return true;
}

/** Envoie le pas s'il n'est pas déjà parti pendant cette visite. Silencieux. */
export function sendStep(slug, step) {
  // Une visite du personnel (« صفحات الزوار », staffPreview.js) n'est pas un pas de visiteur.
  if (isStaffVisit()) return;
  if (!markStep(slug, step)) return;
  sendBookEvent(slug, { step, source: readAdSource() ?? undefined });
}

/**
 * Le lien de commande par WhatsApp (`content.whatsapp` de la fiche) : `wa.me` veut le numéro au
 * format international SANS « + ». Le message est déjà écrit — le visiteur n'a qu'à l'envoyer.
 * Un numéro qui n'est pas un mobile algérien : pas de lien (le bouton ne s'affiche pas).
 */
export function whatsappOrderLink(number, text) {
  const local = normalizePhone(number);
  if (!/^0[5-7]\d{8}$/.test(local)) return null;
  return `https://wa.me/213${local.slice(1)}?text=${encodeURIComponent(text)}`;
}
