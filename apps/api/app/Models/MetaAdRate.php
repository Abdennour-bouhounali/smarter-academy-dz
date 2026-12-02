<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Une ligne de l'historique du taux de change des annonces : `rate` دج pour 1 unité de la devise
 * du compte publicitaire, en vigueur à partir du jour `effective_from`. Un historique, comme
 * `book_prices` : on ajoute, on ne corrige pas. BOOKS_STORE.md §6sexies b.
 */
class MetaAdRate extends Model
{
    protected $fillable = ['rate', 'effective_from', 'changed_by'];

    protected function casts(): array
    {
        return [
            'rate' => 'float',
            'effective_from' => 'date:Y-m-d',
        ];
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
