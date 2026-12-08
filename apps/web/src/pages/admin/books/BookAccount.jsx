import { useCallback, useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Save } from 'lucide-react';
import { AuthContext } from '../../../context/AuthContext';
import { AdminCard, AdminPage, Num, btnPrimary, formatDate } from '../adminUi';
import { ErrorState, LoadingState } from '../../../components/admin/ui/states';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { fetchBookAccount, saveBookAdPayer, saveBookShareRule } from '../../../features/books/bookService';
import { S, formatDa } from '../../../features/books/strings';
import { pct } from './analysisInsights';
import { PeriodFilter, Tile, td, th, usePeriod } from './analysisUi';
import { categoryLabel, todayIso } from './expenseForm';
import { field, fieldLabel } from './ExpenseSheet';
import {
  adPayerBody, adPayerValid, historyRows, ownerRest, ruleLabel, shareOf, shareRuleBody, shareRuleErrors, shareRuleForm,
  sideNames, wayLabel,
} from './accountForm';

const A = S.admin.account;
const SIDES = ['owner', 'seller'];
const money = (n) => (n === null || n === undefined ? '—' : formatDa(Math.round(n)));
const tone = (n) => (n > 0 ? 'text-emerald-700' : n < 0 ? 'text-rose-700' : 'text-slate-900');
const percentText = (n) => <Num>{n}%</Num>;

