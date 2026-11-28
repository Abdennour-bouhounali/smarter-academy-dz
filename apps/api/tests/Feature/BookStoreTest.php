<?php

namespace Tests\Feature;

use App\Domain\Books\DeliveryFees;
use App\Domain\Books\Wilayas;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\BookOrderEvent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** La librairie : vitrine publique, commande sans paiement en ligne, suivi admin. */
class BookStoreTest extends TestCase
{
    use RefreshDatabase;

    private function book(array $over = []): Book
    {
        return Book::create($over + ['slug' => 'smart-protocol', 'title' => 'SMART', 'price' => 1400, 'status' => 'published']);
    }

    private function admin(): string
    {
        return User::factory()->create(['role' => User::ROLE_ADMIN])->createToken('t')->plainTextToken;
    }

    private function orderPayload(array $over = []): array
    {
        return $over + [
            'customerName' => 'Samir Benali', 'phone' => '0555 12 34 56', 'wilaya' => 'الجزائر - Alger',
            'commune' => 'Bab Ezzouar', 'address' => 'Cité 5 juillet, bloc 3', 'quantity' => 2,
        ];
    }

    public function test_le_catalogue_ne_montre_que_les_livres_publies(): void
    {
        $this->book();
        $this->book(['slug' => 'brouillon', 'title' => 'B', 'status' => 'draft']);

        $this->getJson('/api/v1/books')->assertOk()->assertJsonCount(1, 'books')->assertJsonPath('books.0.slug', 'smart-protocol');
        $this->getJson('/api/v1/books/brouillon')->assertNotFound();
        $this->getJson('/api/v1/books/smart-protocol')->assertOk()->assertJsonPath('book.price', 1400);
    }

    public function test_une_commande_fige_le_prix_et_sans_mode_n_a_pas_de_frais_de_livraison(): void
    {
        $book = $this->book();
        $res = $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload())->assertCreated();

        $order = BookOrder::firstOrFail();
        $this->assertSame($res->json('reference'), $order->reference);
        $this->assertSame(1400, $order->unit_price);
        $this->assertNull($order->delivery_fee);
        $this->assertNull($order->delivery_mode);
        $res->assertJsonPath('deliveryFee', null)->assertJsonPath('total', 2800);
        $this->assertSame('0555123456', $order->phone);
        $this->assertSame(2800, $order->total());

