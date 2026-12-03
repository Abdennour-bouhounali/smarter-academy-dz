<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Admin\ActivityLogger;
use App\Domain\Books\BookAccount;
use App\Domain\Books\ExpenseAnalytics;
use App\Domain\Books\SalesAnalytics;
use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\BookDirectSale;
use App\Models\BookShareRule;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;

/**
 * Les ventes HORS du site (BOOKS_STORE.md §6decies). UN contrôleur, deux portes — le périmètre vient de la
 * ROUTE (`defaults('scope', …)`), jamais du corps :
 * - « البيع المباشر » `/admin/book-direct-sales` (`can:books`) : les ventes `shared`, saisies par l'administrateur
 *   ou le gestionnaire ;
 * - « مبيعاتي الخاصة » `/admin/book-personal-sales` (`can:admin`) : les ventes `personal` de l'administrateur.
 * Une vente de l'autre périmètre répond 404 : le gestionnaire ne peut ni lire ni deviner une vente personnelle.
 *
 * Une vente se saisit d'abord comme une COMMANDE (`pending`, le défaut), puis `markSold` la passe à `sold` le jour
 * où l'argent est reçu (owner, 2026-12-03). La liste montre TOUTES les commandes en attente, quelle que soit la
 * période ; le résumé ne compte que les ventes `sold`, et dit à part ce qui attend.
 */
class AdminBookDirectSaleController extends Controller
{
    private const MAX_DAYS = 3660;

    public function __construct(private ActivityLogger $logger) {}

    public function index(Request $request)
    {
        $scope = $this->scope($request);
        $data = $request->validate([
            'from' => 'nullable|date_format:Y-m-d',
            'to' => 'nullable|date_format:Y-m-d',
            'all' => 'nullable|boolean',
        ]);
        $all = ! empty($data['all']);
        $first = $all ? BookDirectSale::query()->where('scope', $scope)->min('sold_on') : null;
        [$from, $to] = SalesAnalytics::period($data['from'] ?? null, $data['to'] ?? null, $all,
            $first ? CarbonImmutable::createFromFormat('Y-m-d', substr((string) $first, 0, 10), SalesAnalytics::TZ)->startOfDay() : null, self::MAX_DAYS);

        $pending = BookDirectSale::query()->with(self::RELATIONS)->where('scope', $scope)
            ->where('status', BookDirectSale::STATUS_PENDING)->orderByDesc('sold_on')->orderByDesc('id')->get();
        $sales = BookDirectSale::query()->sold()->with(self::RELATIONS)->where('scope', $scope)
            ->whereBetween('sold_on', [$from->toDateString(), $to->toDateString()])->orderByDesc('sold_on')->orderByDesc('id')->get();
        $copies = (int) $sales->sum('quantity');
        $revenue = (int) $sales->sum(fn (BookDirectSale $s) => $s->amount());
        $shared = $scope === BookDirectSale::SCOPE_SHARED;
        $rules = BookShareRule::rules();

        return response()->json([
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'days' => (int) $from->diffInDays($to) + 1,
            'scope' => $scope,
            'books' => Book::query()->orderBy('sort_order')->orderBy('id')->get(['id', 'title', 'price'])
                ->map(fn (Book $b) => ['id' => $b->id, 'title' => $b->title, 'price' => $b->price])->all(),
            'channels' => $this->channels($scope),
            'people' => $shared ? ExpenseAnalytics::people() : [],
            // L'accord d'AUJOURD'HUI (ce que la saisie annonce) ; chaque vente porte la part de l'accord de SON jour.
            'rule' => BookShareRule::termsOn($rules, CarbonImmutable::now(SalesAnalytics::TZ)->toDateString()),
            // Les commandes en attente d'abord (toutes), puis les ventes de la période.
            'sales' => $pending->concat($sales)->map(fn (BookDirectSale $s) => self::sale($s, $rules))->all(),
            'summary' => [
                'sales' => $sales->count(),
                'copies' => $copies,
                'revenue' => $revenue,
                'avgPrice' => $copies > 0 ? (int) round($revenue / $copies) : null,
                'wholesaleCopies' => (int) $sales->filter(fn (BookDirectSale $s) => $s->isWholesale($rules))->sum('quantity'),
                'collected' => $shared ? BookAccount::collected($sales) : [],
                'pending' => [
                    'sales' => $pending->count(),
                    'copies' => (int) $pending->sum('quantity'),
                    'amount' => (int) $pending->sum(fn (BookDirectSale $s) => $s->amount()),
                ],
            ],
        ]);
    }

