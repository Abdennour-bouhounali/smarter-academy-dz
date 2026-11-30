<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * « Vu jusqu'à » par compte et par sujet (2026-11-29) : ce qui est arrivé pendant que le
 * téléphone était éteint ou le compte déconnecté se VOIT à l'ouverture, indépendamment des
 * notifications (BOOKS_STORE.md §6quater). Sur le serveur, pas dans le navigateur : la même
 * personne passe du téléphone à l'ordinateur.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('admin_seen_marks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            // book_order | incomplete | book_message
            $table->string('topic', 32);
            $table->timestamp('seen_at');
            $table->unique(['user_id', 'topic']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_seen_marks');
    }
};
