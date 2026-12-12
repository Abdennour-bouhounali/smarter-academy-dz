<?php

namespace Tests\Feature;

use App\Domain\Books\DeliveryFees;
use App\Domain\Books\DeliveryPayment;
use App\Domain\Books\OrderNumber;
use App\Http\Controllers\BookStoreController;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\BookOrderEvent;
use App\Models\CarrierWilaya;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Tests\Support\CarrierPlacesFixtures;
use Tests\TestCase;

/** La librairie : vitrine publique, commande sans paiement en ligne, suivi admin. */
class BookStoreTest extends TestCase
{
    use CarrierPlacesFixtures, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedCarrierPlaces();
    }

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
        $label = 'Bordj Badji Mokhtar';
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
        // Les wilayas, les modes servis et les prix sont ceux de la copie du transporteur.
        $wilayas = collect($this->getJson('/api/v1/books/wilayas')->assertOk()->json('wilayas'));
        $this->assertSame(['id' => 16, 'name' => 'Alger', 'home' => true, 'desk' => true, 'delivery' => ['home' => 500, 'desk' => 300]], $wilayas->firstWhere('id', 16));
        $this->assertSame(['home' => 2200, 'desk' => 1550], $wilayas->firstWhere('id', 56)['delivery']);
        // Une wilaya qu'il ne sert pas : aucun mode, aucun prix.
        $this->assertSame(['id' => 50, 'name' => 'Bordj Badji Mokhtar', 'home' => false, 'desk' => false, 'delivery' => ['home' => null, 'desk' => null]], $wilayas->firstWhere('id', 50));
    }

    public function test_les_communes_et_les_bureaux_d_une_wilaya_sont_ceux_du_transporteur(): void
    {
        $this->getJson('/api/v1/books/wilayas/16/places')->assertOk()
            ->assertJsonCount(3, 'communes')->assertJsonPath('communes.0.name', 'Bab Ezzouar')->assertJsonPath('communes.2.deliverable', false)
            ->assertJsonCount(2, 'stopdesks')->assertJsonPath('stopdesks.0.code', '16B')->assertJsonPath('stopdesks.0.address', 'Rue du test')
            ->assertJsonPath('stopdesks.0.map', 'https://www.google.com/maps/search/?api=1&query=Alger%20-%20Bab%20Ezzouar');
        $this->getJson('/api/v1/books/wilayas/99/places')->assertNotFound();
    }

    public function test_la_livraison_donne_tout_le_formulaire_en_une_reponse(): void
    {
        Http::preventStrayRequests();
        config(['services.ecom_delivery.key' => 'cle', 'services.ecom_delivery.token' => 'jeton']);
        // Une wilaya jamais relue : ses lieux ne sont PAS lus chez le transporteur ici.
        CarrierWilaya::create(['id' => 9, 'name' => 'Blida', 'home' => true, 'desk' => true, 'fee_home' => 600, 'fee_desk' => 400]);

        $res = $this->getJson('/api/v1/books/delivery')->assertOk()
            ->assertHeader('Cache-Control', 'max-age=300, public');
        $wilayas = collect($res->json('wilayas'));
        $this->assertSame([1, 9, 16, 31, 50, 56], $wilayas->pluck('id')->all());

        // Les mêmes formes que les deux anciennes réponses.
        $old = collect($this->getJson('/api/v1/books/wilayas')->json('wilayas'));
        $this->assertSame($old->all(), $wilayas->map(fn (array $w) => collect($w)->except('places')->all())->all());
        foreach ([1, 16, 31, 50, 56] as $id) {
            $this->assertSame($this->getJson("/api/v1/books/wilayas/{$id}/places")->json(), $wilayas->firstWhere('id', $id)['places']);
        }
        $this->assertNull($wilayas->firstWhere('id', 9)['places']);
        Http::assertNothingSent();
    }

    public function test_la_livraison_porte_un_etag_et_repond_304(): void
    {
        $res = $this->getJson('/api/v1/books/delivery')->assertOk();
        $etag = $res->headers->get('ETag');
        $this->assertMatchesRegularExpression('/^"[0-9a-f]{32}"$/', $etag);

        $again = $this->withHeaders(['If-None-Match' => $etag])->get('/api/v1/books/delivery')->assertStatus(304);
        $this->assertSame('', $again->getContent());
        $this->withHeaders(['If-None-Match' => 'W/'.$etag])->get('/api/v1/books/delivery')->assertStatus(304);

        // Un prix qui change change l'ETag.
        CarrierWilaya::find(16)->update(['fee_home' => 550]);
        $this->withHeaders(['If-None-Match' => $etag])->getJson('/api/v1/books/delivery')->assertOk()
            ->assertJsonPath('wilayas.1.delivery.home', 550);
    }

    public function test_un_frais_vu_different_du_tarif_n_enregistre_rien(): void
    {
        $this->book();
        $order = fn (array $over) => $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload($over + ['deliveryMode' => 'home']));

        $order(['deliveryFeeSeen' => 450])->assertStatus(409)
            ->assertExactJson(['code' => 'delivery_fee_changed', 'deliveryFee' => 500, 'total' => 2 * 1400 + 500]);
        // Une wilaya sans tarif : un frais vu est aussi un changement.
        $order(['wilaya' => 'Bordj Badji Mokhtar', 'deliveryFeeSeen' => 0])->assertStatus(409)
            ->assertJsonPath('deliveryFee', null)->assertJsonPath('total', 2800);
        $this->assertSame(0, BookOrder::count());
        $this->assertSame(0, BookOrderEvent::count());

        $order(['deliveryFeeSeen' => 500])->assertCreated()->assertJsonPath('deliveryFee', 500);
        $order(['phone' => '0666123456'])->assertCreated()->assertJsonPath('deliveryFee', 500);
        $this->assertSame(2, BookOrder::count());
    }

    public function test_un_frais_vu_different_ne_convertit_pas_le_brouillon(): void
    {
        $this->book();
        $this->draft(['customerName' => 'Sam'])->assertOk();

        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['deliveryMode' => 'desk', 'deliveryFeeSeen' => 250, 'draftToken' => self::TOKEN]))
            ->assertStatus(409)->assertJsonPath('deliveryFee', 300);
        $this->assertSame(['incomplete'], BookOrder::pluck('kind')->all());
    }

    public function test_le_retrait_au_bureau_exige_un_bureau_de_la_wilaya(): void
    {
        $this->book();
        $desk = fn (array $over) => $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload($over + ['wilaya' => null, 'wilayaId' => 16, 'deliveryMode' => 'desk']));

        // Sans bureau, ou avec le bureau d'une autre wilaya : refusé sous SON champ.
        $desk([])->assertStatus(422)->assertJsonValidationErrors('stopdeskCode');
        $desk(['stopdeskCode' => '31A'])->assertStatus(422)->assertJsonValidationErrors('stopdeskCode');
        // La commune doit être écrite comme le transporteur l'écrit, dans CETTE wilaya.
        $desk(['stopdeskCode' => '16L', 'commune' => 'Es Senia'])->assertStatus(422)->assertJsonValidationErrors('commune');
        $this->assertSame(0, BookOrder::count());

        $desk(['stopdeskCode' => '16L'])->assertCreated()->assertJsonPath('deliveryFee', 300);
        $order = BookOrder::firstOrFail();
        $this->assertSame(['Alger', 16, 'desk', '16L', 'Alger - Draria'], [$order->wilaya, $order->wilaya_id, $order->delivery_mode, $order->stopdesk_code, $order->stopdesk_name]);
        $this->withHeaders(['Authorization' => 'Bearer '.$this->admin()])->getJson("/api/v1/admin/book-orders/{$order->id}")
            ->assertOk()->assertJsonPath('order.stopdesk', ['code' => '16L', 'name' => 'Alger - Draria'])->assertJsonPath('order.wilayaId', 16);

        // À domicile, un bureau envoyé par erreur n'est pas gardé.
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['wilayaId' => 16, 'deliveryMode' => 'home', 'stopdeskCode' => '16L', 'phone' => '0666123456']))->assertCreated();
        $this->assertNull(BookOrder::latest('id')->firstOrFail()->stopdesk_code);
    }

    public function test_l_administration_change_le_mode_le_bureau_et_la_wilaya(): void
    {
        $id = $this->placedOrder();
        $url = "/api/v1/admin/book-orders/$id";
        $h = ['Authorization' => 'Bearer '.$this->admin()];

        // Vers le bureau dans une wilaya qui en a deux : à choisir ; le prix suit déjà le tarif du bureau.
        $this->withHeaders($h)->patchJson($url, ['deliveryMode' => 'desk'])->assertOk()->assertJsonPath('order.deliveryFee', 300)->assertJsonPath('order.stopdesk', null);
        $this->withHeaders($h)->patchJson($url, ['stopdeskCode' => '31A'])->assertStatus(422)->assertJsonValidationErrors('stopdeskCode');
        $this->withHeaders($h)->patchJson($url, ['stopdeskCode' => '16B'])->assertOk()->assertJsonPath('order.stopdesk.name', 'Alger - Bab Ezzouar');
        $this->assertDatabaseHas('book_order_events', ['book_order_id' => $id, 'type' => 'stopdesk', 'to_value' => 'Alger - Bab Ezzouar']);

        // Une autre wilaya, par son numéro : son nom, son prix, et son SEUL bureau pris d'office.
        $this->withHeaders($h)->patchJson($url, ['wilayaId' => 31, 'commune' => 'Es Senia'])->assertOk()
            ->assertJsonPath('order.wilaya', 'Oran')->assertJsonPath('order.wilayaId', 31)->assertJsonPath('order.deliveryFee', 450)
            ->assertJsonPath('order.stopdesk.code', '31A');

        // Retour à domicile : plus de bureau, prix du domicile.
        $this->withHeaders($h)->patchJson($url, ['deliveryMode' => 'home'])->assertOk()->assertJsonPath('order.stopdesk', null)->assertJsonPath('order.deliveryFee', 700);
    }

    public function test_changer_le_mode_recalcule_le_frais_sur_le_tarif_de_la_wilaya(): void
    {
        $this->book();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['deliveryMode' => 'home']))->assertCreated();
        $order = BookOrder::firstOrFail();
        $id = $order->id;
        $url = "/api/v1/admin/book-orders/$id";
        $h = ['Authorization' => 'Bearer '.$this->admin()];
        $home = DeliveryFees::fee(16, 'home');
        $desk = DeliveryFees::fee(16, 'desk');
        $this->assertNotSame($home, $desk);
        $this->assertSame($home, $order->delivery_fee);

        // Domicile → bureau : le frais devient le tarif du bureau, le total suit, l'historique le dit.
        $this->withHeaders($h)->patchJson($url, ['deliveryMode' => 'desk'])
            ->assertOk()->assertJsonPath('order.deliveryMode', 'desk')->assertJsonPath('order.deliveryFee', $desk)
            ->assertJsonPath('order.total', 2 * 1400 + $desk);
        $this->assertDatabaseHas('book_order_events', ['book_order_id' => $id, 'type' => 'delivery_fee', 'from_value' => (string) $home, 'to_value' => (string) $desk]);
        // Et retour. Un écran plus ancien renvoie aussi le frais AFFICHÉ (l'ancien) : le tarif gagne.
        $this->withHeaders($h)->patchJson($url, ['deliveryMode' => 'home', 'deliveryFee' => $desk])
            ->assertOk()->assertJsonPath('order.deliveryFee', $home);

        // Un frais saisi à la main avec le changement de mode fait autorité…
        $this->withHeaders($h)->patchJson($url, ['deliveryMode' => 'desk', 'deliveryFee' => 250])
            ->assertOk()->assertJsonPath('order.deliveryMode', 'desk')->assertJsonPath('order.deliveryFee', 250);
        // … même égal au frais actuel, quand l'écran dit qu'il a été saisi.
        $this->withHeaders($h)->patchJson($url, ['deliveryMode' => 'home', 'deliveryFee' => 250, 'deliveryFeeManual' => true])
            ->assertOk()->assertJsonPath('order.deliveryMode', 'home')->assertJsonPath('order.deliveryFee', 250);

        // Le mode effacé, ou le même mode renvoyé : le frais ne bouge pas.
        $this->withHeaders($h)->patchJson($url, ['deliveryMode' => null])->assertOk()->assertJsonPath('order.deliveryFee', 250);
        $this->withHeaders($h)->patchJson($url, ['deliveryMode' => 'desk'])->assertOk()->assertJsonPath('order.deliveryFee', $desk);
        $this->withHeaders($h)->patchJson($url, ['deliveryMode' => 'desk', 'adminNote' => 'x'])->assertOk()->assertJsonPath('order.deliveryFee', $desk);

        // Une wilaya sans tarif : rien à calculer, le frais fixé à la main reste.
        $noTariff = 'Bordj Badji Mokhtar';
        $this->withHeaders($h)->patchJson($url, ['wilaya' => $noTariff, 'deliveryFee' => 900, 'deliveryFeeManual' => true])->assertOk()->assertJsonPath('order.deliveryFee', 900);
        $this->withHeaders($h)->patchJson($url, ['deliveryMode' => 'home'])->assertOk()->assertJsonPath('order.deliveryMode', 'home')->assertJsonPath('order.deliveryFee', 900);

        $this->withHeaders($h)->patchJson($url, ['deliveryMode' => 'boat'])->assertStatus(422);
        $this->assertSame('home', BookOrder::firstOrFail()->delivery_mode);
    }

    public function test_une_commande_livree_change_de_mode_et_son_encaissement_suit(): void
    {
        $id = $this->placedOrder();
        $desk = DeliveryFees::fee(16, 'desk');
        $this->setDelivery($id, 'delivered')->assertOk()->assertJsonPath('order.paidAmount', 3300);
        $this->withHeaders(['Authorization' => 'Bearer '.$this->admin()])->patchJson("/api/v1/admin/book-orders/$id", ['deliveryMode' => 'desk'])
            ->assertOk()->assertJsonPath('order.deliveryFee', $desk)->assertJsonPath('order.total', 2800 + $desk)->assertJsonPath('order.paidAmount', 2800 + $desk);
    }

    public function test_une_commande_sans_adresse_est_acceptee(): void
    {
        $this->book();
        $payload = $this->orderPayload();
        unset($payload['address']);

        $this->postJson('/api/v1/books/smart-protocol/orders', $payload)->assertCreated();
        $this->assertNull(BookOrder::firstOrFail()->address);
    }

    public function test_le_telephone_est_accepte_avec_l_indicatif_sous_toutes_ses_formes(): void
    {
        $this->book();
        // Les trois formes refusées jusqu'au 2026-12-02 : acceptées, et gardées « 0 » + neuf chiffres.
        foreach (['+2130555123456', '213555123456', '+213 (0) 555 12 34 56'] as $phone) {
            $ref = $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['phone' => $phone]))->assertCreated()->json('reference');
            $this->assertSame('0555123456', BookOrder::where('reference', $ref)->value('phone'), $phone);
        }
        // La règle seule (sans passer par la limite d'envois de la route).
        foreach (['00213 0555 12 34 56', '+213 555 12 34 56', '555123456', '0555-12.34.56'] as $phone) {
            $this->assertSame(1, preg_match(BookStoreController::PHONE, $phone), $phone);
            $this->assertSame('0555123456', BookStoreController::normalizePhone($phone), $phone);
        }
        foreach (['021 23 45 67', '+213 21 23 45 67', '0213555123456', '213 55 12 34'] as $phone) {
            $this->assertSame(0, preg_match(BookStoreController::PHONE, $phone), $phone);
        }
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
        $res = $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['website' => 'http://spam']))->assertCreated();
        // Un faux numéro, de la forme réelle, et rien de consommé au compteur.
        $this->assertMatchesRegularExpression('/^A-\d{3}$/', $res->json('reference'));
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
        // Confirmée et pas encore partie : à apporter au transporteur.
        $this->withHeaders($h)->getJson('/api/v1/admin/book-orders/stats')
            ->assertJsonPath('toShip.orders', 1)->assertJsonPath('toShip.copies', BookOrder::findOrFail($id)->quantity);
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
        // Livrée : elle reste « confirmée » à l'appel, mais n'est plus à apporter au transporteur.
        $stats->assertJsonPath('toShip.orders', 0)->assertJsonPath('toShip.copies', 0);
        $stats->assertJsonPath('byCall.confirmed', 1)->assertJsonPath('byDelivery.delivered', 1)
            ->assertJsonPath('collected', 3400)->assertJsonPath('deliveredRevenue', 3400)->assertJsonPath('collectedBooks', 2800)->assertJsonPath('copiesDelivered', 2);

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
        // Pas de numéro de commande : une référence interne provisoire (2026-11-29).
        $this->assertStringStartsWith('DRAFT-', $row->reference);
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
        // Elle prend son numéro en devenant une commande ; le brouillon n'en avait pas consommé.
        $this->assertSame('A-001', $res->json('reference'));
        $this->assertSame('A-001', $order->reference);
        $this->assertSame(['order', 'Samir Benali', 'Alger', 2, 500], [$order->kind, $order->customer_name, $order->wilaya, $order->quantity, $order->delivery_fee]);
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

    public function test_les_deux_listes_portent_les_deux_genres_et_leurs_filtres(): void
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
        $make('BK-INX', 'incomplete', 'cancelled', null);
        $h = ['Authorization' => 'Bearer '.$this->admin()];
        $refs = fn (string $q) => collect($this->withHeaders($h)->getJson('/api/v1/admin/book-orders'.$q)->assertOk()->json('orders'))->pluck('reference')->sort()->values()->all();

        // Les lignes incomplètes vivent DANS les deux listes (owner, 2026-11-29).
        $this->assertSame(['BK-INC', 'BK-NEW', 'BK-SHIP'], $refs(''));
        $this->assertSame(['BK-INC', 'BK-NEW', 'BK-SHIP'], $refs('?scope=active'));
        $this->assertSame(['BK-CAN', 'BK-DLV', 'BK-INX', 'BK-RET'], $refs('?scope=ended'));
        $this->assertSame(['BK-INC'], $refs('?kind=incomplete'));
        $this->assertSame(['BK-INX'], $refs('?scope=ended&kind=incomplete'));
        // La page « غير المكتملة » : toutes les lignes incomplètes, en cours ou terminées.
        $this->assertSame(['BK-INC', 'BK-INX'], $refs('?scope=all&kind=incomplete'));
        $this->assertSame(['BK-NEW', 'BK-SHIP'], $refs('?kind=order'));
        // Une portée inconnue reste la liste des commandes en cours.
        $this->assertSame(['BK-INC', 'BK-NEW', 'BK-SHIP'], $refs('?scope=incomplete'));
        // Un filtre ne fait jamais sortir une commande d'une autre liste.
        $this->assertSame([], $refs('?deliveryStatus=delivered'));
        $this->assertSame([], $refs('?callStatus=cancelled'));
        $this->assertSame(['BK-INC', 'BK-NEW'], $refs('?callStatus=new'));
        $this->assertSame(['BK-DLV'], $refs('?scope=ended&deliveryStatus=delivered'));
        $this->assertSame([], $refs('?scope=ended&callStatus=new'));
        $this->assertSame(['BK-INC'], $refs('?kind=incomplete&search=BK-INC'));
        $this->assertSame([], $refs('?kind=incomplete&search=BK-NEW'));

        // Corriger l'état ramène une commande terminée sur la page des commandes.
        $dlv = BookOrder::where('reference', 'BK-DLV')->value('id');
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$dlv/status", ['deliveryStatus' => 'in_transit'])->assertOk();
        $this->assertSame(['BK-DLV', 'BK-INC', 'BK-NEW', 'BK-SHIP'], $refs(''));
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
        $make('E', 'incomplete', 'no_answer', null, 1, 500); // incomplète encore à appeler
        $make('F', 'incomplete', 'cancelled', null, 1, 500); // incomplète annulée : pas à appeler

        $stats = $this->withHeaders(['Authorization' => 'Bearer '.$this->admin()])->getJson('/api/v1/admin/book-orders/stats')->assertOk();
        $stats->assertJsonPath('totalOrders', 3)->assertJsonPath('byCall.new', 1)->assertJsonPath('byCall.cancelled', 1)
            ->assertJsonPath('expectedRevenue', 2500 + 1300)->assertJsonPath('expectedBooksRevenue', 2000 + 1000)
            ->assertJsonPath('deliveredRevenue', 1300)->assertJsonPath('deliveredBooksRevenue', 1000)
            ->assertJsonPath('incompleteOrders', 3)->assertJsonPath('incompleteToCall', 2);
    }

    public function test_l_admin_complete_une_ligne_incomplete_qui_devient_commande_toute_seule(): void
    {
        $book = $this->book();
        $this->draft(['deliveryMode' => 'home'])->assertOk();
        $id = BookOrder::firstOrFail()->id;
        $h = ['Authorization' => 'Bearer '.$this->admin()];

        $this->withHeaders($h)->getJson("/api/v1/admin/book-orders/$id")->assertJsonPath('order.kind', 'incomplete')->assertJsonPath('order.customerName', null);
        // L'appel se suit librement ; un colis ne part pas tant qu'il manque nom, wilaya ou commune.
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id/status", ['callStatus' => 'contacted'])->assertOk()->assertJsonPath('order.callStatus', 'contacted');
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id/status", ['deliveryStatus' => 'shipped'])->assertStatus(422)->assertJsonValidationErrors(['deliveryStatus']);
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id/status", ['deliveryStatus' => null])->assertOk();

        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id", ['customerName' => 'Samir', 'wilaya' => 'Atlantide'])->assertStatus(422);
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id", ['customerName' => 'Samir', 'wilaya' => 'الجزائر - Alger', 'quantity' => 2])
            ->assertOk()->assertJsonPath('order.customerName', 'Samir')->assertJsonPath('order.quantity', 2)->assertJsonPath('order.deliveryFee', 500)
            ->assertJsonPath('order.kind', 'incomplete');
        $this->assertSame(0, $this->withHeaders($h)->getJson('/api/v1/admin/book-orders/stats')->json('totalOrders'));

        // Le prix a changé entre-temps : la sauvegarde qui complète la commune fige le prix EN VIGUEUR.
        $book->changePrice(1200);
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id", ['commune' => 'Bab Ezzouar'])->assertOk()
            ->assertJsonPath('order.kind', 'order')->assertJsonPath('order.unitPrice', 1200)->assertJsonPath('order.total', 2 * 1200 + 500)
            ->assertJsonPath('order.callStatus', 'contacted');
        foreach (['customer_name', 'wilaya', 'quantity', 'commune'] as $type) {
            $this->assertDatabaseHas('book_order_events', ['book_order_id' => $id, 'type' => $type]);
        }
        $this->assertDatabaseHas('book_order_events', ['book_order_id' => $id, 'type' => 'kind', 'to_value' => 'order']);
        $this->assertDatabaseHas('admin_activity_logs', ['action' => 'book_order.converted']);
        $this->assertSame(1, $this->withHeaders($h)->getJson('/api/v1/admin/book-orders/stats')->json('totalOrders'));

        // L'ancienne route de conversion n'existe plus.
        $this->withHeaders($h)->postJson("/api/v1/admin/book-orders/$id/convert")->assertNotFound();
    }

    public function test_l_admin_corrige_les_informations_du_client_d_une_commande_a_tout_moment(): void
    {
        $id = $this->placedOrder();
        $h = ['Authorization' => 'Bearer '.$this->admin()];
        $url = "/api/v1/admin/book-orders/$id";

        // Une commande ne perd ni son nom, ni son téléphone, ni sa wilaya, ni sa commune.
        $this->withHeaders($h)->patchJson($url, ['customerName' => ' ', 'commune' => ''])->assertStatus(422)->assertJsonValidationErrors(['customerName', 'commune']);
        $this->withHeaders($h)->patchJson($url, ['phone' => '123'])->assertStatus(422)->assertJsonValidationErrors(['phone']);
        $this->withHeaders($h)->patchJson($url, ['wilaya' => 'Atlantide'])->assertStatus(422);

        // Wilaya changée : son tarif (Oran, domicile) ; le reste corrigé, chaque champ dans l'historique.
        $this->withHeaders($h)->patchJson($url, [
            'customerName' => 'Samir B.', 'phone' => '0661 22 33 44', 'wilaya' => 'وهران - Oran', 'commune' => 'Es Senia',
            'address' => 'Cité 5 juillet', 'quantity' => 3,
        ])->assertOk()
            ->assertJsonPath('order.kind', 'order')->assertJsonPath('order.customerName', 'Samir B.')->assertJsonPath('order.phone', '0661223344')
            ->assertJsonPath('order.wilaya', 'Oran')->assertJsonPath('order.wilayaId', 31)->assertJsonPath('order.commune', 'Es Senia')->assertJsonPath('order.address', 'Cité 5 juillet')
            ->assertJsonPath('order.quantity', 3)->assertJsonPath('order.unitPrice', 1400)
            ->assertJsonPath('order.deliveryFee', DeliveryFees::fee(31, 'home'));
        foreach (['customer_name', 'phone', 'wilaya', 'commune', 'address', 'quantity', 'delivery_fee'] as $type) {
            $this->assertDatabaseHas('book_order_events', ['book_order_id' => $id, 'type' => $type]);
        }
        // L'adresse, facultative, se vide.
        $this->withHeaders($h)->patchJson($url, ['address' => ''])->assertOk()->assertJsonPath('order.address', null);
    }

    public function test_une_ligne_incomplete_complete_part_en_colis_et_devient_commande(): void
    {
        $this->book();
        $this->draft(['customerName' => 'Samir', 'wilaya' => 'الجزائر - Alger', 'commune' => 'Bab Ezzouar', 'deliveryMode' => 'desk'])->assertOk();
        $id = BookOrder::firstOrFail()->id;
        $this->assertSame('incomplete', BookOrder::firstOrFail()->kind);
        $this->withHeaders(['Authorization' => 'Bearer '.$this->admin()])->patchJson("/api/v1/admin/book-orders/$id/status", ['deliveryStatus' => 'shipped'])
            ->assertOk()->assertJsonPath('order.kind', 'order')->assertJsonPath('order.deliveryStatus', 'shipped');
    }

    // ── Appels sans réponse et annulation d'un changement (2026-12-05, §2nonies) ──

    public function test_pas_de_reponse_compte_les_appels_et_un_changement_se_reprend(): void
    {
        $id = $this->placedOrder();
        $h = ['Authorization' => 'Bearer '.$this->admin()];
        $status = fn (array $body) => $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id/status", $body);

        $status(['callStatus' => 'no_answer'])->assertOk()->assertJsonPath('order.callAttempts', 1)->assertJsonPath('order.previousCallStatus', 'new');
        // « +1 » : un appel de plus, l'état ne bouge pas.
        $status(['callAttempts' => 2])->assertOk()->assertJsonPath('order.callAttempts', 2)->assertJsonPath('order.callStatus', 'no_answer');
        $status(['callAttempts' => -1])->assertStatus(422);
        // Revenir à « Pas de réponse » après un autre état : encore un appel.
        $status(['callStatus' => 'contacted'])->assertOk()->assertJsonPath('order.callAttempts', 2);
        $status(['callStatus' => 'no_answer'])->assertOk()->assertJsonPath('order.callAttempts', 3);

        // Annulée par erreur : la liste des annulées donne l'état d'avant, et la reprise remet état ET nombre.
        $status(['callStatus' => 'cancelled'])->assertOk();
        $row = collect($this->withHeaders($h)->getJson('/api/v1/admin/book-orders?scope=ended&callStatus=cancelled')->assertOk()->json('orders'))->firstWhere('id', $id);
        $this->assertSame('no_answer', $row['previousCallStatus']);
        $this->assertSame(3, $row['callAttempts']);
        $status(['callStatus' => 'no_answer', 'callAttempts' => 3])->assertOk()->assertJsonPath('order.callAttempts', 3)->assertJsonPath('order.callStatus', 'no_answer');
        $this->assertSame(3, BookOrderEvent::where('book_order_id', $id)->where('type', 'call_attempts')->count());
    }

    // ── « Livrée » encaisse toute seule (2026-11-29) ───────────────────────

    /** Une commande de 2 × 1400 + 500 (Alger, domicile) = 3300. */
    private function placedOrder(): int
    {
        $this->book();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['deliveryMode' => 'home']))->assertCreated();

        return BookOrder::firstOrFail()->id;
    }

    private function setDelivery(int $id, ?string $delivery)
    {
        return $this->withHeaders(['Authorization' => 'Bearer '.$this->admin()])->patchJson("/api/v1/admin/book-orders/$id/status", ['deliveryStatus' => $delivery]);
    }

    public function test_livree_encaisse_le_total_puis_l_annule_si_l_etat_est_corrige(): void
    {
        $id = $this->placedOrder();
        $res = $this->setDelivery($id, 'delivered')->assertOk()->assertJsonPath('order.paidAmount', 3300)->assertJsonPath('order.paymentStatus', 'paid')
            ->assertJsonPath('order.payments.0.automatic', true)->assertJsonPath('order.payments.0.method', 'cash_on_delivery');
        $this->assertCount(1, $res->json('order.payments'));
        $this->assertDatabaseHas('book_order_events', ['book_order_id' => $id, 'type' => 'auto_payment', 'to_value' => '3300']);
        $this->withHeaders(['Authorization' => 'Bearer '.$this->admin()])->getJson('/api/v1/admin/book-orders/stats')
            ->assertJsonPath('collected', 3300)->assertJsonPath('collectedBooks', 2800);

        // Le même état renvoyé ne double rien.
        $this->setDelivery($id, 'delivered')->assertOk()->assertJsonCount(1, 'order.payments');
        // Retour à « en livraison » : la ligne part.
        $this->setDelivery($id, 'in_transit')->assertOk()->assertJsonPath('order.paidAmount', 0)->assertJsonCount(0, 'order.payments');
        $this->assertDatabaseHas('book_order_events', ['book_order_id' => $id, 'type' => 'auto_payment_removed']);
        // Livrée puis retournée : la ligne part aussi.
        $this->setDelivery($id, 'delivered')->assertOk()->assertJsonPath('order.paidAmount', 3300);
        $this->setDelivery($id, 'returned')->assertOk()->assertJsonPath('order.paidAmount', 0);
    }

    public function test_le_frais_change_sur_une_commande_livree_ajuste_la_ligne(): void
    {
        $id = $this->placedOrder();
        $this->setDelivery($id, 'delivered')->assertOk();
        $this->withHeaders(['Authorization' => 'Bearer '.$this->admin()])->patchJson("/api/v1/admin/book-orders/$id", ['deliveryFee' => 700])
            ->assertOk()->assertJsonPath('order.total', 3500)->assertJsonPath('order.paidAmount', 3500)->assertJsonPath('order.paymentStatus', 'paid')
            ->assertJsonCount(1, 'order.payments');
    }

    public function test_un_paiement_avant_livraison_laisse_le_reste_a_la_ligne_automatique(): void
    {
        $id = $this->placedOrder();
        $h = ['Authorization' => 'Bearer '.$this->admin()];
        $this->withHeaders($h)->postJson("/api/v1/admin/book-orders/$id/payments", ['kind' => 'payment', 'amount' => 1000, 'method' => 'ccp'])->assertCreated();
        $res = $this->setDelivery($id, 'delivered')->assertOk()->assertJsonPath('order.paidAmount', 3300);
        $auto = collect($res->json('order.payments'))->firstWhere('automatic', true);
        $this->assertSame(2300, $auto['amount']);
        // La ligne saisie n'est jamais touchée.
        $this->assertSame(1000, collect($res->json('order.payments'))->firstWhere('automatic', false)['amount']);
    }

    public function test_un_paiement_complet_avant_livraison_ne_cree_pas_de_ligne_automatique(): void
    {
        $id = $this->placedOrder();
        $this->withHeaders(['Authorization' => 'Bearer '.$this->admin()])->postJson("/api/v1/admin/book-orders/$id/payments", ['kind' => 'payment', 'amount' => 3300, 'method' => 'baridimob'])->assertCreated();
        $this->setDelivery($id, 'delivered')->assertOk()->assertJsonPath('order.paidAmount', 3300)->assertJsonCount(1, 'order.payments')
            ->assertJsonPath('order.payments.0.automatic', false);
    }

    public function test_la_ligne_automatique_ne_se_supprime_pas_a_la_main(): void
    {
        $id = $this->placedOrder();
        $paymentId = $this->setDelivery($id, 'delivered')->json('order.payments.0.id');
        $this->withHeaders(['Authorization' => 'Bearer '.$this->admin()])->deleteJson("/api/v1/admin/book-order-payments/$paymentId")->assertStatus(422);
        $this->assertDatabaseHas('book_order_payments', ['id' => $paymentId]);
    }

    public function test_une_ligne_incomplete_n_a_jamais_de_ligne_automatique(): void
    {
        $this->book();
        $this->draft()->assertOk();
        $order = BookOrder::firstOrFail();
        // Même forcée en « livrée » hors API, la synchronisation ne l'encaisse pas.
        $order->update(['delivery_status' => 'delivered']);
        DeliveryPayment::sync($order);
        $this->assertSame(0, $order->payments()->count());
    }

    public function test_le_rattrapage_encaisse_les_commandes_deja_livrees(): void
    {
        $book = $this->book();
        $make = fn (string $ref, ?string $delivery, string $kind = 'order') => BookOrder::create([
            'reference' => $ref, 'kind' => $kind, 'book_id' => $book->id, 'customer_name' => 'N', 'phone' => '0555000000',
            'wilaya' => '16 الجزائر', 'commune' => 'x', 'quantity' => 1, 'unit_price' => 1000, 'delivery_fee' => 300,
            'call_status' => 'confirmed', 'delivery_status' => $delivery,
        ]);
        $unpaid = $make('BK-A', 'delivered');
        $partial = $make('BK-B', 'delivered');
        $partial->payments()->create(['kind' => 'payment', 'amount' => 500, 'method' => 'ccp', 'received_at' => now()]);
        $paid = $make('BK-C', 'delivered');
        $paid->payments()->create(['kind' => 'payment', 'amount' => 1300, 'method' => 'ccp', 'received_at' => now()]);
        $transit = $make('BK-D', 'in_transit');

        $migration = require database_path('migrations/2026_11_29_000001_add_automatic_to_book_order_payments.php');
        $migration->backfill();
        $migration->backfill(); // rejouable

        $this->assertSame([1300], $unpaid->payments()->where('automatic', true)->pluck('amount')->all());
        $this->assertSame([800], $partial->payments()->where('automatic', true)->pluck('amount')->all());
        $this->assertSame(0, $paid->payments()->where('automatic', true)->count());
        $this->assertSame(0, $transit->payments()->count());
        $this->assertSame('paid', $partial->fresh()->paymentStatus());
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

    // ── Numéros courts A-001… (2026-11-29) ─────────────────────────────────

    public function test_les_commandes_ont_des_numeros_qui_se_suivent_et_ne_reviennent_jamais(): void
    {
        $this->book();
        $h = ['Authorization' => 'Bearer '.$this->admin()];
        $first = $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload())->assertCreated()->json('reference');
        $second = $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['phone' => '0666123456']))->assertCreated()->json('reference');
        $this->assertSame(['A-001', 'A-002'], [$first, $second]);

        // Une ligne incomplète ne consomme pas de numéro…
        $this->postJson('/api/v1/books/smart-protocol/orders/draft', ['draftToken' => self::TOKEN, 'phone' => '0777123456'])->assertOk();
        $draft = BookOrder::incomplete()->firstOrFail();
        $this->assertTrue(OrderNumber::isProvisional($draft->reference));

        // …un numéro supprimé n'est jamais redonné…
        $id = BookOrder::where('reference', 'A-002')->value('id');
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/$id/status", ['callStatus' => 'cancelled'])->assertOk();
        $this->withHeaders($h)->deleteJson("/api/v1/admin/book-orders/$id")->assertOk();

        // …et la ligne incomplète prend le SUIVANT quand l'administration la complète.
        $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/{$draft->id}", ['customerName' => 'Nadia', 'wilaya' => 'الجزائر - Alger', 'commune' => 'Hydra'])
            ->assertOk()->assertJsonPath('order.kind', 'order')->assertJsonPath('order.reference', 'A-003');
        $this->assertSame('A-004', $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['phone' => '0555999999']))->json('reference'));
    }

    public function test_la_renumerotation_garde_l_ancien_numero_et_reprend_le_compteur(): void
    {
        $book = $this->book();
        $make = fn (string $ref, string $kind, string $at) => tap(BookOrder::create([
            'reference' => $ref, 'kind' => $kind, 'book_id' => $book->id, 'customer_name' => 'N', 'phone' => '0555000000',
            'wilaya' => '16 الجزائر', 'commune' => 'x', 'quantity' => 1, 'unit_price' => 1400, 'call_status' => 'new',
        ]), fn (BookOrder $o) => $o->forceFill(['created_at' => $at])->save());
        $third = $make('BK-261120-CCCC', 'order', '2026-11-20 10:00:00');
        $first = $make('BK-261101-AAAA', 'order', '2026-11-01 10:00:00');
        $second = $make('BK-261110-BBBB', 'order', '2026-11-10 10:00:00');
        $draft = $make('BK-261115-DDDD', 'incomplete', '2026-11-15 10:00:00');
        DB::table('book_order_counters')->delete();

        $migration = require database_path('migrations/2026_11_29_000002_short_book_order_numbers.php');
        $migration->renumber();
        $migration->renumber(); // un second passage ne change rien

        $this->assertSame(['A-001', 'BK-261101-AAAA'], [$first->fresh()->reference, $first->fresh()->legacy_reference]);
        $this->assertSame('A-002', $second->fresh()->reference);
        $this->assertSame(['A-003', 'BK-261120-CCCC'], [$third->fresh()->reference, $third->fresh()->legacy_reference]);
        $this->assertSame('DRAFT-'.$draft->id, $draft->fresh()->reference);
        $this->assertSame(3, (int) DB::table('book_order_counters')->where('name', 'order')->value('value'));

        // La commande suivante prend A-004 ; l'ancien numéro reste trouvable.
        $this->assertSame('A-004', $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload())->json('reference'));
        $h = ['Authorization' => 'Bearer '.$this->admin()];
        $this->withHeaders($h)->getJson('/api/v1/admin/book-orders?search=BK-261110')->assertJsonPath('total', 1)
            ->assertJsonPath('orders.0.reference', 'A-002')->assertJsonPath('orders.0.legacyReference', 'BK-261110-BBBB');
        $this->withHeaders($h)->getJson('/api/v1/admin/book-orders?search=A-003')->assertJsonPath('total', 1);
    }

    // ── « منذ آخر زيارة » (2026-11-29) ──────────────────────────────────────

    public function test_ce_qui_est_arrive_depuis_la_derniere_visite_se_compte_par_compte(): void
    {
        $this->book();
        $manager = User::factory()->create(['role' => User::ROLE_BOOK_MANAGER]);
        $h = ['Authorization' => 'Bearer '.$manager->createToken('m')->plainTextToken];

        $this->withHeaders($h)->postJson('/api/v1/admin/book-alerts/seen', ['topic' => 'book_order'])->assertOk();
        $this->withHeaders($h)->postJson('/api/v1/admin/book-alerts/seen', ['topic' => 'incomplete'])->assertOk();
        $this->withHeaders($h)->postJson('/api/v1/admin/book-alerts/seen', ['topic' => 'nope'])->assertStatus(422);

        // Le compte était déconnecté : deux commandes, une ligne incomplète, un message arrivent.
        $this->travel(1)->minutes();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload())->assertCreated();
        $this->postJson('/api/v1/books/smart-protocol/orders', $this->orderPayload(['phone' => '0666123456']))->assertCreated();
        $this->draft(['phone' => '0777123456'])->assertOk();
        $this->postJson('/api/v1/books/messages', [
            'fullName' => 'Nadia', 'email' => 'n@example.com', 'role' => 'teacher', 'subject' => 'general',
            'message' => 'Une question sur le livre, merci.', 'consent' => true,
        ])->assertCreated();

        $this->app['auth']->forgetGuards();
        $this->withHeaders($h)->getJson('/api/v1/admin/book-alerts')->assertOk()
            ->assertJsonPath('counts.book_order', 2)->assertJsonPath('counts.incomplete', 1)->assertJsonPath('counts.book_message', 1);

        // Il ouvre la liste : vu. Un AUTRE compte garde ses propres nouveautés.
        $this->travel(1)->minutes();
        $previous = $this->withHeaders($h)->postJson('/api/v1/admin/book-alerts/seen', ['topic' => 'book_order'])->assertOk()->json('previous');
        $this->assertNotNull($previous);
        $this->withHeaders($h)->getJson('/api/v1/admin/book-alerts')->assertJsonPath('counts.book_order', 0)->assertJsonPath('counts.incomplete', 1);
        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Authorization' => 'Bearer '.$this->admin()])->getJson('/api/v1/admin/book-alerts')->assertJsonPath('counts.book_order', 2);
    }
}
