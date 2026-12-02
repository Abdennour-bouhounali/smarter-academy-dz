import { BookOpen, ShieldCheck, PhoneCall, Truck } from 'lucide-react';
import { S, formatDa } from './strings';

const TRUST_ICONS = [ShieldCheck, PhoneCall, Truck];

/**
 * LE PREMIER ÉCRAN de la fiche d'un livre — celui qui décide de l'achat.
 *
 * Rendu deux fois, À L'IDENTIQUE : par React (BookDetailPage) et, au build, en
 * HTML statique (vite-plugin-share-pages.js › renderToStaticMarkup) pour que la
 * page d'achat s'affiche avant même le JavaScript. Il doit donc rester PUR :
 * aucun hook, aucun contexte, aucun routeur (le lien « كل الكتب » est un
 * composant passé en prop — `Link` dans l'application, `<a>` au build).
 *
 * LE FORMULAIRE EST EN HAUT (owner, 2026-12-02) : sur 298 visiteurs venus d'une annonce, 27
 * seulement laissaient un numéro — le formulaire était tout en bas d'une longue page. Sur
 * téléphone, dans l'ordre : le livre et son nom CÔTE À CÔTE (image, titre `h1`, sous-titre, un
 * ou deux chiffres de la fiche), LE FORMULAIRE (`order`, avec le bouton WhatsApp sous lui), puis
 * le texte — SON problème (`content.hook`), la solution (`hookSub`), le prix, un bouton qui
 * remonte au formulaire, trois garanties. Dès `md` : livre, nom et texte d'un côté, formulaire de
 * l'autre, sur le même écran.
 *
 * `order` : le formulaire, passé par la fiche React. Le build n'en a pas (le formulaire a un
 * état) : il pose à sa place une boîte de MÊME hauteur — le texte ne saute pas quand React
 * arrive.
 */
