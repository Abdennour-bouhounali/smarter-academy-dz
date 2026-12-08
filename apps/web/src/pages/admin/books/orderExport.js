/**
 * « تنزيل CSV » (BOOKS_STORE.md §2undecies) — la logique sans React : la période demandée au serveur, et
 * l'enregistrement du fichier reçu.
 */

/** Les choix de la fenêtre : tout l'historique (défaut), ou les n derniers jours d'Alger. */
export const EXPORT_PERIODS = ['all', '30', '90'];

/** Le jour d'Alger d'un instant, `YYYY-MM-DD` (la période du serveur se lit en jours algériens). */
export function algiersDay(date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Algiers', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

/** `all` → aucun filtre ; `30` → `{ from }` = 29 jours avant aujourd'hui (aujourd'hui compris : 30 jours). */
export function exportRange(period, now = new Date()) {
  const days = Number(period);
  if (!Number.isInteger(days) || days <= 0) return {};
  return { from: algiersDay(new Date(now.getTime() - (days - 1) * 86400000)) };
}

/** Le nom du fichier, celui que donne aussi le serveur. */
export const exportFilename = (now = new Date()) => `commandes-livres-${algiersDay(now)}.csv`;

/** Enregistre un Blob sous `filename` par un lien `<a download>` temporaire. */
export function saveBlob(blob, filename, doc = document, url = URL) {
  const href = url.createObjectURL(blob);
  const link = doc.createElement('a');
  link.href = href;
  link.download = filename;
  link.style.display = 'none';
  doc.body.appendChild(link);
  link.click();
  link.remove();
  // Laisser le navigateur commencer l'enregistrement avant de libérer l'adresse.
  setTimeout(() => url.revokeObjectURL(href), 1000);
}
