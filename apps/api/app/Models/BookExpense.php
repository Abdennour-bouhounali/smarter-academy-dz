<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Une dépense du projet des livres (« المصاريف »). `lump` : un montant payé une fois ; `unit` : un
 * achat à l'unité (`unit_price` × `quantity`, par exemplaire `copy` ou par colis `parcel`), c'est
 * du STOCK. `book_id` NULL = pour tous les livres. `paid_by` : qui l'a payée (défaut : qui l'a saisie). `amount` (دج entiers) est calculé par le serveur
 * pour `unit`. Les règles du coût : `App\Domain\Books\ExpenseAnalytics`.
 */
class BookExpense extends Model
{
    public const KIND_LUMP = 'lump';

    public const KIND_UNIT = 'unit';

    public const KINDS = [self::KIND_LUMP, self::KIND_UNIT];

    public const UNIT_COPY = 'copy';

    public const UNIT_PARCEL = 'parcel';

    public const UNITS = [self::UNIT_COPY, self::UNIT_PARCEL];

    /** Les catégories proposées, dans l'ordre de la page ; tout autre texte est une catégorie libre. */
    public const CATEGORIES = ['printing', 'packaging', 'ads', 'delivery', 'design', 'tools', 'other'];

    /** La catégorie de la dépense Meta, lue automatiquement : jamais une ligne de cette table. */
    public const META_ADS = 'meta_ads';

    protected $fillable = [
        'spent_on', 'category', 'book_id', 'label', 'kind', 'unit_of', 'unit_price', 'quantity', 'amount', 'paid_by', 'created_by',
    ];

    protected function casts(): array
    {
        return [
            'spent_on' => 'date:Y-m-d',
            'unit_price' => 'float',
            'quantity' => 'integer',
            'amount' => 'integer',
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

    /** « من دفع » : celui dont cette dépense est le capital (BOOKS_STORE.md §6decies). */
    public function payer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'paid_by');
    }
}
