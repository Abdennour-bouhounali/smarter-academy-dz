<?php

namespace App\Domain\Books;

use App\Domain\Books\Ads\AdsAnalytics;
use App\Models\BookOrder;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;

/**
 * « تنزيل CSV » — les ventes du site (les commandes nées des annonces) dans un tableur (owner, 2026-12-08 : « download
 * the data of selling with ads: orders, number of books by order, date, all status … as csv » — BOOKS_STORE.md
 * §2undecies).
 *
 * - UNE ligne par ligne de `book_orders` — commandes ET lignes incomplètes —, de la plus ancienne à la plus récente,
 *   lue par paquets (`chunkById`) : rien n'est gardé en mémoire.
 * - Pour Excel sur un poste en français (le cas algérien) : UTF-8 AVEC BOM, séparateur `;`, fin de ligne CRLF, toute
 *   valeur texte entre guillemets (un guillemet doublé). Les montants sont des entiers nus (ni « دج » ni séparateur) :
 *   ils s'additionnent.
 * - Injection de formule : une valeur texte qui commence par `=`, `+`, `-`, `@`, une tabulation ou un retour (nom,
 *   commune, note… tapés par un visiteur) reçoit `'` devant — le tableur la lit comme du texte.
 * - Le téléphone `0555123456` s'écrit `0555 12 34 56` : avec les espaces, Excel le garde en TEXTE (sans eux il en
 *   ferait le nombre 555123456 et perdrait le 0) ; tout autre outil le lit tel quel, sans formule ni caractère caché.
 * - Les états portent les MÊMES mots que l'écran (`features/books/strings.js › admin` : l'appel et le colis en
 *   français, le paiement, la source et l'issue en arabe) : les cartes ci-dessous en sont la copie — un libellé
 *   changé à l'écran se change ici aussi.
 */
class OrderExport
{
    /** Le séparateur d'Excel en français. */
    public const SEPARATOR = ';';

    public const BOM = "\xEF\xBB\xBF";

    private const CHUNK = 500;

    public const HEADER = [
        'رقم الطلب', 'النوع', 'التاريخ', 'الساعة', 'الكتاب', 'عدد النسخ', 'سعر النسخة', 'قيمة الكتب', 'سعر التوصيل',
        'المجموع', 'حالة الاتصال', 'محاولات الاتصال دون رد', 'حالة الطرد', 'مآل الطلب', 'حالة الدفع', 'المبلغ المحصَّل',
        'الولاية', 'البلدية', 'طريقة الاستلام', 'مكتب الاستلام', 'رقم التتبّع', 'التوصيل بواسطة', 'اسم الزبون', 'الهاتف', 'المصدر',
        'الإعلان', 'الحملة', 'آخر تحديث',
    ];

    // Copie des libellés de l'écran (strings.js › admin.callStatus / deliveryStatus / payment / analysis.sources).
    private const KINDS = [BookOrder::KIND_ORDER => 'طلب', BookOrder::KIND_INCOMPLETE => 'غير مكتمل'];

    private const CALLS = [
        BookOrder::CALL_NEW => 'Nouvelle (en attente)', BookOrder::CALL_CONTACTED => 'Contactée',
        BookOrder::CALL_NO_ANSWER => 'Pas de réponse', BookOrder::CALL_CONFIRMED => 'Confirmée',
        BookOrder::CALL_CANCELLED => 'Annulée',
    ];

    private const DELIVERIES = [
        'none' => 'Non expédiée', BookOrder::SHIPPED => 'Expédiée', BookOrder::IN_TRANSIT => 'En livraison',
        BookOrder::DELIVERED => 'Livrée', BookOrder::RETURNED => 'Retour',
    ];

    private const OUTCOMES = ['delivered' => 'مسلَّمة', 'returned' => 'مرتجعة', 'cancelled' => 'ملغاة', 'pending' => 'قيد المعالجة'];

    private const PAYMENTS = ['unpaid' => 'غير مدفوع', 'partial' => 'مدفوع جزئيًا', 'paid' => 'مدفوع', 'overpaid' => 'زائد عن المطلوب'];

    private const MODES = ['home' => 'إلى المنزل', 'desk' => 'إلى المكتب'];

    private const SOURCES = [
        BookOrder::SOURCE_AD => 'إعلان معروف', BookOrder::SOURCE_META => 'فيسبوك / إنستغرام دون إعلان معروف',
        BookOrder::SOURCE_OTHER => 'مصدر آخر', BookOrder::SOURCE_UNKNOWN => 'غير معروف (دخول مباشر)',
    ];