    public function store(Request $request)
    {
        $scope = $this->scope($request);
        $row = $this->validated($request, $scope);
        $row['status'] ??= BookDirectSale::STATUS_PENDING;
        $row = $this->settled($row, $scope, $request);
        $sale = BookDirectSale::create($row + ['scope' => $scope, 'created_by' => $request->user()?->id]);
        $this->logger->log($request->user(), ActivityLogger::BOOK_DIRECT_SALE_SAVED, 'book_direct_sale', $sale->id, null, self::logged($sale));

        return response()->json(['sale' => self::sale($sale)], 201);
    }

    public function update(Request $request, int $id)
    {
        $scope = $this->scope($request);
        $sale = BookDirectSale::query()->where('scope', $scope)->findOrFail($id);
        $before = self::logged($sale);
        $row = $this->validated($request, $scope);
        $row['status'] ??= $sale->status;
        // Une commande qui devient vendue par le formulaire : le jour tapé est celui de l'encaissement.
        if (! $sale->isSold() && $row['status'] === BookDirectSale::STATUS_SOLD) {
            $row['ordered_on'] = $sale->sold_on->toDateString();
        }
        if ($row['status'] === BookDirectSale::STATUS_PENDING) {
            $row['ordered_on'] = null;
        }
        $sale->update($this->settled($row, $scope, $request, $sale));
        $this->logger->log($request->user(), ActivityLogger::BOOK_DIRECT_SALE_SAVED, 'book_direct_sale', $sale->id, $before, self::logged($sale->refresh()));

        return response()->json(['sale' => self::sale($sale)]);
    }

    /** « تمّ البيع » : l'argent est reçu — la commande devient une vente, datée d'aujourd'hui (ou du jour donné). */
    public function markSold(Request $request, int $id)
    {
        $scope = $this->scope($request);
        $sale = BookDirectSale::query()->where('scope', $scope)->findOrFail($id);
        $today = CarbonImmutable::now(SalesAnalytics::TZ)->toDateString();
        $data = $request->validate([
            'date' => ['nullable', 'date_format:Y-m-d', 'before_or_equal:'.$today],
            'collectedBy' => ['nullable', 'integer', Rule::exists('users', 'id')->whereIn('role', [User::ROLE_ADMIN, User::ROLE_BOOK_MANAGER])],
        ]);
        abort_if($sale->isSold(), 409, 'Cette vente est déjà vendue.');
        $before = self::logged($sale);
        $sale->update([
            'status' => BookDirectSale::STATUS_SOLD,
            'ordered_on' => $sale->sold_on->toDateString(),
            'sold_on' => $data['date'] ?? $today,
            'collected_by' => $scope === BookDirectSale::SCOPE_SHARED ? ($data['collectedBy'] ?? $request->user()?->id) : null,
        ]);
        $this->logger->log($request->user(), ActivityLogger::BOOK_DIRECT_SALE_SAVED, 'book_direct_sale', $sale->id, $before, self::logged($sale->refresh()));

        return response()->json(['sale' => self::sale($sale)]);
    }

    /** L'encaisseur suit l'état : personne tant que la commande attend ; l'utilisateur par défaut une fois vendue. */
    private function settled(array $row, string $scope, Request $request, ?BookDirectSale $sale = null): array
    {
        if ($scope !== BookDirectSale::SCOPE_SHARED || $row['status'] === BookDirectSale::STATUS_PENDING) {
            return ['collected_by' => null] + $row;
        }
        if (! array_key_exists('collected_by', $row) && ! $sale?->collected_by) {
            $row['collected_by'] = $request->user()?->id;
        }

        return $row;
    }

    public function destroy(Request $request, int $id)
    {
        $sale = BookDirectSale::query()->where('scope', $this->scope($request))->findOrFail($id);
        $before = self::logged($sale);
        $sale->delete();
        $this->logger->log($request->user(), ActivityLogger::BOOK_DIRECT_SALE_DELETED, 'book_direct_sale', $id, $before, null);

        return response()->noContent();
    }

    private const RELATIONS = ['book:id,title', 'author:id,first_name,last_name,email,role', 'collector:id,first_name,last_name,email,role'];

    /** Le périmètre de la route ; une route sans périmètre n'existe pas. */
    private function scope(Request $request): string
    {
        $scope = $request->route()->defaults['scope'] ?? null;
        abort_unless(in_array($scope, [BookDirectSale::SCOPE_SHARED, BookDirectSale::SCOPE_PERSONAL], true), 404);

        return $scope;
    }

