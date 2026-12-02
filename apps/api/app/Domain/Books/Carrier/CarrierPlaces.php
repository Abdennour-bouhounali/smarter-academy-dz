<?php

namespace App\Domain\Books\Carrier;

use App\Domain\Push\AdminPush;
use App\Models\BookOrder;
use App\Models\CarrierFeeChange;
use App\Models\CarrierWilaya;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

/**
 * Les lieux et le tarif de la librairie SONT ceux du transporteur (owner, 2026-12-02 : « use only
 * the API's response to fill the wilayas and communes, never a static data, so they will be
 * synchronised with the delivery company ») — BOOKS_STORE.md §2octies.
 *
 * `carrier_wilayas` est la COPIE de ce que son API répond : wilayas (`/wilayas`), tarif
 * (`/tarifs`), communes (`/communes`) et bureaux (`/stopdesks`). Le formulaire public lit la
 * copie, jamais l'API : une panne du transporteur n'arrête pas les commandes. La copie se fait
 * - toute seule au premier besoin (table vide, wilaya jamais lue) ;
 * - chaque nuit, entière (`books:carrier-places`, planifiée).
 * Une lecture qui échoue garde ce qui était déjà là.
 */
class CarrierPlaces
{
    public function __construct(private EcomDelivery $carrier) {}

    /** @return Collection<int, CarrierWilaya> par numéro croissant ; lues chez le transporteur si la copie est vide */
    public function wilayas(): Collection
    {
        if (! CarrierWilaya::query()->exists() && $this->carrier->configured()) {
            try {
                $this->syncWilayas();
            } catch (CarrierException) {
                // Rien à montrer tant que le transporteur ne répond pas : la liste reste vide.
            }
        }

        return CarrierWilaya::query()->orderBy('id')->get();
    }

    public function find(?int $id): ?CarrierWilaya
    {
        return $id ? $this->wilayas()->firstWhere('id', $id) : null;
    }

    /**
     * La wilaya d'un LIBELLÉ : le nom du transporteur (« Alger »), ou l'ancien libellé d'un
     * formulaire resté en cache dans un navigateur (« الجزائر - Alger ») — accents et casse ignorés.
     */
    public function byLabel(?string $label): ?CarrierWilaya
    {
        $parts = explode(' - ', (string) $label);
        $name = self::key(end($parts));

        return $name === '' ? null : $this->wilayas()->first(fn (CarrierWilaya $w) => self::key($w->name) === $name);
    }

    /**
     * Les communes et les bureaux d'une wilaya, lus chez le transporteur s'ils ne l'ont jamais été.
     *
     * @return array{communes: array<int, array{name:string, deliverable:bool}>, stopdesks: array<int, array>}
     */
    public function places(CarrierWilaya $wilaya): array
    {
        if ($wilaya->places_synced_at === null && $this->carrier->configured()) {
            try {
                $this->syncPlaces($wilaya);
            } catch (CarrierException) {
                // Listes vides cette fois ; la prochaine demande réessaiera.
            }
        }

        return self::stored($wilaya);
    }

    /**
     * TOUT ce que le formulaire public lit, en UNE réponse (`GET /books/delivery`) : chaque wilaya
     * présentée (`present()`) avec ses lieux (`places`, la forme exacte de `places()`). Lit la copie
     * SEULEMENT — jamais le transporteur pour les lieux : une wilaya jamais relue a `places: null`
     * (le formulaire demande alors `/wilayas/{id}/places`, qui la relit). Seule une table vide fait
     * lire la liste, comme `wilayas()`.
     *
     * @return array<int, array>
     */
    public function everything(): array
    {
        return $this->wilayas()
            ->map(fn (CarrierWilaya $w) => self::present($w) + ['places' => $w->places_synced_at === null ? null : self::stored($w)])
            ->values()
            ->all();
    }

    /** Le bureau d'une wilaya par son code, ou null. */
    public function stopdesk(CarrierWilaya $wilaya, ?string $code): ?array
    {
        return blank($code) ? null : collect($this->places($wilaya)['stopdesks'])->firstWhere('code', $code);
    }

