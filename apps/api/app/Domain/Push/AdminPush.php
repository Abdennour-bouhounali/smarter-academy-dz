<?php

namespace App\Domain\Push;

use App\Models\BookMessage;
use App\Models\BookOrder;
use App\Models\CarrierFeeChange;
use App\Models\Contact;
use App\Models\PushSubscription;
use App\Models\StudentReport;
use App\Models\SubscriptionRequest;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Les notifications du tableau de bord sur le téléphone (Web Push) — BOOKS_STORE.md §6quater.
 *
 * Un événement = un SUJET (`TOPICS`) avec son public : l'administrateur reçoit tout ; le
 * « مسؤول المبيعات » ne reçoit que la librairie. Chaque appareil choisit ses sujets
 * (`push_subscriptions.topics`, NULL = tous ceux de son rôle).
 *
 * Écran verrouillé : ce qui s'est passé, une catégorie, un compte, un montant — JAMAIS le nom,
 * le téléphone, l'adresse ou le message d'une personne (des élèves mineurs y figurent).
 *
 * Tout part APRÈS la réponse (`later()`) : une inscription, une commande ou un signalement ne
 * dépend jamais de l'envoi, et une panne d'envoi est absorbée.
 */
class AdminPush
{
    public const TOPICS = [
        'book_order' => [User::ROLE_ADMIN, User::ROLE_BOOK_MANAGER],
        'book_message' => [User::ROLE_ADMIN, User::ROLE_BOOK_MANAGER],
        'book_delivery_fee' => [User::ROLE_ADMIN, User::ROLE_BOOK_MANAGER],
        // Une ligne encore incomplète 10 minutes après sa création (IncompleteNotifier) ; un colis revenu (2026-12-08).
        'book_incomplete' => [User::ROLE_ADMIN, User::ROLE_BOOK_MANAGER],
        'book_returned' => [User::ROLE_ADMIN, User::ROLE_BOOK_MANAGER],
        'new_student' => [User::ROLE_ADMIN],
        'new_teacher' => [User::ROLE_ADMIN],
        'contact_message' => [User::ROLE_ADMIN],
        'student_report' => [User::ROLE_ADMIN],
        'subscription_request' => [User::ROLE_ADMIN],
    ];

    /**
     * Combien de temps le service de notifications du téléphone GARDE un message pour un appareil
     * éteint ou hors réseau (2026-11-29). C'était 1 h pour tout : un téléphone hors réseau plus
     * d'une heure perdait la commande. Une commande, un message, une ligne incomplète, un retour : 3 jours ;
     * le reste : 1 jour.
     */
    public const TTL = ['book_order' => 259200, 'book_message' => 259200, 'book_incomplete' => 259200, 'book_returned' => 259200];

    public const DEFAULT_TTL = 86400;

    private const REPORT_LABELS = [
        StudentReport::CATEGORY_MATH_ERROR => 'خطأ رياضي',
        StudentReport::CATEGORY_MANIPULATION => 'النشاط لا يعمل',
        StudentReport::CATEGORY_UNCLEAR => 'سؤال غير واضح',
        StudentReport::CATEGORY_ANSWER => 'مشكل في الإجابة أو التصحيح',
        StudentReport::CATEGORY_DISPLAY => 'مشكل في العرض',
        StudentReport::CATEGORY_TYPO => 'خطأ في الكتابة',
        StudentReport::CATEGORY_OTHER => 'أخرى',
    ];

    private const BOOK_SUBJECTS = [
        'general' => 'سؤال عام', 'feedback' => 'ملاحظات حول الكتاب', 'support' => 'دعم تقني',
        'mentoring' => 'حصة إرشاد', 'teacher_collab' => 'تعاون مع الأساتذة',
        'bulk_purchase' => 'شراء بالجملة', 'other' => 'آخر',
    ];

    public function __construct(private PushSender $sender) {}

    /** Les sujets qu'un rôle peut recevoir. @return array<int, string> */
    public static function topicsFor(string $role): array
    {
        return array_keys(array_filter(self::TOPICS, fn (array $roles) => in_array($role, $roles, true)));
    }

    /**
     * Programme l'envoi APRÈS la réponse (dans le même processus PHP, une fois la réponse
     * partie : `fastcgi_finish_request` / `litespeed_finish_request`). Ne lève jamais : une
     * panne est JOURNALISÉE (`webpush.later_failed`) — elle était avalée sans trace.
     */
    public static function later(string $topic, int $id): void
    {
        try {
            dispatch(function () use ($topic, $id) {
                try {
                    app(self::class)->send($topic, $id);
                } catch (Throwable $e) {
                    Log::warning('webpush.later_failed', ['topic' => $topic, 'id' => $id, 'message' => $e->getMessage()]);
                }
            })->afterResponse();
        } catch (Throwable $e) {
            // L'événement (inscription, commande…) prime sur sa notification.
            Log::warning('webpush.later_failed', ['topic' => $topic, 'id' => $id, 'message' => $e->getMessage()]);
        }
    }

