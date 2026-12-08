<?php

namespace Tests\Feature;

use App\Domain\Books\Carrier\CarrierParcels;
use App\Domain\Books\Carrier\CarrierPlaces;
use App\Domain\Books\IncompleteNotifier;
use App\Domain\Push\AdminPush;
use App\Domain\Push\PushSender;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\PushSubscription;
use App\Models\StudentReport;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\Support\CarrierPlacesFixtures;
use Tests\TestCase;

/** Notifications du tableau de bord (BOOKS_STORE.md §6quater) — l'envoi réel est remplacé. */
class AdminPushTest extends TestCase
{
    use CarrierPlacesFixtures, RefreshDatabase;

    private FakePushSender $sender;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedCarrierPlaces();
        $this->sender = new FakePushSender;
        $this->app->instance(PushSender::class, $this->sender);
    }

    private function token(string $role): array
    {
        $user = User::factory()->create(['role' => $role, 'email_verified_at' => now()]);

        return [$user, $user->createToken('t')->plainTextToken];
    }

    private function as(string $token)
    {
        // Les gardes gardent l'utilisateur d'une requête à l'autre dans un même test.
        $this->app['auth']->forgetGuards();

        return $this->withHeader('Authorization', "Bearer {$token}");
    }

    private function subscribe(string $token, string $endpoint, ?array $topics = null): void
    {
        $body = ['endpoint' => $endpoint, 'keys' => ['p256dh' => 'pk', 'auth' => 'au']];
        if ($topics !== null) {
            $body['topics'] = $topics;
        }
        $this->as($token)->postJson('/api/v1/admin/push/subscriptions', $body)->assertCreated();
    }

    private function order(): void
    {
        Book::create(['slug' => 'smart-protocol', 'title' => 'SMART', 'price' => 1000, 'status' => 'published', 'content' => [], 'gallery' => []]);
        $this->postJson('/api/v1/books/smart-protocol/orders', [
            'customerName' => 'Samir Benali', 'phone' => '0555123456', 'wilaya' => 'الجزائر - Alger',
            'commune' => 'باب الزوار', 'quantity' => 2,
        ])->assertCreated();
    }

    /** Le dernier envoi : [endpoints, payload]. */
    private function last(): array
    {
        return end($this->sender->sent) ?: [[], []];
    }

    public function test_le_gestionnaire_recoit_la_nouvelle_commande_sans_donnee_personnelle(): void
    {
        [, $token] = $this->token(User::ROLE_BOOK_MANAGER);
        $this->as($token)->getJson('/api/v1/admin/push')
            ->assertOk()->assertJson(['enabled' => true, 'publicKey' => 'PUBLIC', 'devices' => 0, 'topics' => ['book_order', 'book_message', 'book_delivery_fee', 'book_incomplete', 'book_returned'], 'device' => null]);

        $this->subscribe($token, 'https://fcm.googleapis.com/fcm/send/device-1');
        $this->subscribe($token, 'https://fcm.googleapis.com/fcm/send/device-1'); // même appareil : pas de doublon
        $this->assertSame(1, PushSubscription::count());

        $this->order();

        [$endpoints, $payload] = $this->last();
        $this->assertSame(['https://fcm.googleapis.com/fcm/send/device-1'], $endpoints);
        // Numéro court (2026-11-29) ; le message est GARDÉ 3 jours pour un téléphone hors réseau.
        $this->assertSame('طلب جديد · A-001', $payload['title']);
        $this->assertSame('book_order', $payload['topic']);
        $this->assertSame(259200, $payload['ttl']);
        $this->assertSame('high', $payload['urgency']);
        $this->assertSame('book-order-'.BookOrder::firstOrFail()->id, $payload['tag'], 'une notification par commande, jamais remplacée par la suivante');
        // La wilaya au nom du transporteur (BOOKS_STORE.md §2octies).
        $this->assertSame('Alger · 2 نسخ · 2000دج', $payload['body']);
        $this->assertSame('/admin/livres/commandes/'.BookOrder::firstOrFail()->id, $payload['url']);
        $this->assertStringNotContainsString('Samir', json_encode($payload, JSON_UNESCAPED_UNICODE));
        $this->assertStringNotContainsString('0555', json_encode($payload));
    }

    public function test_l_admin_recoit_la_plateforme_le_gestionnaire_seulement_la_librairie(): void
    {
        [, $adminToken] = $this->token(User::ROLE_ADMIN);
        [, $managerToken] = $this->token(User::ROLE_BOOK_MANAGER);
        $this->subscribe($adminToken, 'https://push.example/admin');
        $this->subscribe($managerToken, 'https://push.example/manager');

        $student = User::factory()->create(['role' => User::ROLE_STUDENT, 'first_name' => 'Yasmine']);
        app(AdminPush::class)->send('new_student', $student->id);
        [$endpoints, $payload] = $this->last();
        $this->assertSame(['https://push.example/admin'], $endpoints);
        $this->assertSame('تلميذ جديد', $payload['title']);
        $this->assertSame('تسجيلات التلاميذ اليوم: 1', $payload['body']);
        $this->assertSame('new_student', $payload['tag'], 'une seule notification d\'inscription, remplacée');
        $this->assertSame('/admin/eleves/'.$student->id, $payload['url']);
        $this->assertStringNotContainsString('Yasmine', json_encode($payload, JSON_UNESCAPED_UNICODE));

        $this->order();
        $this->assertSame(['https://push.example/admin', 'https://push.example/manager'], $this->last()[0]);
    }

    public function test_un_prix_de_livraison_qui_change_notifie_la_librairie(): void
    {
        config(['services.ecom_delivery.key' => 'KEY', 'services.ecom_delivery.token' => 'TOKEN', 'services.ecom_delivery.base_url' => 'https://ecom-dz.com/api_v2']);
        $tariff = fn (int $home, int $desk) => ['wilayas' => [['wilaya' => 16, 'domicile' => $home, 'stopdesk' => $desk, 'annuler' => 0]]];
        Http::fake([
            '*/wilayas' => Http::response([['id' => 16, 'libelle' => 'Alger', 'domicile' => true, 'stopdesk' => true]]),
            '*/tarifs' => Http::sequence()->push($tariff(500, 300))->push($tariff(600, 300))->push($tariff(650, 350)),
        ]);
        [, $managerToken] = $this->token(User::ROLE_BOOK_MANAGER);
        $this->subscribe($managerToken, 'https://push.example/manager');
        $places = app(CarrierPlaces::class);

        // Relu sans changement : aucun envoi.
        $places->syncWilayas();
        $this->assertSame([], $this->sender->sent);

        // Un prix change : la ligne entière, l'ancien prix puis le nouveau.
        $places->syncWilayas();
        [$endpoints, $payload] = $this->last();
        $this->assertSame(['https://push.example/manager'], $endpoints);
        $this->assertSame('تغيّر سعر التوصيل', $payload['title']);
        $this->assertSame('المنزل · Alger · 500دج ← 600دج', $payload['body']);
        $this->assertSame('/admin/livres/tarifs', $payload['url']);
        $this->assertSame('book-delivery-fee', $payload['tag'], 'une seule notification de prix, remplacée');
        $this->assertSame('book_delivery_fee', $payload['topic']);

        // Deux de plus, encore non lus : UN envoi par relecture, qui compte les trois.
        $places->syncWilayas();
        $this->assertCount(2, $this->sender->sent);
        $this->assertSame('تغيّرت 3 أسعار عند شركة التوصيل.', $this->last()[1]['body']);
    }

    /** Une ligne de `book_orders` (Alger, 1 × 1400) : incomplète par défaut, sans numéro. */
    private function line(array $over = []): BookOrder
    {
        $book = Book::firstOrCreate(['slug' => 'smart-protocol'], ['title' => 'SMART', 'price' => 1400, 'status' => 'published', 'content' => [], 'gallery' => []]);

        return BookOrder::create($over + [
            'reference' => 'DRAFT-'.uniqid(), 'kind' => BookOrder::KIND_INCOMPLETE, 'book_id' => $book->id,
            'customer_name' => 'Samir Benali', 'phone' => '0555123456', 'wilaya' => 'Alger', 'quantity' => 1,
            'unit_price' => 1400, 'call_status' => BookOrder::CALL_NEW,
        ]);
    }

    public function test_une_ligne_encore_incomplete_apres_10_minutes_sonne_une_fois_sans_donnee_personnelle(): void
    {
        [, $token] = $this->token(User::ROLE_BOOK_MANAGER);
        $this->subscribe($token, 'https://push.example/manager');
        $notifier = app(IncompleteNotifier::class);

        $stays = $this->line();
        $converted = $this->line(['customer_name' => null, 'wilaya' => null, 'quantity' => 2]);
        $cancelled = $this->line(['call_status' => BookOrder::CALL_CANCELLED]);
        $this->travel(9)->minutes();
        $this->assertSame(0, $notifier->run(), 'avant 10 minutes : le visiteur envoie peut-être le formulaire');
        $this->assertSame([], $this->sender->sent);

        // Entre-temps une ligne devient une commande (le visiteur a envoyé) : elle ne sonnera jamais.
        $converted->update(['kind' => BookOrder::KIND_ORDER, 'reference' => 'A-001']);
        $this->travel(2)->minutes();
        $this->assertSame(1, $notifier->run());
        [$endpoints, $payload] = $this->last();
        $this->assertSame(['https://push.example/manager'], $endpoints);
        $this->assertSame('book_incomplete', $payload['topic']);
        $this->assertSame(259200, $payload['ttl']);
        $this->assertSame('طلب غير مكتمل', $payload['title']);
        $this->assertSame('Alger · نسخة واحدة · لم يُرسل الزبون النموذج', $payload['body']);
        $this->assertSame('/admin/livres/commandes/'.$stays->id, $payload['url']);
        $this->assertSame('book-incomplete-'.$stays->id, $payload['tag']);
        $json = json_encode($payload, JSON_UNESCAPED_UNICODE);
        foreach (['Samir', '0555', 'DRAFT'] as $private) {
            $this->assertStringNotContainsString($private, $json);
        }
        // L'annulée est marquée sans sonner ; la commande n'est pas touchée.
        $this->assertNotNull($cancelled->fresh()->incomplete_notified_at);
        $this->assertNull($converted->fresh()->incomplete_notified_at);

        // Une seule fois.
        $this->travel(10)->minutes();
        $this->assertSame(0, $notifier->run());
        $this->assertCount(1, $this->sender->sent);

        // Sans wilaya : la ligne commence par les exemplaires.
        $this->line(['wilaya' => null, 'quantity' => 3]);
        $this->travel(11)->minutes();
        $this->artisan('books:incomplete-notify')->assertSuccessful()->run();
        $this->assertSame('3 نسخ · لم يُرسل الزبون النموذج', $this->last()[1]['body']);
    }

    public function test_une_ligne_incomplete_de_plus_de_24_heures_est_marquee_sans_sonner(): void
    {
        [, $token] = $this->token(User::ROLE_ADMIN);
        $this->subscribe($token, 'https://push.example/admin');
        $old = $this->line();
        $this->travel(25)->hours();

        $this->assertSame(0, app(IncompleteNotifier::class)->run());
        $this->assertSame([], $this->sender->sent);
        $this->assertNotNull($old->fresh()->incomplete_notified_at);
    }

    public function test_un_retour_change_a_la_main_sonne_au_passage_seulement(): void
    {
        [, $managerToken] = $this->token(User::ROLE_BOOK_MANAGER);
        $this->subscribe($managerToken, 'https://push.example/manager');
        [, $adminToken] = $this->token(User::ROLE_ADMIN);
        $order = $this->line(['kind' => BookOrder::KIND_ORDER, 'reference' => 'A-007', 'commune' => 'Bab Azzouar', 'quantity' => 2, 'delivery_status' => BookOrder::IN_TRANSIT]);

        $this->as($adminToken)->patchJson("/api/v1/admin/book-orders/{$order->id}/status", ['deliveryStatus' => 'returned'])->assertOk();
        [$endpoints, $payload] = $this->last();
        $this->assertSame(['https://push.example/manager'], $endpoints);
        $this->assertSame('book_returned', $payload['topic']);
        $this->assertSame(259200, $payload['ttl']);
        $this->assertSame('طلب مرتجع · A-007', $payload['title']);
        $this->assertSame('Alger · 2 نسخ · 2800دج', $payload['body']);
        $this->assertSame('/admin/livres/commandes/'.$order->id, $payload['url']);
        $this->assertSame('book-returned-'.$order->id, $payload['tag']);
        $this->assertStringNotContainsString('Samir', json_encode($payload, JSON_UNESCAPED_UNICODE));
        $this->assertStringNotContainsString('0555', json_encode($payload));

        // Déjà « Retour » : rien de plus ; un autre changement non plus. (Dans un test, l'application garde ses
        // rappels « après la réponse » d'une requête à l'autre — en production un processus sert UNE requête : on les vide.)
        (fn () => $this->terminatingCallbacks = [])->call($this->app);
        $this->as($adminToken)->patchJson("/api/v1/admin/book-orders/{$order->id}/status", ['deliveryStatus' => 'returned'])->assertOk();
        $this->as($adminToken)->patchJson("/api/v1/admin/book-orders/{$order->id}/status", ['callStatus' => 'confirmed'])->assertOk();
        $this->assertCount(1, $this->sender->sent);
    }

    public function test_un_retour_lu_chez_le_transporteur_sonne_et_se_voit_depuis_la_derniere_visite(): void
    {
        config(['services.ecom_delivery.key' => 'KEY', 'services.ecom_delivery.token' => 'TOKEN', 'services.ecom_delivery.base_url' => 'https://ecom-dz.com/api_v2']);
        Cache::flush();
        $status = fn (int $id, string $label) => ['trackings' => [['tracking' => 'EC1', 'trouve' => true, 'id_situation' => $id, 'situation' => $label, 'id_etat_logistique' => 3, 'etat_logistique' => 'Au Bureau']], 'id_externes' => []];
        Http::fake(['*/colis/statuts' => Http::sequence()->push($status(23, 'Retour de Dispatche'))->push($status(24, 'Retour Navette'))]);
        [, $managerToken] = $this->token(User::ROLE_BOOK_MANAGER);
        [, $adminToken] = $this->token(User::ROLE_ADMIN);
        $this->subscribe($managerToken, 'https://push.example/manager');
        // Chaque compte a regardé « المرتجعة » avant le retour.
        $this->as($managerToken)->postJson('/api/v1/admin/book-alerts/seen', ['topic' => 'returned'])->assertOk();
        $this->as($adminToken)->postJson('/api/v1/admin/book-alerts/seen', ['topic' => 'returned'])->assertOk();
        $order = $this->line(['kind' => BookOrder::KIND_ORDER, 'reference' => 'A-002', 'commune' => 'Bab Azzouar', 'carrier_tracking' => 'EC1', 'carrier_sent_at' => now(), 'delivery_status' => BookOrder::SHIPPED]);
        $this->travel(1)->minutes();

        // La relecture (comme la commande planifiée) : envoi direct, l'événement sans auteur.
        $this->assertTrue(app(CarrierParcels::class)->refresh($order));
        $this->assertSame('returned', $order->fresh()->delivery_status);
        $this->assertCount(1, $this->sender->sent);
        $this->assertSame('طلب مرتجع · A-002', $this->last()[1]['title']);
        // Encore un état de retour chez le transporteur : la commande l'était déjà, rien ne sonne.
        $this->assertTrue(app(CarrierParcels::class)->refresh($order->fresh()));
        $this->assertCount(1, $this->sender->sent);

        $this->as($managerToken)->getJson('/api/v1/admin/book-alerts')->assertOk()->assertJsonPath('counts.returned', 1);
        $this->as($adminToken)->getJson('/api/v1/admin/book-alerts')->assertOk()->assertJsonPath('counts.returned', 1);

        // Un retour posé à la main par l'administrateur : compté pour le gestionnaire, pas pour lui.
        $other = $this->line(['kind' => BookOrder::KIND_ORDER, 'reference' => 'A-003', 'commune' => 'Bab Azzouar', 'delivery_status' => BookOrder::IN_TRANSIT]);
        $this->as($adminToken)->patchJson("/api/v1/admin/book-orders/{$other->id}/status", ['deliveryStatus' => 'returned'])->assertOk();
        $this->as($managerToken)->getJson('/api/v1/admin/book-alerts')->assertOk()->assertJsonPath('counts.returned', 2);
        $this->as($adminToken)->getJson('/api/v1/admin/book-alerts')->assertOk()->assertJsonPath('counts.returned', 1);

        // La page ouverte : vu.
        $this->travel(1)->minutes();
        $this->as($managerToken)->postJson('/api/v1/admin/book-alerts/seen', ['topic' => 'returned'])->assertOk();
        $this->as($managerToken)->getJson('/api/v1/admin/book-alerts')->assertOk()->assertJsonPath('counts.returned', 0);
        // La page « المرتجعة » dit quand chaque colis est revenu (sa marque « جديد »).
        $this->as($managerToken)->getJson('/api/v1/admin/book-orders?scope=ended&deliveryStatus=returned')->assertOk()
            ->assertJsonCount(2, 'orders')->assertJsonPath('orders.0.returnedAt', fn ($at) => $at !== null);
    }

    public function test_un_message_de_contact_notifie_l_admin_sans_son_contenu(): void
    {
        [, $token] = $this->token(User::ROLE_ADMIN);
        $this->subscribe($token, 'https://push.example/admin');

        $this->postJson('/api/v1/contact', ['name' => 'Karim', 'email' => 'k@example.com', 'message' => 'Un message assez long.'])->assertCreated();

        [, $payload] = $this->last();
        $this->assertSame('رسالة جديدة', $payload['title']);
        $this->assertSame('/admin/systeme/messages', $payload['url']);
        $this->assertStringNotContainsString('Karim', json_encode($payload, JSON_UNESCAPED_UNICODE));
        $this->assertStringNotContainsString('assez long', json_encode($payload, JSON_UNESCAPED_UNICODE));
    }

    public function test_un_bilan_de_signalement_dit_sa_categorie(): void
    {
        $student = User::factory()->create(['role' => User::ROLE_STUDENT]);
        $report = StudentReport::forceCreate([
            'user_id' => $student->id, 'category' => StudentReport::CATEGORY_MATH_ERROR, 'lesson_code' => 'tayin-pgcd',
            'status' => StudentReport::STATUS_NEW, 'priority' => 'normal', 'fingerprint' => str_repeat('a', 64),
        ]);

        $payload = app(AdminPush::class)->payload('student_report', $report->id);
        $this->assertSame('بلاغ جديد', $payload['title']);
        $this->assertSame('خطأ رياضي · tayin-pgcd', $payload['body']);
        $this->assertSame('/admin/signalements/'.$report->id, $payload['url']);
    }

    public function test_chaque_appareil_choisit_ses_sujets(): void
    {
        [, $token] = $this->token(User::ROLE_ADMIN);
        $this->subscribe($token, 'https://push.example/phone');
        $this->as($token)->getJson('/api/v1/admin/push?endpoint='.urlencode('https://push.example/phone'))
            ->assertOk()->assertJsonPath('device.topics', array_keys(AdminPush::TOPICS));

        $this->as($token)->patchJson('/api/v1/admin/push/subscriptions', ['endpoint' => 'https://push.example/phone', 'topics' => ['book_order']])
            ->assertOk()->assertJson(['topics' => ['book_order']]);

        $student = User::factory()->create(['role' => User::ROLE_STUDENT]);
        app(AdminPush::class)->send('new_student', $student->id);
        $this->assertSame([], $this->sender->sent, 'sujet désactivé sur cet appareil');

        $this->order();
        $this->assertSame(['https://push.example/phone'], $this->last()[0]);
    }

    public function test_le_gestionnaire_ne_peut_pas_choisir_un_sujet_de_la_plateforme(): void
    {
        [, $token] = $this->token(User::ROLE_BOOK_MANAGER);
        $this->subscribe($token, 'https://push.example/m');
        $this->as($token)->patchJson('/api/v1/admin/push/subscriptions', ['endpoint' => 'https://push.example/m', 'topics' => ['new_student']])
            ->assertStatus(422);
    }

    public function test_seuls_les_comptes_actifs_recoivent_et_un_eleve_n_entre_pas(): void
    {
        [, $adminToken] = $this->token(User::ROLE_ADMIN);
        [$suspended, $suspendedToken] = $this->token(User::ROLE_BOOK_MANAGER);
        $this->subscribe($adminToken, 'https://push.example/admin');
        $this->subscribe($suspendedToken, 'https://push.example/suspended');
        $suspended->update(['account_status' => User::STATUS_SUSPENDED]);

        $this->order();
        $this->assertSame(['https://push.example/admin'], $this->last()[0]);

        [, $studentToken] = $this->token(User::ROLE_STUDENT);
        $this->as($studentToken)->getJson('/api/v1/admin/push')->assertForbidden();
    }

    public function test_desabonner_et_nettoyer_un_appareil_expire(): void
    {
        [$user, $token] = $this->token(User::ROLE_BOOK_MANAGER);
        $this->subscribe($token, 'https://push.example/a');
        $this->subscribe($token, 'https://push.example/b');

        $this->as($token)->deleteJson('/api/v1/admin/push/subscriptions', ['endpoint' => 'https://push.example/a'])->assertOk();
        $this->assertSame(['https://push.example/b'], PushSubscription::pluck('endpoint')->all());

        $this->sender->expire = ['https://push.example/b'];
        $this->assertSame(1, app(AdminPush::class)->test($user));
        $this->assertSame(0, PushSubscription::count());
    }

    public function test_sans_cles_rien_n_est_envoye_et_les_evenements_passent(): void
    {
        $this->sender->on = false;
        [, $token] = $this->token(User::ROLE_ADMIN);
        $this->as($token)->postJson('/api/v1/admin/push/subscriptions', [
            'endpoint' => 'https://push.example/x', 'keys' => ['p256dh' => 'pk', 'auth' => 'au'],
        ])->assertStatus(409);

        $this->order();
        $this->postJson('/api/v1/contact', ['name' => 'Karim', 'email' => 'k@example.com', 'message' => 'Un message assez long.'])->assertCreated();
        $this->assertSame([], $this->sender->sent);
    }
}

class FakePushSender implements PushSender
{
    public bool $on = true;

    /** @var array<int, array{0: array<int,string>, 1: array}> */
    public array $sent = [];

    /** @var array<int, string> */
    public array $expire = [];

    public function enabled(): bool
    {
        return $this->on;
    }

    public function publicKey(): ?string
    {
        return $this->on ? 'PUBLIC' : null;
    }

    public function send(iterable $subscriptions, array $payload): array
    {
        $endpoints = collect($subscriptions)->pluck('endpoint')->sort()->values()->all();
        $this->sent[] = [$endpoints, $payload];

        return array_values(array_intersect($this->expire, $endpoints));
    }
}
