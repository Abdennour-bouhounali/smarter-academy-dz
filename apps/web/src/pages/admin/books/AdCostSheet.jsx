import { useContext, useState } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import Modal from '../../../components/admin/ui/Modal';
import { saveBookAdCost } from '../../../features/books/bookService';
import { S, formatDa } from '../../../features/books/strings';
import { Num, btnPrimary, btnSecondary } from '../adminUi';
import { todayIso } from './expenseForm';
import { field, fieldLabel } from './ExpenseSheet';
import { adCostBody, adCostErrors, emptyAdCostForm, formFromAdCost, liveAmount } from './adCostForm';

const F = S.admin.adCosts.form;

const FieldError = ({ show, text }) =>
  show ? <p className="mt-1 font-inter text-xs font-semibold text-rose-700">{text}</p> : null;

/**
 * La FEUILLE d'ajout / de modification d'un paiement des annonces (« تكاليف الإعلانات », §6duodecies) — la même
 * forme que celle des dépenses : plein écran au téléphone (`Modal sheet`), une colonne, champs de 16 px / 48 px,
 * « حفظ » en pied fixe. Les dollars, puis le prix du dollar (prérempli à l'ajout avec celui du dernier paiement), le
 * montant en دج EN DIRECT sur une ligne qui ne se coupe jamais, la date, la note. La logique : `adCostForm.js`.
 */
export default function AdCostSheet({ cost, lastRate, onClose, onSaved }) {
  const { token } = useContext(AuthContext);
  const [form, setForm] = useState(() => (cost ? formFromAdCost(cost) : emptyAdCostForm(lastRate)));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const today = todayIso();
  const errors = adCostErrors(form, today);
  const valid = Object.keys(errors).length === 0;
  const amount = liveAmount(form);
  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const save = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await saveBookAdCost(token, adCostBody(form), form.id ?? undefined);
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
      footer={
        <div className="w-full space-y-2">
          {problem && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-inter text-sm text-rose-700"
            >
              {problem}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy || !valid}
              onClick={save}
              className={`${btnPrimary} h-12 flex-1 justify-center`}
            >
              {busy ? F.saving : F.save}
            </button>
            <button type="button" onClick={onClose} className={`${btnSecondary} h-12 justify-center`}>
              {F.cancel}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* 1. Les nombres : dollars × prix du dollar, et le montant en direct. */}
        <div className="space-y-3 rounded-xl bg-slate-50 p-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={fieldLabel} htmlFor="adc-usd">
                {F.usd}
              </label>
              <input
                id="adc-usd"
                inputMode="decimal"
                dir="ltr"
                autoComplete="off"
                className={field}
                value={form.usd}
                onChange={set('usd')}
              />
              <FieldError show={form.usd !== '' && errors.usd} text={F.errors.usd} />
            </div>
            <div>
              <label className={fieldLabel} htmlFor="adc-rate">
                {F.rate}
              </label>
              <input
                id="adc-rate"
                inputMode="decimal"
                dir="ltr"
                autoComplete="off"
                className={field}
                value={form.rate}
                onChange={set('rate')}
              />
              <FieldError show={form.rate !== '' && errors.rate} text={F.errors.rate} />
            </div>
          </div>
          <p className="font-inter text-xs text-slate-500">{F.rateHint}</p>
          {/* Une formule ne se coupe jamais en deux lignes. */}
          <p
            className="overflow-x-auto whitespace-nowrap rounded-lg bg-white px-3 py-2.5 text-center font-inter text-base text-slate-600"
            aria-live="polite"
          >
            <Num>
              {form.usd || '…'} $ × {form.rate || '…'} ={' '}
              <strong className="font-space text-lg text-slate-900">{amount === null ? '…' : formatDa(amount)}</strong>
            </Num>
          </p>
        </div>

        {/* 2. La date (aujourd'hui par défaut, jamais demain) et la note. */}
        <div>
          <label className={fieldLabel} htmlFor="adc-date">
            {F.date}
          </label>
          <input
            id="adc-date"
            type="date"
            dir="ltr"
            max={today}
            className={field}
            value={form.date}
            onChange={set('date')}
          />
          <FieldError show={form.date !== '' && errors.date} text={F.errors.date} />
        </div>
        <div>
          <label className={fieldLabel} htmlFor="adc-note">
            {F.note}
          </label>
          <input id="adc-note" maxLength={255} className={field} value={form.note} onChange={set('note')} />
        </div>
      </div>
    </Modal>
  );
}
