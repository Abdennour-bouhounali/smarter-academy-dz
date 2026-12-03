<?php

namespace Tests\Feature;

use App\Domain\Books\WhatsappMessage;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\PlatformSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Le message WhatsApp de la librairie : son texte (un seul, modifiable), son état par commande. */
class BookWhatsappTest extends TestCase
{
    use RefreshDatabase;

    private function headers(string $role = User::ROLE_ADMIN): array
    {
        $token = User::factory()->create(['role' => $role])->createToken('t')->plainTextToken;

        return ['Authorization' => "Bearer $token"];
    }

    private function order(array $over = []): BookOrder
    {
        $book = Book::firstOrCreate(['slug' => 'smart-protocol'], ['title' => 'SMART', 'price' => 1400, 'status' => 'published']);

        return BookOrder::create($over + [
            'reference' => 'A-'.uniqid(), 'book_id' => $book->id, 'customer_name' => 'Samir', 'phone' => '0555123456',
            'wilaya' => 'Alger', 'commune' => 'Bab Ezzouar', 'quantity' => 1, 'unit_price' => 1400, 'call_status' => 'new',
        ]);
    }

    public function test_le_texte_par_defaut_puis_le_texte_enregistre(): void
    {
        $h = $this->headers();
        $this->withHeaders($h)->getJson('/api/v1/admin/book-whatsapp-message')->assertOk()
            ->assertJsonPath('text', WhatsappMessage::DEFAULT)
            ->assertJsonPath('isDefault', true)
            ->assertJsonPath('updatedAt', null);

        $this->withHeaders($h)->putJson('/api/v1/admin/book-whatsapp-message', ['text' => '  مرحبا {الاسم}  '])->assertOk()
            ->assertJsonPath('text', 'مرحبا {الاسم}')
            ->assertJsonPath('isDefault', false);

        $res = $this->withHeaders($h)->getJson('/api/v1/admin/book-whatsapp-message')->assertOk()
            ->assertJsonPath('text', 'مرحبا {الاسم}')
            ->assertJsonPath('isDefault', false);
        $this->assertNotNull($res->json('updatedAt'));
        $this->assertSame('مرحبا {الاسم}', PlatformSetting::where('key', WhatsappMessage::KEY)->first()->values['text']);
        $this->assertNotNull(PlatformSetting::where('key', WhatsappMessage::KEY)->value('updated_by'));
    }

    public function test_le_gestionnaire_aussi_le_change(): void
    {
        $this->withHeaders($this->headers(User::ROLE_BOOK_MANAGER))
            ->putJson('/api/v1/admin/book-whatsapp-message', ['text' => 'نص'])->assertOk()
            ->assertJsonPath('text', 'نص');
        $this->withHeaders($this->headers(User::ROLE_BOOK_MANAGER))
            ->getJson('/api/v1/admin/book-whatsapp-message')->assertOk()->assertJsonPath('text', 'نص');
    }

    public function test_un_visiteur_n_y_touche_pas(): void
    {
        $this->getJson('/api/v1/admin/book-whatsapp-message')->assertUnauthorized();
        $this->putJson('/api/v1/admin/book-whatsapp-message', ['text' => 'x'])->assertUnauthorized();
        $this->patchJson("/api/v1/admin/book-orders/{$this->order()->id}/whatsapp", ['status' => 'sent'])->assertUnauthorized();
    }

    public function test_un_eleve_ou_un_enseignant_n_y_touche_pas(): void
    {
        foreach ([User::ROLE_STUDENT, User::ROLE_TEACHER] as $role) {
            $h = $this->headers($role);
            $this->withHeaders($h)->getJson('/api/v1/admin/book-whatsapp-message')->assertForbidden();
            $this->withHeaders($h)->putJson('/api/v1/admin/book-whatsapp-message', ['text' => 'x'])->assertForbidden();
            $this->withHeaders($h)->patchJson("/api/v1/admin/book-orders/{$this->order()->id}/whatsapp", ['status' => 'sent'])->assertForbidden();
            $this->app['auth']->forgetGuards();
        }
    }

    public function test_un_texte_vide_ou_trop_long_est_refuse(): void
    {
        $h = $this->headers();
        $this->withHeaders($h)->putJson('/api/v1/admin/book-whatsapp-message', ['text' => '   '])->assertUnprocessable();
        $this->withHeaders($h)->putJson('/api/v1/admin/book-whatsapp-message', [])->assertUnprocessable();
        $this->withHeaders($h)->putJson('/api/v1/admin/book-whatsapp-message', ['text' => str_repeat('a', 2001)])->assertUnprocessable();
        $this->assertNull(PlatformSetting::where('key', WhatsappMessage::KEY)->first());
    }

