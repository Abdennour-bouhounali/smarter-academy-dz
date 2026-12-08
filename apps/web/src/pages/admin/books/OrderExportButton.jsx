import { useState } from 'react';
import { Download } from 'lucide-react';
import { btnSecondary } from '../adminUi';
import { downloadBookOrders } from '../../../features/books/bookService';
import { S } from '../../../features/books/strings';
import { EXPORT_PERIODS, exportFilename, exportRange, saveBlob } from './orderExport';

const E = S.admin.exportCsv;

/**
 * « تنزيل CSV » (BOOKS_STORE.md §2undecies) : toutes les lignes de commande du site — commandes et incomplètes,
 * quels que soient les filtres de la page — dans un fichier pour Excel. Par défaut tout l'historique ; un choix
 * compact limite aux 30 ou 90 derniers jours. Le fichier passe par le client authentifié (jeton dans l'en-tête),
 * jamais par un lien direct.
 */
export default function OrderExportButton({ token }) {
  const [period, setPeriod] = useState('all');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const download = async () => {
    if (busy || !token) return;
    setBusy(true);
    setFailed(false);
    try {
      const blob = await downloadBookOrders(token, exportRange(period));
      saveBlob(blob, exportFilename());
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          aria-label={E.period}
          disabled={busy}
          className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-2 font-inter text-sm text-slate-700"
        >
          {EXPORT_PERIODS.map((p) => <option key={p} value={p}>{E.periods[p]}</option>)}
        </select>
        <button type="button" onClick={download} disabled={busy} aria-busy={busy} className={btnSecondary}>
          <Download size={15} aria-hidden="true" />{busy ? E.busy : E.button}
        </button>
      </div>
      {failed && <p role="alert" className="font-inter text-xs text-rose-700">{E.failed}</p>}
    </div>
  );
}
