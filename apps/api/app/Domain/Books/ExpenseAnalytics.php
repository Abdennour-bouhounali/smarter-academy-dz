<?php

namespace App\Domain\Books;

use App\Domain\Books\Ads\AdsAnalytics;
use App\Models\Book;
use App\Models\BookDirectSale;
use App\Models\BookExpense;
use App\Models\BookOrder;
use App\Models\MetaAdInsight;
use App\Models\MetaAdState;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * « المصاريف » : ce que le projet des livres a coûté, et le COÛT DE CHAQUE LIVRE. La réponse de
 * `GET /admin/book-expenses` — la SEULE source de ces règles (la page ne recalcule rien).
 *
 * Les commandes : `kind=order` passées dans la période (jours algériens → bornes UTC, comme
 * `SalesAnalytics::build`). Par livre : exemplaires, commandes et valeur des livres (prix ×
 * quantité, sans livraison) des commandes à l'issue `delivered` (`SalesAnalytics::outcome`) ;
 * `shippedParcels` = les commandes dont le colis est parti (`delivery_status` non NULL) ;
 * `avgPrice` = valeur ÷ exemplaires livrés.
 *
 * 1. Une dépense À L'UNITÉ (`unit`) est du STOCK : elle n'est imputée que pour les unités qui ont
 *    servi. Les dépenses `unit` dont `spent_on ≤ to` (TOUTES, pas seulement celles de la période :
 *    un tirage d'avant sert ces ventes) forment des groupes (livre, catégorie, `unit_of`) ; le prix
 *    moyen d'un groupe = Σ montants ÷ Σ quantités. Un livre est chargé, par (catégorie, `unit_of`),
 *    prix moyen × ses exemplaires livrés (`copy`) ou × ses colis partis (`parcel`) — avec SON groupe
 *    s'il existe, sinon le groupe global (livre NULL) de la même (catégorie, `unit_of`) ; jamais les
 *    deux. Lignes `copy` / `parcel`.
 * 2. Un MONTANT (`lump`) de la période est imputé en entier : avec un livre, à ce livre (`direct`,
 *    une ligne par catégorie) ; global, partagé entre les livres au prorata de leurs exemplaires
 *    livrés (`shared`, une ligne par catégorie). Aucun exemplaire livré dans la période : les
 *    montants globaux ne vont à aucun livre (ils restent dans `summary.cost`).
 * 3. La dépense META de la période, en دج (chaque jour à SON taux, `AdsAnalytics::dzd`), est un
 *    montant global : ligne `ads`, catégorie `meta_ads`. Lue automatiquement, jamais une ligne de
 *    `book_expenses`. Aucun taux : `spendDzd` null, rien n'est imputé.
 * 4. Par livre : `cost` = Σ lignes ; `costPerCopy` = cost ÷ exemplaires livrés ; `marginPerCopy` =
 *    avgPrice − costPerCopy ; `profit` = valeur livrée − cost ; `missingCopyCost` = le livre a des
 *    exemplaires livrés mais aucun groupe `copy` ne s'applique à lui (l'impression n'a jamais été
 *    saisie). Figure tout livre qui a une commande dans la période ou une ligne.
 * 5. `summary` : `spent` = Σ des dépenses de la période (les achats à l'unité EN ENTIER : l'argent
 *    sorti) ; `totalSpent` = spent + Meta en دج ; `cost` = Σ des coûts unitaires imputés + tous les
 *    montants de la période + Meta (il compte aussi un montant global qu'aucun livre n'a reçu) ;
 *    `costPerCopy`, `profit` comme par livre ; `stockValue` = Σ max(0, restant) × prix moyen.
 * 6. `stock` : une ligne par groupe, sur TOUTES les commandes passées jusqu'à la fin de `to`. `copy` :
 *    `used` = exemplaires livrés, `enRoute` = exemplaires des colis `shipped` / `in_transit` ;
 *    `parcel` : `used` = commandes dont le colis est parti, `enRoute` = 0. Le groupe d'un livre compte
 *    les commandes de ce livre ; un groupe global, celles des livres qui n'ont PAS de groupe à eux
 *    pour la même (catégorie, `unit_of`). `remaining` = acheté − utilisé − en route (négatif : des
 *    achats manquent — gardé tel quel) ; `value` = max(0, restant) × prix moyen.
 *
 * 7. LES TYPES DE VENTE (2026-12-03, BOOKS_STORE.md §6decies). Un exemplaire est « vendu » quand il est
 *    livré par une commande du site (`ads`), ou vendu hors du site (`BookDirectSale`) : ENSEMBLE
 *    (`shared`) ou par l'administrateur SEUL (`personal`). `$scope` choisit ce qui est compté :
 *    `together` = commandes + ventes `shared` ; `mine` = ventes `personal` ; `all` = tout. Dans tout
 *    ce qui précède, « exemplaires livrés » se lit « exemplaires vendus du périmètre » et la valeur
 *    livrée comprend ces ventes (`deliveredCopies`, `deliveredBooksRevenue` gardent leur nom).
 *    Les colis, les montants et Meta ne servent QUE les ventes ensemble (owner : « when i sell alone i
 *    use only my own capital ») : sous `mine` seul le stock par exemplaire est imputé ; un montant
 *    global se partage au prorata des exemplaires vendus ENSEMBLE.
 *    `$seesPersonal` = false (le gestionnaire) force `together` et retire les ventes `personal` de
 *    TOUT, stock compris (owner : « hidden completely ») ; pour l'administrateur le stock compte
 *    toujours toutes les ventes, quel que soit `$scope`. `byType` : exemplaires et valeur par type.
 *    La liste des dépenses, `spent`, `byCategory`, `byMonth`, `byPayer` ne dépendent pas de `$scope`.
 *
 * Les montants en دج sont des entiers arrondis À LA FIN ; `avgUnitPrice` à 2 décimales ; un ratio
 * dont le diviseur est 0 vaut null.
 */
