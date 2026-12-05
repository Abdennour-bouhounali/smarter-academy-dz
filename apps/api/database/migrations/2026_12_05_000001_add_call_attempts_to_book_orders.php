<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Le nombre d'appels SANS RÉPONSE d'une commande (owner, 2026-12-05 : « when the user calls the client and sets
 * “no answer”, he can raise the number of calls » — BOOKS_STORE.md §2nonies). Chaque passage à « Pas de réponse »
 * compte un appel ; le bouton « +1 » de la liste en ajoute un sans changer l'état.
 * Rattrapage : le nombre de passages à `no_answer` déjà écrits dans l'historique (au moins 1 pour une commande
 * qui y est encore).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->unsignedSmallInteger('call_attempts')->default(0)->after('call_status');
        });

        $counts = DB::table('book_order_events')
            ->where('type', 'call_status')->where('to_value', 'no_answer')
            ->groupBy('book_order_id')->selectRaw('book_order_id, COUNT(*) AS n')
            ->pluck('n', 'book_order_id');
        foreach ($counts as $orderId => $n) {
            DB::table('book_orders')->where('id', $orderId)->update(['call_attempts' => min(999, (int) $n)]);
        }
        DB::table('book_orders')->where('call_status', 'no_answer')->where('call_attempts', 0)->update(['call_attempts' => 1]);
    }

    public function down(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->dropColumn('call_attempts');
        });
    }
};
