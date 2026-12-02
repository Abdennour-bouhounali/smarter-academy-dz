<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * La dépense des annonces Meta de la librairie (BOOKS_STORE.md §6sexies).
 * - `meta_ad_insights` : UNE ligne par (jour, annonce), écrite par `MetaAdsSync` seul — le jour est
 *   celui du fuseau du compte publicitaire ; `spend` dans la devise du compte.
 * - `meta_ad_states` : l'état du branchement (une ligne) — compte, dernière lecture, dernière erreur.
 * - `meta_ad_rates` : l'historique du taux de change (دج pour 1 unité de la devise du compte),
 *   comme `book_prices` : un jour est converti au taux en vigueur ce jour-là.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('meta_ad_insights', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->string('account_id', 32);
            $table->string('campaign_id', 32)->nullable();
            $table->string('campaign_name', 255)->nullable();
            $table->string('adset_id', 32)->nullable();
            $table->string('adset_name', 255)->nullable();
            $table->string('ad_id', 32);
            $table->string('ad_name', 255)->nullable();
            $table->decimal('spend', 12, 2)->default(0);
            $table->string('currency', 8)->nullable();
            $table->unsignedBigInteger('impressions')->default(0);
            $table->unsignedInteger('link_clicks')->default(0);
            $table->unsignedInteger('landing_page_views')->default(0);
            $table->unsignedInteger('view_content')->default(0);
            $table->unsignedInteger('initiate_checkout')->default(0);
            $table->unsignedInteger('purchases')->default(0);
            $table->decimal('purchase_value', 12, 2)->default(0);
            $table->timestamps();
            $table->unique(['date', 'ad_id']);
            $table->index('ad_id');
        });

        Schema::create('meta_ad_states', function (Blueprint $table) {
            $table->id();
            $table->string('account_id', 32)->nullable();
            $table->string('account_name', 255)->nullable();
            $table->string('currency', 8)->nullable();
            $table->string('timezone', 64)->nullable();
            $table->unsignedSmallInteger('account_status')->nullable();
            $table->timestamp('synced_at')->nullable();
            $table->text('last_error')->nullable();
            $table->timestamp('last_error_at')->nullable();
            $table->timestamps();
        });

        Schema::create('meta_ad_rates', function (Blueprint $table) {
            $table->id();
            $table->decimal('rate', 10, 2);
            $table->date('effective_from');
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index('effective_from');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('meta_ad_rates');
        Schema::dropIfExists('meta_ad_states');
        Schema::dropIfExists('meta_ad_insights');
    }
};
