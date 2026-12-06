<?php

namespace App\Domain\Books\Carrier;

use App\Domain\Books\DeliveryFees;
use App\Models\BookOrder;
use App\Models\BookOrderClaim;
use App\Models\BookOrderEvent;
use App\Models\User;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Une commande corrigée APRÈS l'envoi de son colis (owner, 2026-12-05 — BOOKS_STORE.md §2decies) : ce que le
 * transporteur porte doit suivre. La commande garde `carrier_parcel` — l'état sur lequel elle et le transporteur
 * sont d'accord — et tout écart est poussé :
 *
 * - colis ENCORE EN PRÉPARATION : il est modifié chez le transporteur (`PUT /colis/{tracking}`), même numéro de suivi ;
 * - colis « prêt à expédier » (ni modifiable ni supprimable) : une RÉCLAMATION est ouverte — livraison (bureau ↔
 *   domicile, commune, adresse, dans la MÊME wilaya), montant, téléphone. Elle demande ; un agent applique ou refuse ;
 * - le reste (nom, quantité, autre wilaya, réclamation refusée) se corrige à la main chez lui, puis « صُحِّح يدويًا ».
 *
 * Rien ici ne fait échouer l'enregistrement d'une commande : un refus du transporteur est gardé
 * (`carrier_sync_error`) et montré, et un refus qui tient à l'heure (guichet fermé) est réessayé tout seul.
 */
class CarrierSync
{
    /** Ce qu'une réclamation « livraison » porte. */
    private const DELIVERY = ['mode', 'commune', 'desk', 'address'];

    /** Ce qui n'est écrit QUE chez le transporteur (saisi à l'envoi) : redit tel quel à chaque modification. */
    private const EXTRAS = ['mobile_2', 'adresse', 'article', 'note_fournisseur'];

    private const RETRY_MINUTES = 30;

    public function __construct(private EcomDelivery $carrier, private CarrierPlaces $places) {}

    /** Ce que le colis d'une commande doit porter, vu de la commande. */
    public static function state(BookOrder $order): array
    {
        $desk = $order->delivery_mode === DeliveryFees::DESK;

        return [
            'name' => Str::limit((string) $order->customer_name, 60, ''),
            'phone' => (string) $order->phone,
            'wilaya' => $order->wilaya_id,
            'mode' => $desk ? DeliveryFees::DESK : DeliveryFees::HOME,
            'commune' => $desk ? null : $order->commune,
            'desk' => $desk ? $order->stopdesk_code : null,
            'address' => $desk ? null : Str::limit((string) $order->address, 100, ''),
            'quantity' => (int) $order->quantity,
            'total' => $order->total(),
        ];
    }

    /** À l'envoi : le colis vient d'être créé avec `$sent` — la commande et le transporteur sont d'accord. */
    public function remember(BookOrder $order, array $sent): void
    {
        $order->carrier_parcel = ['state' => self::state($order), 'extras' => Arr::only($sent, self::EXTRAS)];
        $order->carrier_sync_error = null;
        $order->carrier_retry_at = null;
    }

    /** Le colis n'est plus chez le transporteur : plus rien à suivre. */
    public function forget(BookOrder $order): void
    {
        $order->claims()->delete();
        $order->fill(['carrier_parcel' => null, 'carrier_sync_error' => null, 'carrier_retry_at' => null]);
    }

    /**
     * Les champs de la commande que le transporteur ne porte pas (encore). Une valeur que l'on ne connaît pas
     * chez lui (colis d'avant cette fonction : l'adresse) n'est pas comparée.
     *
     * @return array<int, string>
     */
    public static function pending(BookOrder $order): array
    {
        $known = $order->carrier_parcel['state'] ?? null;
        if (! $order->carrier_tracking || $known === null || self::closed($order)) {
            return [];
        }
        $now = self::state($order);

        return array_values(array_filter(array_keys($now), fn (string $key) => ($known[$key] ?? null) !== null && ! self::same($key, $known[$key], $now[$key])));
    }

