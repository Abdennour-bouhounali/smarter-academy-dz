<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Le sous-titre de `smart-protocol` perd « — مرجعك لبكالوريا الرياضيات » (owner,
 * 2026-12-03) : en haut de la fiche il prenait deux lignes et repoussait le
 * formulaire de commande. Une migration, et non le seeder : BookSeeder n'écrase
 * jamais une fiche existante, celle de production comprise. Ne change le
 * sous-titre que s'il est encore celui d'origine (une valeur saisie dans
 * « الكتب » est conservée).
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('books')
            ->where('slug', 'smart-protocol')
            ->where('subtitle', 'منهجية التفكير الرياضي — مرجعك لبكالوريا الرياضيات')
            ->update(['subtitle' => 'منهجية التفكير الرياضي']);
    }

    public function down(): void
    {
        // Données : rien à défaire (le sous-titre reste éditable dans « الكتب »).
    }
};
