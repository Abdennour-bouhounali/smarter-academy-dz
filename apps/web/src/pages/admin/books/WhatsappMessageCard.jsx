import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, MessageCircle } from 'lucide-react';
import { btnPrimary, input } from '../adminUi';
import { fetchBookWhatsappMessage, saveBookWhatsappMessage } from '../../../features/books/bookService';
import { S } from '../../../features/books/strings';
import { WHATSAPP_VARIABLES, fillWhatsappMessage } from './whatsappMessage';

const A = S.admin;
const W = A.customerWhatsapp;
const MAX = 2000;

/**
 * « رسالة واتساب » en tête des commandes terminées : le modèle du message, modifiable à tout moment et
 * enregistré sur le serveur. Les puces insèrent une variable au curseur ; l'aperçu remplit le texte avec
 * la première commande de la page. `onText` reçoit le texte ÉCRIT (enregistré ou pas) : les boutons des
 * lignes ouvrent toujours ce que l'on voit ici. Repliable : sur téléphone, il est fermé et la liste passe d'abord.
 */
export default function WhatsappMessageCard({ token, previewOrder, onText }) {
  const [saved, setSaved] = useState(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [startOpen] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(min-width: 768px)').matches,
  );
  const area = useRef(null);

  useEffect(() => {
    if (!token) return undefined;
    let alive = true;
    fetchBookWhatsappMessage(token)
      .then((r) => {
        if (!alive) return;
        setSaved(r.text ?? '');
        setText(r.text ?? '');
      })
      .catch((caught) => alive && setFeedback({ ok: false, message: caught.message || W.saveFailed }));
    return () => {
      alive = false;
    };
  }, [token]);

  useEffect(() => {
    onText?.(text);
  }, [text, onText]);

  const edit = (next) => {
    setText(next.slice(0, MAX));
    setFeedback(null);
  };

  // La variable entre là où est le curseur (à la fin si la zone n'a jamais eu le focus), et le curseur la suit.
  const insert = (token_) => {
    const el = area.current;
    const start = el ? el.selectionStart : text.length;
    const end = el ? el.selectionEnd : text.length;
    edit(text.slice(0, start) + token_ + text.slice(end));
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(start + token_.length, start + token_.length);
    });
  };

  const dirty = saved !== null && text !== saved;
  const blank = !text.trim();
  const save = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const r = await saveBookWhatsappMessage(token, text);
      setSaved(r.text ?? text);
      setText(r.text ?? text);
      setFeedback({ ok: true, message: A.saved });
    } catch (caught) {
      setFeedback({ ok: false, message: caught.message || W.saveFailed });
    } finally {
      setBusy(false);
    }
  };

  const preview = previewOrder && !blank ? fillWhatsappMessage(text, previewOrder) : null;

  return (
    <details open={startOpen} className="group mb-4 rounded-2xl border border-slate-200 bg-white p-4">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
        <span className="flex flex-wrap items-center gap-2 font-space text-sm font-bold text-slate-900">
          <MessageCircle size={16} className="text-emerald-600" aria-hidden="true" />
          {W.title}
          {dirty && <span className="font-inter text-xs font-semibold text-amber-700">{W.unsaved}</span>}
        </span>
        <ChevronDown size={16} className="shrink-0 text-slate-400 transition group-open:rotate-180" />
      </summary>

      <div className="mt-3 space-y-3">
        <p className="font-inter text-xs text-slate-500">{W.hint}</p>
        <div>
          <textarea
            ref={area}
            dir="auto"
            rows={5}
            maxLength={MAX}
            aria-label={W.title}
            disabled={saved === null}
            className={input}
            value={text}
            onChange={(e) => edit(e.target.value)}
          />
          <div className="mt-1 flex items-center justify-between gap-2 font-inter text-xs text-slate-500">
            <span>{blank && saved !== null ? W.empty : ''}</span>
            <span dir="ltr" className="font-mono-jetbrains">
              {text.length}/{MAX}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-inter text-xs font-semibold text-slate-600">{W.variables}</span>
          {WHATSAPP_VARIABLES.map((v) => (
            <button
              key={v.token}
              type="button"
              disabled={saved === null}
              onClick={() => insert(v.token)}
              className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-inter text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
            >
              {v.token}
            </button>
          ))}
        </div>

        {preview && (
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="mb-1 font-inter text-xs font-semibold text-slate-500">{W.preview}</p>
            <p dir="auto" className="whitespace-pre-wrap font-inter text-sm text-slate-800">
              {preview}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={busy || !dirty || blank} onClick={save} className={btnPrimary}>
            {A.save}
          </button>
          {feedback && (
            <p
              role={feedback.ok ? 'status' : 'alert'}
              className={`inline-flex items-center gap-1 font-inter text-xs font-semibold ${feedback.ok ? 'text-emerald-700' : 'text-rose-700'}`}
            >
              {feedback.ok && <Check size={14} aria-hidden="true" />}
              {feedback.message}
            </p>
          )}
        </div>
      </div>
    </details>
  );
}
