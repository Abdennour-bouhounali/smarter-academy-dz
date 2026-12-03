<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Collection;

/**
 * Une vente HORS du site (BOOKS_STORE.md §6decies) : `shared` — vendue ensemble (administrateur et
 * gestionnaire) — ou `personal` — vendue par l'administrateur seul, jamais lue par le gestionnaire.
 * Elle se saisit d'abord comme une COMMANDE (`pending`), puis devient `sold` quand l'argent est reçu : seules les
 * ventes `sold` comptent (chiffres, stock, compte). `sold_on` est alors le jour de l'encaissement, `ordered_on` celui
 * de la commande ; tant qu'elle est `pending`, `sold_on` porte le jour de la commande.
 */
class BookDirectSale extends Model
{
    public const SCOPE_SHARED = 'shared';

    public const SCOPE_PERSONAL = 'personal';

    public const STATUS_PENDING = 'pending';

    public const STATUS_SOLD = 'sold';

    /** Les manières de vendre proposées, dans l'ordre de la page ; tout autre texte est libre. */
    public const CHANNELS = ['hand', 'library', 'fair', 'school', 'bookshop', 'other'];

    protected $fillable = [
        'sold_on', 'ordered_on', 'status', 'book_id', 'quantity', 'unit_price', 'scope', 'channel', 'buyer_name', 'buyer_phone', 'seller_percent', 'collected_by', 'note', 'created_by',
    ];

    protected function casts(): array
    {
        return [
            'sold_on' => 'date:Y-m-d',
            'ordered_on' => 'date:Y-m-d',
            'quantity' => 'integer',
            'unit_price' => 'integer',
            'seller_percent' => 'integer',
        ];
    }

    /** Les ventes qui COMPTENT : l'argent est reçu. */
    public function scopeSold($query)
    {
        return $query->where('status', self::STATUS_SOLD);
    }

    public function isSold(): bool
    {
        return $this->status === self::STATUS_SOLD;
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
