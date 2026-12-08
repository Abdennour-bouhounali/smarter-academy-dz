import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminCard, Num, btnPrimary, formatDate } from '../adminUi';
import { EmptyState } from '../../../components/admin/ui/states';
import { S, formatDa } from '../../../features/books/strings';
import { Pill } from './orderUi';
import { td, th } from './analysisUi';
import { categoryLabel, filterExpenses } from './expenseForm';
import { field, fieldLabel } from './ExpenseSheet';

const E = S.admin.expenses;
const L = E.list;
const CHIP = 'border-violet-200 bg-violet-50 text-violet-700';
/** Les boutons d'une ligne : 44 px au moins, pour le pouce. Repris par la liste de « تكاليف الإعلانات ». */
const rowButton = 'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border px-3 font-inter text-sm font-semibold';
export const editButton = `${rowButton} border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;
export const removeButton = `${rowButton} border-rose-200 bg-white text-rose-700 hover:bg-rose-50`;

/** « 500 × 350 دج » d'une dépense à l'unité, sinon rien. */
const unitLine = (e) => (e.kind === 'unit' && e.quantity !== null && e.quantity !== undefined
  ? `${e.quantity} × ${formatDa(e.unitPrice)}`
  : null);

/** Le nom du payeur d'une dépense ; `paidBy` null (compte supprimé, ancienne dépense) → « غير محدّد ». */
const payerName = (e) => e.paidBy?.name ?? E.byPayer.unknown;

/**
 * « سجلّ المصاريف » : les filtres (catégorie ; livre quand il y en a plus d'un ; payeur quand il y a plus d'une
 * personne), puis des CARTES au téléphone et un tableau dès `md`. Modifier ouvre la feuille ; supprimer passe par la
 * confirmation de la page.
 */
export default function ExpenseList({ expenses, books, people = [], onAdd, onEdit, onRemove }) {
  const [category, setCategory] = useState('');
  const [book, setBook] = useState('');
  const [payer, setPayer] = useState('');
  const used = useMemo(() => [...new Set(expenses.map((e) => e.category))], [expenses]);
  const rows = filterExpenses(expenses, { category, book, payer });

  if (expenses.length === 0) {
    return (
      <EmptyState
        title={L.empty}
        hint={L.emptyHint}
        action={<button type="button" onClick={onAdd} className={`${btnPrimary} min-h-11`}><Plus size={16} />{E.add}</button>}
      />
    );
  }

  return (
    <AdminCard title={L.title}>
      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:max-w-3xl lg:grid-cols-3">
        <div>
          <label className={fieldLabel} htmlFor="exp-filter-category">{L.category}</label>
          <select id="exp-filter-category" className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">{L.allCategories}</option>
            {used.map((c) => <option key={c} value={c}>{categoryLabel(c)}</option>)}
          </select>
        </div>
        {books.length > 1 && (
          <div>
            <label className={fieldLabel} htmlFor="exp-filter-book">{L.book}</label>
            <select id="exp-filter-book" className={field} value={book} onChange={(e) => setBook(e.target.value)}>
              <option value="">{L.everything}</option>
              <option value="shared">{E.allBooks}</option>
              {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
            </select>
          </div>
        )}
        {people.length > 1 && (
          <div>
            <label className={fieldLabel} htmlFor="exp-filter-payer">{L.payer}</label>
            <select id="exp-filter-payer" className={field} value={payer} onChange={(e) => setPayer(e.target.value)}>
              <option value="">{L.everything}</option>
              {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              {expenses.some((e) => !e.paidBy) && <option value="none">{E.byPayer.unknown}</option>}
            </select>
          </div>
        )}
      </div>

      {rows.length === 0 && <p className="py-4 font-inter text-sm text-slate-500">{L.noMatch}</p>}

      {/* Le téléphone : une carte par dépense. */}
      <ul className="space-y-2 md:hidden">
        {rows.map((e) => (
          <li key={e.id} className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="flex flex-wrap items-center gap-1.5 font-inter text-xs text-slate-500">
                  <span>{formatDate(e.date)}</span>
                  <Pill tone={CHIP}>{categoryLabel(e.category)}</Pill>
                </p>
                <p className="font-inter text-sm font-semibold text-slate-800"><bdi>{e.bookTitle ?? E.allBooks}</bdi></p>
                {e.label && <p className="break-words font-inter text-sm text-slate-600">{e.label}</p>}
                {unitLine(e) && <p className="font-inter text-xs text-slate-500"><Num>{unitLine(e)}</Num> · {E.units[e.unitOf] ?? e.unitOf}</p>}
                <p className="font-inter text-xs text-slate-500">{L.paidBy} <bdi className="font-semibold text-slate-700">{payerName(e)}</bdi></p>
              </div>
              <Num className="shrink-0 font-space text-lg font-bold text-slate-900">{formatDa(e.amount)}</Num>
            </div>
            <div className="mt-2 flex justify-end gap-2">
              <button type="button" onClick={() => onEdit(e)} className={editButton}><Pencil size={16} />{L.edit}</button>
              <button type="button" onClick={() => onRemove(e)} className={removeButton}><Trash2 size={16} />{L.remove}</button>
            </div>
          </li>
        ))}
      </ul>

      {/* Dès `md` : un tableau. */}
      {rows.length > 0 && (
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className={th}>{L.date}</th><th className={th}>{L.category}</th><th className={th}>{L.book}</th>
                <th className={th}>{L.detail}</th><th className={th}>{L.amount}</th><th className={th}><span className="sr-only">{L.edit}</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((e) => (
                <tr key={e.id}>
                  {/* Six colonnes au plus : à 1366 px le tableau tient dans sa carte, les deux boutons toujours visibles.
                      La note se lit sous le livre, l'auteur sous la date, le payeur sous le montant. */}
                  <td className={td}>
                    {formatDate(e.date)}
                    {e.by && <span className="block max-w-36 truncate text-xs text-slate-500">{e.by}</span>}
                  </td>
                  <td className={td}><Pill tone={CHIP}>{categoryLabel(e.category)}</Pill></td>
                  <td className="max-w-72 px-2.5 py-2.5 font-inter text-sm text-slate-800">
                    <bdi>{e.bookTitle ?? E.allBooks}</bdi>
                    {e.label && <span className="block break-words text-xs text-slate-500">{e.label}</span>}
                  </td>
                  <td className={td}>{unitLine(e) ? <><Num>{unitLine(e)}</Num> <span className="text-xs text-slate-500">· {E.units[e.unitOf] ?? e.unitOf}</span></> : '—'}</td>
                  <td className={td}>
                    <Num className="font-bold">{formatDa(e.amount)}</Num>
                    <span className="block max-w-36 truncate text-xs text-slate-500">{L.paidBy} <bdi>{payerName(e)}</bdi></span>
                  </td>
                  <td className="px-2.5 py-1.5">
                    <div className="flex justify-end gap-1.5">
                      <button type="button" onClick={() => onEdit(e)} className={editButton} aria-label={L.edit}><Pencil size={15} /></button>
                      <button type="button" onClick={() => onRemove(e)} className={removeButton} aria-label={L.remove}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminCard>
  );
}
