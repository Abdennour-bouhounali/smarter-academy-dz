import { ArrowLeft, BookOpen, ShieldCheck, PhoneCall, ShoppingCart, Truck } from 'lucide-react';
import { S, formatDa } from './strings';

const TRUST_ICONS = [ShieldCheck, PhoneCall, Truck];

/**
 * Ce que porte TOUT bouton de commande de la fiche (`.book-cta`, index.css) : le disque bleu au
 * panier, le titre, une ligne sous lui (prix, paiement à la réception), une flèche. Pur, comme
 * BookHero : il est aussi rendu au build.
 */
export function OrderCtaLabel({ title, hint = null, arrow = true, icon = null }) {
  return (
    <>
      <span className="book-cta-ico">{icon ?? <ShoppingCart size={18} aria-hidden="true" />}</span>
      <span className="book-cta-txt">
        <b>{title}</b>
        {hint && <small>{hint}</small>}
      </span>
      {arrow && <ArrowLeft size={18} aria-hidden="true" className="flex-none" />}
    </>
  );
}

/**
 * LE PREMIER ÉCRAN de la fiche d'un livre — celui qui décide de l'achat.
 *
 * Rendu deux fois, À L'IDENTIQUE : par React (BookDetailPage) et, au build, en
 * HTML statique (vite-plugin-share-pages.js › renderToStaticMarkup) pour que la
 * page d'achat s'affiche avant même le JavaScript. Il doit donc rester PUR :
 * aucun hook, aucun contexte, aucun routeur (le lien « كل الكتب » est un
 * composant passé en prop — `Link` dans l'application, `<a>` au build).
 *
 * TÉLÉPHONE (owner et son mentor, 2026-12-03 — « increase the image of the book, even if the form
 * goes to the bottom ») : LE LIVRE remplit le premier écran (hauteur `min(108vw, 440px)`, réservée
 * avant l'arrivée de l'image — aucun saut), son prix sur une pastille ronde, puis le titre `h1`, le
 * sous-titre, deux chiffres de la fiche, LE BOUTON de commande (`#book-hero-cta`, qui descend au
 * formulaire) et les trois garanties. Le formulaire (`order`, avec le bouton WhatsApp sous lui)
 * vient juste après, puis SON problème (`content.hook`) et la solution (`hookSub`). Le livre flotte
 * doucement (`.book-float`) jusqu'à la commande.
 * Dès `md` : livre, nom et texte d'un côté, formulaire de l'autre, sur le même écran (le prix et
 * les garanties sont alors dans le texte, le bouton du haut n'existe pas).
 *
 * `order` : le formulaire, passé par la fiche React. Le build n'en a pas (le formulaire a un
 * état) : il pose à sa place une boîte de MÊME hauteur — le texte ne saute pas quand React
 * arrive.
 */
