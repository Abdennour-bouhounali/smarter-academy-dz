<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Admin\ActivityLogger;
use App\Domain\Books\BookPresenter;
use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\BookOrder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * La fiche des livres : titre, prix, contenu de la page, publication.
 *
 * Le PRIX ne change que par `Book::changePrice()` (BOOKS_STORE.md §2ter) : l'action dédiée
 * `POST /admin/books/{id}/price`, et la mise à jour générale qui reçoit un autre prix passe
 * par la même fonction — l'historique ne peut pas être sauté. Les commandes reçues gardent
 * leur prix figé.
 */
class AdminBookController extends Controller
{
    public function __construct(private ActivityLogger $logger) {}

    /** « الطلبات » d'un livre : les vraies commandes, jamais les lignes incomplètes. */
    private static function ordersCount(): array
    {
        return ['orders' => fn ($q) => $q->where('kind', BookOrder::KIND_ORDER)];
    }

    public function index()
    {
        $books = Book::withCount(self::ordersCount())->orderBy('sort_order')->orderBy('id')->get();

        return response()->json(['books' => $books->map(fn (Book $b) => BookPresenter::adminBook($b))]);
    }

    public function show(int $id)
    {
        return response()->json(['book' => BookPresenter::adminBook(Book::withCount(self::ordersCount())->findOrFail($id))]);
    }

    public function store(Request $request)
    {
        // La première ligne d'historique du prix s'écrit à la création (Book::booted).
        $book = (new Book($this->validated($request)))->withPriceAuthor($request->user());
        $book->save();
        $this->logger->log($request->user(), ActivityLogger::BOOK_SAVED, 'book', $book->id, null, ['slug' => $book->slug, 'status' => $book->status]);

        return response()->json(['book' => BookPresenter::adminBook($book)], 201);
    }

    public function update(Request $request, int $id)
    {
        $book = Book::findOrFail($id);
        $before = ['price' => $book->price, 'status' => $book->status];
        $data = $this->validated($request, $book);
        $price = $data['price'] ?? null;
        unset($data['price']);
        DB::transaction(function () use ($book, $data, $price, $request) {
            $book->update($data);
            if ($price !== null) {
                $book->changePrice((int) $price, $request->user());
            }
        });
        $this->logger->log($request->user(), ActivityLogger::BOOK_SAVED, 'book', $book->id, $before, ['price' => $book->price, 'status' => $book->status]);

        return response()->json(['book' => BookPresenter::adminBook($book->loadCount(self::ordersCount()))]);
    }

    /** « تغيير السعر » : le nouveau prix vaut pour les commandes À VENIR seulement. */
    public function changePrice(Request $request, int $id)
    {
        $data = $request->validate([
            'price' => 'required|integer|min:0|max:1000000',
            'note' => 'nullable|string|max:255',
        ]);
        $book = Book::findOrFail($id);
        $before = $book->price;
        if ($book->changePrice((int) $data['price'], $request->user(), $data['note'] ?? null)) {
            $this->logger->log($request->user(), ActivityLogger::BOOK_PRICE_CHANGED, 'book', $book->id, ['price' => $before], ['price' => $book->price]);
        }

        return response()->json([
            'book' => BookPresenter::adminBook($book->loadCount(self::ordersCount())),
            'prices' => $this->priceHistory($book),
        ]);
    }

    /** L'historique du prix, le plus récent d'abord, avec les chiffres de chaque prix. */
    public function prices(int $id)
    {
        return response()->json(['prices' => $this->priceHistory(Book::findOrFail($id))]);
    }

    /**
     * Par prix : les commandes (`kind=order`) reçues À ce prix unitaire, leurs exemplaires et la
     * valeur des livres (sans livraison) des commandes vivantes. CALCULÉ, jamais stocké. Un prix
     * revenu deux fois dans l'historique partage les mêmes chiffres (ils se lisent par prix).
     */
    private function priceHistory(Book $book): array
    {
        $rows = $book->prices()->with('author')->orderByDesc('effective_from')->orderByDesc('id')->get();
        $orders = BookOrder::orders()->where('book_id', $book->id)->get(['id', 'unit_price', 'quantity', 'call_status', 'delivery_status']);
        $byPrice = $orders->groupBy('unit_price');

        $until = null;
        $history = [];
        foreach ($rows as $row) {
            $atPrice = $byPrice->get($row->price, collect());
            $history[] = BookPresenter::price($row, $until) + [
                'ordersCount' => $atPrice->count(),
                'copies' => (int) $atPrice->sum('quantity'),
                'liveBooksValue' => (int) $atPrice->filter(fn (BookOrder $o) => $o->isLive())->sum(fn (BookOrder $o) => $o->subtotal()),
            ];
            $until = $row->effective_from;
        }

        return $history;
    }

    private function validated(Request $request, ?Book $book = null): array
    {
        $data = $request->validate([
            'slug' => ['required', 'string', 'max:80', 'regex:/^[a-z0-9]+(-[a-z0-9]+)*$/', Rule::unique('books', 'slug')->ignore($book?->id)],
            'title' => 'required|string|max:255',
            'subtitle' => 'nullable|string|max:255',
            'author' => 'nullable|string|max:255',
            'summary' => 'nullable|string|max:5000',
            'content' => 'nullable|array',
            // Obligatoire à la création ; à la mise à jour, facultatif et passé par changePrice().
            'price' => [$book ? 'sometimes' : 'required', 'integer', 'min:0', 'max:1000000'],
            'coverImage' => 'nullable|string|max:255',
            'gallery' => 'nullable|array',
            'gallery.*' => 'string|max:255',
            'status' => ['required', Rule::in([Book::STATUS_DRAFT, Book::STATUS_PUBLISHED])],
            'sortOrder' => 'nullable|integer|min:0|max:65535',
        ]);

        // L'API parle camelCase, la base snake_case.
        $data['cover_image'] = $data['coverImage'] ?? null;
        $data['sort_order'] = $data['sortOrder'] ?? 0;
        unset($data['coverImage'], $data['sortOrder']);

        return $data;
    }
}
