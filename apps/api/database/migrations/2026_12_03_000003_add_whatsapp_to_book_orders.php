<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Le message WhatsApp envoyé À LA MAIN au client (BOOKS_STORE.md) : son état
 * (`not_sent` | `sent` | `no_whatsapp`) et l'heure de l'envoi.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->string('whatsapp_status', 16)->default('not_sent')->index();
            $table->timestamp('whatsapp_sent_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->dropIndex(['whatsapp_status']);
            $table->dropColumn(['whatsapp_status', 'whatsapp_sent_at']);
        });
    }
};
