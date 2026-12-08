import {
  LayoutDashboard, BarChart3, BookOpen, Flag, Users, KeyRound, Package,
  UserCog, ScrollText, Library, ShoppingBag, MessageSquare, UserCheck, GraduationCap, School, Building2, BadgeCheck, Inbox, CreditCard, SlidersHorizontal, Flame, PackageCheck, FilePen, Truck, Megaphone, BadgeDollarSign, Wallet, Store, Lock, Scale, CircleCheck, CircleX, Undo2 } from 'lucide-react';

/**
 * L'arborescence du panneau d'administration (spec §4).
 *
 * Des DONNÉES, pas du balisage — même choix que data/studentNavigation.js et
 * data/teacherNavigation.js : la barre latérale, le fil d'Ariane et les titres
 * de page se dérivent tous d'ici, donc renommer une section se fait à un seul
 * endroit.
 *
 * `labelKey` → catalogue arabe `admin` (src/i18n/locales/ar/admin.json), et
 * non un libellé français en dur : le panneau parle la langue du produit,
 * comme l'espace élève et l'espace enseignant. Une entrée de navigation ne
 * porte donc plus de texte — seulement la clé qui le désigne.
 *
 * `end: true` sur un chemin qui est le préfixe d'un autre, sinon NavLink
 * l'allume en même temps que ses enfants.
 *
 * `roles` (section ou lien) : qui la voit. Absent = l'administrateur seul.
 * Le gestionnaire de la librairie (`book_manager`, BOOKS_STORE.md §6ter) ne voit
 * que « الكتب » et son compte — la vraie porte reste serveur (`can:books`).
 */
const BOOKS_ROLES = ['admin', 'book_manager'];

