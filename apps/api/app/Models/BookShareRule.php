<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Collection;

/**
 * L'accord de partage en vigueur à partir d'un jour (BOOKS_STORE.md §6decies) — un historique daté, comme
 * `MetaAdRate` : on ajoute une ligne quand l'accord change (par exemple après 1000 exemplaires vendus), les
 * ventes d'avant gardent le leur.
 */
class BookShareRule extends Model
{
    /** L'accord de départ (owner, 2026-12-03) : capital 65 % (travail 35 %), vendeur 40 % du travail, 50 % au-delà de 80 exemplaires. */
    public const DEFAULTS = ['capitalPercent' => 65, 'sellerPercent' => 40, 'wholesalePercent' => 50, 'wholesaleAbove' => 80];

    protected $fillable = ['effective_from', 'capital_percent', 'seller_percent', 'wholesale_percent', 'wholesale_above', 'changed_by'];

    protected function casts(): array
    {
        return [
            'effective_from' => 'date:Y-m-d',
            'capital_percent' => 'integer',
            'seller_percent' => 'integer',
            'wholesale_percent' => 'integer',
            'wholesale_above' => 'integer',
        ];
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }

    /** L'historique, du plus ancien au plus récent (l'ordre de `termsOn`). */
    public static function rules(): Collection
    {
        return self::query()->with('author:id,first_name,last_name,email')->orderBy('effective_from')->get();
    }

    /** @return array{capitalPercent: int, sellerPercent: int, wholesalePercent: int, wholesaleAbove: int} */
    public function terms(): array
    {
        return ['capitalPercent' => $this->capital_percent, 'sellerPercent' => $this->seller_percent,
            'wholesalePercent' => $this->wholesale_percent, 'wholesaleAbove' => $this->wholesale_above];
    }

    /**
     * L'accord en vigueur le jour `Y-m-d`.
     *
     * @return array{capitalPercent: int, sellerPercent: int, wholesalePercent: int, wholesaleAbove: int}
     */
    public static function termsOn(Collection $rules, string $day): array
    {
        $terms = self::DEFAULTS;
        foreach ($rules as $rule) {
            if ($rule->effective_from->toDateString() > $day) {
                break;
            }
            $terms = $rule->terms();
        }

        return $terms;
    }
}
