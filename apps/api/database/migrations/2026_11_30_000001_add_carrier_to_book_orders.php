<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Le colis chez le transporteur (E-com Delivery, BOOKS_STORE.md §2septies) : son numéro de
 * suivi, la situation et l'état logistique tels que le transporteur les donne, et les dates
 * d'envoi et de dernière lecture. `carrier_ready` : « prêt à expédier » — il ne se modifie
 * ni ne se supprime plus chez le transporteur.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->string('carrier_tracking', 40)->nullable()->unique();
            $table->unsignedSmallInteger('carrier_situation_id')->nullable();
            $table->string('carrier_situation', 80)->nullable();
            $table->unsignedSmallInteger('carrier_state_id')->nullable();
            $table->string('carrier_state', 80)->nullable();
            $table->boolean('carrier_ready')->default(false);
            $table->timestamp('carrier_sent_at')->nullable();
            $table->timestamp('carrier_synced_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->dropUnique(['carrier_tracking']);
            $table->dropColumn(['carrier_tracking', 'carrier_situation_id', 'carrier_situation', 'carrier_state_id', 'carrier_state', 'carrier_ready', 'carrier_sent_at', 'carrier_synced_at']);
        });
    }
};
