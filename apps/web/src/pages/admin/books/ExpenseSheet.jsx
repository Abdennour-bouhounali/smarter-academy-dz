import { useContext, useState } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import Modal from '../../../components/admin/ui/Modal';
import { saveBookExpense } from '../../../features/books/bookService';
import { S, formatDa } from '../../../features/books/strings';
import { Num, btnPrimary, btnSecondary } from '../adminUi';
import {
  categoryChoices, categoryLabel, chooseBook, chooseCategory, chooseKind, emptyForm, expenseBody, expenseErrors,
  formFromExpense, liveTotal, peopleMeFirst, todayIso,
} from './expenseForm';

const E = S.admin.expenses;
const F = E.form;

/**
 * Le champ et l'étiquette du panneau (`adminUi`), agrandis pour le téléphone : 16 px (iOS agrandit en dessous) et
 * 48 px de haut ; dès `md`, les tailles du panneau. Écrits en entier : ajouter `text-base` à `input`, qui porte déjà
 * `text-sm`, laisserait l'ordre de la feuille de style décider.
 */
export const field = 'h-12 w-full rounded-xl border border-slate-300 bg-white px-3 font-inter text-base text-slate-800 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 md:h-11 md:text-sm';
export const fieldLabel = 'mb-1.5 block font-inter text-sm font-semibold text-slate-700 md:mb-1 md:text-xs md:text-slate-600';
const chip = (on) => `min-h-11 rounded-full border px-4 font-inter text-sm font-semibold transition-colors ${on ? 'border-violet-600 bg-violet-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`;
const segment = (on) => `flex min-h-16 flex-col items-center justify-center rounded-xl border-2 px-2 py-2 text-center font-inter transition-colors ${on ? 'border-violet-600 bg-violet-50 text-violet-800' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`;

function Group({ title, htmlFor, children }) {
  return (
    <div>
      {htmlFor ? <label className={fieldLabel} htmlFor={htmlFor}>{title}</label> : <p className={fieldLabel}>{title}</p>}
      {children}
    </div>
  );
}

const FieldError = ({ show, text }) => (show ? <p className="mt-1 font-inter text-xs font-semibold text-rose-700">{text}</p> : null);

/**
 * La FEUILLE d'ajout / de modification d'une dépense — pensée pour le pouce, debout à l'imprimerie : plein écran
 * au téléphone (`Modal sheet`), une colonne, des puces à toucher, le total qui se calcule en tapant, « حفظ » en pied
 * fixe. La logique (présélections, validation, corps envoyé) est dans `expenseForm.js`.
 * `people` : ceux qui peuvent payer (§6decies) — l'argent d'une dépense est le capital de celui qui l'a payée.
 */
