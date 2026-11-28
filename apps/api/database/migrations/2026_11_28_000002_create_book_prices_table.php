<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * L'historique du prix d'un livre (2026-11-28). `books.price` reste le prix EN VIGUEUR
 * (tout le lit) ; chaque changement écrit UNE ligne ici, dans la même transaction
 * (`Book::changePrice`). Les commandes gardent leur `unit_price` figé. Chaque livre
 * existant reçoit une première ligne : son prix actuel, depuis sa création. BOOKS_STORE.md §2ter.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('book_prices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('book_id')->constrained('books')->cascadeOnDelete();
            $table->unsignedInteger('price');
            $table->timestamp('effective_from');
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('note', 255)->nullable();
            $table->timestamps();
            $table->index(['book_id', 'effective_from']);
        });

        $now = now();
        foreach (DB::table('books')->get(['id', 'price', 'created_at']) as $book) {
            DB::table('book_prices')->insert([
                'book_id' => $book->id,
                'price' => $book->price,
                'effective_from' => $book->created_at ?? $now,
                'changed_by' => null,
                'note' => null,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('book_prices');
    }
};
