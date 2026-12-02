<?php

namespace App\Domain\Books;

use App\Models\BookOrder;
use App\Models\CarrierWilaya;

/**
 * Le frais de livraison d'une commande, en « دج », pour deux modes : à domicile (`home`) et
 * retrait au bureau du transporteur (`desk`).
 *
 * Le tarif est CELUI DU TRANSPORTEUR (owner, 2026-12-02 : « the price of delivery must change
 * automatically based on the data responded from the delivery API ») : il est lu dans la copie de
 * son API (`carrier_wilayas`, tenue par `Carrier\CarrierPlaces` — `/tarifs`), plus dans un tableau
 * écrit ici. Changer un prix se fait CHEZ LUI ; la copie le reprend à la relecture de la nuit.
 * Les commandes déjà reçues gardent le frais figé à leur commande.
 *
 * Un frais par COMMANDE (un seul colis), quelle que soit la quantité. Le serveur calcule et fige
 * ce frais à la commande : un frais envoyé par le client ne FIXE jamais le prix
 * (`deliveryFeeSeen` est seulement comparé : s'il diffère, la commande n'est pas enregistrée — 409).
 *
 * Une wilaya ou un mode que le transporteur ne sert pas (aujourd'hui les wilayas 50 et 54) n'a
 * pas de prix : le frais reste NULL et se fixe à l'appel de confirmation.
 */
final class DeliveryFees
{
    public const HOME = 'home';

    public const DESK = 'desk';

    public const MODES = [self::HOME, self::DESK];

    /** Le frais d'une wilaya (son numéro chez le transporteur) pour ce mode ; null sans mode ou sans prix. */
    public static function fee(?int $wilayaId, ?string $mode): ?int
    {
        if (! $wilayaId || ! in_array($mode, self::MODES, true)) {
            return null;
        }
        $wilaya = CarrierWilaya::find($wilayaId);

        return $wilaya ? ($mode === self::HOME ? $wilaya->fee_home : $wilaya->fee_desk) : null;
    }

    /**
     * LA règle du changement de mode (owner, 2026-12-02 : « when I change the destination from home
     * to desk or the opposite the price of the delivery do not update » — un bug dangereux, le
     * client payait le mauvais prix) : le frais d'une commande dont le mode devient `$mode` est le
     * TARIF du transporteur pour sa wilaya et ce mode. Sans tarif connu (mode effacé, wilaya absente
     * ou non servie) ou sans changement de mode, son frais reste ce qu'il est. Utilisée par la fiche
     * (`AdminBookOrderController::update`) ET par l'envoi au transporteur (`CarrierParcels::send`).
     */
    public static function whenModeBecomes(BookOrder $order, ?string $mode): ?int
    {
        if ($mode === $order->delivery_mode) {
            return $order->delivery_fee;
        }

        return self::fee($order->wilaya_id, $mode) ?? $order->delivery_fee;
    }
}
