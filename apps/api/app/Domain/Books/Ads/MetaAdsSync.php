<?php

namespace App\Domain\Books\Ads;

use App\Models\MetaAdInsight;
use App\Models\MetaAdState;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Relit la dépense chez Meta et REMPLACE les jours relus (BOOKS_STORE.md §6sexies b) : Meta
 * révise ses chiffres plusieurs jours après, une ligne n'est donc jamais « finie ». Les `days`
 * derniers jours (28 par défaut ; 90 au tout premier passage), comptés dans le FUSEAU DU COMPTE.
 * Note le compte, l'heure de la lecture et la dernière erreur (effacée au succès).
 */
class MetaAdsSync
{
    public const DEFAULT_DAYS = 28;

    public const FIRST_DAYS = 90;

    /** Meta ne garde pas les statistiques au-delà de 37 mois. */
    public const MAX_DAYS = 1100;

    public function __construct(private MetaAds $meta) {}

    /** @return array{days:int, since:string, until:string, rows:int} */
    public function run(?int $days = null): array
    {
        if (! $this->meta->configured()) {
            throw new MetaAdsException('الإعلانات غير موصولة: META_ADS_TOKEN و META_ADS_ACCOUNT_ID غير موجودين في ملف ‎.env‎ للخادم.');
        }
        $state = MetaAdState::current();
        $days ??= $state->synced_at === null ? self::FIRST_DAYS : self::DEFAULT_DAYS;
        $days = max(1, min(self::MAX_DAYS, $days));

        try {
            $account = $this->meta->account();
            $tz = self::validTimezone($account['timezone']);
            $until = CarbonImmutable::now($tz)->startOfDay();
            $since = $until->subDays($days - 1);
            $rows = $this->meta->insights($since->toDateString(), $until->toDateString());
        } catch (MetaAdsException $e) {
            $state->fill(['last_error' => $e->getMessage(), 'last_error_at' => now()])->save();

            throw $e;
        }

        // Une ligne par (jour, annonce) : un doublon éventuel de Meta est fusionné en gardant le dernier.
        $now = now();
        $unique = collect($rows)->keyBy(fn (array $r) => $r['date'].'|'.$r['ad_id'])
            ->map(fn (array $r) => $r + ['account_id' => $account['id'], 'created_at' => $now, 'updated_at' => $now])
            ->values();

        DB::transaction(function () use ($unique, $since, $until) {
            MetaAdInsight::query()->whereBetween('date', [$since->toDateString(), $until->toDateString()])->delete();
            foreach ($unique->chunk(500) as $chunk) {
                MetaAdInsight::query()->insert($chunk->values()->all());
            }
        });

        $state->fill([
            'account_id' => $account['id'],
            'account_name' => $account['name'],
            'currency' => $account['currency'],
            'timezone' => $account['timezone'],
            'account_status' => $account['status'],
            'synced_at' => now(),
            'last_error' => null,
            'last_error_at' => null,
        ])->save();

        return ['days' => $days, 'since' => $since->toDateString(), 'until' => $until->toDateString(), 'rows' => $unique->count()];
    }

    private static function validTimezone(?string $tz): string
    {
        return $tz !== null && in_array($tz, timezone_identifiers_list(), true) ? $tz : 'UTC';
    }
}
