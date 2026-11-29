<?php

namespace App\Http\Controllers;

use App\Domain\Books\BookPresenter;
use App\Domain\Books\DeliveryFees;
use App\Domain\Books\OrderNumber;
use App\Domain\Books\Wilayas;
use App\Domain\Push\AdminPush;
use App\Models\Book;
use App\Models\BookMessage;
use App\Models\BookOrder;
use App\Models\BookOrderEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * La vitrine publique de la librairie : catalogue, fiche d'un livre, demande
 * de commande (sans paiement en ligne), message de contact.
 */
class BookStoreController extends Controller
{
    private const PHONE = '/^(\+213|00213|0)?[\s.-]?[5-7]([\s.-]?\d){8}$/';

    /** Le jeton du formulaire (crypto.randomUUID côté navigateur, ou son repli). */
    private const DRAFT_TOKEN = '/^[A-Za-z0-9-]+$/';

    public function index()
    {
        $books = Book::published()->orderBy('sort_order')->orderBy('id')->get();

        return response()->json(['books' => $books->map(fn (Book $b) => BookPresenter::publicBook($b))]);
    }

    public function show(string $slug)
    {
        $book = Book::published()->where('slug', $slug)->firstOrFail();

        return response()->json(['book' => BookPresenter::publicBook($book, true)]);
    }

    public function wilayas()
    {
        return response()->json(['wilayas' => Wilayas::all()]);
    }

    public function order(Request $request, string $slug)
    {
        // Pot de miel : un humain ne remplit pas un champ caché. La réponse est
        // un faux succès, pour ne rien apprendre au robot.
        if (filled($request->input('website'))) {
            // Un faux numéro de la forme réelle (A-001…) : le robot n'apprend rien.
            return response()->json(['success' => true, 'reference' => OrderNumber::format(random_int(1, OrderNumber::PER_LETTER))], 201);
        }

        $book = Book::published()->where('slug', $slug)->firstOrFail();

        $data = $request->validate([
            'customerName' => 'required|string|min:3|max:150',
            'phone' => ['required', 'string', 'max:30', 'regex:'.self::PHONE],
            'email' => 'nullable|email|max:190',
            'wilaya' => ['required', 'string', Rule::in(Wilayas::labels())],
            'commune' => 'required|string|min:2|max:120',
            // L'adresse n'est plus demandée (2026-11-13) : wilaya + commune, précisées à l'appel.
            'address' => 'nullable|string|max:500',
            'customerNote' => 'nullable|string|max:500',
            'quantity' => 'required|integer|min:1|max:10',
            // Nullable exprès : un navigateur qui garde l'ancien formulaire en cache commande
            // encore ; mode et frais restent alors NULL, fixés à l'appel comme avant.
            'deliveryMode' => ['nullable', Rule::in(DeliveryFees::MODES)],
            // Le formulaire déjà enregistré comme commande INCOMPLÈTE (draft()) devient CETTE commande.
            'draftToken' => ['nullable', 'string', 'min:16', 'max:64', 'regex:'.self::DRAFT_TOKEN],
        ]);
        $mode = $data['deliveryMode'] ?? null;
        $phone = self::normalizePhone($data['phone']);

        $fields = [
            'customer_name' => $data['customerName'],
            'phone' => $phone,
            'email' => $data['email'] ?? null,
            'wilaya' => $data['wilaya'],
            'commune' => $data['commune'],
            'address' => $data['address'] ?? null,
            'customer_note' => $data['customerNote'] ?? null,
            'quantity' => $data['quantity'],
            // Le prix EN VIGUEUR au moment de l'envoi, figé — aussi pour une ligne incomplète
            // enregistrée sous un ancien prix.
            'unit_price' => $book->price,
            // Le frais est CALCULÉ ici par le tarif du transporteur, jamais lu du client.
            'delivery_mode' => $mode,
            'delivery_fee' => DeliveryFees::fee($data['wilaya'], $mode),
        ];

        $order = DB::transaction(function () use ($book, $data, $phone, $fields) {
            $draft = $this->findDraft($book, $data['draftToken'] ?? null, $phone);

            if ($draft) {
                // La ligne incomplète DEVIENT la commande (sa date de création reste celle du
                // premier champ rempli) ; ses états, réglés peut-être à un rappel, sont gardés.
                // Elle prend SON numéro maintenant (une ligne incomplète n'en consomme pas).
                $draft->fill($fields + ['kind' => BookOrder::KIND_ORDER, 'reference' => OrderNumber::next()])->save();
                BookOrderEvent::create(['book_order_id' => $draft->id, 'type' => 'kind', 'from_value' => BookOrder::KIND_INCOMPLETE, 'to_value' => BookOrder::KIND_ORDER]);
                $order = $draft;
            } else {
                $order = BookOrder::create($fields + [
                    'reference' => OrderNumber::next(),
                    'kind' => BookOrder::KIND_ORDER,
                    'draft_token' => $data['draftToken'] ?? null,
                    'book_id' => $book->id,
                    'call_status' => BookOrder::CALL_NEW,
                ]);
                BookOrderEvent::create(['book_order_id' => $order->id, 'type' => 'created', 'to_value' => BookOrder::CALL_NEW]);
            }

            // Les autres brouillons du même livre et du même numéro n'ont plus d'objet.
            BookOrder::incomplete()->where('book_id', $book->id)->where('phone', $phone)->whereKeyNot($order->id)->delete();

            return $order;
        });

        // Notification « طلب جديد » aux appareils de la librairie — APRÈS la réponse : le client
        // n'attend jamais l'envoi, et une panne d'envoi ne touche pas sa commande.
        AdminPush::later('book_order', $order->id);

        return response()->json([
            'success' => true,
            'reference' => $order->reference,
            'subtotal' => $order->subtotal(),
            'deliveryFee' => $order->delivery_fee,
            'total' => $order->total(),
        ], 201);
    }

