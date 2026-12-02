<?php

namespace App\Http\Controllers;

use App\Domain\Books\BookPresenter;
use App\Domain\Books\Carrier\CarrierPlaces;
use App\Domain\Books\DeliveryFees;
use App\Domain\Books\OrderNumber;
use App\Domain\Push\AdminPush;
use App\Models\Book;
use App\Models\BookMessage;
use App\Models\BookOrder;
use App\Models\BookOrderEvent;
use App\Models\BookPageEvent;
use App\Models\CarrierWilaya;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * La vitrine publique de la librairie : catalogue, fiche d'un livre, demande
 * de commande (sans paiement en ligne), message de contact.
 */
class BookStoreController extends Controller
{
    /**
     * Un mobile algérien, tel qu'un client le tape : « 0555 12 34 56 », « 555123456 », l'indicatif
     * sous toutes ses formes (« +213 », « 00213 », « 213 » sans le plus) et le 0 gardé après lui
     * (« +213 0555… », « +213 (0) 555… »). Même règle que `orderValidation.js › normalizePhone`.
     */
    public const PHONE = '/^(?:(?:\+|00)?213[\s.-]?\(?0?\)?|0)?[\s.-]?[5-7]([\s.-]?\d){8}$/';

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

    public function __construct(private CarrierPlaces $places) {}

    /**
     * Une étape de la visite (BOOKS_STORE.md §6septies) : `step` ∈ view | form_seen | form_touched |
     * cta | whatsapp, `source` facultative (même forme et même nettoyage que celle d'une commande — une
     * source absurde ne fait jamais refuser l'événement). Un compteur de plus, rien d'autre : ni IP, ni
     * identifiant de visite. 204 sans corps.
     */
    public function event(Request $request, string $slug)
    {
        $book = Book::published()->where('slug', $slug)->firstOrFail();
        $data = $request->validate(['step' => ['required', 'string', Rule::in(BookPageEvent::STEPS)]]);

        BookPageEvent::record($book, $data['step'], self::source($request->input('source')));

        return response()->noContent();
    }

    /** Les wilayas DU TRANSPORTEUR, les modes qu'il y sert et son prix (BOOKS_STORE.md §2octies). */
    public function wilayas()
    {
        return response()->json(['wilayas' => $this->places->wilayas()->map(fn (CarrierWilaya $w) => CarrierPlaces::present($w))->values()]);
    }

    /**
     * TOUT le nécessaire du formulaire en UNE demande (wilayas, tarif, communes, bureaux), lu dès
     * l'ouverture de la page d'un livre : choisir une wilaya ne coûte plus aucun aller-retour.
     * ETag fort + 304 : un navigateur qui l'a déjà ne retélécharge rien.
     */
    public function delivery(Request $request)
    {
        $body = json_encode(['wilayas' => $this->places->everything()], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $etag = '"'.hash('xxh128', $body).'"';
        $headers = ['ETag' => $etag, 'Cache-Control' => 'public, max-age=300'];

        // Un proxy qui compresse (nginx gzip) rend l'ETag faible (`W/"…"`) : il compte quand même.
        $seen = array_map(fn (string $tag) => preg_replace('#^W/#', '', $tag), $request->getETags());
        if (in_array($etag, $seen, true)) {
            return response('', 304, $headers);
        }

        return response($body, 200, $headers + ['Content-Type' => 'application/json']);
    }

    /** Les communes et les bureaux du transporteur dans une wilaya. */
    public function places(int $id)
    {
        $wilaya = $this->places->find($id) ?? abort(404);

        return response()->json($this->places->places($wilaya));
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
            // Le numéro de la wilaya chez le transporteur ; `wilaya` (un libellé) reste lu pour un
            // navigateur qui garde l'ancien formulaire en cache.
            'wilayaId' => 'nullable|integer',
            'wilaya' => 'nullable|string|max:120',
            'commune' => 'required|string|min:2|max:120',
            'stopdeskCode' => 'nullable|string|max:20',
            // L'adresse n'est plus demandée (2026-11-13) : wilaya + commune, précisées à l'appel.
            'address' => 'nullable|string|max:500',
            'customerNote' => 'nullable|string|max:500',
            'quantity' => 'required|integer|min:1|max:10',
            // Nullable exprès : un navigateur qui garde l'ancien formulaire en cache commande
            // encore ; mode et frais restent alors NULL, fixés à l'appel comme avant.
            'deliveryMode' => ['nullable', Rule::in(DeliveryFees::MODES)],
            // Le formulaire déjà enregistré comme commande INCOMPLÈTE (draft()) devient CETTE commande.
            'draftToken' => ['nullable', 'string', 'min:16', 'max:64', 'regex:'.self::DRAFT_TOKEN],
            // Le frais que le formulaire AFFICHAIT : s'il n'est plus le tarif, rien n'est enregistré
            // (409) et le client voit le nouveau total avant de confirmer. Absent : ancien formulaire.
            'deliveryFeeSeen' => 'nullable|integer|min:0',
        ]);
        $mode = $data['deliveryMode'] ?? null;
        $phone = self::normalizePhone($data['phone']);
        $wilaya = $this->wilayaOf($data) ?? throw ValidationException::withMessages(['wilaya' => ['Wilaya inconnue du transporteur.']]);
        $desk = $this->deskOf($wilaya, $mode, $data);
        // La commune est CELLE du transporteur, à la lettre (il écrit « Bab Azzouar ») : le colis
        // partira avec ce nom. Un ancien formulaire (sans `wilayaId`) envoie encore la sienne.
        $communes = isset($data['wilayaId']) ? array_column($this->places->places($wilaya)['communes'], 'name') : [];
        if ($communes !== [] && ! in_array($data['commune'], $communes, true)) {
            throw ValidationException::withMessages(['commune' => ['Commune inconnue du transporteur dans cette wilaya.']]);
        }