class ExpenseAnalytics
{
    public const MAX_DAYS = 3660;

    public const SCOPE_ALL = 'all';

    public const SCOPE_TOGETHER = 'together';

    public const SCOPE_MINE = 'mine';

    public const SCOPES = [self::SCOPE_ALL, self::SCOPE_TOGETHER, self::SCOPE_MINE];

    /** Les deux côtés de « الحساب بيننا » : l'administrateur (`owner`), le gestionnaire (`seller`). */
    public const SIDE_OWNER = 'owner';

    public const SIDE_SELLER = 'seller';

    /** Le premier jour connu, pour `all` : première dépense, première commande, première dépense Meta. */
    public static function first(bool $seesPersonal = true): ?CarbonImmutable
    {
        $firstSale = BookDirectSale::query()->when(! $seesPersonal, fn ($q) => $q->where('scope', BookDirectSale::SCOPE_SHARED))->min('sold_on');
        $firstExpense = BookExpense::query()->min('spent_on');
        $firstOrder = BookOrder::query()->where('kind', BookOrder::KIND_ORDER)->min('created_at');
        $firstSpend = MetaAdInsight::query()->min('date');
        $day = fn ($v) => CarbonImmutable::createFromFormat('Y-m-d', substr((string) $v, 0, 10), SalesAnalytics::TZ)->startOfDay();

        return collect([
            $firstExpense ? $day($firstExpense) : null,
            $firstOrder ? CarbonImmutable::parse($firstOrder) : null,
            $firstSpend ? $day($firstSpend) : null,
            $firstSale ? $day($firstSale) : null,
        ])->filter()->min();
    }

