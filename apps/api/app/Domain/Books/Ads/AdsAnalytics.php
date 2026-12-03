<?php

namespace App\Domain\Books\Ads;

use App\Domain\Books\SalesAnalytics;
use App\Models\BookOrder;
use App\Models\BookPageEvent;
use App\Models\MetaAdInsight;
use App\Models\MetaAdRate;
use App\Models\MetaAdState;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * « الإعلانات » : la dépense lue chez Meta À CÔTÉ des commandes (BOOKS_STORE.md §6sexies d).
 * La réponse de `GET /admin/book-ads`. Aucun ratio ici (coût par commande…) : la page les
 * calcule (`adsInsights.js`), à partir de ces sommes.
 *
 * - Les commandes : celles de `SalesAnalytics` (`kind=order`, jour algérien), mêmes compteurs
 *   (`SalesAnalytics::tally`) plus `confirmed` (appel confirmé OU colis parti — règle de l'entonnoir).
 * - La dépense : jour du FUSEAU DU COMPTE publicitaire, dans la devise du compte (2 décimales) ;
 *   en دج (entier) au taux en vigueur CE jour-là (`meta_ad_rates`) — avant le premier taux, le
 *   premier ; aucun taux : `null`.
 */
class AdsAnalytics
{
    /** Le champ « URL parameters » à poser dans chaque annonce (§6sexies c). */
    public const URL_PARAMETERS = 'utm_source=facebook&utm_medium=paid&utm_campaign={{campaign.id}}&utm_term={{adset.id}}&utm_content={{ad.id}}';

    /**
     * L'instant (UTC) où la source d'une commande a commencé à être enregistrée. Une commande `unknown`
     * d'avant est « قبل بدء التتبّع » : elle est répartie PAR ESTIMATION sur les annonces de son jour
     * (`estimate`) ; une `unknown` d'après reste un accès direct.
     */
    public const TRACKING_SINCE = '2026-12-02 19:45:00';

    /** Les compteurs répartis par l'estimation (fractions, arrondies à la fin). */
    private const ESTIMATED = ['orders', 'copies', 'confirmed', 'delivered', 'deliveredCopies', 'expectedCopies', 'returned', 'cancelled', 'pending', 'decided'];

    private const ESTIMATED_MONEY = ['deliveredBooksRevenue', 'liveBooksRevenue'];

    public static function build(CarbonImmutable $from, CarbonImmutable $to, bool $configured): array
    {
        $start = $from->startOfDay();
        $end = $to->endOfDay();
        $fromDay = $start->toDateString();
        $toDay = $end->toDateString();

        $rows = BookOrder::query()
            ->whereBetween('created_at', [$start->utc(), $end->utc()])
            ->get(['id', 'kind', 'quantity', 'unit_price', 'delivery_fee', 'call_status', 'delivery_status', 'created_at',
                'utm_source', 'utm_content', 'meta_click']);
        $orders = $rows->where('kind', BookOrder::KIND_ORDER)->values();
        $drafts = $rows->where('kind', BookOrder::KIND_INCOMPLETE)->values();
        $insights = MetaAdInsight::query()->whereBetween('date', [$fromDay, $toDay])->orderBy('date')->orderBy('id')->get();
        $rates = self::rates();
        $dzd = self::dzd($rates);

        $state = MetaAdState::current();
        $before = $orders->filter(fn (BookOrder $o) => self::beforeTracking($o))->values();
        $estimate = self::estimate($before, $insights);

        return [
            'configured' => $configured,
            'account' => $state->exists && $state->account_id ? [
                'id' => $state->account_id,
                'name' => $state->account_name,
                'currency' => $state->currency,
                'timezone' => $state->timezone,
            ] : null,
            'syncedAt' => $state->synced_at,
            'lastError' => $state->last_error,
            'timezoneDiffers' => $state->timezone !== null && $state->timezone !== SalesAnalytics::TZ,
            ...self::rateHistory($rates),
            'urlParameters' => self::URL_PARAMETERS,
            'from' => $fromDay,
            'to' => $toDay,
            'days' => (int) $start->diffInDays($to->startOfDay()) + 1,
            'summary' => self::spendOf($insights, $dzd) + [
                'metaPurchaseValue' => round($insights->sum('purchase_value'), 2),
                'drafts' => $drafts->count(),
                'all' => self::counters($orders),
                'meta' => self::counters($orders->filter(fn (BookOrder $o) => in_array($o->adSource(), [BookOrder::SOURCE_AD, BookOrder::SOURCE_META], true))),
                // Les étapes comptées par NOTRE site avant le téléphone (§6septies) : toutes sources, et
                // celles de Meta (genres `ad` + `meta`) ; `since` = le premier jour compté, toutes périodes.
                'steps' => [
                    'since' => BookPageEvent::since(),
                    'all' => BookPageEvent::totals($fromDay, $toDay),
                    'meta' => BookPageEvent::totals($fromDay, $toDay, null, [BookOrder::SOURCE_AD, BookOrder::SOURCE_META]),
                ],
            ],
            'daily' => self::daily($orders, $drafts, $insights, $dzd, $start, $end),
            'ads' => self::ads($orders, $insights, $dzd, $estimate['perAd']),
            'estimate' => $estimate['meta'],
            // Cinq lignes : les quatre genres de `adSource()` — `unknown` sans les commandes d'avant le
            // suivi —, puis `before` (les `unknown` d'avant `TRACKING_SINCE`).
            'sources' => [
                ...array_map(fn (string $kind) => ['kind' => $kind] + self::counters($orders->filter(
                    fn (BookOrder $o) => $o->adSource() === $kind && ! self::beforeTracking($o)
                )), BookOrder::SOURCES),
                ['kind' => BookOrder::SOURCE_BEFORE] + self::counters($before),
            ],
        ];
    }

    /** Une commande sans source, passée avant que la source soit enregistrée. */
    public static function beforeTracking(BookOrder $o): bool
    {
        return $o->adSource() === BookOrder::SOURCE_UNKNOWN
            && CarbonImmutable::parse($o->created_at)->utc()->lessThan(CarbonImmutable::parse(self::TRACKING_SINCE, 'UTC'));
    }

    /**
     * L'ESTIMATION des commandes d'avant le suivi, en agrégat, au moment de la lecture (rien n'est
     * écrit, aucune commande n'est rattachée à une annonce). Pour chaque jour algérien D : la part d'une
     * annonce = ses `purchases` Meta de D ÷ la somme de D ; à défaut ses `link_clicks`, à défaut sa
     * `spend` ; rien du tout (aucune ligne, ou tout à 0) : les commandes de D ne sont pas réparties.
     * Chaque annonce reçoit part × les compteurs des commandes de D, sommés sur les jours, arrondis à
     * la fin (1 décimale, les montants à l'entier).
     *
     * @return array{perAd: array<string, array<string, float|int>>, meta: array}
     */
    private static function estimate(Collection $before, Collection $insights): array
    {
        $local = fn (BookOrder $o) => CarbonImmutable::parse($o->created_at)->setTimezone(SalesAnalytics::TZ)->toDateString();
        $insightsByDay = $insights->groupBy(fn (MetaAdInsight $i) => $i->date->toDateString());
        $perAd = [];
        $distributed = 0;
        $mixed = false;

        foreach ($before->groupBy($local) as $day => $dayOrders) {
            $rows = $insightsByDay->get($day, collect());
            $weights = null;
            foreach (['purchases', 'link_clicks', 'spend'] as $index => $field) {
                $byAd = $rows->groupBy(fn (MetaAdInsight $i) => (string) $i->ad_id)->map(fn (Collection $r) => (float) $r->sum($field));
                if ($byAd->sum() > 0) {
                    $weights = $byAd;
                    $mixed = $mixed || $index > 0;
                    break;
                }
            }
            if ($weights === null) {
                continue;
            }
            $total = $weights->sum();
            $counters = self::counters($dayOrders);
            $distributed += $dayOrders->count();
            foreach ($weights as $adId => $weight) {
                if ($weight <= 0) {
                    continue;
                }
                $share = $weight / $total;
                foreach ([...self::ESTIMATED, ...self::ESTIMATED_MONEY] as $key) {
                    $perAd[$adId][$key] = ($perAd[$adId][$key] ?? 0) + $share * $counters[$key];
                }
            }
        }

        $rounded = array_map(fn (array $e) => self::roundEstimate($e), $perAd);

        return [
            'perAd' => $rounded,
            'meta' => [
                'since' => CarbonImmutable::parse(self::TRACKING_SINCE, 'UTC')->toIso8601ZuluString(),
                'orders' => $before->count(),
                'distributed' => $distributed,
                'basis' => $distributed === 0 ? null : ($mixed ? 'mixed' : 'purchases'),
            ],
        ];
    }

    /** Une estimation arrondie : 1 décimale, les montants à l'entier ; absente : tout à 0. */
    private static function roundEstimate(array $e): array
    {
        $out = [];
        foreach (self::ESTIMATED as $key) {
            $out[$key] = round($e[$key] ?? 0, 1);
        }
        foreach (self::ESTIMATED_MONEY as $key) {
            $out[$key] = (int) round($e[$key] ?? 0);
        }

        return $out;
    }

    /**
     * La dépense d'une ligne Meta en دج (flottant, arrondi par l'appelant), au taux de SON jour ;
     * null tant qu'aucun taux n'existe. Lue aussi par `ExpenseAnalytics` (« المصاريف »).
     */
    public static function dzd(?Collection $rates = null): ?\Closure
    {
        $rates ??= self::rates();

        return $rates->isEmpty() ? null : fn (MetaAdInsight $i) => $i->spend * self::rateOn($rates, $i->date->toDateString());
    }

    /** L'historique des taux, du plus ancien au plus récent (l'ordre de rateOn). */
    public static function rates(): Collection
    {
        return MetaAdRate::query()->with('author:id,first_name,last_name,email')->orderBy('effective_from')->orderBy('id')->get();
    }

    /**
     * `rate` : le taux en vigueur aujourd'hui (jour algérien) ; `rates` : l'historique, le plus
     * récent d'abord.
     *
     * @return array{rate: ?array, rates: array}
     */
    public static function rateHistory(?Collection $rates = null): array
    {
        $rates ??= self::rates();
        $current = self::rateOn($rates, CarbonImmutable::now(SalesAnalytics::TZ)->toDateString(), true);

        return [
            'rate' => $current ? ['rate' => $current->rate, 'effectiveFrom' => $current->effective_from->toDateString()] : null,
            'rates' => $rates->sortByDesc(fn (MetaAdRate $r) => [$r->effective_from->toDateString(), $r->id])->values()
                ->map(fn (MetaAdRate $r) => [
                    'id' => $r->id,
                    'rate' => $r->rate,
                    'effectiveFrom' => $r->effective_from->toDateString(),
                    'by' => $r->author ? (trim(($r->author->first_name ?? '').' '.($r->author->last_name ?? '')) ?: $r->author->email) : null,
                    'createdAt' => $r->created_at,
                ])->all(),
        ];
    }

    /**
     * Le taux d'un jour : le dernier en vigueur ce jour-là ; avant le premier, le premier.
     * Aucun taux : null. `$row` : rend la ligne au lieu du nombre.
     */
    public static function rateOn(Collection $rates, string $day, bool $row = false): MetaAdRate|float|null
    {
        if ($rates->isEmpty()) {
            return null;
        }
        $found = $rates->last(fn (MetaAdRate $r) => $r->effective_from->toDateString() <= $day) ?? $rates->first();

        return $row ? $found : $found->rate;
    }

    /**
     * Les noms d'annonces, par identifiant — la ligne la plus récente de chacune : UNE requête,
     * pour toute une page de commandes.
     *
     * @param  array<int, string>  $adIds
     * @return array<string, array{adName:?string, campaignName:?string}>
     */
    public static function adNames(array $adIds): array
    {
        $adIds = array_values(array_unique(array_filter($adIds, fn ($id) => is_string($id) && $id !== '')));
        if ($adIds === []) {
            return [];
        }

        return MetaAdInsight::query()->whereIn('ad_id', $adIds)->orderByDesc('date')->orderByDesc('id')
            ->get(['ad_id', 'ad_name', 'campaign_name'])
            ->unique('ad_id')
            ->mapWithKeys(fn (MetaAdInsight $i) => [$i->ad_id => ['adName' => $i->ad_name, 'campaignName' => $i->campaign_name]])
            ->all();
    }

    /** Les compteurs de `SalesAnalytics::tally`, plus `confirmed` (appel confirmé ou colis parti). */
    public static function counters(Collection $orders): array
    {
        $confirmed = $orders->filter(fn (BookOrder $o) => $o->call_status === BookOrder::CALL_CONFIRMED || $o->delivery_status !== null);

        return SalesAnalytics::tally($orders) + [
            'confirmed' => $confirmed->count(),
            // Les livres qu'on s'attend à vendre : ceux des commandes confirmées ou livrées, sans les retours
            // (une commande annulée à l'appel n'est pas confirmée). Sert au coût PRÉVU par livre.
            'expectedCopies' => (int) $confirmed->filter(fn (BookOrder $o) => $o->delivery_status !== BookOrder::RETURNED)->sum('quantity'),
        ];
    }

    /** Les sommes de dépense d'un groupe de lignes Meta. */
    private static function spendOf(Collection $insights, ?\Closure $dzd): array
    {
        $converted = $dzd === null ? collect() : $insights->map($dzd);

        return [
            'spend' => round($insights->sum('spend'), 2),
            // Aucun taux : null (la page le demande). Sinon la somme des jours, chacun à SON taux.
            'spendDzd' => $dzd === null ? null : (int) round($converted->sum()),
            'impressions' => (int) $insights->sum('impressions'),
            'linkClicks' => (int) $insights->sum('link_clicks'),
            'landingPageViews' => (int) $insights->sum('landing_page_views'),
            'metaPurchases' => (int) $insights->sum('purchases'),
        ];
    }

    private static function daily(Collection $orders, Collection $drafts, Collection $insights, ?\Closure $dzd, CarbonImmutable $start, CarbonImmutable $end): array
    {
        $byDay = $insights->groupBy(fn (MetaAdInsight $i) => $i->date->toDateString());
        $local = fn (BookOrder $o) => CarbonImmutable::parse($o->created_at)->setTimezone(SalesAnalytics::TZ)->toDateString();
        $ordersByDay = $orders->groupBy($local);
        $draftsByDay = $drafts->groupBy($local);

        $out = [];
        for ($d = $start; $d->lessThanOrEqualTo($end); $d = $d->addDay()) {
            $key = $d->toDateString();
            $dayOrders = $ordersByDay->get($key, collect());
            $out[] = ['date' => $key] + self::spendOf($byDay->get($key, collect()), $dzd) + [
                'orders' => $dayOrders->count(),
                'metaOrders' => $dayOrders->filter(fn (BookOrder $o) => in_array($o->adSource(), [BookOrder::SOURCE_AD, BookOrder::SOURCE_META], true))->count(),
                'drafts' => $draftsByDay->get($key, collect())->count(),
            ];
        }

        return $out;
    }

    /**
     * Une ligne par annonce : sa dépense lue ET les commandes dont `utm_content` est elle. Une
     * annonce qui a des commandes mais aucune dépense lue dans la période y figure aussi (ses noms
     * viennent alors de sa ligne la plus récente, toutes périodes confondues).
     */
    private static function ads(Collection $orders, Collection $insights, ?\Closure $dzd, array $estimated): array
    {
        $spendBy = $insights->groupBy('ad_id');
        $ordersBy = $orders->filter(fn (BookOrder $o) => $o->adSource() === BookOrder::SOURCE_AD)->groupBy('utm_content');
        $ids = $spendBy->keys()->merge($ordersBy->keys())->map(fn ($id) => (string) $id)->unique()->values();
        $names = self::adNames($ordersBy->keys()->diff($spendBy->keys())->map(fn ($id) => (string) $id)->all());

        $out = [];
        foreach ($ids as $id) {
            $rows = $spendBy->get($id, collect());
            $last = $rows->sortByDesc(fn (MetaAdInsight $i) => [$i->date->toDateString(), $i->id])->first();
            $out[] = [
                'adId' => $id,
                'adName' => $last?->ad_name ?? ($names[$id]['adName'] ?? null),
                'adsetId' => $last?->adset_id,
                'adsetName' => $last?->adset_name,
                'campaignId' => $last?->campaign_id,
                'campaignName' => $last?->campaign_name ?? ($names[$id]['campaignName'] ?? null),
            ] + self::spendOf($rows, $dzd) + self::counters($ordersBy->get($id, collect())) + [
                // Les commandes d'avant le suivi, réparties par estimation ; les compteurs ci-dessus restent EXACTS.
                'estimated' => $estimated[$id] ?? self::roundEstimate([]),
            ];
        }
        usort($out, fn ($a, $b) => [$b['spend'], $b['orders']] <=> [$a['spend'], $a['orders']]);

        return $out;
    }
}
