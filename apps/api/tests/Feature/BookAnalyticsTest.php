<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\BookOrder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** « تحليل المبيعات » : par jour, par prix, par wilaya (BOOKS_STORE.md §6quinquies). */
class BookAnalyticsTest extends TestCase
{
    use RefreshDatabase;

    private function order(Book $book, string $at, array $over = []): BookOrder
    {
        $this->travelTo($at);

        return BookOrder::create($over + [
            'reference' => 'T-'.uniqid(), 'kind' => 'order', 'book_id' => $book->id, 'customer_name' => 'N', 'phone' => '0555000000',
            'wilaya' => 'Alger', 'wilaya_id' => 16, 'commune' => 'C', 'quantity' => 1, 'unit_price' => $book->price,
            'delivery_fee' => 500, 'delivery_mode' => 'home', 'call_status' => 'confirmed',
        ]);
    }

    public function test_l_analyse_compare_les_prix_par_jour_et_compte_en_heure_algerienne(): void
    {
        // 10:00 UTC = 11:00 à Alger.
        $this->travelTo('2026-11-01 10:00:00');
        $book = Book::create(['slug' => 'smart-protocol', 'title' => 'SMART', 'price' => 1000, 'status' => 'published']);

        $this->order($book, '2026-11-02 09:00:00', ['quantity' => 2, 'delivery_status' => 'delivered']);
        $this->order($book, '2026-11-02 15:00:00', ['delivery_status' => 'returned', 'delivery_mode' => 'desk']);

        // Cinq jours pleins à 1000, puis 1200.
        $this->travelTo('2026-11-06 10:00:00');
        $book->changePrice(1200);
        $this->order($book, '2026-11-07 09:00:00', ['wilaya' => 'Oran', 'wilaya_id' => 31, 'delivery_status' => 'delivered']);
        $this->order($book, '2026-11-07 09:30:00', ['kind' => 'incomplete', 'customer_name' => null, 'wilaya' => null, 'commune' => null, 'call_status' => 'new']);
        // 23:30 UTC le 8 = 00:30 le 9 à Alger.
        $this->order($book, '2026-11-08 23:30:00', ['call_status' => 'cancelled']);

        $this->travelTo('2026-11-11 10:00:00');
        $url = '/api/v1/admin/book-analytics?from=2026-11-01&to=2026-11-10';
        $this->getJson($url)->assertUnauthorized();
        $teacher = User::factory()->create(['role' => User::ROLE_TEACHER])->createToken('t')->plainTextToken;
        $this->withHeaders(['Authorization' => 'Bearer '.$teacher])->getJson($url)->assertForbidden();

        // Le garde garde l'utilisateur de la requête précédente dans un même test.
        $this->app['auth']->forgetGuards();
        $admin = User::factory()->create(['role' => User::ROLE_ADMIN])->createToken('t')->plainTextToken;
        $r = $this->withHeaders(['Authorization' => 'Bearer '.$admin])->getJson($url)->assertOk()
            ->assertJsonPath('days', 10)
            ->assertJsonPath('summary.orders', 4)->assertJsonPath('summary.copies', 5)->assertJsonPath('summary.drafts', 1)
            ->assertJsonPath('summary.delivered', 2)->assertJsonPath('summary.returned', 1)->assertJsonPath('summary.cancelled', 1)
            ->assertJsonPath('summary.deliveredBooksRevenue', 2 * 1000 + 1200)
            ->assertJsonPath('summary.successRate', 0.5)->assertJsonPath('summary.formConversion', 0.8)
            ->assertJsonCount(10, 'daily')
            ->assertJsonPath('priceChanges.0.price', 1000)->assertJsonPath('priceChanges.1.date', '2026-11-06')
            ->assertJsonPath('funnel.3.step', 'started')->assertJsonPath('funnel.3.count', 5)->assertJsonPath('funnel.7.count', 2)
            // Aucune étape de la page comptée : les trois premières à 0, `funnelSince` null.
            ->assertJsonPath('funnel.0.step', 'view')->assertJsonPath('funnel.0.count', 0)->assertJsonPath('funnelSince', null);

        $prices = collect($r->json('prices'))->keyBy('price');
        $this->assertEquals(5, $prices[1000]['days']);
        $this->assertSame(2, $prices[1000]['orders']);
        $this->assertEquals(0.4, $prices[1000]['ordersPerDay']);
        $this->assertEquals(0.6, $prices[1000]['copiesPerDay']);
        $this->assertFalse($prices[1000]['current']);
        $this->assertTrue($prices[1200]['current']);
        $this->assertSame(2, $prices[1200]['orders']);
        $this->assertSame(1, $prices[1200]['drafts']);
        $this->assertEqualsWithDelta(4.54, $prices[1200]['days'], 0.01);

        $daily = collect($r->json('daily'))->keyBy('date');
        $this->assertSame(2, $daily['2026-11-02']['orders']);
        $this->assertSame(0, $daily['2026-11-08']['orders']);
        $this->assertSame(1, $daily['2026-11-09']['orders']);
        $this->assertSame(1, $daily['2026-11-07']['drafts']);

        $wilayas = $r->json('wilayas');
        $this->assertSame('Alger', $wilayas[0]['wilaya']);
        $this->assertSame(3, $wilayas[0]['orders']);
        $this->assertEquals(0.5, $wilayas[0]['returnRate']);
        $this->assertSame(16, $wilayas[0]['id']);
        $this->assertSame(1, $r->json('hours.0.orders')); // 00:30 à Alger
        $this->assertSame(3, collect($r->json('quantities'))->firstWhere('quantity', '1')['orders']);

        // `all=1` part de la première ligne ; un autre livre ne compte rien.
        $this->withHeaders(['Authorization' => 'Bearer '.$admin])->getJson('/api/v1/admin/book-analytics?all=1')->assertOk()
            ->assertJsonPath('from', '2026-11-02')->assertJsonPath('summary.orders', 4);
    }