    /**
     * Ce que `build` et `BookAccount` lisent en base pour une période et un périmètre (règle 7).
     *
     * @return array{start: CarbonImmutable, end: CarbonImmutable, fromDay: string, toDay: string, scope: string, books: Collection,
     *     titles: Collection, expenses: Collection, units: Collection, groups: array, periodOrders: Collection, sales: Collection,
     *     allOrders: Collection, stockSales: Collection, insights: Collection, rates: Collection, dzd: ?\Closure, together: bool}
     */
    public static function gather(CarbonImmutable $from, CarbonImmutable $to, string $scope, bool $seesPersonal): array
    {
        if (! $seesPersonal) {
            $scope = self::SCOPE_TOGETHER;
        }
        $start = $from->startOfDay();
        $end = $to->endOfDay();
        $fromDay = $start->toDateString();
        $toDay = $end->toDateString();
        $together = $scope !== self::SCOPE_MINE;

        $books = Book::query()->orderBy('sort_order')->orderBy('id')->get(['id', 'title']);
        $people = ['book:id,title', 'author:id,first_name,last_name,email,role', 'payer:id,first_name,last_name,email,role'];
        $expenses = BookExpense::query()->with($people)
            ->whereBetween('spent_on', [$fromDay, $toDay])->orderByDesc('spent_on')->orderByDesc('id')->get();
        $units = BookExpense::query()->with('payer:id,role')->where('kind', BookExpense::KIND_UNIT)->where('spent_on', '<=', $toDay)->get();

        $columns = ['id', 'book_id', 'quantity', 'unit_price', 'call_status', 'delivery_status', 'created_at'];
        $periodOrders = $together
            ? BookOrder::query()->where('kind', BookOrder::KIND_ORDER)->whereBetween('created_at', [$start->utc(), $end->utc()])->get($columns)
            : collect();
        $allOrders = BookOrder::query()->where('kind', BookOrder::KIND_ORDER)
            ->where('created_at', '<=', $end->utc())->get($columns);

        // Les ventes hors du site REÇUES (`sold` — une commande pas encore payée ne compte nulle part) : celles du périmètre (la période), et celles qui ont pris du stock (jusqu'à `to`).
        $saleScopes = match ($scope) {
            self::SCOPE_TOGETHER => [BookDirectSale::SCOPE_SHARED],
            self::SCOPE_MINE => [BookDirectSale::SCOPE_PERSONAL],
            default => [BookDirectSale::SCOPE_SHARED, BookDirectSale::SCOPE_PERSONAL],
        };
        $sales = BookDirectSale::query()->sold()->whereIn('scope', $saleScopes)->whereBetween('sold_on', [$fromDay, $toDay])->get();
        $stockSales = BookDirectSale::query()->sold()
            ->when(! $seesPersonal, fn ($q) => $q->where('scope', BookDirectSale::SCOPE_SHARED))
            ->where('sold_on', '<=', $toDay)->get();

        $rates = AdsAnalytics::rates();

        return [
            'start' => $start, 'end' => $end, 'fromDay' => $fromDay, 'toDay' => $toDay, 'scope' => $scope, 'together' => $together,
            'books' => $books, 'titles' => $books->pluck('title', 'id'), 'expenses' => $expenses, 'units' => $units,
            'groups' => self::groups($units), 'periodOrders' => $periodOrders, 'sales' => $sales, 'allOrders' => $allOrders,
            'stockSales' => $stockSales, 'insights' => MetaAdInsight::query()->whereBetween('date', [$fromDay, $toDay])->get(),
            'rates' => $rates, 'dzd' => AdsAnalytics::dzd($rates),
        ];
    }