    /**
     * Pousse l'écart chez le transporteur. Ne lève jamais : `none` (rien à faire), `updated` (colis modifié),
     * `claimed` (réclamation ouverte ou déjà en cours), `manual` (à corriger à la main), `failed` (refus gardé).
     */
    public function push(BookOrder $order, ?User $by): string
    {
        if (! $order->carrier_tracking || ! $this->carrier->configured() || self::closed($order)) {
            return 'none';
        }
        try {
            if (($order->carrier_parcel['state'] ?? null) === null) {
                $this->learn($order);
            }
            $changed = self::pending($order);
            if (! $order->carrier_ready) {
                if ($changed === []) {
                    $this->settle($order);

                    return 'none';
                }
                if ($this->modify($order, $changed, $by)) {
                    return 'updated';
                }
                // Le transporteur l'a déjà sorti de préparation (ramassé, ou marqué prêt sur son site).
                $order->carrier_ready = true;
            }

            return $this->claim($order, $changed, $by);
        } catch (CarrierException $e) {
            $order->forceFill([
                'carrier_sync_error' => Str::limit($e->getMessage(), 490, ''),
                'carrier_retry_at' => $e->retryable ? now()->addMinutes(self::RETRY_MINUTES) : null,
            ])->save();

            return 'failed';
        }
    }

    /** « صُحِّح يدويًا » : l'administration a corrigé le colis sur le site du transporteur — on est d'accord. */
    public function acknowledge(BookOrder $order, User $by): void
    {
        DB::transaction(function () use ($order, $by) {
            $this->event($order, 'carrier_ack', implode(',', self::pending($order)) ?: null, $order->carrier_tracking, $by);
            $order->carrier_parcel = ['state' => self::state($order), 'extras' => $order->carrier_parcel['extras'] ?? []];
            $this->settle($order);
        });
    }

    /**
     * Relit nos réclamations encore ouvertes. « Traité » : le transporteur porte ce qu'elle demandait.
     * Rend le nombre de réclamations dont l'état a changé.
     */
    public function refreshClaims(): int
    {
        $open = BookOrderClaim::with('order')->whereIn('status', BookOrderClaim::OPEN)->get();
        if ($open->isEmpty()) {
            return 0;
        }
        $rows = $this->carrier->claimsSince($open->min('created_at')->subDay()->toDateString());
        $changed = 0;
        foreach ($open as $claim) {
            $row = $rows[$claim->carrier_id] ?? null;
            if ($row === null || ! isset($row['situation']) || (int) $row['situation'] === $claim->status) {
                continue;
            }
            DB::transaction(function () use ($claim, $row) {
                $claim->update([
                    'status' => (int) $row['situation'],
                    'status_label' => $row['situation_libelle'] ?? null,
                    'admin_remark' => filled($row['remarque_admin'] ?? null) ? Str::limit((string) $row['remarque_admin'], 490, '') : null,
                ]);
                $order = $claim->order;
                if (! $order) {
                    return;
                }
                $this->event($order, 'carrier_claim', $claim->reference, $claim->status_label, null);
                if ($claim->status === BookOrderClaim::DONE && is_array($order->carrier_parcel)) {
                    $parcel = $order->carrier_parcel;
                    $parcel['state'] = array_merge($parcel['state'] ?? [], $claim->fields);
                    if (array_key_exists('address', $claim->fields)) {
                        $parcel['extras']['adresse'] = (string) ($claim->fields['address'] ?? '');
                    }
                    $order->carrier_parcel = $parcel;
                    $order->save();
                }
            });
            $changed++;
        }

        return $changed;
    }

    /** Réessaie ce qu'un guichet fermé (ou une panne) avait refusé. */
    public function retryDue(): void
    {
        BookOrder::query()->whereNotNull('carrier_tracking')->whereNotNull('carrier_retry_at')
            ->where('carrier_retry_at', '<=', now())->orderBy('carrier_retry_at')->limit(10)->get()
            ->each(fn (BookOrder $order) => $this->push($order, null));
    }

    /** Pour l'écran : ce qui n'est pas chez le transporteur, ce qu'une réclamation couvre, le dernier refus. */
    public static function present(BookOrder $order): array
    {
        $pending = self::pending($order);

        return [
            'pending' => $pending,
            'covered' => array_values(array_intersect($pending, self::covered($order))),
            'error' => $order->carrier_sync_error,
            'retryAt' => $order->carrier_retry_at,
            'claims' => $order->claims->take(4)->map(fn (BookOrderClaim $c) => [
                'id' => $c->id, 'reference' => $c->reference, 'type' => $c->type, 'status' => $c->status,
                'statusLabel' => $c->status_label, 'remark' => $c->admin_remark, 'at' => $c->created_at,
            ])->values()->all(),
        ];
    }

    /** Le colis est livré ou revenu : plus rien ne se corrige. */
    private static function closed(BookOrder $order): bool
    {
        return in_array($order->delivery_status, [BookOrder::DELIVERED, BookOrder::RETURNED], true);
    }

