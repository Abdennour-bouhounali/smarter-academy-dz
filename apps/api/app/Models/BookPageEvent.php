<?php

namespace App\Models;

use App\Domain\Books\SalesAnalytics;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

/**
 * Les compteurs de la page d'un livre (BOOKS_STORE.md §6septies) : combien de visiteurs ont ouvert la
 * page, vu le formulaire, touché son premier champ, tapé « اطلب الآن » ou « واتساب » — par jour
 * ALGÉRIEN, livre, genre de source (`BookOrder::classifySource`) et annonce. Rien de personnel : une
 * ligne n'est qu'un nombre.
 */
class BookPageEvent extends Model
{
    public const VIEW = 'view';

    public const FORM_SEEN = 'form_seen';

    public const FORM_TOUCHED = 'form_touched';

    public const CTA = 'cta';

    public const WHATSAPP = 'whatsapp';

    public const STEPS = [self::VIEW, self::FORM_SEEN, self::FORM_TOUCHED, self::CTA, self::WHATSAPP];

    /** La clé de chaque étape dans les réponses de l'administration (camelCase). */
    public const KEYS = [
        self::VIEW => 'view',
        self::FORM_SEEN => 'formSeen',
        self::FORM_TOUCHED => 'formTouched',
        self::CTA => 'cta',
        self::WHATSAPP => 'whatsapp',
    ];

    protected $fillable = ['date', 'book_id', 'step', 'source_kind', 'ad_id', 'count'];

    protected function casts(): array
    {
        return ['date' => 'date', 'count' => 'integer'];
    }

    /**
     * UN événement : +1 sur sa ligne, créée au besoin — en une seule requête (upsert), donc sans
     * course entre deux visiteurs. `$source` est la source déjà nettoyée (`BookStoreController::source`).
     *
     * @param  array<string, string|bool|null>  $source
     */
    public static function record(Book $book, string $step, array $source): void
    {
        $kind = BookOrder::classifySource($source['utm_source'] ?? null, $source['utm_content'] ?? null, (bool) ($source['meta_click'] ?? false));
        $now = now();
        $count = DB::getQueryGrammar()->wrap('count');

        static::query()->upsert([[
            'date' => CarbonImmutable::now(SalesAnalytics::TZ)->toDateString(),
            'book_id' => $book->id,
            'step' => $step,
            'source_kind' => $kind,
            'ad_id' => $kind === BookOrder::SOURCE_AD ? (string) $source['utm_content'] : '',
            'count' => 1,
            'created_at' => $now,
            'updated_at' => $now,
        ]], ['date', 'book_id', 'step', 'source_kind', 'ad_id'], [
            'count' => DB::raw($count.' + 1'),
            'updated_at' => $now,
        ]);
    }

    /**
     * Les totaux par étape sur [from, to] (jours algériens), clés camelCase ; `$kinds` restreint aux
     * genres de source donnés (null : toutes les sources).
     *
     * @param  list<string>|null  $kinds
     * @return array<string, int>
     */
    public static function totals(string $from, string $to, ?int $bookId = null, ?array $kinds = null): array
    {
        $sums = static::query()
            ->whereBetween('date', [$from, $to])
            ->when($bookId, fn ($q) => $q->where('book_id', $bookId))
            ->when($kinds !== null, fn ($q) => $q->whereIn('source_kind', $kinds))
            ->groupBy('step')
            ->selectRaw('step, SUM('.DB::getQueryGrammar()->wrap('count').') as total')
            ->pluck('total', 'step');

        $out = [];
        foreach (self::KEYS as $step => $key) {
            $out[$key] = (int) ($sums[$step] ?? 0);
        }

        return $out;
    }

    /** Le premier jour où un événement a été compté (tous livres) : le début du comptage, ou null. */
    public static function since(): ?string
    {
        $first = static::query()->min('date');

        return $first === null ? null : CarbonImmutable::parse($first)->toDateString();
    }
}