        $fields = [
            'customer_name' => $data['customerName'],
            'phone' => $phone,
            'email' => $data['email'] ?? null,
            'wilaya' => $wilaya->name,
            'wilaya_id' => $wilaya->id,
            'commune' => $data['commune'],
            'stopdesk_code' => $desk['code'] ?? null,
            'stopdesk_name' => $desk['name'] ?? null,
            'address' => $data['address'] ?? null,
            'customer_note' => $data['customerNote'] ?? null,
            'quantity' => $data['quantity'],
            // Le prix EN VIGUEUR au moment de l'envoi, figé — aussi pour une ligne incomplète
            // enregistrée sous un ancien prix.
            'unit_price' => $book->price,
            // Le frais est CALCULÉ ici par le tarif du transporteur, jamais lu du client.
            'delivery_mode' => $mode,
            'delivery_fee' => DeliveryFees::fee($wilaya->id, $mode),
        ];

        // Le prix vu est le prix payé : un tarif changé entre l'affichage et l'envoi n'enregistre
        // RIEN (ni commande, ni brouillon converti, ni notification).
        if (isset($data['deliveryFeeSeen']) && (int) $data['deliveryFeeSeen'] !== $fields['delivery_fee']) {
            return response()->json([
                'code' => 'delivery_fee_changed',
                'deliveryFee' => $fields['delivery_fee'],
                'total' => $fields['unit_price'] * $fields['quantity'] + (int) $fields['delivery_fee'],
            ], 409);
        }

        // D'où vient la commande (BOOKS_STORE.md §6sexies c). Absente : une commande née d'un
        // brouillon garde la source du brouillon (fill() ne touche pas ses colonnes).
        $fields += self::source($request->input('source'));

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
            'wilayaId' => 'nullable|integer',
            'wilaya' => 'nullable|string|max:120',
            'commune' => 'nullable|string|max:120',
            'stopdeskCode' => 'nullable|string|max:20',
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
        // Une wilaya inconnue ne fait pas refuser le brouillon : elle reste simplement vide.
        $wilaya = $this->wilayaOf($data);
        $desk = $wilaya && $mode === DeliveryFees::DESK ? $this->places->stopdesk($wilaya, $data['stopdeskCode'] ?? null) : null;
        $fields = [
            'draft_token' => $token,
            'phone' => $phone,
            'customer_name' => self::clean($data['customerName'] ?? null),
            'wilaya' => $wilaya?->name,
            'wilaya_id' => $wilaya?->id,
            'commune' => self::clean($data['commune'] ?? null),
            'stopdesk_code' => $desk['code'] ?? null,
            'stopdesk_name' => $desk['name'] ?? null,
            'email' => $data['email'] ?? null,
            'customer_note' => self::clean($data['customerNote'] ?? null),
            'quantity' => $data['quantity'] ?? 1,
            // Pas encore une commande : le prix affiché est celui du moment ; il sera figé
            // quand la ligne DEVIENDRA une commande.
            'unit_price' => $book->price,
            'delivery_mode' => $mode,
            'delivery_fee' => DeliveryFees::fee($wilaya?->id, $mode),
        ] + self::source($request->input('source'));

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

