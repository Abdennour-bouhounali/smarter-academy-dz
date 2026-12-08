<?php

namespace Tests\Feature;

use App\Domain\Admin\ActivityLogger;
use App\Models\AdminActivityLog;
use App\Models\Book;
use App\Models\BookAdCost;
use App\Models\BookDirectSale;
use App\Models\BookExpense;
use App\Models\BookOrder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Les ventes hors du site, « مبيعاتي الخاصة », « من دفع » et « الحساب بيننا » (BOOKS_STORE.md §6decies) :
 * ce que le gestionnaire ne lit jamais, et la part de chacun, vérifiée à la main.
 */
class BookDirectSalesTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $manager;

    private Book $book;

    protected function setUp(): void
    {
        parent::setUp();
        // 10:00 UTC = 11:00 à Alger.
        $this->travelTo('2026-11-15 10:00:00');
        $this->admin = User::factory()->create(['role' => User::ROLE_ADMIN, 'email_verified_at' => now()]);
        $this->manager = User::factory()->create(['role' => User::ROLE_BOOK_MANAGER, 'email_verified_at' => now()]);
        $this->book = Book::firstOrCreate(['slug' => 'a'], ['title' => 'Livre A', 'price' => 1800, 'status' => 'published']);
    }

    /** Un même test parle au nom de DEUX comptes : avant chaque requête, la garde oublie le compte de la précédente. */
    public function json($method, $uri, array $data = [], array $headers = [], $options = 0)
    {
        $this->app['auth']->forgetGuards();

        return parent::json($method, $uri, $data, $headers, $options);
    }

    private function as(User $user): array
    {
        return ['Authorization' => 'Bearer '.$user->createToken('t')->plainTextToken];
    }

    private function sale(string $scope, int $quantity, int $unitPrice, array $over = []): BookDirectSale
    {
        return BookDirectSale::create($over + [
            'status' => 'sold', 'sold_on' => '2026-11-10', 'book_id' => $this->book->id, 'quantity' => $quantity, 'unit_price' => $unitPrice,
            'scope' => $scope, 'channel' => 'hand', 'created_by' => $this->admin->id,
        ]);
    }

    private function expense(array $row): BookExpense
    {
        return BookExpense::create($row + ['spent_on' => '2026-11-01', 'book_id' => null, 'label' => null, 'unit_of' => null, 'unit_price' => null, 'quantity' => null]);
    }

    private function deliveredOrder(int $quantity, int $unitPrice = 1800): void
    {
        BookOrder::create([
            'reference' => 'T-'.uniqid('', true), 'kind' => 'order', 'book_id' => $this->book->id, 'customer_name' => 'N', 'phone' => '0555000000',
            'wilaya' => 'Alger', 'wilaya_id' => 16, 'commune' => 'Bab Ezzouar', 'quantity' => $quantity, 'unit_price' => $unitPrice,
            'delivery_fee' => 500, 'delivery_mode' => 'home', 'call_status' => 'confirmed', 'delivery_status' => 'delivered',
        ]);
    }

    public function test_une_vente_ensemble_se_saisit(): void
    {
        foreach ([$this->admin] as $user) {
            $h = $this->as($user);
            $r = $this->withHeaders($h)->postJson('/api/v1/admin/book-direct-sales', [
                'date' => '2026-11-10', 'bookId' => $this->book->id, 'quantity' => 81, 'unitPrice' => 1300, 'buyerName' => 'مكتبة النور', 'channel' => "  bookshop\u{0007} ",
                'note' => 'مكتبة', 'amount' => 1, 'scope' => 'personal', 'status' => 'sold',
            ])->assertCreated();
            // Le montant est calculé ; plus de 80 exemplaires : 50 % ; l'encaisseur par défaut est celui qui saisit.
            $r->assertJsonPath('sale.amount', 105300)->assertJsonPath('sale.wholesale', true)->assertJsonPath('sale.sellerPercent', 50)
                ->assertJsonPath('sale.sellerRule', 'wholesale')->assertJsonPath('sale.agreedPercent', null)
                ->assertJsonPath('sale.channel', 'bookshop')->assertJsonPath('sale.collectedBy.id', $user->id)
                ->assertJsonPath('sale.collectedBy.side', $user->role === User::ROLE_ADMIN ? 'owner' : 'seller');
            $id = $r->json('sale.id');
            // Le périmètre vient de la route : `scope` du corps est ignoré.
            $this->assertSame('shared', BookDirectSale::find($id)->scope);

            $this->withHeaders($h)->putJson("/api/v1/admin/book-direct-sales/{$id}", [
                'date' => '2026-11-11', 'bookId' => $this->book->id, 'quantity' => 5, 'unitPrice' => 1800, 'buyerName' => 'مكتبة النور', 'channel' => 'في السوق',
                'sellerPercent' => 20, 'collectedBy' => $this->admin->id,
            ])->assertOk()->assertJsonPath('sale.amount', 9000)->assertJsonPath('sale.sellerPercent', 20)->assertJsonPath('sale.sellerRule', 'agreed')
                ->assertJsonPath('sale.wholesale', false)->assertJsonPath('sale.collectedBy.id', $this->admin->id);

            $list = $this->withHeaders($h)->getJson('/api/v1/admin/book-direct-sales?all=1')->assertOk()
                ->assertJsonPath('scope', 'shared')->assertJsonPath('from', '2026-11-11')->assertJsonCount(1, 'sales')
                ->assertJsonPath('summary.copies', 5)->assertJsonPath('summary.revenue', 9000)->assertJsonPath('summary.avgPrice', 1800)
                ->assertJsonPath('summary.collected.0.amount', 9000)->assertJsonPath('summary.collected.0.person.id', $this->admin->id)
                ->assertJsonPath('rule', ['capitalPercent' => 65, 'sellerPercent' => 40, 'wholesalePercent' => 50, 'wholesaleAbove' => 80]);
            $this->assertSame([...BookDirectSale::CHANNELS, 'في السوق'], $list->json('channels'));
            $this->assertCount(2, $list->json('people'));

            $this->withHeaders($h)->deleteJson("/api/v1/admin/book-direct-sales/{$id}")->assertNoContent();
        }
        $this->assertSame(0, BookDirectSale::count());
        $this->assertSame(2, AdminActivityLog::where('action', ActivityLogger::BOOK_DIRECT_SALE_SAVED)->count());
        $this->assertSame(1, AdminActivityLog::where('action', ActivityLogger::BOOK_DIRECT_SALE_DELETED)->count());
    }

    public function test_validation(): void
    {
        $h = $this->as($this->admin);
        $student = User::factory()->create(['role' => User::ROLE_STUDENT]);
        $post = fn (array $over) => $this->withHeaders($h)->postJson('/api/v1/admin/book-direct-sales', $over + [
            'date' => '2026-11-10', 'bookId' => $this->book->id, 'quantity' => 1, 'unitPrice' => 1800, 'buyerName' => 'مكتبة النور', 'channel' => 'hand', 'status' => 'sold',
        ]);
        $post(['status' => 'paid'])->assertStatus(422)->assertJsonValidationErrors('status');
        // L'acheteur est toujours nommé ; son téléphone, s'il existe, est un numéro.
        $post(['buyerName' => '  '])->assertStatus(422)->assertJsonValidationErrors('buyerName');
        $post(['buyerPhone' => 'abc'])->assertStatus(422)->assertJsonValidationErrors('buyerPhone');
        $post(['buyerPhone' => '12'])->assertStatus(422)->assertJsonValidationErrors('buyerPhone');
        $post(['quantity' => 0])->assertStatus(422)->assertJsonValidationErrors('quantity');
        $post(['unitPrice' => 0])->assertStatus(422)->assertJsonValidationErrors('unitPrice');
        $post(['bookId' => 99999])->assertStatus(422)->assertJsonValidationErrors('bookId');
        $post(['channel' => ''])->assertStatus(422)->assertJsonValidationErrors('channel');
        $post(['sellerPercent' => 101])->assertStatus(422)->assertJsonValidationErrors('sellerPercent');
        $post(['collectedBy' => $student->id])->assertStatus(422)->assertJsonValidationErrors('collectedBy');
        // Demain à Alger : refusé.
        $post(['date' => '2026-11-16'])->assertStatus(422)->assertJsonValidationErrors('date');
        $this->assertSame(0, BookDirectSale::count());
        $post([])->assertCreated()->assertJsonPath('sale.sellerPercent', 40)->assertJsonPath('sale.sellerRule', 'direct');
        $post(['buyerName' => "  أحمد\u{0007} ", 'buyerPhone' => ' 0555 12 34 56 '])->assertCreated()
            ->assertJsonPath('sale.buyerName', 'أحمد')->assertJsonPath('sale.buyerPhone', '0555 12 34 56');
        $post(['buyerPhone' => ''])->assertCreated()->assertJsonPath('sale.buyerName', 'مكتبة النور')->assertJsonPath('sale.buyerPhone', null);
    }

    public function test_les_ventes_personnelles_sont_a_l_administrateur_seul(): void
    {
        $admin = $this->as($this->admin);
        $manager = $this->as($this->manager);
        $body = ['date' => '2026-11-10', 'bookId' => $this->book->id, 'quantity' => 10, 'unitPrice' => 1500, 'buyerName' => 'مكتبة النور', 'channel' => 'school', 'sellerPercent' => 30, 'collectedBy' => $this->manager->id, 'status' => 'sold'];

        $r = $this->withHeaders($admin)->postJson('/api/v1/admin/book-personal-sales', $body)->assertCreated()
            ->assertJsonPath('sale.amount', 15000)->assertJsonMissingPath('sale.sellerPercent')->assertJsonMissingPath('sale.collectedBy');
        $id = $r->json('sale.id');
        $sale = BookDirectSale::find($id);
        // Ni part du vendeur ni encaisseur sur une vente personnelle.
        $this->assertSame(['personal', null, null], [$sale->scope, $sale->seller_percent, $sale->collected_by]);
        $this->withHeaders($admin)->getJson('/api/v1/admin/book-personal-sales?all=1')->assertOk()
            ->assertJsonPath('scope', 'personal')->assertJsonCount(1, 'sales')->assertJsonPath('summary.revenue', 15000)->assertJsonPath('people', []);

        // Le gestionnaire : la porte est fermée, et la route des ventes ensemble ne connaît pas cette vente.
        $this->withHeaders($manager)->getJson('/api/v1/admin/book-personal-sales')->assertForbidden();
        $this->withHeaders($manager)->postJson('/api/v1/admin/book-personal-sales', $body)->assertForbidden();
        $this->withHeaders($manager)->putJson("/api/v1/admin/book-personal-sales/{$id}", $body)->assertForbidden();
        $this->withHeaders($manager)->deleteJson("/api/v1/admin/book-personal-sales/{$id}")->assertForbidden();
        // « البيع المباشر » et « الحساب بيننا » sont à l'administrateur seul depuis le 2026-12-03.
        $this->withHeaders($manager)->getJson('/api/v1/admin/book-direct-sales?all=1')->assertForbidden();
        $this->withHeaders($manager)->postJson('/api/v1/admin/book-direct-sales', $body)->assertForbidden();
        $this->withHeaders($manager)->putJson("/api/v1/admin/book-direct-sales/{$id}", $body)->assertForbidden();
        $this->withHeaders($manager)->postJson("/api/v1/admin/book-direct-sales/{$id}/sold")->assertForbidden();
        $this->withHeaders($manager)->deleteJson("/api/v1/admin/book-direct-sales/{$id}")->assertForbidden();
        $this->withHeaders($manager)->getJson('/api/v1/admin/book-account?all=1')->assertForbidden();
        // La porte des ventes ensemble ne connaît pas une vente personnelle.
        $this->withHeaders($admin)->putJson("/api/v1/admin/book-direct-sales/{$id}", $body)->assertNotFound();
        // Et une vente ensemble ne se modifie pas par la porte personnelle.
        $shared = $this->sale('shared', 2, 1800);
        $this->withHeaders($admin)->deleteJson("/api/v1/admin/book-personal-sales/{$shared->id}")->assertNotFound();
        $this->assertSame(2, BookDirectSale::count());
    }

    /** Une vente se saisit d'abord comme une commande ; elle ne compte que le jour où l'argent est reçu. */
    public function test_une_commande_ne_compte_qu_une_fois_vendue(): void
    {
        $admin = $this->as($this->admin);
        $this->expense(['spent_on' => '2026-11-01', 'category' => 'printing', 'kind' => 'unit', 'unit_of' => 'copy', 'unit_price' => 200, 'quantity' => 100, 'amount' => 20000, 'paid_by' => $this->admin->id]);
        $body = ['date' => '2026-11-03', 'bookId' => $this->book->id, 'quantity' => 4, 'unitPrice' => 1500, 'buyerName' => 'مكتبة النور', 'channel' => 'school'];
        foreach (['book-direct-sales' => true, 'book-personal-sales' => false] as $door => $shared) {
            // Sans état : une commande, sans encaisseur.
            $r = $this->withHeaders($admin)->postJson("/api/v1/admin/{$door}", $body)->assertCreated()
                ->assertJsonPath('sale.status', 'pending')->assertJsonPath('sale.orderedOn', null);
            $id = $r->json('sale.id');
            $this->assertNull(BookDirectSale::find($id)->collected_by);
            // Elle est dans la liste quelle que soit la période, mais dans aucun chiffre.
            $this->withHeaders($admin)->getJson("/api/v1/admin/{$door}?from=2026-11-10&to=2026-11-15")->assertOk()
                ->assertJsonCount(1, 'sales')->assertJsonPath('sales.0.status', 'pending')
                ->assertJsonPath('summary.copies', 0)->assertJsonPath('summary.revenue', 0)
                ->assertJsonPath('summary.pending', ['sales' => 1, 'copies' => 4, 'amount' => 6000]);
            $this->withHeaders($admin)->getJson('/api/v1/admin/book-expenses?all=1')->assertOk()
                ->assertJsonPath('summary.deliveredCopies', 0)->assertJsonPath('stock.0.used', 0);
            $this->withHeaders($admin)->getJson('/api/v1/admin/book-account?all=1')->assertOk()->assertJsonPath('copies', 0);
            $this->assertSame([0, 0, 0], array_column($this->withHeaders($admin)->getJson('/api/v1/admin/book-analytics?all=1')->json('byType'), 'copies'));

            // L'argent est reçu : vendue aujourd'hui (le 15), la commande garde son jour.
            $this->withHeaders($admin)->postJson("/api/v1/admin/{$door}/{$id}/sold", ['date' => '2026-11-16'])->assertStatus(422);
            $sold = $this->withHeaders($admin)->postJson("/api/v1/admin/{$door}/{$id}/sold")->assertOk()
                ->assertJsonPath('sale.status', 'sold')->assertJsonPath('sale.date', '2026-11-15')->assertJsonPath('sale.orderedOn', '2026-11-03');
            if ($shared) {
                $sold->assertJsonPath('sale.collectedBy.id', $this->admin->id);
            }
            $this->withHeaders($admin)->postJson("/api/v1/admin/{$door}/{$id}/sold")->assertStatus(409);
            $this->withHeaders($admin)->getJson("/api/v1/admin/{$door}?from=2026-11-10&to=2026-11-15")->assertOk()
                ->assertJsonPath('summary.copies', 4)->assertJsonPath('summary.revenue', 6000)->assertJsonPath('summary.pending.sales', 0);
            $this->withHeaders($admin)->getJson('/api/v1/admin/book-expenses?all=1')->assertOk()->assertJsonPath('stock.0.used', 4);

            // Le formulaire peut la remettre en attente : elle ne compte plus, et n'a plus d'encaisseur.
            $this->withHeaders($admin)->putJson("/api/v1/admin/{$door}/{$id}", $body + ['status' => 'pending'])->assertOk()
                ->assertJsonPath('sale.status', 'pending')->assertJsonPath('sale.orderedOn', null)->assertJsonPath('sale.date', '2026-11-03');
            $this->assertNull(BookDirectSale::find($id)->collected_by);
            $this->withHeaders($admin)->getJson('/api/v1/admin/book-expenses?all=1')->assertOk()->assertJsonPath('stock.0.used', 0);
            // … ou la vendre avec un jour tapé.
            $this->withHeaders($admin)->putJson("/api/v1/admin/{$door}/{$id}", ['date' => '2026-11-12', 'status' => 'sold'] + $body)->assertOk()
                ->assertJsonPath('sale.status', 'sold')->assertJsonPath('sale.date', '2026-11-12')->assertJsonPath('sale.orderedOn', '2026-11-03');
            BookDirectSale::query()->delete();
        }
    }

    /** Stock 100 × 200 دج ; 3 livrés par le site, 5 vendus ensemble, 10 vendus seul (plus tôt que tout le reste). */
    public function test_le_gestionnaire_ne_voit_aucune_trace_des_ventes_personnelles(): void
    {
        $this->expense(['spent_on' => '2026-11-05', 'category' => 'printing', 'kind' => 'unit', 'unit_of' => 'copy', 'unit_price' => 200, 'quantity' => 100, 'amount' => 20000, 'paid_by' => $this->admin->id]);
        $this->expense(['spent_on' => '2026-11-06', 'category' => 'design', 'kind' => 'lump', 'amount' => 800, 'paid_by' => $this->manager->id]);
        $this->deliveredOrder(3, 1000);
        $this->sale('shared', 5, 1600);
        $this->sale('personal', 10, 1500, ['sold_on' => '2026-10-01']);

        $manager = $this->as($this->manager);
        // `scope=mine` demandé par le gestionnaire : ignoré. Sa période « tout » ne remonte pas à la vente personnelle d'octobre.
        $r = $this->withHeaders($manager)->getJson('/api/v1/admin/book-expenses?all=1&scope=mine')->assertOk()
            ->assertJsonPath('scope', 'together')->assertJsonPath('from', '2026-11-05')
            ->assertJsonPath('summary.deliveredCopies', 8)->assertJsonPath('summary.deliveredBooksRevenue', 11000)
            // 8 × 200 + 800
            ->assertJsonPath('summary.cost', 2400)->assertJsonPath('summary.profit', 8600)
            ->assertJsonPath('stock.0.used', 8)->assertJsonPath('stock.0.remaining', 92);
        $this->assertSame(['ads', 'direct'], array_column($r->json('byType'), 'type'));
        $this->assertStringNotContainsString('personal', $r->getContent());
        $analytics = $this->withHeaders($manager)->getJson('/api/v1/admin/book-analytics?all=1')->assertOk();
        $this->assertSame([['type' => 'ads', 'sales' => 1, 'copies' => 3, 'revenue' => 3000], ['type' => 'direct', 'sales' => 1, 'copies' => 5, 'revenue' => 8000]], $analytics->json('byType'));
        $this->withHeaders($this->as($this->admin))->getJson('/api/v1/admin/book-account?all=1')->assertOk()
            ->assertJsonPath('from', '2026-11-05')->assertJsonPath('copies', 8)->assertJsonPath('revenue', 11000);

        // L'administrateur : tout, ensemble, ou seul. Son stock compte TOUJOURS les 18 exemplaires sortis.
        $admin = $this->as($this->admin);
        $all = $this->withHeaders($admin)->getJson('/api/v1/admin/book-expenses?all=1')->assertOk()
            ->assertJsonPath('scope', 'all')->assertJsonPath('from', '2026-10-01')
            ->assertJsonPath('summary.deliveredCopies', 18)->assertJsonPath('summary.deliveredBooksRevenue', 26000)
            // 18 × 200 + 800
            ->assertJsonPath('summary.cost', 4400)->assertJsonPath('stock.0.used', 18)->assertJsonPath('stock.0.remaining', 82);
        $this->assertSame([3, 5, 10], array_column($all->json('byType'), 'copies'));
        // Le montant global se partage sur les exemplaires vendus ENSEMBLE : il va en entier au seul livre.
        $this->assertContains(['category' => 'design', 'basis' => 'shared', 'amount' => 800], $all->json('perBook.0.lines'));
        $this->withHeaders($admin)->getJson('/api/v1/admin/book-expenses?all=1&scope=together')->assertOk()
            ->assertJsonPath('summary.deliveredCopies', 8)->assertJsonPath('summary.cost', 2400)->assertJsonPath('stock.0.used', 18);
        // Seul : son capital est le stock de ses exemplaires — ni montant ni annonces.
        $mine = $this->withHeaders($admin)->getJson('/api/v1/admin/book-expenses?all=1&scope=mine')->assertOk()
            ->assertJsonPath('summary.deliveredCopies', 10)->assertJsonPath('summary.deliveredBooksRevenue', 15000)
            ->assertJsonPath('summary.cost', 2000)->assertJsonPath('summary.profit', 13000)->assertJsonPath('summary.spent', 20800)
            ->assertJsonPath('stock.0.used', 18);
        $this->assertSame([['category' => 'printing', 'basis' => 'copy', 'amount' => 2000]], $mine->json('perBook.0.lines'));
        // Un paiement d'annonces (10 $ × 100) : compté ensemble, jamais sous `mine`.
        $this->adCost('2026-11-07', 10, 100);
        $this->withHeaders($admin)->getJson('/api/v1/admin/book-expenses?all=1&scope=together')->assertOk()->assertJsonPath('summary.cost', 3400);
        $this->withHeaders($admin)->getJson('/api/v1/admin/book-expenses?all=1&scope=mine')->assertOk()->assertJsonPath('summary.cost', 2000);
        $this->assertSame(3, count($this->withHeaders($admin)->getJson('/api/v1/admin/book-analytics?all=1')->json('byType')));
    }

    public function test_qui_a_paye_une_depense(): void
    {
        $student = User::factory()->create(['role' => User::ROLE_STUDENT]);
        $manager = $this->as($this->manager);
        $body = ['date' => '2026-11-10', 'category' => 'packaging', 'kind' => 'lump', 'amount' => 700];

        // Sans choix : celui qui saisit.
        $id = $this->withHeaders($manager)->postJson('/api/v1/admin/book-expenses', $body)->assertCreated()
            ->assertJsonPath('expense.paidBy.id', $this->manager->id)->assertJsonPath('expense.paidBy.side', 'seller')->json('expense.id');
        $this->withHeaders($manager)->postJson('/api/v1/admin/book-expenses', $body + ['paidBy' => $student->id])->assertStatus(422)->assertJsonValidationErrors('paidBy');
        // Le gestionnaire saisit une dépense payée par l'administrateur ; une modification sans `paidBy` le garde.
        $this->withHeaders($manager)->putJson("/api/v1/admin/book-expenses/{$id}", $body + ['paidBy' => $this->admin->id])->assertOk()
            ->assertJsonPath('expense.paidBy.id', $this->admin->id)->assertJsonPath('expense.paidBy.side', 'owner');
        $this->withHeaders($manager)->putJson("/api/v1/admin/book-expenses/{$id}", ['amount' => 900] + $body)->assertOk()
            ->assertJsonPath('expense.paidBy.id', $this->admin->id)->assertJsonPath('expense.amount', 900);
        $this->expense(['spent_on' => '2026-11-12', 'category' => 'tools', 'kind' => 'lump', 'amount' => 300, 'paid_by' => $this->manager->id]);

        $r = $this->withHeaders($manager)->getJson('/api/v1/admin/book-expenses?all=1')->assertOk();
        $this->assertSame([
            ['paidBy' => ['id' => $this->admin->id, 'name' => trim($this->admin->first_name.' '.$this->admin->last_name), 'side' => 'owner'], 'amount' => 900, 'count' => 1],
            ['paidBy' => ['id' => $this->manager->id, 'name' => trim($this->manager->first_name.' '.$this->manager->last_name), 'side' => 'seller'], 'amount' => 300, 'count' => 1],
        ], $r->json('byPayer'));
        $this->assertSame([$this->admin->id, $this->manager->id], array_column($r->json('people'), 'id'));
    }

    /**
     * L'exemple montré au propriétaire (2026-12-03), au dinar près.
     * Capital : impression 211 × 350 = 73 850 (propriétaire) ; emballage 90 colis × 20 = 1 800 (vendeur) ; design 15 000
     * (propriétaire) ; transport 8 000 (vendeur) ; annonces 314 USD × 100 = 31 400 (saisies à la main ; vendeur, la règle par défaut).
     * → 88 850 / 41 200, coût 130 050 ; valeur 172 800 + 130 000 + 16 000 + 9 000 = 327 800 ; bénéfice 197 750.
     * Capital 65 % = 128 538 → vendeur 40 721. Travail = 69 212 ; part du vendeur pondérée
     * (172 800 × 40 + 130 000 × 50 + 16 000 × 40 + 9 000 × 20) ÷ 327 800 = 43,417 % → 30 050.
     */
    public function test_la_part_de_chacun(): void
    {
        $this->expense(['category' => 'printing', 'book_id' => $this->book->id, 'kind' => 'unit', 'unit_of' => 'copy', 'unit_price' => 350, 'quantity' => 500, 'amount' => 175000, 'paid_by' => $this->admin->id]);
        $this->expense(['category' => 'packaging', 'kind' => 'unit', 'unit_of' => 'parcel', 'unit_price' => 20, 'quantity' => 1000, 'amount' => 20000, 'paid_by' => $this->manager->id]);
        $this->expense(['category' => 'design', 'kind' => 'lump', 'amount' => 15000, 'paid_by' => $this->admin->id]);
        $this->expense(['category' => 'other', 'kind' => 'lump', 'amount' => 8000, 'paid_by' => $this->manager->id]);
        $this->adCost('2026-11-08', 157, 100);
        $this->adCost('2026-11-12', 157, 100);
        // 90 colis, 96 exemplaires livrés à 1 800 دج.
        foreach (range(1, 90) as $i) {
            $this->deliveredOrder($i <= 6 ? 2 : 1);
        }
        $this->sale('shared', 100, 1300, ['channel' => 'bookshop', 'collected_by' => $this->manager->id]);
        $this->sale('shared', 10, 1600, ['channel' => 'library', 'collected_by' => $this->manager->id]);
        $this->sale('shared', 5, 1800, ['seller_percent' => 20, 'collected_by' => $this->admin->id]);
        // 55 exemplaires vendus seul : ils n'entrent dans RIEN de ce compte.
        $this->sale('personal', 55, 1582);

        foreach ([$this->admin] as $user) {
            $r = $this->withHeaders($this->as($user))->getJson('/api/v1/admin/book-account?from=2026-11-01&to=2026-11-15')->assertOk()
                ->assertJsonPath('copies', 211)->assertJsonPath('revenue', 327800)->assertJsonPath('cost', 130050)->assertJsonPath('profit', 197750)
                ->assertJsonPath('rule', ['capitalPercent' => 65, 'sellerPercent' => 40, 'wholesalePercent' => 50, 'wholesaleAbove' => 80, 'workPercent' => 35])
                ->assertJsonPath('ruleChangedInPeriod', false)->assertJsonPath('shareRule.rules', [])
                ->assertJsonPath('capital.owner', 88850)->assertJsonPath('capital.seller', 41200)->assertJsonPath('capital.sellerShare', 0.3168)
                ->assertJsonPath('adPayer.sellerPercent', 100)->assertJsonPath('adPayer.rules', [])->assertJsonPath('ads', ['hasCosts' => true]);
            $this->assertEqualsCanonicalizing([
                ['category' => 'printing', 'owner' => 73850, 'seller' => 0],
                ['category' => 'meta_ads', 'owner' => 0, 'seller' => 31400],
                ['category' => 'design', 'owner' => 15000, 'seller' => 0],
                ['category' => 'other', 'owner' => 0, 'seller' => 8000],
                ['category' => 'packaging', 'owner' => 0, 'seller' => 1800],
            ], $r->json('capital.lines'));
            $this->assertSame([
                'capitalPart' => 128538, 'workPart' => 69212, 'sellerWorkShare' => 0.4342,
                'owner' => ['capital' => 87817, 'work' => 39162, 'total' => 126979],
                'seller' => ['capital' => 40721, 'work' => 30050, 'total' => 70771],
            ], $r->json('shares'));
            $this->assertSame([
                ['type' => 'ads', 'channel' => null, 'rule' => 'ecommerce', 'sellerPercent' => 40, 'sales' => 90, 'copies' => 96, 'revenue' => 172800],
                ['type' => 'direct', 'channel' => 'bookshop', 'rule' => 'wholesale', 'sellerPercent' => 50, 'sales' => 1, 'copies' => 100, 'revenue' => 130000],
                ['type' => 'direct', 'channel' => 'library', 'rule' => 'direct', 'sellerPercent' => 40, 'sales' => 1, 'copies' => 10, 'revenue' => 16000],
                ['type' => 'direct', 'channel' => 'hand', 'rule' => 'agreed', 'sellerPercent' => 20, 'sales' => 1, 'copies' => 5, 'revenue' => 9000],
            ], $r->json('ways'));
            $this->assertSame([146000, 9000], array_column($r->json('collected'), 'amount'));
            $this->assertStringNotContainsString('personal', $r->getContent());
        }
    }

    public function test_qui_paie_les_annonces_et_une_perte(): void
    {
        // Chaque paiement des annonces est partagé selon la règle de SON jour.
        $this->adCost('2026-11-08', 10, 100);
        $this->adCost('2026-11-12', 30, 100);
        $this->deliveredOrder(1, 1000);
        $admin = $this->as($this->admin);
        $this->withHeaders($admin)->getJson('/api/v1/admin/book-account?from=2026-11-13&to=2026-11-15')->assertOk()->assertJsonPath('ads', ['hasCosts' => false]);

        // Le gestionnaire ne change pas la règle ; l'administrateur oui : à partir du 10, moitié-moitié.
        $this->withHeaders($this->as($this->manager))->postJson('/api/v1/admin/book-ad-payer', ['effectiveFrom' => '2026-11-10', 'sellerPercent' => 50])->assertForbidden();
        $this->withHeaders($admin)->postJson('/api/v1/admin/book-ad-payer', ['effectiveFrom' => '2026-11-10', 'sellerPercent' => 101])->assertStatus(422);
        $this->withHeaders($admin)->postJson('/api/v1/admin/book-ad-payer', ['effectiveFrom' => '2026-11-10', 'sellerPercent' => 50])->assertOk()->assertJsonPath('sellerPercent', 50);
        // Le même jour corrigé : une seule ligne.
        $this->withHeaders($admin)->postJson('/api/v1/admin/book-ad-payer', ['effectiveFrom' => '2026-11-10', 'sellerPercent' => 50])->assertOk();
        $this->assertSame(2, AdminActivityLog::where('action', ActivityLogger::BOOK_AD_PAYER_CHANGED)->count());

        // Annonces 1 000 (vendeur) + 3 000 (moitié-moitié) = 4 000 ; valeur 1 000 : une perte, aucune part.
        $r = $this->withHeaders($admin)->getJson('/api/v1/admin/book-account?from=2026-11-01&to=2026-11-15')->assertOk()
            ->assertJsonPath('capital.owner', 1500)->assertJsonPath('capital.seller', 2500)->assertJsonPath('cost', 4000)
            ->assertJsonPath('profit', -3000)->assertJsonPath('shares', null)->assertJsonPath('adPayer.sellerPercent', 50)
            ->assertJsonCount(1, 'adPayer.rules')->assertJsonPath('adPayer.rules.0.effectiveFrom', '2026-11-10');
        $this->assertSame([['category' => 'meta_ads', 'owner' => 1500, 'seller' => 2500]], $r->json('capital.lines'));
    }

    /**
     * L'accord change le 2026-11-10 (« after 1000 sold copies ») : capital 50 %, vendeur 60 %, gros 70 % au-delà de 20.
     * Avant : une vente de 30 à 40 % ; après : une vente de 30 (gros, 70 %) et une de 10 (60 %), 1 000 دج l'exemplaire.
     */
    public function test_l_accord_se_modifie_a_partir_d_un_jour(): void
    {
        $terms = ['effectiveFrom' => '2026-11-10', 'capitalPercent' => 50, 'sellerPercent' => 60, 'wholesalePercent' => 70, 'wholesaleAbove' => 20];
        $this->withHeaders($this->as($this->manager))->postJson('/api/v1/admin/book-share-rule', $terms)->assertForbidden();
        $admin = $this->as($this->admin);
        $this->withHeaders($admin)->postJson('/api/v1/admin/book-share-rule', ['capitalPercent' => 101] + $terms)->assertStatus(422);
        $this->withHeaders($admin)->postJson('/api/v1/admin/book-share-rule', $terms)->assertOk()->assertJsonPath('rule.sellerPercent', 60);
        $this->withHeaders($admin)->postJson('/api/v1/admin/book-share-rule', $terms)->assertOk();
        $this->assertSame(2, AdminActivityLog::where('action', ActivityLogger::BOOK_SHARE_RULE_CHANGED)->count());

        $this->sale('shared', 30, 1000, ['sold_on' => '2026-11-09']);
        $this->sale('shared', 30, 1000, ['sold_on' => '2026-11-10']);
        $this->sale('shared', 10, 1000, ['sold_on' => '2026-11-12']);

        $list = $this->withHeaders($admin)->getJson('/api/v1/admin/book-direct-sales?all=1')->assertOk()
            ->assertJsonPath('rule', ['capitalPercent' => 50, 'sellerPercent' => 60, 'wholesalePercent' => 70, 'wholesaleAbove' => 20])
            ->assertJsonPath('summary.wholesaleCopies', 30);
        $this->assertSame([[60, 'direct'], [70, 'wholesale'], [40, 'direct']], array_map(fn ($s) => [$s['sellerPercent'], $s['sellerRule']], $list->json('sales')));

        // Aucun coût : bénéfice 70 000 ; capital 50 % = 35 000 (aucun capital payé : au propriétaire) ; travail 35 000,
        // part du vendeur (30 × 40 + 30 × 70 + 10 × 60) ÷ 70 = 55,71 % → 19 500.
        $this->withHeaders($admin)->getJson('/api/v1/admin/book-account?from=2026-11-01&to=2026-11-15')->assertOk()
            ->assertJsonPath('rule.capitalPercent', 50)->assertJsonPath('rule.workPercent', 50)->assertJsonPath('ruleChangedInPeriod', true)
            ->assertJsonPath('shareRule.current.sellerPercent', 60)->assertJsonPath('shareRule.rules.0.effectiveFrom', '2026-11-10')
            ->assertJsonPath('shares.capitalPart', 35000)->assertJsonPath('shares.workPart', 35000)->assertJsonPath('shares.sellerWorkShare', 0.5571)
            ->assertJsonPath('shares.seller', ['capital' => 0, 'work' => 19500, 'total' => 19500])->assertJsonPath('shares.owner.total', 50500);
        // Une période d'avant le changement garde l'accord de départ.
        $this->withHeaders($admin)->getJson('/api/v1/admin/book-account?from=2026-11-01&to=2026-11-09')->assertOk()
            ->assertJsonPath('rule.capitalPercent', 65)->assertJsonPath('ruleChangedInPeriod', false)
            ->assertJsonPath('shares.seller.work', 4200)->assertJsonPath('shares.capitalPart', 19500);
    }

    /** Un paiement des annonces saisi sur « تكاليف الإعلانات » (§6duodecies). */
    private function adCost(string $date, float $usd, float $rate): void
    {
        BookAdCost::create(['spent_on' => $date, 'usd' => $usd, 'rate' => $rate, 'amount' => BookAdCost::amountOf($usd, $rate)]);
    }
}
