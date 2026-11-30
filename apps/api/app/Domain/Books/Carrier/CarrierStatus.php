<?php

namespace App\Domain\Books\Carrier;

use App\Models\BookOrder;

/**
 * La situation d'un colis chez le transporteur → l'état du colis de la librairie
 * (`delivery_status`). Les libellés du transporteur restent affichés TELS QUELS à côté :
 * cette table ne sert qu'à ranger la commande (en cours, livrée, retour) et à encaisser.
 *
 * Deux lectures du transporteur : la SITUATION (ce qui s'est passé avec le client) et
 * l'ÉTAT LOGISTIQUE (où est le colis). La situation décide de la fin (livrée, retour) ;
 * à défaut l'état logistique dit si le colis est en tournée.
 *
 * Mon classement (2026-11-30), d'après la table de référence de l'API — à revoir par le
 * propriétaire sur de vrais colis.
 */
final class CarrierStatus
{
    /** Livrée (7), Encaisser (14), Recouvert (15). */
    private const DELIVERED = [7, 14, 15];

    /** Annuler (5), Annuler x3 (6), Commande Annuler (18), Retour de Dispatche (23), Retour Navette (24). */
    private const RETURNED = [5, 6, 18, 23, 24];

    /** Ne répond pas #1–#3 (2–4), En attente du client (8), Reporté… (9–11), Sortir en livraison (26). */
    private const IN_TRANSIT = [2, 3, 4, 8, 9, 10, 11, 26];

    /** États logistiques : En livraison (5), Livrée (9). */
    private const STATE_IN_DELIVERY = 5;

    private const STATE_DELIVERED = 9;

    /** Recouvert (15) : le montant est reversé, plus rien ne bougera — on cesse de relire. */
    public const FINAL_SITUATIONS = [15];

    public static function deliveryStatus(?int $situationId, ?int $stateId): string
    {
        return match (true) {
            in_array($situationId, self::RETURNED, true) => BookOrder::RETURNED,
            in_array($situationId, self::DELIVERED, true), $stateId === self::STATE_DELIVERED => BookOrder::DELIVERED,
            in_array($situationId, self::IN_TRANSIT, true), $stateId === self::STATE_IN_DELIVERY => BookOrder::IN_TRANSIT,
            default => BookOrder::SHIPPED,
        };
    }

    /** « Livrée · Au Bureau » — ce que l'historique et l'écran montrent. */
    public static function label(?string $situation, ?string $state): ?string
    {
        $parts = array_values(array_unique(array_filter([$situation, $state], fn ($v) => filled($v))));

        return $parts === [] ? null : implode(' · ', $parts);
    }
}
