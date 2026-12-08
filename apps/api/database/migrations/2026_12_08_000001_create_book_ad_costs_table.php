<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * « تكاليف الإعلانات » (2026-12-08, BOOKS_STORE.md §6duodecies) : le coût des annonces SAISI À LA MAIN — tant de
 * dollars (`usd`) au prix du dollar payé ce jour-là (`rate`, دج pour 1 $). `amount` (دج entiers) = round(usd × rate),
 * calculé par le serveur. C'est CE montant, et non plus la dépense lue chez Meta, qui entre dans le coût de chaque livre
 * et dans « الحساب بيننا ». Pas de « من دفع » : qui paie les annonces reste la règle datée `book_ad_payers`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('book_ad_costs', function (Blueprint $table) {
            $table->id();
            $table->date('spent_on')->index();
            $table->decimal('usd', 10, 2);
            $table->decimal('rate', 8, 2);
            $table->unsignedBigInteger('amount');
            $table->string('note', 255)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('book_ad_costs');
    }
};
