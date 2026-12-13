<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Une commande de livre. Le total et l'état du paiement sont CALCULÉS (jamais
 * stockés) : le frais de livraison peut changer après coup (l'admin le corrige
 * à l'appel de confirmation) et les paiements sont des lignes — une valeur
 * stockée serait fausse dès le premier changement. Le frais lui-même est figé à
 * la commande par le tarif du transporteur (DeliveryFees) quand un mode est choisi.
 *
 * Deux états indépendants, corrigibles librement (2026-11-24) : l'appel
 * (`call_status`) et le colis (`delivery_status`, NULL tant qu'il n'est pas expédié).
 *
 * Deux GENRES de ligne (2026-11-28, `kind`) : `order`, une vraie commande, et `incomplete`,
 * un formulaire rempli mais jamais envoyé (téléphone valide au moins) — pour rappeler le
 * visiteur. Une ligne incomplète n'entre dans aucun chiffre ; elle devient une commande
 * quand le visiteur envoie le formulaire ou quand l'administration la convertit.
 *
 * Une commande est TERMINÉE (`isEnded`, scope `ended`) quand le colis est livré ou retourné,
 * ou l'appel annulé : elle quitte la page des commandes pour celle des terminées. Les états
 * restant libres, la corriger la ramène.
 */
class BookOrder extends Model
{
    // Le genre de la ligne (kind).
    public const KIND_ORDER = 'order';

    public const KIND_INCOMPLETE = 'incomplete';

    public const KINDS = [self::KIND_ORDER, self::KIND_INCOMPLETE];

    // L'appel de confirmation (call_status).
    public const CALL_NEW = 'new';

    public const CALL_CONTACTED = 'contacted';

    public const CALL_NO_ANSWER = 'no_answer';

    public const CALL_CONFIRMED = 'confirmed';

    public const CALL_CANCELLED = 'cancelled';

    public const CALL_STATUSES = [self::CALL_NEW, self::CALL_CONTACTED, self::CALL_NO_ANSWER, self::CALL_CONFIRMED, self::CALL_CANCELLED];

    // Le colis (delivery_status) ; NULL = pas encore expédié.
    public const SHIPPED = 'shipped';

    public const IN_TRANSIT = 'in_transit';

    public const DELIVERED = 'delivered';

    public const RETURNED = 'returned';

    public const DELIVERY_STATUSES = [self::SHIPPED, self::IN_TRANSIT, self::DELIVERED, self::RETURNED];

    // Qui porte le colis (delivered_by, owner 2026-12-12 — BOOKS_STORE.md §2duodecies) : le transporteur (défaut),
    // ou l'administrateur lui-même, « أوصله أنا » — l'état du colis se pose alors à la main.
    public const BY_CARRIER = 'carrier';

    public const BY_SELF = 'self';

    public const DELIVERERS = [self::BY_CARRIER, self::BY_SELF];

    // Le message WhatsApp envoyé à la main au client (whatsapp_status).
    public const WHATSAPP_NOT_SENT = 'not_sent';

    public const WHATSAPP_SENT = 'sent';

    /** Le client n'a pas WhatsApp : rien à envoyer. */
    public const WHATSAPP_NONE = 'no_whatsapp';

    public const WHATSAPP_STATUSES = [self::WHATSAPP_NOT_SENT, self::WHATSAPP_SENT, self::WHATSAPP_NONE];

    // D'où vient la commande (adSource()).
    public const SOURCE_AD = 'ad';

    public const SOURCE_META = 'meta';

    public const SOURCE_OTHER = 'other';

    public const SOURCE_UNKNOWN = 'unknown';

    public const SOURCES = [self::SOURCE_AD, self::SOURCE_META, self::SOURCE_OTHER, self::SOURCE_UNKNOWN];

    /**
     * « قبل بدء التتبّع » : une LECTURE d'une période, jamais la propriété d'une commande — `adSource()`
     * ne la rend pas. `AdsAnalytics` en fait la cinquième ligne des sources (les `unknown` d'avant
     * `AdsAnalytics::TRACKING_SINCE`).
     */
    public const SOURCE_BEFORE = 'before';

    /** Les `utm_source` qui veulent dire « venu de Facebook / Instagram ». */
    private const META_SOURCES = ['facebook', 'fb', 'instagram', 'ig', 'meta'];

    protected $fillable = [
        'reference', 'legacy_reference', 'kind', 'draft_token', 'book_id', 'customer_name', 'phone', 'email', 'wilaya', 'wilaya_id', 'commune',
        // Le bureau du transporteur choisi par le client (retrait au bureau).
        'stopdesk_code', 'stopdesk_name',
        'address', 'customer_note', 'quantity', 'unit_price', 'delivery_fee', 'delivery_mode', 'call_status', 'call_attempts', 'delivery_status', 'delivered_by', 'admin_note',
        // Le colis chez le transporteur (Domain\Books\Carrier, BOOKS_STORE.md §2septies).
        'carrier_tracking', 'carrier_situation_id', 'carrier_situation', 'carrier_state_id', 'carrier_state',
        'carrier_ready', 'carrier_sent_at', 'carrier_synced_at',
        // Ce que le transporteur porte, le dernier refus, le prochain essai (BOOKS_STORE.md §2decies).
        'carrier_parcel', 'carrier_sync_error', 'carrier_retry_at',
        // D'où vient la commande : l'annonce cliquée (BOOKS_STORE.md §6sexies c).
        'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'meta_click',
        // Le message WhatsApp envoyé à la main (AdminBookOrderController::updateWhatsapp).
        'whatsapp_status', 'whatsapp_sent_at',
    ];

    /** Le défaut de la colonne, aussi en mémoire avant le premier rechargement. */
    protected $attributes = ['kind' => self::KIND_ORDER, 'whatsapp_status' => self::WHATSAPP_NOT_SENT, 'call_attempts' => 0, 'delivered_by' => self::BY_CARRIER];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'call_attempts' => 'integer',
            'unit_price' => 'integer',
            'delivery_fee' => 'integer',
            'wilaya_id' => 'integer',
            'carrier_situation_id' => 'integer',
            'carrier_state_id' => 'integer',
            'carrier_ready' => 'boolean',
            'carrier_sent_at' => 'datetime',
            'carrier_synced_at' => 'datetime',
            'carrier_parcel' => 'array',
            'carrier_retry_at' => 'datetime',
            'meta_click' => 'boolean',
            'whatsapp_sent_at' => 'datetime',
            // Une ligne incomplète traitée par `IncompleteNotifier` (notifiée ou écartée), BOOKS_STORE.md §6quater.
            'incomplete_notified_at' => 'datetime',
        ];
    }

    public function book(): BelongsTo
    {
        return $this->belongsTo(Book::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(BookOrderPayment::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(BookOrderEvent::class);
    }

    /** Les réclamations ouvertes chez le transporteur pour son colis (§2decies). */
    public function claims(): HasMany
    {
        return $this->hasMany(BookOrderClaim::class)->latest('id');
    }

    public function scopeOrders(Builder $query): Builder
    {
        return $query->where('kind', self::KIND_ORDER);
    }

    public function scopeIncomplete(Builder $query): Builder
    {
        return $query->where('kind', self::KIND_INCOMPLETE);
    }

    /** Terminée : livrée, retournée ou annulée — le pendant SQL de isEnded(). */
    public function scopeEnded(Builder $query): Builder
    {
        return $query->where(fn (Builder $q) => $q
            ->whereIn('delivery_status', [self::DELIVERED, self::RETURNED])
            ->orWhere('call_status', self::CALL_CANCELLED));
    }

    /** En cours : ni livrée, ni retournée, ni annulée (`delivery_status` NULL compris). */
    public function scopeNotEnded(Builder $query): Builder
    {
        return $query->where(fn (Builder $q) => $q
            ->where(fn (Builder $d) => $d->whereNull('delivery_status')->orWhereNotIn('delivery_status', [self::DELIVERED, self::RETURNED]))
            ->where('call_status', '!=', self::CALL_CANCELLED));
    }

    public function isIncomplete(): bool
    {
        return $this->kind === self::KIND_INCOMPLETE;
    }

    public function isEnded(): bool
    {
        return in_array($this->delivery_status, [self::DELIVERED, self::RETURNED], true) || $this->call_status === self::CALL_CANCELLED;
    }

    /** « أوصله أنا » : l'administrateur porte le colis lui-même (jamais le transporteur). */
    public function isSelfDelivered(): bool
    {
        return $this->delivered_by === self::BY_SELF;
    }

    public function subtotal(): int
    {
        return $this->unit_price * $this->quantity;
    }

    public function total(): int
    {
        return $this->subtotal() + (int) $this->delivery_fee;
    }

    /** Encaissé net : paiements moins remboursements. */
    public function paidAmount(): int
    {
        $payments = $this->relationLoaded('payments') ? $this->payments : $this->payments()->get();

        return (int) $payments->sum(fn (BookOrderPayment $p) => $p->kind === BookOrderPayment::REFUND ? -$p->amount : $p->amount);
    }

    /** unpaid | partial | paid | overpaid */
    public function paymentStatus(): string
    {
        $paid = $this->paidAmount();

        return match (true) {
            $paid <= 0 => 'unpaid',
            $paid < $this->total() => 'partial',
            $paid === $this->total() => 'paid',
            default => 'overpaid',
        };
    }

    /** Une commande vivante : ni annulée à l'appel, ni retournée. */
    public function isLive(): bool
    {
        return $this->call_status !== self::CALL_CANCELLED && $this->delivery_status !== self::RETURNED;
    }

    /**
     * Toute commande se supprime depuis sa fiche (owner, 2026-12-13), après un avertissement — SAUF un colis encore
     * chez le transporteur (envoyé, ni livré ni retourné) : il y serait orphelin ; on le supprime d'abord chez lui.
     */
    public function isDeletable(): bool
    {
        return blank($this->carrier_tracking) || in_array($this->delivery_status, [self::DELIVERED, self::RETURNED], true);
    }

    /**
     * D'où vient la commande — UNE seule source pour tout le site (BOOKS_STORE.md §6sexies c) :
     * `ad` — `utm_content` est un identifiant d'annonce (chiffres seuls) ; `meta` — pas d'annonce
     * connue mais un clic venu de Facebook / Instagram (`meta_click`, ou `utm_source` de Meta) ;
     * `other` — un autre `utm_source` ; `unknown` — rien (accès direct, ou commande d'avant).
     */
    public function adSource(): string
    {
        return self::classifySource($this->utm_source, $this->utm_content, (bool) $this->meta_click);
    }

    /**
     * Le classement lui-même, sans commande : partagé par `adSource()` et par les compteurs de la
     * page du livre (`BookPageEvent`, BOOKS_STORE.md §6septies) — une seule règle pour les deux.
     */
    public static function classifySource(?string $utmSource, ?string $utmContent, bool $metaClick): string
    {
        if ($utmContent !== null && preg_match('/^\d{1,32}\z/', $utmContent)) {
            return self::SOURCE_AD;
        }
        $source = mb_strtolower(trim((string) $utmSource));
        if ($metaClick || in_array($source, self::META_SOURCES, true)) {
            return self::SOURCE_META;
        }

        return $source !== '' ? self::SOURCE_OTHER : self::SOURCE_UNKNOWN;
    }
}