    /**
     * Les lignes de la période (jours algériens, sur `created_at`, comme `SalesAnalytics`) ; sans borne : tout.
     */
    public static function query(?string $from, ?string $to): Builder
    {
        return BookOrder::query()
            ->when($from, fn ($q) => $q->where('created_at', '>=', CarbonImmutable::createFromFormat('Y-m-d', $from, SalesAnalytics::TZ)->startOfDay()->utc()))
            ->when($to, fn ($q) => $q->where('created_at', '<=', CarbonImmutable::createFromFormat('Y-m-d', $to, SalesAnalytics::TZ)->endOfDay()->utc()));
    }

    /** Écrit tout le fichier dans `$out` (un flux ouvert), en-tête compris. */
    public static function write($out, ?string $from, ?string $to): void
    {
        fwrite($out, self::BOM.self::line(self::HEADER));
        self::query($from, $to)->with(['book:id,title', 'payments'])
            ->chunkById(self::CHUNK, function ($orders) use ($out) {
                // Les noms des annonces du paquet en UNE requête (jamais une par ligne).
                $adNames = AdsAnalytics::adNames($orders
                    ->filter(fn (BookOrder $o) => $o->adSource() === BookOrder::SOURCE_AD)->pluck('utm_content')->all());
                foreach ($orders as $order) {
                    fwrite($out, self::line(self::row($order, $adNames)));
                }
            });
    }

    /** Une commande → ses cellules, dans l'ordre de `HEADER`. @return list<int|string|null> */
    public static function row(BookOrder $o, array $adNames = []): array
    {
        $local = fn ($date) => $date === null ? null : Carbon::parse($date)->setTimezone(SalesAnalytics::TZ);
        $created = $local($o->created_at);
        $source = $o->adSource();
        $ad = $source === BookOrder::SOURCE_AD ? ($adNames[$o->utm_content] ?? null) : null;
        $incomplete = $o->isIncomplete();

        return [
            // Une ligne incomplète n'a pas de numéro : jamais sa référence provisoire `DRAFT-…` (§2sexies).
            $incomplete ? 'غير مكتمل' : $o->reference,
            self::KINDS[$o->kind] ?? $o->kind,
            $created?->format('Y-m-d'),
            $created?->format('H:i'),
            $o->book?->title,
            $o->quantity,
            $o->unit_price,
            $o->subtotal(),
            $o->delivery_fee,
            $o->total(),
            self::CALLS[$o->call_status] ?? $o->call_status,
            $o->call_attempts,
            self::DELIVERIES[$o->delivery_status ?? 'none'] ?? $o->delivery_status,
            // L'issue n'a de sens que pour une commande.
            $incomplete ? null : self::OUTCOMES[SalesAnalytics::outcome($o)],
            self::PAYMENTS[$o->paymentStatus()] ?? null,
            $o->paidAmount(),
            $o->wilaya,
            $o->commune,
            self::MODES[$o->delivery_mode] ?? null,
            $o->stopdesk_name,
            $o->carrier_tracking,
            $o->isSelfDelivered() ? 'أوصله أنا' : 'شركة التوصيل',
            $o->customer_name,
            self::phone($o->phone),
            self::SOURCES[$source],
            $ad['adName'] ?? null,
            $ad['campaignName'] ?? null,
            $local($o->updated_at)?->format('Y-m-d H:i'),
        ];
    }

    /** Une ligne du fichier : `;`, CRLF ; un entier nu, tout texte entre guillemets et neutralisé. */
    public static function line(array $cells): string
    {
        return implode(self::SEPARATOR, array_map(function ($cell) {
            if ($cell === null) {
                return '';
            }
            if (is_int($cell)) {
                return (string) $cell;
            }
            $text = (string) $cell;
            if ($text !== '' && in_array($text[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
                $text = "'".$text;
            }

            return '"'.str_replace('"', '""', $text).'"';
        }, $cells))."\r\n";
    }

    /** `0555123456` → `0555 12 34 56` (gardé en texte par Excel) ; une autre forme reste telle quelle. */
    public static function phone(?string $phone): ?string
    {
        if ($phone === null) {
            return null;
        }

        return preg_match('/^(0\d{3})(\d{2})(\d{2})(\d{2})$/', $phone, $m) ? "{$m[1]} {$m[2]} {$m[3]} {$m[4]}" : $phone;
    }
}