    public static function build(CarbonImmutable $from, CarbonImmutable $to, bool $configured, string $scope = self::SCOPE_ALL, bool $seesPersonal = true): array
    {
        $g = self::gather($from, $to, $scope, $seesPersonal);
        ['start' => $start, 'fromDay' => $fromDay, 'toDay' => $toDay, 'books' => $books, 'titles' => $titles, 'expenses' => $expenses,
            'groups' => $groups, 'insights' => $insights, 'rates' => $rates, 'dzd' => $dzd, 'together' => $together] = $g;

        // Meta : la dépense de la période, en دج jour par jour.
        $adsDzd = $dzd === null ? null : (float) $insights->sum($dzd);
        $adsByMonth = $dzd === null ? collect() : $insights->groupBy(fn (MetaAdInsight $i) => $i->date->format('Y-m'))
            ->map(fn (Collection $rows) => (float) $rows->sum($dzd));

        $stats = self::bookStats($g['periodOrders'], $g['sales']);
        $totalCopies = array_sum(array_column($stats, 'deliveredCopies'));
        $totalTogether = array_sum(array_column($stats, 'togetherCopies'));
        $totalRevenue = array_sum(array_column($stats, 'deliveredBooksRevenue'));

        // Les montants et Meta ne servent que les ventes ensemble : sous `mine`, aucun n'est imputé.
        $lumps = $together ? $expenses->where('kind', BookExpense::KIND_LUMP) : collect();
        $chargedAds = $together ? $adsDzd : null;
        $directLumps = $lumps->whereNotNull('book_id')->groupBy('book_id');
        $globalLumps = $lumps->whereNull('book_id')->groupBy('category')->map(fn (Collection $rows) => (float) $rows->sum('amount'));

        // Le livre : ceux de la fiche, plus ceux d'une commande (un livre supprimé garde ses commandes).
        $candidates = $books->pluck('id')->merge(array_keys($stats))->merge($directLumps->keys())->map(fn ($id) => (int) $id)->unique()->values();
        $perBook = [];
        $chargedUnits = 0.0;
        foreach ($candidates as $bookId) {
            $s = $stats[$bookId] ?? self::emptyStats();
            $lines = [];
            $hasCopyGroup = false;
            foreach (self::pairs($groups) as [$category, $unitOf]) {
                $group = self::applicable($groups, $bookId, $category, $unitOf);
                if ($group === null) {
                    continue;
                }
                $hasCopyGroup = $hasCopyGroup || $unitOf === BookExpense::UNIT_COPY;
                $units = $unitOf === BookExpense::UNIT_COPY ? $s['deliveredCopies'] : $s['shippedParcels'];
                if ($units > 0) {
                    $amount = $group['avg'] * $units;
                    $chargedUnits += $amount;
                    $lines[] = ['category' => $category, 'basis' => $unitOf, 'amount' => $amount];
                }
            }
            foreach ($directLumps->get($bookId, collect())->groupBy('category') as $category => $rows) {
                $lines[] = ['category' => (string) $category, 'basis' => 'direct', 'amount' => (float) $rows->sum('amount')];
            }
            if ($totalTogether > 0 && $s['togetherCopies'] > 0) {
                $share = $s['togetherCopies'] / $totalTogether;
                foreach ($globalLumps as $category => $amount) {
                    $lines[] = ['category' => (string) $category, 'basis' => 'shared', 'amount' => $amount * $share];
                }
                if ($chargedAds !== null && $chargedAds > 0) {
                    $lines[] = ['category' => BookExpense::META_ADS, 'basis' => 'ads', 'amount' => $chargedAds * $share];
                }
            }
            if ($s['orders'] === 0 && $lines === []) {
                continue;
            }
            $cost = array_sum(array_column($lines, 'amount'));
            usort($lines, fn ($a, $b) => $b['amount'] <=> $a['amount']);
            $avgPrice = $s['deliveredCopies'] > 0 ? $s['deliveredBooksRevenue'] / $s['deliveredCopies'] : null;
            $costPerCopy = $s['deliveredCopies'] > 0 ? $cost / $s['deliveredCopies'] : null;
            $perBook[] = [
                'bookId' => $bookId,
                'title' => $titles[$bookId] ?? null,
                'deliveredCopies' => $s['deliveredCopies'],
                'deliveredOrders' => $s['deliveredOrders'],
                'shippedParcels' => $s['shippedParcels'],
                'deliveredBooksRevenue' => $s['deliveredBooksRevenue'],
                'avgPrice' => self::int($avgPrice),
                'lines' => array_map(fn ($l) => ['category' => $l['category'], 'basis' => $l['basis'], 'amount' => (int) round($l['amount'])], $lines),
                'cost' => (int) round($cost),
                'costPerCopy' => self::int($costPerCopy),
                'marginPerCopy' => $avgPrice === null ? null : (int) round($avgPrice - $costPerCopy),
                'profit' => (int) round($s['deliveredBooksRevenue'] - $cost),
                'missingCopyCost' => $s['deliveredCopies'] > 0 && ! $hasCopyGroup,
            ];
        }
        usort($perBook, fn ($a, $b) => [$b['deliveredBooksRevenue'], $b['cost'], $a['bookId']] <=> [$a['deliveredBooksRevenue'], $a['cost'], $b['bookId']]);

        $stock = self::stock($groups, $g['allOrders'], $g['stockSales'], $titles);
        $cost = $chargedUnits + (float) $lumps->sum('amount') + ($chargedAds ?? 0);
        $spent = (int) $expenses->sum('amount');
        $adsSpendDzd = $adsDzd === null ? null : (int) round($adsDzd);

        $state = MetaAdState::current();

        return [
            'from' => $fromDay,
            'to' => $toDay,
            'days' => (int) $start->diffInDays($to->startOfDay()) + 1,
            'scope' => $g['scope'],
            'books' => $books->map(fn (Book $b) => ['id' => $b->id, 'title' => $b->title])->all(),
            'categories' => self::categories(),
            'people' => self::people(),
            'expenses' => $expenses->map(fn (BookExpense $e) => self::expense($e))->all(),
            'ads' => [
                'configured' => $configured,
                'hasRate' => $rates->isNotEmpty(),
                'spend' => round($insights->sum('spend'), 2),
                'currency' => $state->currency ?? $insights->first()?->currency,
                'spendDzd' => $adsSpendDzd,
            ],
            'summary' => [
                'spent' => $spent,
                'adsSpendDzd' => $adsSpendDzd,
                'totalSpent' => $spent + ($adsSpendDzd ?? 0),
                'deliveredCopies' => $totalCopies,
                'deliveredBooksRevenue' => $totalRevenue,
                'cost' => (int) round($cost),
                'costPerCopy' => $totalCopies > 0 ? (int) round($cost / $totalCopies) : null,
                'profit' => (int) round($totalRevenue - $cost),
                'stockValue' => (int) round(array_sum(array_column($stock, 'rawValue'))),
            ],
            'byCategory' => self::byCategory($expenses, $adsSpendDzd),
            'byMonth' => self::byMonth($expenses, $adsByMonth, $start, $to->startOfDay()),
            'byPayer' => self::byPayer($expenses),
            'byType' => SaleTypes::build($from, $to, null, $seesPersonal),
            'perBook' => $perBook,
            'stock' => array_map(function (array $row) {
                unset($row['rawValue']);

                return $row;
            }, $stock),
        ];
    }

