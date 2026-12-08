<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Une ligne INCOMPLÈTE notifie le téléphone si elle l'est encore 10 minutes après sa création (owner, 2026-12-08 :
 * « enhance the notification to handle also: order not complete » — BOOKS_STORE.md §6quater). La colonne dit
 * qu'elle a été traitée (notifiée, ou écartée sans sonner). Les lignes incomplètes DÉJÀ là reçoivent `now()` :
 * le déploiement ne sonne pas pour tout l'arriéré.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->timestamp('incomplete_notified_at')->nullable()->after('kind');
        });

        DB::table('book_orders')->where('kind', 'incomplete')->update(['incomplete_notified_at' => now()]);
    }

    public function down(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->dropColumn('incomplete_notified_at');
        });
    }
};
