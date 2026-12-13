<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\BookOrder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * La liste des commandes : la période, les téléphones en double (« مكرّر »), et la suppression depuis la fiche
 * (BOOKS_STORE.md §4).
 */
class BookOrderFiltersTest extends TestCase
{
    use RefreshDatabase;

    private string $token;

    protected function setUp(): void
    {
        parent::setUp();
        $this->token = User::factory()->create(['role' => User::ROLE_ADMIN, 'email_verified_at' => now()])->createToken('t')->plainTextToken;
    }

    private function order(array $over = []): BookOrder
    {
        $book = Book::firstOrCreate(['slug' => 'smart-protocol'], ['title' => 'SMART Protocol', 'price' => 1400, 'status' => 'published', 'content' => [], 'gallery' => []]);

        return BookOrder::create($over + [
            'reference' => 'A-'.str_pad((string) (BookOrder::count() + 1), 3, '0', STR_PAD_LEFT), 'book_id' => $book->id,
            'customer_name' => 'Samir Benali', 'phone' => '0555123456', 'wilaya' => 'Alger', 'wilaya_id' => 16, 'commune' => 'Bab Ezzouar',
            'quantity' => 1, 'unit_price' => 1400, 'delivery_fee' => 500, 'delivery_mode' => 'home', 'call_status' => 'new',
        ]);
    }

    private function list(array $params)
    {
        return $this->withToken($this->token)->getJson('/api/v1/admin/book-orders?'.http_build_query($params))->assertOk();
    }

    public function test_la_periode_se_lit_en_jours_algeriens(): void
    {
        // 23 h 30 à Alger le 10 = 22 h 30 UTC le 10 ; 00 h 30 à Alger le 11 = 23 h 30 UTC le 10.
        $late = $this->order(['phone' => '0555000001']);
        $late->forceFill(['created_at' => '2026-12-10 22:30:00'])->save();
        $next = $this->order(['phone' => '0555000002']);
        $next->forceFill(['created_at' => '2026-12-10 23:30:00'])->save();
        $old = $this->order(['phone' => '0555000003']);
        $old->forceFill(['created_at' => '2026-12-01 10:00:00'])->save();

        $this->list(['from' => '2026-12-10', 'to' => '2026-12-10'])->assertJsonPath('total', 1)->assertJsonPath('orders.0.id', $late->id);
        $this->list(['from' => '2026-12-11'])->assertJsonPath('total', 1)->assertJsonPath('orders.0.id', $next->id);
        $this->list(['to' => '2026-12-09'])->assertJsonPath('total', 1)->assertJsonPath('orders.0.id', $old->id);
        $this->withToken($this->token)->getJson('/api/v1/admin/book-orders?from=10-12-2026')->assertStatus(422);
    }

    public function test_les_telephones_en_double_sont_comptes_marques_et_groupes(): void
    {
        $a1 = $this->order(['phone' => '0555111111']);
        $this->order(['phone' => '0666222222']);
        $a2 = $this->order(['phone' => '0555111111', 'customer_name' => 'Samir B.']);
        // Un double TERMINÉ compte aussi : la ligne en cours porte la marque.
        $this->order(['phone' => '0777333333']);
        $this->order(['phone' => '0777333333', 'call_status' => 'cancelled']);

        $all = $this->list([]);
        $all->assertJsonPath('total', 4)->assertJsonPath('duplicates', 3);
        $counts = collect($all->json('orders'))->pluck('samePhoneCount', 'id');
        $this->assertSame(2, $counts[$a1->id]);
        $this->assertSame(2, $counts[$a2->id]);

        $only = $this->list(['duplicates' => 1]);
        $only->assertJsonPath('total', 3);
        $phones = collect($only->json('orders'))->pluck('phone')->all();
        // Groupés : les deux 0555… côte à côte.
        $this->assertSame(['0555111111', '0555111111', '0777333333'], $phones);
    }

    public function test_toute_commande_se_supprime_sauf_un_colis_chez_le_transporteur(): void
    {
        $live = $this->order(['call_status' => 'confirmed']);
        $this->withToken($this->token)->deleteJson("/api/v1/admin/book-orders/{$live->id}")->assertOk();
        $this->assertNull(BookOrder::find($live->id));

        $atCarrier = $this->order(['carrier_tracking' => 'EC123', 'delivery_status' => 'shipped', 'call_status' => 'confirmed']);
        $this->withToken($this->token)->deleteJson("/api/v1/admin/book-orders/{$atCarrier->id}")->assertStatus(422);
        $this->assertNotNull(BookOrder::find($atCarrier->id));

        $delivered = $this->order(['carrier_tracking' => 'EC124', 'delivery_status' => 'delivered', 'call_status' => 'confirmed']);
        $this->withToken($this->token)->deleteJson("/api/v1/admin/book-orders/{$delivered->id}")->assertOk();
    }
}
