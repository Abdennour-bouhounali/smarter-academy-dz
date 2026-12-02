<?php

namespace App\Domain\Books\Ads;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

/**
 * Le client de la Graph API de Meta pour la dépense des annonces de la librairie
 * (BOOKS_STORE.md §6sexies b). Il ne fait QUE lire chez Meta : aucune règle ici (MetaAdsSync
 * écrit, AdsAnalytics calcule), et rien n'est envoyé à Meta sur un client.
 *
 * Le jeton vient du .env du SERVEUR (`META_ADS_TOKEN`) et n'en sort jamais : ni réponse d'API,
 * ni message d'erreur, ni journal. Il part en paramètre `access_token` (forme documentée de la
 * Graph API) ; les liens `paging.next` de Meta le portent déjà.
 */
class MetaAds
{
    /** Les champs lus par annonce et par jour. */
    private const FIELDS = 'campaign_id,campaign_name,adset_id,adset_name,ad_id,ad_name,spend,impressions,account_currency,actions,action_values';

    /** Un garde-fou : 500 lignes par page, 200 pages = 100 000 lignes (jour × annonce). */
    private const MAX_PAGES = 200;

    public function configured(): bool
    {
        return filled($this->token()) && $this->accountId() !== '';
    }

    /** Le compte publicitaire, chiffres seuls (un `act_` collé par erreur est retiré). */
    public function accountId(): string
    {
        return preg_replace('/\D+/', '', (string) config('services.meta_ads.account_id'));
    }

    /** @return array{id:string, name:?string, currency:?string, timezone:?string, status:?int} */
    public function account(): array
    {
        $body = $this->get($this->url('act_'.$this->accountId()), ['fields' => 'name,currency,timezone_name,account_status']);

        return [
            'id' => $this->accountId(),
            'name' => $body['name'] ?? null,
            'currency' => $body['currency'] ?? null,
            'timezone' => $body['timezone_name'] ?? null,
            'status' => isset($body['account_status']) ? (int) $body['account_status'] : null,
        ];
    }

    /**
     * Une ligne par (jour, annonce) entre deux jours du FUSEAU DU COMPTE, toutes pages suivies.
     *
     * @return array<int, array<string, mixed>> au format des colonnes de `meta_ad_insights` (sans `account_id`)
     */
    public function insights(string $since, string $until): array
    {
        $body = $this->get($this->url('act_'.$this->accountId().'/insights'), [
            'level' => 'ad',
            'time_increment' => 1,
            'time_range' => json_encode(['since' => $since, 'until' => $until]),
            'fields' => self::FIELDS,
            'limit' => 500,
        ]);

        $rows = [];
        $previous = null;
        for ($page = 1; ; $page++) {
            foreach ((array) ($body['data'] ?? []) as $row) {
                if (is_array($row) && filled($row['ad_id'] ?? null) && filled($row['date_start'] ?? null)) {
                    $rows[] = self::row($row);
                }
            }
            $next = $body['paging']['next'] ?? null;
            if (! is_string($next) || $next === '' || $next === $previous || $page >= self::MAX_PAGES) {
                break;
            }
            $previous = $next;
            $body = $this->next($next);
        }

        return $rows;
    }

    /** Une ligne de Meta → nos colonnes. Les actions sont des listes `{ action_type, value }`. */
    private static function row(array $row): array
    {
        $actions = self::actions($row['actions'] ?? []);
        $values = self::actions($row['action_values'] ?? []);
        $pick = fn (array $from, string ...$keys) => collect($keys)->map(fn ($k) => $from[$k] ?? null)->first(fn ($v) => $v !== null) ?? 0;
        $name = fn ($v) => $v === null ? null : mb_substr((string) $v, 0, 255);

        return [
            'date' => substr((string) $row['date_start'], 0, 10),
            'campaign_id' => isset($row['campaign_id']) ? (string) $row['campaign_id'] : null,
            'campaign_name' => $name($row['campaign_name'] ?? null),
            'adset_id' => isset($row['adset_id']) ? (string) $row['adset_id'] : null,
            'adset_name' => $name($row['adset_name'] ?? null),
            'ad_id' => (string) $row['ad_id'],
            'ad_name' => $name($row['ad_name'] ?? null),
            'spend' => round((float) ($row['spend'] ?? 0), 2),
            'currency' => isset($row['account_currency']) ? (string) $row['account_currency'] : null,
            'impressions' => (int) ($row['impressions'] ?? 0),
            'link_clicks' => (int) $pick($actions, 'link_click'),
            'landing_page_views' => (int) $pick($actions, 'landing_page_view'),
            'view_content' => (int) $pick($actions, 'omni_view_content', 'offsite_conversion.fb_pixel_view_content'),
            'initiate_checkout' => (int) $pick($actions, 'omni_initiated_checkout', 'offsite_conversion.fb_pixel_initiate_checkout'),
            'purchases' => (int) $pick($actions, 'omni_purchase', 'offsite_conversion.fb_pixel_purchase'),
            'purchase_value' => round((float) $pick($values, 'omni_purchase', 'offsite_conversion.fb_pixel_purchase'), 2),
        ];
    }

