<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * L'acheteur d'une vente hors du site (owner, 2026-12-03 ; BOOKS_STORE.md §6decies) : le nom de la personne ou de
 * la librairie (demandé à chaque saisie ; NULL seulement sur les ventes d'avant cette règle) et son téléphone s'il
 * existe.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('book_direct_sales', function (Blueprint $table) {
            $table->string('buyer_name', 120)->nullable()->after('channel');
            $table->string('buyer_phone', 20)->nullable()->after('buyer_name');
        });
    }

    public function down(): void
    {
        Schema::table('book_direct_sales', function (Blueprint $table) {
            $table->dropColumn(['buyer_name', 'buyer_phone']);
        });
    }
};
