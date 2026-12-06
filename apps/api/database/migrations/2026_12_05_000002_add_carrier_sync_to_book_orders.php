<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Une commande corrigée APRÈS l'envoi de son colis (owner, 2026-12-05 : « if later the client calls to change the
 * destination to home or desk, it does not update in the delivery website » — BOOKS_STORE.md §2decies).
 *
 * - `carrier_parcel` : ce que le transporteur porte (l'état de la commande au dernier accord, et ce qui n'est
 *   écrit que chez lui : second téléphone, désignation, note) ;
 * - `carrier_sync_error` : le motif du dernier refus ; `carrier_retry_at` : quand réessayer (guichet fermé) ;
 * - `book_order_claims` : les réclamations ouvertes chez le transporteur pour un colis déjà « prêt à expédier ».
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->json('carrier_parcel')->nullable()->after('carrier_synced_at');
            $table->string('carrier_sync_error', 500)->nullable()->after('carrier_parcel');
            $table->timestamp('carrier_retry_at')->nullable()->index()->after('carrier_sync_error');
        });

        Schema::create('book_order_claims', function (Blueprint $table) {
            $table->id();
            $table->foreignId('book_order_id')->constrained()->cascadeOnDelete();
            // L'identifiant et la référence (« TK-123456 ») de la réclamation CHEZ le transporteur.
            $table->unsignedBigInteger('carrier_id')->index();
            $table->string('reference', 40)->nullable();
            // livraison | montant | telephone — le `type_champ` du motif.
            $table->string('type', 20);
            // La part de l'état de la commande que cette réclamation demande.
            $table->json('fields');
            // 0 en instance · 1 en traitement · 2 traité · 3 refusée · 4 annulée.
            $table->unsignedTinyInteger('status')->default(0);
            $table->string('status_label', 60)->nullable();
            $table->string('admin_remark', 500)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('book_order_claims');
        Schema::table('book_orders', function (Blueprint $table) {
            $table->dropColumn(['carrier_parcel', 'carrier_sync_error', 'carrier_retry_at']);
        });
    }
};
