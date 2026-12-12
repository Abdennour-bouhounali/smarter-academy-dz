<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Qui porte le colis (owner, 2026-12-12 : « sometimes I deliver the book myself, not by the company ») :
 * `carrier` — le transporteur (défaut, toutes les commandes d'avant) ; `self` — « أوصله أنا », l'administrateur
 * lui-même : l'état du colis se pose alors à la main, et ses comptes restent séparés de ceux du transporteur
 * (BOOKS_STORE.md §2duodecies).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->string('delivered_by', 10)->default('carrier')->after('delivery_status');
        });
    }

    public function down(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->dropColumn('delivered_by');
        });
    }
};
