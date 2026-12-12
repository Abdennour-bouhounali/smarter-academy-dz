<?php

namespace Tests\Feature;

use App\Domain\Books\OrderExport;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** « أوصله أنا » : une commande portée par l'administrateur lui-même (BOOKS_STORE.md §2duodecies). */
class BookSelfDeliveryTest extends TestCase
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
            'quantity' => 2, 'unit_price' => 1400, 'delivery_fee' => 500, 'delivery_mode' => 'home', 'call_status' => 'confirmed',
        ]);
    }

    private function patchStatus(BookOrder $order, array $body)
    {
        return $this->withToken($this->token)->patchJson("/api/v1/admin/book-orders/{$order->id}/status", $body);
    }

    public function test_une_commande_part_par_defaut_chez_le_transporteur(): void
    {
        $order = $this->order();
        $this->withToken($this->token)->getJson("/api/v1/admin/book-orders/{$order->id}")
            ->assertOk()->assertJsonPath('order.deliveredBy', 'carrier');
    }

    public function test_je_la_livre_moi_meme_et_pose_son_etat_a_la_main(): void
    {
        $order = $this->order();
        $this->patchStatus($order, ['deliveredBy' => 'self'])->assertOk()->assertJsonPath('order.deliveredBy', 'self');
        $this->patchStatus($order, ['deliveryStatus' => 'shipped'])->assertOk()->assertJsonPath('order.deliveryStatus', 'shipped');
        // Livrée : encaissée toute seule, comme une commande du transporteur (§2quinquies).
        $this->patchStatus($order, ['deliveryStatus' => 'delivered'])->assertOk()
            ->assertJsonPath('order.deliveryStatus', 'delivered')->assertJsonPath('order.paymentStatus', 'paid');
        $this->patchStatus($order, ['deliveryStatus' => 'returned'])->assertOk()->assertJsonPath('order.deliveryStatus', 'returned');

        $events = $order->events()->pluck('type')->all();
        $this->assertContains('delivered_by', $events, 'le changement de livreur est dans l’historique');
        $this->assertSame('self', $order->events()->where('type', 'delivered_by')->value('to_value'));
    }

    public function test_un_colis_deja_chez_le_transporteur_ne_passe_pas_a_moi(): void
    {
        $order = $this->order(['carrier_tracking' => 'EC123', 'delivery_status' => 'shipped']);
        $this->patchStatus($order, ['deliveredBy' => 'self'])->assertStatus(422)->assertJsonValidationErrors('deliveredBy');
        $this->assertSame('carrier', $order->fresh()->delivered_by);
    }

    public function test_une_commande_a_moi_ne_part_pas_chez_le_transporteur(): void
    {
        $order = $this->order(['delivered_by' => 'self']);
        $this->withToken($this->token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier", ['article' => 'Livre'])
            ->assertStatus(422);
        $this->withToken($this->token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier/link", ['tracking' => 'EC999'])
            ->assertStatus(422);
        $this->assertNull($order->fresh()->carrier_tracking);
    }

    public function test_les_chiffres_separent_le_transporteur_et_moi(): void
    {
        $this->order(['carrier_tracking' => 'EC1', 'delivery_status' => 'delivered']);
        $this->order(['carrier_tracking' => 'EC2', 'delivery_status' => 'returned']);
        $this->order(['carrier_tracking' => 'EC3', 'delivery_status' => 'in_transit']);
        $this->order(['delivered_by' => 'self', 'delivery_status' => 'delivered']);
        $this->order(['delivered_by' => 'self', 'delivery_status' => 'delivered', 'quantity' => 3]);
        // Confirmées, pas encore parties : une à apporter au transporteur, une à porter moi-même.
        $this->order();
        $this->order(['delivered_by' => 'self', 'quantity' => 4]);

        $this->withToken($this->token)->getJson('/api/v1/admin/book-orders/stats')->assertOk()
            ->assertJsonPath('byDelivery.delivered', 3)
            ->assertJsonPath('byDeliverer.carrier.delivered', 1)
            ->assertJsonPath('byDeliverer.carrier.returned', 1)
            ->assertJsonPath('byDeliverer.carrier.in_transit', 1)
            ->assertJsonPath('byDeliverer.self.delivered', 2)
            ->assertJsonPath('byDeliverer.self.returned', 0)
            ->assertJsonPath('toShip', ['orders' => 1, 'copies' => 2])
            ->assertJsonPath('toDeliverSelf', ['orders' => 1, 'copies' => 4]);

        // La liste filtre par livreur.
        $this->withToken($this->token)->getJson('/api/v1/admin/book-orders?scope=all&deliveredBy=self')
            ->assertOk()->assertJsonPath('total', 3);
    }

    public function test_le_fichier_csv_dit_qui_a_livre(): void
    {
        $this->order(['delivered_by' => 'self']);
        $row = OrderExport::row(BookOrder::first());
        $this->assertSame('أوصله أنا', $row[array_flip(OrderExport::HEADER)['التوصيل بواسطة']]);
    }
}
