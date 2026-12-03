import { useContext, useState } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import Modal from '../../../components/admin/ui/Modal';
import { saveBookDirectSale } from '../../../features/books/bookService';
import { S, formatDa } from '../../../features/books/strings';
import { Num, btnPrimary, btnSecondary } from '../adminUi';
import { todayIso } from './expenseForm';
import { field, fieldLabel } from './ExpenseSheet';
import {
  autoPercent, channelChoices, channelLabel, chooseChannel, chooseCollector, choosePercentMode, emptyForm,
  formFromSale, liveTotal, saleBody, saleErrors,
} from './directSaleForm';

const D = S.admin.directSales;
const F = D.form;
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
 * La FEUILLE d'ajout / de modification d'une vente hors du site — la même que celle d'une dépense : plein écran au
 * téléphone, une colonne, des puces, le total qui se calcule en tapant. En `shared` s'ajoutent la part du vendeur
 * (la règle automatique du jour, ou « بالمفاهمة » et son %) et qui a encaissé. La logique est dans `directSaleForm.js`.
 */
export default function DirectSaleSheet({ scope, sale, books, channels, people, rule, onClose, onSaved }) {
  const { token, user } = useContext(AuthContext);
  const shared = scope === 'shared';
  // L'argent est chez l'utilisateur connecté par défaut — s'il fait partie des personnes de la vente.
  const me = people.some((p) => p.id === user?.id) ? user.id : null;
  const [form, setForm] = useState(() => (sale ? formFromSale(sale, me) : emptyForm(books, me)));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const today = todayIso();
  const errors = saleErrors(form, scope, today);
  const valid = Object.keys(errors).length === 0;
  const total = liveTotal(form);
  const auto = autoPercent(form.quantity, rule);
  const choices = channelChoices(channels, form.customChannel ? '' : form.channel);
  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const save = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await saveBookDirectSale(token, scope, saleBody(form, scope), form.id ?? undefined);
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
        {/* 0. L'état : une commande d'abord (le défaut), vendue quand l'argent est reçu. */}
        <Group title={F.status}>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label={F.status}>
            {['pending', 'sold'].map((status) => (
              <button key={status} type="button" aria-pressed={form.status === status} onClick={() => setForm((f) => ({ ...f, status }))} className={segment(form.status === status)}>
                <span className="text-sm font-bold">{F.statuses[status]}</span>
                <span className="mt-0.5 text-xs opacity-80">{F.statusHints[status]}</span>
              </button>
            ))}
          </div>
        </Group>

        {/* 1. Le livre. */}
        <Group title={F.book}>
          <div className="flex flex-wrap gap-2">
            {books.map((b) => (
              <button key={b.id} type="button" aria-pressed={form.bookId === b.id} onClick={() => setForm((f) => ({ ...f, bookId: b.id }))} className={chip(form.bookId === b.id)}>
                <bdi>{b.title}</bdi>
              </button>
            ))}
          </div>
        </Group>

        {/* 2. La façon de vendre : des puces, et « طريقة جديدة… » qui ouvre un champ. */}
        <Group title={F.channel}>
          <div className="flex flex-wrap gap-2">
            {choices.map((c) => (
              <button key={c} type="button" aria-pressed={!form.customChannel && form.channel === c} onClick={() => setForm((f) => chooseChannel(f, c))} className={chip(!form.customChannel && form.channel === c)}>
                {channelLabel(c)}
              </button>
            ))}
            <button type="button" aria-pressed={form.customChannel} onClick={() => setForm((f) => chooseChannel(f, '', true))} className={chip(form.customChannel)}>{F.newChannel}</button>
          </div>
          {form.customChannel && (
            <div className="mt-2">
              <label className="sr-only" htmlFor="sale-new-channel">{F.newChannelName}</label>
              <input
                id="sale-new-channel"
                className={field}
                maxLength={60}
                placeholder={F.newChannelName}
                value={form.channel}
                onChange={(e) => {
                  const text = e.target.value;
                  setForm((f) => chooseChannel(f, text, true));
                }}
              />
            </div>
          )}
        </Group>

        {/* 2bis. L'acheteur : le nom de la personne ou de la librairie (toujours), son téléphone s'il existe. */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Group title={F.buyerName} htmlFor="sale-buyer-name">
            <input id="sale-buyer-name" maxLength={120} autoComplete="off" className={field} value={form.buyerName} onChange={set('buyerName')} />
          </Group>
          <Group title={F.buyerPhone} htmlFor="sale-buyer-phone">
            <input id="sale-buyer-phone" type="tel" inputMode="tel" dir="ltr" maxLength={20} autoComplete="off" className={field} value={form.buyerPhone} onChange={set('buyerPhone')} />
            <FieldError show={errors.buyerPhone} text={F.errors.buyerPhone} />
          </Group>
        </div>

        {/* 3. Les nombres : quantité × prix de la copie, et le total en direct. */}
        <div className="space-y-3 rounded-xl bg-slate-50 p-3">
          <div className="grid grid-cols-2 gap-3">
            <Group title={F.quantity} htmlFor="sale-quantity">
              <input id="sale-quantity" inputMode="numeric" dir="ltr" autoComplete="off" className={field} value={form.quantity} onChange={set('quantity')} />
              <FieldError show={form.quantity !== '' && errors.quantity} text={F.errors.quantity} />
            </Group>
            <Group title={F.unitPrice} htmlFor="sale-unit-price">
              <input
                id="sale-unit-price"
                inputMode="numeric"
                dir="ltr"
                autoComplete="off"
                className={field}
                value={form.unitPrice}
                onChange={set('unitPrice')}
              />
              <FieldError show={form.unitPrice !== '' && errors.unitPrice} text={F.errors.unitPrice} />
            </Group>
          </div>
          <p className="rounded-lg bg-white px-3 py-2.5 text-center font-inter text-base text-slate-600" aria-live="polite">
            <Num>
              {form.quantity || '…'} × {form.unitPrice || '…'} = <strong className="font-space text-lg text-slate-900">{total === null ? '…' : formatDa(total)}</strong>
            </Num>
          </p>
        </div>

        {/* 4. Vendu ensemble : la part du vendeur, puis qui a l'argent. */}
        {shared && (
          <>
            <Group title={F.share}>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label={F.share}>
                <button type="button" aria-pressed={form.percentMode === 'auto'} onClick={() => setForm((f) => choosePercentMode(f, 'auto'))} className={segment(form.percentMode === 'auto')}>
                  <span className="text-sm font-bold">{rule ? F.auto(rule) : D.rules.direct}</span>
                  {auto && <span className="mt-0.5 text-xs opacity-80">{F.applies(auto.percent, auto.wholesale ? D.rules.wholesale : D.rules.direct)}</span>}
                </button>
                <button type="button" aria-pressed={form.percentMode === 'agreed'} onClick={() => setForm((f) => choosePercentMode(f, 'agreed'))} className={segment(form.percentMode === 'agreed')}>
                  <span className="text-sm font-bold">{F.agreed}</span>
                </button>
              </div>
              {form.percentMode === 'agreed' && (
                <div className="mt-2">
                  <label className={fieldLabel} htmlFor="sale-percent">{F.agreedPercent}</label>
                  <input id="sale-percent" inputMode="numeric" dir="ltr" autoComplete="off" maxLength={3} className={field} value={form.sellerPercent} onChange={set('sellerPercent')} />
                  <FieldError show={form.sellerPercent !== '' && errors.sellerPercent} text={F.errors.sellerPercent} />
                </div>
              )}
            </Group>

            {form.status === 'sold' && (
            <Group title={F.collectedBy}>
              <div className="flex flex-wrap gap-2">
                {people.map((p) => (
                  <button key={p.id} type="button" aria-pressed={form.collectedBy === p.id} onClick={() => setForm((f) => chooseCollector(f, p.id))} className={chip(form.collectedBy === p.id)}>
                    {p.id === user?.id ? D.me : <bdi>{p.name}</bdi>}
                  </button>
                ))}
              </div>
            </Group>
            )}
          </>
        )}

        {/* 5. La date (aujourd'hui par défaut, jamais demain) et la note. */}
        <Group title={form.status === 'sold' ? F.date : F.orderDate} htmlFor="sale-date">
          <input id="sale-date" type="date" dir="ltr" max={today} className={field} value={form.date} onChange={set('date')} />
          <FieldError show={form.date !== '' && errors.date} text={F.errors.date} />
        </Group>
        <Group title={F.note} htmlFor="sale-note">
          <input id="sale-note" maxLength={255} className={field} value={form.note} onChange={set('note')} />
        </Group>
      </div>
    </Modal>
  );
}
