<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BookMessage;
use App\Models\BookOrder;
use App\Models\BookOrderEvent;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * « منذ آخر زيارة » (2026-11-29) : ce qui est arrivé depuis que CE compte a regardé — de
 * nouvelles commandes, de nouvelles lignes incomplètes, de nouveaux messages, des colis revenus
 * (`returned`, 2026-12-08) —, compté sur le
 * serveur à partir d'un « vu jusqu'à » par compte et par sujet (`admin_seen_marks`). Une
 * notification manquée (téléphone éteint, compte déconnecté) se voit donc quand même à
 * l'ouverture du tableau de bord. BOOKS_STORE.md §6quater.
 */
class AdminBookAlertsController extends Controller
{
    public const TOPICS = ['book_order', 'incomplete', 'book_message', 'returned'];

    /** Jamais regardé : ce qui est arrivé ces dernières 24 h. */
    private const FIRST_LOOK_HOURS = 24;

    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        $since = $this->marks($user);

        return response()->json([
            'counts' => [
                'book_order' => $this->newOrders($user, $since['book_order']),
                'incomplete' => BookOrder::incomplete()->where('created_at', '>', $since['incomplete'])->count(),
                'book_message' => BookMessage::where('created_at', '>', $since['book_message'])->count(),
                'returned' => $this->newReturns($user, $since['returned']),
            ],
            'since' => $since,
        ]);
    }

    /** Ce compte a regardé ce sujet maintenant. Rend le « vu jusqu'à » PRÉCÉDENT (la page surligne ce qui est plus récent). */
    public function seen(Request $request): JsonResponse
    {
        $data = $request->validate(['topic' => ['required', Rule::in(self::TOPICS)]]);
        $user = $request->user();
        $previous = $this->marks($user)[$data['topic']];
        DB::table('admin_seen_marks')->updateOrInsert(
            ['user_id' => $user->id, 'topic' => $data['topic']],
            ['seen_at' => now()],
        );

        return response()->json(['previous' => $previous]);
    }

    /** @return array<string, Carbon> */
    private function marks(User $user): array
    {
        $rows = DB::table('admin_seen_marks')->where('user_id', $user->id)->pluck('seen_at', 'topic');
        $default = now()->subHours(self::FIRST_LOOK_HOURS);

        return collect(self::TOPICS)->mapWithKeys(fn ($topic) => [
            $topic => isset($rows[$topic]) ? Carbon::parse($rows[$topic]) : $default,
        ])->all();
    }

    /**
     * Les commandes devenues des commandes depuis `$since` : reçues (`created`), ou une ligne
     * incomplète qui l'est devenue (`kind`) — sauf ce que ce compte a fait lui-même.
     */
    private function newOrders(User $user, Carbon $since): int
    {
        return BookOrderEvent::query()
            ->where('created_at', '>', $since)
            ->where(fn ($q) => $q
                ->where(fn ($c) => $c->where('type', 'created')->where('to_value', BookOrder::CALL_NEW))
                ->orWhere(fn ($k) => $k->where('type', 'kind')->where('to_value', BookOrder::KIND_ORDER)))
            ->where(fn ($q) => $q->whereNull('user_id')->orWhere('user_id', '!=', $user->id))
            ->whereHas('order', fn ($q) => $q->where('kind', BookOrder::KIND_ORDER))
            ->distinct()
            ->count('book_order_id');
    }

    /**
     * Les commandes devenues « Retour » depuis `$since` — l'événement `delivery_status` → `returned`, écrit par
     * le changement à la main (`user_id` = son auteur) ET par la relecture du transporteur (`user_id` NULL) —,
     * encore « Retour » aujourd'hui, sauf ce que ce compte a fait lui-même.
     */
    private function newReturns(User $user, Carbon $since): int
    {
        return BookOrderEvent::query()
            ->where('created_at', '>', $since)
            ->where('type', 'delivery_status')->where('to_value', BookOrder::RETURNED)
            ->where(fn ($q) => $q->whereNull('user_id')->orWhere('user_id', '!=', $user->id))
            ->whereHas('order', fn ($q) => $q->where('delivery_status', BookOrder::RETURNED))
            ->distinct()
            ->count('book_order_id');
    }
}
