<?php

namespace App\Domain\Books\Carrier;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

/**
 * Le client de l'API du transporteur des livres — E-com Delivery, API v2
 * (https://ecom-dz.com/api_v2 ; BOOKS_STORE.md §2septies). Il ne fait QUE parler au
 * transporteur : aucune règle de la librairie ici (CarrierParcels, CarrierPlaces), et rien n'est
 * gardé ici — la copie des lieux est celle de CarrierPlaces.
 *
 * Les deux identifiants viennent du .env du SERVEUR (`ECOM_DELIVERY_KEY`,
 * `ECOM_DELIVERY_TOKEN`) et n'en sortent jamais : ni réponse d'API, ni journal. Absents,
 * la fonction est désactivée (`configured()`).
 *
 * Particularité de cette API : une création répond 201 même quand la ligne est refusée —
 * c'est `resultats[i].ok` qui dit vrai, jamais le code HTTP seul.
 */
class EcomDelivery
{
    public function configured(): bool
    {
        return filled(config('services.ecom_delivery.key')) && filled(config('services.ecom_delivery.token'));
    }

    /** Le compte qui présente la clé : `nom_fournisseur`, `stock`, `colis_0da`. */
    public function account(): array
    {
        return $this->read($this->request()->get('/test'));
    }

    /** La grille du compte : `service`, `emballage`, `wilayas[] { wilaya, domicile, stopdesk, annuler }`. */
    public function tariffs(): array
    {
        return $this->read($this->send('get', '/tarifs'));
    }

    /** @return array<int, array{id:int, name:string, home:bool, desk:bool}> les wilayas et les modes qu'il y sert */
    public function wilayas(): array
    {
        return collect($this->read($this->send('get', '/wilayas')))
            ->map(fn (array $row) => [
                'id' => (int) $row['id'],
                'name' => (string) $row['libelle'],
                'home' => (bool) ($row['domicile'] ?? false),
                'desk' => (bool) ($row['stopdesk'] ?? false),
            ])->values()->all();
    }

    /** @return array<int, array{name:string, deliverable:bool}> les communes d'une wilaya, au libellé du transporteur */
    public function communes(int $wilayaId): array
    {
        return collect($this->read($this->send('get', '/communes', ['id_wilaya' => $wilayaId])))
            ->map(fn (array $row) => ['name' => (string) $row['commune'], 'deliverable' => (bool) ($row['livrable'] ?? true)])
            ->sortBy('name')->values()->all();
    }

    /** @return array<int, array{id:?int, code:string, name:string, commune:?string, address:?string, phone:?string, map:?string}> les bureaux d'une wilaya */
    public function stopdesks(int $wilayaId): array
    {
        return collect($this->read($this->send('get', '/stopdesks', ['id_wilaya' => $wilayaId])))
            ->map(fn (array $row) => [
                // Le numéro du bureau : une réclamation « livraison » le nomme par lui, pas par son code.
                'id' => isset($row['id']) ? (int) $row['id'] : null,
                'code' => (string) $row['code_stopdesk'],
                'name' => (string) $row['nom_bureau'],
                'commune' => $row['commune'] ?? null,
                'address' => $row['adresse'] ?? null,
                'phone' => $row['tel_contact'] ?? null,
                'map' => $row['adresse_maps'] ?? null,
            ])->values()->all();
    }

    /**
     * Crée UN colis ; rend sa ligne de résultat (`tracking`, `tarif_si_livrer`…).
     * Une réponse perdue (délai, coupure) lève `unknownOutcome` : le colis existe peut-être.
     */
    public function create(array $parcel): array
    {
        try {
            $response = $this->request()->post('/colis', [$parcel]);
        } catch (ConnectionException) {
            throw new CarrierException('La réponse du transporteur n’est pas revenue : on ne sait pas si le colis a été créé. Réessayez — le site vérifiera d’abord chez le transporteur.', true);
        }
        $row = $this->read($response)['resultats'][0] ?? null;
        if (! is_array($row) || ! ($row['ok'] ?? false) || blank($row['tracking'] ?? null)) {
            throw new CarrierException('Colis refusé par le transporteur : '.($row['erreur'] ?? 'réponse illisible').'.');
        }

        return $row;
    }