    /** Les champs qu'une réclamation OUVERTE demande déjà, tels que la commande les porte. */
    private static function covered(BookOrder $order): array
    {
        $now = self::state($order);

        return $order->claims->filter(fn (BookOrderClaim $c) => $c->isOpen() && $c->fields == Arr::only($now, array_keys($c->fields)))
            ->flatMap(fn (BookOrderClaim $c) => array_keys($c->fields))->unique()->values()->all();
    }

    private static function same(string $key, mixed $a, mixed $b): bool
    {
        return match ($key) {
            'phone' => substr(preg_replace('/\D/', '', (string) $a), -9) === substr(preg_replace('/\D/', '', (string) $b), -9),
            'wilaya', 'quantity', 'total' => (int) $a === (int) $b,
            default => self::key($a) === self::key($b),
        };
    }

    private static function key(mixed $text): string
    {
        return Str::lower(trim(Str::ascii((string) $text)));
    }

    /** Un colis d'avant cette fonction (ou rattaché) : ce que le transporteur porte se lit chez lui. */
    private function learn(BookOrder $order): void
    {
        $row = $this->carrier->detail($order->carrier_tracking);
        $desk = (bool) ($row['stopdesk'] ?? false);
        $order->carrier_parcel = [
            'state' => [
                'name' => Str::limit((string) ($row['nom_complet'] ?? ''), 60, ''),
                'phone' => (string) ($row['mobile'] ?? ''),
                'wilaya' => isset($row['id_wilaya']) ? (int) $row['id_wilaya'] : null,
                'mode' => $desk ? DeliveryFees::DESK : DeliveryFees::HOME,
                'commune' => $desk ? null : ($row['commune'] ?? null),
                'desk' => $desk ? ($row['code_stopdesk'] ?? null) : null,
                // Le détail ne rend pas l'adresse : inconnue, donc pas comparée.
                'address' => null,
                'quantity' => isset($row['quantite']) ? (int) $row['quantite'] : null,
                'total' => isset($row['total']) ? (int) $row['total'] : null,
            ],
            'extras' => ['article' => (string) ($row['article'] ?? ''), 'note_fournisseur' => (string) ($row['note_fournisseur'] ?? '')],
        ];
        $order->save();
    }

    /** Modifie le colis en préparation. Faux : il n'y est plus (à réclamer). Un autre refus est levé. */
    private function modify(BookOrder $order, array $changed, ?User $by): bool
    {
        $state = self::state($order);
        $extras = $order->carrier_parcel['extras'] ?? [];
        $desk = $state['mode'] === DeliveryFees::DESK;
        if ($desk && blank($state['desk'])) {
            throw new CarrierException('Choisissez le bureau du retrait sur la commande : sans lui, le colis ne passe pas « au bureau » chez le transporteur.');
        }
        if (! $desk && blank($state['commune'])) {
            throw new CarrierException('La commande n’a pas de commune : le colis ne se modifie pas chez le transporteur.');
        }
        // L'adresse saisie à l'envoi tient tant que celle de la commande (ou le mode) n'a pas changé.
        $address = array_intersect(['address', 'mode'], $changed) !== [] || ! array_key_exists('adresse', $extras)
            ? (string) ($state['address'] ?? '') : (string) $extras['adresse'];

        $result = $this->carrier->update($order->carrier_tracking, [
            'nom_complet' => $state['name'],
            'mobile_1' => $state['phone'],
            'mobile_2' => (string) ($extras['mobile_2'] ?? ''),
            'id_wilaya' => (int) $state['wilaya'],
            'adresse' => $address,
            'article' => Str::limit((string) ($extras['article'] ?? '') ?: (string) ($order->book?->title ?? 'Livre'), 255, ''),
            'quantite' => $state['quantity'],
            'total' => $state['total'],
            'stopdesk' => $desk ? 1 : 0,
            'note_fournisseur' => (string) ($extras['note_fournisseur'] ?? ''),
        ] + ($desk ? ['code_stopdesk' => (string) $state['desk']] : ['commune' => (string) $state['commune']]));

        if (! $result['ok']) {
            if ($result['notEditable']) {
                return false;
            }
            throw new CarrierException('Le transporteur refuse la modification : '.($result['error'] ?? 'réponse illisible').'.');
        }

        DB::transaction(function () use ($order, $state, $extras, $address, $changed, $by) {
            $this->event($order, 'carrier_updated', implode(',', $changed), $order->carrier_tracking, $by);
            $order->carrier_parcel = ['state' => $state, 'extras' => ['adresse' => $address] + $extras];
            $this->settle($order);
        });

        return true;
    }

