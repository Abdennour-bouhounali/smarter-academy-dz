<?php

namespace App\Domain\Books;

use App\Models\BookAdCost;
use App\Models\BookAdPayer;
use App\Models\BookDirectSale;
use App\Models\BookExpense;
use App\Models\BookOrder;
use App\Models\BookShareRule;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * « الحساب بيننا » (BOOKS_STORE.md §6decies) : la part de chacun dans ce qui est vendu ENSEMBLE — la SEULE
 * source de la règle (la page ne recalcule rien). Deux côtés : `owner` (l'administrateur : il écrit le livre
 * et met du capital) et `seller` (le gestionnaire de la librairie : il vend et met du capital).
 *
 * Accord du propriétaire (2026-12-03) :
 * 1. Le périmètre : les commandes du site livrées + les ventes hors du site `shared` de la période
 *    (`ExpenseAnalytics`, périmètre `together`). Les ventes `personal` n'y entrent JAMAIS.
 * 2. `cost` = le stock utilisé (exemplaires, colis) + les montants de la période + les annonces ; `profit` = valeur
 *    des livres vendus − cost. C'est aussi le CAPITAL utilisé, par côté : un montant va à qui l'a payé
 *    (`paid_by` ; un compte supprimé = le propriétaire) ; le stock utilisé d'un groupe va aux payeurs de ce
 *    groupe au prorata de ce que chacun en a payé ; les annonces — chaque paiement saisi sur « تكاليف الإعلانات »
 *    (`BookAdCost`, §6duodecies), à SON jour — selon la règle datée `BookAdPayer` (sans règle : le vendeur paie tout).
 * 3. L'ACCORD est daté et modifiable (`BookShareRule`, owner : « the shares could be edited later after 1000
 *    sold copies ») ; au départ 65 / 40 / 50 / 80. profit > 0 : la part du CAPITAL (65 %) est partagée au
 *    prorata du capital de chaque côté ; la part du TRAVAIL (le reste) est répartie sur les ventes au prorata de
 *    leur valeur, chaque tranche partagée entre le vendeur (sa part pour CETTE vente) et l'écrivain (le reste).
 *    La part du vendeur d'une vente est celle de l'accord DU JOUR de la vente (une commande : le jour où elle
 *    a été passée, à Alger) : 40 % (site, vente directe), 50 % pour UNE vente de plus de 80 exemplaires, ou le
 *    % convenu tapé sur la vente. Le partage capital / travail suit l'accord en vigueur le DERNIER jour de la
 *    période ; `ruleChangedInPeriod` dit qu'un accord a changé dedans (la page conseille une période par accord).
 * 4. profit ≤ 0 : `shares` est null — la page montre la perte, aucune part n'est calculée.
 *
 * Les دج sont arrondis À LA FIN ; la part du vendeur est arrondie, celle du propriétaire est le reste
 * (les deux font toujours le total).
 */