export default function ExpenseSheet({ expense, books, categories, people = [], onClose, onSaved }) {
  const { token, user } = useContext(AuthContext);
  const [form, setForm] = useState(() => (expense ? formFromExpense(expense) : emptyForm(books, todayIso(), user?.id ?? null)));
  const payers = peopleMeFirst(people, user?.id);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const today = todayIso();
  const errors = expenseErrors(form, today);
  const valid = Object.keys(errors).length === 0;
  const total = liveTotal(form);
  const unit = form.kind === 'unit';
  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));
  const choices = categoryChoices(categories, form.customCategory ? '' : form.category);

  const save = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await saveBookExpense(token, expenseBody(form), form.id ?? undefined);
      onSaved();
    } catch (caught) {
      setProblem(caught.message);
      setBusy(false);
    }
  };

  return (
    <Modal
      sheet
      open
      onClose={onClose}
      title={form.id ? F.editTitle : F.addTitle}
      closeLabel={F.close}
      footer={(
        <div className="w-full space-y-2">
          {problem && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-inter text-sm text-rose-700">{problem}</p>}
          <div className="flex gap-2">
            <button type="button" disabled={busy || !valid} onClick={save} className={`${btnPrimary} h-12 flex-1 justify-center`}>{busy ? F.saving : F.save}</button>
            <button type="button" onClick={onClose} className={`${btnSecondary} h-12 justify-center`}>{F.cancel}</button>
          </div>
        </div>
      )}
    >
      <div className="space-y-5">
        {/* 1. Le genre du montant : deux grands boutons. */}
        <Group title={F.kind}>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label={F.kind}>
            {['unit', 'lump'].map((kind) => (
              <button key={kind} type="button" aria-pressed={form.kind === kind} onClick={() => setForm((f) => chooseKind(f, kind))} className={segment(form.kind === kind)}>
                <span className="text-sm font-bold">{F.kinds[kind]}</span>
                <span className="mt-0.5 text-xs opacity-80">{F.kindHints[kind]}</span>
              </button>
            ))}
          </div>
        </Group>

        {/* 2. La catégorie : des puces, et « فئة جديدة… » qui ouvre un champ. */}
        <Group title={F.category}>
          <div className="flex flex-wrap gap-2">
            {choices.map((c) => (
              <button key={c} type="button" aria-pressed={!form.customCategory && form.category === c} onClick={() => setForm((f) => chooseCategory(f, c, books))} className={chip(!form.customCategory && form.category === c)}>
                {categoryLabel(c)}
              </button>
            ))}
            <button type="button" aria-pressed={form.customCategory} onClick={() => setForm((f) => chooseCategory(f, '', books, true))} className={chip(form.customCategory)}>{F.newCategory}</button>
          </div>
          {form.customCategory && (
            <div className="mt-2">
              <label className="sr-only" htmlFor="exp-new-category">{F.newCategoryName}</label>
              <input
                id="exp-new-category"
                className={field}
                maxLength={60}
                placeholder={F.newCategoryName}
                value={form.category}
                onChange={(e) => {
                  const text = e.target.value;
                  setForm((f) => chooseCategory(f, text, books, true));
                }}
              />
            </div>
          )}
          {!form.customCategory && form.category === 'ads' && <p className="mt-2 font-inter text-xs font-semibold text-amber-700">{F.adsHint}</p>}
        </Group>

        {/* 3. Le livre, ou « كل الكتب ». */}
        <Group title={F.book}>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={form.bookId === null} onClick={() => setForm((f) => chooseBook(f, null))} className={chip(form.bookId === null)}>{E.allBooks}</button>
            {books.map((b) => (
              <button key={b.id} type="button" aria-pressed={form.bookId === b.id} onClick={() => setForm((f) => chooseBook(f, b.id))} className={chip(form.bookId === b.id)}>
                <bdi>{b.title}</bdi>
              </button>
            ))}
          </div>
        </Group>

        {/* 4. Les nombres : prix × quantité (et le total en direct), ou le montant. */}
        {unit ? (
          <div className="space-y-3 rounded-xl bg-slate-50 p-3">
            <div className="grid grid-cols-2 gap-3">
              <Group title={F.unitPrice} htmlFor="exp-unit-price">
                <input id="exp-unit-price" inputMode="decimal" dir="ltr" autoComplete="off" className={field} value={form.unitPrice} onChange={set('unitPrice')} />
                <FieldError show={form.unitPrice !== '' && errors.unitPrice} text={F.errors.unitPrice} />
              </Group>
              <Group title={F.quantity} htmlFor="exp-quantity">
                <input id="exp-quantity" inputMode="numeric" dir="ltr" autoComplete="off" className={field} value={form.quantity} onChange={set('quantity')} />
                <FieldError show={form.quantity !== '' && errors.quantity} text={F.errors.quantity} />
              </Group>
            </div>
            <Group title={F.unitOf}>
              <div className="flex gap-2">
                {['copy', 'parcel'].map((u) => (
                  <button key={u} type="button" aria-pressed={form.unitOf === u} onClick={() => setForm((f) => ({ ...f, unitOf: u }))} className={`${chip(form.unitOf === u)} flex-1`}>{E.units[u]}</button>
                ))}
              </div>
            </Group>
            <p className="rounded-lg bg-white px-3 py-2.5 text-center font-inter text-base text-slate-600" aria-live="polite">
              <Num>
                {form.quantity || '…'} × {form.unitPrice || '…'} = <strong className="font-space text-lg text-slate-900">{total === null ? '…' : formatDa(total)}</strong>
              </Num>
            </p>
          </div>
        ) : (
          <Group title={F.amount} htmlFor="exp-amount">
            <input id="exp-amount" inputMode="numeric" dir="ltr" autoComplete="off" className={field} value={form.amount} onChange={set('amount')} />
            <FieldError show={form.amount !== '' && errors.amount} text={F.errors.amount} />
          </Group>
        )}

        {/* 5. Qui a payé : l'utilisateur connecté d'abord, « أنا ». */}
        {payers.length > 0 && (
          <Group title={F.paidBy}>
            <div className="flex flex-wrap gap-2">
              {payers.map((p) => {
                const on = String(form.paidBy) === String(p.id);
                const me = String(p.id) === String(user?.id);
                return (
                  <button key={p.id} type="button" aria-pressed={on} onClick={() => setForm((f) => ({ ...f, paidBy: p.id }))} className={chip(on)}>
                    {me ? <>{F.me} · <bdi>{p.name}</bdi></> : <bdi>{p.name}</bdi>}
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 font-inter text-xs text-slate-500">{F.paidByHint}</p>
          </Group>
        )}

        {/* 6. La date (aujourd'hui par défaut, jamais demain) et la note. */}
        <Group title={F.date} htmlFor="exp-date">
          <input id="exp-date" type="date" dir="ltr" max={today} className={field} value={form.date} onChange={set('date')} />
          <FieldError show={form.date !== '' && errors.date} text={F.errors.date} />
        </Group>
        <Group title={F.label} htmlFor="exp-label">
          <input id="exp-label" maxLength={255} className={field} value={form.label} onChange={set('label')} />
        </Group>
      </div>
    </Modal>
  );
}
