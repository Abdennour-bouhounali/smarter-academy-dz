/**
 * La commune d'une commande est écrite en ARABE (la liste du formulaire public) ; le
 * transporteur valide la sienne par son libellé FRANÇAIS. `suggestCommune` propose le libellé
 * du transporteur qui correspond — par égalité stricte après normalisation (casse, accents,
 * espaces, tirets), jamais par ressemblance : une commune devinée enverrait un colis ailleurs.
 * Rien trouvé : chaîne vide, l'administrateur choisit dans la liste.
 */
const normalize = (text) => String(text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * @param {string} orderCommune la commune de la commande (arabe, ou latine sur d'anciennes commandes)
 * @param {number} wilayaId
 * @param {Record<string, [string, string][]>} dzCommunes `{ "16": [["باب الزوار", "Bab Ezzouar"], …] }`
 * @param {{ name: string }[]} carrierCommunes les communes du transporteur pour cette wilaya
 */
export function suggestCommune(orderCommune, wilayaId, dzCommunes, carrierCommunes) {
  const written = String(orderCommune ?? '').trim();
  if (!written) return '';
  const pair = (dzCommunes?.[wilayaId] ?? []).find(([ar, fr]) => ar === written || normalize(fr) === normalize(written));
  const wanted = normalize(pair ? pair[1] : written);
  if (!wanted) return '';
  return carrierCommunes.find((commune) => normalize(commune.name) === wanted)?.name ?? '';
}
