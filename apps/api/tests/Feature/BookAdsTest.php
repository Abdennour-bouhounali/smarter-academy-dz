<?php

namespace Tests\Feature;

use App\Domain\Books\Ads\MetaAdsSync;
use App\Http\Controllers\BookStoreController;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\MetaAdInsight;
use App\Models\MetaAdRate;
use App\Models\MetaAdState;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Factory;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\Support\CarrierPlacesFixtures;
use Tests\TestCase;

/** « الإعلانات » : la dépense Meta à côté des commandes (BOOKS_STORE.md §6sexies) — Meta est SIMULÉ. */
class BookAdsTest extends TestCase
{
    use CarrierPlacesFixtures, RefreshDatabase;

    private const GRAPH = 'https://graph.facebook.com';

    private const SECRET = 'EAAB-secret-token-123';

    private const DRAFT = 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedCarrierPlaces();
        Http::preventStrayRequests();
        // 10:00 UTC = 11:00 à Alger.
        $this->travelTo('2026-11-15 10:00:00');
    }

    private function configure(): void
    {
        config(['services.meta_ads.token' => self::SECRET, 'services.meta_ads.account_id' => 'act_123', 'services.meta_ads.graph_version' => 'v24.0', 'services.meta_ads.base_url' => self::GRAPH]);
    }

    private function admin(): array
    {
        return ['Authorization' => 'Bearer '.User::factory()->create(['role' => User::ROLE_ADMIN])->createToken('t')->plainTextToken];
    }

    private function book(): Book
    {
        return Book::firstOrCreate(['slug' => 'smart-protocol'], ['title' => 'SMART', 'price' => 1000, 'status' => 'published']);
    }

    private function order(array $over = []): BookOrder
    {
        return BookOrder::create($over + [
            'reference' => 'T-'.uniqid(), 'kind' => 'order', 'book_id' => $this->book()->id, 'customer_name' => 'N', 'phone' => '0555000000',
            'wilaya' => 'Alger', 'wilaya_id' => 16, 'commune' => 'Bab Ezzouar', 'quantity' => 1, 'unit_price' => 1000,
            'delivery_fee' => 500, 'delivery_mode' => 'home', 'call_status' => 'new',
        ]);
    }

    private function insight(string $date, string $adId, float $spend, array $over = []): MetaAdInsight
    {
        return MetaAdInsight::create($over + [
            'date' => $date, 'account_id' => '123', 'campaign_id' => '900', 'campaign_name' => 'Campagne', 'adset_id' => '800',
            'adset_name' => 'Ensemble', 'ad_id' => $adId, 'ad_name' => 'Annonce '.$adId, 'spend' => $spend, 'currency' => 'USD',
            'impressions' => 1000, 'link_clicks' => 20, 'landing_page_views' => 15, 'view_content' => 10, 'initiate_checkout' => 4,
            'purchases' => 2, 'purchase_value' => 2000,
        ]);
    }

    /** Une ligne de Meta telle que la Graph API la rend. */
    private function graphRow(string $date, string $adId, string $spend, array $actions, array $values = []): array
    {
        return [
            'campaign_id' => '900', 'campaign_name' => 'Rentrée', 'adset_id' => '800', 'adset_name' => 'Parents 30-50',
            'ad_id' => $adId, 'ad_name' => 'Vidéo '.$adId, 'spend' => $spend, 'impressions' => '1500', 'account_currency' => 'USD',
            'actions' => collect($actions)->map(fn ($v, $k) => ['action_type' => $k, 'value' => (string) $v])->values()->all(),
            'action_values' => collect($values)->map(fn ($v, $k) => ['action_type' => $k, 'value' => (string) $v])->values()->all(),
            'date_start' => $date, 'date_stop' => $date,
        ];
    }

    /** Un nouveau faux Meta : les faux précédents ne répondent plus (le premier qui répond gagne). */
    private function refake(mixed $stub): void
    {
        Http::swap(new Factory);
        Http::preventStrayRequests();
        Http::fake($stub);
    }

    private function fakeGraph(string $spend = '12.34'): void
    {
        $this->refake(function (Request $request) use ($spend) {
            $url = $request->url();
            if (str_contains($url, 'after=PAGE2')) {
                return Http::response(['data' => [
                    $this->graphRow('2026-11-14', '111', '3.00', ['link_click' => 4, 'offsite_conversion.fb_pixel_purchase' => 1], ['offsite_conversion.fb_pixel_purchase' => 1000]),
                ]]);
            }
            if (str_contains($url, '/v24.0/act_123/insights')) {
                return Http::response(['data' => [
                    $this->graphRow('2026-11-13', '111', $spend, ['link_click' => 30, 'landing_page_view' => 22, 'omni_view_content' => 18, 'omni_initiated_checkout' => 5, 'omni_purchase' => 3, 'offsite_conversion.fb_pixel_purchase' => 99], ['omni_purchase' => 3600]),
                    $this->graphRow('2026-11-13', '222', '5.00', ['link_click' => 7]),
                ], 'paging' => ['cursors' => ['after' => 'PAGE2'], 'next' => self::GRAPH.'/v24.0/act_123/insights?after=PAGE2&access_token='.self::SECRET]]);
            }
            if (str_contains($url, '/v24.0/act_123')) {
                return Http::response(['id' => 'act_123', 'name' => 'Librairie', 'currency' => 'USD', 'timezone_name' => 'Africa/Algiers', 'account_status' => 1]);
            }

            return Http::response(['error' => ['message' => 'unexpected '.$url]], 500);
        });
    }

    public function test_sans_identifiants_la_page_repond_avec_les_commandes(): void
    {
        $this->order(['utm_source' => 'facebook', 'utm_content' => '111', 'call_status' => 'confirmed']);
        $this->order(['meta_click' => true]);
        $this->order(['kind' => 'incomplete', 'reference' => 'DRAFT-1']);

        $r = $this->withHeaders($this->admin())->getJson('/api/v1/admin/book-ads')->assertOk()
            ->assertJsonPath('configured', false)->assertJsonPath('account', null)->assertJsonPath('rate', null)
            ->assertJsonPath('syncedAt', null)->assertJsonPath('lastError', null)->assertJsonPath('timezoneDiffers', false)
            ->assertJsonPath('summary.spend', 0)->assertJsonPath('summary.spendDzd', null)
            ->assertJsonPath('summary.all.orders', 2)->assertJsonPath('summary.all.confirmed', 1)
            ->assertJsonPath('summary.meta.orders', 2)->assertJsonPath('summary.drafts', 1)
            ->assertJsonPath('days', 30)->assertJsonPath('to', '2026-11-15')->assertJsonCount(30, 'daily')
            ->assertJsonPath('urlParameters', 'utm_source=facebook&utm_medium=paid&utm_campaign={{campaign.id}}&utm_term={{adset.id}}&utm_content={{ad.id}}');
        $this->assertSame('111', $r->json('ads.0.adId'));
        $this->assertSame(1, $r->json('ads.0.orders'));
        // Aucune étape de la page comptée encore (§6septies).
        $zero = ['view' => 0, 'formSeen' => 0, 'formTouched' => 0, 'cta' => 0, 'whatsapp' => 0];
        $this->assertSame(['since' => null, 'all' => $zero, 'meta' => $zero], $r->json('summary.steps'));

        $this->withHeaders($this->admin())->postJson('/api/v1/admin/book-ads/sync')->assertStatus(422)->assertJsonValidationErrors('ads');
        $this->artisan('books:meta-ads-sync')->assertExitCode(0);
        $this->assertNull(MetaAdState::current()->last_error);
        Http::assertNothingSent();
    }

    public function test_la_lecture_suit_les_pages_lit_les_actions_et_remplace_les_jours(): void
    {
        $this->configure();
        $this->fakeGraph();

        $this->withHeaders($this->admin())->postJson('/api/v1/admin/book-ads/sync')->assertOk()
            ->assertJsonPath('synced.days', 90)->assertJsonPath('synced.rows', 3)->assertJsonPath('synced.until', '2026-11-15');

        $first = Http::recorded()->first(fn ($pair) => str_contains($pair[0]->url(), '/insights') && ! str_contains($pair[0]->url(), 'PAGE2'))[0];
        $this->assertSame('ad', $first['level']);
        $this->assertSame('1', (string) $first['time_increment']);
        $this->assertSame(['since' => '2026-08-18', 'until' => '2026-11-15'], json_decode($first['time_range'], true));
        $this->assertSame(self::SECRET, $first['access_token']);
        $this->assertStringContainsString('actions,action_values', $first['fields']);

        $a = MetaAdInsight::where('ad_id', '111')->where('date', '2026-11-13')->firstOrFail();
        $this->assertSame(12.34, $a->spend);
        $this->assertSame(1500, $a->impressions);
        $this->assertSame([30, 22, 18, 5, 3], [$a->link_clicks, $a->landing_page_views, $a->view_content, $a->initiate_checkout, $a->purchases]);
        $this->assertSame(3600.0, $a->purchase_value);
        $this->assertSame('Vidéo 111', $a->ad_name);
        $this->assertSame('123', $a->account_id);
        // Repli sur l'événement du pixel quand `omni_purchase` manque.
        $b = MetaAdInsight::where('ad_id', '111')->where('date', '2026-11-14')->firstOrFail();
        $this->assertSame([1, 1000.0], [$b->purchases, $b->purchase_value]);

        $state = MetaAdState::current();
        $this->assertSame(['Librairie', 'USD', 'Africa/Algiers'], [$state->account_name, $state->currency, $state->timezone]);
        $this->assertNotNull($state->synced_at);

        // Une ligne hors de la fenêtre relue reste ; les jours relus sont REMPLACÉS, sans doublon.
        $this->insight('2026-01-01', '111', 1);
        $this->fakeGraph('20.00');
        $this->artisan('books:meta-ads-sync')->assertExitCode(0);
        $this->assertSame(4, MetaAdInsight::count());
        $this->assertSame(20.0, MetaAdInsight::where('ad_id', '111')->where('date', '2026-11-13')->value('spend'));
        // Après le premier passage : 28 jours.
        $last = collect(Http::recorded())->last(fn ($pair) => str_contains($pair[0]->url(), '/insights') && ! str_contains($pair[0]->url(), 'PAGE2'))[0];
        $this->assertSame('2026-10-19', json_decode($last['time_range'], true)['since']);

        $this->withHeaders($this->admin())->getJson('/api/v1/admin/book-ads?from=2026-11-01&to=2026-11-15')->assertOk()
            ->assertJsonPath('configured', true)->assertJsonPath('account.name', 'Librairie')->assertJsonPath('account.id', '123')
            ->assertJsonPath('summary.spend', 28)->assertJsonPath('summary.linkClicks', 41)->assertJsonPath('summary.metaPurchases', 4)
            ->assertJsonPath('summary.metaPurchaseValue', 4600);
    }

    public function test_un_jeton_expire_rend_un_message_lisible_sans_le_jeton(): void
    {
        $this->configure();
        Http::fake(['*' => Http::response(['error' => ['message' => 'Error validating access token: Session has expired ('.self::SECRET.')', 'type' => 'OAuthException', 'code' => 190]], 400)]);

        $r = $this->withHeaders($this->admin())->postJson('/api/v1/admin/book-ads/sync')->assertStatus(422)->assertJsonValidationErrors('ads');
        $this->assertStringContainsString('الرمز منتهي الصلاحية', $r->json('errors.ads.0'));
        $this->assertStringNotContainsString(self::SECRET, $r->getContent());

        $error = MetaAdState::current()->last_error;
        $this->assertStringContainsString('الرمز منتهي الصلاحية', $error);
        $this->assertStringNotContainsString(self::SECRET, $error);

        $page = $this->withHeaders($this->admin())->getJson('/api/v1/admin/book-ads')->assertOk()->assertJsonPath('lastError', $error);
        $this->assertStringNotContainsString(self::SECRET, $page->getContent());

        // Une autre erreur de Meta : son motif, jeton retiré. Un succès efface l'erreur.
        $this->refake(['*' => Http::response(['error' => ['message' => 'Bad '.self::SECRET, 'code' => 1]], 500)]);
        $r = $this->withHeaders($this->admin())->postJson('/api/v1/admin/book-ads/sync')->assertStatus(422);
        $this->assertStringNotContainsString(self::SECRET, $r->getContent());
        $this->assertStringContainsString('***', $r->json('errors.ads.0'));

        $this->fakeGraph();
        app(MetaAdsSync::class)->run(1);
        $this->assertNull(MetaAdState::current()->last_error);
    }

    public function test_une_version_vide_appelle_sans_segment_de_version(): void
    {
        $this->configure();
        config(['services.meta_ads.graph_version' => '']);
        Http::fake([
            self::GRAPH.'/act_123/insights*' => Http::response(['data' => []]),
            self::GRAPH.'/act_123*' => Http::response(['name' => 'L', 'currency' => 'USD', 'timezone_name' => 'America/Los_Angeles', 'account_status' => 1]),
        ]);
        $this->artisan('books:meta-ads-sync --days=3')->assertExitCode(0);
        Http::assertSent(fn (Request $r) => str_starts_with($r->url(), self::GRAPH.'/act_123/insights?'));
        // Le jour est celui du FUSEAU DU COMPTE (02:00 à Los Angeles le 15 novembre).
        Http::assertSent(fn (Request $r) => str_contains($r->url(), '/insights') && json_decode($r['time_range'], true) === ['since' => '2026-11-13', 'until' => '2026-11-15']);
        $this->withHeaders($this->admin())->getJson('/api/v1/admin/book-ads')->assertJsonPath('timezoneDiffers', true);
    }

    public function test_le_taux_convertit_chaque_jour_au_taux_de_ce_jour(): void
    {
        $this->insight('2026-11-03', '111', 10);   // avant le premier taux : le premier (250)
        $this->insight('2026-11-07', '111', 10);   // 250
        $this->insight('2026-11-12', '222', 1.5);  // 260

        $url = '/api/v1/admin/book-ads?from=2026-11-01&to=2026-11-15';
        $this->withHeaders($this->admin())->getJson($url)->assertJsonPath('summary.spendDzd', null)
            ->assertJsonPath('ads.0.spendDzd', null)->assertJsonPath('daily.2.spendDzd', null);

        $this->withHeaders($this->admin())->postJson('/api/v1/admin/book-ads/rate', ['rate' => 0])->assertStatus(422);
        $this->withHeaders($this->admin())->postJson('/api/v1/admin/book-ads/rate', ['rate' => 250, 'effectiveFrom' => '2026-11-05'])->assertCreated()
            ->assertJsonPath('rate.rate', 250)->assertJsonPath('rate.effectiveFrom', '2026-11-05');
        $this->withHeaders($this->admin())->postJson('/api/v1/admin/book-ads/rate', ['rate' => '260.5', 'effectiveFrom' => '2026-11-10'])->assertCreated()
            ->assertJsonPath('rate.rate', 260.5)->assertJsonCount(2, 'rates')->assertJsonPath('rates.0.effectiveFrom', '2026-11-10');

        $r = $this->withHeaders($this->admin())->getJson($url)->assertOk()
            ->assertJsonPath('summary.spend', 21.5)
            ->assertJsonPath('summary.spendDzd', (int) round(10 * 250 + 10 * 250 + 1.5 * 260.5))
            ->assertJsonPath('rate.rate', 260.5)->assertJsonPath('rates.1.rate', 250);
        $daily = collect($r->json('daily'))->keyBy('date');
        $this->assertSame(2500, $daily['2026-11-03']['spendDzd']);
        $this->assertSame(391, $daily['2026-11-12']['spendDzd']);
        $this->assertSame(0, $daily['2026-11-01']['spendDzd']);
        $ads = collect($r->json('ads'))->keyBy('adId');
        $this->assertSame(5000, $ads['111']['spendDzd']);

        // Sans date : aujourd'hui (jour algérien).
        $this->withHeaders($this->admin())->postJson('/api/v1/admin/book-ads/rate', ['rate' => 270])->assertCreated()
            ->assertJsonPath('rate.effectiveFrom', '2026-11-15')->assertJsonPath('rates.0.rate', 270);
    }

    public function test_la_commande_et_le_brouillon_portent_leur_source_nettoyee(): void
    {
        $this->book();
        $payload = ['customerName' => 'Samir Benali', 'phone' => '0555 12 34 56', 'wilayaId' => 16, 'commune' => 'Bab Ezzouar', 'quantity' => 1, 'deliveryMode' => 'home'];

        $this->postJson('/api/v1/books/smart-protocol/orders', $payload + ['source' => [
            'utmSource' => "  face\u{0007}book\u{200E} ", 'utmMedium' => 'paid', 'utmCampaign' => str_repeat('c', 300),
            'utmTerm' => ['x'], 'utmContent' => 120330000123, 'metaClick' => 'true', 'extra' => 'ignored',
        ]])->assertCreated();
        $o = BookOrder::latest('id')->firstOrFail();
        $this->assertSame('facebook', $o->utm_source);
        $this->assertSame('paid', $o->utm_medium);
        $this->assertSame(100, mb_strlen($o->utm_campaign));
        $this->assertNull($o->utm_term);
        $this->assertNull($o->utm_content); // pas une chaîne : ignoré
        $this->assertTrue($o->meta_click);
        $this->assertSame('meta', $o->adSource());

        // Une source illisible ne fait JAMAIS refuser la commande.
        foreach (['n\'importe quoi', 42, [['a']], ['utmSource' => ['x' => 'y'], 'metaClick' => ['z']]] as $i => $garbage) {
            $this->postJson('/api/v1/books/smart-protocol/orders', ['phone' => '0555 12 34 6'.$i] + $payload + ['source' => $garbage])->assertCreated();
            $o = BookOrder::latest('id')->firstOrFail();
            $this->assertSame('unknown', $o->adSource());
            $this->assertFalse($o->meta_click);
        }
        // Un texte qui n'est pas de l'UTF-8 valide (inenvoyable en JSON, testé directement).
        $this->assertSame([], BookStoreController::source(['utmContent' => "\xB1\x31"]));
        // Absente : rien.
        $this->postJson('/api/v1/books/smart-protocol/orders', ['phone' => '0555 12 34 70'] + $payload)->assertCreated();
        $this->assertSame('unknown', BookOrder::latest('id')->firstOrFail()->adSource());
    }

    public function test_un_brouillon_garde_sa_source_quand_il_devient_commande(): void
    {
        $this->book();
        $source = ['utmSource' => 'facebook', 'utmMedium' => 'paid', 'utmCampaign' => '900', 'utmTerm' => '800', 'utmContent' => '111'];
        $this->postJson('/api/v1/books/smart-protocol/orders/draft', ['draftToken' => self::DRAFT, 'phone' => '0555 12 34 56', 'source' => $source])->assertOk();
        $draft = BookOrder::firstOrFail();
        $this->assertSame(['incomplete', '111', 'ad'], [$draft->kind, $draft->utm_content, $draft->adSource()]);
        // Un brouillon renvoyé sans source garde la sienne.
        $this->postJson('/api/v1/books/smart-protocol/orders/draft', ['draftToken' => self::DRAFT, 'phone' => '0555 12 34 56', 'customerName' => 'Sam'])->assertOk();
        $this->assertSame('111', $draft->fresh()->utm_content);

        $this->postJson('/api/v1/books/smart-protocol/orders', [
            'customerName' => 'Samir Benali', 'phone' => '0555 12 34 56', 'wilayaId' => 16, 'commune' => 'Bab Ezzouar', 'quantity' => 1,
            'deliveryMode' => 'home', 'draftToken' => self::DRAFT,
        ])->assertCreated();
        $order = BookOrder::firstOrFail();
        $this->assertSame(1, BookOrder::count());
        $this->assertSame(['order', '111', '800', 'facebook'], [$order->kind, $order->utm_content, $order->utm_term, $order->utm_source]);

        // Une commande qui APPORTE sa source remplace celle du brouillon (dernier clic).
        $this->postJson('/api/v1/books/smart-protocol/orders/draft', ['draftToken' => 'b1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d', 'phone' => '0661 12 34 56', 'source' => $source])->assertOk();
        $this->postJson('/api/v1/books/smart-protocol/orders', [
            'customerName' => 'Amina B', 'phone' => '0661 12 34 56', 'wilayaId' => 16, 'commune' => 'Hydra', 'quantity' => 1,
            'deliveryMode' => 'home', 'draftToken' => 'b1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d', 'source' => ['utmSource' => 'google'],
        ])->assertCreated();
        $second = BookOrder::where('phone', '0661123456')->firstOrFail();
        $this->assertSame(['google', null, 'other'], [$second->utm_source, $second->utm_content, $second->adSource()]);
    }

    public function test_les_quatre_sources(): void
    {
        $kind = fn (array $attrs) => (new BookOrder($attrs))->adSource();
        $this->assertSame('ad', $kind(['utm_content' => '120330000123', 'utm_source' => 'facebook']));
        $this->assertSame('ad', $kind(['utm_content' => '120330000123']));
        $this->assertSame('meta', $kind(['utm_content' => '{{ad.id}}', 'utm_source' => 'facebook']));
        $this->assertSame('meta', $kind(['utm_source' => 'IG']));
        $this->assertSame('meta', $kind(['meta_click' => true]));
        $this->assertSame('meta', $kind(['meta_click' => true, 'utm_source' => 'newsletter']));
        $this->assertSame('other', $kind(['utm_source' => 'newsletter']));
        $this->assertSame('other', $kind(['utm_content' => '12a', 'utm_source' => 'google']));
        $this->assertSame('unknown', $kind([]));
        $this->assertSame('unknown', $kind(['utm_medium' => 'paid', 'utm_content' => 'banner']));
    }

    public function test_chaque_annonce_porte_ses_commandes_et_les_sources_sont_comptees(): void
    {
        $this->insight('2026-11-10', '111', 8);
        $this->insight('2026-11-11', '111', 4, ['ad_name' => 'Annonce 111 v2']);
        // L'annonce 333 n'a aucune dépense DANS la période : ses noms viennent de sa ligne la plus récente.
        $this->insight('2026-09-01', '333', 2, ['ad_name' => 'Ancienne', 'campaign_name' => 'Été']);

        $this->travelTo('2026-11-10 09:00:00');
        $this->order(['utm_source' => 'facebook', 'utm_content' => '111', 'call_status' => 'confirmed', 'delivery_status' => 'delivered', 'quantity' => 2]);
        $this->order(['utm_source' => 'facebook', 'utm_content' => '111', 'call_status' => 'cancelled']);
        $this->order(['utm_source' => 'facebook', 'utm_content' => '333', 'call_status' => 'contacted', 'delivery_status' => 'shipped']);
        $this->order(['utm_source' => 'facebook', 'utm_content' => '444']);
        $this->order(['meta_click' => true]);
        $this->order(['utm_source' => 'google']);
        $this->order([]);
        $this->order(['kind' => 'incomplete', 'reference' => 'DRAFT-2', 'utm_content' => '111']);
        $this->travelTo('2026-11-15 10:00:00');

        $r = $this->withHeaders($this->admin())->getJson('/api/v1/admin/book-ads?from=2026-11-01&to=2026-11-15')->assertOk()
            ->assertJsonPath('summary.all.orders', 7)->assertJsonPath('summary.meta.orders', 5)->assertJsonPath('summary.drafts', 1)
            ->assertJsonPath('summary.all.confirmed', 2);

        $ads = collect($r->json('ads'))->keyBy('adId');
        $this->assertSame(['111', '333', '444'], collect($r->json('ads'))->pluck('adId')->sort()->values()->all());
        $this->assertSame('111', $r->json('ads.0.adId')); // la plus forte dépense d'abord
        $this->assertSame('Annonce 111 v2', $ads['111']['adName']);
        $this->assertSame('800', $ads['111']['adsetId']);
        $this->assertEquals(12, $ads['111']['spend']);
        $this->assertSame(40, $ads['111']['linkClicks']);
        $this->assertSame([2, 1, 1, 3], [$ads['111']['orders'], $ads['111']['delivered'], $ads['111']['cancelled'], $ads['111']['copies']]);
        $this->assertSame(1, $ads['111']['confirmed']);
        $this->assertEquals(0.5, $ads['111']['successRate']);
        $this->assertSame(2000, $ads['111']['deliveredBooksRevenue']);
        $this->assertEquals(0, $ads['333']['spend']);
        $this->assertSame(['Ancienne', 'Été', 1, 1], [$ads['333']['adName'], $ads['333']['campaignName'], $ads['333']['orders'], $ads['333']['confirmed']]);
        $this->assertNull($ads['444']['adName']);

        $sources = collect($r->json('sources'))->keyBy('kind');
        // Le 10 novembre est avant le suivi : la commande sans source y est « before », pas « unknown ».
        $this->assertSame(['ad', 'meta', 'other', 'unknown', 'before'], $sources->keys()->all());
        $this->assertSame([4, 1, 1, 0, 1], $sources->pluck('orders')->all());

        $daily = collect($r->json('daily'))->keyBy('date');
        $this->assertSame([7, 5, 1], [$daily['2026-11-10']['orders'], $daily['2026-11-10']['metaOrders'], $daily['2026-11-10']['drafts']]);
        $this->assertEquals(8, $daily['2026-11-10']['spend']);

        // `all=1` part de la première ligne : commande OU dépense (ici la dépense du 1er septembre).
        $this->withHeaders($this->admin())->getJson('/api/v1/admin/book-ads?all=1')->assertJsonPath('from', '2026-09-01');

        // La commande présentée porte sa source : liste (noms en une requête) et fiche.
        $list = $this->withHeaders($this->admin())->getJson('/api/v1/admin/book-orders?perPage=50&scope=all')->assertOk();
        $byId = collect($list->json('orders'))->keyBy('id');
        $first = BookOrder::where('utm_content', '111')->where('kind', 'order')->orderBy('id')->firstOrFail();
        $this->assertSame(['kind' => 'ad', 'adId' => '111', 'adName' => 'Annonce 111 v2', 'campaignName' => 'Campagne'], $byId[$first->id]['source']);
        $plain = BookOrder::whereNull('utm_source')->where('meta_click', false)->where('kind', 'order')->firstOrFail();
        $this->assertNull($byId[$plain->id]['source']);
        $metaOnly = BookOrder::where('meta_click', true)->firstOrFail();
        $this->assertSame(['kind' => 'meta', 'adId' => null, 'adName' => null, 'campaignName' => null], $byId[$metaOnly->id]['source']);
        $this->withHeaders($this->admin())->getJson('/api/v1/admin/book-orders/'.$first->id)->assertOk()
            ->assertJsonPath('order.source.adName', 'Annonce 111 v2');
    }

    public function test_les_commandes_d_avant_le_suivi_sont_reparties_par_estimation(): void
    {
        // Le 2026-11-20 : Meta compte 3 achats pour 111, 1 pour 222.
        $this->insight('2026-11-20', '111', 6, ['purchases' => 3]);
        $this->insight('2026-11-20', '222', 2, ['purchases' => 1]);
        // Le 2026-11-21 : aucun achat compté, des clics (30 et 10) — repli sur les clics.
        $this->insight('2026-11-21', '111', 1, ['purchases' => 0, 'link_clicks' => 30]);
        $this->insight('2026-11-21', '222', 1, ['purchases' => 0, 'link_clicks' => 10]);
        // Le 2026-11-22 : aucune ligne Meta.

        // 4 commandes sans source le 20 (11:00 à Alger) : 2 livrées, 1 retournée, 1 en attente.
        $this->travelTo('2026-11-20 10:00:00');
        $this->order(['call_status' => 'confirmed', 'delivery_status' => 'delivered']);
        $this->order(['call_status' => 'confirmed', 'delivery_status' => 'delivered']);
        $this->order(['call_status' => 'confirmed', 'delivery_status' => 'returned']);
        $this->order([]);
        // Une commande au vrai `utm_content` : exacte, jamais estimée.
        $this->order(['utm_source' => 'facebook', 'utm_content' => '111', 'call_status' => 'confirmed']);
        $this->travelTo('2026-11-21 10:00:00');
        $this->order(['call_status' => 'confirmed', 'delivery_status' => 'delivered']);
        $this->order([]);
        $this->travelTo('2026-11-22 10:00:00');
        $this->order([]);
        // Après le début du suivi (19:45 UTC le 2 décembre) : `unknown`, jamais estimée.
        $this->travelTo('2026-12-02 19:46:00');
        $this->order([]);
        $this->insight('2026-12-02', '111', 3, ['purchases' => 5]);
        $this->travelTo('2026-12-03 10:00:00');

        $r = $this->withHeaders($this->admin())->getJson('/api/v1/admin/book-ads?from=2026-11-20&to=2026-12-03')->assertOk()
            ->assertJsonPath('estimate.since', '2026-12-02T19:45:00Z')
            ->assertJsonPath('estimate.orders', 7)
            ->assertJsonPath('estimate.distributed', 6)
            ->assertJsonPath('estimate.basis', 'mixed')
            ->assertJsonPath('summary.all.orders', 9);

        $ads = collect($r->json('ads'))->keyBy('adId');
        // Exact : la seule commande au vrai `utm_content`.
        $this->assertSame(1, $ads['111']['orders']);
        $this->assertSame(0, $ads['222']['orders']);
        // Le 20 : 3/4 et 1/4 de 4 commandes ; le 21 : 3/4 et 1/4 de 2 commandes (clics 30 / 10).
        $e111 = $ads['111']['estimated'];
        $e222 = $ads['222']['estimated'];
        $this->assertEquals(3 + 1.5, $e111['orders']);
        $this->assertEquals(1 + 0.5, $e222['orders']);
        $this->assertEquals(1.5 + 0.8, $e111['delivered']); // 0.75 × 2 + 0.75 × 1 = 2.25 → 2.3
        $this->assertEquals(0.5 + 0.3, $e222['delivered']); // 0.25 × 2 + 0.25 × 1 = 0.75 → 0.8
        $this->assertEquals(0.8, $e111['returned']);
        $this->assertEquals(0.3, $e222['returned']);
        $this->assertSame(2250, $e111['deliveredBooksRevenue']);
        $this->assertSame(750, $e222['deliveredBooksRevenue']);
        $this->assertEqualsWithDelta(6, $e111['orders'] + $e222['orders'], 0.11);
        $this->assertSame(['orders', 'copies', 'confirmed', 'delivered', 'deliveredCopies', 'expectedCopies', 'returned', 'cancelled', 'pending', 'decided', 'deliveredBooksRevenue', 'liveBooksRevenue'], array_keys($e111));

        // Le 2 décembre : l'annonce a des achats, mais la commande de ce jour est d'APRÈS le suivi.
        $sources = collect($r->json('sources'))->keyBy('kind');
        $this->assertSame(['ad', 'meta', 'other', 'unknown', 'before'], $sources->keys()->all());
        $this->assertSame([1, 0, 0, 1, 7], $sources->pluck('orders')->all());

        // Seulement des achats : `purchases`. Aucun jour réparti : null.
        $this->withHeaders($this->admin())->getJson('/api/v1/admin/book-ads?from=2026-11-20&to=2026-11-20')
            ->assertJsonPath('estimate.basis', 'purchases')->assertJsonPath('estimate.distributed', 4);
        $none = $this->withHeaders($this->admin())->getJson('/api/v1/admin/book-ads?from=2026-11-22&to=2026-11-22')
            ->assertJsonPath('estimate.basis', null)->assertJsonPath('estimate.orders', 1)->assertJsonPath('estimate.distributed', 0);
        $this->assertSame([], $none->json('ads'));
    }

    public function test_les_etapes_de_la_page_toutes_sources_et_celles_de_meta(): void
    {
        $book = $this->book();
        $send = fn (string $step, array $source = []) => $this->postJson("/api/v1/books/{$book->slug}/events", ['step' => $step, 'source' => $source])->assertNoContent();
        $send('view', ['utmSource' => 'facebook', 'utmContent' => '120200000000001']);
        $send('view', ['metaClick' => true]);
        $send('view', ['utmSource' => 'google']);
        $send('view');
        $send('form_seen', ['utmContent' => '120200000000001']);
        $send('form_touched');
        $send('cta', ['metaClick' => true]);
        $send('whatsapp');

        $this->withHeaders($this->admin())->getJson('/api/v1/admin/book-ads')->assertOk()
            ->assertJsonPath('summary.steps.since', '2026-11-15')
            ->assertJsonPath('summary.steps.all', ['view' => 4, 'formSeen' => 1, 'formTouched' => 1, 'cta' => 1, 'whatsapp' => 1])
            ->assertJsonPath('summary.steps.meta', ['view' => 2, 'formSeen' => 1, 'formTouched' => 0, 'cta' => 1, 'whatsapp' => 0]);
        // Une période d'avant : rien dedans, mais `since` reste le premier jour compté.
        $this->withHeaders($this->admin())->getJson('/api/v1/admin/book-ads?from=2026-10-01&to=2026-10-31')->assertOk()
            ->assertJsonPath('summary.steps.since', '2026-11-15')->assertJsonPath('summary.steps.all.view', 0);
    }

    public function test_eleve_et_anonyme_refuses(): void
    {
        foreach ([['get', '/api/v1/admin/book-ads'], ['post', '/api/v1/admin/book-ads/sync'], ['post', '/api/v1/admin/book-ads/rate']] as [$method, $url]) {
            $this->json($method, $url)->assertUnauthorized();
        }
        $student = User::factory()->create(['role' => User::ROLE_STUDENT])->createToken('t')->plainTextToken;
        foreach ([['get', '/api/v1/admin/book-ads'], ['post', '/api/v1/admin/book-ads/sync'], ['post', '/api/v1/admin/book-ads/rate']] as [$method, $url]) {
            $this->withHeaders(['Authorization' => 'Bearer '.$student])->json($method, $url, ['rate' => 250])->assertForbidden();
        }
        $this->assertSame(0, MetaAdRate::count());
    }
}
