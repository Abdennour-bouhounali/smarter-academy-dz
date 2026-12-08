import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { S } from '../../../features/books/strings';
import { toggleHidden } from './expenseForm';

const F = S.admin.expenses.fold;
// Les parties de « المصاريف » (et de « تكاليف الإعلانات », ids `adCosts…`) que CE navigateur a repliées : `["kpi","stock",…]`.
const KEY = 'sa.books.expensesHidden';

function readHidden() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

/**
 * Une carte de « المصاريف » qui se REPLIE (owner, 2026-12-03 : « make all the parts on top of the table of costs
 * hidable — default is shown »). Ouverte par défaut ; un appui sur son titre la replie, et le choix est gardé sur
 * l'appareil. Rien n'est supprimé : le titre reste, avec « إظهار ».
 */
export default function FoldCard({ id, title, children }) {
  const [hidden, setHidden] = useState(() => readHidden().includes(id));
  const bodyId = useId();
  const toggle = () => {
    const next = toggleHidden(readHidden(), id);
    setHidden(next.includes(id));
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Stockage refusé (navigation privée) : le repli vaut pour cette visite.
    }
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-1.5">
      <h3>
        <button type="button" aria-expanded={!hidden} aria-controls={bodyId} onClick={toggle} className="flex min-h-11 w-full items-center justify-between gap-3 text-start">
          <span className="font-space text-sm font-bold text-slate-900">{title}</span>
          <span className="flex shrink-0 items-center gap-1 font-inter text-xs font-semibold text-slate-500">
            {hidden ? F.show : F.hide}
            <ChevronDown size={16} className={hidden ? '' : 'rotate-180'} aria-hidden="true" />
          </span>
        </button>
      </h3>
      {!hidden && <div id={bodyId} className="pb-2.5 pt-1.5">{children}</div>}
    </div>
  );
}
