<?php

namespace Tests\Feature;

use App\Domain\Books\Carrier\CarrierParcels;
use App\Domain\Books\Carrier\CarrierStatus;
use App\Domain\Books\DeliveryFees;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\BookOrderEvent;
use App\Models\CarrierFeeChange;
use App\Models\CarrierWilaya;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Factory;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\Support\CarrierPlacesFixtures;
use Tests\TestCase;

/** Le colis d'une commande chez le transporteur (E-com Delivery) — l'API du transporteur est simulée. */
class BookCarrierTest extends TestCase
{
    use CarrierPlacesFixtures, RefreshDatabase;

    private const API = 'https://ecom-dz.com/api_v2';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedCarrierPlaces();
        config(['services.ecom_delivery.key' => 'KEY', 'services.ecom_delivery.token' => 'TOKEN', 'services.ecom_delivery.base_url' => self::API]);
        Cache::flush();
        Http::preventStrayRequests();
    }

    private function admin(): string
    {
        return User::factory()->create(['role' => User::ROLE_ADMIN])->createToken('t')->plainTextToken;
    }

    private function order(array $over = []): BookOrder
    {
        $book = Book::firstOrCreate(['slug' => 'smart-protocol'], ['title' => 'SMART', 'price' => 1400, 'status' => 'published']);

        return BookOrder::create($over + [
            'reference' => 'A-001', 'book_id' => $book->id, 'customer_name' => 'Samir Benali', 'phone' => '0555123456',
            'wilaya' => 'Alger', 'wilaya_id' => 16, 'commune' => 'Bab Ezzouar', 'quantity' => 2, 'unit_price' => 1400,
            'delivery_fee' => 500, 'delivery_mode' => 'home', 'call_status' => 'confirmed',
        ]);
    }

    private function created(string $tracking = 'ECBGB031'): array
    {
        return ['total' => 1, 'crees' => 1, 'echecs' => 0, 'resultats' => [['index' => 0, 'ok' => true, 'tracking' => $tracking, 'id_colis' => 1, 'tarif_si_livrer' => 500, 'tarif_si_annuler' => 0, 'erreur' => null]]];
    }

    private function parcelStatus(string $tracking, int $situationId, string $situation, int $stateId, string $state): array
    {
        return ['trackings' => [['tracking' => $tracking, 'trouve' => true, 'id_situation' => $situationId, 'situation' => $situation, 'id_etat_logistique' => $stateId, 'etat_logistique' => $state]], 'id_externes' => []];
    }

    public function test_les_options_donnent_les_communes_et_les_bureaux_du_transporteur(): void
    {
        // La copie est là : rien n'est demandé au transporteur pour ouvrir la fenêtre d'envoi.
        Http::fake();
        $order = $this->order();

        $this->withToken($this->admin())->getJson("/api/v1/admin/book-orders/{$order->id}/carrier")->assertOk()
            ->assertJsonPath('configured', true)->assertJsonPath('wilayaId', 16)
            ->assertJsonPath('communes.0.name', 'Bab Ezzouar')->assertJsonPath('communes.2.deliverable', false)
            ->assertJsonPath('stopdesks.0.code', '16B')->assertJsonPath('article', 'SMART')->assertJsonPath('total', 3300);
        Http::assertNothingSent();
    }

    public function test_la_copie_des_lieux_vient_de_l_api_du_transporteur(): void
    {
        CarrierWilaya::query()->delete();
        Http::fake([
            self::API.'/wilayas' => Http::response([
                ['id' => 16, 'libelle' => 'Alger', 'domicile' => true, 'stopdesk' => true],
                ['id' => 50, 'libelle' => 'Bordj Badji Mokhtar', 'domicile' => false, 'stopdesk' => false],
            ]),
            self::API.'/tarifs' => Http::response(['wilayas' => [
                ['wilaya' => 16, 'domicile' => 500, 'stopdesk' => 300, 'annuler' => 0], ['wilaya' => 50, 'domicile' => 0, 'stopdesk' => 0, 'annuler' => 0],
            ]]),
            self::API.'/communes*' => Http::response([['id' => 2, 'id_wilaya' => 16, 'commune' => 'Hydra', 'livrable' => true], ['id' => 1, 'id_wilaya' => 16, 'commune' => 'Alger Centre', 'livrable' => false]]),
            self::API.'/stopdesks*' => Http::response([
                ['id' => 125, 'id_wilaya' => 16, 'nom_bureau' => 'Alger - Bab Ezzouar', 'code_stopdesk' => '16B', 'adresse' => 'Devant la clinique', 'adresse_maps' => 'https://maps.app.goo.gl/x', 'tel_contact' => '0560', 'commune' => 'Bab Ezzouar'],
                ['id' => 202, 'id_wilaya' => 16, 'nom_bureau' => 'Alger - Draria', 'code_stopdesk' => '16L', 'adresse' => 'Draria Boudjemaa', 'adresse_maps' => null, 'tel_contact' => '0561', 'commune' => 'Draria'],
            ]),
        ]);
        // Une commande ancienne, au libellé de l'ancienne liste : elle prend le nom du transporteur.
        $order = $this->order(['wilaya' => 'الجزائر - Alger']);

        // Le formulaire public remplit la copie au premier besoin, avec nos identifiants.
        $this->getJson('/api/v1/books/wilayas')->assertOk()->assertJsonCount(2, 'wilayas')
            ->assertJsonPath('wilayas.0', ['id' => 16, 'name' => 'Alger', 'home' => true, 'desk' => true, 'delivery' => ['home' => 500, 'desk' => 300]])
            ->assertJsonPath('wilayas.1.delivery', ['home' => null, 'desk' => null]);
        Http::assertSent(fn (Request $r) => $r->hasHeader('X-API-Key', 'KEY') && $r->hasHeader('X-API-Token', 'TOKEN'));
        $this->assertSame('Alger', $order->fresh()->wilaya);

        $this->getJson('/api/v1/books/wilayas/16/places')->assertOk()
            ->assertJsonPath('communes.0', ['name' => 'Alger Centre', 'deliverable' => false])
            ->assertJsonPath('stopdesks.0.map', 'https://maps.app.goo.gl/x')
            // Sans lien du transporteur : la recherche Google Maps de l'adresse.
            ->assertJsonPath('stopdesks.1.map', 'https://www.google.com/maps/search/?api=1&query='.rawurlencode('Draria Boudjemaa, Draria, Alger, Algérie'));

        // Une seconde lecture ne redemande rien.
        $sent = count(Http::recorded());
        $this->getJson('/api/v1/books/wilayas')->assertOk();
        $this->getJson('/api/v1/books/wilayas/16/places')->assertOk();
        $this->assertCount($sent, Http::recorded());
    }

    public function test_un_prix_qui_change_chez_le_transporteur_est_annonce(): void
    {
        $tariff = fn (int $home) => ['wilayas' => [['wilaya' => 16, 'domicile' => $home, 'stopdesk' => 300, 'annuler' => 0]]];
        Http::fake([
            self::API.'/wilayas' => Http::response([['id' => 16, 'libelle' => 'Alger', 'domicile' => true, 'stopdesk' => true]]),
            self::API.'/tarifs' => Http::sequence()->push($tariff(500))->push($tariff(600)),
        ]);
        $token = $this->admin();

        // Relu sans changement : rien à annoncer.
        $this->withToken($token)->postJson('/api/v1/admin/book-delivery-fees/refresh')->assertOk()->assertJsonCount(0, 'changes')
            ->assertJsonPath('wilayas.1.name', 'Alger')->assertJsonPath('wilayas.1.delivery', ['home' => 500, 'desk' => 300]);

        // Le domicile d'Alger passe de 500 à 600 : noté, annoncé à la liste des commandes, et APPLIQUÉ.
        $this->withToken($token)->postJson('/api/v1/admin/book-delivery-fees/refresh')->assertOk()->assertJsonCount(1, 'changes')
            ->assertJsonPath('changes.0.wilaya', 'Alger')->assertJsonPath('changes.0.mode', 'home')
            ->assertJsonPath('changes.0.oldFee', 500)->assertJsonPath('changes.0.newFee', 600)->assertJsonPath('changes.0.seen', false);
        $this->assertSame(600, DeliveryFees::fee(16, 'home'));
        $this->withToken($token)->postJson('/api/v1/admin/book-orders/carrier/sync')->assertOk()->assertJsonPath('feeChanges', 1);

        // « J'ai vu » : l'alerte s'éteint, la ligne reste dans l'historique.
        $this->withToken($token)->postJson('/api/v1/admin/book-delivery-fees/seen')->assertOk()->assertJsonPath('changes.0.seen', true);
        $this->withToken($token)->getJson('/api/v1/admin/book-delivery-fees')->assertOk()->assertJsonCount(1, 'changes');
        $this->assertSame(0, CarrierFeeChange::whereNull('seen_at')->count());
    }

    public function test_sans_cles_la_fonction_est_desactivee(): void
    {
        config(['services.ecom_delivery.key' => null]);
        $order = $this->order();
        $token = $this->admin();

        $this->withToken($token)->getJson("/api/v1/admin/book-orders/{$order->id}/carrier")->assertOk()->assertJsonPath('configured', false);
        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier", ['stopdesk' => false, 'commune' => 'Bab Ezzouar', 'article' => 'SMART'])->assertStatus(422)->assertJsonValidationErrors('carrier');
        $this->withToken($token)->postJson('/api/v1/admin/book-orders/carrier/sync')->assertOk()->assertJsonPath('changed', null);
    }

    public function test_l_envoi_cree_le_colis_avec_le_total_de_la_commande_et_la_passe_confirmee_et_expediee(): void
    {
        Http::fake([self::API.'/colis' => Http::response($this->created(), 201)]);
        $order = $this->order();

        $this->withToken($this->admin())->postJson("/api/v1/admin/book-orders/{$order->id}/carrier", [
            'stopdesk' => false, 'commune' => 'Bab Ezzouar', 'address' => 'Cité 5 juillet', 'article' => 'SMART', 'note' => 'Fragile',
        ])->assertOk()
            ->assertJsonPath('order.carrier.tracking', 'ECBGB031')->assertJsonPath('order.carrier.ready', false)
            ->assertJsonPath('order.callStatus', 'confirmed')->assertJsonPath('order.deliveryStatus', 'shipped');

        Http::assertSent(function (Request $r) {
            $parcel = $r->data()[0] ?? [];

            return $r->method() === 'POST' && $parcel['nom_complet'] === 'Samir Benali' && $parcel['mobile_1'] === '0555123456'
                && $parcel['id_wilaya'] === 16 && $parcel['commune'] === 'Bab Ezzouar' && $parcel['stopdesk'] === 0
                && $parcel['total'] === 3300 && $parcel['quantite'] === 2 && $parcel['id_externe'] === 'A-001'
                && $parcel['confirmee'] === 0 && ! array_key_exists('code_stopdesk', $parcel);
        });
        $this->assertSame(['carrier_sent', 'delivery_status'], BookOrderEvent::orderBy('id')->pluck('type')->all());
    }

    public function test_au_bureau_le_code_du_bureau_part_et_le_mode_et_le_frais_de_la_commande_suivent(): void
    {
        Http::fake([self::API.'/colis' => Http::response($this->created(), 201), self::API.'/communes*' => Http::response([], 200), self::API.'/stopdesks*' => Http::response([], 200)]);
        $order = $this->order();
        $desk = DeliveryFees::fee(16, 'desk');
        $this->assertNotSame(500, $desk);

        // L'écran d'envoi connaît le montant de CHAQUE mode avant d'envoyer.
        $this->withToken($this->admin())->getJson("/api/v1/admin/book-orders/{$order->id}/carrier")
            ->assertOk()->assertJsonPath('totals.home', 2800 + 500)->assertJsonPath('totals.desk', 2800 + $desk);

        // Commande « domicile » envoyée « au bureau » : le frais suit le tarif du bureau, et le
        // transporteur ramasse le NOUVEAU total — jamais l'ancien.
        $this->postJson("/api/v1/admin/book-orders/{$order->id}/carrier", ['stopdesk' => true, 'stopdeskCode' => '16B', 'article' => 'SMART', 'ready' => true])
            ->assertOk()->assertJsonPath('order.deliveryMode', 'desk')->assertJsonPath('order.carrier.ready', true)
            ->assertJsonPath('order.deliveryFee', $desk)->assertJsonPath('order.total', 2800 + $desk);
        Http::assertSent(fn (Request $r) => $r->method() !== 'POST' || (($r->data()[0]['code_stopdesk'] ?? null) === '16B' && $r->data()[0]['stopdesk'] === 1
            && $r->data()[0]['total'] === 2800 + $desk && $r->data()[0]['confirmee'] === 1 && ! array_key_exists('commune', $r->data()[0])));
        $this->assertDatabaseHas('book_order_events', ['book_order_id' => $order->id, 'type' => 'delivery_mode', 'from_value' => 'home', 'to_value' => 'desk']);
        $this->assertDatabaseHas('book_order_events', ['book_order_id' => $order->id, 'type' => 'delivery_fee', 'from_value' => '500', 'to_value' => (string) $desk]);
    }

    public function test_un_envoi_refuse_ne_change_ni_le_mode_ni_le_frais(): void
    {
        Http::fake([self::API.'/colis' => Http::response(['total' => 1, 'crees' => 0, 'echecs' => 1, 'resultats' => [['index' => 0, 'ok' => false, 'tracking' => null, 'erreur' => 'bureau inconnu']]], 201)]);
        $order = $this->order();

        $this->withToken($this->admin())->postJson("/api/v1/admin/book-orders/{$order->id}/carrier", ['stopdesk' => true, 'stopdeskCode' => 'ZZ', 'article' => 'SMART'])->assertStatus(422);
        $order->refresh();
        $this->assertSame('home', $order->delivery_mode);
        $this->assertSame(500, $order->delivery_fee);
        $this->assertDatabaseMissing('book_order_events', ['book_order_id' => $order->id, 'type' => 'delivery_fee']);
    }

    public function test_un_refus_de_ligne_en_201_revient_avec_le_motif_du_transporteur_et_rien_ne_change(): void
    {
        Http::fake([self::API.'/colis' => Http::response(['total' => 1, 'crees' => 0, 'echecs' => 1, 'resultats' => [['index' => 0, 'ok' => false, 'tracking' => null, 'erreur' => 'commune introuvable dans la wilaya 16 (commune=zzz)']]], 201)]);
        $order = $this->order();

        $res = $this->withToken($this->admin())->postJson("/api/v1/admin/book-orders/{$order->id}/carrier", ['stopdesk' => false, 'commune' => 'zzz', 'article' => 'SMART'])->assertStatus(422);
        $this->assertStringContainsString('commune introuvable', $res->json('message'));
        $order->refresh();
        $this->assertNull($order->carrier_tracking);
        $this->assertSame('confirmed', $order->call_status);
        $this->assertNull($order->delivery_status);
    }

    public function test_l_appel_est_a_nous_seuls_une_commande_non_confirmee_ne_part_pas(): void
    {
        Http::fake();
        $order = $this->order(['call_status' => 'new']);

        $this->withToken($this->admin())->postJson("/api/v1/admin/book-orders/{$order->id}/carrier", ['stopdesk' => false, 'commune' => 'Bab Ezzouar', 'article' => 'SMART'])->assertStatus(422);
        Http::assertNothingSent();
        $this->assertSame('new', $order->fresh()->call_status);
    }

    public function test_une_commande_n_a_qu_un_colis_et_une_ligne_incomplete_ne_part_pas(): void
    {
        Http::fake();
        $token = $this->admin();
        $sent = $this->order(['carrier_tracking' => 'EC1']);
        $draft = $this->order(['reference' => 'DRAFT-1', 'kind' => 'incomplete']);
        $body = ['stopdesk' => false, 'commune' => 'Bab Ezzouar', 'article' => 'SMART'];

        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$sent->id}/carrier", $body)->assertStatus(422);
        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$draft->id}/carrier", $body)->assertStatus(422);
        Http::assertNothingSent();
    }

    public function test_une_reponse_perdue_ne_cree_pas_de_doublon_le_colis_existant_est_repris(): void
    {
        $order = $this->order();
        $token = $this->admin();
        $body = ['stopdesk' => false, 'commune' => 'Bab Ezzouar', 'article' => 'SMART'];

        Http::fake([self::API.'/colis' => fn () => throw new ConnectionException('timeout')]);
        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier", $body)->assertStatus(422);
        $this->assertNull($order->fresh()->carrier_tracking);

        // Le transporteur avait bien créé le colis : le second clic le retrouve par notre numéro.
        Http::swap(new Factory);
        Http::preventStrayRequests();
        Http::fake([self::API.'/colis/statuts' => Http::response(['trackings' => [], 'id_externes' => [['id_externe' => 'A-001', 'trouve' => true, 'colis' => [['tracking' => 'ECLOST1', 'id_externe' => 'A-001']]]]])]);
        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier", $body)->assertOk()->assertJsonPath('order.carrier.tracking', 'ECLOST1');
        Http::assertNotSent(fn (Request $r) => str_ends_with($r->url(), '/colis'));
    }

    public function test_la_lecture_met_a_jour_l_etat_du_colis_et_livree_encaisse_toute_seule(): void
    {
        $order = $this->order(['carrier_tracking' => 'EC1', 'carrier_sent_at' => now(), 'delivery_status' => 'shipped', 'call_status' => 'confirmed']);
        $token = $this->admin();

        Http::fake([self::API.'/colis/statuts' => Http::sequence()
            ->push($this->parcelStatus('EC1', 26, 'Sortir en livraison', 5, 'En livraison'))
            ->push($this->parcelStatus('EC1', 7, 'Livrée', 9, 'Livrée'))]);

        $this->withToken($token)->postJson('/api/v1/admin/book-orders/carrier/sync')->assertOk()->assertJsonPath('changed', 1);
        $this->assertSame('in_transit', $order->fresh()->delivery_status);
        $this->assertSame('Sortir en livraison', $order->fresh()->carrier_situation);
        // Une seconde lecture trop rapprochée ne rappelle pas le transporteur.
        $this->withToken($token)->postJson('/api/v1/admin/book-orders/carrier/sync')->assertOk()->assertJsonPath('changed', null);

        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier/sync")->assertOk()
            ->assertJsonPath('order.deliveryStatus', 'delivered')->assertJsonPath('order.carrier.status', 'Livrée')
            ->assertJsonPath('order.paidAmount', 3300)->assertJsonPath('order.paymentStatus', 'paid');
    }

    public function test_une_correction_a_la_main_n_est_pas_ecrasee_tant_que_le_transporteur_ne_change_pas(): void
    {
        $order = $this->order(['carrier_tracking' => 'EC1', 'carrier_sent_at' => now(), 'delivery_status' => 'shipped']);
        Http::fake([self::API.'/colis/statuts' => Http::response($this->parcelStatus('EC1', 1, 'EnCours', 3, 'Au Bureau'))]);
        $parcels = app(CarrierParcels::class);

        $this->assertTrue($parcels->refresh($order));
        $order->update(['delivery_status' => 'in_transit']);
        $this->assertFalse($parcels->refresh($order->fresh()));
        $this->assertSame('in_transit', $order->fresh()->delivery_status);
    }

    public function test_pret_a_expedier_puis_la_suppression_refusee_par_le_transporteur(): void
    {
        $order = $this->order(['carrier_tracking' => 'EC1', 'carrier_sent_at' => now(), 'delivery_status' => 'shipped']);
        $token = $this->admin();
        Http::fake([
            self::API.'/colis/confirmer' => Http::response(['total' => 1, 'confirmes' => 1, 'echecs' => 0, 'resultats' => [['tracking' => 'EC1', 'ok' => true, 'erreur' => null]]]),
            self::API.'/colis/EC1' => Http::response(['error' => ['code' => 'non_supprimable', 'message' => 'x']], 409),
        ]);

        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier/ready")->assertOk()->assertJsonPath('order.carrier.ready', true);
        $this->withToken($token)->deleteJson("/api/v1/admin/book-orders/{$order->id}/carrier")->assertStatus(422);
        $this->assertSame('EC1', $order->fresh()->carrier_tracking);
    }

    public function test_supprimer_le_colis_rend_la_commande_non_expediee(): void
    {
        $order = $this->order(['carrier_tracking' => 'EC1', 'carrier_sent_at' => now(), 'delivery_status' => 'shipped']);
        Http::fake([self::API.'/colis/EC1' => Http::response(['tracking' => 'EC1', 'ok' => true])]);

        $this->withToken($this->admin())->deleteJson("/api/v1/admin/book-orders/{$order->id}/carrier")->assertOk()
            ->assertJsonPath('order.carrier', null)->assertJsonPath('order.deliveryStatus', null);
    }

    public function test_un_colis_cree_sur_le_site_du_transporteur_se_rattache_par_son_numero(): void
    {
        $order = $this->order(['delivery_status' => 'shipped', 'call_status' => 'confirmed']);
        $other = $this->order(['reference' => 'A-002', 'carrier_tracking' => 'ECTAKEN']);
        $token = $this->admin();
        Http::fake([self::API.'/colis/statuts' => Http::sequence()
            ->push(['trackings' => [['tracking' => 'ECNOPE', 'trouve' => false]], 'id_externes' => []])
            ->push($this->parcelStatus('EC777', 7, 'Livrée', 9, 'Livrée'))]);

        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier/link", ['tracking' => 'ECTAKEN'])->assertStatus(422);
        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier/link", ['tracking' => 'ecnope'])->assertStatus(422);
        $this->assertNull($order->fresh()->carrier_tracking);

        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier/link", ['tracking' => ' ec777 '])->assertOk()
            ->assertJsonPath('order.carrier.tracking', 'EC777')->assertJsonPath('order.carrier.ready', true)
            ->assertJsonPath('order.deliveryStatus', 'delivered')->assertJsonPath('order.paymentStatus', 'paid');
        $this->assertSame('ECTAKEN', $other->fresh()->carrier_tracking);
    }

    public function test_le_classement_des_situations(): void
    {
        $this->assertSame('shipped', CarrierStatus::deliveryStatus(1, 1));
        $this->assertSame('shipped', CarrierStatus::deliveryStatus(1, 3));
        $this->assertSame('in_transit', CarrierStatus::deliveryStatus(1, 5));
        $this->assertSame('in_transit', CarrierStatus::deliveryStatus(3, 3));
        $this->assertSame('delivered', CarrierStatus::deliveryStatus(14, null));
        $this->assertSame('returned', CarrierStatus::deliveryStatus(6, 3));
        $this->assertSame('returned', CarrierStatus::deliveryStatus(24, null));
    }

    public function test_un_eleve_n_atteint_pas_le_transporteur(): void
    {
        $order = $this->order();
        $token = User::factory()->create(['role' => 'student'])->createToken('t')->plainTextToken;
        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier", [])->assertForbidden();
        $this->withToken($token)->getJson('/api/v1/admin/book-delivery-fees')->assertForbidden();
        $this->withToken($token)->postJson('/api/v1/admin/book-delivery-fees/refresh')->assertForbidden();
    }
}
