<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Une réclamation ouverte chez le transporteur pour un colis déjà « prêt à expédier » : elle DEMANDE un
 * changement (livraison, montant, téléphone), un agent l'applique ou la refuse (BOOKS_STORE.md §2decies).
 */
class BookOrderClaim extends Model
{
    public const PENDING = 0;

    public const PROCESSING = 1;

    public const DONE = 2;

    public const REFUSED = 3;

    public const CANCELLED = 4;

    /** Encore entre les mains du transporteur. */
    public const OPEN = [self::PENDING, self::PROCESSING];

    protected $fillable = ['book_order_id', 'carrier_id', 'reference', 'type', 'fields', 'status', 'status_label', 'admin_remark'];

    protected function casts(): array
    {
        return ['fields' => 'array', 'status' => 'integer', 'carrier_id' => 'integer'];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(BookOrder::class, 'book_order_id');
    }

    public function isOpen(): bool
    {
        return in_array($this->status, self::OPEN, true);
    }
}