    /**
     * Pour un chemin qui tourne AUSSI dans le planificateur (la relecture des colis, 2026-12-08) : dans une
     * commande artisan, envoi direct (rien à attendre, et `afterResponse()` n'y part qu'à la toute fin du
     * processus) ; sous une requête HTTP, après la réponse (`later()`). Ne lève jamais.
     */
    public static function soon(string $topic, int $id): void
    {
        if (! app()->runningInConsole()) {
            self::later($topic, $id);

            return;
        }
        try {
            app(self::class)->send($topic, $id);
        } catch (Throwable $e) {
            Log::warning('webpush.console_failed', ['topic' => $topic, 'id' => $id, 'message' => $e->getMessage()]);
        }
    }

    public function send(string $topic, int $id): void
    {
        if (! isset(self::TOPICS[$topic]) || ! $this->sender->enabled()) {
            return;
        }
        $payload = $this->payload($topic, $id);
        if ($payload === null) {
            return;
        }
        // `topic` : le service worker prévient la page ouverte (elle recharge sa liste) ;
        // `ttl` / `urgency` : lus par l'émetteur, ils ne partent pas dans le message.
        $this->deliver($this->recipients($topic)->get(), $payload + [
            'topic' => $topic,
            'ttl' => self::TTL[$topic] ?? self::DEFAULT_TTL,
            'urgency' => 'high',
        ]);
    }

    /** @return array{title:string, body:string, url:string, tag:string}|null */
    public function payload(string $topic, int $id): ?array
    {
        return match ($topic) {
            'book_order' => ($o = BookOrder::find($id)) ? self::orderPayload($o) : null,
            // Devenue commande entre-temps, ou plus « Retour » : rien ne part.
            'book_incomplete' => ($o = BookOrder::find($id)) && $o->isIncomplete() ? self::incompletePayload($o) : null,
            'book_returned' => ($o = BookOrder::find($id)) && $o->delivery_status === BookOrder::RETURNED ? self::returnedPayload($o) : null,
            'book_message' => ($m = BookMessage::find($id)) ? [
                'title' => 'رسالة جديدة عن الكتب',
                'body' => 'الموضوع: '.(self::BOOK_SUBJECTS[$m->subject] ?? $m->subject),
                'url' => '/admin/livres/messages',
                'tag' => 'book-message-'.$m->id,
            ] : null,
            'book_delivery_fee' => $this->feePayload($id),
            'new_student', 'new_teacher' => $this->signupPayload($topic, $id),
            'contact_message' => Contact::find($id) ? [
                'title' => 'رسالة جديدة',
                'body' => 'وصلت رسالة من صفحة «تواصل معنا».',
                'url' => '/admin/systeme/messages',
                'tag' => 'contact-'.$id,
            ] : null,
            'student_report' => ($r = StudentReport::find($id)) ? [
                'title' => 'بلاغ جديد',
                'body' => (self::REPORT_LABELS[$r->category] ?? $r->category).($r->lesson_code ? ' · '.$r->lesson_code : ''),
                'url' => '/admin/signalements/'.$r->id,
                'tag' => 'report-'.$r->id,
            ] : null,
            'subscription_request' => ($q = SubscriptionRequest::with('plan')->find($id)) ? [
                'title' => 'طلب اشتراك جديد',
                'body' => trim(($q->plan?->name ?? '').($q->requested_student_seats ? ' · '.$q->requested_student_seats.' مقعد' : ''), ' ·') ?: 'طلب عرض جديد',
                'url' => '/admin/offres/demandes',
                'tag' => 'subscription-request-'.$q->id,
            ] : null,
            default => null,
        };
    }

    /** @return array{title:string, body:string, url:string, tag:string} */
    public static function orderPayload(BookOrder $order): array
    {
        // Une ligne incomplète devenue commande a toujours sa wilaya ; « — » par prudence.
        $wilaya = self::wilaya($order) ?? '—';

        return [
            'title' => 'طلب جديد · '.$order->reference,
            'body' => $wilaya.' · '.self::copies($order).' · '.self::amount($order),
            'url' => '/admin/livres/commandes/'.$order->id,
            'tag' => 'book-order-'.$order->id,
        ];
    }

    /**
     * Une ligne restée incomplète (jamais son numéro provisoire `DRAFT-…`, jamais le nom ni le téléphone) :
     * la wilaya si le visiteur l'a choisie, les exemplaires. Ouvre sa fiche (elle s'ouvre comme une commande).
     *
     * @return array{title:string, body:string, url:string, tag:string}
     */
    public static function incompletePayload(BookOrder $order): array
    {
        $wilaya = self::wilaya($order);

        return [
            'title' => 'طلب غير مكتمل',
            'body' => ($wilaya !== null ? $wilaya.' · ' : '').self::copies($order).' · لم يُرسل الزبون النموذج',
            'url' => '/admin/livres/commandes/'.$order->id,
            'tag' => 'book-incomplete-'.$order->id,
        ];
    }

