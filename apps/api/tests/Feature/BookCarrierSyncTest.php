<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\BookOrder;
use App\Models\BookOrderClaim;
use App\Models\BookOrderEvent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\Support\CarrierPlacesFixtures;
use Tests\TestCase;

/**
 * Une commande corrigée APRÈS l'envoi de son colis (BOOKS_STORE.md §2decies) : le colis en préparation est
 * modifié chez le transporteur, le colis « prêt à expédier » est réclamé. L'API du transporteur est simulée.
 */
class BookCarrierSyncTest extends TestCase
{
    use CarrierPlacesFixtures, RefreshDatabase;

    private const API = 'https://ecom-dz.com/api_v2';

    private const REASONS = [
        ['id' => 3, 'libelle' => 'Montant incorrect', 'type_champ' => 'montant', 'libelle_champ' => 'Montant réel'],
        ['id' => 5, 'libelle' => 'Changement de livraison', 'type_champ' => 'livraison', 'libelle_champ' => 'Livraison'],
        ['id' => 6, 'libelle' => 'Téléphone erroné', 'type_champ' => 'telephone', 'libelle_champ' => 'Téléphone'],
    ];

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

    /** Une commande à domicile (Alger, 2 × 1400 + 500) DÉJÀ envoyée : le colis ECBGB031 est chez le transporteur. */
    private function sent(string $token, bool $ready = false): BookOrder
    {
        $book = Book::firstOrCreate(['slug' => 'smart-protocol'], ['title' => 'SMART', 'price' => 1400, 'status' => 'published']);
        $order = BookOrder::create([
            'reference' => 'A-001', 'book_id' => $book->id, 'customer_name' => 'Samir Benali', 'phone' => '0555123456',
            'wilaya' => 'Alger', 'wilaya_id' => 16, 'commune' => 'Bab Ezzouar', 'address' => 'Cité 5 juillet', 'quantity' => 2, 'unit_price' => 1400,
            'delivery_fee' => 500, 'delivery_mode' => 'home', 'call_status' => 'confirmed',
        ]);
        Http::fake([self::API.'/colis' => Http::response(['resultats' => [['index' => 0, 'ok' => true, 'tracking' => 'ECBGB031']]], 201)]);
        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier", [
            'stopdesk' => false, 'commune' => 'Bab Ezzouar', 'address' => 'Cité 5 juillet', 'phone2' => '0660000000', 'article' => 'SMART', 'note' => 'Fragile', 'ready' => $ready,
        ])->assertOk()->assertJsonPath('order.carrier.sync.pending', []);

        return $order->fresh();
    }

    private function claimRow(int $id, int $situation = 0, string $label = 'En instance'): array
    {
        return ['id' => $id, 'reference' => 'TK-'.$id, 'situation' => $situation, 'situation_libelle' => $label, 'remarque_admin' => ''];
    }

    public function test_un_colis_en_preparation_est_modifie_chez_le_transporteur_avec_le_meme_numero(): void
    {
        $token = $this->admin();
        $order = $this->sent($token);
        Http::fake([self::API.'/colis/ECBGB031' => Http::response(['tracking' => 'ECBGB031', 'ok' => true, 'tarif_si_livrer' => 300, 'erreur' => null])]);

        // Le client rappelle : au bureau. Le frais suit le tarif (300), et le colis suit la commande.
        $this->withToken($token)->patchJson("/api/v1/admin/book-orders/{$order->id}", ['deliveryMode' => 'desk', 'stopdeskCode' => '16B'])->assertOk()
            ->assertJsonPath('carrierSync', 'updated')->assertJsonPath('order.total', 3100)
            ->assertJsonPath('order.carrier.tracking', 'ECBGB031')->assertJsonPath('order.carrier.sync.pending', [])->assertJsonPath('order.carrier.sync.error', null);

        Http::assertSent(function (Request $r) {
            $p = $r->data();

            // Tout le colis est redit : ce qui a changé, et ce qui n'est écrit que chez lui (second téléphone, note).
            return $r->method() === 'PUT' && $r->url() === self::API.'/colis/ECBGB031' && $p['stopdesk'] === 1 && $p['code_stopdesk'] === '16B'
                && $p['total'] === 3100 && $p['id_wilaya'] === 16 && $p['mobile_2'] === '0660000000' && $p['note_fournisseur'] === 'Fragile'
                && $p['article'] === 'SMART' && ! array_key_exists('commune', $p) && ! array_key_exists('id_externe', $p) && ! array_key_exists('confirmee', $p);
        });
        $this->assertSame(1, BookOrderEvent::where('type', 'carrier_updated')->count());

        // Une correction qui ne touche pas le colis (la note interne) ne dérange pas le transporteur.
        $calls = count(Http::recorded());
        $this->withToken($token)->patchJson("/api/v1/admin/book-orders/{$order->id}", ['adminNote' => 'rappeler lundi'])->assertOk()->assertJsonPath('carrierSync', 'none');
        $this->assertCount($calls, Http::recorded());
    }

    public function test_un_refus_du_transporteur_garde_la_commande_et_se_montre_puis_se_corrige_a_la_main(): void
    {
        $token = $this->admin();
        $order = $this->sent($token);
        Http::fake([self::API.'/colis/ECBGB031' => Http::response(['error' => ['code' => 'total_insuffisant', 'message' => 'total minimum 400 DA pour cette wilaya']], 422)]);

        // L'enregistrement tient ; l'écart et le motif du transporteur sont sur la commande.
        $this->withToken($token)->patchJson("/api/v1/admin/book-orders/{$order->id}", ['customerName' => 'Samir Benali fils'])->assertOk()
            ->assertJsonPath('carrierSync', 'failed')->assertJsonPath('order.customerName', 'Samir Benali fils')
            ->assertJsonPath('order.carrier.sync.pending', ['name'])->assertJsonPath('order.carrier.sync.covered', [])
            ->assertJsonPath('order.carrier.sync.error', 'Le transporteur refuse : total minimum 400 DA pour cette wilaya');
        $this->withToken($token)->getJson('/api/v1/admin/book-orders')->assertOk()->assertJsonPath('orders.0.carrier.sync.pending', ['name']);

        // Corrigé sur le site du transporteur : « صُحِّح يدويًا ».
        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier/acknowledge")->assertOk()
            ->assertJsonPath('order.carrier.sync.pending', [])->assertJsonPath('order.carrier.sync.error', null);
    }

    public function test_un_colis_pret_a_expedier_ouvre_des_reclamations_et_traite_met_d_accord(): void
    {
        $token = $this->admin();
        $order = $this->sent($token, true);
        Http::fake([
            self::API.'/reclamations/motifs' => Http::response(self::REASONS),
            self::API.'/stopdesks*' => Http::response([['id' => 125, 'id_wilaya' => 16, 'nom_bureau' => 'Bab Ezzouar', 'code_stopdesk' => '16B', 'commune' => 'Bab Ezzouar']]),
            self::API.'/reclamations' => Http::sequence()->push($this->claimRow(811), 201)->push($this->claimRow(812), 201),
            self::API.'/reclamations?*' => Http::response(['total' => 2, 'items' => [$this->claimRow(811, 2, 'Traité'), ['remarque_admin' => 'Montant déjà encaissé'] + $this->claimRow(812, 3, 'Refusée')]]),
            self::API.'/colis/statuts' => Http::response(['trackings' => [], 'id_externes' => []]),
        ]);

        // Au bureau, dans la même wilaya : livraison ET montant sont demandés ; aucun PUT (le colis est prêt).
        $this->withToken($token)->patchJson("/api/v1/admin/book-orders/{$order->id}", ['deliveryMode' => 'desk', 'stopdeskCode' => '16B'])->assertOk()
            ->assertJsonPath('carrierSync', 'claimed')->assertJsonCount(2, 'order.carrier.sync.claims')
            ->assertJsonPath('order.carrier.sync.covered', ['mode', 'commune', 'address', 'total']);
        Http::assertNotSent(fn (Request $r) => $r->method() === 'PUT');
        Http::assertSent(fn (Request $r) => $r->method() === 'POST' && $r->url() === self::API.'/reclamations'
            && $r['tracking'] === 'ECBGB031' && $r['id_motif'] === 5 && $r['valeur'] === ['stopdesk' => true, 'id_stopdesk' => 125]);
        Http::assertSent(fn (Request $r) => $r->method() === 'POST' && $r->url() === self::API.'/reclamations' && $r['id_motif'] === 3 && $r['valeur'] === ['montant' => 3100]);

        // Redemander ne rouvre rien : les deux réclamations sont en cours.
        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier/push")->assertOk()->assertJsonPath('carrierSync', 'claimed');
        $this->assertSame(2, BookOrderClaim::count());

        // La lecture : la livraison est « Traité » (le transporteur la porte), le montant est refusé (à la main).
        $this->withToken($token)->postJson('/api/v1/admin/book-orders/carrier/sync')->assertOk();
        $this->withToken($token)->getJson("/api/v1/admin/book-orders/{$order->id}")->assertOk()
            ->assertJsonPath('order.carrier.sync.pending', ['total'])->assertJsonPath('order.carrier.sync.covered', [])
            ->assertJsonPath('order.carrier.sync.claims.0.status', 3)->assertJsonPath('order.carrier.sync.claims.0.remark', 'Montant déjà encaissé');
        // Refusé tel quel : pas redemandé, il reste à corriger à la main.
        $this->withToken($token)->postJson("/api/v1/admin/book-orders/{$order->id}/carrier/push")->assertOk()->assertJsonPath('carrierSync', 'manual');
        $this->assertSame(2, BookOrderClaim::count());
    }

    public function test_un_guichet_ferme_est_reessaye_et_une_autre_wilaya_reste_a_la_main(): void
    {
        $token = $this->admin();
        $order = $this->sent($token, true);
        Http::fake([
            self::API.'/reclamations/motifs' => Http::response(self::REASONS),
            self::API.'/reclamations' => Http::sequence()
                ->push(['detail' => ['error' => ['code' => 'heure_depassee', 'message' => 'Le guichet des réclamations est fermé.']]], 403)
                ->push($this->claimRow(900), 201),
            self::API.'/reclamations?*' => Http::response(['total' => 0, 'items' => []]),
            self::API.'/colis/statuts' => Http::response(['trackings' => [], 'id_externes' => []]),
        ]);

        // Le soir : la réclamation du téléphone est refusée par l'heure — gardée, à réessayer.
        $this->withToken($token)->patchJson("/api/v1/admin/book-orders/{$order->id}", ['phone' => '0770111222'])->assertOk()
            ->assertJsonPath('carrierSync', 'failed')->assertJsonPath('order.carrier.sync.pending', ['phone']);
        $this->assertNotNull($order->fresh()->carrier_retry_at);

        // Plus tard, la lecture des colis la repousse toute seule.
        $this->travel(31)->minutes();
        Cache::flush();
        $this->withToken($token)->postJson('/api/v1/admin/book-orders/carrier/sync')->assertOk();
        $order->refresh();
        $this->assertNull($order->carrier_retry_at);
        $this->assertNull($order->carrier_sync_error);
        $this->assertSame(['phone' => '0770111222'], BookOrderClaim::sole()->fields);

        // Une autre wilaya ne se réclame pas : ni livraison ni montant ne partent, tout reste à la main.
        $this->withToken($token)->patchJson("/api/v1/admin/book-orders/{$order->id}", ['wilayaId' => 31, 'commune' => 'Es Senia'])->assertOk()
            ->assertJsonPath('carrierSync', 'manual');
        $this->assertSame(1, BookOrderClaim::count());
    }

    public function test_un_colis_sorti_de_preparation_chez_le_transporteur_bascule_en_reclamation(): void
    {
        $token = $this->admin();
        $order = $this->sent($token);
        Http::fake([
            self::API.'/colis/ECBGB031' => Http::response(['tracking' => 'ECBGB031', 'ok' => false, 'erreur' => 'colis non modifiable car plus en préparation']),
            self::API.'/reclamations/motifs' => Http::response(self::REASONS),
            self::API.'/reclamations' => Http::response($this->claimRow(950), 201),
        ]);

        $this->withToken($token)->patchJson("/api/v1/admin/book-orders/{$order->id}", ['phone' => '0770111222'])->assertOk()
            ->assertJsonPath('carrierSync', 'claimed')->assertJsonPath('order.carrier.ready', true)
            ->assertJsonPath('order.carrier.sync.claims.0.reference', 'TK-950');
    }
}
