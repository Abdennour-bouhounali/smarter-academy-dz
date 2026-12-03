<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * L'ACCORD de partage, daté (2026-12-03, BOOKS_STORE.md §6decies ; owner : « the shares could be edited later
 * after 1000 sold copies of the book ») : à partir du jour `effective_from`, la part du capital dans le bénéfice
 * (`capital_percent`, le travail = le reste), la part du vendeur dans le travail (`seller_percent`), celle d'une
 * vente en gros (`wholesale_percent`) et le seuil du gros (`wholesale_above` exemplaires). Sans ligne : l'accord
 * de départ, `BookShareRule::DEFAULTS` (65 / 40 / 50 / 80).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('book_share_rules', function (Blueprint $table) {
            $table->id();
            $table->date('effective_from')->unique();
            $table->unsignedTinyInteger('capital_percent');
            $table->unsignedTinyInteger('seller_percent');
            $table->unsignedTinyInteger('wholesale_percent');
            $table->unsignedInteger('wholesale_above');
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('book_share_rules');
    }
};
