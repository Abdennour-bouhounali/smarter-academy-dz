<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Un paiement des annonces saisi à la main (« تكاليف الإعلانات », BOOKS_STORE.md §6duodecies) : `usd` dollars au prix
 * `rate` (دج pour 1 $) ; `amount` (دج entiers) = round(usd × rate), calculé par le serveur. Un montant GLOBAL, compté en
 * entier le jour `spent_on` dans le coût des livres (`ExpenseAnalytics`, règle 3) ; qui l'a payé suit `BookAdPayer`.
 */
class BookAdCost extends Model
{
    protected $fillable = ['spent_on', 'usd', 'rate', 'amount', 'note', 'created_by'];

    protected function casts(): array
    {
        return [
            'spent_on' => 'date:Y-m-d',
            'usd' => 'float',
            'rate' => 'float',
            'amount' => 'integer',
        ];
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** Le montant en دج d'un paiement : dollars × prix du dollar, arrondi au دج. */
    public static function amountOf(float $usd, float $rate): int
    {
        return (int) round($usd * $rate);
    }
}