    /** Un colis revenu sans être livré : wilaya · exemplaires · valeur des livres. @return array{title:string, body:string, url:string, tag:string} */
    public static function returnedPayload(BookOrder $order): array
    {
        return [
            'title' => 'طلب مرتجع · '.$order->reference,
            'body' => (self::wilaya($order) ?? '—').' · '.self::copies($order).' · '.self::amount($order),
            'url' => '/admin/livres/commandes/'.$order->id,
            'tag' => 'book-returned-'.$order->id,
        ];
    }

    /** « الجزائر - Alger » → « الجزائر » (un ancien libellé gardait les deux noms) ; null si aucune wilaya. */
    private static function wilaya(BookOrder $order): ?string
    {
        return trim(explode(' - ', (string) $order->wilaya)[0]) ?: null;
    }

    private static function copies(BookOrder $order): string
    {
        return $order->quantity === 1 ? 'نسخة واحدة' : $order->quantity.' نسخ';
    }

    /** Argent : « دج » collé, sans espace de milliers (règle de la plateforme) ; les livres seuls, sans livraison. */
    private static function amount(BookOrder $order): string
    {
        return ($order->unit_price * $order->quantity).'دج';
    }

    /**
     * Un prix de livraison a changé chez le transporteur (owner, 2026-12-02) : UNE notification,
     * REMPLACÉE à chaque relecture (même `tag`) — un seul changement non lu s'écrit en entier,
     * plusieurs se comptent. Le corps commence en arabe : la ligne se lit de droite à gauche.
     */
    private function feePayload(int $id): ?array
    {
        if (! CarrierFeeChange::whereKey($id)->exists()) {
            return null;
        }
        $unseen = CarrierFeeChange::with('wilaya')->whereNull('seen_at')->orderByDesc('id')->get();
        if ($unseen->isEmpty()) {
            return null;
        }
        $fee = fn (?int $amount) => $amount === null ? 'غير متوفر' : $amount.'دج';
        $one = $unseen->first();

        return [
            'title' => 'تغيّر سعر التوصيل',
            'body' => $unseen->count() === 1
                ? ($one->mode === 'desk' ? 'المكتب' : 'المنزل').' · '.($one->wilaya?->name ?? $one->wilaya_id).' · '.$fee($one->old_fee).' ← '.$fee($one->new_fee)
                : 'تغيّرت '.$unseen->count().' أسعار عند شركة التوصيل.',
            'url' => '/admin/livres/tarifs',
            'tag' => 'book-delivery-fee',
        ];
    }

    /**
     * Inscriptions : UNE notification par type, REMPLACÉE à chaque nouvelle (même `tag`) et qui
     * compte celles du jour (heure d'Alger) — une vague d'inscriptions ne remplit pas l'écran.
     */
    private function signupPayload(string $topic, int $id): ?array
    {
        $user = User::find($id);
        $role = $topic === 'new_teacher' ? User::ROLE_TEACHER : User::ROLE_STUDENT;
        if (! $user || $user->role !== $role) {
            return null;
        }
        $today = User::where('role', $role)
            ->where('created_at', '>=', Carbon::now('Africa/Algiers')->startOfDay()->utc())
            ->count();
        $teacher = $role === User::ROLE_TEACHER;

        return [
            'title' => $teacher ? 'أستاذ جديد' : 'تلميذ جديد',
            'body' => ($teacher ? 'تسجيلات الأساتذة اليوم: ' : 'تسجيلات التلاميذ اليوم: ').$today,
            'url' => ($teacher ? '/admin/enseignants/' : '/admin/eleves/').$user->id,
            'tag' => $topic,
        ];
    }

    /** Une notification d'essai vers les appareils d'UN compte. Rend leur nombre. */
    public function test(User $user): int
    {
        $subs = PushSubscription::where('user_id', $user->id)->get();
        $this->deliver($subs, [
            'title' => 'الإشعارات تعمل',
            'body' => 'ستصلك هنا رسالة عند كل جديد في المنصّة.',
            'url' => '/admin',
            'tag' => 'push-test',
        ]);

        return $subs->count();
    }

    private function recipients(string $topic)
    {
        return PushSubscription::query()
            ->whereHas('user', fn ($q) => $q
                ->whereIn('role', self::TOPICS[$topic])
                ->where('account_status', User::STATUS_ACTIVE))
            ->where(fn ($q) => $q->whereNull('topics')->orWhereJsonContains('topics', $topic));
    }

    private function deliver($subs, array $payload): void
    {
        if ($subs->isEmpty()) {
            return;
        }
        $expired = $this->sender->send($subs, $payload);
        if ($expired) {
            PushSubscription::whereIn('endpoint_hash', array_map([PushSubscription::class, 'hashOf'], $expired))->delete();
        }
    }
}
