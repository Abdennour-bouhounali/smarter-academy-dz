<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Un encaissement (ou un remboursement) d'une commande. `automatic` : la ligne posée par
 * `DeliveryPayment::sync` quand la commande est livrée — elle suit l'état du colis et ne se
 * supprime pas à la main.
 */
class BookOrderPayment extends Model
{
    public const PAYMENT = 'payment';

    public const REFUND = 'refund';

    public const METHODS = ['cash_on_delivery', 'ccp', 'baridimob', 'bank', 'other'];

    protected $fillable = ['book_order_id', 'kind', 'amount', 'method', 'note', 'received_at', 'recorded_by', 'automatic'];

    protected $attributes = ['automatic' => false];

    protected function casts(): array
    {
        return ['amount' => 'integer', 'received_at' => 'datetime', 'automatic' => 'boolean'];
    }
}
