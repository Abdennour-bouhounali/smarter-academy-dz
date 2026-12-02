/**
 * Les lieux du TRANSPORTEUR (owner, 2026-12-02 : « use only the apis respond … never use a static
 * data ») — wilayas, communes et bureaux viennent de `GET /books/wilayas` et
 * `GET /books/wilayas/{id}/places`, copies de l'API du transporteur, noms FRANÇAIS. Pièces PURES,
 * testées, partagées par le formulaire public, la correction du client et l'envoi au transporteur
 * (BOOKS_STORE.md §4).
 */
import { normalizeSearch } from './dzSearch';

/** Deux noms de lieu égaux, à la casse, aux accents, aux tirets et aux espaces près. */
export const sameName = (a, b) => {
  const left = normalizeSearch(a);
  return left !== '' && left === normalizeSearch(b);
};

/**
 * Les modes que le transporteur sert dans cette wilaya. Sans wilaya, les deux. Le bureau
 * n'est servi que s'il y a un bureau : une liste chargée et vide l'éteint (`places` absent =
 * pas encore chargée, on ne sait pas encore).
 */
export function availableModes(wilaya, places) {
  if (!wilaya) return { home: true, desk: true };
  return {
    home: wilaya.home !== false,
    desk: wilaya.desk !== false && !(places && places.stopdesks.length === 0),
  };
}

/** Le mode retenu : celui choisi s'il est servi, sinon l'autre ; aucun servi → null. */
export function resolveMode(mode, modes) {
  if (mode && modes[mode]) return mode;
  if (modes.home) return 'home';
  if (modes.desk) return 'desk';
  return null;
}

/** Les bureaux, ceux de la commune du client d'abord (l'ordre du transporteur gardé sinon). */
export function sortStopdesks(stopdesks, commune) {
  const list = stopdesks ?? [];
  if (!commune) return list;
  return [...list.filter((d) => sameName(d.commune, commune)), ...list.filter((d) => !sameName(d.commune, commune))];
}

/** Le bureau retenu : celui choisi s'il est dans la liste, sinon le SEUL bureau, sinon aucun (''). */
export function pickStopdesk(code, stopdesks) {
  const list = stopdesks ?? [];
  if (code && list.some((d) => d.code === code)) return code;
  return list.length === 1 ? list[0].code : '';
}

/** Le nom du transporteur qui est EXACTEMENT celui-ci (accents, casse, tirets près), sinon ''. */
export function matchCommune(name, communes) {
  if (!String(name ?? '').trim()) return '';
  return (communes ?? []).find((c) => sameName(c.name, name))?.name ?? '';
}

/**
 * Les communes en options de `SearchSelect`. À DOMICILE, une commune que le transporteur ne
 * dessert pas reste visible mais ne se choisit pas (`hint` dit pourquoi) ; au bureau, toutes.
 */
export function communeOptions(communes, mode, notDeliverableHint) {
  return (communes ?? []).map((c) => {
    const blocked = mode === 'home' && c.deliverable === false;
    return { value: c.name, label: c.name, terms: [c.name], ...(blocked ? { disabled: true, hint: notDeliverableHint } : {}) };
  });
}

/** Les wilayas en options de `SearchSelect` : le nom du transporteur, son numéro en pastille. */
export const wilayaOptions = (wilayas) => (wilayas ?? []).map((w) => ({ value: w.id, label: w.name, code: w.id, terms: [w.name] }));