    public function test_l_entonnoir_commence_par_les_etapes_de_la_page(): void
    {
        $this->travelTo('2026-11-01 10:00:00');
        $book = Book::create(['slug' => 'smart-protocol', 'title' => 'SMART', 'price' => 1000, 'status' => 'published']);
        $other = Book::create(['slug' => 'autre', 'title' => 'AUTRE', 'price' => 900, 'status' => 'published']);
        $this->order($book, '2026-11-03 09:00:00');

        $this->travelTo('2026-11-03 10:00:00');
        foreach (['view', 'view', 'view', 'form_seen', 'form_seen', 'form_touched', 'cta'] as $step) {
            $this->postJson('/api/v1/books/smart-protocol/events', ['step' => $step, 'source' => ['metaClick' => true]])->assertNoContent();
        }
        $this->postJson('/api/v1/books/autre/events', ['step' => 'view'])->assertNoContent();
        // Hors période : compté, mais pas dans les totaux de la période (il fixe pourtant `funnelSince`).
        $this->travelTo('2026-10-20 10:00:00');
        $this->postJson('/api/v1/books/autre/events', ['step' => 'view'])->assertNoContent();

        $this->travelTo('2026-11-04 10:00:00');
        $admin = ['Authorization' => 'Bearer '.User::factory()->create(['role' => User::ROLE_ADMIN])->createToken('t')->plainTextToken];
        $funnel = fn (string $query) => collect($this->withHeaders($admin)->getJson('/api/v1/admin/book-analytics?'.$query)->assertOk()
            ->assertJsonPath('funnelSince', '2026-10-20')->json('funnel'))->pluck('count', 'step')->all();

        $this->assertSame(['view' => 4, 'form_seen' => 2, 'form_touched' => 1, 'started' => 1, 'ordered' => 1, 'confirmed' => 1, 'shipped' => 0, 'delivered' => 0],
            $funnel('from=2026-11-01&to=2026-11-04'));
        $this->assertSame(3, $funnel("from=2026-11-01&to=2026-11-04&bookId={$book->id}")['view']);
        $this->assertSame(1, $funnel("from=2026-11-01&to=2026-11-04&bookId={$other->id}")['view']);
    }
}
