<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Admin\ActivityLogger;
use App\Domain\Books\BookPresenter;
use App\Domain\Books\Carrier\CarrierException;
use App\Domain\Books\Carrier\CarrierParcels;
use App\Http\Controllers\Controller;
use App\Models\BookOrder;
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
    public function __construct(private CarrierParcels $parcels, private ActivityLogger $logger) {}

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
        try {
            return response()->json(['changed' => $this->parcels->refreshAll()]);
        } catch (CarrierException $e) {
            return response()->json(['changed' => null, 'problem' => $e->getMessage()]);
        }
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
