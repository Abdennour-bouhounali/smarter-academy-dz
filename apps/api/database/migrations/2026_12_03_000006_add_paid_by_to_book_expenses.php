<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * « من دفع » (2026-12-03, BOOKS_STORE.md §6decies) : le gestionnaire de la librairie met aussi de
 * l'argent dans le projet — chaque dépense dit QUI l'a payée (son capital, dans « الحساب بيننا »).
 * Les dépenses déjà saisies : payées par celui qui les a saisies.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('book_expenses', function (Blueprint $table) {
            $table->foreignId('paid_by')->nullable()->after('amount')->constrained('users')->nullOnDelete();
        });
        DB::table('book_expenses')->whereNull('paid_by')->update(['paid_by' => DB::raw('created_by')]);
    }

    public function down(): void
    {
        Schema::table('book_expenses', function (Blueprint $table) {
            $table->dropConstrainedForeignId('paid_by');
        });
    }
};