    /**
     * Le colis ne se modifie plus : une réclamation par nature de changement. Une réclamation ouverte qui
     * ne demande plus ce que la commande porte est annulée (si le transporteur le permet encore).
     */
    private function claim(BookOrder $order, array $changed, ?User $by): string
    {
        $state = self::state($order);
        $wanted = [];
        // La wilaya ne se change par aucune réclamation : livraison et montant restent à corriger à la main.
        if (! in_array('wilaya', $changed, true)) {
            if (array_intersect($changed, self::DELIVERY) !== []) {
                $wanted['livraison'] = Arr::only($state, self::DELIVERY);
            }
            if (in_array('total', $changed, true)) {
                $wanted['montant'] = ['total' => $state['total']];
            }
        }
        if (in_array('phone', $changed, true)) {
            $wanted['telephone'] = ['phone' => $state['phone']];
        }

        $order->load('claims');
        foreach ($order->claims->filter->isOpen() as $stale) {
            if (($wanted[$stale->type] ?? null) != $stale->fields && $this->carrier->cancelClaim($stale->carrier_id)) {
                $stale->update(['status' => BookOrderClaim::CANCELLED, 'status_label' => 'Annulée']);
            }
        }
        foreach ($wanted as $type => $fields) {
            $last = $order->claims->firstWhere('type', $type);
            // Déjà demandé tel quel (en cours), ou refusé tel quel (à la main) : pas une seconde fois.
            if ($last && $last->fields == $fields && ($last->isOpen() || $last->status === BookOrderClaim::REFUSED)) {
                continue;
            }
            $reason = $this->reason($type);
            if ($reason === null) {
                continue;
            }
            $row = $this->carrier->openClaim($order->carrier_tracking, $reason, $this->value($order, $type, $fields), 'Commande '.$order->reference.' : changement demandé par le client.');
            DB::transaction(function () use ($order, $type, $fields, $row, $by) {
                $claim = $order->claims()->create([
                    'carrier_id' => (int) ($row['id'] ?? 0), 'reference' => $row['reference'] ?? null, 'type' => $type, 'fields' => $fields,
                    'status' => (int) ($row['situation'] ?? BookOrderClaim::PENDING), 'status_label' => $row['situation_libelle'] ?? 'En instance',
                ]);
                $this->event($order, 'carrier_claim', $type, $claim->reference, $by);
            });
        }
        $this->settle($order);
        $order->load('claims');
        $left = array_diff($changed, self::covered($order));

        return $left !== [] ? 'manual' : ($changed === [] ? 'none' : 'claimed');
    }

    /** Le motif actif du compte pour une nature de changement (`type_champ`), ou null s'il n'en a pas. */
    private function reason(string $type): ?int
    {
        $reasons = Cache::remember('books.carrier.claim_reasons', now()->addHours(6), fn () => $this->carrier->claimReasons());

        return collect($reasons)->firstWhere('type', $type)['id'] ?? null;
    }

    /** La `valeur` d'une réclamation, dans la forme que son `type_champ` attend. */
    private function value(BookOrder $order, string $type, array $fields): array
    {
        if ($type === 'montant') {
            return ['montant' => (int) $fields['total']];
        }
        if ($type === 'telephone') {
            return ['telephone' => (string) $fields['phone']];
        }
        if ($fields['mode'] !== DeliveryFees::DESK) {
            if (blank($fields['commune'])) {
                throw new CarrierException('La commande n’a pas de commune : la réclamation de livraison ne part pas.');
            }

            return ['stopdesk' => false, 'commune' => (string) $fields['commune'], 'adresse' => (string) ($fields['address'] ?? '')];
        }
        // Le bureau s'y nomme par son NUMÉRO ; la copie d'avant le 2026-12-05 ne le garde pas : on le relit.
        $wilaya = $this->places->find($order->wilaya_id);
        $id = $wilaya ? ($this->places->stopdesk($wilaya, $fields['desk'])['id'] ?? null) : null;
        $id ??= collect($this->carrier->stopdesks((int) $order->wilaya_id))->firstWhere('code', $fields['desk'])['id'] ?? null;
        if ($id === null) {
            throw new CarrierException('Choisissez le bureau du retrait sur la commande : la réclamation de livraison ne part pas sans lui.');
        }

        return ['stopdesk' => true, 'id_stopdesk' => (int) $id];
    }

    private function settle(BookOrder $order): void
    {
        $order->fill(['carrier_sync_error' => null, 'carrier_retry_at' => null])->save();
    }

    private function event(BookOrder $order, string $type, ?string $from, ?string $to, ?User $by): void
    {
        BookOrderEvent::create(['book_order_id' => $order->id, 'type' => $type, 'from_value' => $from, 'to_value' => $to, 'user_id' => $by?->id]);
    }
}
