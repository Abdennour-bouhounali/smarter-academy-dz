<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Admin\ActivityLogger;
use App\Domain\Books\Ads\AdsAnalytics;
use App\Domain\Books\BookPresenter;
use App\Domain\Books\Carrier\CarrierPlaces;
use App\Domain\Books\Carrier\CarrierSync;
use App\Domain\Books\DeliveryFees;
use App\Domain\Books\DeliveryPayment;
use App\Domain\Books\OrderExport;
use App\Domain\Books\OrderNumber;
use App\Domain\Books\SalesAnalytics;
use App\Domain\Push\AdminPush;
use App\Http\Controllers\BookStoreController;
use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\BookOrderEvent;
use App\Models\BookOrderPayment;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Le suivi des commandes de livres : liste filtrée, deux états libres (l'appel,
 * le colis), frais et mode de livraison corrigeables après coup, paiements en lignes.
 *
 * Portées (`scope`) : `active` (défaut) — en cours ; `ended` — livrées, retournées ou
 * annulées ; `all` — sans condition (la page des seules lignes incomplètes, avec `kind`). Les
 * lignes INCOMPLÈTES (formulaire jamais envoyé) y vivent comme les autres (owner, 2026-11-29) ;
 * le filtre `kind` les isole. Les filtres s'appliquent DANS la liste.
 * Une commande livrée est encaissée toute seule (DeliveryPayment).
 */
class AdminBookOrderController extends Controller
{
    /**
     * Les informations du client que l'administration corrige À TOUT MOMENT (owner, 2026-12-02 :
     * « always edit ») — une ligne incomplète comme une commande : clé de l'API => colonne.
     */
    private const COLUMNS = [
        'customerName' => 'customer_name', 'phone' => 'phone', 'wilaya' => 'wilaya', 'commune' => 'commune',
        'address' => 'address', 'quantity' => 'quantity',
    ];

    /** Ce qu'une COMMANDE ne peut pas perdre (une ligne incomplète, si). */
    private const REQUIRED_ON_ORDER = ['customerName', 'phone', 'wilaya', 'commune'];

    public function __construct(private ActivityLogger $logger, private CarrierPlaces $places, private CarrierSync $carrierSync) {}

