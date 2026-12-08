<?php

namespace Tests\Feature;

use App\Domain\Admin\ActivityLogger;
use App\Models\AdminActivityLog;
use App\Models\BookAdCost;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** « تكاليف الإعلانات » (BOOKS_STORE.md §6duodecies) : le coût des annonces saisi à la main, dollars × prix du dollar. */
class BookAdCostsTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/v1/admin/book-ad-costs';

    protected function setUp(): void
    {
        parent::setUp();
        // 23:30 UTC le 14 = 00:30 le 15 à Alger : « aujourd'hui » est le 15.
        $this->travelTo('2026-11-14 23:30:00');
    }

    private function as(string $role): array
    {
        return ['Authorization' => 'Bearer '.User::factory()->create(['role' => $role, 'email_verified_at' => now(), 'first_name' => 'Amina', 'last_name' => 'B'])->createToken('t')->plainTextToken];
    }

    public function test_admin_et_gestionnaire_saisissent_modifient_et_suppriment(): void
    {
        foreach ([User::ROLE_ADMIN, User::ROLE_BOOK_MANAGER] as $role) {
            $h = $this->as($role);
            // 50,25 $ × 245,5 = 12 336,375 → 12 336 : le montant est celui du SERVEUR, jamais celui reçu.
            $id = $this->withHeaders($h)->postJson(self::URL, ['date' => '2026-11-15', 'usd' => '50.25', 'rate' => 245.5, 'note' => '  recharge  ', 'amount' => 1])
                ->assertCreated()
                ->assertJsonPath('cost.date', '2026-11-15')->assertJsonPath('cost.usd', 50.25)->assertJsonPath('cost.rate', 245.5)
                ->assertJsonPath('cost.amount', 12336)->assertJsonPath('cost.note', 'recharge')->assertJsonPath('cost.by', 'Amina B')
                ->json('cost.id');

            $this->withHeaders($h)->putJson(self::URL."/{$id}", ['date' => '2026-11-14', 'usd' => 100, 'rate' => 250, 'note' => ''])->assertOk()
                ->assertJsonPath('cost.amount', 25000)->assertJsonPath('cost.note', null)->assertJsonPath('cost.date', '2026-11-14');
            $this->assertSame(25000, BookAdCost::findOrFail($id)->amount);

            $this->withHeaders($h)->deleteJson(self::URL."/{$id}")->assertNoContent();
            $this->assertNull(BookAdCost::find($id));
            $this->withHeaders($h)->deleteJson(self::URL."/{$id}")->assertNotFound();
        }

        // Le journal : création + modification par rôle (avant → après), et la suppression.
        $this->assertSame(4, AdminActivityLog::where('action', ActivityLogger::BOOK_AD_COST_SAVED)->count());
        $this->assertSame(2, AdminActivityLog::where('action', ActivityLogger::BOOK_AD_COST_DELETED)->count());
        $edit = AdminActivityLog::where('action', ActivityLogger::BOOK_AD_COST_SAVED)->whereNotNull('before')->first();
        $this->assertSame(12336, $edit->before['amount']);
        $this->assertSame(25000, $edit->after['amount']);
    }

    public function test_eleve_et_enseignant_sont_refuses(): void
    {
        $this->getJson(self::URL)->assertUnauthorized();
        foreach ([User::ROLE_STUDENT, User::ROLE_TEACHER] as $role) {
            $h = $this->as($role);
            $this->withHeaders($h)->getJson(self::URL)->assertForbidden();
            $this->withHeaders($h)->postJson(self::URL, ['date' => '2026-11-10', 'usd' => 5, 'rate' => 250])->assertForbidden();
        }
        $this->assertSame(0, BookAdCost::count());
    }

    public function test_validation(): void
    {
        $h = $this->as(User::ROLE_ADMIN);
        $post = fn (array $body) => $this->withHeaders($h)->postJson(self::URL, $body + ['date' => '2026-11-10', 'usd' => 10, 'rate' => 250]);

        // Demain à Alger (le 16) : refusé ; le 15 est aujourd'hui à Alger (il est encore le 14 en UTC).
        $post(['date' => '2026-11-16'])->assertStatus(422)->assertJsonValidationErrors('date');
        $post(['date' => '15/11/2026'])->assertStatus(422)->assertJsonValidationErrors('date');
        $post(['date' => '2026-11-15'])->assertCreated();
        foreach ([0, -5, 'abc', 1000001, 0.001] as $bad) {
            $post(['usd' => $bad])->assertStatus(422)->assertJsonValidationErrors('usd');
        }
        foreach ([0, -250, 100001, 0.004] as $bad) {
            $post(['rate' => $bad])->assertStatus(422)->assertJsonValidationErrors('rate');
        }
        $post(['note' => str_repeat('a', 256)])->assertStatus(422)->assertJsonValidationErrors('note');
        $this->withHeaders($h)->postJson(self::URL, [])->assertStatus(422)->assertJsonValidationErrors(['date', 'usd', 'rate']);
        $this->assertSame(1, BookAdCost::count());
    }

    public function test_resume_mois_dernier_prix_et_periode(): void
    {
        $add = fn (string $date, float $usd, float $rate) => BookAdCost::create(['spent_on' => $date, 'usd' => $usd, 'rate' => $rate, 'amount' => BookAdCost::amountOf($usd, $rate)]);
        $add('2026-09-20', 20, 230);   // 4 600
        $add('2026-10-05', 100, 240);  // 24 000
        $add('2026-11-02', 50, 250);   // 12 500
        $add('2026-11-10', 30.5, 255); // 7 777,5 → 7 778
        $h = $this->as(User::ROLE_BOOK_MANAGER);

        // Une période : octobre → le 15 novembre.
        $r = $this->withHeaders($h)->getJson(self::URL.'?from=2026-10-01&to=2026-11-15')->assertOk()
            ->assertJsonPath('from', '2026-10-01')->assertJsonPath('to', '2026-11-15')->assertJsonPath('days', 46)
            ->assertJsonCount(3, 'costs')->assertJsonPath('costs.0.date', '2026-11-10')->assertJsonPath('costs.2.date', '2026-10-05');
        // 180,5 $ pour 44 278 دج : 245,31 دج le dollar.
        $this->assertSame(['count' => 3, 'usd' => 180.5, 'amount' => 44278, 'avgRate' => 245.31], $r->json('summary'));
        $this->assertSame([
            ['month' => '2026-10', 'usd' => 100, 'amount' => 24000],
            ['month' => '2026-11', 'usd' => 80.5, 'amount' => 20278],
        ], $r->json('byMonth'));
        // Le prix du dernier paiement saisi (par date), quelle que soit la période.
        $this->assertEquals(255, $r->json('lastRate'));
        $this->withHeaders($h)->getJson(self::URL.'?from=2026-09-01&to=2026-09-30')->assertOk()
            ->assertJsonCount(1, 'costs')->assertJsonPath('summary.amount', 4600);
        $this->assertEquals(255, $this->withHeaders($h)->getJson(self::URL.'?from=2026-09-01&to=2026-09-30')->json('lastRate'));

        // `all` part du premier paiement.
        $this->withHeaders($h)->getJson(self::URL.'?all=1')->assertOk()
            ->assertJsonPath('from', '2026-09-20')->assertJsonCount(4, 'costs')->assertJsonPath('summary.amount', 48878);
    }

    public function test_sans_paiement(): void
    {
        $this->withHeaders($this->as(User::ROLE_ADMIN))->getJson(self::URL.'?all=1')->assertOk()
            ->assertJsonPath('costs', [])->assertJsonPath('byMonth', [])->assertJsonPath('lastRate', null)
            ->assertJsonPath('summary', ['count' => 0, 'usd' => 0, 'amount' => 0, 'avgRate' => null]);
    }
}
