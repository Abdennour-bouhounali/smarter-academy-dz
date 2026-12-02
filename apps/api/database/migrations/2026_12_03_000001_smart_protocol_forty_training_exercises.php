<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Le livre `smart-protocol` compte PLUS DE 40 exercices d'entraînement, pas 30
 * (owner, 2026-12-03) : `content.stats` — le chiffre de « تمرين تدريبي », lu en
 * haut de la fiche et dans « ماذا ستجد داخل الكتاب؟ ». Une migration, et non le
 * seeder : BookSeeder n'écrase jamais une fiche existante, celle de production
 * comprise. Ne touche que ce chiffre, et seulement s'il vaut encore « +30 »
 * (une valeur corrigée dans « الكتب » est conservée).
 */
return new class extends Migration
{
    public function up(): void
    {
        $book = DB::table('books')->where('slug', 'smart-protocol')->first();
        if (! $book) {
            return;
        }
        $content = json_decode($book->content ?? '[]', true) ?: [];
        $changed = false;
        foreach ($content['stats'] ?? [] as $i => $stat) {
            if (($stat['title'] ?? null) === 'تمرين تدريبي' && ($stat['number'] ?? null) === '+30') {
                $content['stats'][$i]['number'] = '+40';
                $changed = true;
            }
        }
        if (! $changed) {
            return;
        }
        DB::table('books')->where('id', $book->id)->update([
            'content' => json_encode($content, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ]);
    }

    public function down(): void
    {
        // Données : rien à défaire (le chiffre reste éditable dans « الكتب »).
    }
};
