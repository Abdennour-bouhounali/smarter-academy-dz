<?php

namespace Tests\Feature;

use App\Domain\Admin\ActivityLogger;
use App\Models\AdminActivityLog;
use App\Models\Book;
use App\Models\BookExpense;
use App\Models\BookOrder;
use App\Models\MetaAdInsight;
use App\Models\MetaAdRate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** « المصاريف » : les dépenses du projet des livres et le coût de chaque livre (ExpenseAnalytics). */
class BookExpensesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // 10:00 UTC = 11:00 à Alger.
        $this->travelTo('2026-11-15 10:00:00');
    }

    private function as(string $role): array
    {
        return ['Authorization' => 'Bearer '.User::factory()->create(['role' => $role, 'email_verified_at' => now()])->createToken('t')->plainTextToken];
    }

    private function book(string $slug, string $title): Book
    {
        return Book::firstOrCreate(['slug' => $slug], ['title' => $title, 'price' => 1000, 'status' => 'published']);
    }

    private function order(Book $book, array $over = [], ?string $createdAt = null): BookOrder
    {
        $o = BookOrder::create($over + [
            'reference' => 'T-'.uniqid(), 'kind' => 'order', 'book_id' => $book->id, 'customer_name' => 'N', 'phone' => '0555000000',
            'wilaya' => 'Alger', 'wilaya_id' => 16, 'commune' => 'Bab Ezzouar', 'quantity' => 1, 'unit_price' => 1000,
            'delivery_fee' => 500, 'delivery_mode' => 'home', 'call_status' => 'confirmed',
        ]);
        if ($createdAt !== null) {
            $o->forceFill(['created_at' => $createdAt])->save();
        }

        return $o;
    }

    private function expense(array $row): BookExpense
    {
        return BookExpense::create($row + ['book_id' => null, 'label' => null, 'unit_of' => null, 'unit_price' => null, 'quantity' => null]);
    }

    private function insight(string $date, float $spend): void
    {
        MetaAdInsight::create([
            'date' => $date, 'account_id' => '123', 'campaign_id' => '900', 'campaign_name' => 'C', 'adset_id' => '800',
            'adset_name' => 'E', 'ad_id' => '111', 'ad_name' => 'A', 'spend' => $spend, 'currency' => 'USD',
            'impressions' => 1000, 'link_clicks' => 20, 'landing_page_views' => 15, 'view_content' => 10, 'initiate_checkout' => 4,
            'purchases' => 2, 'purchase_value' => 2000,
        ]);
    }

    public function test_admin_et_gestionnaire_saisissent_modifient_et_suppriment(): void
    {
        $book = $this->book('a', 'Livre A');
        foreach ([User::ROLE_ADMIN, User::ROLE_BOOK_MANAGER] as $role) {
            $h = $this->as($role);
            $r = $this->withHeaders($h)->postJson('/api/v1/admin/book-expenses', [
                'date' => '2026-11-10', 'category' => "  تغليف\u{0007} خاص  ", 'bookId' => $book->id, 'label' => 'علب',
                'kind' => 'unit', 'unitPrice' => 12.345, 'quantity' => 3, 'unitOf' => 'parcel', 'amount' => 999999,
            ])->assertCreated();
            // Le serveur calcule le montant : 12.35 × 3 = 37.05 → 37 ; le montant envoyé est ignoré.
            $r->assertJsonPath('expense.amount', 37)->assertJsonPath('expense.unitPrice', 12.35)->assertJsonPath('expense.quantity', 3)
                ->assertJsonPath('expense.category', 'تغليف خاص')->assertJsonPath('expense.bookTitle', 'Livre A')
                ->assertJsonPath('expense.kind', 'unit')->assertJsonPath('expense.unitOf', 'parcel')->assertJsonPath('expense.date', '2026-11-10');
            $this->assertNotNull($r->json('expense.by'));
            $id = $r->json('expense.id');
            $this->withHeaders($h)->getJson('/api/v1/admin/book-expenses?all=1')->assertOk()
                ->assertJsonPath('expenses.0.id', $id)->assertJsonPath('categories', [...BookExpense::CATEGORIES, 'تغليف خاص']);

            // Devenu un montant : les champs d'unité repassent à NULL.
            $this->withHeaders($h)->putJson("/api/v1/admin/book-expenses/{$id}", [
                'date' => '2026-11-11', 'category' => 'design', 'bookId' => null, 'kind' => 'lump', 'amount' => 4500, 'quantity' => 7,
            ])->assertOk()->assertJsonPath('expense.amount', 4500)->assertJsonPath('expense.unitPrice', null)
                ->assertJsonPath('expense.quantity', null)->assertJsonPath('expense.unitOf', null)->assertJsonPath('expense.bookId', null);
            // La catégorie libre n'est plus utilisée : seules les 7 restent.
            $this->withHeaders($h)->getJson('/api/v1/admin/book-expenses?all=1')->assertOk()->assertJsonPath('categories', BookExpense::CATEGORIES);

            $this->withHeaders($h)->deleteJson("/api/v1/admin/book-expenses/{$id}")->assertNoContent();
            $this->assertNull(BookExpense::find($id));
        }
        $this->assertSame(4, AdminActivityLog::where('action', ActivityLogger::BOOK_EXPENSE_SAVED)->count());
        $this->assertSame(2, AdminActivityLog::where('action', ActivityLogger::BOOK_EXPENSE_DELETED)->count());
        $this->withHeaders($this->as(User::ROLE_ADMIN))->putJson('/api/v1/admin/book-expenses/99999', [
            'date' => '2026-11-11', 'category' => 'design', 'kind' => 'lump', 'amount' => 1,
        ])->assertNotFound();
    }

    public function test_eleve_et_enseignant_sont_refuses(): void
    {
        foreach ([User::ROLE_STUDENT, User::ROLE_TEACHER] as $role) {
            $h = $this->as($role);
            $this->withHeaders($h)->getJson('/api/v1/admin/book-expenses')->assertForbidden();
            $this->withHeaders($h)->postJson('/api/v1/admin/book-expenses', ['date' => '2026-11-10', 'category' => 'ads', 'kind' => 'lump', 'amount' => 5])->assertForbidden();
        }
        $this->assertSame(0, BookExpense::count());
    }

    public function test_validation(): void
    {
        $h = $this->as(User::ROLE_ADMIN);
        $post = fn (array $body) => $this->withHeaders($h)->postJson('/api/v1/admin/book-expenses', $body + ['date' => '2026-11-10', 'category' => 'printing']);

        $post(['kind' => 'unit', 'unitPrice' => 100, 'unitOf' => 'copy'])->assertStatus(422)->assertJsonValidationErrors('quantity');
        $post(['kind' => 'unit', 'quantity' => 3, 'unitPrice' => 100, 'unitOf' => 'box'])->assertStatus(422)->assertJsonValidationErrors('unitOf');
        $post(['kind' => 'unit', 'quantity' => 3, 'unitPrice' => 0, 'unitOf' => 'copy'])->assertStatus(422)->assertJsonValidationErrors('unitPrice');
        $post(['kind' => 'lump'])->assertStatus(422)->assertJsonValidationErrors('amount');
        $post(['kind' => 'lump', 'amount' => 0])->assertStatus(422)->assertJsonValidationErrors('amount');
        $post(['kind' => 'gift', 'amount' => 5])->assertStatus(422)->assertJsonValidationErrors('kind');
        $post(['kind' => 'lump', 'amount' => 5, 'bookId' => 99999])->assertStatus(422)->assertJsonValidationErrors('bookId');
        $post(['kind' => 'lump', 'amount' => 5, 'category' => str_repeat('م', 61)])->assertStatus(422)->assertJsonValidationErrors('category');
        $post(['kind' => 'lump', 'amount' => 5, 'category' => 'meta_ads'])->assertStatus(422)->assertJsonValidationErrors('category');
        // Demain à Alger : refusé ; aujourd'hui : accepté.
        $this->withHeaders($h)->postJson('/api/v1/admin/book-expenses', ['date' => '2026-11-16', 'category' => 'ads', 'kind' => 'lump', 'amount' => 5])
            ->assertStatus(422)->assertJsonValidationErrors('date');
        $this->withHeaders($h)->postJson('/api/v1/admin/book-expenses', ['date' => '2026-11-15', 'category' => 'ads', 'kind' => 'lump', 'amount' => 5])
            ->assertCreated();
        $this->assertSame(1, BookExpense::count());
    }

    /**
     * Les règles, avec des petits nombres vérifiés à la main (voir le docblock d'ExpenseAnalytics).
     * Période 2026-11-01 → 2026-11-15.
     */
    public function test_le_cout_de_chaque_livre(): void
    {
        $a = $this->book('a', 'Livre A');
        $b = $this->book('b', 'Livre B');

        // Un tirage d'octobre pour A (avant la période : son prix unitaire sert quand même) — 200 دج l'exemplaire.
        $this->expense(['spent_on' => '2026-10-01', 'category' => 'printing', 'book_id' => $a->id, 'kind' => 'unit', 'unit_of' => 'copy', 'unit_price' => 200, 'quantity' => 100, 'amount' => 20000]);
        // Un tirage global (300 دج) : A a le sien, il ne sert qu'à B.
        $this->expense(['spent_on' => '2026-11-02', 'category' => 'printing', 'kind' => 'unit', 'unit_of' => 'copy', 'unit_price' => 300, 'quantity' => 10, 'amount' => 3000]);
        // L'emballage, par colis, global : 50.5 دج.
        $this->expense(['spent_on' => '2026-11-03', 'category' => 'packaging', 'kind' => 'unit', 'unit_of' => 'parcel', 'unit_price' => 50.5, 'quantity' => 20, 'amount' => 1010]);
        $this->expense(['spent_on' => '2026-11-04', 'category' => 'design', 'book_id' => $a->id, 'kind' => 'lump', 'amount' => 600]);
        $this->expense(['spent_on' => '2026-11-05', 'category' => 'tools', 'kind' => 'lump', 'amount' => 900]);
        // Un montant d'octobre : hors période, jamais imputé en novembre.
        $this->expense(['spent_on' => '2026-10-10', 'category' => 'other', 'kind' => 'lump', 'amount' => 5000]);

        // Meta : 10 + 2 USD à 250 دج = 3000 دج.
        MetaAdRate::create(['rate' => 250, 'effective_from' => '2026-11-01']);
        $this->insight('2026-11-10', 10);
        $this->insight('2026-11-12', 2);

        // A : 2 + 1 exemplaires livrés (2000 + 1200 دج), un colis retourné. B : 1 livré, 2 en route, 1 en attente.
        $this->order($a, ['quantity' => 2, 'delivery_status' => 'delivered']);
        $this->order($a, ['quantity' => 1, 'unit_price' => 1200, 'delivery_status' => 'delivered']);
        $this->order($a, ['quantity' => 1, 'delivery_status' => 'returned']);
        $this->order($b, ['quantity' => 1, 'delivery_status' => 'delivered']);
        $this->order($b, ['quantity' => 2, 'delivery_status' => 'in_transit']);
        $this->order($b, ['quantity' => 1, 'call_status' => 'new'], '2026-11-14 12:00:00');
        // Une commande d'octobre : hors période, mais elle a consommé du stock.
        $this->order($a, ['quantity' => 3, 'delivery_status' => 'delivered'], '2026-10-20 12:00:00');

        $r = $this->withHeaders($this->as(User::ROLE_ADMIN))->getJson('/api/v1/admin/book-expenses?from=2026-11-01&to=2026-11-15')->assertOk()
            ->assertJsonPath('from', '2026-11-01')->assertJsonPath('to', '2026-11-15')->assertJsonPath('days', 15)
            ->assertJsonCount(2, 'books')->assertJsonCount(4, 'expenses')
            ->assertJsonPath('expenses.0.category', 'tools')->assertJsonPath('expenses.3.category', 'printing')
            ->assertJsonPath('ads', ['configured' => false, 'hasRate' => true, 'spend' => 12, 'currency' => 'USD', 'spendDzd' => 3000]);

        $this->assertSame([
            'spent' => 5510, 'adsSpendDzd' => 3000, 'totalSpent' => 8510, 'deliveredCopies' => 4, 'deliveredBooksRevenue' => 4200,
            // unités imputées 600 + 151.5 + 300 + 101 ; montants 600 + 900 ; Meta 3000 → 5652.5
            'cost' => 5653, 'costPerCopy' => 1413, 'profit' => -1453,
            // 94 × 200 + 7 × 300 + 14 × 50.5
            'stockValue' => 21607,
        ], $r->json('summary'));

        $byCat = collect($r->json('byCategory'))->keyBy('category');
        $this->assertSame(['category' => 'meta_ads', 'amount' => 3000, 'count' => 0, 'auto' => true], $byCat['meta_ads']);
        $this->assertSame(['category' => 'packaging', 'amount' => 1010, 'count' => 1, 'auto' => false], $byCat['packaging']);
        $this->assertCount(5, $byCat);
        $this->assertFalse($byCat->has('other'));
        $this->assertSame([['month' => '2026-11', 'amount' => 5510, 'ads' => 3000]], $r->json('byMonth'));

        $perBook = collect($r->json('perBook'))->keyBy('bookId');
        $this->assertSame($a->id, $r->json('perBook.0.bookId'));
        $bookA = $perBook[$a->id];
        $this->assertSame([3, 2, 3, 3200, 1067, 4277, 1426, -359, -1077, false], [
            $bookA['deliveredCopies'], $bookA['deliveredOrders'], $bookA['shippedParcels'], $bookA['deliveredBooksRevenue'], $bookA['avgPrice'],
            $bookA['cost'], $bookA['costPerCopy'], $bookA['marginPerCopy'], $bookA['profit'], $bookA['missingCopyCost'],
        ]);
        $this->assertEqualsCanonicalizing([
            ['category' => 'meta_ads', 'basis' => 'ads', 'amount' => 2250],
            ['category' => 'tools', 'basis' => 'shared', 'amount' => 675],
            ['category' => 'printing', 'basis' => 'copy', 'amount' => 600],
            ['category' => 'design', 'basis' => 'direct', 'amount' => 600],
            ['category' => 'packaging', 'basis' => 'parcel', 'amount' => 152],
        ], $bookA['lines']);
        $bookB = $perBook[$b->id];
        $this->assertSame([1, 1, 2, 1000, 1000, 1376, 1376, -376, -376], [
            $bookB['deliveredCopies'], $bookB['deliveredOrders'], $bookB['shippedParcels'], $bookB['deliveredBooksRevenue'], $bookB['avgPrice'],
            $bookB['cost'], $bookB['costPerCopy'], $bookB['marginPerCopy'], $bookB['profit'],
        ]);
        $this->assertSame([
            ['category' => 'meta_ads', 'basis' => 'ads', 'amount' => 750],
            ['category' => 'printing', 'basis' => 'copy', 'amount' => 300],
            ['category' => 'tools', 'basis' => 'shared', 'amount' => 225],
            ['category' => 'packaging', 'basis' => 'parcel', 'amount' => 101],
        ], $bookB['lines']);

        // Le stock : toutes les commandes jusqu'au 15 (celle d'octobre comprise).
        $this->assertSame([
            ['bookId' => null, 'bookTitle' => null, 'category' => 'packaging', 'unitOf' => 'parcel', 'bought' => 20, 'amount' => 1010, 'avgUnitPrice' => 50.5, 'used' => 6, 'enRoute' => 0, 'remaining' => 14, 'value' => 707],
            ['bookId' => null, 'bookTitle' => null, 'category' => 'printing', 'unitOf' => 'copy', 'bought' => 10, 'amount' => 3000, 'avgUnitPrice' => 300, 'used' => 1, 'enRoute' => 2, 'remaining' => 7, 'value' => 2100],
            ['bookId' => $a->id, 'bookTitle' => 'Livre A', 'category' => 'printing', 'unitOf' => 'copy', 'bought' => 100, 'amount' => 20000, 'avgUnitPrice' => 200, 'used' => 6, 'enRoute' => 0, 'remaining' => 94, 'value' => 18800],
        ], $r->json('stock'));

        // `all` : depuis la première dépense (1er octobre). Octobre seul : le montant global va au seul livre livré (A).
        $this->withHeaders($this->as(User::ROLE_ADMIN))->getJson('/api/v1/admin/book-expenses?all=1')->assertOk()
            ->assertJsonPath('from', '2026-10-01')->assertJsonPath('summary.spent', 30510);
        $oct = $this->withHeaders($this->as(User::ROLE_ADMIN))->getJson('/api/v1/admin/book-expenses?from=2026-10-01&to=2026-10-31')->assertOk();
        $this->assertSame(5600, $oct->json('perBook.0.cost'));
        $this->assertSame(['spent' => 25000, 'adsSpendDzd' => 0, 'totalSpent' => 25000, 'deliveredCopies' => 3, 'deliveredBooksRevenue' => 3000,
            'cost' => 5600, 'costPerCopy' => 1867, 'profit' => -2600, 'stockValue' => 19400], $oct->json('summary'));
        // Un taux existe, aucune dépense Meta en octobre : 0, pas null.
        $this->assertSame(0, $oct->json('ads.spendDzd'));
        $this->assertCount(1, $oct->json('perBook'));
        // En octobre, le tirage global de novembre n'existe pas encore : seul le groupe de A.
        $this->assertCount(1, $oct->json('stock'));
    }

    public function test_sans_exemplaire_livre_les_ratios_sont_nuls(): void
    {
        $a = $this->book('a', 'Livre A');
        $b = $this->book('b', 'Livre B');
        $this->expense(['spent_on' => '2026-11-05', 'category' => 'tools', 'kind' => 'lump', 'amount' => 900]);
        // L'impression de B n'a jamais été saisie, celle de A oui.
        $this->expense(['spent_on' => '2026-11-05', 'category' => 'printing', 'book_id' => $a->id, 'kind' => 'unit', 'unit_of' => 'copy', 'unit_price' => 100, 'quantity' => 5, 'amount' => 500]);
        $this->order($b, ['call_status' => 'new'], '2026-11-14 12:00:00');

        $r = $this->withHeaders($this->as(User::ROLE_ADMIN))->getJson('/api/v1/admin/book-expenses?from=2026-11-05&to=2026-11-14')->assertOk()
            ->assertJsonPath('ads.spendDzd', null)->assertJsonPath('ads.hasRate', false)
            ->assertJsonPath('summary.costPerCopy', null)->assertJsonPath('summary.cost', 900)->assertJsonPath('summary.spent', 1400)
            ->assertJsonPath('summary.profit', -900)->assertJsonPath('summary.stockValue', 500);
        // B a une commande, aucun exemplaire livré : ses ratios sont nuls, rien ne lui est imputé.
        $this->assertSame([[
            'bookId' => $b->id, 'title' => 'Livre B', 'deliveredCopies' => 0, 'deliveredOrders' => 0, 'shippedParcels' => 0,
            'deliveredBooksRevenue' => 0, 'avgPrice' => null, 'lines' => [], 'cost' => 0, 'costPerCopy' => null, 'marginPerCopy' => null,
            'profit' => 0, 'missingCopyCost' => false,
        ]], $r->json('perBook'));

        // Livré sans tirage saisi : `missingCopyCost`.
        $this->order($b, ['delivery_status' => 'delivered']);
        $r = $this->withHeaders($this->as(User::ROLE_ADMIN))->getJson('/api/v1/admin/book-expenses?from=2026-11-05&to=2026-11-15')->assertOk();
        $this->assertTrue($r->json('perBook.0.missingCopyCost'));
        $this->assertSame([['category' => 'tools', 'basis' => 'shared', 'amount' => 900]], $r->json('perBook.0.lines'));
    }
}
