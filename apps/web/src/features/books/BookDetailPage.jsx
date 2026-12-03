import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Facebook, MessageCircle, X, Youtube } from 'lucide-react';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { loadBook, peekBook, removeStaticBookShell } from './bookCache';
import BookHero, { OrderCtaLabel } from './BookHero';
import StickyOrderBar from './StickyOrderBar';
import OrderForm from './OrderForm';
import ContactForm from './ContactForm';
import { S, formatDa } from './strings';
import { trackPageView, trackPixel } from './metaPixel';
import { prefetchDelivery } from './bookService';
import { captureAdSource } from './adSource';
import { sendStep, whatsappOrderLink } from './pageSteps';

/** La forme de la présentation pendant le chargement (même hauteur, aucun saut). */
function BookDetailSkeleton() {
  return (
    <div aria-busy="true" className="min-h-screen pt-16">
      <section className="bg-gradient-to-b from-blue-50/60 to-transparent px-4 pb-10 pt-4 md:pb-16 md:pt-10">
        <div className="mx-auto grid max-w-6xl items-center gap-6 md:grid-cols-2 md:gap-12">
          <div className="space-y-5">
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200/70" />
            <div className="h-12 w-4/5 animate-pulse rounded-lg bg-slate-200/70" />
            <div className="h-6 w-3/5 animate-pulse rounded bg-slate-200/70" />
            <div className="h-24 animate-pulse rounded-lg bg-slate-200/50" />
            <div className="h-14 w-2/3 animate-pulse rounded-2xl bg-slate-200/70" />
          </div>
          <div className="order-first flex h-[min(108vw,440px)] items-center justify-center md:order-none md:h-[300px] lg:h-[360px]">
            <div className="h-full w-3/5 animate-pulse rounded-xl bg-slate-200/60" />
          </div>
        </div>
      </section>
    </div>
  );
}

// Les réseaux connus de `content.socials` : icône et couleur de marque.
const SOCIALS = {
  youtube: { Icon: Youtube, className: 'bg-red-600 hover:bg-red-700' },
  facebook: { Icon: Facebook, className: 'bg-blue-600 hover:bg-blue-700' },
};

// Téléphone : 17 px (owner et son mentor, 2026-12-03 — « the font size across all the page is still big »).
const H2 = ({ children }) => <h2 className="mb-3 text-center font-space text-[17px] font-bold text-slate-900 sm:mb-8 sm:text-3xl">{children}</h2>;

/**
 * `/books/:slug` — UNE page : commande (en haut, dans le premier écran), présentation,
 * contact. Tout le contenu (statistiques, étapes, points forts, FAQ, galerie, avis, numéro
 * WhatsApp) vient de la fiche du livre : un nouveau livre n'exige aucun code.
 */