    /** Une dépense telle que la page la lit (aussi la réponse de POST / PUT). */
    public static function expense(BookExpense $e): array
    {
        $e->loadMissing(['book:id,title', 'author:id,first_name,last_name,email,role', 'payer:id,first_name,last_name,email,role']);

        return [
            'id' => $e->id,
            'date' => $e->spent_on->toDateString(),
            'category' => $e->category,
            'bookId' => $e->book_id,
            'bookTitle' => $e->book?->title,
            'label' => $e->label,
            'kind' => $e->kind,
            'unitOf' => $e->unit_of,
            'unitPrice' => $e->unit_price === null ? null : round($e->unit_price, 2),
            'quantity' => $e->quantity,
            'amount' => $e->amount,
            'by' => $e->author ? self::name($e->author) : null,
            'paidBy' => $e->payer ? self::person($e->payer) : null,
            'createdAt' => $e->created_at,
        ];
    }

    /** Le nom affiché d'un compte : prénom et nom, sinon l'adresse. */
    public static function name(User $u): string
    {
        return trim(($u->first_name ?? '').' '.($u->last_name ?? '')) ?: (string) $u->email;
    }

    /** Le côté d'un compte dans « الحساب بيننا » : le gestionnaire est le vendeur, tout autre (ou personne) le propriétaire. */
    public static function side(?User $u): string
    {
        return $u?->role === User::ROLE_BOOK_MANAGER ? self::SIDE_SELLER : self::SIDE_OWNER;
    }

    /** @return array{id: int, name: string, side: string} */
    public static function person(User $u): array
    {
        return ['id' => $u->id, 'name' => self::name($u), 'side' => self::side($u)];
    }

    /** Ceux qui peuvent payer une dépense ou encaisser une vente : les comptes de la porte `books`, l'administrateur d'abord. */
    public static function people(): array
    {
        return User::query()->whereIn('role', [User::ROLE_ADMIN, User::ROLE_BOOK_MANAGER])
            ->orderByRaw('role = ? desc', [User::ROLE_ADMIN])->orderBy('id')
            ->get(['id', 'first_name', 'last_name', 'email', 'role'])->map(fn (User $u) => self::person($u))->all();
    }

    /** Les dépenses de la période par payeur (le plus gros d'abord) ; `paidBy` null = un compte supprimé. */
    private static function byPayer(Collection $expenses): array
    {
        $rows = $expenses->groupBy(fn (BookExpense $e) => $e->paid_by ?? 0)->map(fn (Collection $rows) => [
            'paidBy' => $rows->first()->payer ? self::person($rows->first()->payer) : null,
            'amount' => (int) $rows->sum('amount'),
            'count' => $rows->count(),
        ])->values()->all();
        usort($rows, fn ($a, $b) => $b['amount'] <=> $a['amount']);

        return $rows;
    }