    public function index(Request $request)
    {
        $query = BookOrder::with(['book:id,title,slug', 'payments', 'claims'])
            // L'état d'appel d'AVANT le dernier changement : le bouton « استرجاع » d'une commande annulée (§2nonies).
            ->select('book_orders.*')->addSelect(['previous_call_status' => BookOrderEvent::select('from_value')
                ->whereColumn('book_order_id', 'book_orders.id')->where('type', 'call_status')
                ->latest('id')->limit(1)])
            // Combien de lignes portent CE téléphone (elle comprise), toutes pages confondues : la marque « مكرّر ».
            ->addSelect(['same_phone_count' => BookOrder::from('book_orders as twins')->selectRaw('count(*)')
                ->whereColumn('twins.phone', 'book_orders.phone')]);
        // Les deux genres vivent dans la même liste (owner, 2026-11-29) : une ligne incomplète est
        // en cours ou terminée comme une commande. `kind` filtre DANS la portée.
        // `all` : sans condition d'état — la page des seules lignes incomplètes (avec `kind`).
        match ($request->query('scope')) {
            'ended' => $query->ended(),
            'all' => null,
            default => $query->notEnded(),
        };
        if (in_array($kind = $request->query('kind'), BookOrder::KINDS, true)) {
            $query->where('kind', $kind);
        }

        if (in_array($whatsapp = $request->query('whatsappStatus'), BookOrder::WHATSAPP_STATUSES, true)) {
            $query->where('whatsapp_status', $whatsapp);
        }

        if ($call = $request->query('callStatus')) {
            $query->where('call_status', $call);
        }
        // `deliveryStatus=none` : pas encore expédiée.
        if ($delivery = $request->query('deliveryStatus')) {
            $delivery === 'none' ? $query->whereNull('delivery_status') : $query->where('delivery_status', $delivery);
        }
        // La page « المرتجعة » : quand chaque colis est devenu « Retour » (sa marque « جديد », BOOKS_STORE.md §6quater).
        if ($delivery === BookOrder::RETURNED) {
            $query->addSelect(['returned_at' => BookOrderEvent::select('created_at')
                ->whereColumn('book_order_id', 'book_orders.id')->where('type', 'delivery_status')
                ->where('to_value', BookOrder::RETURNED)->latest('id')->limit(1)]);
        }
        // « أوصله أنا » ou le transporteur (§2duodecies).
        if (in_array($by = $request->query('deliveredBy'), BookOrder::DELIVERERS, true)) {
            $query->where('delivered_by', $by);
        }
        if ($bookId = $request->query('bookId')) {
            $query->where('book_id', (int) $bookId);
        }
        if ($wilaya = $request->query('wilaya')) {
            $query->where('wilaya', $wilaya);
        }
        // La période (jours algériens, bornes comprises) : `from` / `to` en Y-m-d, l'un sans l'autre possible.
        $period = $request->validate([
            'from' => 'nullable|date_format:Y-m-d',
            'to' => 'nullable|date_format:Y-m-d',
        ]);
        if (filled($period['from'] ?? null)) {
            $query->where('book_orders.created_at', '>=', CarbonImmutable::createFromFormat('Y-m-d', $period['from'], SalesAnalytics::TZ)->startOfDay()->utc());
        }
        if (filled($period['to'] ?? null)) {
            $query->where('book_orders.created_at', '<=', CarbonImmutable::createFromFormat('Y-m-d', $period['to'], SalesAnalytics::TZ)->endOfDay()->utc());
        }
        if ($search = trim((string) $request->query('search'))) {
            $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $search).'%';
            // Le numéro actuel (A-001) OU l'ancien (BK-…, renuméroté le 2026-11-29).
            $query->where(fn ($q) => $q->where('customer_name', 'like', $like)
                ->orWhere('reference', 'like', $like)
                ->orWhere('legacy_reference', 'like', $like)
                ->orWhere('phone', 'like', $like));
        }

        // « مكرّر » (BOOKS_STORE.md §4) : les lignes dont le téléphone revient sur une AUTRE ligne (n'importe quelle
        // page, incomplètes comprises). Leur nombre, pour les filtres posés, est rendu à part (`duplicates`) ;
        // `duplicates=1` ne garde qu'elles, groupées par téléphone pour les voir côte à côte.
        $twins = BookOrder::query()->select('phone')->whereNotNull('phone')->where('phone', '!=', '')
            ->groupBy('phone')->havingRaw('count(*) > 1');
        $duplicates = (clone $query)->whereIn('book_orders.phone', $twins)->count();
        if ($request->boolean('duplicates')) {
            $query->whereIn('book_orders.phone', $twins)->orderBy('book_orders.phone');
        }

