<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Les commandes INCOMPLÈTES (2026-11-28) : un visiteur qui remplit le formulaire d'un
 * livre sans l'envoyer laisse une ligne dans la MÊME table, d'un autre genre
 * (`kind` = `incomplete`, `order` pour une vraie commande), dès que son téléphone est
 * valide — pour le rappeler. Une telle ligne peut n'avoir ni nom, ni wilaya, ni commune :
 * ces colonnes deviennent facultatives. `draft_token` relie la ligne au formulaire du
 * navigateur (un numéro corrigé met à jour la même ligne). BOOKS_STORE.md §2.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('book_orders', function (Blueprint $table) {
            $table->string('kind', 16)->default('order')->after('reference')->index();
            $table->string('draft_token', 64)->nullable()->after('kind')->index();
            $table->string('customer_name', 150)->nullable()->change();
            $table->string('wilaya', 120)->nullable()->change();
            $table->string('commune', 120)->nullable()->change();
        });
    }

    public function down(): void
    {
        // Une ligne incomplète sans nom, wilaya ou commune ne doit pas faire échouer le retour arrière.
        foreach (['customer_name', 'wilaya', 'commune'] as $column) {
            DB::table('book_orders')->whereNull($column)->update([$column => '']);
        }

        Schema::table('book_orders', function (Blueprint $table) {
            $table->string('customer_name', 150)->nullable(false)->change();
            $table->string('wilaya', 120)->nullable(false)->change();
            $table->string('commune', 120)->nullable(false)->change();
            $table->dropIndex(['draft_token']);
            $table->dropIndex(['kind']);
        });
        Schema::table('book_orders', function (Blueprint $table) {
            $table->dropColumn(['kind', 'draft_token']);
        });
    }
};