    /** Les colonnes d'une vente depuis le corps (camelCase). La part convenue et l'encaisseur n'existent que pour `shared`. */
    private function validated(Request $request, string $scope): array
    {
        // Le texte libre : sans caractère de contrôle, sans espace autour ; un téléphone vide vaut « pas de téléphone ».
        foreach (['channel', 'buyerName', 'buyerPhone'] as $key) {
            if (is_string($request->input($key))) {
                $request->merge([$key => trim((string) preg_replace('/\p{Cc}+/u', '', $request->input($key)))]);
            }
        }
        if ($request->input('buyerPhone') === '') {
            $request->merge(['buyerPhone' => null]);
        }
        $today = CarbonImmutable::now(SalesAnalytics::TZ)->toDateString();
        $data = $request->validate([
            'date' => ['required', 'date_format:Y-m-d', 'before_or_equal:'.$today],
            'bookId' => 'required|integer|exists:books,id',
            'quantity' => 'required|integer|min:1|max:100000',
            'unitPrice' => 'required|integer|min:1|max:10000000',
            'channel' => 'required|string|max:60',
            // L'acheteur : une personne ou une librairie, toujours nommée ; son téléphone s'il existe.
            'buyerName' => 'required|string|max:120',
            'buyerPhone' => ['nullable', 'string', 'max:20', 'regex:/^\+?[0-9][0-9 ]{7,18}$/'],
            'note' => 'nullable|string|max:255',
            'status' => ['nullable', Rule::in([BookDirectSale::STATUS_PENDING, BookDirectSale::STATUS_SOLD])],
            'sellerPercent' => 'nullable|integer|min:0|max:100',
            'collectedBy' => ['nullable', 'integer', Rule::exists('users', 'id')->whereIn('role', [User::ROLE_ADMIN, User::ROLE_BOOK_MANAGER])],
        ]);
        $row = [
            'sold_on' => $data['date'],
            'book_id' => (int) $data['bookId'],
            'quantity' => (int) $data['quantity'],
            'unit_price' => (int) $data['unitPrice'],
            'channel' => $data['channel'],
            'buyer_name' => $data['buyerName'],
            'buyer_phone' => $data['buyerPhone'] ?? null,
            'note' => filled($data['note'] ?? null) ? trim($data['note']) : null,
        ];
        if (isset($data['status'])) {
            $row['status'] = $data['status'];
        }
        if ($scope !== BookDirectSale::SCOPE_SHARED) {
            return $row + ['seller_percent' => null, 'collected_by' => null];
        }
        $row['seller_percent'] = isset($data['sellerPercent']) ? (int) $data['sellerPercent'] : null;
        if ($request->has('collectedBy')) {
            $row['collected_by'] = $data['collectedBy'] ?? null;
        }

        return $row;
    }

    /** Les canaux proposés, puis les canaux libres déjà utilisés DANS ce périmètre (triés). */
    private function channels(string $scope): array
    {
        $custom = BookDirectSale::query()->where('scope', $scope)->distinct()->pluck('channel')
            ->reject(fn ($c) => in_array($c, BookDirectSale::CHANNELS, true))->sort()->values()->all();

        return [...BookDirectSale::CHANNELS, ...$custom];
    }

    /** Une vente telle que la page la lit. */
    private static function sale(BookDirectSale $s, ?Collection $rules = null): array
    {
        $rules ??= BookShareRule::rules();
        $s->loadMissing(self::RELATIONS);
        $row = [
            'id' => $s->id,
            'date' => $s->sold_on->toDateString(),
            'status' => $s->status,
            'orderedOn' => $s->ordered_on?->toDateString(),
            'bookId' => $s->book_id,
            'bookTitle' => $s->book?->title,
            'quantity' => $s->quantity,
            'unitPrice' => $s->unit_price,
            'amount' => $s->amount(),
            'channel' => $s->channel,
            'buyerName' => $s->buyer_name,
            'buyerPhone' => $s->buyer_phone,
            'note' => $s->note,
            'wholesale' => $s->isWholesale($rules),
            'by' => $s->author ? ExpenseAnalytics::name($s->author) : null,
        ];
        if ($s->scope !== BookDirectSale::SCOPE_SHARED) {
            return $row;
        }

        return $row + [
            'sellerPercent' => $s->sellerPercent($rules),
            'agreedPercent' => $s->seller_percent,
            'sellerRule' => $s->sellerRule($rules),
            'collectedBy' => $s->collector ? ExpenseAnalytics::person($s->collector) : null,
        ];
    }

    /** Ce que le journal garde d'une vente. */
    private static function logged(BookDirectSale $s): array
    {
        return [
            'date' => $s->sold_on?->toDateString(),
            'scope' => $s->scope,
            'status' => $s->status,
            'book_id' => $s->book_id,
            'quantity' => $s->quantity,
            'unit_price' => $s->unit_price,
            'channel' => $s->channel,
            'buyer_name' => $s->buyer_name,
            'buyer_phone' => $s->buyer_phone,
            'seller_percent' => $s->seller_percent,
            'collected_by' => $s->collected_by,
            'note' => $s->note,
        ];
    }
}
