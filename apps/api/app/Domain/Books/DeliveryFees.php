<?php

namespace App\Domain\Books;

use App\Models\BookOrder;

/**
 * Le tarif du transporteur par wilaya, en « دج », pour deux modes : livraison
 * à domicile (« domicile ») et retrait au bureau du transporteur (« stopdesk »).
 * Tableau donné par le propriétaire le 2026-11-28 (son PDF), qui remplace celui du
 * 2026-11-22. La colonne « Retour » du PDF (0 partout) n'est pas reprise. Les commandes
 * déjà reçues gardent le frais figé à leur commande.
 *
 * Un frais par COMMANDE (un seul colis), quelle que soit la quantité. Le
 * serveur calcule et fige ce frais à la commande : un frais envoyé par le
 * client n'est jamais lu.
 *
 * Les wilayas 50 (Bordj Badji Mokhtar) et 54 (In Guezzam) ne figurent pas dans
 * le tableau du transporteur : pas de tarif, le frais reste NULL et se fixe à
 * l'appel de confirmation, comme avant.
 */
final class DeliveryFees
{
    public const HOME = 'home';

    public const DESK = 'desk';

    public const MODES = [self::HOME, self::DESK];

    /** @return array{home:int, desk:int}|null */
    public static function forWilaya(int $id): ?array
    {
        if (! isset(self::TABLE[$id])) {
            return null;
        }

        return ['home' => self::TABLE[$id][0], 'desk' => self::TABLE[$id][1]];
    }

    /** Le frais d'une commande, par le LIBELLÉ de sa wilaya ; null sans mode ou sans tarif. */
    public static function fee(string $wilayaLabel, ?string $mode): ?int
    {
        if ($mode === null || ! in_array($mode, self::MODES, true)) {
            return null;
        }

        foreach (Wilayas::all() as $wilaya) {
            if ($wilaya['label'] === $wilayaLabel) {
                return self::forWilaya($wilaya['id'])[$mode] ?? null;
            }
        }

        return null;
    }

    /**
     * LA règle du changement de mode (owner, 2026-12-02 : « when I change the destination from home
     * to desk or the opposite the price of the delivery do not update » — un bug dangereux, le
     * client payait le mauvais prix) : le frais d'une commande dont le mode devient `$mode` est le
     * TARIF de sa wilaya pour ce mode. Sans tarif connu (mode effacé, wilaya absente ou non tarifée)
     * ou sans changement de mode, son frais reste ce qu'il est. Utilisée par la fiche
     * (`AdminBookOrderController::update`) ET par l'envoi au transporteur (`CarrierParcels::send`).
     */
    public static function whenModeBecomes(BookOrder $order, ?string $mode): ?int
    {
        if ($mode === $order->delivery_mode) {
            return $order->delivery_fee;
        }

        return ($order->wilaya ? self::fee($order->wilaya, $mode) : null) ?? $order->delivery_fee;
    }

    /** @return array<int, array{0:int, 1:int}> */
    public static function table(): array
    {
        return self::TABLE;
    }

    /** id de la wilaya => [domicile, bureau]. */
    private const TABLE = [
        1 => [1300, 900],
        2 => [750, 450],
        3 => [900, 550],
        4 => [800, 450],
        5 => [800, 450],
        6 => [750, 450],
        7 => [950, 550],
        8 => [1100, 700],
        9 => [600, 400],
        10 => [700, 450],
        11 => [1600, 1100],
        12 => [850, 500],
        13 => [800, 500],
        14 => [850, 450],
        15 => [700, 450],
        16 => [500, 300],
        17 => [900, 550],
        18 => [750, 450],
        19 => [750, 450],
        20 => [850, 500],
        21 => [800, 450],
        22 => [800, 450],
        23 => [800, 450],
        24 => [850, 450],
        25 => [800, 450],
        26 => [700, 450],
        27 => [800, 450],
        28 => [800, 500],
        29 => [800, 450],
        30 => [950, 600],
        31 => [750, 450],
        32 => [1100, 700],
        33 => [1500, 1100],
        34 => [750, 450],
        35 => [650, 450],
        36 => [850, 450],
        37 => [1500, 950],
        38 => [800, 500],
        39 => [950, 600],
        40 => [850, 500],
        41 => [850, 500],
        42 => [650, 450],
        43 => [850, 450],
        44 => [800, 450],
        45 => [1100, 600],
        46 => [850, 450],
        47 => [950, 550],
        48 => [800, 450],
        49 => [1400, 750],
        51 => [950, 550],
        52 => [1300, 800],
        53 => [1500, 1100],
        55 => [950, 600],
        56 => [2200, 1550],
        57 => [950, 700],
        58 => [1000, 700],
    ];
}
