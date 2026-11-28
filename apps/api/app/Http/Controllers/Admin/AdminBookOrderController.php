<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Admin\ActivityLogger;
use App\Domain\Books\BookPresenter;
use App\Domain\Books\DeliveryFees;
use App\Domain\Books\Wilayas;
use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\BookOrderEvent;
use App\Models\BookOrderPayment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Le suivi des commandes de livres : liste filtrée, deux états libres (l'appel,
 * le colis), frais et mode de livraison corrigeables après coup, paiements en lignes.
 *
 * Trois listes (`scope`, 2026-11-28) : `active` (défaut) — les commandes en cours ;
 * `ended` — livrées, retournées ou annulées ; `incomplete` — les formulaires remplis mais
 * jamais envoyés. Les filtres s'appliquent DANS la liste choisie.
 */
class AdminBookOrderController extends Controller
{
    /** Ce que l'administration complète sur une ligne incomplète : clé de l'API => colonne. */
    private const COLUMNS = ['customerName' => 'customer_name', 'wilaya' => 'wilaya', 'commune' => 'commune', 'quantity' => 'quantity'];

    public function __construct(private ActivityLogger $logger) {}

    public function index(Request $request)
    {
        $query = BookOrder::with(['book:id,title,slug', 'payments']);
        match ($request->query('scope')) {
            'ended' => $query->orders()->ended(),
            'incomplete' => $query->incomplete(),
            default => $query->orders()->notEnded(),
        };

        if ($call = $request->query('callStatus')) {
            $query->where('call_status', $call);
        }
        // `deliveryStatus=none` : pas encore expédiée.
        if ($delivery = $request->query('deliveryStatus')) {
            $delivery === 'none' ? $query->whereNull('delivery_status') : $query->where('delivery_status', $delivery);
        }
        if ($bookId = $request->query('bookId')) {
            $query->where('book_id', (int) $bookId);
        }
        if ($wilaya = $request->query('wilaya')) {
            $query->where('wilaya', $wilaya);
        }
        if ($search = trim((string) $request->query('search'))) {
            $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $search).'%';
            $query->where(fn ($q) => $q->where('customer_name', 'like', $like)
                ->orWhere('reference', 'like', $like)
                ->orWhere('phone', 'like', $like));
        }

        $page = $query->latest('id')->paginate(min((int) $request->query('perPage', 20), 100));
        $orders = collect($page->items())->map(fn (BookOrder $o) => BookPresenter::order($o));

        // Le filtre « paiement » est calculé (les paiements sont des lignes) :
        // appliqué sur la page, qui reste petite.
        if ($payment = $request->query('paymentStatus')) {
            $orders = $orders->where('paymentStatus', $payment)->values();
        }