    /** Les 7 catégories proposées, dans leur ordre, puis les catégories libres déjà utilisées (triées). */
    public static function categories(): array
    {
        $custom = BookExpense::query()->distinct()->pluck('category')
            ->reject(fn ($c) => in_array($c, BookExpense::CATEGORIES, true))->sort()->values()->all();

        return [...BookExpense::CATEGORIES, ...$custom];
    }

    /**
     * Les groupes de stock, par clé `livre|catégorie|unit_of` (livre vide = global).
     *
     * @return array<string, array{bookId: ?int, category: string, unitOf: string, bought: int, amount: int, avg: float, paid: array{owner: int, seller: int}}>
     */
    private static function groups(Collection $units): array
    {
        $out = [];
        foreach ($units as $e) {
            $key = self::key($e->book_id, $e->category, $e->unit_of);
            $out[$key] ??= ['bookId' => $e->book_id, 'category' => $e->category, 'unitOf' => $e->unit_of, 'bought' => 0, 'amount' => 0, 'avg' => 0.0,
                'paid' => [self::SIDE_OWNER => 0, self::SIDE_SELLER => 0]];
            $out[$key]['bought'] += (int) $e->quantity;
            $out[$key]['amount'] += (int) $e->amount;
            // Qui a payé ce stock : sert au capital de « الحساب بيننا » (BookAccount).
            $out[$key]['paid'][self::side($e->payer)] += (int) $e->amount;
        }
        foreach ($out as &$g) {
            $g['avg'] = $g['bought'] > 0 ? $g['amount'] / $g['bought'] : 0.0;
        }

        return $out;
    }

    private static function key(?int $bookId, string $category, string $unitOf): string
    {
        return ($bookId ?? '').'|'.$category.'|'.$unitOf;
    }

    /** Les couples (catégorie, unit_of) qui ont au moins un groupe. */
    public static function pairs(array $groups): array
    {
        $pairs = [];
        foreach ($groups as $g) {
            $pairs[$g['category'].'|'.$g['unitOf']] = [$g['category'], $g['unitOf']];
        }

        return array_values($pairs);
    }

    /** Le groupe qui s'applique à un livre : le sien, sinon le global ; null s'il n'y en a aucun. */
    public static function applicable(array $groups, int $bookId, string $category, string $unitOf): ?array
    {
        return $groups[self::key($bookId, $category, $unitOf)] ?? $groups[self::key(null, $category, $unitOf)] ?? null;
    }

    /**
     * Par livre, les ventes du périmètre : les commandes du site, puis les ventes hors du site (payées le jour même :
     * elles comptent comme livrées). `togetherCopies` : les exemplaires vendus ENSEMBLE, la base du partage d'un montant global.
     *
     * @return array<int, array{orders:int, deliveredCopies:int, deliveredOrders:int, shippedParcels:int, deliveredBooksRevenue:int, togetherCopies:int}>
     */
    public static function bookStats(Collection $orders, Collection $sales): array
    {
        $out = [];
        foreach ($orders as $o) {
            $id = (int) $o->book_id;
            $out[$id] ??= self::emptyStats();
            $out[$id]['orders']++;
            if ($o->delivery_status !== null) {
                $out[$id]['shippedParcels']++;
            }
            if (SalesAnalytics::outcome($o) === 'delivered') {
                $out[$id]['deliveredOrders']++;
                $out[$id]['deliveredCopies'] += $o->quantity;
                $out[$id]['togetherCopies'] += $o->quantity;
                $out[$id]['deliveredBooksRevenue'] += $o->subtotal();
            }
        }
        foreach ($sales as $sale) {
            $id = (int) $sale->book_id;
            $out[$id] ??= self::emptyStats();
            $out[$id]['orders']++;
            $out[$id]['deliveredCopies'] += $sale->quantity;
            $out[$id]['deliveredBooksRevenue'] += $sale->amount();
            if ($sale->scope === BookDirectSale::SCOPE_SHARED) {
                $out[$id]['togetherCopies'] += $sale->quantity;
            }
        }

        return $out;
    }

    public static function emptyStats(): array
    {
        return ['orders' => 0, 'deliveredCopies' => 0, 'deliveredOrders' => 0, 'shippedParcels' => 0, 'deliveredBooksRevenue' => 0, 'togetherCopies' => 0];
    }

