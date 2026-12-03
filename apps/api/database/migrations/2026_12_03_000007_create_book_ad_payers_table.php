<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Qui paie les annonces Meta (2026-12-03, BOOKS_STORE.md §6decies) : la dépense Meta est lue chez
 * Meta, elle n'a pas de « من دفع ». Une règle DATÉE, comme `meta_ad_rates` : à partir du jour
 * `effective_from`, le gestionnaire (le vendeur) en paie `seller_percent` %, l'administrateur le
 * reste. Sans ligne : 100 % (le gestionnaire).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('book_ad_payers', function (Blueprint $table) {
            $table->id();
            $table->date('effective_from')->unique();
            $table->unsignedTinyInteger('seller_percent');
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('book_ad_payers');
    }
};
