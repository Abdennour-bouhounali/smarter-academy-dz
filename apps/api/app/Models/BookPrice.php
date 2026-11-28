<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Une ligne de l'historique du prix d'un livre : le prix, depuis quand, qui l'a fixé.
 * Écrite UNIQUEMENT par `Book` (création ou changement de `books.price`) — jamais à la main.
 * Voir docs/architecture/BOOKS_STORE.md §2ter.
 */
class BookPrice extends Model
{
    protected $fillable = ['book_id', 'price', 'effective_from', 'changed_by', 'note'];

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'effective_from' => 'datetime',
        ];
    }

    public function book(): BelongsTo
    {
        return $this->belongsTo(Book::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