export const adminNavSections = [
  {
    labelKey: null,
    links: [{ labelKey: 'nav.dashboard', path: '/admin', icon: LayoutDashboard, end: true }],
  },
  {
    labelKey: 'nav.analytics',
    icon: BarChart3,
    links: [
      { labelKey: 'nav.analyticsPlatform', path: '/admin/analytics/plateforme', icon: BarChart3 },
      { labelKey: 'nav.analyticsLearning', path: '/admin/analytics/apprentissage', icon: BarChart3 },
      { labelKey: 'nav.analyticsContent', path: '/admin/analytics/contenu', icon: BarChart3 },
      { labelKey: 'nav.analyticsPoints', path: '/admin/analytics/points', icon: BarChart3 },
    ],
  },
  {
    labelKey: 'nav.content',
    icon: BookOpen,
    links: [
      { labelKey: 'nav.lessons', path: '/admin/contenu/lecons', icon: BookOpen },
      { labelKey: 'nav.exercises', path: '/admin/contenu/exercices', icon: BookOpen },
    ],
  },
  {
    labelKey: 'nav.reports',
    icon: Flag,
    links: [
      { labelKey: 'nav.reportsAll', path: '/admin/signalements', icon: Flag, end: true },
      { labelKey: 'nav.reportsNew', path: '/admin/signalements?status=new', icon: Flag, matchQuery: 'status=new' },
      { labelKey: 'nav.reportsInReview', path: '/admin/signalements?status=in_review', icon: Flag, matchQuery: 'status=in_review' },
      { labelKey: 'nav.reportsResolved', path: '/admin/signalements?status=resolved', icon: Flag, matchQuery: 'status=resolved' },
    ],
  },
  {
    labelKey: 'nav.students',
    icon: Users,
    links: [
      { labelKey: 'nav.studentsAll', path: '/admin/eleves', icon: Users, end: true },
      { labelKey: 'nav.studentsActive', path: '/admin/eleves?status=active', icon: Users, matchQuery: 'status=active' },
      { labelKey: 'nav.studentsSuspended', path: '/admin/eleves?status=suspended', icon: Users, matchQuery: 'status=suspended' },
      { labelKey: 'nav.studentsDisabled', path: '/admin/eleves?status=disabled', icon: Users, matchQuery: 'status=disabled' },
    ],
  },
  {
    // Les ENSEIGNANTS et leurs CLASSES. La fiche d'un enseignant est la
    // surface de contrôle commerciale : offre, activation, demandes,
    // abonnements, dérogations.
    labelKey: 'nav.teachers',
    icon: GraduationCap,
    links: [
      { labelKey: 'nav.teachersAll', path: '/admin/enseignants', icon: GraduationCap, end: true },
      { labelKey: 'nav.teachersPendingRequests', path: '/admin/enseignants?requests=pending', icon: GraduationCap, matchQuery: 'requests=pending' },
      { labelKey: 'nav.classrooms', path: '/admin/classes', icon: School },
      // « فضاء الإدارة » : les établissements et leur directeur (SCHOOL_ADMIN_SPACE.md §5).
      { labelKey: 'nav.schools', path: '/admin/etablissements', icon: Building2 },
    ],
  },
  {
    // Le MODÈLE COMMERCIAL, configuré ici sans déploiement : offres,
    // versions, limites, fonctionnalités, prix informatifs. AUCUN paiement
    // en ligne — l'activation est manuelle (fiche du compte) ou par code.
    labelKey: 'nav.plans',
    icon: BadgeCheck,
    links: [
      { labelKey: 'nav.plansAll', path: '/admin/offres', icon: BadgeCheck, end: true },
      { labelKey: 'nav.plansRequests', path: '/admin/offres/demandes', icon: Inbox },
      { labelKey: 'nav.plansSubscriptions', path: '/admin/offres/abonnements', icon: CreditCard },
      // « الوصول والحدود » : outils du مختبر, cahier et travaux, par palier.
      { labelKey: 'nav.accessLimits', path: '/admin/offres/acces', icon: SlidersHorizontal },
      // « التحدّي اليومي » : barème et défauts (DAILY_CHALLENGE.md).
      { labelKey: 'nav.dailyChallenge', path: '/admin/offres/defi-quotidien', icon: Flame },
    ],
  },
  {
    // L'ACCÈS PAYANT du produit algérien : des codes vendus en espèces —
    // liés ou non à une offre (master spec §17). Aucun paiement en ligne.
    labelKey: 'nav.access',
    icon: KeyRound,
    links: [
      { labelKey: 'nav.activationCodes', path: '/admin/codes-activation', icon: KeyRound, end: true },
      { labelKey: 'nav.activationBatches', path: '/admin/codes-activation/lots', icon: Package },
    ],
  },
  {
    // La LIBRAIRIE : livres papier vendus sans paiement en ligne — commandes,
    // livraison, encaissements, messages. docs/architecture/BOOKS_STORE.md.
    labelKey: 'nav.books',
    icon: Library,
    roles: BOOKS_ROLES,
    links: [
      // `badge` : le nombre de nouveautés depuis la dernière visite de CE compte (useBookAlerts).
      { labelKey: 'nav.booksOrders', path: '/admin/livres/commandes', icon: ShoppingBag, roles: BOOKS_ROLES, badge: 'book_order' },
      // La même liste (BOOKS_STORE.md §4) : en cours (ci-dessus), terminées (livrées, retournées,
      // annulées) et, à part, les seules lignes incomplètes — qui vivent AUSSI dans les deux autres.
      { labelKey: 'nav.booksEnded', path: '/admin/livres/terminees', icon: PackageCheck, roles: BOOKS_ROLES },
      // Une page par fin (owner, 2026-12-05) : livrées, annulées, retournées — la même liste, un filtre fixe.
      { labelKey: 'nav.booksDelivered', path: '/admin/livres/livrees', icon: CircleCheck, roles: BOOKS_ROLES },
      { labelKey: 'nav.booksCancelled', path: '/admin/livres/annulees', icon: CircleX, roles: BOOKS_ROLES },
      { labelKey: 'nav.booksReturned', path: '/admin/livres/retours', icon: Undo2, roles: BOOKS_ROLES, badge: 'returned' },
      { labelKey: 'nav.booksIncomplete', path: '/admin/livres/incompletes', icon: FilePen, roles: BOOKS_ROLES, badge: 'incomplete' },
      { labelKey: 'nav.booksCatalog', path: '/admin/livres', icon: Library, end: true, roles: BOOKS_ROLES },
      // « تحليل المبيعات » : par jour, par prix, par wilaya (BOOKS_STORE.md §6quinquies).
      // « البيع المباشر » : vendu ENSEMBLE hors du site ; « مبيعاتي الخاصة » : l'administrateur seul (pas de `roles`) — §6decies.
      { labelKey: 'nav.booksDirectSales', path: '/admin/livres/ventes-directes', icon: Store },
      { labelKey: 'nav.booksPersonalSales', path: '/admin/livres/mes-ventes', icon: Lock },
      { labelKey: 'nav.booksAnalysis', path: '/admin/livres/analyse', icon: BarChart3, roles: BOOKS_ROLES },
      // « الإعلانات » : la dépense Meta à côté des commandes (BOOKS_STORE.md §6sexies).
      { labelKey: 'nav.booksAds', path: '/admin/livres/publicites', icon: Megaphone, roles: BOOKS_ROLES },
      // « تكاليف الإعلانات » : le coût des annonces saisi à la main, dollars × prix du dollar (BOOKS_STORE.md §6duodecies).
      { labelKey: 'nav.booksAdCosts', path: '/admin/livres/cout-publicites', icon: BadgeDollarSign, roles: BOOKS_ROLES },
      // « المصاريف » : les dépenses du projet (impression, emballage…) et le coût de chaque livre.
      { labelKey: 'nav.booksExpenses', path: '/admin/livres/depenses', icon: Wallet, roles: BOOKS_ROLES },
      // « الحساب بيننا » : la part de chacun dans ce qui est vendu ensemble — l'administrateur seul (pas de `roles`).
      { labelKey: 'nav.booksAccount', path: '/admin/livres/compte-commun', icon: Scale },
      // « أسعار التوصيل » : le tarif du transporteur, alerte quand un prix change (BOOKS_STORE.md §2octies).
      { labelKey: 'nav.booksFees', path: '/admin/livres/tarifs', icon: Truck, roles: BOOKS_ROLES },
      { labelKey: 'nav.booksMessages', path: '/admin/livres/messages', icon: MessageSquare, roles: BOOKS_ROLES, badge: 'book_message' },
      // « مسؤولو المبيعات » : l'administrateur seul les crée.
      { labelKey: 'nav.booksManagers', path: '/admin/livres/gestionnaires', icon: UserCheck },
    ],
  },
  {
    labelKey: 'nav.account',
    icon: UserCog,
    roles: BOOKS_ROLES,
    links: [
      { labelKey: 'nav.accountProfile', path: '/admin/compte', icon: UserCog, end: true, roles: BOOKS_ROLES },
      { labelKey: 'nav.accountSecurity', path: '/admin/compte/securite', icon: UserCog, roles: BOOKS_ROLES },
    ],
  },
  {
    labelKey: 'nav.system',
    icon: ScrollText,
    links: [
      { labelKey: 'nav.activityLog', path: '/admin/systeme/journal', icon: ScrollText },
      { labelKey: 'nav.registryHealth', path: '/admin/systeme/coherence', icon: ScrollText },
      { labelKey: 'nav.contactMessages', path: '/admin/systeme/messages', icon: ScrollText },
    ],
  },
];

/** Tous les liens à plat — utile pour dériver un titre de page depuis l'URL. */
export const adminNavLinks = adminNavSections.flatMap((section) => section.links);

const visibleTo = (item, role) => (item.roles ?? ['admin']).includes(role);

/** Les sections que voit un rôle : l'administrateur tout, le gestionnaire de la librairie « الكتب » et son compte. */
export function adminNavSectionsFor(role) {
  return adminNavSections
    .filter((section) => visibleTo(section, role))
    .map((section) => ({ ...section, links: section.links.filter((link) => visibleTo(link, role)) }))
    .filter((section) => section.links.length > 0);
}

