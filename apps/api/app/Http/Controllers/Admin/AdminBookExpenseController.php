<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Admin\ActivityLogger;
use App\Domain\Books\ExpenseAnalytics;
use App\Domain\Books\SalesAnalytics;
use App\Http\Controllers\Controller;
use App\Models\BookExpense;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * « المصاريف » : les dépenses du projet des livres (impression, emballage, design…), saisies par
 * l'administrateur ou le gestionnaire de la librairie, et le coût de chaque livre qui en découle
 * (`ExpenseAnalytics` — le coût des annonces y entre depuis « تكاليف الإعلانات », `AdminBookAdCostController`). La période se lit comme `book-analytics` (`from` / `to` / `all`). Pour un
 * achat à l'unité, le montant est calculé ICI (prix × quantité), jamais reçu du client. Chaque dépense dit
 * QUI l'a payée (`paidBy`, §6decies) ; `scope` (`all` | `together` | `mine`) choisit les ventes comptées.
 */
class AdminBookExpenseController extends Controller
{
    public function __construct(private ActivityLogger $logger) {}

    public function index(Request $request)
    {
        $data = $request->validate([
            'from' => 'nullable|date_format:Y-m-d',
            'to' => 'nullable|date_format:Y-m-d',
            'all' => 'nullable|boolean',
            'scope' => ['nullable', Rule::in(ExpenseAnalytics::SCOPES)],
        ]);
        $all = ! empty($data['all']);
        // Le gestionnaire ne lit QUE ce qui est vendu ensemble (§6decies) : son `scope` est ignoré, ses chiffres et sa période
        // ne portent aucune trace des ventes personnelles de l'administrateur.
        $seesPersonal = (bool) $request->user()?->isAdmin();
        [$from, $to] = SalesAnalytics::period($data['from'] ?? null, $data['to'] ?? null, $all, $all ? ExpenseAnalytics::first($seesPersonal) : null, ExpenseAnalytics::MAX_DAYS);

        return response()->json(ExpenseAnalytics::build($from, $to, $data['scope'] ?? ExpenseAnalytics::SCOPE_ALL, $seesPersonal));
    }

    public function store(Request $request)
    {
        // « من دفع » : sans choix, celui qui saisit.
        $expense = BookExpense::create($this->validated($request) + ['paid_by' => $request->user()?->id, 'created_by' => $request->user()?->id]);
        $this->logger->log($request->user(), ActivityLogger::BOOK_EXPENSE_SAVED, 'book_expense', $expense->id, null, self::logged($expense));

        return response()->json(['expense' => ExpenseAnalytics::expense($expense)], 201);
    }

    public function update(Request $request, int $id)
    {
        $expense = BookExpense::findOrFail($id);
        $before = self::logged($expense);
        $expense->update($this->validated($request));
        $this->logger->log($request->user(), ActivityLogger::BOOK_EXPENSE_SAVED, 'book_expense', $expense->id, $before, self::logged($expense->refresh()));

        return response()->json(['expense' => ExpenseAnalytics::expense($expense)]);
    }

    public function destroy(Request $request, int $id)
    {
        $expense = BookExpense::findOrFail($id);
        $before = self::logged($expense);
        $expense->delete();
        $this->logger->log($request->user(), ActivityLogger::BOOK_EXPENSE_DELETED, 'book_expense', $id, $before, null);

        return response()->noContent();
    }

    /**
     * Les colonnes d'une dépense depuis le corps (camelCase). `lump` : le montant reçu, les champs
     * d'unité à NULL ; `unit` : prix (2 décimales) × quantité, arrondi au دج par le serveur.
     */
    private function validated(Request $request): array
    {
        // La catégorie : texte libre, sans caractères de contrôle, sans espaces autour.
        if (is_string($request->input('category'))) {
            $request->merge(['category' => trim((string) preg_replace('/\p{Cc}+/u', '', $request->input('category')))]);
        }
        $today = CarbonImmutable::now(SalesAnalytics::TZ)->toDateString();
        $data = $request->validate([
            'date' => ['required', 'date_format:Y-m-d', 'before_or_equal:'.$today],
            // `meta_ads` est la ligne des annonces (« تكاليف الإعلانات ») : jamais une catégorie saisie.
            'category' => ['required', 'string', 'max:60', Rule::notIn([BookExpense::META_ADS])],
            'bookId' => 'nullable|integer|exists:books,id',
            'label' => 'nullable|string|max:255',
            'kind' => ['required', Rule::in(BookExpense::KINDS)],
            'amount' => 'exclude_unless:kind,lump|required|integer|min:1|max:1000000000',
            'unitPrice' => 'exclude_unless:kind,unit|required|numeric|gt:0|max:10000000',
            'quantity' => 'exclude_unless:kind,unit|required|integer|min:1|max:10000000',
            'unitOf' => ['exclude_unless:kind,unit', 'required', Rule::in(BookExpense::UNITS)],
            'paidBy' => ['nullable', 'integer', Rule::exists('users', 'id')->whereIn('role', [User::ROLE_ADMIN, User::ROLE_BOOK_MANAGER])],
        ]);

        $row = [
            'spent_on' => $data['date'],
            'category' => $data['category'],
            'book_id' => $data['bookId'] ?? null,
            'label' => filled($data['label'] ?? null) ? trim($data['label']) : null,
            'kind' => $data['kind'],
        ];
        // Absent ou vide : le payeur ne change pas (une modification), ou reste celui qui saisit (un ajout).
        if (! empty($data['paidBy'])) {
            $row['paid_by'] = (int) $data['paidBy'];
        }
        if ($data['kind'] === BookExpense::KIND_LUMP) {
            return $row + ['unit_of' => null, 'unit_price' => null, 'quantity' => null, 'amount' => (int) $data['amount']];
        }
        $unitPrice = round((float) $data['unitPrice'], 2);
        if ($unitPrice <= 0) {
            throw ValidationException::withMessages(['unitPrice' => [__('validation.gt.numeric', ['attribute' => 'unit price', 'value' => 0])]]);
        }

        return $row + [
            'unit_of' => $data['unitOf'],
            'unit_price' => $unitPrice,
            'quantity' => (int) $data['quantity'],
            'amount' => (int) round($unitPrice * (int) $data['quantity']),
        ];
    }

    /** Ce que le journal garde d'une dépense. */
    private static function logged(BookExpense $e): array
    {
        return [
            'date' => $e->spent_on?->toDateString(),
            'category' => $e->category,
            'book_id' => $e->book_id,
            'label' => $e->label,
            'kind' => $e->kind,
            'unit_of' => $e->unit_of,
            'unit_price' => $e->unit_price,
            'quantity' => $e->quantity,
            'amount' => $e->amount,
            'paid_by' => $e->paid_by,
        ];
    }
}
