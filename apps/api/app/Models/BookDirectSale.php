<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Collection;

/**
 * Une vente HORS du site (BOOKS_STORE.md §6decies) : `shared` — vendue ensemble (administrateur et
 * gestionnaire) — ou `personal` — vendue par l'administrateur seul, jamais lue par le gestionnaire.
 * Elle est payée le jour même : elle compte aussitôt (pas d'état, pas de livraison).
 */
class BookDirectSale extends Model
{
    public const SCOPE_SHARED = 'shared';

    public const SCOPE_PERSONAL = 'personal';

    /** Les manières de vendre proposées, dans l'ordre de la page ; tout autre texte est libre. */
    public const CHANNELS = ['hand', 'library', 'fair', 'school', 'bookshop', 'other'];

    protected $fillable = [
        'sold_on', 'book_id', 'quantity', 'unit_price', 'scope', 'channel', 'seller_percent', 'collected_by', 'note', 'created_by',
    ];

    protected function casts(): array
    {
        return [
            'sold_on' => 'date:Y-m-d',
            'quantity' => 'integer',
            'unit_price' => 'integer',
            'seller_percent' => 'integer',
        ];
    }

    public function book(): BelongsTo
    {
        return $this->belongsTo(Book::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function collector(): BelongsTo
    {
        return $this->belongsTo(User::class, 'collected_by');
    }

    public function amount(): int
    {
        return $this->quantity * $this->unit_price;
    }

    /** L'accord en vigueur le jour de CETTE vente (`BookShareRule::termsOn`). */
    public function terms(Collection $rules): array
    {
        return BookShareRule::termsOn($rules, $this->sold_on->toDateString());
    }

    /** « بيع بالجملة » : UNE vente de plus d'exemplaires que le seuil de l'accord. */
    public function isWholesale(Collection $rules): bool
    {
        return $this->quantity > $this->terms($rules)['wholesaleAbove'];
    }

    /** La part du vendeur dans le travail pour cette vente : convenue (tapée), sinon celle du gros, sinon celle de l'accord. */
    public function sellerPercent(Collection $rules): int
    {
        $terms = $this->terms($rules);

        return $this->seller_percent ?? ($this->isWholesale($rules) ? $terms['wholesalePercent'] : $terms['sellerPercent']);
    }

    /** D'où vient la part : `agreed` (tapée), `wholesale`, `direct`. */
    public function sellerRule(Collection $rules): string
    {
        return $this->seller_percent !== null ? 'agreed' : ($this->isWholesale($rules) ? 'wholesale' : 'direct');
    }
}
