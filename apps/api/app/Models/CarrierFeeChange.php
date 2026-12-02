<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Un prix de livraison qui a changé chez le transporteur (BOOKS_STORE.md §2octies) : noté par
 * `CarrierPlaces::syncWilayas`, annoncé à l'administration tant que `seen_at` est vide.
 */
class CarrierFeeChange extends Model
{
    protected $fillable = ['wilaya_id', 'mode', 'old_fee', 'new_fee', 'seen_at'];

    protected function casts(): array
    {
        return ['old_fee' => 'integer', 'new_fee' => 'integer', 'seen_at' => 'datetime'];
    }

    public function wilaya(): BelongsTo
    {
        return $this->belongsTo(CarrierWilaya::class, 'wilaya_id');
    }
}
