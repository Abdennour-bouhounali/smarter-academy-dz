<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\BookPageEvent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/** Les étapes d'une visite de la page d'un livre : des compteurs, rien de personnel (BOOKS_STORE.md §6septies). */
class BookEventsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // 23:30 UTC le 1er = 00:30 le 2 à Alger : le jour compté est le jour ALGÉRIEN.
        $this->travelTo('2026-12-01 23:30:00');
    }

    private function book(string $slug = 'smart-protocol', string $status = 'published'): Book
    {
        return Book::create(['slug' => $slug, 'title' => 'SMART', 'price' => 1000, 'status' => $status]);
    }

    private function send(string $slug, array $body)
    {
        return $this->postJson("/api/v1/books/{$slug}/events", $body);
    }

    public function test_chaque_etape_est_comptee_et_s_incremente(): void
    {
        $book = $this->book();
        foreach (BookPageEvent::STEPS as $step) {
            $this->send($book->slug, ['step' => $step])->assertNoContent();
        }
        $this->send($book->slug, ['step' => 'view'])->assertNoContent();
        $this->send($book->slug, ['step' => 'view'])->assertNoContent();

        $this->assertSame(5, BookPageEvent::count());
        $view = BookPageEvent::where('step', 'view')->sole();
        $this->assertSame(3, $view->count);
        $this->assertSame('2026-12-02', $view->date->toDateString());
        $this->assertSame('unknown', $view->source_kind);
        $this->assertSame('', $view->ad_id);
        $this->assertSame(
            ['view' => 3, 'formSeen' => 1, 'formTouched' => 1, 'cta' => 1, 'whatsapp' => 1],
            BookPageEvent::totals('2026-12-02', '2026-12-02'),
        );
        $this->assertSame('2026-12-02', BookPageEvent::since());
    }

    public function test_la_source_est_classee_comme_celle_d_une_commande(): void
    {
        $book = $this->book();
        $this->send($book->slug, ['step' => 'view', 'source' => ['utmSource' => 'facebook', 'utmContent' => '120200000000001']])->assertNoContent();
        $this->send($book->slug, ['step' => 'view', 'source' => ['utmSource' => 'facebook', 'utmContent' => '120200000000001']])->assertNoContent();
        $this->send($book->slug, ['step' => 'view', 'source' => ['metaClick' => true]])->assertNoContent();
        $this->send($book->slug, ['step' => 'view', 'source' => ['utmSource' => 'Instagram']])->assertNoContent();
        $this->send($book->slug, ['step' => 'view', 'source' => ['utmSource' => 'newsletter']])->assertNoContent();
        // Une source absurde ne fait jamais refuser l'événement : nettoyée, elle ne porte rien.
        $this->send($book->slug, ['step' => 'view', 'source' => ['utmSource' => ['x'], 'utmContent' => 42, 'metaClick' => 'nope']])->assertNoContent();
        $this->send($book->slug, ['step' => 'view', 'source' => 'n\'importe quoi'])->assertNoContent();

        $rows = BookPageEvent::orderBy('id')->get()->map(fn ($e) => [$e->source_kind, $e->ad_id, $e->count])->all();
        $this->assertSame([
            ['ad', '120200000000001', 2],
            ['meta', '', 2],
            ['other', '', 1],
            ['unknown', '', 2],
        ], $rows);
        $this->assertSame(4, BookPageEvent::totals('2026-12-02', '2026-12-02', null, ['ad', 'meta'])['view']);
    }

    public function test_livre_inconnu_ou_brouillon_404_etape_inconnue_422(): void
    {
        $book = $this->book();
        $this->book('brouillon', 'draft');

        $this->send('inconnu', ['step' => 'view'])->assertNotFound();
        $this->send('brouillon', ['step' => 'view'])->assertNotFound();
        $this->send($book->slug, ['step' => 'purchase'])->assertStatus(422)->assertJsonValidationErrors('step');
        $this->send($book->slug, [])->assertStatus(422)->assertJsonValidationErrors('step');
        $this->assertSame(0, BookPageEvent::count());
        $this->assertNull(BookPageEvent::since());
    }

    public function test_rien_de_personnel_n_est_garde(): void
    {
        $book = $this->book();
        $this->withServerVariables(['REMOTE_ADDR' => '41.100.20.30'])->withHeaders(['User-Agent' => 'Mozilla/5.0 Test'])
            ->send($book->slug, ['step' => 'cta', 'phone' => '0555123456', 'customerName' => 'Amina', 'source' => ['utmSource' => 'facebook']])
            ->assertNoContent();

        $this->assertSame(
            ['id', 'date', 'book_id', 'step', 'source_kind', 'ad_id', 'count', 'created_at', 'updated_at'],
            Schema::getColumnListing('book_page_events'),
        );
        $row = json_encode(BookPageEvent::sole()->getAttributes());
        foreach (['41.100.20.30', 'Mozilla', '0555123456', 'Amina'] as $personal) {
            $this->assertStringNotContainsString($personal, $row);
        }
    }

    public function test_le_limiteur_est_a_part(): void
    {
        $book = $this->book();
        for ($i = 0; $i < 120; $i++) {
            $this->send($book->slug, ['step' => 'view'])->assertNoContent();
        }
        $this->send($book->slug, ['step' => 'view'])->assertStatus(429);
        // La commande garde son propre compteur.
        $this->postJson("/api/v1/books/{$book->slug}/orders/draft", [])->assertStatus(422);
    }
}
