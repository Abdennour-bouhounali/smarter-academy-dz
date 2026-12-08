<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Admin\ActivityLogger;
use App\Domain\Books\ExpenseAnalytics;
use App\Domain\Books\SalesAnalytics;
use App\Http\Controllers\Controller;
use App\Models\BookAdCost;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

/**
 * « تكاليف الإعلانات » (BOOKS_STORE.md §6duodecies, owner 2026-12-08 : « separate the ads cost from المصاريف page → i
 * will enter them manually specifying how much in dollars and the price of dollar in DA ») : chaque paiement des
 * annonces, tant de dollars au prix du dollar payé. Le montant en دج est calculé ICI, jamais reçu. Ces montants sont le
 * coût des annonces de « المصاريف » et de « الحساب بيننا » (`ExpenseAnalytics`, règle 3). L'administrateur ET le
 * gestionnaire saisissent, modifient et suppriment ; la période se lit comme `book-expenses`.
 */
class AdminBookAdCostController extends Controller
{
    public function __construct(private ActivityLogger $logger) {}

    public function index(Request $request)
    {
        $data = $request->validate([
            'from' => 'nullable|date_format:Y-m-d',
            'to' => 'nullable|date_format:Y-m-d',
            'all' => 'nullable|boolean',
        ]);
        $all = ! empty($data['all']);
        $first = BookAdCost::query()->min('spent_on');
        $firstDay = $first ? CarbonImmutable::createFromFormat('Y-m-d', substr((string) $first, 0, 10), SalesAnalytics::TZ)->startOfDay() : null;
        [$from, $to] = SalesAnalytics::period($data['from'] ?? null, $data['to'] ?? null, $all, $all ? $firstDay : null, ExpenseAnalytics::MAX_DAYS);
        $fromDay = $from->toDateString();
        $toDay = $to->toDateString();

        $costs = BookAdCost::query()->with('author:id,first_name,last_name,email')
            ->whereBetween('spent_on', [$fromDay, $toDay])->orderByDesc('spent_on')->orderByDesc('id')->get();
        $usd = round((float) $costs->sum('usd'), 2);
        $amount = (int) $costs->sum('amount');
        $last = BookAdCost::query()->orderByDesc('spent_on')->orderByDesc('id')->first();

        return response()->json([
            'from' => $fromDay,
            'to' => $toDay,
            'days' => (int) $from->startOfDay()->diffInDays($to->startOfDay()) + 1,
            'costs' => $costs->map(fn (BookAdCost $c) => self::cost($c))->all(),
            'summary' => [
                'count' => $costs->count(),
                'usd' => $usd,
                'amount' => $amount,
                // Le prix moyen du dollar RÉELLEMENT payé : Σ دج ÷ Σ $.
                'avgRate' => $usd > 0 ? round($amount / $usd, 2) : null,
            ],
            'byMonth' => self::byMonth($costs),
            // Le prix du dernier paiement saisi (toutes périodes) : il préremplit le formulaire d'un ajout.
            'lastRate' => $last ? round($last->rate, 2) : null,
        ]);
    }

    public function store(Request $request)
    {
        $cost = BookAdCost::create($this->validated($request) + ['created_by' => $request->user()?->id]);
        $this->logger->log($request->user(), ActivityLogger::BOOK_AD_COST_SAVED, 'book_ad_cost', $cost->id, null, self::logged($cost));

        return response()->json(['cost' => self::cost($cost)], 201);
    }

    public function update(Request $request, int $id)
    {
        $cost = BookAdCost::findOrFail($id);
        $before = self::logged($cost);
        $cost->update($this->validated($request));
        $this->logger->log($request->user(), ActivityLogger::BOOK_AD_COST_SAVED, 'book_ad_cost', $cost->id, $before, self::logged($cost->refresh()));

        return response()->json(['cost' => self::cost($cost)]);
    }

    public function destroy(Request $request, int $id)
    {
        $cost = BookAdCost::findOrFail($id);
        $before = self::logged($cost);
        $cost->delete();
        $this->logger->log($request->user(), ActivityLogger::BOOK_AD_COST_DELETED, 'book_ad_cost', $id, $before, null);

        return response()->noContent();
    }

    /** Un paiement tel que la page le lit (aussi la réponse de POST / PUT). */
    private static function cost(BookAdCost $c): array
    {
        $c->loadMissing('author:id,first_name,last_name,email');

        return [
            'id' => $c->id,
            'date' => $c->spent_on->toDateString(),
            'usd' => round($c->usd, 2),
            'rate' => round($c->rate, 2),
            'amount' => $c->amount,
            'note' => $c->note,
            'by' => $c->author ? ExpenseAnalytics::name($c->author) : null,
            'createdAt' => $c->created_at,
        ];
    }

    /** Chaque mois de la période qui a un paiement, du plus ancien au plus récent. */
    private static function byMonth(Collection $costs): array
    {
        return $costs->groupBy(fn (BookAdCost $c) => $c->spent_on->format('Y-m'))->sortKeys()
            ->map(fn (Collection $rows, $month) => [
                'month' => (string) $month,
                'usd' => round((float) $rows->sum('usd'), 2),
                'amount' => (int) $rows->sum('amount'),
            ])->values()->all();
    }

    /** Les colonnes d'un paiement depuis le corps ; `amount` = round(usd × rate), arrondis à 2 décimales d'abord. */
    private function validated(Request $request): array
    {
        $today = CarbonImmutable::now(SalesAnalytics::TZ)->toDateString();
        $data = $request->validate([
            'date' => ['required', 'date_format:Y-m-d', 'before_or_equal:'.$today],
            'usd' => 'required|numeric|gt:0|max:1000000',
            'rate' => 'required|numeric|gt:0|max:100000',
            'note' => 'nullable|string|max:255',
        ]);
        $usd = round((float) $data['usd'], 2);
        $rate = round((float) $data['rate'], 2);
        // 0,001 passe `gt:0` mais s'arrondit à 0 : refusé comme un zéro.
        $errors = array_filter(['usd' => $usd <= 0, 'rate' => $rate <= 0]);
        if ($errors !== []) {
            throw ValidationException::withMessages(array_map(fn () => [__('validation.gt.numeric', ['attribute' => 'value', 'value' => 0])], $errors));
        }

        return [
            'spent_on' => $data['date'],
            'usd' => $usd,
            'rate' => $rate,
            'amount' => BookAdCost::amountOf($usd, $rate),
            'note' => filled($data['note'] ?? null) ? trim($data['note']) : null,
        ];
    }

    /** Ce que le journal garde d'un paiement. */
    private static function logged(BookAdCost $c): array
    {
        return [
            'date' => $c->spent_on?->toDateString(),
            'usd' => $c->usd,
            'rate' => $c->rate,
            'amount' => $c->amount,
            'note' => $c->note,
        ];
    }
}