    /** « Prêt à expédier » : le colis quitte « En Préparation » ; il n'est plus modifiable ni supprimable. */
    public function confirm(string $tracking): void
    {
        $row = $this->read($this->send('post', '/colis/confirmer', ['trackings' => [$tracking]]))['resultats'][0] ?? [];
        if (! ($row['ok'] ?? false)) {
            throw new CarrierException('Le transporteur refuse : '.($row['erreur'] ?? 'réponse illisible').'.');
        }
    }

    /** Supprime un colis encore en préparation (409 sinon). */
    public function delete(string $tracking): void
    {
        $response = $this->send('delete', '/colis/'.rawurlencode($tracking));
        if ($response->status() === 409) {
            throw new CarrierException('Ce colis est déjà sorti de préparation : il ne se supprime plus chez le transporteur.');
        }
        $this->read($response);
    }

    /**
     * Modifie un colis ENCORE EN PRÉPARATION (`PUT /colis/{tracking}`) : mêmes champs que la création, sans
     * `id_externe` ni `confirmee`. Le numéro de suivi ne change pas et le bordereau est refait chez lui.
     * Un refus métier revient en 200 avec `ok:false` : `notEditable` dit que le colis a quitté la préparation.
     *
     * @return array{ok:bool, notEditable:bool, error:?string}
     */
    public function update(string $tracking, array $parcel): array
    {
        $row = $this->read($this->send('put', '/colis/'.rawurlencode($tracking), $parcel));
        $error = $row['erreur'] ?? null;

        return [
            'ok' => (bool) ($row['ok'] ?? false),
            'notEditable' => ! ($row['ok'] ?? false) && Str::contains(Str::ascii(Str::lower((string) $error)), 'preparation'),
            'error' => $error,
        ];
    }

    /** Le colis tel que le transporteur le porte (`nom_complet`, `mobile`, `commune`, `stopdesk`, `total`…). */
    public function detail(string $tracking): array
    {
        return $this->read($this->send('get', '/colis/'.rawurlencode($tracking)));
    }

    /** @return array<int, array{id:int, label:string, type:string}> les motifs de réclamation actifs du compte */
    public function claimReasons(): array
    {
        return collect($this->read($this->send('get', '/reclamations/motifs')))
            ->map(fn (array $row) => ['id' => (int) $row['id'], 'label' => (string) ($row['libelle'] ?? ''), 'type' => (string) ($row['type_champ'] ?? '')])
            ->values()->all();
    }

    /** Ouvre une réclamation : elle DEMANDE, un agent applique. Rend `id`, `reference`, `situation`, `situation_libelle`. */
    public function openClaim(string $tracking, int $reasonId, array $value, string $remark): array
    {
        return $this->read($this->send('post', '/reclamations', [
            'tracking' => $tracking, 'id_motif' => $reasonId, 'valeur' => $value, 'remarque' => Str::limit($remark, 250, ''),
        ]));
    }

    /** Annule une réclamation encore en instance ; faux si un bureau l'a déjà prise (409). */
    public function cancelClaim(int $id): bool
    {
        $response = $this->send('post', '/reclamations/'.$id.'/annuler');
        if (in_array($response->status(), [404, 409], true)) {
            return false;
        }
        $this->read($response);

        return true;
    }