class BookAccount
{
    public static function build(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $g = ExpenseAnalytics::gather($from, $to, ExpenseAnalytics::SCOPE_TOGETHER, false);
        $owner = ExpenseAnalytics::SIDE_OWNER;
        $seller = ExpenseAnalytics::SIDE_SELLER;
        $stats = ExpenseAnalytics::bookStats($g['periodOrders'], $g['sales']);

        // Le capital utilisé, par catégorie et par côté.
        $capital = [];
        $add = function (string $category, float $ofOwner, float $ofSeller) use (&$capital, $owner, $seller) {
            $capital[$category] ??= [$owner => 0.0, $seller => 0.0];
            $capital[$category][$owner] += $ofOwner;
            $capital[$category][$seller] += $ofSeller;
        };
        foreach ($stats as $bookId => $s) {
            foreach (ExpenseAnalytics::pairs($g['groups']) as [$category, $unitOf]) {
                $group = ExpenseAnalytics::applicable($g['groups'], (int) $bookId, $category, $unitOf);
                $units = $unitOf === BookExpense::UNIT_COPY ? $s['deliveredCopies'] : $s['shippedParcels'];
                if ($group === null || $units <= 0) {
                    continue;
                }
                $amount = $group['avg'] * $units;
                $ofSeller = $group['amount'] > 0 ? $amount * $group['paid'][$seller] / $group['amount'] : 0.0;
                $add($category, $amount - $ofSeller, $ofSeller);
            }
        }
        foreach ($g['expenses']->where('kind', BookExpense::KIND_LUMP) as $e) {
            $side = ExpenseAnalytics::side($e->payer);
            $add($e->category, $side === $owner ? (float) $e->amount : 0.0, $side === $seller ? (float) $e->amount : 0.0);
        }
        $rules = BookAdPayer::rules();
        foreach ($g['adCosts'] as $adCost) {
            /** @var BookAdCost $adCost */
            $spend = (float) $adCost->amount;
            $ofSeller = $spend * BookAdPayer::percentOn($rules, $adCost->spent_on->toDateString()) / 100;
            if ($spend > 0) {
                $add(BookExpense::META_ADS, $spend - $ofSeller, $ofSeller);
            }
        }

        $paid = [$owner => array_sum(array_column($capital, $owner)), $seller => array_sum(array_column($capital, $seller))];
        $cost = $paid[$owner] + $paid[$seller];
        $revenue = (int) array_sum(array_column($stats, 'deliveredBooksRevenue'));
        $profit = (int) round($revenue - $cost);

        $shareRules = BookShareRule::rules();
        $terms = BookShareRule::termsOn($shareRules, $g['toDay']);
        $ways = self::ways($g['periodOrders'], $g['sales'], $shareRules);
        $lines = [];
        foreach ($capital as $category => $sides) {
            $lines[] = ['category' => (string) $category, 'owner' => (int) round($sides[$owner]), 'seller' => (int) round($sides[$seller])];
        }
        usort($lines, fn ($a, $b) => ($b['owner'] + $b['seller']) <=> ($a['owner'] + $a['seller']));

        $today = CarbonImmutable::now(SalesAnalytics::TZ)->toDateString();

        return [
            'from' => $g['fromDay'],
            'to' => $g['toDay'],
            'days' => (int) $g['start']->diffInDays($to->startOfDay()) + 1,
            // L'accord du dernier jour de la période, puis l'historique (le plus récent d'abord) et l'accord d'aujourd'hui.
            'rule' => $terms + ['workPercent' => 100 - $terms['capitalPercent']],
            'ruleChangedInPeriod' => $shareRules->contains(fn (BookShareRule $r) => $r->effective_from->toDateString() > $g['fromDay'] && $r->effective_from->toDateString() <= $g['toDay']),
            'shareRule' => [
                'current' => BookShareRule::termsOn($shareRules, CarbonImmutable::now(SalesAnalytics::TZ)->toDateString()),
                'rules' => $shareRules->sortByDesc(fn (BookShareRule $r) => $r->effective_from->toDateString())->values()->map(fn (BookShareRule $r) => [
                    'id' => $r->id,
                    'effectiveFrom' => $r->effective_from->toDateString(),
                    'by' => $r->author ? ExpenseAnalytics::name($r->author) : null,
                ] + $r->terms())->all(),
            ],
            'people' => ExpenseAnalytics::people(),
            'copies' => (int) array_sum(array_column($stats, 'deliveredCopies')),
            'revenue' => $revenue,
            'cost' => (int) round($cost),
            'profit' => $profit,
            'capital' => [
                'lines' => $lines,
                'owner' => (int) round($paid[$owner]),
                'seller' => (int) round($paid[$seller]),
                'sellerShare' => $cost > 0 ? round($paid[$seller] / $cost, 4) : null,
            ],
            'ways' => $ways,
            'shares' => $profit > 0 ? self::shares($profit, $paid[$seller], $cost, $ways, $terms['capitalPercent']) : null,
            'collected' => self::collected($g['sales']),
            // Aucun paiement d'annonces saisi dans la période : la page le dit en une ligne, vers « تكاليف الإعلانات ».
            'ads' => ['hasCosts' => $g['adCosts']->isNotEmpty()],
            'adPayer' => [
                'sellerPercent' => BookAdPayer::percentOn($rules, $today),
                'rules' => $rules->sortByDesc(fn (BookAdPayer $r) => $r->effective_from->toDateString())->values()->map(fn (BookAdPayer $r) => [
                    'id' => $r->id,
                    'effectiveFrom' => $r->effective_from->toDateString(),
                    'sellerPercent' => $r->seller_percent,
                    'by' => $r->author ? ExpenseAnalytics::name($r->author) : null,
                ])->all(),
            ],
        ];
    }

