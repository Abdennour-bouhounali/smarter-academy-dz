<?php

namespace Tests\Feature;

use App\Domain\Admin\ActivityLogger;
use App\Domain\Books\OrderExport;
use App\Models\AdminActivityLog;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\BookOrderPayment;
use App\Models\MetaAdInsight;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

/** « تنزيل CSV » : les commandes du site dans un tableur (BOOKS_STORE.md §2undecies). */
class BookOrderExportTest extends TestCase
{
    use RefreshDatabase;

    private function token(string $role): string
    {
        return User::factory()->create(['role' => $role, 'email_verified_at' => now()])->createToken('t')->plainTextToken;
    }

    /** Une ligne datée (UTC) : une commande à domicile, Alger, 2 × 1400 + 500, par défaut. */
    private function order(string $createdAt, array $over = []): BookOrder
    {
        $book = Book::firstOrCreate(['slug' => 'smart-protocol'], ['title' => 'SMART Protocol', 'price' => 1400, 'status' => 'published', 'content' => [], 'gallery' => []]);
        $order = BookOrder::create($over + [
            'reference' => 'A-'.str_pad((string) (BookOrder::count() + 1), 3, '0', STR_PAD_LEFT), 'book_id' => $book->id,
            'customer_name' => 'Samir Benali', 'phone' => '0555123456', 'wilaya' => 'Alger', 'commune' => 'Bab Azzouar',
            'quantity' => 2, 'unit_price' => 1400, 'delivery_fee' => 500, 'delivery_mode' => 'home', 'call_status' => 'new',
        ]);
        $order->forceFill(['created_at' => Carbon::parse($createdAt), 'updated_at' => Carbon::parse($createdAt)])->saveQuietly();

        return $order;
    }

    /** Le fichier téléchargé : [contenu brut, lignes (cellules brutes, séparées par `;`)]. */
    private function download(string $token, string $query = ''): array
    {
        $response = $this->withToken($token)->get('/api/v1/admin/book-orders/export'.$query);
        $response->assertOk();
        $this->assertSame('text/csv; charset=UTF-8', $response->headers->get('Content-Type'));
        $this->assertMatchesRegularExpression('/^attachment; filename="?commandes-livres-\d{4}-\d{2}-\d{2}\.csv"?$/', $response->headers->get('Content-Disposition'));
        $body = $response->streamedContent();
        $lines = explode("\r\n", rtrim(substr($body, 3), "\r\n"));

        return [$body, array_map(fn ($l) => str_getcsv($l, ';', '"', ''), $lines)];
    }