    /** @return array<string, float> par `action_type` */
    private static function actions(mixed $list): array
    {
        $out = [];
        foreach (is_array($list) ? $list : [] as $a) {
            if (is_array($a) && isset($a['action_type'], $a['value'])) {
                $out[(string) $a['action_type']] = (float) $a['value'];
            }
        }

        return $out;
    }

    private function url(string $path): string
    {
        $version = trim((string) config('services.meta_ads.graph_version'), '/ ');

        return rtrim((string) config('services.meta_ads.base_url'), '/').($version !== '' ? '/'.$version : '').'/'.$path;
    }

    private function get(string $url, array $query): array
    {
        if (! $this->configured()) {
            throw new MetaAdsException('الإعلانات غير موصولة: META_ADS_TOKEN و META_ADS_ACCOUNT_ID غير موجودين في ملف ‎.env‎ للخادم.');
        }

        return $this->send(fn () => Http::acceptJson()->connectTimeout(8)->timeout(30)->get($url, $query + ['access_token' => $this->token()]));
    }

    /**
     * La page suivante : le lien complet donné par Meta. Il n'est suivi que s'il reste chez Meta
     * (même hôte que `base_url`) — le jeton ne part jamais ailleurs.
     */
    private function next(string $next): array
    {
        $host = parse_url((string) config('services.meta_ads.base_url'), PHP_URL_HOST);
        if (parse_url($next, PHP_URL_HOST) !== $host || parse_url($next, PHP_URL_SCHEME) !== 'https') {
            throw new MetaAdsException('ردّ Meta غير مفهوم (رابط الصفحة التالية خارج Meta).');
        }
        $request = fn () => Http::acceptJson()->connectTimeout(8)->timeout(30);

        // Sans second argument : un tableau de paramètres, même vide, REMPLACERAIT ceux du lien.
        return $this->send(fn () => str_contains($next, 'access_token=')
            ? $request()->get($next)
            : $request()->get($next, ['access_token' => $this->token()]));
    }

    private function send(\Closure $call): array
    {
        try {
            /** @var Response $response */
            $response = $call();
        } catch (ConnectionException) {
            // Le message de l'exception porte l'URL, donc le jeton : il n'est jamais repris.
            throw new MetaAdsException('Meta لا يجيب الآن. أعد المحاولة بعد قليل.');
        }

        return $this->read($response);
    }

    /** Le corps d'une réponse réussie ; sinon le motif de Meta, en clair et sans le jeton. */
    private function read(Response $response): array
    {
        $body = $response->json();
        if ($response->successful() && is_array($body) && ! isset($body['error'])) {
            return $body;
        }
        $error = is_array($body['error'] ?? null) ? $body['error'] : [];
        $code = isset($error['code']) ? (int) $error['code'] : null;
        $meta = $this->scrub((string) ($error['message'] ?? ''));

        $message = match (true) {
            $code === 190 => 'الرمز منتهي الصلاحية أو غير صالح: أنشئ رمزًا جديدًا لمستخدم النظام وضعه في META_ADS_TOKEN.',
            // 10 et 200–299 : les refus de permission de la Graph API.
            $code === 10 || ($code !== null && $code >= 200 && $code < 300) => 'Meta يرفض القراءة: يلزم الرمز حقّ ads_read على هذا الحساب الإعلاني.',
            in_array($code, [4, 17, 32, 613, 80000, 80004], true) => 'تجاوزنا حدّ طلبات Meta: أعد المحاولة بعد دقائق.',
            $code === 100 && str_contains($meta, 'act_') => 'الحساب الإعلاني غير موجود أو غير متاح لهذا الرمز: تحقّق من META_ADS_ACCOUNT_ID.',
            $meta !== '' => 'Meta يرفض: '.$meta,
            default => 'خطأ من Meta (HTTP '.$response->status().').',
        };

        throw new MetaAdsException($message);
    }

    /** Retire le jeton d'un texte venu de l'extérieur (on ne sait jamais ce que Meta y recopie). */
    private function scrub(string $text): string
    {
        $token = (string) $this->token();

        return mb_substr($token !== '' ? str_replace($token, '***', $text) : $text, 0, 300);
    }

    private function token(): ?string
    {
        $token = config('services.meta_ads.token');

        return is_string($token) && trim($token) !== '' ? trim($token) : null;
    }
}
