<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * D'où vient une commande (BOOKS_STORE.md §6sexies c) : les paramètres UTM de l'annonce cliquée
 * (gardés 7 jours par le navigateur, dernier clic) et la PRÉSENCE d'un `fbclid` (`meta_click`,
 * jamais sa valeur). `BookOrder::adSource()` les classe : ad | meta | other | unknown.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->string('utm_source', 100)->nullable();
            $table->string('utm_medium', 100)->nullable();
            $table->string('utm_campaign', 100)->nullable();
            $table->string('utm_term', 100)->nullable();
            $table->string('utm_content', 100)->nullable()->index();
            $table->boolean('meta_click')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->dropIndex(['utm_content']);
            $table->dropColumn(['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'meta_click']);
        });
    }
};
