import { useContext, useEffect, useState } from 'react';
import { ChevronDown, ExternalLink, Globe, ShoppingCart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { fetchAdminBooks } from '../../features/books/bookService';
import { markStaffDevice, previewPath } from '../../features/books/staffPreview';

/**
 * Les pages publiques telles que les voient les visiteurs, depuis le tableau de bord (owner, 2026-12-05 : « add
 * easy access for the purchase page for the library manager, and for the admin all the visitor pages » —
 * BOOKS_STORE.md §6undecies). Avant, « عرض الموقع » menait à « / », qui renvoie un compte connecté à son espace.
 *
 * - le gestionnaire (`book_manager`) : la page d'achat de chaque livre PUBLIÉ et la liste des livres ;
 * - l'administrateur : les mêmes, plus toutes les pages des visiteurs (l'accueil compris).
 * Chaque lien s'ouvre dans un nouvel onglet avec `?apercu=1` (le tableau de bord reste ouvert), et l'appareil
 * est marqué : ses visites ne partent ni au Pixel ni dans les pas de visite (`staffPreview.js`).
 * Les livres sont lus à la première ouverture du menu seulement.
 */
const ADMIN_PAGES = [
  { key: 'home', path: '/' },
  { key: 'methode', path: '/methode' },
  { key: 'about', path: '/about' },
  { key: 'faq', path: '/faq' },
  { key: 'contact', path: '/contact' },
  { key: 'himaya', path: '/himaya' },
  { key: 'privacy', path: '/confidentialite' },
  { key: 'terms', path: '/cgu' },
];

export default function VisitorPagesMenu({ onNavigate }) {
  const { t } = useTranslation('admin');
  const { user, token } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const [books, setBooks] = useState(null);

  useEffect(() => { markStaffDevice(); }, []);
  useEffect(() => {
    if (!open || books !== null || !token) return;
    fetchAdminBooks(token)
      .then((data) => setBooks((data.books ?? []).filter((b) => b.status === 'published')))
      .catch(() => setBooks([]));
  }, [open, books, token]);

  const link = (key, href, label, Icon = ExternalLink, strong = false) => (
    <a
      key={key}
      href={previewPath(href)}
      target="_blank"
      rel="noopener"
      onClick={onNavigate}
      className={`flex min-h-[36px] items-center gap-2 rounded-lg px-2 py-1.5 font-inter text-xs transition-colors hover:bg-slate-50 ${strong ? 'font-semibold text-blue-700' : 'text-slate-600 hover:text-slate-900'}`}
    >
      <Icon size={14} className="shrink-0" aria-hidden="true" />
      {/* Le titre d'un livre peut être long : il passe à la ligne, jamais coupé. */}
      <span className="min-w-0 leading-snug">{label}</span>
    </a>
  );

  return (
    <div className="mx-3 mb-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 font-inter text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800"
      >
        <Globe size={14} className="shrink-0" aria-hidden="true" />
        <span className="flex-1 text-start">{t('visitorPages.title')}</span>
        <ChevronDown size={14} className={`shrink-0 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="mt-1 space-y-0.5 border-s border-slate-100 ps-2">
          {books === null && <p className="px-2 py-1.5 font-inter text-xs text-slate-400">{t('visitorPages.loading')}</p>}
          {(books ?? []).map((b) => link(`book-${b.id}`, `/books/${b.slug}`, t('visitorPages.purchase', { title: b.title }), ShoppingCart, true))}
          {link('books', '/books', t('visitorPages.books'))}
          {user?.role === 'admin' && ADMIN_PAGES.map((p) => link(p.key, p.path, t(`visitorPages.pages.${p.key}`)))}
          <p className="px-2 pt-1 font-inter text-[11px] leading-snug text-slate-400">{t('visitorPages.hint')}</p>
        </div>
      )}
    </div>
  );
}