    /** Une ligne par groupe de stock (règle 6) ; `rawValue` (non arrondie) sert à `stockValue` puis est retirée. */
    private static function stock(array $groups, Collection $orders, Collection $sales, Collection $titles): array
    {
        // Les livres qui ont LEUR groupe, par (catégorie, unit_of) : un groupe global ne compte pas leurs commandes.
        $own = [];
        foreach ($groups as $g) {
            if ($g['bookId'] !== null) {
                $own[$g['category'].'|'.$g['unitOf']][] = (int) $g['bookId'];
            }
        }

        $rows = [];
        foreach ($groups as $g) {
            $pair = $g['category'].'|'.$g['unitOf'];
            $served = $g['bookId'] !== null
                ? $orders->filter(fn (BookOrder $o) => (int) $o->book_id === (int) $g['bookId'])
                : $orders->reject(fn (BookOrder $o) => in_array((int) $o->book_id, $own[$pair] ?? [], true));
            if ($g['unitOf'] === BookExpense::UNIT_COPY) {
                // Les ventes hors du site ont pris des exemplaires du même stock.
                $soldDirect = $g['bookId'] !== null
                    ? $sales->filter(fn (BookDirectSale $x) => (int) $x->book_id === (int) $g['bookId'])
                    : $sales->reject(fn (BookDirectSale $x) => in_array((int) $x->book_id, $own[$pair] ?? [], true));
                $used = (int) $served->filter(fn (BookOrder $o) => SalesAnalytics::outcome($o) === 'delivered')->sum('quantity') + (int) $soldDirect->sum('quantity');
                $enRoute = (int) $served->filter(fn (BookOrder $o) => in_array($o->delivery_status, [BookOrder::SHIPPED, BookOrder::IN_TRANSIT], true))->sum('quantity');
            } else {
                $used = $served->filter(fn (BookOrder $o) => $o->delivery_status !== null)->count();
                $enRoute = 0;
            }
            $remaining = $g['bought'] - $used - $enRoute;
            $value = max(0, $remaining) * $g['avg'];
            $rows[] = [
                'bookId' => $g['bookId'],
                'bookTitle' => $g['bookId'] !== null ? ($titles[$g['bookId']] ?? null) : null,
                'category' => $g['category'],
                'unitOf' => $g['unitOf'],
                'bought' => $g['bought'],
                'amount' => $g['amount'],
                'avgUnitPrice' => round($g['avg'], 2),
                'used' => $used,
                'enRoute' => $enRoute,
                'remaining' => $remaining,
                'value' => (int) round($value),
                'rawValue' => $value,
            ];
        }
        usort($rows, fn ($a, $b) => [$a['category'], $a['unitOf'], $a['bookId'] ?? 0] <=> [$b['category'], $b['unitOf'], $b['bookId'] ?? 0]);

        return $rows;
    }

    private static function byCategory(Collection $expenses, ?int $adsSpendDzd): array
    {
        $rows = $expenses->groupBy('category')->map(fn (Collection $rows, $category) => [
            'category' => (string) $category,
            'amount' => (int) $rows->sum('amount'),
            'count' => $rows->count(),
            'auto' => false,
        ])->values()->all();
        if ($adsSpendDzd !== null && $adsSpendDzd > 0) {
            $rows[] = ['category' => BookExpense::META_ADS, 'amount' => $adsSpendDzd, 'count' => 0, 'auto' => true];
        }
        usort($rows, fn ($a, $b) => $b['amount'] <=> $a['amount']);

        return $rows;
    }

    /** Chaque mois de la période qui a une dépense saisie ou une dépense Meta (en دج), du plus ancien au plus récent. */
    private static function byMonth(Collection $expenses, Collection $adsByMonth, CarbonImmutable $from, CarbonImmutable $to): array
    {
        $amounts = $expenses->groupBy(fn (BookExpense $e) => $e->spent_on->format('Y-m'))->map(fn (Collection $rows) => (int) $rows->sum('amount'));
        $out = [];
        for ($m = $from->startOfMonth(); $m->lessThanOrEqualTo($to); $m = $m->addMonthNoOverflow()) {
            $key = $m->format('Y-m');
            $amount = $amounts->get($key, 0);
            $ads = (int) round($adsByMonth->get($key, 0));
            if ($amount > 0 || $ads > 0) {
                $out[] = ['month' => $key, 'amount' => $amount, 'ads' => $ads];
            }
        }

        return $out;
    }

    private static function int(?float $v): ?int
    {
        return $v === null ? null : (int) round($v);
    }
}