export default function BookHero({ book, LinkComponent = 'a', order = null }) {
  const c = book.content ?? {};
  const image = c.heroImage || book.coverImage;
  const backProps = LinkComponent === 'a' ? { href: '/books' } : { to: '/books' };
  return (
    <section className="bg-gradient-to-b from-blue-50/60 to-transparent px-2 pb-8 pt-2 sm:px-4 md:pb-16 md:pt-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 md:grid md:grid-cols-2 md:items-start md:gap-x-10 md:gap-y-6 lg:gap-x-12">
        {/* LE LIVRE ET SON NOM, côte à côte (maquette de l'owner, 2026-12-02) : le visiteur venu d'une
            annonce reconnaît tout de suite ce qu'il a vu — titre, promesse, un ou deux chiffres VRAIS de
            la fiche (`content.stats`) — et le formulaire commence juste dessous, sur le même écran.
            Hauteur de l'image RÉSERVÉE avant son arrivée (aucun saut de mise en page). */}
        <div className="flex items-center gap-3 px-2 sm:gap-6 sm:px-0 md:col-start-1 md:row-start-1">
          <div className="min-w-0 flex-1">
            <h1 className="font-space text-base font-bold leading-snug text-slate-900 sm:text-2xl lg:text-3xl">{book.title}</h1>
            {book.subtitle && <p className="mt-1 font-inter text-xs leading-snug text-slate-600 sm:mt-2 sm:text-base">{book.subtitle}</p>}
            {c.stats?.length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-1.5 sm:mt-3">
                {/* Téléphone : UN chiffre (la place) ; deux dès `sm`. */}
                {c.stats.slice(0, 2).map((st, i) => (
                  <li key={st.title} className={`${i > 0 ? 'hidden sm:inline-flex' : 'inline-flex'} items-center gap-1 rounded-full bg-white px-2.5 py-1 font-inter text-xs font-semibold text-blue-800 ring-1 ring-blue-200`}>
                    <BookOpen size={14} aria-hidden="true" className="flex-none text-blue-600" />
                    <bdi dir="ltr" className="font-space font-bold">{st.number}</bdi>{st.title}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex h-[100px] w-[26%] flex-none sm:w-[32%] items-center justify-center sm:h-[240px] md:h-[260px] lg:h-[300px]">
            {image && (
              <img
                src={image}
                alt={book.title}
                fetchpriority="high"
                decoding="async"
                className={`max-h-full max-w-full w-auto object-contain ${c.heroImage ? 'drop-shadow-2xl' : 'rounded-md shadow-2xl'}`}
              />
            )}
          </div>
        </div>

        {/* `#order` : là où mènent tous les boutons « اطلب نسختك » de la page. */}
        <div id="order" className="scroll-mt-[66px] sm:scroll-mt-20 md:col-start-2 md:row-span-2 md:row-start-1">
          {order ?? <div aria-hidden="true" className="h-[867px] animate-pulse md:h-[917px] rounded-3xl border border-slate-200 bg-white" />}
        </div>

        <div className="flex flex-col items-start px-2 pt-2 sm:px-0 md:col-start-1 md:row-start-2 md:pt-0">
          <LinkComponent {...backProps} className="hidden font-inter text-sm font-semibold text-blue-700 hover:underline sm:inline">{S.detail.back}</LinkComponent>
          {c.badge && <p className="inline-block rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-700 sm:mt-4 sm:px-4 sm:py-1.5">{c.badge}</p>}
          {/* Le PROBLÈME du visiteur, en grand, sous le formulaire. */}
          {c.hook && <p className="mt-2 font-space text-xl font-bold leading-snug text-slate-900 sm:mt-3 sm:text-2xl lg:text-3xl">{c.hook}</p>}
          {/* La SOLUTION, juste après le problème. Avec `hookSub`, UNE phrase dit ce qu'est le livre :
              le résumé — qui la répète — ne s'affiche plus (owner : « trop de texte »). */}
          {c.hookSub && <p className="mt-2 font-inter text-[15px] leading-relaxed text-slate-700 sm:text-base">{c.hookSub}</p>}
          {book.summary && !c.hookSub && <p className="mt-3 font-inter text-[15px] leading-relaxed text-slate-600 sm:text-base">{book.summary}</p>}
          {book.author && <p className={`mt-3 font-inter text-sm text-slate-500 sm:mt-4 ${c.hookSub ? 'hidden md:block' : ''}`}>{book.author}</p>}

          <div className="mt-3 flex items-baseline gap-2 sm:mt-6">
            <span dir="ltr" className="font-space text-2xl font-bold text-blue-700 sm:text-3xl">{formatDa(book.price)}</span>
            <span className="font-inter text-sm text-slate-500">{S.detail.perCopy}</span>
          </div>
          {/* UN seul bouton, qui REMONTE au formulaire et dit comment on paie. Caché dès `md` :
              le formulaire est alors à côté, sur le même écran. */}
          <a id="book-hero-cta" href="#order" className="mt-3 flex w-full flex-col items-center rounded-2xl bg-blue-600 px-8 py-3 text-center text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 md:hidden">
            <span className="font-space text-lg font-bold leading-tight">{S.detail.orderCta}</span>
            <span className="font-inter text-xs font-semibold text-blue-100">{S.order.submitCod}</span>
          </a>
          {/* Téléphone : les garanties en UNE ligne de mots courts ; phrases complètes dès sm. */}
          <ul className="mt-3 flex w-full justify-between gap-2 sm:mt-4 sm:w-auto sm:flex-wrap sm:justify-start sm:gap-x-4 sm:gap-y-2">
            {S.detail.trust.map((label, i) => {
              const Icon = TRUST_ICONS[i] ?? ShieldCheck;
              return (
                <li key={label} className="inline-flex items-center gap-1 font-inter text-xs font-medium text-slate-600 sm:gap-1.5 sm:text-sm">
                  <Icon size={15} className="flex-none text-emerald-600" aria-hidden="true" />
                  <span className="sm:hidden">{S.detail.trustShort[i]}</span>
                  <span className="hidden sm:inline">{label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