    /** La wilaya d'une demande : par son numéro, sinon par son libellé (ancien formulaire). */
    private function wilayaOf(array $data): ?CarrierWilaya
    {
        return $this->places->find($data['wilayaId'] ?? null) ?? $this->places->byLabel($data['wilaya'] ?? null);
    }

    /**
     * Le bureau du retrait : OBLIGATOIRE quand le client choisit le bureau dans une wilaya qui en a
     * (owner, 2026-12-02). Un ancien formulaire (sans `wilayaId`) n'en propose pas : il passe sans.
     */
    private function deskOf(CarrierWilaya $wilaya, ?string $mode, array $data): ?array
    {
        if ($mode !== DeliveryFees::DESK) {
            return null;
        }
        $desk = $this->places->stopdesk($wilaya, $data['stopdeskCode'] ?? null);
        if ($desk === null && isset($data['wilayaId']) && $this->places->places($wilaya)['stopdesks'] !== []) {
            throw ValidationException::withMessages(['stopdeskCode' => ['Choisissez le bureau du retrait.']]);
        }

        return $desk;
    }

    /** La ligne incomplète de ce formulaire (par son jeton : un numéro corrigé), sinon de ce numéro. */
    private function findDraft(Book $book, ?string $token, string $phone): ?BookOrder
    {
        $drafts = fn () => BookOrder::incomplete()->where('book_id', $book->id)->lockForUpdate();

        return ($token ? $drafts()->where('draft_token', $token)->latest('id')->first() : null)
            ?? $drafts()->where('phone', $phone)->latest('id')->first();
    }

    /**
     * La source de la visite (`source: { utmSource, utmMedium, utmCampaign, utmTerm, utmContent,
     * metaClick }`, §6sexies c) → les colonnes de la commande. Elle ne fait JAMAIS refuser une
     * commande : aucune règle de validation, un nettoyage à la main — une valeur qui n'est pas une
     * chaîne est ignorée, les caractères de contrôle et de mise en forme sont retirés, 100
     * caractères au plus. Rien d'utile (ni UTM, ni clic Meta) : `[]`, la ligne garde ce qu'elle avait.
     *
     * @return array<string, string|bool|null>
     */
    public static function source(mixed $raw): array
    {
        if (! is_array($raw)) {
            return [];
        }
        $out = [];
        foreach (['utmSource' => 'utm_source', 'utmMedium' => 'utm_medium', 'utmCampaign' => 'utm_campaign', 'utmTerm' => 'utm_term', 'utmContent' => 'utm_content'] as $key => $column) {
            $value = $raw[$key] ?? null;
            $value = is_string($value) ? preg_replace('/[\p{Cc}\p{Cf}]+/u', '', $value) : null;
            $value = $value === null ? null : mb_substr(trim($value), 0, 100);
            $out[$column] = $value === '' ? null : $value;
        }
        $out['meta_click'] = in_array($raw['metaClick'] ?? null, [true, 1, '1', 'true'], true);

        return array_filter($out) === [] ? [] : $out;
    }

    /** Le numéro GARDÉ : toujours « 0 » + neuf chiffres, quelle que soit la forme tapée. */
    public static function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone);
        $national = preg_replace('/^(?:00)?213/', '', $digits);

        return preg_match('/^0?([5-7]\d{8})$/', $national, $m) ? '0'.$m[1] : $digits;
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