    /**
     * Relit les wilayas, les modes servis et le tarif (2 appels) ; un prix qui change est noté
     * (`carrier_fee_changes`, page « أسعار التوصيل »). Les commandes prennent le NOM du
     * transporteur pour leur wilaya (les anciennes portaient « الجزائر - Alger »).
     */
    public function syncWilayas(): int
    {
        $rows = $this->carrier->wilayas();
        $tariffs = collect($this->carrier->tariffs()['wilayas'] ?? [])->keyBy(fn (array $row) => (int) $row['wilaya']);

        $changed = null;
        foreach ($rows as $row) {
            $tariff = $tariffs->get($row['id']);
            // Un mode non servi n'a pas de prix (le transporteur écrit alors 0).
            $fees = [
                'fee_home' => $row['home'] && $tariff ? (int) $tariff['domicile'] : null,
                'fee_desk' => $row['desk'] && $tariff ? (int) $tariff['stopdesk'] : null,
            ];
            $wilaya = CarrierWilaya::find($row['id']);
            // Un prix qui CHANGE (jamais la première copie) est noté pour être annoncé.
            foreach ($wilaya ? ['home' => 'fee_home', 'desk' => 'fee_desk'] : [] as $mode => $column) {
                if ($wilaya->{$column} !== $fees[$column]) {
                    $changed = CarrierFeeChange::create(['wilaya_id' => $row['id'], 'mode' => $mode, 'old_fee' => $wilaya->{$column}, 'new_fee' => $fees[$column]])->id;
                }
            }
            CarrierWilaya::updateOrCreate(['id' => $row['id']], ['name' => $row['name'], 'home' => $row['home'], 'desk' => $row['desk']] + $fees);
            BookOrder::where('wilaya_id', $row['id'])->where('wilaya', '!=', $row['name'])->update(['wilaya' => $row['name']]);
        }
        // Le téléphone est prévenu (sujet `book_delivery_fee`) — envoi DIRECT : la relecture tourne
        // surtout dans le planificateur, sans réponse HTTP à attendre. Une panne ne casse pas la copie.
        if ($changed !== null) {
            try {
                app(AdminPush::class)->send('book_delivery_fee', $changed);
            } catch (Throwable $e) {
                Log::warning('webpush.fee_failed', ['message' => $e->getMessage()]);
            }
        }

        return count($rows);
    }

    /** Relit les communes et les bureaux d'UNE wilaya (2 appels). */
    public function syncPlaces(CarrierWilaya $wilaya): void
    {
        $communes = $this->carrier->communes($wilaya->id);
        $stopdesks = $this->carrier->stopdesks($wilaya->id);
        foreach ($stopdesks as &$desk) {
            // Sans lien donné par le transporteur : la recherche Google Maps de son adresse.
            $desk['map'] = filled($desk['map']) ? $desk['map'] : 'https://www.google.com/maps/search/?api=1&query='
                .rawurlencode(trim(($desk['address'] ?: $desk['name']).', '.($desk['commune'] ? $desk['commune'].', ' : '').$wilaya->name.', Algérie'));
        }
        unset($desk);

        $wilaya->fill(['communes' => $communes, 'stopdesks' => $stopdesks, 'places_synced_at' => now()])->save();
    }

    /**
     * La copie ENTIÈRE (2 + 2 × 58 appels). `$pause` est appelée entre deux wilayas : le quota du
     * transporteur est de 50 appels par minute.
     *
     * @return array{wilayas:int, failed:array<int, string>}
     */
    public function syncAll(?callable $pause = null): array
    {
        $count = $this->syncWilayas();
        $failed = [];
        foreach (CarrierWilaya::query()->orderBy('id')->get() as $wilaya) {
            try {
                $this->syncPlaces($wilaya);
            } catch (CarrierException $e) {
                $failed[$wilaya->id] = $e->getMessage();
            }
            if ($pause) {
                $pause();
            }
        }

        return ['wilayas' => $count, 'failed' => $failed];
    }

    /** Une wilaya pour le formulaire : `delivery` porte le prix de chaque mode SERVI (null sinon). */
    public static function present(CarrierWilaya $wilaya): array
    {
        return [
            'id' => $wilaya->id,
            'name' => $wilaya->name,
            'home' => $wilaya->home,
            'desk' => $wilaya->desk,
            'delivery' => ['home' => $wilaya->fee_home, 'desk' => $wilaya->fee_desk],
        ];
    }

    /** Les lieux tels que la copie les garde : la forme de `places()` et de `everything()`. */
    private static function stored(CarrierWilaya $wilaya): array
    {
        return ['communes' => $wilaya->communes ?? [], 'stopdesks' => $wilaya->stopdesks ?? []];
    }

    private static function key(?string $name): string
    {
        return Str::lower(trim(Str::ascii((string) $name)));
    }
}
