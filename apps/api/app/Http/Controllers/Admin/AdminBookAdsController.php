<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Books\Ads\AdsAnalytics;
use App\Domain\Books\Ads\MetaAds;
use App\Domain\Books\Ads\MetaAdsException;
use App\Domain\Books\Ads\MetaAdsSync;
use App\Domain\Books\SalesAnalytics;
use App\Http\Controllers\Controller;
use App\Models\BookOrder;
use App\Models\MetaAdInsight;
use App\Models\MetaAdRate;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * « الإعلانات » : la dépense Meta à côté des commandes (BOOKS_STORE.md §6sexies d). La période
 * se lit comme `book-analytics` (`from` / `to` / `all`). Un refus de Meta revient en 422 sous la
 * clé `ads`, avec un message lisible — jamais le jeton.
 */
class AdminBookAdsController extends Controller
{
    private const MAX_DAYS = 731;

    public function __construct(private MetaAds $meta, private MetaAdsSync $sync) {}

    public function show(Request $request)
    {
        $data = $request->validate([
            'from' => 'nullable|date_format:Y-m-d',
            'to' => 'nullable|date_format:Y-m-d',
            'all' => 'nullable|boolean',
        ]);
        $first = null;
        if (! empty($data['all'])) {
            $firstOrder = BookOrder::query()->min('created_at');
            $firstSpend = MetaAdInsight::query()->min('date');
            $first = collect([
                $firstOrder ? CarbonImmutable::parse($firstOrder) : null,
                $firstSpend ? CarbonImmutable::createFromFormat('Y-m-d', substr((string) $firstSpend, 0, 10), SalesAnalytics::TZ) : null,
            ])->filter()->min();
        }
        [$from, $to] = SalesAnalytics::period($data['from'] ?? null, $data['to'] ?? null, ! empty($data['all']), $first, self::MAX_DAYS);

        return response()->json(AdsAnalytics::build($from, $to, $this->meta->configured()));
    }

    /** « تحديث الآن » : relit les 28 derniers jours chez Meta (90 au tout premier passage). */
    public function sync()
    {
        try {
            $result = $this->sync->run();
        } catch (MetaAdsException $e) {
            throw ValidationException::withMessages(['ads' => [$e->getMessage()]]);
        }

        return response()->json(['synced' => $result, 'syncedAt' => now()]);
    }

    /** Un taux de change de plus dans l'historique (دج pour 1 unité de la devise du compte). */
    public function rate(Request $request)
    {
        $data = $request->validate([
            'rate' => 'required|numeric|gt:0|max:100000',
            'effectiveFrom' => 'nullable|date_format:Y-m-d',
        ]);
        MetaAdRate::create([
            'rate' => round((float) $data['rate'], 2),
            'effective_from' => $data['effectiveFrom'] ?? CarbonImmutable::now(SalesAnalytics::TZ)->toDateString(),
            'changed_by' => $request->user()?->id,
        ]);

        return response()->json(AdsAnalytics::rateHistory(), 201);
    }
}
