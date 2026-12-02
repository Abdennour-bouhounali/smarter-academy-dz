<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Une wilaya TELLE QUE LE TRANSPORTEUR la donne (BOOKS_STORE.md §2octies) : son numéro, son nom,
 * les modes qu'il y sert, son tarif, ses communes et ses bureaux. Écrite seulement par
 * `Domain\Books\Carrier\CarrierPlaces` (la copie de l'API), jamais à la main.
 */
class CarrierWilaya extends Model
{
    public $incrementing = false;

    protected $fillable = ['id', 'name', 'home', 'desk', 'fee_home', 'fee_desk', 'communes', 'stopdesks', 'places_synced_at'];

    protected function casts(): array
    {
        return [
            'home' => 'boolean', 'desk' => 'boolean', 'fee_home' => 'integer', 'fee_desk' => 'integer',
            'communes' => 'array', 'stopdesks' => 'array', 'places_synced_at' => 'datetime',
        ];
    }
}
