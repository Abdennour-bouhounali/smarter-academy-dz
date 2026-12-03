<?php

namespace App\Domain\Books;

use App\Models\BookDirectSale;
use App\Models\BookOrder;
use Carbon\CarbonImmutable;

/**
 * « حسب نوع البيع » (BOOKS_STORE.md §6decies) : les exemplaires VENDUS et leur valeur (sans livraison), par type —
 * `ads` : les commandes du site LIVRÉES (passées dans la période) ; `direct` : vendu ensemble hors du site ;
 * `personal` : vendu par l'administrateur seul. La ligne `personal` n'existe PAS pour le gestionnaire.
 */
class SaleTypes
{
    public const ADS = 'ads';

    public const DIRECT = 'direct';

    public const PERSONAL = 'personal';

    /** @return list<array{type: string, sales: int, copies: int, revenue: int}> */
    public static function build(CarbonImmutable $from, CarbonImmutable $to, ?int $bookId, bool $seesPersonal): array
    {
        $start = $from->startOfDay();
        $end = $to->endOfDay();
        $orders = BookOrder::query()->where('kind', BookOrder::KIND_ORDER)
            ->when($bookId, fn ($q) => $q->where('book_id', $bookId))
            ->whereBetween('created_at', [$start->utc(), $end->utc()])
            ->get(['id', 'book_id', 'quantity', 'unit_price', 'call_status', 'delivery_status']);
        $tally = SalesAnalytics::tally($orders);
        $rows = [['type' => self::ADS, 'sales' => $tally['delivered'], 'copies' => $tally['deliveredCopies'], 'revenue' => $tally['deliveredBooksRevenue']]];

        $sales = BookDirectSale::query()->sold()->when($bookId, fn ($q) => $q->where('book_id', $bookId))
            ->when(! $seesPersonal, fn ($q) => $q->where('scope', BookDirectSale::SCOPE_SHARED))
            ->whereBetween('sold_on', [$start->toDateString(), $end->toDateString()])->get()->groupBy('scope');
        $types = [self::DIRECT => BookDirectSale::SCOPE_SHARED];
        if ($seesPersonal) {
            $types[self::PERSONAL] = BookDirectSale::SCOPE_PERSONAL;
        }
        foreach ($types as $type => $scope) {
            $of = $sales->get($scope, collect());
            $rows[] = [
                'type' => $type,
                'sales' => $of->count(),
                'copies' => (int) $of->sum('quantity'),
                'revenue' => (int) $of->sum(fn (BookDirectSale $s) => $s->amount()),
            ];
        }

        return $rows;
    }
}