function Warn({ children }) {
  return (
    <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 font-inter text-sm text-amber-800">
      <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

const Problem = ({ text }) => (text ? <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-inter text-sm text-rose-700">{text}</p> : null);

/** L'en-tête d'une colonne de côté : « المدير » / « مسؤول المبيعات », et le vrai nom en petit quand il est seul. */
function SideTh({ side, names }) {
  return (
    <th className={th}>
      {A.sides[side]}
      {names[side] && <bdi className="block text-xs font-normal text-slate-400">{names[side]}</bdi>}
    </th>
  );
}

/** 2. « رأس المال المستعمَل — من دفع ماذا » : ce que chaque côté a payé de ce qui a été vendu ensemble. */
function CapitalCard({ capital, names }) {
  const C = A.capital;
  const total = (capital.owner ?? 0) + (capital.seller ?? 0);
  return (
    <AdminCard title={C.title}>
      {(capital.lines ?? []).length === 0 ? <p className="font-inter text-sm text-slate-500">{C.empty}</p> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px]">
            <thead>
              <tr className="border-b border-slate-200">
                <th className={th}>{C.category}</th>
                {SIDES.map((side) => <SideTh key={side} side={side} names={names} />)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {capital.lines.map((line) => (
                <tr key={line.category}>
                  <td className={td}>{categoryLabel(line.category)}</td>
                  {SIDES.map((side) => <td key={side} className={td}><Num>{line[side] ? money(line[side]) : '—'}</Num></td>)}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200">
                <td className={`${td} font-bold`}>{C.total}</td>
                {SIDES.map((side) => (
                  <td key={side} className={td}>
                    <Num className="font-bold">{money(capital[side])}</Num>
                    <Num className="mx-1.5 text-xs text-slate-500">{pct(shareOf(capital[side], total))}</Num>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </AdminCard>
  );
}

/** 3. « قسمة الربح » : la part du capital (selon ce que chacun a payé) et celle du travail (le vendeur / l'auteur). */
function SplitCard({ shares, rule, names }) {
  const P = A.split;
  const rows = [
    ['capital', P.capital, rule.capitalPercent, P.capitalHint, shares.capitalPart],
    ['work', P.work, rule.workPercent, P.workHint, shares.workPart],
  ];
  return (
    <AdminCard title={P.title}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px]">
          <thead>
            <tr className="border-b border-slate-200">
              <th className={th}>{P.part}</th>
              {SIDES.map((side) => <SideTh key={side} side={side} names={names} />)}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map(([key, name, percent, hint, amount]) => (
              <tr key={key}>
                <td className={td}>
                  <span className="font-semibold">{name} {percentText(percent)}</span>
                  <span className="block text-xs text-slate-500">{hint} · <Num>{money(amount)}</Num></span>
                </td>
                {SIDES.map((side) => <td key={side} className={td}><Num>{money(shares[side][key])}</Num></td>)}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-200">
              <td className={`${td} font-bold`}>{P.total}</td>
              {SIDES.map((side) => <td key={side} className={td}><Num className="font-bold text-emerald-700">{money(shares[side].total)}</Num></td>)}
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="mt-2 font-inter text-xs text-slate-500">{A.ways.average} <Num className="font-semibold text-slate-700">{pct(shares.sellerWorkShare)}</Num></p>
    </AdminCard>
  );
}

/** 4. « حصّة البائع من العمل، حسب طريقة البيع » : chaque manière de vendre et la règle qui fixe la part du vendeur. */
function WaysCard({ ways }) {
  const W = A.ways;
  return (
    <AdminCard title={W.title}>
      {ways.length === 0 ? <p className="font-inter text-sm text-slate-500">{W.empty}</p> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px]">
            <thead>
              <tr className="border-b border-slate-200">
                <th className={th}>{W.way}</th><th className={th}>{W.copies}</th><th className={th}>{W.revenue}</th>
                <th className={th}>{W.sellerPercent}</th><th className={th}>{W.rule}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ways.map((way) => (
                <tr key={`${way.type}-${way.channel ?? ''}-${way.rule}-${way.sellerPercent}`}>
                  <td className={`${td} font-semibold`}><bdi>{wayLabel(way)}</bdi></td>
                  <td className={td}><Num>{way.copies ?? 0}</Num></td>
                  <td className={td}><Num>{money(way.revenue)}</Num></td>
                  <td className={td}>{percentText(way.sellerPercent)}</td>
                  <td className={td}>{ruleLabel(way.rule)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminCard>
  );
}

/** 5. « المال عند » : qui tient l'argent des ventes directes de la période. */
function CollectedCard({ rows }) {
  const C = A.collected;
  return (
    <AdminCard title={C.title}>
      <p className="mb-2 font-inter text-xs text-slate-500">{C.hint}</p>
      <ul className="divide-y divide-slate-100 font-inter text-sm">
        {rows.map((r) => (
          <li key={r.person?.id ?? 'none'} className="flex items-baseline justify-between gap-3 py-1.5">
            <bdi className="text-slate-700">{r.person?.name ?? C.unknown}</bdi>
            <Num className="font-semibold text-slate-900">{money(r.amount)}</Num>
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}

/** Les termes d'un accord, en mots. */
function Terms({ terms }) {
  const R = A.rule;
  return (
    <ul className="space-y-1 font-inter text-sm text-slate-700">
      <li>{R.capital} {percentText(terms.capitalPercent)} · {R.work} {percentText(100 - terms.capitalPercent)}</li>
      <li>{R.ofWork} {percentText(terms.sellerPercent)}، {R.writerRest} ({percentText(100 - terms.sellerPercent)})</li>
      <li>{R.wholesale} {percentText(terms.wholesalePercent)} {R.wholesaleAbove} <Num>{terms.wholesaleAbove}</Num> {R.copies}</li>
    </ul>
  );
}

/** Le formulaire de l'administrateur : un nouvel accord à partir d'une date (les ventes d'avant gardent le leur). */
function ShareRuleForm({ current, onSaved }) {
  const { token } = useContext(AuthContext);
  const F = A.rule.form;
  const [form, setForm] = useState(() => shareRuleForm(current, todayIso()));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const errors = shareRuleErrors(form);
  const valid = Object.keys(errors).length === 0;
  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const save = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await saveBookShareRule(token, shareRuleBody(form));
      onSaved();
    } catch (caught) {
      setProblem(caught.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4 rounded-xl bg-slate-50 p-3">
      <h4 className="mb-3 font-inter text-sm font-bold text-slate-800">{F.title}</h4>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="col-span-2 lg:col-span-1">
          <label className={fieldLabel} htmlFor="acc-rule-from">{F.date}</label>
          <input id="acc-rule-from" type="date" dir="ltr" className={field} value={form.effectiveFrom} onChange={set('effectiveFrom')} />
        </div>
        {['capitalPercent', 'sellerPercent', 'wholesalePercent', 'wholesaleAbove'].map((key) => (
          <div key={key}>
            <label className={fieldLabel} htmlFor={`acc-rule-${key}`}>{F[key]}</label>
            <input id={`acc-rule-${key}`} inputMode="numeric" dir="ltr" autoComplete="off" className={field} value={form[key]} onChange={set(key)} />
          </div>
        ))}
      </div>
      {!valid && <p className="mt-2 font-inter text-xs font-semibold text-rose-700">{F.invalid}</p>}
      {!errors.effectiveFrom && <p className="mt-2 font-inter text-xs font-semibold text-slate-600">{F.keep(formatDate(form.effectiveFrom))}</p>}
      <button type="button" disabled={busy || !valid} onClick={save} className={`${btnPrimary} mt-3 min-h-11`}><Save size={14} />{F.save}</button>
      <Problem text={problem} />
    </div>
  );
}

/** 6. « الاتفاق » : les termes d'aujourd'hui, leur historique, et (administrateur) leur changement daté. */
function AgreementCard({ shareRule, isAdmin, onSaved }) {
  const R = A.rule;
  const current = shareRule.current;
  const rows = historyRows(shareRule.rules, current);
  return (
    <AdminCard title={R.title}>
      <Terms terms={current} />
      <h4 className="mb-1 mt-4 font-inter text-xs font-semibold text-slate-500">{R.history}</h4>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px]">
          <thead>
            <tr className="border-b border-slate-200">
              <th className={th}>{R.from}</th><th className={th}>{R.capital}</th><th className={th}>{R.sellerWork}</th>
              <th className={th}>{R.wholesaleShort}</th><th className={th}>{R.by}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className={td}>{r.effectiveFrom ? formatDate(r.effectiveFrom) : R.since}</td>
                <td className={td}>{percentText(r.capitalPercent)}</td>
                <td className={td}>{percentText(r.sellerPercent)}</td>
                <td className={td}>{percentText(r.wholesalePercent)} <span className="text-xs text-slate-500">&gt; <Num>{r.wholesaleAbove}</Num> {R.copies}</span></td>
                <td className={td}>{r.by ? <bdi>{r.by}</bdi> : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isAdmin && <ShareRuleForm key={JSON.stringify(current)} current={current} onSaved={onSaved} />}
    </AdminCard>
  );
}

/** Le formulaire de l'administrateur : la part de Meta payée par le « مسؤول المبيعات » à partir d'une date. */
function AdPayerForm({ current, onSaved }) {
  const { token } = useContext(AuthContext);
  const F = A.adPayer.form;
  const [form, setForm] = useState(() => ({ effectiveFrom: todayIso(), sellerPercent: String(current ?? 100) }));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const valid = adPayerValid(form);
  const rest = ownerRest(form.sellerPercent);

  const save = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await saveBookAdPayer(token, adPayerBody(form));
      onSaved();
    } catch (caught) {
      setProblem(caught.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4 rounded-xl bg-slate-50 p-3">
      <h4 className="mb-3 font-inter text-sm font-bold text-slate-800">{F.title}</h4>
      <div className="grid grid-cols-2 gap-3 sm:max-w-md">
        <div>
          <label className={fieldLabel} htmlFor="acc-ad-from">{F.date}</label>
          <input id="acc-ad-from" type="date" dir="ltr" className={field} value={form.effectiveFrom} onChange={(e) => setForm((f) => ({ ...f, effectiveFrom: e.target.value }))} />
        </div>
        <div>
          <label className={fieldLabel} htmlFor="acc-ad-seller">{F.sellerPercent}</label>
          <input id="acc-ad-seller" inputMode="numeric" dir="ltr" autoComplete="off" className={field} value={form.sellerPercent} onChange={(e) => setForm((f) => ({ ...f, sellerPercent: e.target.value }))} />
        </div>
      </div>
      <p className="mt-2 font-inter text-sm text-slate-700" aria-live="polite">
        {rest === null ? <span className="text-xs font-semibold text-rose-700">{F.invalid}</span> : <>{F.ownerRest} <Num className="font-bold">{rest}%</Num></>}
      </p>
      <button type="button" disabled={busy || !valid} onClick={save} className={`${btnPrimary} mt-3 min-h-11`}><Save size={14} />{F.save}</button>
      <Problem text={problem} />
    </div>
  );
}

/**
 * 7. « من يدفع الإعلانات؟ » : la part du « مسؤول المبيعات » (le reste est à l'administrateur), datée — appliquée à chaque
 * paiement saisi sur « تكاليف الإعلانات », à SON jour (§6duodecies). Aucun paiement dans la période : une ligne discrète.
 */
function AdPayerCard({ adPayer, ads, isAdmin, onSaved }) {
  const P = A.adPayer;
  const rows = historyRows(adPayer.rules, { sellerPercent: 100 });
  return (
    <AdminCard title={P.title}>
      {ads && !ads.hasCosts && (
        <p className="mb-3 font-inter text-sm text-slate-600">
          {P.noCosts} <Link to="/admin/livres/cout-publicites" className="font-semibold text-nav-accent underline">{P.noCostsLink}</Link>
        </p>
      )}
      <p className="font-inter text-sm text-slate-700">
        {P.today} {P.sellerPays} {percentText(adPayer.sellerPercent)} · {P.ownerPays} {percentText(100 - adPayer.sellerPercent)}
      </p>
      <h4 className="mb-1 mt-4 font-inter text-xs font-semibold text-slate-500">{P.history}</h4>
      <ul className="divide-y divide-slate-100 font-inter text-sm">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap gap-x-2 py-1.5">
            <span className="font-semibold text-slate-900">{r.effectiveFrom ? <>{P.from} {formatDate(r.effectiveFrom)}</> : P.since}</span>
            <span className="text-slate-600">{P.sellerPays} {percentText(r.sellerPercent)} · {P.ownerPays} {percentText(100 - r.sellerPercent)}</span>
            {r.by && <span className="text-xs text-slate-500">· {P.by} <bdi>{r.by}</bdi></span>}
          </li>
        ))}
      </ul>
      {isAdmin && <AdPayerForm key={adPayer.sellerPercent} current={adPayer.sellerPercent} onSaved={onSaved} />}
    </AdminCard>
  );
}

/**
 * « الحساب بيننا » (`/admin/livres/compte-commun`, §6decies) : la part de chacun — l'administrateur (auteur, côté
 * `owner`) et le « مسؤول المبيعات » (côté `seller`) — dans ce qu'ils ont vendu ENSEMBLE (le site + les ventes
 * directes ; jamais les ventes personnelles de l'administrateur). Tout est calculé par le serveur ; les deux
 * réglages datés (l'accord, le payeur de Meta) ne s'écrivent que par l'administrateur, le gestionnaire les lit.
 */
export default function AdminBookAccount() {
  useDocumentMeta(A.title);
  const { user } = useContext(AuthContext);
  const isAdmin = user?.role === 'admin';
  const period = usePeriod('all');

  const key = JSON.stringify(period.query);
  const loader = useCallback((t) => fetchBookAccount(t, JSON.parse(key)), [key]);
  const { data, loading, error, reload } = useAdminResource(loader, [loader]);

  const names = sideNames(data?.people);
  const shares = data?.shares;

  return (
    <AdminPage eyebrow={S.admin.eyebrow} title={A.title} subtitle={A.subtitle}>
      <PeriodFilter period={period} shown={data} idPrefix="acc" />

      {loading && !data && <LoadingState rows={6} />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {data && (
        <div className={`space-y-6 md:space-y-8 ${loading ? 'opacity-60' : ''}`}>
          {/* 1. Les chiffres : 2 colonnes au téléphone, 5 au portable. */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <Tile name={A.tiles.revenue} value={money(data.revenue)} hint={<><Num>{data.copies ?? 0}</Num> {A.tiles.revenueHint}</>} />
              <Tile name={A.tiles.cost} value={money(data.cost)} hint={A.tiles.costHint} />
              <Tile name={A.tiles.profit} value={<span className={tone(data.profit)}>{money(data.profit)}</span>} hint={A.tiles.profitHint} />
              {shares && ['seller', 'owner'].map((side) => (
                <Tile
                  key={side}
                  name={A.tiles.share(A.sides[side])}
                  value={<span className="text-emerald-700">{money(shares[side].total)}</span>}
                  hint={<>{A.split.capital} <Num>{money(shares[side].capital)}</Num> + {A.split.work} <Num>{money(shares[side].work)}</Num></>}
                />
              ))}
            </div>
            {!shares && <Warn>{A.noShares}</Warn>}
            {data.ruleChangedInPeriod && <Warn>{A.rule.changed}</Warn>}
          </div>

          {/* 2. et 3. Qui a payé quoi, puis la part de chacun. */}
          <div className="grid items-start gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            <CapitalCard capital={data.capital ?? {}} names={names} />
            {shares && <SplitCard shares={shares} rule={data.rule} names={names} />}
          </div>

          {/* 4. et 5. Les manières de vendre ; qui tient l'argent. */}
          <WaysCard ways={data.ways ?? []} />
          {(data.collected ?? []).length > 0 && <CollectedCard rows={data.collected} />}

          {/* 6. et 7. Les deux réglages datés (pleine largeur : le formulaire de l'accord a cinq champs). */}
          <AgreementCard shareRule={data.shareRule} isAdmin={isAdmin} onSaved={reload} />
          <AdPayerCard adPayer={data.adPayer} ads={data.ads} isAdmin={isAdmin} onSaved={reload} />
        </div>
      )}
    </AdminPage>
  );
}
