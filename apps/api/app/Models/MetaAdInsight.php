<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Les chiffres d'UNE annonce Meta pour UN jour (jour du fuseau du compte publicitaire) — dépense
 * dans la devise du compte, et ce que META compte par son pixel. Écrite par `MetaAdsSync` seul
 * (les jours relus sont remplacés), jamais à la main. BOOKS_STORE.md §6sexies b.
 */
class MetaAdInsight extends Model
{
    protected $fillable = [
        'date', 'account_id', 'campaign_id', 'campaign_name', 'adset_id', 'adset_name', 'ad_id', 'ad_name',
        'spend', 'currency', 'impressions', 'link_clicks', 'landing_page_views', 'view_content', 'initiate_checkout',
        'purchases', 'purchase_value',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date:Y-m-d',
            'spend' => 'float',
            'purchase_value' => 'float',
            'impressions' => 'integer',
            'link_clicks' => 'integer',
            'landing_page_views' => 'integer',
            'view_content' => 'integer',
            'initiate_checkout' => 'integer',
            'purchases' => 'integer',
        ];
    }
}
