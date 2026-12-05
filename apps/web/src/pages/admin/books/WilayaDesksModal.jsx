import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MapPin, Phone } from 'lucide-react';
import Modal from '../../../components/admin/ui/Modal';
import { LoadingState } from '../../../components/admin/ui/states';
import { fetchWilayaPlaces } from '../../../features/books/bookService';
import { S } from '../../../features/books/strings';
import { copyText } from './orderUi';
import { deskText } from './deskText';

const D = S.admin.fees.desks;

/** Un bouton « نسخ » qui dit « نُسخ » un instant. */
function CopyButton({ text, label, primary = false }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    if (await copyText(text)) {
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 font-inter text-xs font-semibold ${primary ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
    >
      {done ? <Check size={14} /> : <Copy size={14} />}{done ? D.copied : label}
    </button>
  );
}

/**
 * « أسعار التوصيل » → un clic sur une wilaya : TOUS les bureaux du transporteur dans cette wilaya, dans une
 * grande fenêtre (owner, 2026-12-05), chacun avec son adresse et son lien de carte prêts à copier (pour le
 * donner au client par téléphone ou WhatsApp). La liste est la copie du serveur (BOOKS_STORE.md §2octies),
 * lue par `fetchWilayaPlaces` — aucun appel au transporteur.
 */
export default function WilayaDesksModal({ wilaya, onClose }) {
  const [state, setState] = useState({ loading: true, desks: [], failed: false });
  useEffect(() => {
    if (!wilaya) return undefined;
    let alive = true;
    setState({ loading: true, desks: [], failed: false });
    fetchWilayaPlaces(wilaya.id)
      .then((places) => { if (alive) setState({ loading: false, desks: places.stopdesks ?? [], failed: false }); })
      .catch(() => { if (alive) setState({ loading: false, desks: [], failed: true }); });
    return () => { alive = false; };
  }, [wilaya]);

  // « 16 Alger » isolé de gauche à droite (LRI … PDI) : dans le titre arabe il se lisait « Alger 16 ».
  const title = wilaya ? D.title(`⁦${String(wilaya.id).padStart(2, '0')} ${wilaya.name}⁩`) : '';
  return (
    <Modal open={wilaya !== null} onClose={onClose} size="xl" title={title} closeLabel={D.close}>
      {state.loading && <LoadingState rows={4} />}
      {!state.loading && state.failed && <p role="alert" className="font-inter text-sm text-rose-700">{D.failed}</p>}
      {!state.loading && !state.failed && state.desks.length === 0 && <p className="font-inter text-sm text-slate-500">{D.none}</p>}
      {!state.loading && state.desks.length > 0 && (
        <ul className="grid gap-3 md:grid-cols-2">
          {state.desks.map((desk) => (
            <li key={desk.code} className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4">
              <p className="font-inter text-base font-bold text-slate-900"><bdi>{desk.name}</bdi></p>
              {desk.address && <p className="flex items-start gap-1.5 font-inter text-sm text-slate-700"><MapPin size={15} className="mt-0.5 shrink-0 text-blue-600" aria-hidden="true" /><bdi>{desk.address}</bdi></p>}
              <p className="font-inter text-xs text-slate-500">
                {desk.commune && <>{D.commune} <bdi>{desk.commune}</bdi></>}
                {desk.phone && <> · <Phone size={12} className="inline" aria-hidden="true" /> {D.phone} <bdi dir="ltr" className="font-mono-jetbrains">{desk.phone}</bdi></>}
                {desk.code && <> · {D.code} <bdi dir="ltr" className="font-mono-jetbrains">{desk.code}</bdi></>}
              </p>
              {desk.map && (
                // Le lien EN ENTIER, lisible et sélectionnable : il se copie aussi à la main.
                <p dir="ltr" className="select-all break-all rounded-lg bg-slate-50 px-2.5 py-1.5 text-start font-mono-jetbrains text-[11px] text-slate-600">{desk.map}</p>
              )}
              <div className="mt-auto flex flex-wrap gap-2 pt-1">
                {desk.map && <CopyButton text={desk.map} label={D.copy} primary />}
                <CopyButton text={deskText(desk)} label={D.copyAll} />
                {desk.map && (
                  <a href={desk.map} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 font-inter text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <ExternalLink size={14} />{D.map}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
