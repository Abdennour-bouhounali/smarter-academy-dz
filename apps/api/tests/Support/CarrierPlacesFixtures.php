<?php

namespace Tests\Support;

use App\Models\CarrierWilaya;

/**
 * La copie des lieux du transporteur (`carrier_wilayas`) telle que son API la remplirait —
 * quelques wilayas suffisent aux tests : aucune ne lit le transporteur (déjà « relues »).
 */
trait CarrierPlacesFixtures
{
    protected function seedCarrierPlaces(): void
    {
        $desk = fn (string $code, string $name, string $commune) => [
            'code' => $code, 'name' => $name, 'commune' => $commune, 'address' => 'Rue du test', 'phone' => '0560000000',
            'map' => 'https://www.google.com/maps/search/?api=1&query='.rawurlencode($name),
        ];
        $rows = [
            [1, 'Adrar', true, true, 1300, 900, [['name' => 'Adrar', 'deliverable' => true]], [$desk('1A', 'Adrar', 'Adrar')]],
            [16, 'Alger', true, true, 500, 300,
                [['name' => 'Bab Ezzouar', 'deliverable' => true], ['name' => 'Hydra', 'deliverable' => true], ['name' => 'Zeralda', 'deliverable' => false]],
                [$desk('16B', 'Alger - Bab Ezzouar', 'Bab Ezzouar'), $desk('16L', 'Alger - Draria', 'Draria')]],
            [31, 'Oran', true, true, 700, 450, [['name' => 'Es Senia', 'deliverable' => true]], [$desk('31A', 'Oran - Es Senia', 'Es Senia')]],
            // Non servie : ni domicile, ni bureau, donc aucun prix.
            [50, 'Bordj Badji Mokhtar', false, false, null, null, [['name' => 'Bordj Badji Mokhtar', 'deliverable' => false]], []],
            [56, 'Djanet', true, true, 2200, 1550, [['name' => 'Djanet', 'deliverable' => true]], [$desk('56A', 'Djanet', 'Djanet')]],
        ];
        foreach ($rows as [$id, $name, $home, $deskServed, $feeHome, $feeDesk, $communes, $stopdesks]) {
            CarrierWilaya::create([
                'id' => $id, 'name' => $name, 'home' => $home, 'desk' => $deskServed, 'fee_home' => $feeHome, 'fee_desk' => $feeDesk,
                'communes' => $communes, 'stopdesks' => $stopdesks, 'places_synced_at' => now(),
            ]);
        }
    }
}
