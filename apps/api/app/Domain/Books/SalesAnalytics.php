<?php

namespace App\Domain\Books;

use App\Models\Book;
use App\Models\BookOrder;
use App\Models\BookPageEvent;
use App\Models\BookPrice;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * « تحليل المبيعات » — les chiffres qui aident à DÉCIDER (owner, 2026-12-02) : quel prix, quelles
 * wilayas, quels jours et quelles heures, quel mode de livraison, quelle offre de quantité.
 * Voir docs/architecture/BOOKS_STORE.md §6quinquies.
 *
 * - Une COMMANDE (`kind=order`) est comptée au jour où elle a été passée ; une ligne incomplète
 *   (formulaire commencé, jamais envoyé) n'entre que dans les « formulaires commencés ».
 * - Jours et heures sont ceux de l'Algérie (Africa/Algiers), l'application stocke en UTC.
 * - L'issue d'une commande : livrée, retournée, annulée (à l'appel, sans colis), sinon en cours.
 *   Le taux de réussite = livrées / (livrées + retournées + annulées) : il ne mesure que les
 *   commandes dont l'issue est connue.
 * - Le prix : celui FIGÉ sur la commande (`unit_price`) ; les jours passés à ce prix viennent de
 *   l'historique `book_prices`, coupés à la période et à maintenant. Comparer des prix, c'est
 *   comparer des commandes PAR JOUR, jamais des totaux (les périodes n'ont pas la même durée).
 */
class SalesAnalytics
{
    public const TZ = 'Africa/Algiers';

    /**
     * La période demandée en jours algériens : `to` (défaut aujourd'hui), `from` (défaut 30 jours),
     * `all` part de `$first` ; jamais à l'envers, jamais plus de `$maxDays` jours.
     *
     * @return array{0: CarbonImmutable, 1: CarbonImmutable}
     */
    public static function period(?string $from, ?string $to, bool $all, ?CarbonImmutable $first, int $maxDays): array
    {
        $today = CarbonImmutable::now(self::TZ)->startOfDay();
        $to = $to !== null ? CarbonImmutable::createFromFormat('Y-m-d', $to, self::TZ)->startOfDay() : $today;
        if ($all) {
            $from = $first ? $first->setTimezone(self::TZ)->startOfDay() : $to;
        } else {
            $from = $from !== null ? CarbonImmutable::createFromFormat('Y-m-d', $from, self::TZ)->startOfDay() : $to->subDays(29);
        }
        if ($from->greaterThan($to)) {
            $from = $to;
        }
        if ($from->diffInDays($to) >= $maxDays) {
            $from = $to->subDays($maxDays - 1);
        }

        return [$from, $to];
    }

    public static function build(?int $bookId, CarbonImmutable $from, CarbonImmutable $to): array
    {
        // [from, to] en jours algériens → bornes UTC.
        $start = $from->startOfDay();
        $end = $to->endOfDay();
        $now = CarbonImmutable::now(self::TZ);
        $exposureEnd = $end->lessThan($now) ? $end : $now;

        $rows = BookOrder::query()
            ->when($bookId, fn ($q) => $q->where('book_id', $bookId))
            ->whereBetween('created_at', [$start->utc(), $end->utc()])
            ->get(['id', 'kind', 'book_id', 'wilaya', 'wilaya_id', 'quantity', 'unit_price', 'delivery_fee', 'delivery_mode', 'call_status', 'delivery_status', 'created_at']);

        $orders = $rows->where('kind', BookOrder::KIND_ORDER)->values();
        $drafts = $rows->where('kind', BookOrder::KIND_INCOMPLETE)->values();
        $days = max(1, (int) ceil($start->diffInSeconds($exposureEnd->greaterThan($start) ? $exposureEnd : $start) / 86400));

        return [
            'from' => $start->toDateString(),
            'to' => $end->toDateString(),
            'days' => $days,
            'summary' => self::summary($orders, $drafts, $days),
            'daily' => self::daily($orders, $drafts, $start, $end),
            'prices' => self::prices($orders, $drafts, $bookId, $start, $exposureEnd),
            'priceChanges' => self::priceChanges($bookId, $start, $end),
            'wilayas' => self::wilayas($orders, $drafts),
            'weekdays' => self::weekdays($orders, $start, $exposureEnd),
            'hours' => self::hours($orders),
            'modes' => self::modes($orders),
            'quantities' => self::quantities($orders),
            'funnel' => self::funnel($orders, $drafts, BookPageEvent::totals($start->toDateString(), $end->toDateString(), $bookId)),
            // Le premier jour où notre site a compté les étapes d'avant le téléphone (§6septies), ou null.
            'funnelSince' => BookPageEvent::since(),
            'calls' => self::calls($orders),
        ];
    }

    /** L'issue d'une commande : delivered | returned | cancelled | pending. */
    public static function outcome(BookOrder $o): string
    {
        if ($o->delivery_status === BookOrder::DELIVERED) {
            return 'delivered';
        }
        if ($o->delivery_status === BookOrder::RETURNED) {
            return 'returned';
        }
        if ($o->call_status === BookOrder::CALL_CANCELLED && $o->delivery_status === null) {
            return 'cancelled';
        }

        return 'pending';
    }

    /** Les compteurs communs d'un groupe de commandes (aussi lus par AdsAnalytics, §6sexies). */
    public static function tally(Collection $orders): array
    {
        $t = ['orders' => $orders->count(), 'copies' => 0, 'delivered' => 0, 'returned' => 0, 'cancelled' => 0, 'pending' => 0,
            'shipped' => 0, 'deliveredCopies' => 0, 'deliveredBooksRevenue' => 0, 'deliveredRevenue' => 0, 'liveBooksRevenue' => 0];
        foreach ($orders as $o) {
            $t['copies'] += $o->quantity;
            $outcome = self::outcome($o);
            $t[$outcome]++;
            if ($o->delivery_status !== null) {
                $t['shipped']++;
            }
            if ($outcome === 'delivered') {
                $t['deliveredCopies'] += $o->quantity;
                $t['deliveredBooksRevenue'] += $o->subtotal();
                $t['deliveredRevenue'] += $o->total();
            }
            if ($outcome !== 'returned' && $outcome !== 'cancelled') {
                $t['liveBooksRevenue'] += $o->subtotal();
            }
        }
        $decided = $t['delivered'] + $t['returned'] + $t['cancelled'];
        $t['decided'] = $decided;
        $t['successRate'] = $decided > 0 ? round($t['delivered'] / $decided, 4) : null;
        $t['returnRate'] = ($t['delivered'] + $t['returned']) > 0 ? round($t['returned'] / ($t['delivered'] + $t['returned']), 4) : null;
        $t['cancelRate'] = $t['orders'] > 0 ? round($t['cancelled'] / $t['orders'], 4) : null;

        return $t;
    }

    private static function conversion(int $orders, int $drafts): ?float
    {
        return ($orders + $drafts) > 0 ? round($orders / ($orders + $drafts), 4) : null;
    }

    private static function summary(Collection $orders, Collection $drafts, int $days): array
    {
        $t = self::tally($orders);

        return $t + [
            'drafts' => $drafts->count(),
            'formConversion' => self::conversion($t['orders'], $drafts->count()),
            'ordersPerDay' => round($t['orders'] / $days, 2),
            'copiesPerOrder' => $t['orders'] > 0 ? round($t['copies'] / $t['orders'], 2) : null,
            // Le prix moyen réellement demandé par livre (pondéré par les exemplaires).
            'avgUnitPrice' => $t['copies'] > 0 ? (int) round($orders->sum(fn ($o) => $o->unit_price * $o->quantity) / $t['copies']) : null,
        ];
    }

    private static function local(BookOrder $o): CarbonImmutable
    {
        return CarbonImmutable::parse($o->created_at)->setTimezone(self::TZ);
    }

    private static function daily(Collection $orders, Collection $drafts, CarbonImmutable $start, CarbonImmutable $end): array
    {
        $out = [];
        for ($d = $start; $d->lessThanOrEqualTo($end); $d = $d->addDay()) {
            $out[$d->toDateString()] = ['date' => $d->toDateString(), 'orders' => 0, 'copies' => 0, 'delivered' => 0, 'returned' => 0, 'cancelled' => 0, 'drafts' => 0, 'booksRevenue' => 0];
        }
        foreach ($orders as $o) {
            $key = self::local($o)->toDateString();
            if (! isset($out[$key])) {
                continue;
            }
            $out[$key]['orders']++;
            $out[$key]['copies'] += $o->quantity;
            $out[$key]['booksRevenue'] += $o->subtotal();
            $outcome = self::outcome($o);
            if ($outcome !== 'pending') {
                $out[$key][$outcome]++;
            }
        }
        foreach ($drafts as $o) {
            $key = self::local($o)->toDateString();
            if (isset($out[$key])) {
                $out[$key]['drafts']++;
            }
        }

        return array_values($out);
    }

    /**
     * Une ligne par (livre, prix) : combien de jours il a été en vente à ce prix dans la période,
     * et ce qu'il a donné PAR JOUR. C'est la ligne qui répond à « à 1000 on vend combien, à 1200 ? ».
     */
    private static function prices(Collection $orders, Collection $drafts, ?int $bookId, CarbonImmutable $start, CarbonImmutable $end): array
    {
        $books = Book::query()->when($bookId, fn ($q) => $q->whereKey($bookId))->get(['id', 'title', 'price'])->keyBy('id');
        $history = BookPrice::query()->whereIn('book_id', $books->keys())->orderBy('effective_from')->orderBy('id')->get()->groupBy('book_id');

        // Jours d'exposition par livre et par prix.
        $exposure = [];
        foreach ($history as $id => $steps) {
            $steps = $steps->values();
            foreach ($steps as $i => $step) {
                $a = CarbonImmutable::parse($step->effective_from)->setTimezone(self::TZ);
                $b = isset($steps[$i + 1]) ? CarbonImmutable::parse($steps[$i + 1]->effective_from)->setTimezone(self::TZ) : $end;
                $a = $a->greaterThan($start) ? $a : $start;
                $b = $b->lessThan($end) ? $b : $end;
                if ($b->greaterThan($a)) {
                    $key = $id.'|'.$step->price;
                    $exposure[$key] = ($exposure[$key] ?? 0) + $a->diffInSeconds($b) / 86400;
                }
            }
        }

        $groups = $orders->groupBy(fn ($o) => $o->book_id.'|'.$o->unit_price);
        $draftGroups = $drafts->groupBy(fn ($o) => $o->book_id.'|'.$o->unit_price);
        $keys = collect(array_keys($exposure))->merge($groups->keys())->unique();

        $out = [];
        foreach ($keys as $key) {
            [$id, $price] = array_map('intval', explode('|', $key));
            if (! $books->has($id)) {
                continue;
            }
            $group = $groups->get($key, collect());
            $draftCount = $draftGroups->get($key, collect())->count();
            $days = $exposure[$key] ?? null;
            // Un prix sans historique (ne devrait pas arriver) : du premier au dernier jour de ses commandes.
            if ($days === null && $group->isNotEmpty()) {
                $dates = $group->map(fn ($o) => self::local($o)->startOfDay());
                $days = $dates->min()->diffInDays($dates->max()) + 1;
            }
            $days = max(round((float) $days, 2), 0.01);
            $t = self::tally($group);
            $out[] = $t + [
                'bookId' => $id,
                'bookTitle' => $books[$id]->title,
                'price' => $price,
                'current' => $books[$id]->price === $price,
                'days' => $days,
                'drafts' => $draftCount,
                'formConversion' => self::conversion($t['orders'], $draftCount),
                'ordersPerDay' => round($t['orders'] / $days, 2),
                'copiesPerDay' => round($t['copies'] / $days, 2),
                // Ce que ce prix rapporte en livres par jour, en tenant compte de ce qui n'arrive pas :
                // les exemplaires commandés par jour × prix × taux de réussite (connu, sinon 1).
                'expectedBooksRevenuePerDay' => (int) round($t['copies'] / $days * $price * ($t['successRate'] ?? 1)),
                'deliveredBooksRevenuePerDay' => (int) round($t['deliveredBooksRevenue'] / $days),
            ];
        }
        usort($out, fn ($a, $b) => [$a['bookId'], $a['price']] <=> [$b['bookId'], $b['price']]);

        return $out;
    }

    /** Les changements de prix DANS la période (repères verticaux du graphique par jour). */
    private static function priceChanges(?int $bookId, CarbonImmutable $start, CarbonImmutable $end): array
    {
        return BookPrice::query()->with('book:id,title')
            ->when($bookId, fn ($q) => $q->where('book_id', $bookId))
            ->whereBetween('effective_from', [$start->utc(), $end->utc()])
            ->orderBy('effective_from')->get()
            ->map(fn (BookPrice $p) => [
                'date' => CarbonImmutable::parse($p->effective_from)->setTimezone(self::TZ)->toDateString(),
                'price' => $p->price,
                'bookTitle' => $p->book?->title,
            ])->values()->all();
    }

    private static function wilayas(Collection $orders, Collection $drafts): array
    {
        $total = max(1, $orders->count());
        $draftsBy = $drafts->groupBy(fn ($o) => $o->wilaya ?? '');
        $out = [];
        foreach ($orders->groupBy(fn ($o) => $o->wilaya ?? '') as $label => $group) {
            $t = self::tally($group);
            $fees = $group->pluck('delivery_fee')->filter(fn ($f) => $f !== null);
            $out[] = $t + [
                'wilaya' => $label === '' ? null : $label,
                'id' => $group->first()->wilaya_id,
                'share' => round($t['orders'] / $total, 4),
                'home' => $group->where('delivery_mode', 'home')->count(),
                'desk' => $group->where('delivery_mode', 'desk')->count(),
                'avgDeliveryFee' => $fees->isNotEmpty() ? (int) round($fees->avg()) : null,
                'drafts' => $draftsBy->get($label, collect())->count(),
            ];
        }
        usort($out, fn ($a, $b) => [$b['orders'], $b['deliveredBooksRevenue']] <=> [$a['orders'], $a['deliveredBooksRevenue']]);

        return $out;
    }

    /** Par jour de la semaine (0 = dimanche … 6 = samedi) : total et MOYENNE par jour de ce type. */
    private static function weekdays(Collection $orders, CarbonImmutable $start, CarbonImmutable $end): array
    {
        $occurrences = array_fill(0, 7, 0);
        for ($d = $start; $d->lessThanOrEqualTo($end); $d = $d->addDay()) {
            $occurrences[$d->dayOfWeek]++;
        }
        $counts = array_fill(0, 7, 0);
        foreach ($orders as $o) {
            $counts[self::local($o)->dayOfWeek]++;
        }

        return array_map(fn ($day) => [
            'day' => $day,
            'orders' => $counts[$day],
            'avgPerDay' => $occurrences[$day] > 0 ? round($counts[$day] / $occurrences[$day], 2) : 0,
        ], range(0, 6));
    }

    private static function hours(Collection $orders): array
    {
        $counts = array_fill(0, 24, 0);
        foreach ($orders as $o) {
            $counts[self::local($o)->hour]++;
        }

        return array_map(fn ($h) => ['hour' => $h, 'orders' => $counts[$h]], range(0, 23));
    }

    private static function modes(Collection $orders): array
    {
        $out = [];
        foreach ($orders->groupBy(fn ($o) => $o->delivery_mode ?? 'unknown') as $mode => $group) {
            $out[] = ['mode' => $mode] + self::tally($group);
        }
        usort($out, fn ($a, $b) => $b['orders'] <=> $a['orders']);

        return $out;
    }

    /** Combien d'exemplaires par commande : 1, 2, 3, 4 et plus. */
    private static function quantities(Collection $orders): array
    {
        $buckets = ['1' => 0, '2' => 0, '3' => 0, '4+' => 0];
        foreach ($orders as $o) {
            $buckets[$o->quantity >= 4 ? '4+' : (string) $o->quantity]++;
        }

        return array_map(fn ($k) => ['quantity' => (string) $k, 'orders' => $buckets[$k]], array_keys($buckets));
    }

    /**
     * De la page ouverte au livre livré. Les trois premières étapes sont les compteurs de la page
     * (`BookPageEvent`, toutes sources, §6septies) ; `started` = commandes + incomplètes, c.-à-d. « a
     * tapé un téléphone valide » (une ligne incomplète n'existe pas sans lui).
     *
     * @param  array<string, int>  $page
     */
    private static function funnel(Collection $orders, Collection $drafts, array $page): array
    {
        $confirmed = $orders->filter(fn ($o) => $o->call_status === BookOrder::CALL_CONFIRMED || $o->delivery_status !== null)->count();
        $shipped = $orders->filter(fn ($o) => $o->delivery_status !== null)->count();
        $delivered = $orders->where('delivery_status', BookOrder::DELIVERED)->count();

        return [
            ['step' => 'view', 'count' => $page['view']],
            ['step' => 'form_seen', 'count' => $page['formSeen']],
            ['step' => 'form_touched', 'count' => $page['formTouched']],
            ['step' => 'started', 'count' => $orders->count() + $drafts->count()],
            ['step' => 'ordered', 'count' => $orders->count()],
            ['step' => 'confirmed', 'count' => $confirmed],
            ['step' => 'shipped', 'count' => $shipped],
            ['step' => 'delivered', 'count' => $delivered],
        ];
    }

    /** Où en est l'appel de confirmation (opérationnel : les « pas de réponse » à rappeler). */
    private static function calls(Collection $orders): array
    {
        $out = array_fill_keys(BookOrder::CALL_STATUSES, 0);
        foreach ($orders as $o) {
            $out[$o->call_status] = ($out[$o->call_status] ?? 0) + 1;
        }

        return $out;
    }
}
