import { AdminCard, Num, btnPrimary, btnSecondary, label } from '../adminUi';
import { S, formatDa } from '../../../features/books/strings';
import { pct } from './analysisInsights';
import { BarRow, td, th } from './analysisUi';
import FoldCard from './FoldCard';

/**
 * « نوع البيع » (§6decies) : les pièces communes à « المصاريف » et « تحليل المبيعات ». Trois types de vente :
 * `ads` (les commandes du site livrées) et `direct` (hors du site) sont vendus ENSEMBLE avec le « مسؤول المبيعات » ;
 * `personal` est vendu par l'administrateur seul — le serveur ne l'envoie jamais à un gestionnaire.
 */

const T = S.admin.saleTypes;
const ORDER = ['ads', 'direct', 'personal'];
const SCOPES = ['all', 'together', 'mine'];

/** Les lignes que montre un choix : « معًا » sans la vente personnelle, « وحدي » elle seule. */
const visibleTypes = (rows, scope) => ORDER
  .map((type) => rows.find((r) => r.type === type))
  .filter((r) => r && (scope === 'together' ? r.type !== 'personal' : scope === 'mine' ? r.type === 'personal' : true));

/** Le choix « الكلّ · معًا · وحدي », dessiné comme les préréglages de la période. */
export function ScopeFilter({ value, onChange }) {
  return (
    <div>
      <span className={label}>{T.label}</span>
      <div className="flex flex-wrap gap-2" role="group" aria-label={T.label}>
        {SCOPES.map((scope) => (
          <button key={scope} type="button" aria-pressed={value === scope} onClick={() => onChange(scope)} className={value === scope ? btnPrimary : btnSecondary}>
            {T.scopes[scope]}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * « حسب نوع البيع » : ventes, copies, recettes et part de chaque type ; le total suit les lignes visibles.
 * `fold` : une carte repliable de « المصاريف » ; sinon une carte simple, avec `actions` à côté du titre.
 */
export function SaleTypesCard({ rows = [], scope = 'all', fold = false, actions = null }) {
  const shown = visibleTypes(rows, scope);
  const total = shown.reduce((sum, r) => ({
    sales: sum.sales + (r.sales ?? 0),
    copies: sum.copies + (r.copies ?? 0),
    revenue: sum.revenue + (r.revenue ?? 0),
  }), { sales: 0, copies: 0, revenue: 0 });

  const body = shown.length === 0 ? <p className="font-inter text-sm text-slate-500">{T.empty}</p> : (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px]">
        <thead>
          <tr className="border-b border-slate-200">
            <th className={th}>{T.type}</th><th className={th}>{T.sales}</th><th className={th}>{T.copies}</th>
            <th className={th}>{T.revenue}</th><th className={th}>{T.share}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {shown.map((r) => (
            <tr key={r.type}>
              <td className={td}>
                <span className="font-semibold">{T.types[r.type]?.name ?? r.type}</span>
                <span className="block text-xs text-slate-500">{T.types[r.type]?.hint}</span>
              </td>
              <td className={td}><Num>{r.sales ?? 0}</Num></td>
              <td className={td}><Num>{r.copies ?? 0}</Num></td>
              <td className={td}><Num className="font-semibold">{formatDa(r.revenue ?? 0)}</Num></td>
              <td className={`${td} min-w-40`}>
                <BarRow value={r.revenue ?? 0} max={total.revenue} text={pct(total.revenue > 0 ? (r.revenue ?? 0) / total.revenue : null)} />
              </td>
            </tr>
          ))}
        </tbody>
        {shown.length > 1 && (
          <tfoot>
            <tr className="border-t border-slate-200 font-bold">
              <td className={`${td} font-bold`}>{T.total}</td>
              <td className={td}><Num className="font-bold">{total.sales}</Num></td>
              <td className={td}><Num className="font-bold">{total.copies}</Num></td>
              <td className={td}><Num className="font-bold">{formatDa(total.revenue)}</Num></td>
              <td className={td} />
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );

  if (fold) return <FoldCard id="byType" title={T.title}>{body}</FoldCard>;
  return <AdminCard title={T.title} actions={actions}>{body}</AdminCard>;
}