    public function test_une_commande_est_d_abord_non_envoyee(): void
    {
        $order = $this->order();
        $this->assertSame(BookOrder::WHATSAPP_NOT_SENT, $order->whatsapp_status);
        $h = $this->headers();
        $this->withHeaders($h)->getJson("/api/v1/admin/book-orders/{$order->id}")->assertOk()
            ->assertJsonPath('order.whatsappStatus', 'not_sent')
            ->assertJsonPath('order.whatsappSentAt', null);
        $this->withHeaders($h)->getJson('/api/v1/admin/book-orders')->assertOk()
            ->assertJsonPath('orders.0.whatsappStatus', 'not_sent');
    }

    public function test_l_etat_whatsapp_d_une_commande(): void
    {
        $order = $this->order();
        $h = $this->headers();
        $url = "/api/v1/admin/book-orders/{$order->id}/whatsapp";

        $res = $this->withHeaders($h)->patchJson($url, ['status' => 'sent'])->assertOk()
            ->assertJsonPath('order.whatsappStatus', 'sent')
            ->assertJsonPath('order.events.0.type', 'whatsapp_status');
        $this->assertNotNull($res->json('order.whatsappSentAt'));
        $this->assertDatabaseHas('book_order_events', ['book_order_id' => $order->id, 'type' => 'whatsapp_status', 'from_value' => 'not_sent', 'to_value' => 'sent']);
        $this->assertDatabaseHas('admin_activity_logs', ['action' => 'book_order.whatsapp']);

        // Le même état : rien de neuf dans l'historique.
        $this->withHeaders($h)->patchJson($url, ['status' => 'sent'])->assertOk();
        $this->assertSame(1, $order->events()->count());

        // « Pas de WhatsApp » : l'heure de l'envoi reste.
        $this->withHeaders($h)->patchJson($url, ['status' => 'no_whatsapp'])->assertOk()
            ->assertJsonPath('order.whatsappStatus', 'no_whatsapp');
        $this->assertNotNull($order->fresh()->whatsapp_sent_at);

        // « Non envoyé » l'efface.
        $this->withHeaders($h)->patchJson($url, ['status' => 'not_sent'])->assertOk()
            ->assertJsonPath('order.whatsappStatus', 'not_sent')
            ->assertJsonPath('order.whatsappSentAt', null);
        $this->assertSame(3, $order->events()->count());

        $this->withHeaders($h)->patchJson($url, ['status' => 'read'])->assertUnprocessable();
        $this->withHeaders($h)->patchJson($url, [])->assertUnprocessable();
    }

    public function test_le_gestionnaire_marque_aussi_une_commande_terminee(): void
    {
        $order = $this->order(['call_status' => 'cancelled']);
        $this->withHeaders($this->headers(User::ROLE_BOOK_MANAGER))
            ->patchJson("/api/v1/admin/book-orders/{$order->id}/whatsapp", ['status' => 'sent'])->assertOk()
            ->assertJsonPath('order.whatsappStatus', 'sent');
    }

    public function test_le_filtre_whatsapp_de_la_liste(): void
    {
        $sent = $this->order(['whatsapp_status' => 'sent']);
        $none = $this->order(['whatsapp_status' => 'no_whatsapp']);
        $waiting = $this->order();
        $h = $this->headers();

        $this->withHeaders($h)->getJson('/api/v1/admin/book-orders?whatsappStatus=sent')->assertOk()
            ->assertJsonPath('total', 1)->assertJsonPath('orders.0.id', $sent->id);
        $this->withHeaders($h)->getJson('/api/v1/admin/book-orders?whatsappStatus=no_whatsapp')->assertOk()
            ->assertJsonPath('total', 1)->assertJsonPath('orders.0.id', $none->id);
        $this->withHeaders($h)->getJson('/api/v1/admin/book-orders?whatsappStatus=not_sent')->assertOk()
            ->assertJsonPath('total', 1)->assertJsonPath('orders.0.id', $waiting->id);
        // Une valeur inconnue est ignorée.
        $this->withHeaders($h)->getJson('/api/v1/admin/book-orders?whatsappStatus=bogus')->assertOk()
            ->assertJsonPath('total', 3);
    }
}