        $book->update(['price' => 2000]);
        $this->assertSame(2800, $order->fresh()->total(), 'changer le prix ne réécrit pas une commande reçue');
    }

    public function test_a_domicile_a_alger_le_frais_est_calcule_et_fige(): void
    {
        $this->book();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['deliveryMode' => 'home']))
            ->assertCreated()
            ->assertJsonPath('subtotal', 2800)->assertJsonPath('deliveryFee', 500)->assertJsonPath('total', 2 * 1400 + 500);

        $order = BookOrder::firstOrFail();
        $this->assertSame('home', $order->delivery_mode);
        $this->assertSame(500, $order->delivery_fee);
    }

    public function test_au_bureau_a_alger_le_frais_est_celui_du_bureau(): void
    {
        $this->book();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['deliveryMode' => 'desk']))
            ->assertCreated()->assertJsonPath('deliveryFee', 300)->assertJsonPath('total', 3100);
        $this->assertSame('desk', BookOrder::firstOrFail()->delivery_mode);
    }

    public function test_une_wilaya_sans_tarif_garde_le_mode_sans_frais(): void
    {
        $this->book();
        $label = collect(Wilayas::all())->firstWhere('id', 50)['label'];
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['wilaya' => $label, 'deliveryMode' => 'home']))
            ->assertCreated()->assertJsonPath('deliveryFee', null);

        $order = BookOrder::firstOrFail();
        $this->assertSame('home', $order->delivery_mode);
        $this->assertNull($order->delivery_fee);
    }

    public function test_un_mode_inconnu_est_refuse(): void
    {
        $this->book();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['deliveryMode' => 'drone']))->assertStatus(422);
        $this->assertSame(0, BookOrder::count());
    }

    public function test_un_frais_envoye_par_le_client_est_ignore(): void
    {
        $this->book();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['deliveryMode' => 'home', 'deliveryFee' => 0]))
            ->assertCreated()->assertJsonPath('deliveryFee', 500);
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['deliveryFee' => 5]))
            ->assertCreated()->assertJsonPath('deliveryFee', null);
        $this->assertSame([500, null], BookOrder::orderBy('id')->pluck('delivery_fee')->all());
    }

    public function test_la_liste_des_wilayas_expose_le_tarif(): void
    {
        $wilayas = collect($this->getJson('/api/v1/books/wilayas')->assertOk()->json('wilayas'));
        $this->assertSame(['home' => 500, 'desk' => 300], $wilayas->firstWhere('id', 16)['delivery']);
        // Le tarif du 2026-11-28 (PDF du propriétaire).
        $this->assertSame(['home' => 1300, 'desk' => 900], $wilayas->firstWhere('id', 1)['delivery']);
        $this->assertSame(['home' => 2200, 'desk' => 1550], $wilayas->firstWhere('id', 56)['delivery']);
        $this->assertSame(['home' => 1000, 'desk' => 700], $wilayas->firstWhere('id', 58)['delivery']);
        $this->assertNull($wilayas->firstWhere('id', 50)['delivery']);
        $this->assertNull($wilayas->firstWhere('id', 54)['delivery']);
    }

    public function test_le_tarif_a_56_lignes_toutes_des_wilayas_connues(): void
    {
        $table = DeliveryFees::table();
        $this->assertCount(56, $table);
        $ids = array_column(Wilayas::all(), 'id');
        foreach (array_keys($table) as $id) {
            $this->assertContains($id, $ids);
        }
        $this->assertArrayNotHasKey(50, $table);
        $this->assertArrayNotHasKey(54, $table);
    }

    public function test_l_admin_change_le_mode_sans_recalculer_le_frais(): void
    {
        $this->book();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['deliveryMode' => 'home']))->assertCreated();
        $id = BookOrder::firstOrFail()->id;
        $h = ['Authorization' => 'Bearer '.$this->admin()];

        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id", ['deliveryMode' => 'desk'])
            ->assertOk()->assertJsonPath('order.deliveryMode', 'desk')->assertJsonPath('order.deliveryFee', 500);
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id", ['deliveryMode' => 'boat'])->assertStatus(422);
        $this->assertSame('desk', BookOrder::firstOrFail()->delivery_mode);
    }

    public function test_une_commande_sans_adresse_est_acceptee(): void
    {
        $this->book();
        $payload = $this->orderPayload();
        unset($payload['address']);

        $this->postJson('/api/v1/books/smart-protocol/orders', $payload)->assertCreated();
        $this->assertNull(BookOrder::firstOrFail()->address);
    }

    public function test_la_commande_refuse_un_telephone_ou_une_wilaya_invalides_et_un_livre_brouillon(): void
    {
        $this->book();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['phone' => '123']))->assertStatus(422);
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['wilaya' => 'Atlantide']))->assertStatus(422);
        $this->book(['slug' => 'b', 'status' => 'draft']);
        $this->postJson('/api/v1/books/b/orders', $this->orderPayload())->assertNotFound();
        $this->assertSame(0, BookOrder::count());
    }

    public function test_le_pot_de_miel_ne_cree_rien(): void
    {
        $this->book();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['website' => 'http://spam']))->assertCreated();
        $this->assertSame(0, BookOrder::count());
    }

    public function test_le_message_de_contact_est_enregistre(): void
    {
        $this->postJson('/api/v1/books/messages', [
            'fullName' => 'Nadia', 'email' => 'n@example.com', 'role' => 'teacher', 'subject' => 'bulk_purchase',
            'message' => 'Je voudrais 30 exemplaires pour mon lycée.', 'consent' => true,
        ])->assertCreated();
        $this->assertDatabaseHas('book_messages', ['full_name' => 'Nadia', 'status' => 'new']);
    }

    public function test_le_suivi_admin_etats_livraison_et_paiements(): void
    {
        $this->book();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload())->assertCreated();
        $id = BookOrder::firstOrFail()->id;
        $h = ['Authorization' => 'Bearer '.$this->admin()];

        // Deux états libres : l'appel et le colis. Une valeur inconnue est refusée.
        $this->withHeaders($h)->getJson("/api/v1/admin/book-orders/$id")->assertJsonPath('order.callStatus', 'new')->assertJsonPath('order.deliveryStatus', null);
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id/status", ['callStatus' => 'pending'])->assertStatus(422);
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id/status", [])->assertStatus(422);
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id/status", ['callStatus' => 'no_answer'])->assertOk()->assertJsonPath('order.callStatus', 'no_answer');
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id/status", ['callStatus' => 'confirmed'])->assertOk();
        // Un clic erroné se corrige : « livrée » puis retour à « en livraison ».
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id/status", ['deliveryStatus' => 'delivered'])->assertOk();
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id/status", ['deliveryStatus' => 'in_transit'])->assertOk()
            ->assertJsonPath('order.deliveryStatus', 'in_transit')->assertJsonPath('order.callStatus', 'confirmed');
        // Filtres par état.
        $this->withHeaders($h)->getJson('/api/v1/admin/book-orders?deliveryStatus=in_transit')->assertJsonPath('total', 1);
        $this->withHeaders($h)->getJson('/api/v1/admin/book-orders?deliveryStatus=none')->assertJsonPath('total', 0);
        $this->withHeaders($h)->getJson('/api/v1/admin/book-orders?callStatus=new')->assertJsonPath('total', 0);

        // Le frais est fixé après coup et entre dans le total.
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id", ['deliveryFee' => 600])
            ->assertOk()->assertJsonPath('order.total', 3400)->assertJsonPath('order.paymentStatus', 'unpaid');

        $this->withHeaders($h)->postJson("/api/v1/admin/book-orders/$id/payments", ['kind' => 'payment', 'amount' => 1000, 'method' => 'ccp'])
            ->assertCreated()->assertJsonPath('order.paymentStatus', 'partial');
        $this->withHeaders($h)->postJson("/api/v1/admin/book-orders/$id/payments", ['kind' => 'payment', 'amount' => 2400, 'method' => 'cash_on_delivery'])
            ->assertCreated()->assertJsonPath('order.paymentStatus', 'paid');
        // Remboursement au-delà de l'encaissé : refusé.
        $this->withHeaders($h)->postJson("/api/v1/admin/book-orders/$id/payments", ['kind' => 'refund', 'amount' => 9999, 'method' => 'ccp'])->assertStatus(422);

        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id/status", ['deliveryStatus' => 'delivered'])->assertOk();
        $stats = $this->withHeaders($h)->getJson('/api/v1/admin/book-orders/stats')->assertOk();
        $stats->assertJsonPath('byCall.confirmed', 1)->assertJsonPath('byDelivery.delivered', 1)
            ->assertJsonPath('collected', 3400)->assertJsonPath('deliveredRevenue', 3400)->assertJsonPath('toCollect', 0)->assertJsonPath('copiesDelivered', 2);

        $detail = $this->withHeaders($h)->getJson("/api/v1/admin/book-orders/$id")->assertOk();
        $this->assertGreaterThanOrEqual(5, count($detail->json('order.events')));
        // Une commande livrée ne se supprime pas ; retournée, si.
        $this->withHeaders($h)->deleteJson("/api/v1/admin/book-orders/$id")->assertStatus(422);
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id/status", ['deliveryStatus' => 'returned'])->assertOk();
        $this->withHeaders($h)->deleteJson("/api/v1/admin/book-orders/$id")->assertOk();
    }

    public function test_un_eleve_n_atteint_pas_l_admin_librairie(): void
    {
        $token = User::factory()->create(['role' => User::ROLE_STUDENT])->createToken('s')->plainTextToken;
        $this->withHeader('Authorization', "Bearer $token")->getJson('/api/v1/admin/book-orders')->assertForbidden();
    }

    public function test_la_navigation_n_epuise_pas_la_limite_des_commandes(): void
    {
        // Régression (2026-10-17) : un `throttle:8,10` en ligne partageait sa clé
        // « domaine|IP » avec /content/availability/public, appelée à chaque page.
        $this->book();
        for ($i = 0; $i < 10; $i++) {
            $this->getJson('/api/v1/content/availability/public');
        }
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload())->assertCreated();
    }

    public function test_la_limite_des_commandes_reste_active(): void
    {
        $this->book();
        for ($i = 0; $i < 8; $i++) {
            $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload())->assertCreated();
        }
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload())->assertStatus(429);
    }

    public function test_la_migration_remet_les_anciennes_commandes_au_premier_etat(): void
    {
        $book = $this->book();
        $make = fn (string $ref, string $call, ?string $delivery) => BookOrder::create([
            'reference' => $ref, 'book_id' => $book->id, 'customer_name' => 'N', 'phone' => '0555000000',
            'wilaya' => '16 الجزائر', 'commune' => 'x', 'quantity' => 1, 'unit_price' => 1400,
            'call_status' => $call, 'delivery_status' => $delivery,
        ]);
        $old = $make('BK-OLD', 'confirmed', 'delivered');      // report de l'ancien état, jamais touché à la main
        $handled = $make('BK-HAND', 'confirmed', 'shipped');   // traitée sous le nouveau système
        BookOrderEvent::create(['book_order_id' => $handled->id, 'type' => 'delivery_status', 'from_value' => null, 'to_value' => 'shipped']);

        (require database_path('migrations/2026_11_24_000002_reset_old_book_orders_to_new.php'))->up();

        $this->assertSame(['new', null], [$old->fresh()->call_status, $old->fresh()->delivery_status]);
        $this->assertSame(['confirmed', 'shipped'], [$handled->fresh()->call_status, $handled->fresh()->delivery_status]);
    }

    // ── Commandes incomplètes (2026-11-28) ─────────────────────────────────

    private const TOKEN = 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d';

    private function draft(array $over = [])
    {
        return $this->postJson('/api/v1/books/smart-protocol/orders/draft', $over + ['draftToken' => self::TOKEN, 'phone' => '0555 12 34 56']);
    }

    public function test_un_brouillon_avec_le_seul_telephone_cree_une_commande_incomplete(): void
    {
        $this->book();
        $res = $this->draft()->assertOk()->assertExactJson(['success' => true]);
        $this->assertNull($res->json('reference'));

        $row = BookOrder::firstOrFail();
        $this->assertSame('incomplete', $row->kind);
        $this->assertSame('0555123456', $row->phone);
        $this->assertNull($row->customer_name);
        $this->assertNull($row->wilaya);
        $this->assertNull($row->delivery_fee);
        $this->assertSame(1, $row->quantity);
        $this->assertSame(1400, $row->unit_price);
        $this->assertSame('new', $row->call_status);
        $this->assertStringStartsWith('BK-', $row->reference);
        $this->assertSame(['created'], $row->events()->pluck('type')->all());
    }

    public function test_un_brouillon_sans_telephone_valide_n_enregistre_rien(): void
    {
        $this->book();
        $this->draft(['phone' => '123'])->assertStatus(422);
        $this->postJson('/api/v1/books/smart-protocol/orders/draft', ['draftToken' => self::TOKEN, 'customerName' => 'Samir'])->assertStatus(422);
        $this->draft(['draftToken' => 'court'])->assertStatus(422);
        $this->draft(['draftToken' => str_repeat('x', 20).'<script>'])->assertStatus(422);
        $this->assertSame(0, BookOrder::count());
    }

    public function test_le_brouillon_est_mis_a_jour_par_son_jeton_puis_par_le_telephone(): void
    {
        $this->book();
        $this->draft()->assertOk();
        // Le même formulaire, numéro corrigé et wilaya choisie : la MÊME ligne.
        $this->draft(['phone' => '0666123456', 'customerName' => 'Samir', 'wilaya' => 'الجزائر - Alger', 'deliveryMode' => 'home', 'quantity' => 3])->assertOk();
        $this->assertSame(1, BookOrder::count());
        $row = BookOrder::firstOrFail();
        $this->assertSame(['0666123456', 'Samir', 500, 3], [$row->phone, $row->customer_name, $row->delivery_fee, $row->quantity]);

        // Un autre onglet (autre jeton), même numéro : toujours la même ligne.
        $this->draft(['draftToken' => 'ffffffff-0000-4000-8000-000000000000', 'phone' => '0666 12 34 56', 'commune' => 'Bab Ezzouar'])->assertOk();
        $this->assertSame(1, BookOrder::count());
        $this->assertSame('Bab Ezzouar', BookOrder::firstOrFail()->commune);
        $this->assertSame(1, BookOrderEvent::where('type', 'created')->count());
    }

    public function test_le_pot_de_miel_du_brouillon_ne_cree_rien(): void
    {
        $this->book();
        $this->draft(['website' => 'http://spam'])->assertOk()->assertExactJson(['success' => true]);
        $this->assertSame(0, BookOrder::count());
    }

    public function test_pas_de_brouillon_apres_une_vraie_commande_recente(): void
    {
        $this->book();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload())->assertCreated();
        $this->draft()->assertOk();
        $this->assertSame(0, BookOrder::incomplete()->count());

        // Plus de 48 h après : un nouveau brouillon de ce numéro est gardé.
        BookOrder::query()->update(['created_at' => now()->subHours(49)]);
        $this->draft(['draftToken' => 'b1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d'])->assertOk();
        $this->assertSame(1, BookOrder::incomplete()->count());
    }

    public function test_l_envoi_du_formulaire_convertit_le_brouillon_en_une_seule_commande(): void
    {
        $this->book();
        $this->draft(['customerName' => 'Sam'])->assertOk();
        $draft = BookOrder::firstOrFail();
        // Un second brouillon du même numéro (autre appareil) : supprimé à l'envoi.
        BookOrder::create(['reference' => 'BK-X', 'kind' => 'incomplete', 'book_id' => $draft->book_id, 'phone' => '0555123456', 'quantity' => 1, 'unit_price' => 1400, 'call_status' => 'new']);

        $res = $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['deliveryMode' => 'home', 'draftToken' => self::TOKEN]))
            ->assertCreated()->assertJsonPath('success', true)->assertJsonPath('total', 2800 + 500);

        $this->assertSame(1, BookOrder::count());
        $order = BookOrder::firstOrFail();
        $this->assertSame($draft->id, $order->id);
        $this->assertSame($draft->reference, $res->json('reference'));
        $this->assertSame(['order', 'Samir Benali', 'الجزائر - Alger', 2, 500], [$order->kind, $order->customer_name, $order->wilaya, $order->quantity, $order->delivery_fee]);
        $this->assertTrue($order->created_at->equalTo($draft->created_at));
        $this->assertDatabaseHas('book_order_events', ['book_order_id' => $order->id, 'type' => 'kind', 'from_value' => 'incomplete', 'to_value' => 'order']);

        // Le brouillon envoyé ensuite par le même formulaire ne touche plus la commande.
        $this->draft(['customerName' => 'Autre'])->assertOk();
        $this->assertSame(['order', 'Samir Benali'], [$order->fresh()->kind, $order->fresh()->customer_name]);
        $this->assertSame(1, BookOrder::count());
    }

    public function test_sans_jeton_le_brouillon_du_meme_numero_devient_la_commande(): void
    {
        $this->book();
        $this->draft()->assertOk();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload())->assertCreated();
        $this->assertSame(1, BookOrder::count());
        $this->assertSame('order', BookOrder::firstOrFail()->kind);
    }

    public function test_les_trois_listes_et_leurs_filtres(): void
    {
        $book = $this->book();
        $make = fn (string $ref, string $kind, string $call, ?string $delivery) => BookOrder::create([
            'reference' => $ref, 'kind' => $kind, 'book_id' => $book->id, 'customer_name' => 'N', 'phone' => '0555000000',
            'wilaya' => '16 الجزائر', 'commune' => 'x', 'quantity' => 1, 'unit_price' => 1400,
            'call_status' => $call, 'delivery_status' => $delivery,
        ]);
        $make('BK-NEW', 'order', 'new', null);
        $make('BK-SHIP', 'order', 'confirmed', 'shipped');
        $make('BK-DLV', 'order', 'confirmed', 'delivered');
        $make('BK-RET', 'order', 'confirmed', 'returned');
        $make('BK-CAN', 'order', 'cancelled', null);
        $make('BK-INC', 'incomplete', 'new', null);
        $h = ['Authorization' => 'Bearer '.$this->admin()];
        $refs = fn (string $q) => collect($this->withHeaders($h)->getJson('/api/v1/admin/book-orders'.$q)->assertOk()->json('orders'))->pluck('reference')->sort()->values()->all();

        $this->assertSame(['BK-NEW', 'BK-SHIP'], $refs(''));
        $this->assertSame(['BK-NEW', 'BK-SHIP'], $refs('?scope=active'));
        $this->assertSame(['BK-CAN', 'BK-DLV', 'BK-RET'], $refs('?scope=ended'));
        $this->assertSame(['BK-INC'], $refs('?scope=incomplete'));
        // Un filtre ne fait jamais sortir une commande d'une autre liste.
        $this->assertSame([], $refs('?deliveryStatus=delivered'));
        $this->assertSame([], $refs('?callStatus=cancelled'));
        $this->assertSame(['BK-NEW'], $refs('?callStatus=new'));
        $this->assertSame(['BK-DLV'], $refs('?scope=ended&deliveryStatus=delivered'));
        $this->assertSame([], $refs('?scope=ended&callStatus=new'));
        $this->assertSame(['BK-INC'], $refs('?scope=incomplete&search=BK-INC'));
        $this->assertSame([], $refs('?scope=incomplete&search=BK-NEW'));

        // Corriger l'état ramène une commande terminée sur la page des commandes.
        $dlv = BookOrder::where('reference', 'BK-DLV')->value('id');
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$dlv/status", ['deliveryStatus' => 'in_transit'])->assertOk();
        $this->assertSame(['BK-DLV', 'BK-NEW', 'BK-SHIP'], $refs(''));
        $this->assertTrue(BookOrder::where('reference', 'BK-CAN')->firstOrFail()->isEnded());
        $this->assertFalse(BookOrder::where('reference', 'BK-SHIP')->firstOrFail()->isEnded());
    }

    public function test_les_chiffres_excluent_les_incompletes_et_donnent_la_valeur_des_livres(): void
    {
        $book = $this->book();
        $make = fn (string $ref, string $kind, string $call, ?string $delivery, int $qty, ?int $fee) => BookOrder::create([
            'reference' => $ref, 'kind' => $kind, 'book_id' => $book->id, 'customer_name' => 'N', 'phone' => '0555000000',
            'wilaya' => '16 الجزائر', 'commune' => 'x', 'quantity' => $qty, 'unit_price' => 1000, 'delivery_fee' => $fee,
            'call_status' => $call, 'delivery_status' => $delivery,
        ]);
        $make('A', 'order', 'new', null, 2, 500);           // vivante : 2500, livres 2000
        $make('B', 'order', 'confirmed', 'delivered', 1, 300); // livrée : 1300, livres 1000
        $make('C', 'order', 'cancelled', null, 3, 500);     // annulée : hors attendu
        $make('D', 'incomplete', 'new', null, 5, 500);      // hors de tout chiffre

        $stats = $this->withHeaders(['Authorization' => 'Bearer '.$this->admin()])->getJson('/api/v1/admin/book-orders/stats')->assertOk();
        $stats->assertJsonPath('totalOrders', 3)->assertJsonPath('byCall.new', 1)->assertJsonPath('byCall.cancelled', 1)
            ->assertJsonPath('expectedRevenue', 2500 + 1300)->assertJsonPath('expectedBooksRevenue', 2000 + 1000)
            ->assertJsonPath('deliveredRevenue', 1300)->assertJsonPath('deliveredBooksRevenue', 1000)
            ->assertJsonPath('incompleteOrders', 1);
    }

    public function test_l_admin_complete_puis_convertit_une_commande_incomplete(): void
    {
        $book = $this->book();
        $this->draft(['deliveryMode' => 'home'])->assertOk();
        $id = BookOrder::firstOrFail()->id;
        $h = ['Authorization' => 'Bearer '.$this->admin()];

        $this->withHeaders($h)->getJson("/api/v1/admin/book-orders/$id")->assertJsonPath('order.kind', 'incomplete')->assertJsonPath('order.customerName', null);
        $this->withHeaders($h)->postJson("/api/v1/admin/book-orders/$id/convert")->assertStatus(422)
            ->assertJsonValidationErrors(['customerName', 'wilaya', 'commune']);

        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id", ['customerName' => 'Samir', 'wilaya' => 'Atlantide'])->assertStatus(422);
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id", ['customerName' => 'Samir', 'wilaya' => 'الجزائر - Alger', 'quantity' => 2])
            ->assertOk()->assertJsonPath('order.customerName', 'Samir')->assertJsonPath('order.quantity', 2)->assertJsonPath('order.deliveryFee', 500);
        $this->withHeaders($h)->postJson("/api/v1/admin/book-orders/$id/convert")->assertStatus(422)->assertJsonValidationErrors(['commune']);
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id", ['commune' => 'Bab Ezzouar'])->assertOk();
        foreach (['customer_name', 'wilaya', 'quantity', 'commune'] as $type) {
            $this->assertDatabaseHas('book_order_events', ['book_order_id' => $id, 'type' => $type]);
        }

        // Le prix a changé entre-temps : la conversion fige le prix EN VIGUEUR.
        $book->changePrice(1200);
        $this->withHeaders($h)->postJson("/api/v1/admin/book-orders/$id/convert")->assertOk()
            ->assertJsonPath('order.kind', 'order')->assertJsonPath('order.unitPrice', 1200)->assertJsonPath('order.total', 2 * 1200 + 500);
        $this->assertDatabaseHas('book_order_events', ['book_order_id' => $id, 'type' => 'kind', 'to_value' => 'order']);
        $this->assertDatabaseHas('admin_activity_logs', ['action' => 'book_order.converted']);

        // Une vraie commande ne se « complète » pas et ne se reconvertit pas.
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id", ['customerName' => 'X'])->assertStatus(422);
        $this->withHeaders($h)->postJson("/api/v1/admin/book-orders/$id/convert")->assertStatus(422);
    }

    public function test_une_commande_incomplete_se_supprime(): void
    {
        $this->book();
        $this->draft()->assertOk();
        $id = BookOrder::firstOrFail()->id;
        $this->withHeaders(['Authorization' => 'Bearer '.$this->admin()])->deleteJson("/api/v1/admin/book-orders/$id")->assertOk();
        $this->assertSame(0, BookOrder::count());
    }

    public function test_la_limite_des_brouillons_est_a_part(): void
    {
        $this->book();
        for ($i = 0; $i < 30; $i++) {
            $this->draft()->assertOk();
        }
        $this->draft()->assertStatus(429);
        // Le compteur des vraies commandes n'est pas entamé.
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload())->assertCreated();
    }

    // ── Le prix et son historique (2026-11-28) ─────────────────────────────

    public function test_le_prix_a_une_premiere_ligne_d_historique_a_la_creation(): void
    {
        $h = ['Authorization' => 'Bearer '.$this->admin()];
        $id = $this->withHeaders($h)->postJson('/api/v1/admin/books', ['slug' => 'neuf', 'title' => 'Neuf', 'price' => 900, 'status' => 'draft'])->assertCreated()->json('book.id');
        $prices = $this->withHeaders($h)->getJson("/api/v1/admin/books/$id/prices")->assertOk()->json('prices');
        $this->assertCount(1, $prices);
        $this->assertSame([900, true, null], [$prices[0]['price'], $prices[0]['current'], $prices[0]['until']]);
        $this->assertNotNull($prices[0]['by']);
    }

    public function test_changer_le_prix_ecrit_l_historique_et_garde_le_prix_des_commandes(): void
    {
        $book = $this->book();
        $h = ['Authorization' => 'Bearer '.$this->admin()];
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['deliveryMode' => 'home']))->assertCreated();
        $old = BookOrder::firstOrFail();
        $this->withHeaders($h)->postJson("/api/v1/admin/book-orders/{$old->id}/payments", ['kind' => 'payment', 'amount' => 3300, 'method' => 'ccp'])->assertCreated();

        // Même prix : rien n'est écrit, pas d'erreur.
        $this->withHeaders($h)->postJson("/api/v1/admin/books/{$book->id}/price", ['price' => 1400])->assertOk();
        $this->assertSame(1, $book->prices()->count());

        $res = $this->withHeaders($h)->postJson("/api/v1/admin/books/{$book->id}/price", ['price' => 1200, 'note' => 'Promotion'])->assertOk()
            ->assertJsonPath('book.price', 1200)->assertJsonPath('prices.0.price', 1200)->assertJsonPath('prices.0.current', true)
            ->assertJsonPath('prices.0.note', 'Promotion')->assertJsonPath('prices.1.price', 1400)->assertJsonPath('prices.1.current', false);
        $this->assertSame($res->json('prices.0.from'), $res->json('prices.1.until'));
        $this->assertSame(2, $book->prices()->count());
        $this->assertDatabaseHas('admin_activity_logs', ['action' => 'book.price_changed']);
        $this->withHeaders($h)->postJson("/api/v1/admin/books/{$book->id}/price", ['price' => -1])->assertStatus(422);

        // La commande d'avant garde son prix, son total et son état de paiement.
        $old->refresh();
        $this->assertSame([1400, 2 * 1400 + 500, 'paid'], [$old->unit_price, $old->total(), $old->paymentStatus()]);
        // La suivante prend le nouveau prix.
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['phone' => '0666123456', 'quantity' => 1]))->assertCreated()->assertJsonPath('subtotal', 1200);
        $this->getJson('/api/v1/books/smart-protocol')->assertJsonPath('book.price', 1200);

        // Les chiffres par prix : commandes, exemplaires, valeur des livres des commandes vivantes.
        $prices = $this->withHeaders($h)->getJson("/api/v1/admin/books/{$book->id}/prices")->assertOk()->json('prices');
        $this->assertSame([1, 1, 1200], [$prices[0]['ordersCount'], $prices[0]['copies'], $prices[0]['liveBooksValue']]);
        $this->assertSame([1, 2, 2800], [$prices[1]['ordersCount'], $prices[1]['copies'], $prices[1]['liveBooksValue']]);
    }

    public function test_la_mise_a_jour_generale_passe_par_le_meme_historique(): void
    {
        $book = $this->book();
        $h = ['Authorization' => 'Bearer '.$this->admin()];
        $body = ['slug' => 'smart-protocol', 'title' => 'SMART 2', 'status' => 'published'];
        $this->withHeaders($h)->putJson("/api/v1/admin/books/{$book->id}", $body)->assertOk()->assertJsonPath('book.price', 1400);
        $this->assertSame(1, $book->prices()->count());
        $this->withHeaders($h)->putJson("/api/v1/admin/books/{$book->id}", $body + ['price' => 1500])->assertOk()->assertJsonPath('book.price', 1500);
        $this->assertSame([1500, 1400], $book->prices()->orderByDesc('id')->pluck('price')->all());
    }

    public function test_le_gestionnaire_de_la_librairie_change_le_prix(): void
    {
        $book = $this->book();
        $manager = User::factory()->create(['role' => User::ROLE_BOOK_MANAGER]);
        $h = ['Authorization' => 'Bearer '.$manager->createToken('m')->plainTextToken];
        $this->withHeaders($h)->postJson("/api/v1/admin/books/{$book->id}/price", ['price' => 1300])->assertOk();
        $this->assertSame($manager->id, $book->prices()->latest('id')->value('changed_by'));
        $this->withHeaders($h)->getJson("/api/v1/admin/books/{$book->id}/prices")->assertOk();

        $this->app['auth']->forgetGuards(); // le garde garde sinon le gestionnaire d'une requête à l'autre
        $student = User::factory()->create(['role' => User::ROLE_STUDENT])->createToken('s')->plainTextToken;
        $this->withHeader('Authorization', "Bearer $student")->postJson("/api/v1/admin/books/{$book->id}/price", ['price' => 1])->assertForbidden();
        $this->assertSame(1300, $book->fresh()->price);
    }
}
