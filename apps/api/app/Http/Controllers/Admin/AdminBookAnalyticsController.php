<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Books\SalesAnalytics;
use App\Domain\Books\SaleTypes;
use App\Http\Controllers\Controller;
use App\Models\BookDirectSale;
use App\Models\BookOrder;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;

/**
 * « تحليل المبيعات » : une réponse, tous les chiffres d'une période (BOOKS_STORE.md §6quinquies).
 * `from` / `to` sont des jours algériens (YYYY-MM-DD) ; sans eux, les 30 derniers jours ;
 * `all=1` part de la première ligne enregistrée. Lecture seule.
 */
class AdminBookAnalyticsController extends Controller
{
    /** Au-delà, la série par jour n'a plus de sens à l'écran. */
    private const MAX_DAYS = 731;

    public function show(Request $request)
    {
        $data = $request->validate([
            'bookId' => 'nullable|integer|exists:books,id',
            'from' => 'nullable|date_format:Y-m-d',
            'to' => 'nullable|date_format:Y-m-d',
            'all' => 'nullable|boolean',
        ]);
        $bookId = isset($data['bookId']) ? (int) $data['bookId'] : null;
        $first = ! empty($data['all'])
            ? BookOrder::query()->when($bookId, fn ($q) => $q->where('book_id', $bookId))->min('created_at')
            : null;
        // « منذ البداية » part aussi de la première vente hors du site que CE compte peut lire (§6decies).
        $seesPersonal = (bool) $request->user()?->isAdmin();
        if (! empty($data['all'])) {
            $firstSale = BookDirectSale::query()->sold()->when($bookId, fn ($q) => $q->where('book_id', $bookId))
                ->when(! $seesPersonal, fn ($q) => $q->where('scope', BookDirectSale::SCOPE_SHARED))->min('sold_on');
            $firstSaleAt = $firstSale ? CarbonImmutable::createFromFormat('Y-m-d', substr((string) $firstSale, 0, 10), SalesAnalytics::TZ)->startOfDay() : null;
            if ($firstSaleAt && (! $first || $firstSaleAt->lessThan(CarbonImmutable::parse($first)))) {
                $first = $firstSaleAt->toIso8601String();
            }
        }
        [$from, $to] = SalesAnalytics::period($data['from'] ?? null, $data['to'] ?? null, ! empty($data['all']),
            $first ? CarbonImmutable::parse($first) : null, self::MAX_DAYS);

        // « حسب نوع البيع » (§6decies) : le site, vendu ensemble hors du site, et — pour l'administrateur seul — ses ventes.
        return response()->json(SalesAnalytics::build($bookId, $from, $to) + [
            'byType' => SaleTypes::build($from, $to, $bookId, $seesPersonal),
        ]);
    }
}