    /**
     * Nos réclamations depuis une date (une borne est obligatoire chez lui, sinon la liste revient vide).
     *
     * @return array<int, array> par identifiant de réclamation
     */
    public function claimsSince(string $date): array
    {
        $found = [];
        for ($offset = 0; $offset < 1000; $offset += 200) {
            $items = $this->read($this->send('get', '/reclamations', ['date_debut' => $date, 'limit' => 200, 'offset' => $offset]))['items'] ?? [];
            foreach ($items as $row) {
                $found[(int) $row['id']] = $row;
            }
            if (count($items) < 200) {
                break;
            }
        }

        return $found;
    }

    /**
     * L'état de colis par leur numéro de suivi (100 au plus par appel).
     *
     * @param  array<int, string>  $trackings
     * @return array<string, array> par numéro de suivi ; un numéro inconnu du transporteur est absent
     */
    public function statuses(array $trackings): array
    {
        if ($trackings === []) {
            return [];
        }
        $rows = $this->read($this->send('post', '/colis/statuts', ['trackings' => array_values($trackings)]))['trackings'] ?? [];

        return collect($rows)->filter(fn (array $row) => $row['trouve'] ?? false)->keyBy('tracking')->all();
    }

    /** Les colis qui portent notre numéro de commande (`id_externe`) — après une réponse perdue. */
    public function byExternalId(string $reference): array
    {
        $rows = $this->read($this->send('post', '/colis/statuts', ['id_externes' => [$reference]]))['id_externes'] ?? [];

        return collect($rows)->filter(fn (array $row) => $row['trouve'] ?? false)->flatMap(fn (array $row) => $row['colis'] ?? [])->values()->all();
    }

    private function send(string $method, string $path, array $body = []): Response
    {
        try {
            return $this->request()->{$method}($path, $body);
        } catch (ConnectionException) {
            throw new CarrierException('Le transporteur ne répond pas. Réessayez dans un instant.', false, true);
        }
    }

    private function request(): PendingRequest
    {
        if (! $this->configured()) {
            throw new CarrierException('Le transporteur n’est pas configuré : ECOM_DELIVERY_KEY et ECOM_DELIVERY_TOKEN manquent dans le .env du serveur.');
        }

        return Http::baseUrl(rtrim((string) config('services.ecom_delivery.base_url'), '/'))
            ->withHeaders([
                'X-API-Key' => config('services.ecom_delivery.key'),
                'X-API-Token' => config('services.ecom_delivery.token'),
            ])
            ->acceptJson()->asJson()->connectTimeout(8)->timeout(20);
    }

    /** Le corps d'une réponse réussie ; sinon le motif du transporteur, en clair. */
    private function read(Response $response): array
    {
        if ($response->successful()) {
            return (array) $response->json();
        }
        // `{ error: { code, message } }` partout ; les refus d'horaire sont sous `detail`.
        $error = $response->json('error') ?? $response->json('detail.error') ?? [];
        $message = match (true) {
            $response->status() === 401 => 'Clé ou token du transporteur refusés : vérifiez ECOM_DELIVERY_KEY et ECOM_DELIVERY_TOKEN.',
            $response->status() === 429 => 'Quota du transporteur dépassé : réessayez dans une minute.',
            ($error['code'] ?? null) === 'fournisseur_bloque' => 'Votre compte est bloqué chez le transporteur : aucun colis ne peut être déposé. Contactez-le.',
            ($error['code'] ?? null) === 'validation' => 'Données refusées par le transporteur : '.collect($error['details'] ?? [])->map(fn ($d) => ($d['champ'] ?? '?').' — '.($d['raison'] ?? '?'))->implode(' ; ').'.',
            filled($error['message'] ?? null) => 'Le transporteur refuse : '.$error['message'],
            default => 'Erreur du transporteur (HTTP '.$response->status().').',
        };
        // Un refus qui tient au MOMENT : quota, panne, guichet (ramassage, réclamations) fermé à cette heure.
        $later = in_array($response->status(), [429, 503], true)
            || in_array($error['code'] ?? null, ['jour_non_autorise', 'heure_non_ouverte', 'heure_depassee'], true);

        throw new CarrierException($message, false, $later);
    }
}
