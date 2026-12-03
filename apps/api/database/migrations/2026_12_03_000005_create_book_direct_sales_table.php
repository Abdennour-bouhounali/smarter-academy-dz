<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Les ventes HORS du site (2026-12-03, BOOKS_STORE.md §6decies) : de la main à la main, dans une
 * bibliothèque, à un salon, en gros… `scope` dit à qui elles sont : `shared` — vendu ENSEMBLE
 * (l'administrateur et le gestionnaire de la librairie, qui partagent le bénéfice) — ou `personal` —
 * vendu par l'administrateur SEUL, que le gestionnaire ne lit jamais. `seller_percent` : la part du
 * vendeur convenue pour CETTE vente (« بالمفاهمة ») ; NULL = la règle (`BookDirectSale::sellerPercent`).
 * `collected_by` : qui a encaissé (ventes `shared`).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('book_direct_sales', function (Blueprint $table) {
            $table->id();
            $table->date('sold_on')->index();
            $table->foreignId('book_id')->constrained('books')->cascadeOnDelete();
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('unit_price');
            $table->string('scope', 10)->index();
            $table->string('channel', 60);
            $table->unsignedTinyInteger('seller_percent')->nullable();
            $table->foreignId('collected_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('note', 255)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('book_direct_sales');
    }
};
