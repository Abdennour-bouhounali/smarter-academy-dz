<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * Les lieux du TRANSPORTEUR (owner, 2026-12-02 : « use only the API's response to fill the
 * wilayas and communes, never a static data ») — BOOKS_STORE.md §2octies.
 *
 * `carrier_wilayas` : la copie de ce que l'API du transporteur répond (wilayas, modes servis,
 * tarif, communes et bureaux), relue chaque nuit. `id` est le numéro de la wilaya chez lui.
 *
 * `carrier_fee_changes` : chaque prix qui a changé chez lui, jusqu'à ce que l'administration l'ait lu.
 *
 * `book_orders` : `wilaya_id` (ce numéro — la vérité ; `wilaya` n'est plus que son libellé) et
 * le bureau choisi par le client (`stopdesk_code`, `stopdesk_name`).
 *
 * Les commandes déjà reçues portaient le libellé « الجزائر - Alger » de l'ancienne liste figée :
 * leur `wilaya_id` est retrouvé ici, UNE fois, par la table ci-dessous (celle de l'ancienne
 * liste, qui disparaît avec cette migration).
 */
return new class extends Migration
{
    private const LEGACY = [
        'Adrar' => 1, 'Chlef' => 2, 'Laghouat' => 3, 'Oum El Bouaghi' => 4, 'Batna' => 5, 'Béjaïa' => 6, 'Biskra' => 7, 'Béchar' => 8,
        'Blida' => 9, 'Bouira' => 10, 'Tamanrasset' => 11, 'Tébessa' => 12, 'Tlemcen' => 13, 'Tiaret' => 14, 'Tizi Ouzou' => 15,
        'Alger' => 16, 'Djelfa' => 17, 'Jijel' => 18, 'Sétif' => 19, 'Saïda' => 20, 'Skikda' => 21, 'Sidi Bel Abbès' => 22, 'Annaba' => 23,
        'Guelma' => 24, 'Constantine' => 25, 'Médéa' => 26, 'Mostaganem' => 27, "M'Sila" => 28, 'Mascara' => 29, 'Ouargla' => 30,
        'Oran' => 31, 'El Bayadh' => 32, 'Illizi' => 33, 'Bordj Bou Arreridj' => 34, 'Boumerdès' => 35, 'El Tarf' => 36, 'Tindouf' => 37,
        'Tissemsilt' => 38, 'El Oued' => 39, 'Khenchela' => 40, 'Souk Ahras' => 41, 'Tipaza' => 42, 'Mila' => 43, 'Aïn Defla' => 44,
        'Naâma' => 45, 'Aïn Témouchent' => 46, 'Ghardaïa' => 47, 'Relizane' => 48, 'Timimoun' => 49, 'Bordj Badji Mokhtar' => 50,
        'Ouled Djellal' => 51, 'Béni Abbès' => 52, 'In Salah' => 53, 'In Guezzam' => 54, 'Touggourt' => 55, 'Djanet' => 56,
        "El M'Ghair" => 57, 'El Meniaa' => 58,
    ];

    public function up(): void
    {
        Schema::create('carrier_wilayas', function (Blueprint $table) {
            $table->unsignedSmallInteger('id')->primary();
            $table->string('name', 80);
            $table->boolean('home')->default(false);
            $table->boolean('desk')->default(false);
            $table->unsignedInteger('fee_home')->nullable();
            $table->unsignedInteger('fee_desk')->nullable();
            $table->json('communes')->nullable();
            $table->json('stopdesks')->nullable();
            $table->timestamp('places_synced_at')->nullable();
            $table->timestamps();
        });

        // Un prix qui change chez le transporteur : la page « أسعار التوصيل » l'annonce tant qu'il n'est pas lu.
        Schema::create('carrier_fee_changes', function (Blueprint $table) {
            $table->id();
            $table->unsignedSmallInteger('wilaya_id')->index();
            $table->string('mode', 10);
            $table->unsignedInteger('old_fee')->nullable();
            $table->unsignedInteger('new_fee')->nullable();
            $table->timestamp('seen_at')->nullable();
            $table->timestamps();
        });

        Schema::table('book_orders', function (Blueprint $table) {
            $table->unsignedSmallInteger('wilaya_id')->nullable()->index();
            $table->string('stopdesk_code', 20)->nullable();
            $table->string('stopdesk_name', 120)->nullable();
        });

        $ids = [];
        foreach (self::LEGACY as $name => $id) {
            $ids[Str::lower(Str::ascii($name))] = $id;
        }
        foreach (DB::table('book_orders')->whereNotNull('wilaya')->distinct()->pluck('wilaya') as $label) {
            $parts = explode(' - ', (string) $label);
            $id = $ids[Str::lower(Str::ascii(trim(end($parts))))] ?? null;
            if ($id) {
                DB::table('book_orders')->where('wilaya', $label)->update(['wilaya_id' => $id]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->dropIndex(['wilaya_id']);
            $table->dropColumn(['wilaya_id', 'stopdesk_code', 'stopdesk_name']);
        });
        Schema::dropIfExists('carrier_fee_changes');
        Schema::dropIfExists('carrier_wilayas');
    }
};
