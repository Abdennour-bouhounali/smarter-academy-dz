<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Admin\ActivityLogger;
use App\Domain\Books\BookPresenter;
use App\Domain\Books\Carrier\CarrierException;
use App\Domain\Books\Carrier\CarrierParcels;
use App\Domain\Books\Carrier\CarrierPlaces;
use App\Domain\Books\Carrier\CarrierSync;
use App\Http\Controllers\Controller;
use App\Models\BookOrder;
use App\Models\CarrierFeeChange;
use App\Models\CarrierWilaya;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * Le colis d'une commande chez le transporteur (E-com Delivery, BOOKS_STORE.md §2septies) :
 * l'envoyer en un clic après l'appel, le marquer prêt, le supprimer, relire son état.
 * Un refus du transporteur revient en 422 sous la clé `carrier`, avec SON motif.
 */
class AdminBookCarrierController extends Controller
{
    public function __construct(private CarrierParcels $parcels, private CarrierPlaces $places, private CarrierSync $carrierSync, private ActivityLogger $logger) {}

    /** Les communes et les bureaux du transporteur pour la wilaya de la commande. */
    public function options(int $id)
    {
        return response()->json($this->guard(fn () => $this->parcels->options($this->find($id))));
    }

    public function send(Request $request, int $id)
    {
        $data = $request->validate([
            'stopdesk' => 'required|boolean',
            'commune' => 'required_if:stopdesk,false|nullable|string|max:50',
            'stopdeskCode' => 'required_if:stopdesk,true|nullable|string|max:10',
            'address' => 'nullable|string|max:100',
            'phone2' => 'nullable|string|max:25',
            'article' => 'required|string|max:255',
            'note' => 'nullable|string|max:255',
            'ready' => 'boolean',
        ]);

        return $this->act($request, $id, 'sent', fn (BookOrder $order) => $this->parcels->send($order, $data, $request->user()));
    }

    /** Rattache un colis déjà créé sur le site du transporteur, par son numéro de suivi. */
    public function link(Request $request, int $id)
    {
        $data = $request->validate(['tracking' => 'required|string|max:40']);

        return $this->act($request, $id, 'linked', fn (BookOrder $order) => $this->parcels->link($order, $data['tracking'], $request->user()));
    }

    public function ready(Request $request, int $id)
    {
        return $this->act($request, $id, 'ready', fn (BookOrder $order) => $this->parcels->markReady($order, $request->user()));
    }

    public function cancel(Request $request, int $id)
    {
        return $this->act($request, $id, 'deleted', fn (BookOrder $order) => $this->parcels->cancel($order, $request->user()));
    }

    /**
     * Repousse chez le transporteur ce que la commande porte et pas lui (§2decies) : modification si le
     * colis est en préparation, réclamation sinon. `carrierSync` : none | updated | claimed | manual | failed.
     */
    public function push(Request $request, int $id)
    {
        $order = $this->find($id);
        $outcome = $this->carrierSync->push($order, $request->user());
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_CARRIER, 'book_order', $order->id, null, ['action' => 'push', 'outcome' => $outcome, 'tracking' => $order->carrier_tracking]);

        return response()->json(['order' => $this->present($order), 'carrierSync' => $outcome]);
    }

    /** « صُحِّح يدويًا » : le colis a été corrigé sur le site du transporteur. */
    public function acknowledge(Request $request, int $id)
    {
        return $this->act($request, $id, 'acknowledged', fn (BookOrder $order) => $this->carrierSync->acknowledge($order, $request->user()));
    }

    /** Relit CE colis, tout de suite. */
    public function sync(int $id)
    {
        $order = $this->find($id);
        $this->guard(fn () => $this->parcels->refresh($order));

        return response()->json(['order' => $this->present($order)]);
    }

    /**
     * Relit tous les colis en cours. Appelée par la liste des commandes à son ouverture puis
     * régulièrement : le serveur ne relit qu'une fois toutes les 2 minutes (`changed: null`
     * sinon). Une panne du transporteur ne casse pas la liste : `changed: null` et son motif.
     */
    public function syncAll()
    {
        // `feeChanges` : les prix de livraison changés chez le transporteur et pas encore lus.
        $feeChanges = CarrierFeeChange::whereNull('seen_at')->count();
        try {
            return response()->json(['changed' => $this->parcels->refreshAll(), 'feeChanges' => $feeChanges]);
        } catch (CarrierException $e) {
            return response()->json(['changed' => null, 'problem' => $e->getMessage(), 'feeChanges' => $feeChanges]);
        }
    }

    /**
     * « أسعار التوصيل » : le prix du transporteur par wilaya, à domicile et au bureau, et les prix
     * qui ont CHANGÉ chez lui (non lus, puis ceux des 60 derniers jours) — BOOKS_STORE.md §2octies.
     */
    public function fees()
    {
        return response()->json($this->feesPayload());
    }

    /** Relit le tarif chez le transporteur, tout de suite. */
    public function refreshFees()
    {
        $this->guard(fn () => $this->places->syncWilayas());

        return response()->json($this->feesPayload());
    }

    /** « J'ai vu » : l'alerte des prix changés s'éteint. */
    public function seenFees()
    {
        CarrierFeeChange::whereNull('seen_at')->update(['seen_at' => now()]);

        return response()->json($this->feesPayload());
    }

    private function feesPayload(): array
    {
        $wilayas = $this->places->wilayas();
        $changes = CarrierFeeChange::with('wilaya:id,name')
            ->where(fn ($q) => $q->whereNull('seen_at')->orWhere('created_at', '>=', now()->subDays(60)))
            ->latest('id')->limit(200)->get();

        return [
            'configured' => $this->parcels->configured(),
            'wilayas' => $wilayas->map(fn (CarrierWilaya $w) => CarrierPlaces::present($w))->values(),
            'syncedAt' => $wilayas->max('updated_at'),
            'changes' => $changes->map(fn (CarrierFeeChange $c) => [
                'id' => $c->id, 'wilayaId' => $c->wilaya_id, 'wilaya' => $c->wilaya?->name, 'mode' => $c->mode,
                'oldFee' => $c->old_fee, 'newFee' => $c->new_fee, 'at' => $c->created_at, 'seen' => $c->seen_at !== null,
            ])->values(),
        ];
    }

    private function act(Request $request, int $id, string $what, Closure $action)
    {
        $order = $this->find($id);
        $tracking = $order->carrier_tracking;
        $this->guard(fn () => $action($order));
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_CARRIER, 'book_order', $order->id, null, ['action' => $what, 'tracking' => $order->carrier_tracking ?? $tracking]);

        return response()->json(['order' => $this->present($order)]);
    }

    private function guard(Closure $action): mixed
    {
        try {
            return $action();
        } catch (CarrierException $e) {
            throw ValidationException::withMessages(['carrier' => [$e->getMessage()]]);
        }
    }

    private function find(int $id): BookOrder
    {
        return BookOrder::with(['book:id,title,slug', 'payments'])->findOrFail($id);
    }

    private function present(BookOrder $order): array
    {
        return BookPresenter::order($order->fresh(['book:id,title,slug', 'payments', 'events.user']), true);
    }
}
