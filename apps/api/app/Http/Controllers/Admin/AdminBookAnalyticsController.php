<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Books\SalesAnalytics;
use App\Http\Controllers\Controller;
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
        $today = CarbonImmutable::now(SalesAnalytics::TZ)->startOfDay();
        $to = isset($data['to']) ? CarbonImmutable::createFromFormat('Y-m-d', $data['to'], SalesAnalytics::TZ)->startOfDay() : $today;
        if (! empty($data['all'])) {
            $first = BookOrder::query()->when($bookId, fn ($q) => $q->where('book_id', $bookId))->min('created_at');
            $from = $first ? CarbonImmutable::parse($first)->setTimezone(SalesAnalytics::TZ)->startOfDay() : $to;
        } else {
            $from = isset($data['from']) ? CarbonImmutable::createFromFormat('Y-m-d', $data['from'], SalesAnalytics::TZ)->startOfDay() : $to->subDays(29);
        }
        if ($from->greaterThan($to)) {
            $from = $to;
        }
        if ($from->diffInDays($to) >= self::MAX_DAYS) {
            $from = $to->subDays(self::MAX_DAYS - 1);
        }

        return response()->json(SalesAnalytics::build($bookId, $from, $to));
    }
}