        $page = $query->latest('id')->paginate(min((int) $request->query('perPage', 20), 100));
        // Les noms des annonces de la page en UNE requête (BOOKS_STORE.md §6sexies c).
        $adNames = AdsAnalytics::adNames(collect($page->items())
            ->filter(fn (BookOrder $o) => $o->adSource() === BookOrder::SOURCE_AD)->pluck('utm_content')->all());
        $orders = collect($page->items())->map(fn (BookOrder $o) => BookPresenter::order($o, false, $adNames));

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
            'duplicates' => $duplicates,
        ]);
    }

    /**
     * « تنزيل CSV » (BOOKS_STORE.md §2undecies) : toutes les lignes, commandes et incomplètes, de la plus ancienne à
     * la plus récente — `from` / `to` (jours algériens) facultatifs. En FLUX ; les règles du fichier sont dans
     * `OrderExport`. Journalisé : le fichier porte les noms et les téléphones des clients.
     */
    public function export(Request $request)
    {
        $data = $request->validate([
            'from' => 'nullable|date_format:Y-m-d',
            'to' => 'nullable|date_format:Y-m-d|after_or_equal:from',
        ]);
        $from = $data['from'] ?? null;
        $to = $data['to'] ?? null;
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDERS_EXPORTED, 'book_order', null, null,
            ['from' => $from, 'to' => $to, 'rows' => OrderExport::query($from, $to)->count()]);

        return response()->streamDownload(function () use ($from, $to) {
            $out = fopen('php://output', 'w');
            OrderExport::write($out, $from, $to);
            fclose($out);
        }, 'commandes-livres-'.now(SalesAnalytics::TZ)->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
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
        // Les mêmes colis, SÉPARÉS par qui les porte (owner, 2026-12-12 — §2duodecies) : le transporteur, ou moi.
        $byDeliverer = array_fill_keys(BookOrder::DELIVERERS, $byDelivery);
        $expected = 0;   // commandes vivantes (ni annulées ni retournées)
        $delivered = 0;  // valeur livrée
        $expectedBooks = 0;   // les mêmes, valeur des livres seule (sans livraison)
        $deliveredBooks = 0;
        $collected = 0;  // encaissé net
        $collectedBooks = 0;  // encaissé, part des livres seule (sans livraison)
        $copies = 0;
        // À APPORTER au transporteur : confirmées et pas encore envoyées — les lignes qui portent « إرسال ».
        $waiting = $orders->filter(fn (BookOrder $o) => $o->call_status === BookOrder::CALL_CONFIRMED
            && $o->delivery_status === null && blank($o->carrier_tracking));
        $toShip = $waiting->reject(fn (BookOrder $o) => $o->isSelfDelivered());
        // À porter MOI-MÊME (« أوصله أنا ») : confirmées, pas encore parties.
        $toDeliverSelf = $waiting->filter(fn (BookOrder $o) => $o->isSelfDelivered());

        foreach ($orders as $o) {
            $byCall[$o->call_status] = ($byCall[$o->call_status] ?? 0) + 1;
            if ($o->delivery_status !== null) {
                $byDelivery[$o->delivery_status] = ($byDelivery[$o->delivery_status] ?? 0) + 1;
                $by = $o->isSelfDelivered() ? BookOrder::BY_SELF : BookOrder::BY_CARRIER;
                $byDeliverer[$by][$o->delivery_status] = ($byDeliverer[$by][$o->delivery_status] ?? 0) + 1;
            }
            $paid = $o->paidAmount();
            $collected += $paid;
            $collectedBooks += min(max(0, $paid), $o->subtotal());
            if ($o->isLive()) {
                $expected += $o->total();
                $expectedBooks += $o->subtotal();
            }
            if ($o->delivery_status === BookOrder::DELIVERED) {
                $delivered += $o->total();
                $deliveredBooks += $o->subtotal();
                $copies += $o->quantity;
            }
        }

        return response()->json([
            'totalOrders' => $orders->count(),
            'byCall' => $byCall,
            'byDelivery' => $byDelivery,
            'byDeliverer' => $byDeliverer,
            'toShip' => ['orders' => $toShip->count(), 'copies' => (int) $toShip->sum('quantity')],
            'toDeliverSelf' => ['orders' => $toDeliverSelf->count(), 'copies' => (int) $toDeliverSelf->sum('quantity')],
            'expectedRevenue' => $expected,
            'deliveredRevenue' => $delivered,
            'expectedBooksRevenue' => $expectedBooks,
            'deliveredBooksRevenue' => $deliveredBooks,
            'collected' => $collected,
            'collectedBooks' => $collectedBooks,
            'copiesDelivered' => $copies,
            'incompleteOrders' => BookOrder::incomplete()
                ->when($request->query('bookId'), fn ($q, $id) => $q->where('book_id', (int) $id))
                ->count(),
            // Les incomplètes encore à appeler : nouvelles ou sans réponse (les annulées n'y sont pas).
            'incompleteToCall' => BookOrder::incomplete()
                ->whereIn('call_status', [BookOrder::CALL_NEW, BookOrder::CALL_NO_ANSWER])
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
     *
     * `deliveredBy` (§2duodecies) : `self` — « أوصله أنا », l'administrateur porte le colis et pose son état à la
     * main ; `carrier` — le transporteur. Une commande dont le colis est DÉJÀ chez le transporteur ne passe pas à
     * `self` : on supprime d'abord ce colis (une même commande n'est jamais comptée des deux côtés).
     */
    public function updateStatus(Request $request, int $id)
    {
        $data = $request->validate([
            'callStatus' => ['sometimes', 'required', Rule::in(BookOrder::CALL_STATUSES)],
            // Le nombre d'appels sans réponse (BOOKS_STORE.md §2nonies) : posé tel quel (« +1 », « −1 », annulation).
            'callAttempts' => 'sometimes|required|integer|min:0|max:999',
            'deliveryStatus' => ['sometimes', 'nullable', Rule::in(BookOrder::DELIVERY_STATUSES)],
            'deliveredBy' => ['sometimes', 'required', Rule::in(BookOrder::DELIVERERS)],
        ]);
        if ($data === []) {
            throw ValidationException::withMessages(['callStatus' => ['Aucun état à changer.']]);
        }
        $order = $this->find($id);
        $before = ['callStatus' => $order->call_status, 'callAttempts' => $order->call_attempts, 'deliveryStatus' => $order->delivery_status, 'deliveredBy' => $order->delivered_by];
        if (($data['deliveredBy'] ?? null) === BookOrder::BY_SELF && filled($order->carrier_tracking)) {
            throw ValidationException::withMessages(['deliveredBy' => ['Ce colis est déjà chez le transporteur ('.$order->carrier_tracking.') : supprimez-le d’abord pour le livrer vous-même.']]);
        }
        // Un colis ne part pas sans nom, wilaya et commune ; avec eux, la ligne devient une commande.
        $ships = ($data['deliveryStatus'] ?? null) !== null;
        if ($ships && $order->isIncomplete() && ($missing = $this->missing($order)) !== []) {
            throw ValidationException::withMessages(['deliveryStatus' => ['Un colis ne part pas sans '.implode(', ', $missing).' : complétez la commande d’abord.']]);
        }

        DB::transaction(function () use ($order, $data, $request, $ships) {
            $attempts = $order->call_attempts;
            if (array_key_exists('callStatus', $data) && $data['callStatus'] !== $order->call_status) {
                $this->event($order, 'call_status', $order->call_status, $data['callStatus'], $request);
                $order->call_status = $data['callStatus'];
                // Passer à « Pas de réponse », c'est un appel de plus — sauf si la requête dit le nombre
                // (l'annulation d'un changement remet celui d'avant).
                if ($data['callStatus'] === BookOrder::CALL_NO_ANSWER) {
                    $attempts++;
                }
            }
            if (array_key_exists('callAttempts', $data)) {
                $attempts = $data['callAttempts'];
            }
            if ($attempts !== $order->call_attempts) {
                $this->event($order, 'call_attempts', (string) $order->call_attempts, (string) $attempts, $request);
                $order->call_attempts = $attempts;
            }
            if (array_key_exists('deliveredBy', $data) && $data['deliveredBy'] !== $order->delivered_by) {
                $this->event($order, 'delivered_by', $order->delivered_by, $data['deliveredBy'], $request);
                $order->delivered_by = $data['deliveredBy'];
            }
            if (array_key_exists('deliveryStatus', $data) && $data['deliveryStatus'] !== $order->delivery_status) {
                $this->event($order, 'delivery_status', $order->delivery_status, $data['deliveryStatus'], $request);
                $order->delivery_status = $data['deliveryStatus'];
            }
            if ($ships) {
                $this->completeIfReady($order, $request);
            }
            $order->save();
            DeliveryPayment::sync($order, $request->user());
        });
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_STATUS, 'book_order', $order->id, $before, ['callStatus' => $order->call_status, 'callAttempts' => $order->call_attempts, 'deliveryStatus' => $order->delivery_status, 'deliveredBy' => $order->delivered_by]);
        // Un colis qui DEVIENT « Retour » : notification après la réponse (BOOKS_STORE.md §6quater, 2026-12-08).
        if ($before['deliveryStatus'] !== BookOrder::RETURNED && $order->delivery_status === BookOrder::RETURNED) {
            AdminPush::later('book_returned', $order->id);
        }

        return response()->json(['order' => $this->present($order)]);
    }

    /**
     * Frais et mode de livraison, note interne — corrigés par l'administrateur.
     * Le frais est figé à la commande quand le client a choisi un mode (DeliveryFees) ; sinon,
     * ou pour une wilaya sans tarif, il est NULL. L'admin peut le fixer ou le corriger, et
     * changer le mode à l'appel de confirmation : **changer le mode RECALCULE le frais** sur le
     * tarif de la wilaya (owner, 2026-12-02 — `DeliveryFees::whenModeBecomes`), sauf si la même
     * requête porte un frais saisi à la main, qui fait autorité.
     */
    public function update(Request $request, int $id)
    {
        $data = $request->validate([
            'deliveryFee' => 'nullable|integer|min:0|max:100000',
            'deliveryFeeManual' => 'sometimes|boolean',
            'deliveryMode' => ['nullable', Rule::in(DeliveryFees::MODES)],
            'adminNote' => 'nullable|string|max:2000',
            // Le client — corrigeable sur toute ligne (incomplète : on la complète au rappel).
            'customerName' => 'sometimes|nullable|string|max:150',
            'phone' => ['sometimes', 'required', 'string', 'max:30', 'regex:'.BookStoreController::PHONE],
            'address' => 'sometimes|nullable|string|max:500',
            // La wilaya par son numéro chez le transporteur (ou son libellé) — BOOKS_STORE.md §2octies.
            'wilayaId' => 'sometimes|nullable|integer',
            'wilaya' => 'sometimes|nullable|string|max:120',
            'commune' => 'sometimes|nullable|string|max:120',
            'quantity' => 'sometimes|required|integer|min:1|max:10',
            // Le bureau du retrait (mode « bureau ») ; vide = l'effacer.
            'stopdeskCode' => 'sometimes|nullable|string|max:20',
        ]);
        $order = $this->find($id);
        // Une wilaya demandée doit être CELLE du transporteur ; la commande garde SON nom.
        $wilaya = null;
        if (array_key_exists('wilayaId', $data) || array_key_exists('wilaya', $data)) {
            $wilaya = $this->places->find($data['wilayaId'] ?? null) ?? $this->places->byLabel($data['wilaya'] ?? null);
            if (! $wilaya && (filled($data['wilayaId'] ?? null) || filled($data['wilaya'] ?? null))) {
                throw ValidationException::withMessages(['wilaya' => ['Wilaya inconnue du transporteur.']]);
            }
            $data['wilaya'] = $wilaya?->name;
        }
        $customer = array_intersect_key($data, self::COLUMNS);
        if (isset($customer['phone'])) {
            $customer['phone'] = BookStoreController::normalizePhone($customer['phone']);
        }
        if (! $order->isIncomplete()) {
            $emptied = array_filter(self::REQUIRED_ON_ORDER, fn ($key) => array_key_exists($key, $customer) && blank($customer[$key]));
            if ($emptied !== []) {
                throw ValidationException::withMessages(array_fill_keys($emptied, ['Une commande garde ce champ.']));
            }
        }

        DB::transaction(function () use ($order, $data, $customer, $wilaya, $request) {
            foreach ($customer as $key => $value) {
                $column = self::COLUMNS[$key];
                $value = is_string($value) ? (trim($value) === '' ? null : trim($value)) : $value;
                if ($value !== $order->{$column}) {
                    $this->event($order, $column, $order->{$column} === null ? null : (string) $order->{$column}, $value === null ? null : (string) $value, $request);
                    $order->{$column} = $value;
                }
            }
            if (array_key_exists('wilaya', $customer)) {
                $order->wilaya_id = $wilaya?->id;
            }
            // Le frais saisi À LA MAIN dans cette requête fait autorité : `deliveryFeeManual`, ou un
            // montant différent de celui de la commande (un écran plus ancien n'envoie pas le drapeau).
            $typed = array_key_exists('deliveryFee', $data)
                && (! empty($data['deliveryFeeManual']) || $data['deliveryFee'] !== $order->delivery_fee);
            $fee = $order->delivery_fee;
            if (array_key_exists('deliveryMode', $data) && $data['deliveryMode'] !== $order->delivery_mode) {
                // Le mode change : le frais suit le tarif de la wilaya (DeliveryFees::whenModeBecomes).
                $fee = DeliveryFees::whenModeBecomes($order, $data['deliveryMode']);
                $this->event($order, 'delivery_mode', $order->delivery_mode, $data['deliveryMode'], $request);
                $order->delivery_mode = $data['deliveryMode'];
            }
            // Une wilaya changée (ou complétée) prend son tarif pour le mode en vigueur.
            if ($order->isDirty('wilaya_id') && $order->delivery_mode) {
                $fee = DeliveryFees::fee($order->wilaya_id, $order->delivery_mode);
            }
            // Le bureau du retrait : celui qu'on choisit ici (il doit être de la wilaya) ; il tombe
            // quand la wilaya change ou que le mode n'est plus « bureau ».
            $desk = $order->delivery_mode === DeliveryFees::DESK && ! $order->isDirty('wilaya_id')
                ? ['code' => $order->stopdesk_code, 'name' => $order->stopdesk_name] : null;
            if (array_key_exists('stopdeskCode', $data) && $order->delivery_mode === DeliveryFees::DESK) {
                $place = $this->places->find($order->wilaya_id);
                $desk = $place ? $this->places->stopdesk($place, $data['stopdeskCode']) : null;
                if (filled($data['stopdeskCode']) && ! $desk) {
                    throw ValidationException::withMessages(['stopdeskCode' => ['Ce bureau n’est pas dans la wilaya de la commande.']]);
                }
            }
            // Un seul bureau dans la wilaya : c'est lui.
            if ($order->delivery_mode === DeliveryFees::DESK && blank($desk['code'] ?? null) && ($place = $this->places->find($order->wilaya_id))) {
                $all = $this->places->places($place)['stopdesks'];
                $desk = count($all) === 1 ? $all[0] : $desk;
            }
            if (($desk['code'] ?? null) !== $order->stopdesk_code) {
                $this->event($order, 'stopdesk', $order->stopdesk_name, $desk['name'] ?? null, $request);
                $order->fill(['stopdesk_code' => $desk['code'] ?? null, 'stopdesk_name' => $desk['name'] ?? null]);
            }
            if ($typed) {
                $fee = $data['deliveryFee'];
            }
            if ($fee !== $order->delivery_fee) {
                $this->event($order, 'delivery_fee', (string) $order->delivery_fee, (string) $fee, $request);
                $order->delivery_fee = $fee;
            }
            if (array_key_exists('adminNote', $data)) {
                $order->admin_note = $data['adminNote'];
            }
            // La sauvegarde qui complète nom, wilaya et commune fait de la ligne une commande.
            if ($customer !== []) {
                $this->completeIfReady($order, $request);
            }
            $order->save();
            DeliveryPayment::sync($order, $request->user());
        });
        // Le colis déjà chez le transporteur suit la commande (§2decies) : modifié s'il est en préparation,
        // réclamé sinon. Un refus ne défait pas l'enregistrement : il est gardé sur la commande et montré.
        $carrierSync = $this->carrierSync->push($order, $request->user());
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_UPDATED, 'book_order', $order->id, null, ['deliveryFee' => $order->delivery_fee, 'deliveryMode' => $order->delivery_mode] + ($customer !== [] ? ['completed' => array_keys($customer)] : []) + ($carrierSync !== 'none' ? ['carrierSync' => $carrierSync] : []));

        return response()->json(['order' => $this->present($order), 'carrierSync' => $carrierSync]);
    }

    /**
     * Le message WhatsApp envoyé À LA MAIN au client : son état, sur toute ligne, sans condition.
     * `sent` date l'envoi, `not_sent` l'efface, `no_whatsapp` le laisse. Le texte du message est
     * WhatsappMessage ; le navigateur y met le nom et le livre.
     */
    public function updateWhatsapp(Request $request, int $id)
    {
        $data = $request->validate(['status' => ['required', Rule::in(BookOrder::WHATSAPP_STATUSES)]]);
        $order = $this->find($id);
        $before = $order->whatsapp_status ?? BookOrder::WHATSAPP_NOT_SENT;

        if ($data['status'] !== $before) {
            DB::transaction(function () use ($order, $data, $before, $request) {
                $this->event($order, 'whatsapp_status', $before, $data['status'], $request);
                $order->whatsapp_status = $data['status'];
                if ($data['status'] === BookOrder::WHATSAPP_SENT) {
                    $order->whatsapp_sent_at = now();
                } elseif ($data['status'] === BookOrder::WHATSAPP_NOT_SENT) {
                    $order->whatsapp_sent_at = null;
                }
                $order->save();
            });
            $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_WHATSAPP, 'book_order', $order->id, ['whatsappStatus' => $before], ['whatsappStatus' => $data['status']]);
        }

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
            // Une commande livrée : la ligne automatique se réduit d'autant.
            DeliveryPayment::sync($order, $request->user());
        });
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_PAYMENT, 'book_order', $order->id, null, ['kind' => $data['kind'], 'amount' => $data['amount']]);

        return response()->json(['order' => $this->present($order)], 201);
    }

    public function removePayment(Request $request, int $id)
    {
        $payment = BookOrderPayment::findOrFail($id);
        if ($payment->automatic) {
            throw ValidationException::withMessages(['payment' => ['Le paiement automatique suit l’état « Livrée » : changez l’état, pas la ligne.']]);
        }
        $order = $this->find($payment->book_order_id);
        DB::transaction(function () use ($payment, $order, $request) {
            $payment->delete();
            DeliveryPayment::sync($order, $request->user());
        });
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_PAYMENT_REMOVED, 'book_order', $order->id, ['amount' => $payment->amount, 'kind' => $payment->kind], null);

        return response()->json(['order' => $this->present($order)]);
    }

    /** Seule une commande annulée ou retournée — ou une ligne incomplète — peut être supprimée. */
    public function destroy(Request $request, int $id)
    {
        $order = $this->find($id);
        if (! $order->isDeletable()) {
            throw ValidationException::withMessages(['status' => ['Ce colis est encore chez le transporteur ('.$order->carrier_tracking.') : supprimez-le d’abord chez lui, puis la commande.']]);
        }
        // Le journal garde la commande ENTIÈRE (client, montants, états, paiements) : une suppression par erreur se
        // retrouve, même si elle ne se reprend pas d'un clic.
        $snapshot = BookPresenter::order($order->load('payments'), false);
        $order->delete();
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_DELETED, 'book_order', $id, $snapshot, null);

        return response()->json(['success' => true]);
    }

    /** Ce qui manque à une ligne incomplète pour être une commande (noms de l'API). */
    private function missing(BookOrder $order): array
    {
        return array_keys(array_filter(
            ['customerName' => $order->customer_name, 'wilaya' => $order->wilaya, 'commune' => $order->commune],
            fn ($value) => blank($value),
        ));
    }

    /**
     * Une ligne incomplète dont le nom, la wilaya et la commune sont là DEVIENT une commande
     * (owner, 2026-11-29 : plus d'étape « convertir ») — prix unitaire figé au prix EN VIGUEUR,
     * événement `kind`, journal. Elle entre alors dans les chiffres.
     */
    private function completeIfReady(BookOrder $order, Request $request): void
    {
        if (! $order->isIncomplete() || $this->missing($order) !== []) {
            return;
        }
        $order->kind = BookOrder::KIND_ORDER;
        // Son numéro de commande (A-001…) — sous le verrou du compteur, dans la transaction appelante.
        $order->reference = OrderNumber::next();
        // La relation chargée par find() ne porte pas le prix.
        $order->unit_price = Book::whereKey($order->book_id)->value('price') ?? $order->unit_price;
        $this->event($order, 'kind', BookOrder::KIND_INCOMPLETE, BookOrder::KIND_ORDER, $request);
        $this->logger->log($request->user(), ActivityLogger::BOOK_ORDER_CONVERTED, 'book_order', $order->id, ['kind' => BookOrder::KIND_INCOMPLETE], ['kind' => BookOrder::KIND_ORDER, 'unitPrice' => $order->unit_price]);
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
