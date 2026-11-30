<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * « Livrée » encaisse toute seule (owner, 2026-11-29) : la ligne de paiement AUTOMATIQUE
 * (`automatic = true`) d'une commande livrée, posée par `App\Domain\Books\DeliveryPayment`.
 * Rattrapage : chaque commande DÉJÀ livrée et pas entièrement payée reçoit sa ligne
 * (`received_at` = la dernière mise à jour de la commande). Écrit au constructeur de requêtes,
 * sans modèle, et rejouable : une commande qui a déjà sa ligne automatique est sautée.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('book_order_payments', 'automatic')) {
            Schema::table('book_order_payments', function (Blueprint $table) {
                $table->boolean('automatic')->default(false)->after('method');
            });
        }

        $this->backfill();
    }

    /** Public pour être rejoué par les tests. Même règle que DeliveryPayment::expectedAmount. */
    public function backfill(): void
    {
        $orders = DB::table('book_orders')
            ->where('kind', 'order')
            ->where('delivery_status', 'delivered')
            ->get(['id', 'unit_price', 'quantity', 'delivery_fee', 'updated_at']);
        $now = now();

        foreach ($orders as $order) {
            $payments = DB::table('book_order_payments')->where('book_order_id', $order->id);
            if ((clone $payments)->where('automatic', true)->exists()) {
                continue;
            }
            $total = $order->unit_price * $order->quantity + (int) $order->delivery_fee;
            $manual = (int) (clone $payments)->where('kind', 'payment')->sum('amount');
            $amount = max(0, $total - $manual);
            if ($amount <= 0) {
                continue;
            }
            DB::table('book_order_payments')->insert([
                'book_order_id' => $order->id,
                'kind' => 'payment',
                'amount' => $amount,
                'method' => 'cash_on_delivery',
                'automatic' => true,
                'note' => null,
                'received_at' => $order->updated_at ?? $now,
                'recorded_by' => null,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
            DB::table('book_order_events')->insert([
                'book_order_id' => $order->id,
                'type' => 'auto_payment',
                'from_value' => null,
                'to_value' => (string) $amount,
                'user_id' => null,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
        DB::table('book_order_payments')->where('automatic', true)->delete();
        Schema::table('book_order_payments', function (Blueprint $table) {
            $table->dropColumn('automatic');
        });
    }
};
