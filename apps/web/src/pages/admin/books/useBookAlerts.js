import { useCallback, useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import { isDashboardRole } from '../../../context/sessionRules';
import { fetchBookAlerts } from '../../../features/books/bookService';
import { BOOK_ALERTS_EVENT, useLiveRefresh } from './liveRefresh';

/**
 * « منذ آخر زيارة » : combien de commandes, de lignes incomplètes et de messages sont arrivés
 * depuis que CE compte a regardé (sur le serveur — BOOKS_STORE.md §6quater). Relu à l'ouverture,
 * régulièrement, au retour sur l'onglet, à chaque notification et à chaque « vu ». Une notification
 * manquée (téléphone éteint, compte déconnecté) se voit donc à la prochaine ouverture.
 */
export function useBookAlerts() {
  const { user, token } = useContext(AuthContext);
  const enabled = Boolean(token) && isDashboardRole(user?.role);
  const [counts, setCounts] = useState({});

  const load = useCallback(() => {
    if (!enabled) return;
    fetchBookAlerts(token).then((data) => setCounts(data.counts ?? {})).catch(() => {});
  }, [enabled, token]);

  useEffect(() => { load(); }, [load]);
  useLiveRefresh(load, { enabled, interval: 60000, alsoOn: [BOOK_ALERTS_EVENT] });

  return enabled ? counts : {};
}
