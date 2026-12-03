<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Collection;

/**
 * Qui paie les annonces Meta, à partir d'un jour : le gestionnaire (le vendeur) `seller_percent` %,
 * l'administrateur le reste. Un historique daté, comme `MetaAdRate`. BOOKS_STORE.md §6decies.
 */
class BookAdPayer extends Model
{
    /** Sans règle : le gestionnaire paie tout (owner, 2026-12-03). */
    public const DEFAULT_SELLER_PERCENT = 100;

    protected $fillable = ['effective_from', 'seller_percent', 'changed_by'];

    protected function casts(): array
    {
        return [
            'effective_from' => 'date:Y-m-d',
            'seller_percent' => 'integer',
        ];
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }

    /** L'historique, du plus ancien au plus récent (l'ordre de `percentOn`). */
    public static function rules(): Collection
    {
        return self::query()->with('author:id,first_name,last_name,email')->orderBy('effective_from')->get();
    }

    /** La part du vendeur en vigueur le jour `Y-m-d`. */
    public static function percentOn(Collection $rules, string $day): int
    {
        $percent = self::DEFAULT_SELLER_PERCENT;
        foreach ($rules as $rule) {
            if ($rule->effective_from->toDateString() > $day) {
                break;
            }
            $percent = $rule->seller_percent;
        }

        return $percent;
    }
}
