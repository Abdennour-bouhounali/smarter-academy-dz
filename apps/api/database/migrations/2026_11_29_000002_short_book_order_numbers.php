<?php

use App\Domain\Books\OrderNumber;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Des numéros de commande courts (owner, 2026-11-29) : A-001 … A-100, B-001 … (OrderNumber).
 *
 * - `book_order_counters` : le compteur du serveur (lu sous verrou à chaque nouvelle commande).
 * - `book_orders.legacy_reference` : l'ANCIEN numéro (BK-…) — donné aux clients et utilisé comme
 *   `eventID` du `Purchase` Meta —, montré dans la fiche et trouvé par la recherche.
 * - Les commandes reçues sont RENUMÉROTÉES dans l'ordre de réception (`created_at`, puis `id`) :
 *   la plus ancienne devient A-001 ; le compteur reprend après la dernière. Les lignes incomplètes
 *   reçoivent une référence provisoire (`DRAFT-<id>`), pas de numéro.
 * Constructeur de requêtes, rejouable : une ligne déjà au nouveau format (ou déjà provisoire) est
 * laissée telle quelle. Les nouvelles valeurs (A-…, DRAFT-…) ne peuvent heurter aucune ancienne
 * (BK-…) : l'index unique n'est jamais violé.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('book_order_counters')) {
            Schema::create('book_order_counters', function (Blueprint $table) {
                $table->string('name', 32)->primary();
                $table->unsignedBigInteger('value')->default(0);
            });
        }
        if (! Schema::hasColumn('book_orders', 'legacy_reference')) {
            Schema::table('book_orders', function (Blueprint $table) {
                $table->string('legacy_reference', 40)->nullable()->after('reference')->index();
            });
        }

        DB::transaction(fn () => $this->renumber());
    }

    /** Public pour être rejoué par les tests. */
    public function renumber(): void
    {
        $last = 0;
        $orders = DB::table('book_orders')->where('kind', 'order')->orderBy('created_at')->orderBy('id')->get(['id', 'reference']);
        // Les numéros déjà donnés (un second passage) fixent d'abord la suite.
        foreach ($orders as $order) {
            $last = max($last, OrderNumber::parse($order->reference) ?? 0);
        }
        foreach ($orders as $order) {
            if (OrderNumber::parse($order->reference) !== null) {
                continue;
            }
            $last++;
            DB::table('book_orders')->where('id', $order->id)->update([
                'legacy_reference' => $order->reference,
                'reference' => OrderNumber::format($last),
            ]);
        }

        $drafts = DB::table('book_orders')->where('kind', 'incomplete')->get(['id', 'reference']);
        foreach ($drafts as $draft) {
            if (OrderNumber::isProvisional($draft->reference)) {
                continue;
            }
            DB::table('book_orders')->where('id', $draft->id)->update([
                'legacy_reference' => $draft->reference,
                'reference' => OrderNumber::PROVISIONAL_PREFIX.$draft->id,
            ]);
        }

        $counter = (int) DB::table('book_order_counters')->where('name', 'order')->value('value');
        DB::table('book_order_counters')->updateOrInsert(['name' => 'order'], ['value' => max($counter, $last)]);
    }

    public function down(): void
    {
        DB::table('book_orders')->whereNotNull('legacy_reference')->update(['reference' => DB::raw('legacy_reference')]);
        Schema::table('book_orders', function (Blueprint $table) {
            $table->dropIndex(['legacy_reference']);
            $table->dropColumn('legacy_reference');
        });
        Schema::dropIfExists('book_order_counters');
    }
};
