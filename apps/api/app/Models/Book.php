<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

/**
 * Un livre papier vendu par la plateforme. Voir docs/architecture/BOOKS_STORE.md.
 *
 * `price` est le prix EN VIGUEUR. Son historique (`book_prices`, §2ter) ne peut pas être
 * sauté : toute sauvegarde qui crée le livre ou change son prix écrit UNE ligne
 * d'historique (événements `created` / `updated`). Le chemin voulu est `changePrice()` — l'action
 * « تغيير السعر » du tableau de bord —, qui dit aussi qui et pourquoi, dans une transaction.
 * Les commandes gardent leur `unit_price` figé : rien ici ne les touche.
 */
class Book extends Model
{
    public const STATUS_DRAFT = 'draft';

    public const STATUS_PUBLISHED = 'published';

    protected $fillable = [
        'slug', 'title', 'subtitle', 'author', 'summary', 'content',
        'price', 'cover_image', 'gallery', 'status', 'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'content' => 'array',
            'gallery' => 'array',
            'price' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    /** Qui change le prix et pourquoi — posé par changePrice(), lu par les événements `created` / `updated`. */
    private ?int $priceChangedBy = null;

    private ?string $priceNote = null;

    protected static function booted(): void
    {
        static::created(fn (Book $book) => $book->recordPrice());
        static::updated(function (Book $book) {
            if ($book->wasChanged('price')) {
                $book->recordPrice();
            }
        });
    }

    private function recordPrice(): void
    {
        $this->prices()->create([
            'price' => $this->price,
            'effective_from' => now(),
            'changed_by' => $this->priceChangedBy ?? auth()->id(),
            'note' => $this->priceNote,
        ]);
        $this->priceChangedBy = null;
        $this->priceNote = null;
    }

    /**
     * LE changement de prix : le livre et sa ligne d'historique dans une transaction.
     * Même prix que l'actuel : rien n'est écrit (false). Les commandes reçues gardent le leur.
     */
    public function changePrice(int $price, ?User $by = null, ?string $note = null): bool
    {
        if ($price === $this->price) {
            return false;
        }

        return DB::transaction(function () use ($price, $by, $note) {
            $this->withPriceAuthor($by, $note);
            $this->price = $price;
            $this->save();

            return true;
        });
    }

    /** Qui (et pourquoi) pour la prochaine ligne d'historique — un livre créé au tableau de bord. */
    public function withPriceAuthor(?User $by, ?string $note = null): static
    {
        $this->priceChangedBy = $by?->id;
        $this->priceNote = $note !== null && trim($note) !== '' ? trim($note) : null;

        return $this;
    }

    public function orders(): HasMany
    {
        return $this->hasMany(BookOrder::class);
    }

    public function prices(): HasMany
    {
        return $this->hasMany(BookPrice::class);
    }

    public function scopePublished($query)
    {
        return $query->where('status', self::STATUS_PUBLISHED);
    }
}