        return response()->json([
            'orders' => $orders,
            'total' => $page->total(),
            'page' => $page->currentPage(),
            'lastPage' => $page->lastPage(),
        ]);
    }

    public function stats(Request $request)
    {
        // Toutes les VRAIES commandes (terminées comprises) ; les lignes incomplètes n'entrent
        // dans aucun chiffre, leur nombre est donné à part.
        $orders = BookOrder::with('payments')->orders()
            ->when($request->query('bookId'), fn ($q, $id) => $q->where('book_id', (int) $id))
            ->get();

        $byCall = array_fill_keys(BookOrder::CALL_STATUSES, 0);
        $byDelivery = array_fill_keys(BookOrder::DELIVERY_STATUSES, 0);
        $expected = 0;   // commandes vivantes (ni annulées ni retournées)
        $delivered = 0;  // valeur livrée
        $expectedBooks = 0;   // les mêmes, valeur des livres seule (sans livraison)
        $deliveredBooks = 0;
        $collected = 0;  // encaissé net
        $toCollect = 0;  // livré mais pas (entièrement) encaissé
        $copies = 0;

        foreach ($orders as $o) {
            $byCall[$o->call_status] = ($byCall[$o->call_status] ?? 0) + 1;
            if ($o->delivery_status !== null) {
                $byDelivery[$o->delivery_status] = ($byDelivery[$o->delivery_status] ?? 0) + 1;
            }
            $paid = $o->paidAmount();
            $collected += $paid;
            if ($o->isLive()) {
                $expected += $o->total();
                $expectedBooks += $o->subtotal();
            }
            if ($o->delivery_status === BookOrder::DELIVERED) {
                $delivered += $o->total();
                $deliveredBooks += $o->subtotal();
                $copies += $o->quantity;
                $toCollect += max(0, $o->total() - $paid);
            }
        }

        return response()->json([
            'totalOrders' => $orders->count(),
            'byCall' => $byCall,
            'byDelivery' => $byDelivery,
            'expectedRevenue' => $expected,
            'deliveredRevenue' => $delivered,
            'expectedBooksRevenue' => $expectedBooks,
            'deliveredBooksRevenue' => $deliveredBooks,
            'collected' => $collected,
            'toCollect' => $toCollect,
            'copiesDelivered' => $copies,
            'incompleteOrders' => BookOrder::incomplete()
                ->when($request->query('bookId'), fn ($q, $id) => $q->where('book_id', (int) $id))
                ->count(),
        ]);
    }

    public function show(int $id)
    {
        return response()->json(['order' => $this->present($this->find($id))]);
    }

    /**
     * L'appel et le colis, chacun corrigé LIBREMENT (owner, 2026-11-24 : une erreur de clic
     * se reprend) — aucune transition imposée. `deliveryStatus: null` = pas encore expédiée.
     * Chaque changement laisse une ligne dans l'historique.
     */
    public function updateStatus(Request $request, int $id)
    {
        $data = $request->validate([
            'callStatus' => ['sometimes', 'required', Rule::in(BookOrder::CALL_STATUSES)],
            'deliveryStatus' => ['sometimes', 'nullable', Rule::in(BookOrder::DELIVERY_STATUSES)],
        ]);
        if ($data === []) {
            throw ValidationException::withMessages(['callStatus' => ['Aucun état à changer.']]);
        }
        $order = $this->find($id);
        $before = ['callStatus' => $order->call_status, 'deliveryStatus' => $order->delivery_status];

        DB::transaction(function () use ($order, $data, $request) {
            if (array_key_exists('callStatus', $data) && $data['callStatus'] !== $order->call_status) {
                $this->event($order, 'call_status', $order->call_status, $data['callStatus'], $request);
                $order->call_status = $data['callStatus'];
            }
            if (array_key_exists('deliveryStatus', $data) && $data['deliveryStatus'] !== $order->delivery_status) {
                $this->event($order, 'delivery_status', $order->delivery_status, $data['deliveryStatus'], $request);
                $order->delivery_status = $data['deliveryStatus'];
            }
            $order->save();
        });
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_STATUS, 'book_order', $order->id, $before, ['callStatus' => $order->call_status, 'deliveryStatus' => $order->delivery_status]);

        return response()->json(['order' => $this->present($order)]);
    }

    /**
     * Frais et mode de livraison, note interne — corrigés par l'administrateur.
     * Le frais est figé à la commande quand le client a choisi un mode (DeliveryFees) ; sinon,
     * ou pour une wilaya sans tarif, il est NULL. L'admin peut le fixer ou le corriger, et
     * changer le mode à l'appel de confirmation : changer le mode ne recalcule PAS le frais —
     * le frais saisi par l'admin reste l'autorité.
     */
    public function update(Request $request, int $id)
    {
        $data = $request->validate([
            'deliveryFee' => 'nullable|integer|min:0|max:100000',
            'deliveryMode' => ['nullable', Rule::in(DeliveryFees::MODES)],
            'adminNote' => 'nullable|string|max:2000',
            // Une ligne INCOMPLÈTE seulement : l'administration la complète au rappel.
            'customerName' => 'sometimes|nullable|string|max:150',
            'wilaya' => ['sometimes', 'nullable', 'string', Rule::in(Wilayas::labels())],
            'commune' => 'sometimes|nullable|string|max:120',
            'quantity' => 'sometimes|required|integer|min:1|max:10',
        ]);
        $order = $this->find($id);
        $customer = array_intersect_key($data, self::COLUMNS);
        if ($customer !== [] && ! $order->isIncomplete()) {
            throw ValidationException::withMessages(['kind' => ['Seule une commande incomplète se complète ici.']]);
        }

        DB::transaction(function () use ($order, $data, $customer, $request) {
            foreach ($customer as $key => $value) {
                $column = self::COLUMNS[$key];
                $value = is_string($value) ? (trim($value) === '' ? null : trim($value)) : $value;
                if ($value !== $order->{$column}) {
                    $this->event($order, $column, $order->{$column} === null ? null : (string) $order->{$column}, $value === null ? null : (string) $value, $request);
                    $order->{$column} = $value;
                }
            }
            // Pas encore une commande : une wilaya complétée prend le tarif, sauf frais saisi à côté.
            if ($order->isDirty('wilaya') && ! array_key_exists('deliveryFee', $data) && $order->delivery_mode) {
                $fee = $order->wilaya ? DeliveryFees::fee($order->wilaya, $order->delivery_mode) : null;
                if ($fee !== $order->delivery_fee) {
                    $this->event($order, 'delivery_fee', (string) $order->delivery_fee, (string) $fee, $request);
                    $order->delivery_fee = $fee;
                }
            }
            if (array_key_exists('deliveryFee', $data) && $data['deliveryFee'] !== $order->delivery_fee) {
                $this->event($order, 'delivery_fee', (string) $order->delivery_fee, (string) $data['deliveryFee'], $request);
                $order->delivery_fee = $data['deliveryFee'];
            }
            if (array_key_exists('deliveryMode', $data) && $data['deliveryMode'] !== $order->delivery_mode) {
                $this->event($order, 'delivery_mode', $order->delivery_mode, $data['deliveryMode'], $request);
                $order->delivery_mode = $data['deliveryMode'];
            }
            if (array_key_exists('adminNote', $data)) {
                $order->admin_note = $data['adminNote'];
            }
            $order->save();
        });
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_UPDATED, 'book_order', $order->id, null, ['deliveryFee' => $order->delivery_fee, 'deliveryMode' => $order->delivery_mode] + ($customer !== [] ? ['completed' => array_keys($customer)] : []));

        return response()->json(['order' => $this->present($order)]);
    }

    /**
     * Une commande incomplète devient une commande : refusé (422, champ par champ) tant que le
     * nom, la wilaya ou la commune manque. Le prix unitaire est figé ICI, au prix en vigueur.
     */
    public function convert(Request $request, int $id)
    {
        $order = $this->find($id);
        if (! $order->isIncomplete()) {
            throw ValidationException::withMessages(['kind' => ['Cette commande n’est pas incomplète.']]);
        }
        $missing = [];
        foreach (self::COLUMNS as $key => $column) {
            if ($key !== 'quantity' && blank($order->{$column})) {
                $missing[$key] = ['Champ requis pour en faire une commande.'];
            }
        }
        if ($missing !== []) {
            throw ValidationException::withMessages($missing);
        }

        DB::transaction(function () use ($order, $request) {
            $order->kind = BookOrder::KIND_ORDER;
            // Le prix EN VIGUEUR (la relation chargée par find() ne porte pas le prix).
            $order->unit_price = Book::whereKey($order->book_id)->value('price') ?? $order->unit_price;
            $order->save();
            $this->event($order, 'kind', BookOrder::KIND_INCOMPLETE, BookOrder::KIND_ORDER, $request);
        });
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_CONVERTED, 'book_order', $order->id, ['kind' => BookOrder::KIND_INCOMPLETE], ['kind' => BookOrder::KIND_ORDER, 'unitPrice' => $order->unit_price]);

        return response()->json(['order' => $this->present($order)]);
    }

    public function addPayment(Request $request, int $id)
    {
        $data = $request->validate([
            'kind' => ['required', Rule::in([BookOrderPayment::PAYMENT, BookOrderPayment::REFUND])],
            'amount' => 'required|integer|min:1|max:1000000',
            'method' => ['required', Rule::in(BookOrderPayment::METHODS)],
            'note' => 'nullable|string|max:255',
            'receivedAt' => 'nullable|date',
        ]);
        $order = $this->find($id);

        // Un remboursement ne peut dépasser ce qui a été encaissé.
        if ($data['kind'] === BookOrderPayment::REFUND && $data['amount'] > $order->paidAmount()) {
            throw ValidationException::withMessages(['amount' => ['Le remboursement dépasse le montant encaissé.']]);
        }

        DB::transaction(function () use ($order, $data, $request) {
            $order->payments()->create([
                'kind' => $data['kind'],
                'amount' => $data['amount'],
                'method' => $data['method'],
                'note' => $data['note'] ?? null,
                'received_at' => $data['receivedAt'] ?? now(),
                'recorded_by' => $request->user()->id,
            ]);
            $this->event($order, $data['kind'], null, (string) $data['amount'], $request);
        });
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_PAYMENT, 'book_order', $order->id, null, ['kind' => $data['kind'], 'amount' => $data['amount']]);

        return response()->json(['order' => $this->present($order)], 201);
    }

    public function removePayment(Request $request, int $id)
    {
        $payment = BookOrderPayment::findOrFail($id);
        $order = $this->find($payment->book_order_id);
        $payment->delete();
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_PAYMENT_REMOVED, 'book_order', $order->id, ['amount' => $payment->amount, 'kind' => $payment->kind], null);

        return response()->json(['order' => $this->present($order)]);
    }

    /** Seule une commande annulée ou retournée — ou une ligne incomplète — peut être supprimée. */
    public function destroy(Request $request, int $id)
    {
        $order = $this->find($id);
        if (! $order->isDeletable()) {
            throw ValidationException::withMessages(['status' => ['Seule une commande annulée, retournée ou incomplète peut être supprimée.']]);
        }
        $order->delete();
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_DELETED, 'book_order', $id, ['reference' => $order->reference], null);

        return response()->json(['success' => true]);
    }

    private function find(int $id): BookOrder
    {
        return BookOrder::with(['book:id,title,slug', 'payments', 'events.user'])->findOrFail($id);
    }

    private function present(BookOrder $order): array
    {
        return BookPresenter::order($order->fresh(['book:id,title,slug', 'payments', 'events.user']), true);
    }

    private function event(BookOrder $order, string $type, ?string $from, ?string $to, Request $request): void
    {
        BookOrderEvent::create([
            'book_order_id' => $order->id,
            'type' => $type,
            'from_value' => $from,
            'to_value' => $to,
            'user_id' => $request->user()->id,
        ]);
    }
}
