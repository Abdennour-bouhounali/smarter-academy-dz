<?php

namespace App\Domain\Books;

use App\Models\BookOrder;
use App\Models\BookOrderEvent;
use App\Models\BookOrderPayment;
use App\Models\User;

/**
 * « Livrée » encaisse toute seule (owner, 2026-11-29) : une commande LIVRÉE est payée à la
 * livraison — l'administration n'a plus à saisir la dépense de chaque colis.
 *
 * UNE fonction, appelée après tout changement de l'état du colis, du frais, de la quantité,
 * du genre (incomplète → commande) et des paiements saisis à la main : la ligne de paiement
 * AUTOMATIQUE (`automatic = true`, « عند الاستلام ») est créée, ajustée ou supprimée pour que
 * l'encaissé d'une commande livrée égale son total. Les lignes saisies à la main ne sont
 * jamais touchées ; un remboursement saisi reste un remboursement (il n'est pas « rattrapé »
 * par la ligne automatique). Chaque création, ajustement ou suppression laisse un événement.
 * Voir BOOKS_STORE.md §2quinquies.
 */
final class DeliveryPayment
{
    /** Le montant que la ligne automatique doit porter : total − paiements saisis (≥ 0). */
    public static function expectedAmount(int $total, int $manualPayments): int
    {
        return max(0, $total - $manualPayments);
    }

    public static function sync(BookOrder $order, ?User $by = null): void
    {
        $payments = $order->payments()->get();
        $automatic = $payments->where('automatic', true);
        $manualPayments = (int) $payments->where('automatic', false)->where('kind', BookOrderPayment::PAYMENT)->sum('amount');

        $delivered = $order->kind === BookOrder::KIND_ORDER && $order->delivery_status === BookOrder::DELIVERED;
        $amount = $delivered ? self::expectedAmount($order->total(), $manualPayments) : 0;

        $line = $automatic->first();
        // Plus d'une ligne automatique ne devrait pas exister : les doublons partent.
        $automatic->skip(1)->each(fn (BookOrderPayment $p) => $p->delete());

        if ($amount <= 0) {
            if ($line) {
                $line->delete();
                self::event($order, 'auto_payment_removed', (string) $line->amount, null, $by);
            }
        } elseif (! $line) {
            $order->payments()->create([
                'kind' => BookOrderPayment::PAYMENT,
                'amount' => $amount,
                'method' => 'cash_on_delivery',
                'automatic' => true,
                'received_at' => now(),
                'recorded_by' => $by?->id,
            ]);
            self::event($order, 'auto_payment', null, (string) $amount, $by);
        } elseif ($line->amount !== $amount) {
            $before = $line->amount;
            $line->update(['amount' => $amount]);
            self::event($order, 'auto_payment', (string) $before, (string) $amount, $by);
        }

        $order->unsetRelation('payments');
    }

    private static function event(BookOrder $order, string $type, ?string $from, ?string $to, ?User $by): void
    {
        BookOrderEvent::create(['book_order_id' => $order->id, 'type' => $type, 'from_value' => $from, 'to_value' => $to, 'user_id' => $by?->id]);
    }
}