export default function BookHero({ book, LinkComponent = 'a', order = null }) {
  const c = book.content ?? {};
  const image = c.heroImage || book.coverImage;
  const backProps = LinkComponent === 'a' ? { href: '/books' } : { to: '/books' };
  const trust = (className) => (
    <ul className={className}>
      {S.detail.trust.map((label, i) => {
        const Icon = TRUST_ICONS[i] ?? ShieldCheck;
        return (
          <li key={label} className="inline-flex items-center gap-1 font-inter text-[11.5px] font-semibold text-slate-600 sm:gap-1.5 sm:text-sm sm:font-medium">
            <Icon size={14} className="flex-none text-emerald-600" aria-hidden="true" />
            <span className="sm:hidden">{S.detail.trustShort[i]}</span>
            <span className="hidden sm:inline">{label}</span>
          </li>
        );
      })}
    </ul>
  );
  return (
    <section className="bg-gradient-to-b from-blue-100/70 via-blue-50/60 to-transparent px-2 pb-6 pt-2 sm:px-4 md:pb-16 md:pt-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 md:grid md:grid-cols-2 md:items-start md:gap-x-10 md:gap-y-6 lg:gap-x-12">
        <div className="flex flex-col items-center px-2 text-center sm:px-0 md:col-start-1 md:row-start-1 md:flex-row md:gap-6 md:text-start">
          {c.badge && <p className="inline-block rounded-full border border-blue-200 bg-white px-3 py-0.5 font-inter text-[11.5px] font-semibold text-blue-700 md:hidden">{c.badge}</p>}
          <div className="relative -mb-7 -mt-1 flex h-[min(108vw,440px)] w-full flex-none items-center justify-center md:order-last md:m-0 md:h-[260px] md:w-[32%] lg:h-[300px]">
            {image && (
              <img
                src={image}
                alt={book.title}
                fetchpriority="high"
                decoding="async"
                className={`book-float h-full w-auto max-w-none object-contain md:max-h-full md:max-w-full ${c.heroImage ? 'drop-shadow-2xl' : 'rounded-md shadow-2xl'}`}
              />
            )}
            {/* Le prix, sur le livre : vu avant tout défilement. */}
            <p className="absolute bottom-14 start-1 flex h-[78px] w-[78px] -rotate-6 flex-col items-center justify-center rounded-full border-2 border-blue-600 bg-white leading-tight text-blue-900 shadow-lg shadow-blue-900/20 md:hidden">
              <span dir="ltr" className="whitespace-nowrap font-space text-[15px] font-bold">{formatDa(book.price)}</span>
              <span className="font-inter text-[10.5px] text-slate-500">{S.detail.perCopy}</span>
            </p>
          </div>
          <div className="min-w-0 md:flex-1">
            <h1 className="font-space text-[17px] font-bold leading-snug text-slate-900 sm:text-2xl lg:text-3xl">{book.title}</h1>
            {book.subtitle && <p className="font-inter text-[12.5px] leading-snug text-slate-600 sm:mt-2 sm:text-base">{book.subtitle}</p>}
            {c.stats?.length > 0 && (
              <ul className="mt-1.5 flex flex-wrap justify-center gap-1.5 sm:mt-3 md:justify-start">
                {c.stats.slice(0, 2).map((st) => (
                  <li key={st.title} className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 font-inter text-[11.5px] font-semibold text-blue-800 ring-1 ring-blue-200 sm:py-1 sm:text-xs">
                    <BookOpen size={13} aria-hidden="true" className="flex-none text-blue-600" />
                    <bdi dir="ltr" className="font-space font-bold">{st.number}</bdi>{st.title}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {/* LE bouton du premier écran : il descend au formulaire et dit comment on paie. Caché dès
              `md` : le formulaire est alors à côté, sur le même écran. */}
          <a id="book-hero-cta" href="#order" className="book-cta mt-3 w-full md:hidden">
            <OrderCtaLabel title={S.detail.orderCtaNow} hint={<>{S.order.submitCod} · <bdi dir="ltr">{formatDa(book.price)}</bdi></>} />
          </a>
          {trust('mt-2.5 flex w-full justify-between gap-2 md:hidden')}
        </div>

        {/* `#order` : là où mènent tous les boutons « اطلب نسختك » de la page. */}
        <div id="order" className="scroll-mt-[66px] sm:scroll-mt-20 md:col-start-2 md:row-span-2 md:row-start-1">
          {order ?? <div aria-hidden="true" className="h-[790px] animate-pulse rounded-3xl border border-slate-200 bg-white md:h-[917px]" />}
        </div>

        <div className="flex flex-col items-start px-2 pt-2 sm:px-0 md:col-start-1 md:row-start-2 md:pt-0">
          <LinkComponent {...backProps} className="hidden font-inter text-sm font-semibold text-blue-700 hover:underline sm:inline">{S.detail.back}</LinkComponent>
          {c.badge && <p className="hidden rounded-full border border-blue-200 bg-white px-4 py-1.5 text-xs font-semibold text-blue-700 md:mt-4 md:inline-block">{c.badge}</p>}
          {/* Le PROBLÈME du visiteur, sous le formulaire. */}
          {c.hook && <p className="mt-2 font-space text-[17px] font-bold leading-snug text-slate-900 sm:mt-3 sm:text-2xl lg:text-3xl">{c.hook}</p>}
          {/* La SOLUTION, juste après le problème. Avec `hookSub`, UNE phrase dit ce qu'est le livre :
              le résumé — qui la répète — ne s'affiche plus (owner : « trop de texte »). */}
          {c.hookSub && <p className="mt-1.5 font-inter text-[13.5px] leading-relaxed text-slate-700 sm:mt-2 sm:text-base">{c.hookSub}</p>}
          {book.summary && !c.hookSub && <p className="mt-2 font-inter text-[13.5px] leading-relaxed text-slate-600 sm:mt-3 sm:text-base">{book.summary}</p>}
          {book.author && <p className={`mt-3 font-inter text-sm text-slate-500 sm:mt-4 ${c.hookSub ? 'hidden md:block' : ''}`}>{book.author}</p>}

          <div className="mt-6 hidden items-baseline gap-2 md:flex">
            <span dir="ltr" className="font-space text-3xl font-bold text-blue-700">{formatDa(book.price)}</span>
            <span className="font-inter text-sm text-slate-500">{S.detail.perCopy}</span>
          </div>
          {trust('mt-4 hidden flex-wrap gap-x-4 gap-y-2 md:flex')}
        </div>
      </div>
    </section>
  );
}
