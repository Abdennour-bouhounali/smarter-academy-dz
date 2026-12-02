<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Ce que les visiteurs de la page d'un livre font AVANT de taper un téléphone (BOOKS_STORE.md §6septies) :
 * des COMPTEURS seulement — une ligne par (jour algérien, livre, étape, genre de source, annonce), un
 * `count` incrémenté. Aucune donnée personnelle, aucune adresse IP, aucun identifiant de visite.
 * `ad_id` vaut '' quand il n'y a pas d'annonce (jamais NULL : l'index unique doit voir ces lignes égales).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('book_page_events', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->foreignId('book_id')->constrained('books')->cascadeOnDelete();
            $table->string('step', 16);
            $table->string('source_kind', 8);
            $table->string('ad_id', 32)->default('');
            $table->unsignedInteger('count')->default(0);
            $table->timestamps();
            $table->unique(['date', 'book_id', 'step', 'source_kind', 'ad_id'], 'book_page_events_unique');
            $table->index(['date', 'step']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('book_page_events');
    }
};