export default function BookDetailPage() {
  const { slug } = useParams();
  // undefined = chargement, null = introuvable. Une fiche déjà reçue (préchargée
  // au survol de sa carte, ou déjà vue) s'affiche tout de suite (bookCache.js).
  const [book, setBook] = useState(() => peekBook(slug)?.book);
  const [openFaq, setOpenFaq] = useState(0);
  const [zoom, setZoom] = useState(null);
  const [contactOpen, setContactOpen] = useState(() => typeof window !== 'undefined' && window.location.hash === '#contact');

  // Les wilayas, tarifs, communes et bureaux du formulaire : UNE demande dès l'ouverture, gardée en
  // mémoire — le client qui arrive au formulaire choisit sans attendre le réseau.
  useEffect(() => { prefetchDelivery(); }, []);
  // L'arrivée d'une annonce (utm, fbclid) : gardée pour la commande (adSource.js, BOOKS_STORE.md §6sexies).
  useEffect(() => { captureAdSource(window.location.search); }, []);

  // Page agrandie : Échap la ferme.
  useEffect(() => {
    if (!zoom) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setZoom(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom]);

  useEffect(() => {
    let alive = true;
    setBook(peekBook(slug)?.book);
    // « Introuvable » seulement sur un 404 : une panne réseau, un 429 ou un 500
    // ne remplace JAMAIS une fiche déjà affichée (instantané du build, cache).
    loadBook(slug)
      .then((d) => alive && setBook(d.book))
      .catch((e) => alive && setBook((shown) => (e?.status === 404 || !shown ? null : shown)));
    return () => { alive = false; };
  }, [slug]);

  // Meta Pixel : une arrivée sur LA FICHE (les publicités y mènent) — jamais ailleurs (metaPixel.js).
  const viewedSlug = book?.slug;
  const viewedPrice = book?.price;
  const viewedTitle = book?.title;
  useEffect(() => {
    if (!viewedSlug) return;
    trackPageView(viewedSlug);
    sendStep(viewedSlug, 'view');
    trackPixel('ViewContent', { content_name: viewedTitle, content_ids: [viewedSlug], content_type: 'product', value: viewedPrice, currency: 'DZD' });
  }, [viewedSlug, viewedPrice, viewedTitle]);

  useDocumentMeta(book?.title ?? S.list.metaTitle, book?.summary ?? undefined);

  // La vraie fiche est à l'écran (ou le livre n'existe pas) : le premier écran
  // HTML posé par le build au-dessus de #root n'a plus de raison d'être.
  useEffect(() => { if (book !== undefined) removeStaticBookShell(); }, [book]);

  if (book === undefined) return <BookDetailSkeleton />;
  if (book === null) {
    return (
      <div className="px-4 pb-24 pt-32 text-center">
        <p className="font-inter text-lg text-slate-600">{S.detail.notFound}</p>
        <Link to="/books" className="mt-4 inline-block font-semibold text-blue-700 hover:underline">{S.detail.back}</Link>
      </div>
    );
  }

  const c = book.content ?? {};
  // `content.whatsapp` : le numéro qui reçoit les commandes par WhatsApp ; absent, pas de bouton.
  const whatsapp = whatsappOrderLink(c.whatsapp, S.detail.whatsappText(book.title));
  // Les pages de la galerie : sans l'image du premier écran ni la couverture (déjà vues en haut).
  const pages = (book.gallery ?? []).filter((src) => src !== c.heroImage && src !== book.coverImage);
  // Le bouton de commande des sections (méthode, pages du livre) : il remonte au formulaire.
  const orderCta = (
    <a href="#order" className="book-cta w-full sm:w-auto sm:px-8">
      <OrderCtaLabel title={S.detail.orderCta} hint={<><bdi dir="ltr">{formatDa(book.price)}</bdi> · {S.order.submitCod}</>} />
    </a>
  );

  return (
    // pb-24 sous lg : la barre de commande collée ne cache jamais la fin de la page.
    // Ordre de la page (owner, 2026-12-02 — la structure d'une page de vente) : le premier
    // écran (le livre, LE FORMULAIRE, WhatsApp, puis le problème et la solution) → 1. le
    // problème, en détail (« هل هذا الكتاب لك؟ ») → 2. la solution et 3. ses bénéfices (« لماذا
    // هذا الكتاب؟ ») → 4. comment s'en servir (la méthode) → 5. ce qu'il contient (chiffres,
    // pages intérieures) → 6. la preuve (avis quand la fiche en porte, l'auteur) → 7. FAQ →
    // une question ? (contact replié). Le formulaire n'est plus en bas : chaque bouton
    // « اطلب نسختك » y remonte.
    // Un appui sur l'un de ces boutons (premier écran, méthode, barre collée) est un pas compté.
    <div className="pb-24 pt-16 lg:pb-0" onClickCapture={(e) => { if (e.target.closest?.('a[href="#order"]')) sendStep(book.slug, 'cta'); }}>
      <BookHero
        book={book}
        LinkComponent={Link}
        order={(
          <>
            <OrderForm book={book} />
            {whatsapp && (
              <a
                href={whatsapp} target="_blank" rel="noopener noreferrer"
                onClick={() => { sendStep(book.slug, 'whatsapp'); trackPixel('Contact', { content_name: book.title, content_ids: [book.slug] }); }}
                className="mt-2 flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-2xl sm:min-h-[54px] border border-emerald-600 bg-white px-4 py-2 text-emerald-700 transition hover:bg-emerald-50"
              >
                <MessageCircle size={20} aria-hidden="true" className="flex-none" />
                <span className="text-start leading-tight">
                  <span className="block font-space text-[13.5px] font-bold sm:text-base">{S.detail.whatsappCta}</span>
                  <span className="block font-inter text-[10.5px] text-slate-600 sm:text-xs">{S.detail.whatsappHint}</span>
                </span>
              </a>
            )}
          </>
        )}
      />


      {/* Pour qui — le visiteur (ou le parent) doit SE reconnaître ; dire aussi pour qui
          ce n'est PAS rend le reste crédible et évite les refus à la livraison. */}
      {(c.forWho?.yes?.length > 0 || c.forWho?.no?.length > 0) && (
        <section className="mx-auto max-w-5xl px-4 py-5 sm:py-14">
          <H2>{S.detail.forWhoTitle}</H2>
          <div className="grid gap-2.5 sm:gap-4 md:grid-cols-2">
            {c.forWho?.yes?.length > 0 && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3.5 sm:rounded-3xl sm:p-7">
                <h3 className="font-space text-[15px] font-bold text-emerald-800 sm:text-lg">{S.detail.forWhoYes}</h3>
                <ul className="mt-1.5 space-y-1.5 sm:mt-3 sm:space-y-3">
                  {c.forWho.yes.map((line) => (
                    <li key={line} className="flex gap-2 font-inter text-[13.5px] leading-relaxed text-slate-700 sm:gap-2.5 sm:text-base">
                      <Check size={17} className="mt-0.5 flex-none text-emerald-600" aria-hidden="true" />{line}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {c.forWho?.no?.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:rounded-3xl sm:p-7">
                <h3 className="font-space text-[15px] font-bold text-slate-700 sm:text-lg">{S.detail.forWhoNo}</h3>
                <ul className="mt-1.5 space-y-1.5 sm:mt-3 sm:space-y-3">
                  {c.forWho.no.map((line) => (
                    <li key={line} className="flex gap-2 font-inter text-[13.5px] leading-relaxed text-slate-600 sm:gap-2.5 sm:text-base">
                      <X size={17} className="mt-0.5 flex-none text-slate-400" aria-hidden="true" />{line}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Points forts */}
      {c.highlights?.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-5 sm:py-14">
          <H2>{S.detail.highlightsTitle}</H2>
          <div className="grid gap-2.5 sm:gap-6 md:grid-cols-3">
            {c.highlights.map((h) => (
              <div key={h.title} className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:rounded-3xl sm:p-7">
                <h3 className="font-space text-[15px] font-bold text-slate-900 sm:text-xl">{h.title}</h3>
                <p className="mt-0.5 font-inter text-[13.5px] leading-relaxed text-slate-600 sm:mt-3 sm:text-base sm:leading-loose">{h.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Étapes SMART — finissent sur un bouton : le visiteur convaincu ici commande ici. */}
      {c.steps?.length > 0 && (
        <section className="bg-slate-900 px-4 py-6 text-white sm:py-16">
          <div className="mx-auto max-w-5xl">
            {/* Couleur EXPLICITE : index.css colore h1–h6, l'héritage du blanc ne suffit pas sur fond sombre. */}
            <h2 className="mb-3 text-center font-space text-[17px] font-bold text-white sm:mb-10 sm:text-3xl">{S.detail.stepsTitle}</h2>
            {/* Téléphone : la lettre À CÔTÉ du texte (cinq cartes compactes, pas cinq écrans). */}
            <ol className="grid gap-2 sm:gap-4 md:grid-cols-5">
              {c.steps.map((st) => (
                <li key={st.letter} className="flex gap-3 rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10 sm:gap-4 sm:p-5 md:block">
                  <span dir="ltr" className="w-6 flex-none text-center font-space text-xl font-bold text-blue-400 sm:w-auto sm:text-4xl">{st.letter}</span>
                  <div>
                    <h3 className="font-space text-[13.5px] font-bold text-white sm:text-base md:mt-2">{st.title}</h3>
                    <p className="font-inter text-[12.5px] leading-relaxed text-slate-300 sm:mt-1 sm:text-sm md:mt-2">{st.description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex justify-center sm:mt-8">{orderCta}</div>
          </div>
        </section>
      )}

      {/* Chiffres — ce qu'il y a DANS le livre. */}
      {c.stats?.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-5 sm:py-10">
          <H2>{S.detail.statsTitle}</H2>
          <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
            {c.stats.map((st) => (
              <div key={st.title} className="rounded-2xl border border-slate-200 bg-white p-2.5 text-center sm:p-5">
                <p dir="ltr" className="font-space text-[21px] font-bold leading-tight text-blue-700 sm:text-4xl">{st.number}</p>
                <p className="font-space text-[13.5px] font-bold text-slate-900 sm:mt-1 sm:text-base">{st.title}</p>
                <p className="font-inter text-[11.5px] text-slate-500 sm:mt-1 sm:text-sm">{st.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Galerie — de vraies pages, lisibles. Téléphone : L'UNE SOUS L'AUTRE, chacune sur toute la
          largeur (owner et son mentor, 2026-12-03 — plus de bande à faire glisser de côté), avec sa
          légende quand la fiche en porte une (`content.galleryCaptions[src]`). Le livre du premier
          écran et la couverture n'y sont pas répétés. La section finit sur un bouton de commande. */}
      {pages.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-5 sm:py-14">
          <H2>{S.detail.galleryTitle}</H2>
          <p className="-mt-2 mb-3 text-center font-inter text-[12.5px] text-slate-500 sm:-mt-6 sm:mb-8 sm:text-sm">{S.detail.galleryHint}</p>
          <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {pages.map((src) => (
              <figure key={src}>
                {c.galleryCaptions?.[src] && <figcaption className="mb-1 font-space text-[13.5px] font-bold text-slate-900 sm:text-sm">{c.galleryCaptions[src]}</figcaption>}
                <button type="button" onClick={() => setZoom(src)} aria-label={S.detail.galleryZoom} className="block w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:rounded-2xl">
                  <img src={src} alt="" loading="lazy" decoding="async" className="h-auto w-full sm:aspect-[3/4] sm:object-contain" />
                </button>
              </figure>
            ))}
          </div>
          <div className="mt-4 flex justify-center sm:mt-8">{orderCta}</div>
        </section>
      )}

      {/* Avis de lecteurs — `content.testimonials` = [{ text, name, role? }] : la section n'existe
          que si la fiche en porte (de VRAIS avis, fournis par l'owner — aucun n'est écrit ici). */}
      {c.testimonials?.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-5 sm:py-14">
          <H2>{S.detail.testimonialsTitle}</H2>
          <div className="grid gap-2.5 sm:gap-4 md:grid-cols-3">
            {c.testimonials.map((t) => (
              <figure key={`${t.name}-${t.text}`} className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:rounded-3xl sm:p-7">
                <blockquote className="font-inter text-[13.5px] leading-relaxed text-slate-700 sm:text-base sm:leading-loose">{t.text}</blockquote>
                <figcaption className="mt-2 font-space text-[13.5px] font-bold text-slate-900 sm:mt-3 sm:text-base">
                  {t.name}
                  {t.role && <span className="block font-inter text-[11.5px] font-normal text-slate-500 sm:text-sm">{t.role}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* L'auteur — qui parle ? Photo ronde + références (content.authorBio, fournies par lui). */}
      {c.authorBio?.lines?.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-5 sm:py-14">
          <H2>{S.detail.authorTitle}</H2>
          <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 text-center sm:gap-5 sm:rounded-3xl sm:flex-row sm:items-center sm:gap-8 sm:p-8 sm:text-start">
            {c.authorBio.photo && (
              <img src={c.authorBio.photo} alt={c.authorBio.name ?? ''} width="144" height="144" loading="lazy" decoding="async" className="h-[84px] w-[84px] flex-none rounded-full border-4 border-white object-cover shadow-lg ring-1 ring-slate-200 sm:h-36 sm:w-36" />
            )}
            <div>
              {c.authorBio.name && <p className="font-space text-[15px] font-bold text-slate-900 sm:text-xl">{c.authorBio.name}</p>}
              <ul className="mt-1.5 space-y-1.5 text-start sm:mt-3 sm:space-y-2.5">
                {c.authorBio.lines.map((line) => (
                  <li key={line} className="flex gap-2 font-inter text-[13.5px] leading-relaxed text-slate-700 sm:gap-2.5 sm:text-base">
                    <Check size={16} className="mt-1 flex-none text-blue-600" aria-hidden="true" />{line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* FAQ — les objections qui restent après le formulaire. */}
      {c.faq?.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-5 sm:py-16">
          <H2>{S.detail.faqTitle}</H2>
          <div className="space-y-2 sm:space-y-3">
            {c.faq.map((item, i) => (
              <div key={item.question} className="rounded-2xl border border-slate-200 bg-white">
                <button type="button" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-start font-space text-[13.5px] font-bold text-slate-900 sm:gap-4 sm:p-5 sm:text-lg">
                  {item.question}
                  <ChevronDown size={16} className={`flex-none transition ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && <p className="px-3 pb-3 font-inter text-[13.5px] leading-relaxed text-slate-600 sm:px-5 sm:pb-5 sm:text-base sm:leading-loose">{item.answer}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Chaînes */}
      {c.socials?.some((x) => SOCIALS[x.network]) && (
        <section className="mx-auto max-w-3xl px-4 py-5 text-center sm:py-14">
          <H2>{S.detail.socialsTitle}</H2>
          <p className="-mt-2 mb-3 font-inter text-[12.5px] text-slate-600 sm:-mt-4 sm:mb-6 sm:text-base">{S.detail.socialsSubtitle}</p>
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {c.socials.filter((x) => SOCIALS[x.network]).map(({ network, url }) => {
              const { Icon, className } = SOCIALS[network];
              return (
                <a key={network} href={url} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-space text-[13.5px] font-bold text-white transition sm:gap-2 sm:rounded-2xl sm:px-6 sm:py-3 sm:text-base ${className}`}>
                  <Icon size={17} aria-hidden="true" />
                  {S.detail.socials[network]}
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* Contact — REPLIÉ : un second formulaire de six champs faisait concurrence à la
          commande. Ouvert d'office si l'on arrive par « #contact ». */}
      <section id="contact" className="scroll-mt-20 bg-slate-50 px-4 py-6 sm:py-14">
        <details className="mx-auto max-w-3xl" open={contactOpen} onToggle={(e) => setContactOpen(e.currentTarget.open)}>
          <summary className="flex min-h-14 cursor-pointer list-none flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-center hover:bg-slate-50">
            <span className="font-space text-[15px] font-bold text-slate-900 sm:text-lg">{S.detail.contactTitle}</span>
            <span className="mt-0.5 font-inter text-[12.5px] text-slate-600 sm:mt-1 sm:text-sm">{S.detail.contactSubtitle}</span>
          </summary>
          <div className="mt-6">
            <ContactForm bookSlug={book.slug} />
          </div>
        </details>
      </section>

      <StickyOrderBar book={book} />

      {zoom && createPortal(
        <div role="dialog" aria-modal="true" aria-label={S.detail.galleryTitle} className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/90 p-3" onClick={() => setZoom(null)}>
          <img src={zoom} alt="" className="max-h-full max-w-full rounded-xl object-contain" />
          <button type="button" onClick={() => setZoom(null)} aria-label={S.detail.close} className="absolute end-3 top-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25">
            <X size={24} />
          </button>
        </div>,
        document.body,
      )}
    </div>
  );
}