    public function test_le_gestionnaire_et_l_administrateur_telechargent_une_ligne_par_commande(): void
    {
        MetaAdInsight::create([
            'date' => '2026-12-01', 'account_id' => '123', 'campaign_id' => '900', 'campaign_name' => 'Rentrée', 'adset_id' => '800',
            'adset_name' => 'Parents', 'ad_id' => '120001', 'ad_name' => 'Vidéo courte', 'spend' => 3, 'currency' => 'USD',
            'impressions' => 1, 'link_clicks' => 1, 'landing_page_views' => 1, 'view_content' => 0, 'initiate_checkout' => 0, 'purchases' => 0, 'purchase_value' => 0,
        ]);
        // Passée le 2 décembre à 00:30 à Alger (23:30 UTC la veille), venue d'une annonce, livrée et encaissée.
        $delivered = $this->order('2026-12-01 23:30:00', ['utm_source' => 'facebook', 'utm_content' => '120001', 'call_status' => 'confirmed', 'carrier_tracking' => 'EC1']);
        $delivered->update(['delivery_status' => 'delivered']);
        BookOrderPayment::create(['book_order_id' => $delivered->id, 'kind' => 'payment', 'amount' => 3300, 'method' => 'cash_on_delivery', 'received_at' => now()]);
        $this->order('2026-12-03 10:00:00', ['call_status' => 'no_answer', 'call_attempts' => 2, 'delivery_mode' => 'desk', 'stopdesk_name' => 'Bureau Bab Ezzouar']);
        $this->order('2026-12-04 10:00:00', ['kind' => BookOrder::KIND_INCOMPLETE, 'reference' => 'DRAFT-9', 'customer_name' => null, 'commune' => null, 'delivery_fee' => null, 'delivery_mode' => null, 'quantity' => 1]);

        foreach ([User::ROLE_BOOK_MANAGER, User::ROLE_ADMIN] as $role) {
            [$body, $rows] = $this->download($this->token($role));
            $this->assertStringStartsWith("\xEF\xBB\xBF", $body, 'le BOM : Excel lit l’arabe');
            $this->assertSame(OrderExport::HEADER, $rows[0]);
            $this->assertCount(4, $rows, 'l’en-tête et une ligne par ligne de commande');
        }
        $this->assertStringNotContainsString('DRAFT-', $body, 'une ligne incomplète n’a pas de numéro');

        $col = array_flip(OrderExport::HEADER);
        [$first, $second, $draft] = [$rows[1], $rows[2], $rows[3]];
        // La plus ancienne d'abord ; la date et l'heure d'Alger.
        $this->assertSame(['A-001', 'طلب', '2026-12-02', '00:30', 'SMART Protocol'], array_slice($first, 0, 5));
        $this->assertSame(['2', '1400', '2800', '500', '3300'], [$first[$col['عدد النسخ']], $first[$col['سعر النسخة']], $first[$col['قيمة الكتب']], $first[$col['سعر التوصيل']], $first[$col['المجموع']]]);
        // Les états avec les mots de l'écran.
        $this->assertSame('Confirmée', $first[$col['حالة الاتصال']]);
        $this->assertSame('Livrée', $first[$col['حالة الطرد']]);
        $this->assertSame('مسلَّمة', $first[$col['مآل الطلب']]);
        $this->assertSame('مدفوع', $first[$col['حالة الدفع']]);
        $this->assertSame('3300', $first[$col['المبلغ المحصَّل']]);
        $this->assertSame('EC1', $first[$col['رقم التتبّع']]);
        $this->assertSame('0555 12 34 56', $first[$col['الهاتف']], 'le 0 reste : Excel garde le texte');
        $this->assertSame(['إعلان معروف', 'Vidéo courte', 'Rentrée'], [$first[$col['المصدر']], $first[$col['الإعلان']], $first[$col['الحملة']]]);
        $this->assertSame('إلى المنزل', $first[$col['طريقة الاستلام']]);

        $this->assertSame('Pas de réponse', $second[$col['حالة الاتصال']]);
        $this->assertSame('2', $second[$col['محاولات الاتصال دون رد']]);
        $this->assertSame('Non expédiée', $second[$col['حالة الطرد']]);
        $this->assertSame('قيد المعالجة', $second[$col['مآل الطلب']]);
        $this->assertSame(['إلى المكتب', 'Bureau Bab Ezzouar'], [$second[$col['طريقة الاستلام']], $second[$col['مكتب الاستلام']]]);
        $this->assertSame('غير معروف (دخول مباشر)', $second[$col['المصدر']]);

        $this->assertSame(['غير مكتمل', 'غير مكتمل'], [$draft[0], $draft[1]]);
        $this->assertSame(['', '', ''], [$draft[$col['سعر التوصيل']], $draft[$col['مآل الطلب']], $draft[$col['اسم الزبون']]]);

        $this->assertSame(2, AdminActivityLog::where('action', ActivityLogger::BOOK_ORDERS_EXPORTED)->count(), 'chaque téléchargement est journalisé');
    }

    public function test_la_periode_se_lit_en_jours_algeriens(): void
    {
        $this->order('2026-12-01 22:30:00'); // 23:30 le 1er à Alger
        $this->order('2026-12-01 23:30:00'); // 00:30 le 2 à Alger
        $this->order('2026-12-03 12:00:00');
        $token = $this->token(User::ROLE_BOOK_MANAGER);

        [, $rows] = $this->download($token, '?from=2026-12-02&to=2026-12-02');
        $this->assertSame(['A-002'], array_column(array_slice($rows, 1), 0));
        [, $rows] = $this->download($token, '?from=2026-12-02');
        $this->assertSame(['A-002', 'A-003'], array_column(array_slice($rows, 1), 0));
        [, $rows] = $this->download($token, '?to=2026-12-01');
        $this->assertSame(['A-001'], array_column(array_slice($rows, 1), 0));

        $this->withToken($token)->getJson('/api/v1/admin/book-orders/export?from=2026-12-05&to=2026-12-01')->assertStatus(422);
        $this->withToken($token)->getJson('/api/v1/admin/book-orders/export?from=hier')->assertStatus(422);
    }

    public function test_une_formule_tapee_par_un_visiteur_est_neutralisee(): void
    {
        $this->order('2026-12-03 10:00:00', ['customer_name' => '=HYPERLINK("http://x","clic")', 'commune' => '+213 Bab', 'wilaya' => '@Alger']);
        [$body, $rows] = $this->download($this->token(User::ROLE_ADMIN));
        $col = array_flip(OrderExport::HEADER);

        $this->assertSame('\'=HYPERLINK("http://x","clic")', $rows[1][$col['اسم الزبون']]);
        $this->assertSame("'+213 Bab", $rows[1][$col['البلدية']]);
        $this->assertSame("'@Alger", $rows[1][$col['الولاية']]);
        // Le guillemet est doublé dans le fichier, la ligne finit par CRLF.
        $this->assertStringContainsString('"\'=HYPERLINK(""http://x"",""clic"")"', $body);
        $this->assertStringEndsWith("\r\n", $body);
    }

    public function test_un_enseignant_et_un_eleve_n_ouvrent_pas_l_export(): void
    {
        foreach ([User::ROLE_TEACHER, User::ROLE_STUDENT] as $role) {
            $this->withToken($this->token($role))->getJson('/api/v1/admin/book-orders/export')->assertForbidden();
        }
    }
}
