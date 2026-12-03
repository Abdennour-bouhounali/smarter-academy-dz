<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Une vente hors du site se saisit d'abord comme une COMMANDE (`pending` : pas encore vendue), puis devient
 * `sold` le jour où l'argent est reçu (owner, 2026-12-03 ; BOOKS_STORE.md §6decies). Seules les ventes `sold`
 * comptent. `ordered_on` garde le jour de la commande quand `sold_on` devient le jour de l'encaissement.
 * Les ventes déjà saisies étaient payées le jour même : elles sont `sold`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('book_direct_sales', function (Blueprint $table) {
            $table->string('status', 10)->default('pending')->index()->after('scope');
            $table->date('ordered_on')->nullable()->after('sold_on');
        });
        DB::table('book_direct_sales')->update(['status' => 'sold']);
    }

    public function down(): void
    {
        Schema::table('book_direct_sales', function (Blueprint $table) {
            $table->dropColumn(['status', 'ordered_on']);
        });
    }
};
