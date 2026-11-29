<?php

namespace App\Domain\Books;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Le numéro d'une commande (owner, 2026-11-29) : une lettre et trois chiffres — A-001 … A-100,
 * B-001 … B-100, …, Z-100, puis AA-001 … — 100 commandes par lettre.
 *
 * Le n-ième numéro vient d'un COMPTEUR du serveur (`book_order_counters`), lu et incrémenté
 * sous verrou de ligne dans la transaction qui crée ou complète la commande : deux commandes
 * simultanées n'ont jamais le même numéro, et un numéro n'est jamais réutilisé (même après une
 * suppression). Une ligne INCOMPLÈTE ne consomme pas de numéro : elle porte une référence
 * provisoire interne (`DRAFT-…`) et reçoit le suivant quand elle devient une commande.
 * Voir BOOKS_STORE.md §2sexies.
 */
final class OrderNumber
{
    public const PER_LETTER = 100;

    public const PROVISIONAL_PREFIX = 'DRAFT-';

    private const COUNTER = 'order';

    /** Le n-ième numéro (n ≥ 1) : 1 → A-001, 100 → A-100, 101 → B-001, 2600 → Z-100, 2601 → AA-001. */
    public static function format(int $n): string
    {
        if ($n < 1) {
            throw new \InvalidArgumentException('Un numéro de commande commence à 1.');
        }
        $letters = '';
        // Lettres « bijectives » en base 26 (comme les colonnes d'un tableur) : A … Z, AA, AB…
        for ($i = intdiv($n - 1, self::PER_LETTER) + 1; $i > 0; $i = intdiv($i - 1, 26)) {
            $letters = chr(65 + ($i - 1) % 26).$letters;
        }

        return $letters.'-'.str_pad((string) ((($n - 1) % self::PER_LETTER) + 1), 3, '0', STR_PAD_LEFT);
    }

    /** L'inverse de format() ; null pour une autre forme (BK-…, DRAFT-…). */
    public static function parse(string $reference): ?int
    {
        if (! preg_match('/^([A-Z]+)-(\d{3})$/', $reference, $m) || (int) $m[2] < 1 || (int) $m[2] > self::PER_LETTER) {
            return null;
        }
        $index = 0;
        foreach (str_split($m[1]) as $char) {
            $index = $index * 26 + (ord($char) - 64);
        }

        return ($index - 1) * self::PER_LETTER + (int) $m[2];
    }

    /**
     * Le numéro SUIVANT, réservé pour de bon (le compteur ne recule jamais). À appeler DANS la
     * transaction qui crée ou complète la commande : la ligne du compteur reste verrouillée
     * jusqu'à sa fin.
     */
    public static function next(): string
    {
        return DB::transaction(function () {
            $row = DB::table('book_order_counters')->where('name', self::COUNTER)->lockForUpdate()->first();
            if ($row === null) {
                DB::table('book_order_counters')->insertOrIgnore(['name' => self::COUNTER, 'value' => 0]);
                $row = DB::table('book_order_counters')->where('name', self::COUNTER)->lockForUpdate()->first();
            }
            $n = (int) $row->value + 1;
            DB::table('book_order_counters')->where('name', self::COUNTER)->update(['value' => $n]);

            return self::format($n);
        });
    }

    /** Une référence interne, unique, qui n'est PAS un numéro de commande (ligne incomplète). */
    public static function provisional(): string
    {
        return self::PROVISIONAL_PREFIX.Str::upper(Str::random(12));
    }

    public static function isProvisional(?string $reference): bool
    {
        return $reference !== null && str_starts_with($reference, self::PROVISIONAL_PREFIX);
    }
}