    /**
     * Le formulaire rempli mais pas (encore) envoyé — une commande INCOMPLÈTE (2026-11-28),
     * pour rappeler le visiteur. Rien sans un téléphone algérien valide. Réponse toujours
     * `{ success: true }`, jamais un numéro de commande ; aucune notification.
     */
    public function draft(Request $request, string $slug)
    {
        if (filled($request->input('website'))) {
            return response()->json(['success' => true]);
        }

        $book = Book::published()->where('slug', $slug)->firstOrFail();

        $data = $request->validate([
            'draftToken' => ['required', 'string', 'min:16', 'max:64', 'regex:'.self::DRAFT_TOKEN],
            'phone' => ['required', 'string', 'max:30', 'regex:'.self::PHONE],
            'customerName' => 'nullable|string|max:150',
            'wilaya' => ['nullable', 'string', Rule::in(Wilayas::labels())],
            'commune' => 'nullable|string|max:120',
            'email' => 'nullable|email|max:190',
            'customerNote' => 'nullable|string|max:500',
            'quantity' => 'nullable|integer|min:1|max:10',
            'deliveryMode' => ['nullable', Rule::in(DeliveryFees::MODES)],
        ]);
        $phone = self::normalizePhone($data['phone']);
        $token = $data['draftToken'];

        // Ce formulaire est déjà une commande, ou ce numéro a commandé ce livre il y a moins de
        // 48 h : rien à rappeler, rien n'est enregistré. Une commande n'est jamais modifiée ici.
        $ordered = BookOrder::orders()->where('book_id', $book->id)
            ->where(fn ($q) => $q->where('draft_token', $token)
                ->orWhere(fn ($r) => $r->where('phone', $phone)->where('created_at', '>=', now()->subHours(48))))
            ->exists();
        if ($ordered) {
            return response()->json(['success' => true]);
        }

        $mode = $data['deliveryMode'] ?? null;
        $wilaya = $data['wilaya'] ?? null;
        $fields = [
            'draft_token' => $token,
            'phone' => $phone,
            'customer_name' => self::clean($data['customerName'] ?? null),
            'wilaya' => $wilaya,
            'commune' => self::clean($data['commune'] ?? null),
            'email' => $data['email'] ?? null,
            'customer_note' => self::clean($data['customerNote'] ?? null),
            'quantity' => $data['quantity'] ?? 1,
            // Pas encore une commande : le prix affiché est celui du moment ; il sera figé
            // quand la ligne DEVIENDRA une commande.
            'unit_price' => $book->price,
            'delivery_mode' => $mode,
            'delivery_fee' => $wilaya && $mode ? DeliveryFees::fee($wilaya, $mode) : null,
        ];

        DB::transaction(function () use ($book, $token, $phone, $fields) {
            $draft = $this->findDraft($book, $token, $phone);
            if ($draft) {
                $draft->fill($fields)->save();

                return;
            }
            $draft = BookOrder::create($fields + [
                'reference' => $this->provisionalReference(),
                'kind' => BookOrder::KIND_INCOMPLETE,
                'book_id' => $book->id,
                'call_status' => BookOrder::CALL_NEW,
            ]);
            BookOrderEvent::create(['book_order_id' => $draft->id, 'type' => 'created', 'to_value' => BookOrder::KIND_INCOMPLETE]);
        });

        return response()->json(['success' => true]);
    }

