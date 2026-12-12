<?php

namespace App\Domain\Books\Carrier;

use App\Domain\Books\DeliveryFees;
use App\Domain\Books\DeliveryPayment;
use App\Domain\Push\AdminPush;
use App\Models\BookOrder;
use App\Models\BookOrderEvent;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Le colis d'une commande chez le transporteur (BOOKS_STORE.md §2septies) : l'envoyer en un
 * clic après l'appel de confirmation, le marquer « prêt à expédier », le supprimer tant qu'il
 * est en préparation, et relire son état — qui met À JOUR TOUT SEUL l'état du colis de la
 * commande (et donc l'encaissement, DeliveryPayment).
 *
 * Règles :
 * - une commande n'a qu'UN colis : un second envoi est refusé, et une réponse perdue est
 *   vérifiée chez le transporteur (par notre numéro de commande) avant toute nouvelle création ;
 * - le montant à ramasser est le TOTAL de la commande, jamais un montant saisi à l'envoi ;
 * - l'état lu ne réécrit l'état de la commande que lorsqu'il CHANGE chez le transporteur :
 *   une correction à la main (libre) n'est pas écrasée à chaque lecture ;
 * - une commande corrigée APRÈS l'envoi : son colis suit (CarrierSync, §2decies).
 */
class CarrierParcels
{
    /** Une lecture de tous les colis en cours au plus toutes les 2 minutes (plusieurs onglets ouverts). */
    private const SYNC_EVERY = 120;

    /** Au-delà, un colis jamais terminé n'est plus relu. */
    private const FOLLOW_DAYS = 90;

    public function __construct(private EcomDelivery $carrier, private CarrierPlaces $places, private CarrierSync $sync) {}

    public function configured(): bool
    {
        return $this->carrier->configured();
    }

    /**
     * Ce qu'il faut pour remplir l'envoi : les communes et les bureaux du transporteur pour la
     * wilaya de la commande (la copie de CarrierPlaces). La commune et le bureau de la commande
     * sont déjà les siens depuis le 2026-12-02 : l'écran les retrouve tels quels dans ces listes.
     */
    public function options(BookOrder $order): array
    {
        if (! $this->carrier->configured()) {
            return ['configured' => false];
        }
        $wilaya = $this->places->find($order->wilaya_id);
        $places = $wilaya ? $this->places->places($wilaya) : ['communes' => [], 'stopdesks' => []];

        return [
            'configured' => true,
            'wilayaId' => $wilaya?->id,
            'communes' => $places['communes'],
            'stopdesks' => $places['stopdesks'],
            'article' => $this->article($order),
            'total' => $order->total(),
            // Le montant à ramasser SELON le mode choisi à l'envoi : changer de mode change le frais.
            'totals' => [
                DeliveryFees::HOME => $order->subtotal() + (DeliveryFees::whenModeBecomes($order, DeliveryFees::HOME) ?? 0),
                DeliveryFees::DESK => $order->subtotal() + (DeliveryFees::whenModeBecomes($order, DeliveryFees::DESK) ?? 0),
            ],
        ];
    }

    /**
     * Envoie la commande au transporteur. `$data` : `stopdesk` (bool), `commune` ou
     * `stopdeskCode`, `address`, `phone2`, `article`, `note`, `ready` (prêt à expédier).
     * La commande doit être « Confirmée » (l'appel n'est jamais changé d'ici) ; elle passe « Expédiée ».
     */
    public function send(BookOrder $order, array $data, User $by): void
    {
        if ($order->isIncomplete()) {
            throw new CarrierException('Une commande incomplète ne part pas : complétez-la d’abord.');
        }
        // « أوصله أنا » (§2duodecies) : l'administrateur la porte lui-même — elle ne part pas chez le transporteur.
        if ($order->isSelfDelivered()) {
            throw new CarrierException('Cette commande est livrée par vous-même (« أوصله أنا ») : choisissez d’abord la société de livraison.');
        }
        // L'appel est à NOUS seuls (owner, 2026-11-30) : l'envoi ne confirme rien, il l'exige.
        if ($order->call_status !== BookOrder::CALL_CONFIRMED) {
            throw new CarrierException('Confirmez d’abord la commande (appel « Confirmée ») : seule une commande confirmée part chez le transporteur.');
        }
        if ($order->carrier_tracking) {
            throw new CarrierException('Cette commande a déjà un colis chez le transporteur ('.$order->carrier_tracking.').');
        }
        $wilayaId = $order->wilaya_id;
        if (! $wilayaId) {
            throw new CarrierException('La wilaya de la commande est inconnue du transporteur.');
        }

        $lock = Cache::lock('books.carrier.send.'.$order->id, 60);
        if (! $lock->get()) {
            throw new CarrierException('Un envoi de cette commande est déjà en cours.');
        }
        try {
            $stopdesk = (bool) ($data['stopdesk'] ?? false);
            $ready = (bool) ($data['ready'] ?? false);
            // Une réponse perdue au tour précédent : le colis existe peut-être déjà.
            $parcel = $this->lostParcel($order);
            $adopted = $parcel !== null;
            // Le mode choisi à l'envoi n'est pas celui de la commande : le frais suit le tarif AVANT
            // la création du colis, pour que le transporteur ramasse le bon montant (owner, 2026-12-02).
            // Posé en mémoire ici, écrit avec ses événements dans la transaction ; si la création
            // échoue, rien n'est enregistré.
            $mode = $stopdesk ? DeliveryFees::DESK : DeliveryFees::HOME;
            $before = ['mode' => $order->delivery_mode, 'fee' => $order->delivery_fee];
            if (! $adopted && $order->delivery_mode !== $mode) {
                $order->delivery_fee = DeliveryFees::whenModeBecomes($order, $mode);
                $order->delivery_mode = $mode;
            }
            $sent = $adopted ? null : $this->parcel($order, $wilayaId, $stopdesk, $ready, $data);
            $parcel ??= $this->create($order, $sent, $by);
            // La commande garde le bureau du colis parti (ou plus aucun, à domicile).
            if (! $adopted) {
                $wilaya = $this->places->find($wilayaId);
                $desk = $stopdesk && $wilaya ? $this->places->stopdesk($wilaya, $data['stopdeskCode'] ?? null) : null;
                $order->stopdesk_code = $stopdesk ? ($data['stopdeskCode'] ?? null) : null;
                $order->stopdesk_name = $stopdesk ? ($desk['name'] ?? $order->stopdesk_name) : null;
                // … et la commune du colis, quand l'administrateur a dû la rechoisir (commande ancienne).
                if (! $stopdesk && filled($data['commune'] ?? null) && $data['commune'] !== $order->commune) {
                    $this->event($order, 'commune', $order->commune, $data['commune'], $by);
                    $order->commune = $data['commune'];
                }
            }

            DB::transaction(function () use ($order, $parcel, $sent, $before, $ready, $adopted, $by) {
                $order->carrier_tracking = $parcel['tracking'];
                // Ce que le transporteur porte désormais (un colis retrouvé se lira chez lui au premier écart).
                if ($sent !== null) {
                    $this->sync->remember($order, $sent);
                }
                $order->carrier_ready = $ready && ! $adopted;
                $order->carrier_sent_at = now();
                $this->event($order, 'carrier_sent', null, $parcel['tracking'], $by);

                if ($order->delivery_mode !== $before['mode']) {
                    $this->event($order, 'delivery_mode', $before['mode'], $order->delivery_mode, $by);
                }
                if ($order->delivery_fee !== $before['fee']) {
                    $this->event($order, 'delivery_fee', (string) $before['fee'], (string) $order->delivery_fee, $by);
                }
                if ($order->delivery_status === null) {
                    $this->event($order, 'delivery_status', null, BookOrder::SHIPPED, $by);
                    $order->delivery_status = BookOrder::SHIPPED;
                }
                $order->save();
                DeliveryPayment::sync($order, $by);
            });
        } finally {
            $lock->release();
        }
    }

    /**
     * Rattache un colis DÉJÀ créé sur le site du transporteur (commande expédiée à la main avant
     * cette fonction) par son numéro de suivi : il doit exister sur notre compte et n'être à
     * aucune autre commande. Son état est lu aussitôt. On ne le supprime pas d'ici (`carrier_ready`).
     */
    public function link(BookOrder $order, string $tracking, User $by): void
    {
        $tracking = strtoupper(trim($tracking));
        if ($order->isIncomplete()) {
            throw new CarrierException('Une commande incomplète n’a pas de colis : complétez-la d’abord.');
        }
        if ($order->isSelfDelivered()) {
            throw new CarrierException('Cette commande est livrée par vous-même (« أوصله أنا ») : choisissez d’abord la société de livraison.');
        }
        if ($order->carrier_tracking) {
            throw new CarrierException('Cette commande a déjà un colis chez le transporteur ('.$order->carrier_tracking.').');
        }
        if (BookOrder::where('carrier_tracking', $tracking)->exists()) {
            throw new CarrierException('Ce numéro de suivi est déjà rattaché à une autre commande.');
        }
        $row = $this->carrier->statuses([$tracking])[$tracking] ?? null;
        if ($row === null) {
            throw new CarrierException('Le transporteur ne connaît pas ce numéro de suivi sur votre compte.');
        }

        DB::transaction(function () use ($order, $tracking, $by) {
            $order->fill(['carrier_tracking' => $tracking, 'carrier_ready' => true, 'carrier_sent_at' => now()])->save();
            $this->event($order, 'carrier_sent', null, $tracking, $by);
        });
        $this->apply($order, $row);
    }

    /** « Prêt à expédier » chez le transporteur : après cela le colis ne se modifie ni ne se supprime plus. */
    public function markReady(BookOrder $order, User $by): void
    {
        $this->carrier->confirm($this->tracking($order));
        $order->carrier_ready = true;
        $order->save();
        $this->event($order, 'carrier_ready', null, $order->carrier_tracking, $by);
    }

    /** Supprime le colis chez le transporteur (encore en préparation) ; la commande redevient « non expédiée ». */
    public function cancel(BookOrder $order, User $by): void
    {
        $tracking = $this->tracking($order);
        $this->carrier->delete($tracking);

        DB::transaction(function () use ($order, $tracking, $by) {
            $this->event($order, 'carrier_deleted', $tracking, null, $by);
            if ($order->delivery_status !== null) {
                $this->event($order, 'delivery_status', $order->delivery_status, null, $by);
                $order->delivery_status = null;
            }
            $this->sync->forget($order);
            $order->fill([
                'carrier_tracking' => null, 'carrier_situation_id' => null, 'carrier_situation' => null,
                'carrier_state_id' => null, 'carrier_state' => null, 'carrier_ready' => false,
                'carrier_sent_at' => null, 'carrier_synced_at' => null,
            ])->save();
            DeliveryPayment::sync($order, $by);
        });
    }

    /** Relit UN colis. Vrai si son état a changé chez le transporteur. */
    public function refresh(BookOrder $order): bool
    {
        $tracking = $this->tracking($order);
        $row = $this->carrier->statuses([$tracking])[$tracking] ?? null;

        return $row !== null && $this->apply($order, $row);
    }

    /**
     * Relit tous les colis en cours (100 par appel au transporteur). Rend le nombre de commandes
     * dont l'état a changé, ou null si une lecture vient d'avoir lieu (`$force` passe outre).
     */
    public function refreshAll(bool $force = false): ?int
    {
        if (! $this->carrier->configured()) {
            return null;
        }
        if (! Cache::add('books.carrier.synced', 1, self::SYNC_EVERY) && ! $force) {
            return null;
        }
        $changed = 0;
        BookOrder::query()
            ->whereNotNull('carrier_tracking')
            ->where('carrier_sent_at', '>=', now()->subDays(self::FOLLOW_DAYS))
            ->where(fn ($q) => $q->whereNull('carrier_situation_id')->orWhereNotIn('carrier_situation_id', CarrierStatus::FINAL_SITUATIONS))
            ->chunkById(100, function ($orders) use (&$changed) {
                $rows = $this->carrier->statuses($orders->pluck('carrier_tracking')->all());
                foreach ($orders as $order) {
                    if (isset($rows[$order->carrier_tracking]) && $this->apply($order, $rows[$order->carrier_tracking])) {
                        $changed++;
                    }
                }
            });
        // Les réclamations ouvertes, et ce qu'un guichet fermé avait refusé : une panne ici ne casse pas la lecture.
        try {
            $this->sync->refreshClaims();
            $this->sync->retryDue();
        } catch (CarrierException) {
            // La prochaine lecture réessaiera.
        }

        return $changed;
    }

    /**
     * Pose ce que le transporteur dit sur la commande. L'état du colis de la commande ne suit
     * que lorsque le transporteur a CHANGÉ d'avis depuis la dernière lecture.
     */
    private function apply(BookOrder $order, array $row): bool
    {
        $situationId = isset($row['id_situation']) ? (int) $row['id_situation'] : null;
        $stateId = isset($row['id_etat_logistique']) ? (int) $row['id_etat_logistique'] : null;
        $situation = $row['situation'] ?? null;
        $state = $row['etat_logistique'] ?? null;
        $changed = $situationId !== $order->carrier_situation_id || $stateId !== $order->carrier_state_id
            || $situation !== $order->carrier_situation || $state !== $order->carrier_state;

        if (! $changed) {
            $order->forceFill(['carrier_synced_at' => now()])->saveQuietly();

            return false;
        }

        $wasReturned = $order->delivery_status === BookOrder::RETURNED;
        DB::transaction(function () use ($order, $situationId, $stateId, $situation, $state) {
            $this->event($order, 'carrier_status', CarrierStatus::label($order->carrier_situation, $order->carrier_state), CarrierStatus::label($situation, $state), null);
            $order->fill([
                'carrier_situation_id' => $situationId, 'carrier_situation' => $situation,
                'carrier_state_id' => $stateId, 'carrier_state' => $state, 'carrier_synced_at' => now(),
            ]);
            $status = CarrierStatus::deliveryStatus($situationId, $stateId);
            if ($status !== $order->delivery_status) {
                $this->event($order, 'delivery_status', $order->delivery_status, $status, null);
                $order->delivery_status = $status;
            }
            $order->save();
            DeliveryPayment::sync($order);
        });
        // Le colis DEVIENT « Retour » chez le transporteur : notification (BOOKS_STORE.md §6quater, 2026-12-08) —
        // directe dans le planificateur, après la réponse sous une requête (`soon`).
        if (! $wasReturned && $order->delivery_status === BookOrder::RETURNED) {
            AdminPush::soon('book_returned', $order->id);
        }

        return true;
    }

    /** Le colis tel qu'il part : la commande, et ce qui est saisi à l'envoi. */
    private function parcel(BookOrder $order, int $wilayaId, bool $stopdesk, bool $ready, array $data): array
    {
        return [
            'nom_complet' => Str::limit((string) $order->customer_name, 60, ''),
            'mobile_1' => (string) $order->phone,
            'mobile_2' => (string) ($data['phone2'] ?? ''),
            'id_wilaya' => $wilayaId,
            'adresse' => Str::limit((string) ($data['address'] ?? $order->address ?? ''), 100, ''),
            'article' => Str::limit((string) ($data['article'] ?? $this->article($order)), 255, ''),
            'quantite' => (int) $order->quantity,
            'total' => $order->total(),
            'stopdesk' => $stopdesk ? 1 : 0,
            'note_fournisseur' => Str::limit((string) ($data['note'] ?? ''), 255, ''),
            'id_externe' => Str::limit((string) $order->reference, 20, ''),
            'confirmee' => $ready ? 1 : 0,
        ] + ($stopdesk ? ['code_stopdesk' => (string) $data['stopdeskCode']] : ['commune' => (string) $data['commune']]);
    }

    private function create(BookOrder $order, array $parcel, User $by): array
    {
        try {
            return $this->carrier->create($parcel);
        } catch (CarrierException $e) {
            if ($e->unknownOutcome) {
                $this->event($order, 'carrier_unknown', null, null, $by);
            }
            throw $e;
        }
    }

    /**
     * Après une réponse perdue (événement `carrier_unknown` plus récent que tout envoi ou
     * suppression) : le colis que le transporteur porte déjà sous notre numéro, s'il existe.
     */
    private function lostParcel(BookOrder $order): ?array
    {
        $last = BookOrderEvent::where('book_order_id', $order->id)
            ->whereIn('type', ['carrier_unknown', 'carrier_sent', 'carrier_deleted'])->latest('id')->first();
        if ($last?->type !== 'carrier_unknown') {
            return null;
        }
        $deleted = BookOrderEvent::where('book_order_id', $order->id)->where('type', 'carrier_deleted')->pluck('from_value')->all();

        return collect($this->carrier->byExternalId((string) $order->reference))
            ->first(fn (array $row) => filled($row['tracking'] ?? null) && ! in_array($row['tracking'], $deleted, true));
    }

    private function tracking(BookOrder $order): string
    {
        return $order->carrier_tracking ?: throw new CarrierException('Cette commande n’a pas de colis chez le transporteur.');
    }

    /** La désignation par défaut du colis : le titre du livre. */
    private function article(BookOrder $order): string
    {
        return (string) ($order->book?->title ?? 'Livre');
    }

    private function event(BookOrder $order, string $type, ?string $from, ?string $to, ?User $by): void
    {
        BookOrderEvent::create(['book_order_id' => $order->id, 'type' => $type, 'from_value' => $from, 'to_value' => $to, 'user_id' => $by?->id]);
    }
}
