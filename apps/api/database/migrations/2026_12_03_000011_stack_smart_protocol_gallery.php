<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Les pages du livre, l'une sous l'autre sur téléphone (owner et son mentor, 2026-12-03) : la fiche
 * `smart-protocol` reçoit
 * - la page du protocole À L'ENDROIT : `prtocole.webp` était la page paysage couchée dans un cadre
 *   portrait (on penchait la tête pour la lire) ; `protocol.webp` est la même page, droite ;
 * - ses pages intérieures dans l'ordre du livre (3, 15, 30, 107), les couvertures après ;
 * - `content.galleryCaptions` : une légende par page, tirée du titre de la page elle-même.
 * Comme les migrations précédentes de la fiche : une clé déjà saisie dans « الكتب » n'est jamais
 * écrasée, et une galerie qui n'a plus ces images n'est pas touchée.
 */
return new class extends Migration
{
    private const DIR = '/images/books/smart-protocol/';

    public function up(): void
    {
        $book = DB::table('books')->where('slug', 'smart-protocol')->first();
        if (! $book) {
            return;
        }
        $gallery = json_decode($book->gallery ?? '[]', true) ?: [];
        $gallery = array_map(fn ($src) => $src === self::DIR.'prtocole.webp' ? self::DIR.'protocol.webp' : $src, $gallery);

        $captions = [
            self::DIR.'protocol.webp' => 'صفحة 3 · البروتوكول كلّه في جدول واحد',
            self::DIR.'solving-techniques.webp' => 'صفحة 15 · تقنيات تحليلية، مع مثال محلول',
            self::DIR.'tranlation_section.webp' => 'صفحة 30 · التحليل الاستراتيجي لأسئلة البكالوريا',
            self::DIR.'bac_2016_exercice.webp' => 'صفحة 107 · تمرين بكالوريا 2016، شعبة رياضيات',
            self::DIR.'back-cover.webp' => 'الغلاف الخلفي للكتاب',
        ];
        // Les pages connues, dans l'ordre du livre ; tout le reste garde sa place après elles.
        $known = array_values(array_intersect(array_keys($captions), $gallery));
        $gallery = array_values(array_unique(array_merge($known, array_diff($gallery, $known))));

        $content = json_decode($book->content ?? '[]', true) ?: [];
        $content += ['galleryCaptions' => array_intersect_key($captions, array_flip($gallery))];

        DB::table('books')->where('id', $book->id)->update([
            'content' => json_encode($content, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            'gallery' => json_encode($gallery, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ]);
    }

    public function down(): void
    {
        // Contenu éditorial : rien à défaire (la fiche se corrige dans « الكتب »).
    }
};
