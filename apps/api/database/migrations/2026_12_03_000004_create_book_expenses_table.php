<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * « المصاريف » (2026-12-03) : ce que le projet des livres a coûté — impression, emballage, publicité…
 * Saisi par l'administrateur ou le gestionnaire de la librairie. Une dépense est soit un MONTANT
 * (`lump`), soit un ACHAT À L'UNITÉ (`unit` : prix × quantité, par exemplaire ou par colis) — le
 * stock, imputé seulement pour ce qui a servi. `book_id` NULL = une dépense de tous les livres.
 * `amount` est toujours en دج entiers ; pour `unit`, c'est le serveur qui le calcule. Les règles
 * du coût par livre : `App\Domain\Books\ExpenseAnalytics`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('book_expenses', function (Blueprint $table) {
            $table->id();
            $table->date('spent_on')->index();
            $table->string('category', 60);
            $table->foreignId('book_id')->nullable()->constrained('books')->nullOnDelete();
            $table->string('label', 255)->nullable();
            $table->string('kind', 10);
            $table->string('unit_of', 10)->nullable();
            $table->decimal('unit_price', 12, 2)->nullable();
            $table->unsignedInteger('quantity')->nullable();
            $table->unsignedBigInteger('amount');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('book_expenses');
    }
};
