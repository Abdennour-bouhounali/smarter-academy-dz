<?php

namespace App\Domain\Books;

use App\Domain\Books\Ads\AdsAnalytics;
use App\Domain\Books\Carrier\CarrierStatus;
use App\Domain\Books\Carrier\CarrierSync;
use App\Models\Book;
use App\Models\BookMessage;
use App\Models\BookOrder;
use App\Models\BookOrderEvent;
use App\Models\BookOrderPayment;
use App\Models\BookPrice;
use Illuminate\Support\Carbon;

/** La forme JSON des objets de la librairie — un seul endroit, public et admin. */
final class BookPresenter
{
    public static function publicBook(Book $book, bool $full = false): array
    {
        $data = [
            'id' => $book->id,
            'slug' => $book->slug,
            'title' => $book->title,
            'subtitle' => $book->subtitle,
            'author' => $book->author,
            'summary' => $book->summary,
            'price' => $book->price,
            'coverImage' => $book->cover_image,
        ];

        if ($full) {
            $data['content'] = $book->content ?? [];
            $data['gallery'] = $book->gallery ?? [];
        }

        return $data;
    }

    public static function adminBook(Book $book): array
    {
        return self::publicBook($book, true) + [
            'status' => $book->status,
            'sortOrder' => $book->sort_order,
            'ordersCount' => $book->orders_count ?? null,
            'createdAt' => $book->created_at,
            'updatedAt' => $book->updated_at,
        ];
    }

    /**
     * `$adNames` : les noms des annonces de toute une page, lus en UNE requête
     * (AdsAnalytics::adNames). Null : lus ici pour la fiche seule, laissés null dans une liste.
     */
    public static function order(BookOrder $order, bool $detail = false, ?array $adNames = null): array
    {
        $data = [
            'id' => $order->id,
            // A-001… ; une ligne incomplète porte une référence provisoire (DRAFT-…) que l'écran
            // n'affiche pas. `legacyReference` : l'ancien numéro (BK-…) d'avant le 2026-11-29.
            'reference' => $order->reference,
            'legacyReference' => $order->legacy_reference,
            // `order` | `incomplete` (formulaire rempli, jamais envoyé — BOOKS_STORE.md §2).
            'kind' => $order->kind ?? BookOrder::KIND_ORDER,
            'book' => $order->book ? ['id' => $order->book->id, 'title' => $order->book->title, 'slug' => $order->book->slug] : null,
            'customerName' => $order->customer_name,
            'phone' => $order->phone,
            'email' => $order->email,
            // Le nom et le numéro de la wilaya CHEZ LE TRANSPORTEUR (BOOKS_STORE.md §2octies).
            'wilaya' => $order->wilaya,
            'wilayaId' => $order->wilaya_id,
            'commune' => $order->commune,
            // Le bureau du retrait choisi (mode « bureau »), ou null.
            'stopdesk' => $order->stopdesk_code ? ['code' => $order->stopdesk_code, 'name' => $order->stopdesk_name] : null,
            'quantity' => $order->quantity,
            'unitPrice' => $order->unit_price,
            'subtotal' => $order->subtotal(),
            'deliveryFee' => $order->delivery_fee,
            'deliveryMode' => $order->delivery_mode,
            'total' => $order->total(),
            'paidAmount' => $order->paidAmount(),
            'paymentStatus' => $order->paymentStatus(),
            'callStatus' => $order->call_status,
            // Les appels sans réponse ; l'état d'appel d'avant le dernier changement (« استرجاع ») — §2nonies.
            'callAttempts' => (int) ($order->call_attempts ?? 0),
            'previousCallStatus' => self::previousCallStatus($order),
            'deliveryStatus' => $order->delivery_status,
            // Qui porte le colis : `carrier` | `self` (« أوصله أنا », état posé à la main — §2duodecies).
            'deliveredBy' => $order->delivered_by ?? BookOrder::BY_CARRIER,
            // Le message WhatsApp envoyé à la main : not_sent | sent | no_whatsapp.
            'whatsappStatus' => $order->whatsapp_status ?? BookOrder::WHATSAPP_NOT_SENT,
            'whatsappSentAt' => $order->whatsapp_sent_at,
            // Le colis chez le transporteur, tel qu'il le dit (null : pas encore envoyé).
            'carrier' => $order->carrier_tracking ? [
                'tracking' => $order->carrier_tracking,
                'status' => CarrierStatus::label($order->carrier_situation, $order->carrier_state),
                // Tant qu'il n'est pas « prêt à expédier », il se supprime encore chez le transporteur.
                'ready' => (bool) $order->carrier_ready,
                'sentAt' => $order->carrier_sent_at,
                'syncedAt' => $order->carrier_synced_at,
                // Ce que la commande porte et que le transporteur ne porte pas encore (§2decies).
                'sync' => CarrierSync::present($order),
            ] : null,
            // D'où vient la commande (BOOKS_STORE.md §6sexies c) ; null : rien de connu.
            'source' => self::source($order, $detail, $adNames),
            'createdAt' => $order->created_at,
            'updatedAt' => $order->updated_at,
        ];
        // Combien de lignes portent ce téléphone (la liste seule) : au-delà de 1, la marque « مكرّر » (§4).
        if (array_key_exists('same_phone_count', $order->getAttributes())) {
            $data['samePhoneCount'] = (int) $order->same_phone_count;
        }
        // Quand le colis est devenu « Retour » : lu par la page « المرتجعة » seule (sa marque « جديد », §6quater).
        if (array_key_exists('returned_at', $order->getAttributes())) {
            $data['returnedAt'] = $order->returned_at === null ? null : Carbon::parse($order->returned_at);
        }

        if ($detail) {
            $data += [
                'address' => $order->address,
                'customerNote' => $order->customer_note,
                'adminNote' => $order->admin_note,
                'payments' => $order->payments->map(fn (BookOrderPayment $p) => [
                    'id' => $p->id,
                    'kind' => $p->kind,
                    'amount' => $p->amount,
                    'method' => $p->method,
                    'note' => $p->note,
                    'receivedAt' => $p->received_at,
                    // La ligne posée par « Livrée » (DeliveryPayment) : elle suit l'état, ne se supprime pas.
                    'automatic' => (bool) $p->automatic,
                ])->values(),
                'events' => $order->events->map(fn (BookOrderEvent $e) => [
                    'id' => $e->id,
                    'type' => $e->type,
                    'from' => $e->from_value,
                    'to' => $e->to_value,
                    'by' => $e->user ? trim(($e->user->first_name ?? '').' '.($e->user->last_name ?? '')) ?: $e->user->email : null,
                    'createdAt' => $e->created_at,
                ])->values(),
            ];
        }

        return $data;
    }