    /** La ligne incomplète de ce formulaire (par son jeton : un numéro corrigé), sinon de ce numéro. */
    private function findDraft(Book $book, ?string $token, string $phone): ?BookOrder
    {
        $drafts = fn () => BookOrder::incomplete()->where('book_id', $book->id)->lockForUpdate();

        return ($token ? $drafts()->where('draft_token', $token)->latest('id')->first() : null)
            ?? $drafts()->where('phone', $phone)->latest('id')->first();
    }

    private static function normalizePhone(string $phone): string
    {
        return preg_replace('/[\s.-]+/', '', $phone);
    }

    private static function clean(?string $value): ?string
    {
        $value = $value === null ? null : trim($value);

        return $value === '' ? null : $value;
    }

    public function message(Request $request)
    {
        if (filled($request->input('website'))) {
            return response()->json(['success' => true], 201);
        }

        $data = $request->validate([
            'fullName' => 'required|string|min:2|max:150',
            'email' => 'required|email|max:190',
            'phone' => ['nullable', 'string', 'max:30'],
            'country' => 'nullable|string|max:80',
            'role' => ['required', Rule::in(BookMessage::ROLES)],
            'school' => 'nullable|string|max:190',
            'bookOwner' => 'nullable|boolean',
            'subject' => ['required', Rule::in(BookMessage::SUBJECTS)],
            'message' => 'required|string|min:10|max:5000',
            'consent' => 'accepted',
            'bookSlug' => 'nullable|string|max:80',
        ]);

        $bookMessage = BookMessage::create([
            'book_id' => isset($data['bookSlug']) ? Book::where('slug', $data['bookSlug'])->value('id') : null,
            'full_name' => $data['fullName'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'country' => $data['country'] ?? null,
            'role' => $data['role'],
            'school' => $data['school'] ?? null,
            'book_owner' => (bool) ($data['bookOwner'] ?? false),
            'subject' => $data['subject'],
            'message' => $data['message'],
        ]);
        AdminPush::later('book_message', $bookMessage->id);

        return response()->json(['success' => true], 201);
    }

    /** La référence interne d'une ligne incomplète : unique, jamais un numéro de commande. */
    private function provisionalReference(): string
    {
        do {
            $reference = OrderNumber::provisional();
        } while (BookOrder::where('reference', $reference)->exists());

        return $reference;
    }
}
