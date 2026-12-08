<?php

namespace App\Domain\Books;

use App\Domain\Push\AdminPush;
use App\Models\BookOrder;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * « طلب غير مكتمل » sur le téléphone (owner, 2026-12-08 : « enhance the notification to handle also: order not
 * complete » — BOOKS_STORE.md §6quater). Un visiteur qui tape son téléphone crée la ligne incomplète AUSSITÔT, et la
 * plupart envoient la vraie commande quelques secondes plus tard : sonner à la création sonnerait deux fois pour
 * chaque commande. La notification ne part donc que pour une ligne ENCORE incomplète `DELAY_MINUTES` après sa
 * création — par `books:incomplete-notify`, planifiée toutes les 5 minutes.
 *
 * Chaque ligne n'est traitée qu'UNE fois (`incomplete_notified_at`) : notifiée, ou écartée sans sonner si elle a
 * plus de `MAX_AGE_HOURS` (planificateur arrêté longtemps) ou si elle est annulée. Une ligne devenue commande
 * entre-temps n'a plus `kind = incomplete` : elle n'est jamais choisie.
 */
class IncompleteNotifier
{
    /** Le délai avant de sonner : le temps qu'un visiteur envoie le formulaire qu'il remplit. */
    public const DELAY_MINUTES = 10;

    /** Au-delà, la ligne est marquée sans sonner (le planificateur rattrape un retard, pas un arriéré). */
    public const MAX_AGE_HOURS = 24;

    public function __construct(private AdminPush $push) {}

    /** Traite les lignes dues. Rend le nombre de notifications envoyées. */
    public function run(): int
    {
        $sent = 0;
        BookOrder::query()
            ->incomplete()
            ->whereNull('incomplete_notified_at')
            ->where('created_at', '<=', now()->subMinutes(self::DELAY_MINUTES))
            ->chunkById(100, function ($lines) use (&$sent) {
                foreach ($lines as $line) {
                    // Marquée AVANT l'envoi, sous condition : deux passages simultanés ne sonnent pas deux fois,
                    // et une ligne devenue commande à l'instant n'est pas notifiée. `toBase()` : `updated_at` ne bouge
                    // pas (« آخر تحديث » reste le dernier geste d'une personne).
                    $claimed = BookOrder::whereKey($line->id)->where('kind', BookOrder::KIND_INCOMPLETE)
                        ->whereNull('incomplete_notified_at')->toBase()->update(['incomplete_notified_at' => now()]);
                    if ($claimed === 0 || ! $this->due($line)) {
                        continue;
                    }
                    try {
                        $this->push->send('book_incomplete', $line->id);
                        $sent++;
                    } catch (Throwable $e) {
                        // Comme les autres envois : une panne est journalisée, rien n'est réessayé.
                        Log::warning('webpush.incomplete_failed', ['id' => $line->id, 'message' => $e->getMessage()]);
                    }
                }
            });

        return $sent;
    }

    /** Sonner pour cette ligne ? Ni trop vieille, ni annulée à l'appel. */
    private function due(BookOrder $line): bool
    {
        return $line->created_at->greaterThan(now()->subHours(self::MAX_AGE_HOURS))
            && $line->call_status !== BookOrder::CALL_CANCELLED;
    }
}