    /**
     * L'état d'appel d'avant le dernier changement (null : jamais changé). La liste le lit d'une sous-requête
     * (`previous_call_status`), la fiche de son historique chargé.
     */
    private static function previousCallStatus(BookOrder $order): ?string
    {
        if (array_key_exists('previous_call_status', $order->getAttributes())) {
            return $order->getAttributes()['previous_call_status'];
        }
        if (! $order->relationLoaded('events')) {
            return null;
        }

        return $order->events->where('type', 'call_status')->sortByDesc('id')->first()?->from_value;
    }

    /** `{ kind, adId, adName, campaignName }` ; null quand la source est inconnue. */
    private static function source(BookOrder $order, bool $detail, ?array $adNames): ?array
    {
        $kind = $order->adSource();
        if ($kind === BookOrder::SOURCE_UNKNOWN) {
            return null;
        }
        $adId = $kind === BookOrder::SOURCE_AD ? $order->utm_content : null;
        if ($adId !== null && $adNames === null && $detail) {
            $adNames = AdsAnalytics::adNames([$adId]);
        }

        return [
            'kind' => $kind,
            'adId' => $adId,
            'adName' => $adId !== null ? ($adNames[$adId]['adName'] ?? null) : null,
            'campaignName' => $adId !== null ? ($adNames[$adId]['campaignName'] ?? null) : null,
        ];
    }

    /** Une ligne de l'historique du prix ; `until` = la date de la ligne suivante, null = en vigueur. */
    public static function price(BookPrice $row, $until): array
    {
        $by = $row->author;

        return [
            'id' => $row->id,
            'price' => $row->price,
            'from' => $row->effective_from,
            'until' => $until,
            'current' => $until === null,
            'by' => $by ? (trim(($by->first_name ?? '').' '.($by->last_name ?? '')) ?: $by->email) : null,
            'note' => $row->note,
        ];
    }

    public static function message(BookMessage $m): array
    {
        return [
            'id' => $m->id,
            'bookId' => $m->book_id,
            'fullName' => $m->full_name,
            'email' => $m->email,
            'phone' => $m->phone,
            'country' => $m->country,
            'role' => $m->role,
            'school' => $m->school,
            'bookOwner' => $m->book_owner,
            'subject' => $m->subject,
            'message' => $m->message,
            'status' => $m->status,
            'adminNote' => $m->admin_note,
            'createdAt' => $m->created_at,
        ];
    }
}