    /**
     * Les ventes ensemble, par manière de vendre et par part du vendeur : le site (`ads`, 40 %), puis les ventes
     * hors du site groupées par (canal, règle, %).
     *
     * @return list<array{type: string, channel: ?string, rule: string, sellerPercent: int, sales: int, copies: int, revenue: int}>
     */
    private static function ways(Collection $orders, Collection $sales, Collection $shareRules): array
    {
        // Le site : les commandes livrées, par part du vendeur de l'accord du jour où elles ont été passées.
        $rows = [];
        $delivered = $orders->filter(fn (BookOrder $o) => SalesAnalytics::outcome($o) === 'delivered')
            ->groupBy(fn (BookOrder $o) => BookShareRule::termsOn($shareRules, $o->created_at->setTimezone(SalesAnalytics::TZ)->toDateString())['sellerPercent']);
        foreach ($delivered as $percent => $of) {
            $rows[] = ['type' => SaleTypes::ADS, 'channel' => null, 'rule' => 'ecommerce', 'sellerPercent' => (int) $percent,
                'sales' => $of->count(), 'copies' => (int) $of->sum('quantity'), 'revenue' => (int) $of->sum(fn (BookOrder $o) => $o->subtotal())];
        }
        $groups = $sales->groupBy(fn (BookDirectSale $s) => $s->channel.'|'.$s->sellerRule($shareRules).'|'.$s->sellerPercent($shareRules));
        $direct = [];
        foreach ($groups as $of) {
            $first = $of->first();
            $direct[] = ['type' => SaleTypes::DIRECT, 'channel' => $first->channel, 'rule' => $first->sellerRule($shareRules), 'sellerPercent' => $first->sellerPercent($shareRules),
                'sales' => $of->count(), 'copies' => (int) $of->sum('quantity'), 'revenue' => (int) $of->sum(fn (BookDirectSale $s) => $s->amount())];
        }
        usort($direct, fn ($a, $b) => $b['revenue'] <=> $a['revenue']);

        return [...$rows, ...$direct];
    }

    /** La règle 3 : la part de chaque côté d'un bénéfice > 0. */
    private static function shares(int $profit, float $sellerCapital, float $capital, array $ways, int $capitalPercent): array
    {
        $capitalPart = (int) round($profit * $capitalPercent / 100);
        $workPart = $profit - $capitalPart;
        $sellerOfCapital = $capital > 0 ? (int) round($capitalPart * $sellerCapital / $capital) : 0;

        $revenue = array_sum(array_column($ways, 'revenue'));
        $weighted = array_sum(array_map(fn ($w) => $w['revenue'] * $w['sellerPercent'], $ways));
        $sellerWorkShare = $revenue > 0 ? $weighted / $revenue / 100 : 0.0;
        $sellerOfWork = (int) round($workPart * $sellerWorkShare);

        return [
            'capitalPart' => $capitalPart,
            'workPart' => $workPart,
            // La part moyenne du vendeur dans le travail, toutes ventes confondues (pondérée par leur valeur).
            'sellerWorkShare' => round($sellerWorkShare, 4),
            'owner' => ['capital' => $capitalPart - $sellerOfCapital, 'work' => $workPart - $sellerOfWork, 'total' => $profit - $sellerOfCapital - $sellerOfWork],
            'seller' => ['capital' => $sellerOfCapital, 'work' => $sellerOfWork, 'total' => $sellerOfCapital + $sellerOfWork],
        ];
    }

    /** Qui tient l'argent des ventes hors du site de la période ; `person` null = non précisé ou compte supprimé. */
    public static function collected(Collection $sales): array
    {
        $sales->loadMissing('collector:id,first_name,last_name,email,role');
        $rows = $sales->groupBy(fn (BookDirectSale $s) => $s->collector?->id ?? 0)->map(fn (Collection $of) => [
            'person' => $of->first()->collector instanceof User ? ExpenseAnalytics::person($of->first()->collector) : null,
            'amount' => (int) $of->sum(fn (BookDirectSale $s) => $s->amount()),
        ])->values()->all();
        usort($rows, fn ($a, $b) => $b['amount'] <=> $a['amount']);

        return $rows;
    }
}
