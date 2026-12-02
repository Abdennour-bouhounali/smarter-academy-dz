/**
 * D'où vient une commande (BOOKS_STORE.md §6sexies c) : la trace du DERNIER clic d'annonce.
 *
 * À l'arrivée sur une page de la librairie (`BooksPage`, `BookDetailPage` — nulle part ailleurs),
 * les paramètres `utm_*` de l'adresse et la PRÉSENCE de `fbclid` (jamais sa valeur) sont gardés
 * 7 jours dans `localStorage` ; un nouveau clic les remplace. Ils partent avec le brouillon et
 * avec la commande : `source: { utmSource, utmMedium, utmCampaign, utmTerm, utmContent, metaClick }`.
 *
 * Fonctions pures + une mince couche de stockage (passée en argument dans les tests). Un
 * stockage indisponible (navigation privée, quota) n'arrête jamais rien : la source est perdue.
 */

const KEY = 'sa.books.adSource';
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const MAX_LENGTH = 100;
const FIELDS = {
  utmSource: 'utm_source',
  utmMedium: 'utm_medium',
  utmCampaign: 'utm_campaign',
  utmTerm: 'utm_term',
  utmContent: 'utm_content',
};

function defaultStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

const clean = (value) => {
  const text = String(value ?? '').trim().slice(0, MAX_LENGTH);
  return text || null;
};

/** La source lue dans une chaîne de requête, ou `null` si elle n'en porte aucune. */
function parse(search) {
  let params;
  try {
    params = new URLSearchParams(search ?? '');
  } catch {
    return null;
  }
  const source = {};
  for (const [field, param] of Object.entries(FIELDS)) source[field] = clean(params.get(param));
  source.metaClick = params.has('fbclid');
  const any = source.metaClick || Object.keys(FIELDS).some((field) => source[field] !== null);
  return any ? source : null;
}

/**
 * Garde la source portée par `search` (dernier clic : elle remplace la précédente).
 * Rien dans l'adresse : ce qui est gardé reste. Renvoie la source gardée, ou `null`.
 */
export function captureAdSource(search, now = Date.now(), storage = defaultStorage()) {
  const source = parse(search);
  if (!source || !storage) return source;
  try {
    storage.setItem(KEY, JSON.stringify({ at: now, source }));
  } catch {
    /* stockage plein ou refusé : la source est perdue, la page continue */
  }
  return source;
}

/** La source gardée, ou `null` (rien, illisible, ou plus vieille que 7 jours). */
export function readAdSource(now = Date.now(), storage = defaultStorage()) {
  if (!storage) return null;
  let saved;
  try {
    saved = JSON.parse(storage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
  if (!saved || typeof saved.at !== 'number' || !saved.source || typeof saved.source !== 'object') return null;
  if (now - saved.at > MAX_AGE || now < saved.at) return null;
  const out = {};
  for (const field of Object.keys(FIELDS)) out[field] = typeof saved.source[field] === 'string' ? clean(saved.source[field]) : null;
  out.metaClick = saved.source.metaClick === true;
  return out;
}
