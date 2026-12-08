<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Mastery V2 — chaque nuit, un échantillon de couples (élève, point) est
// rejoué et comparé à l'état enregistré. Un écart est journalisé
// (`state.verify_mismatch`) ; la commande ne corrige rien.
\Illuminate\Support\Facades\Schedule::command('smarter:mastery:verify')->dailyAt('03:30')->withoutOverlapping();

// Photos de copie (prototype BEM, 2026-10-06) : effacées au bout de 12 mois.
\Illuminate\Support\Facades\Schedule::command('smarter:answer-images:purge')->dailyAt('04:10')->withoutOverlapping();

// « فضاء الوليّ » : le résumé de la semaine écoulée, chaque dimanche matin à Alger
// (PARENT_SPACE.md §5). La commande est idempotente.
\Illuminate\Support\Facades\Schedule::command('smarter:family:weekly-reports')
    ->weeklyOn(0, '08:00')->timezone('Africa/Algiers')->withoutOverlapping();

/*
| Clés VAPID des notifications de commandes de livres (BOOKS_STORE.md §6quater). À lancer UNE
| fois ; copier les trois lignes dans le .env du serveur (le déploiement ne le livre jamais).
| Changer de clés désabonne tous les appareils : chacun devra réactiver ses notifications.
*/
Artisan::command('books:vapid-keys', function () {
    $keys = \Minishlink\WebPush\VAPID::createVapidKeys();
    $this->line('VAPID_PUBLIC_KEY='.$keys['publicKey']);
    $this->line('VAPID_PRIVATE_KEY='.$keys['privateKey']);
    $this->line('VAPID_SUBJECT=mailto:contact@smarter-academy.com');
})->purpose('Generate the Web Push (VAPID) key pair for book-order notifications');

/*
| Le transporteur des livres (E-com Delivery, BOOKS_STORE.md §2septies).
| `books:carrier-check` : à lancer UNE fois après avoir posé ECOM_DELIVERY_KEY et
| ECOM_DELIVERY_TOKEN dans le .env du serveur — il dit quel compte répond, sans rien créer (le
| tarif de la librairie EST celui du transporteur depuis le 2026-12-02 : plus rien à comparer).
| `books:carrier-sync` : relit l'état des colis en cours ; planifiée toutes les 15 minutes (la
| liste des commandes le fait aussi quand elle est ouverte).
*/
Artisan::command('books:carrier-check', function (\App\Domain\Books\Carrier\EcomDelivery $carrier) {
    try {
        $account = $carrier->account();
        $this->info('Compte : '.($account['nom_fournisseur'] ?? '?').' (n° '.($account['id_fournisseur'] ?? '?').')');
        $this->line('Colis sans montant autorisés : '.(($account['colis_0da'] ?? false) ? 'oui' : 'non — le total doit atteindre le tarif de livraison'));
        if ($account['stock'] ?? false) {
            $this->warn('Compte AVEC stock : le transporteur exige une ref_article de son catalogue. L’envoi depuis le site envoie une désignation libre et sera refusé — prévenez le développeur.');
        }
        $this->line('Wilayas dans la copie du site : '.\App\Models\CarrierWilaya::count().' (books:carrier-places la refait en entier).');
    } catch (\App\Domain\Books\Carrier\CarrierException $e) {
        $this->error($e->getMessage());

        return 1;
    }

    return 0;
})->purpose('Check the E-com Delivery credentials');

Artisan::command('books:carrier-sync', function (\App\Domain\Books\Carrier\CarrierParcels $parcels) {
    try {
        $changed = $parcels->refreshAll(force: true);
        $this->line($changed === null ? 'Transporteur non configuré.' : "$changed commande(s) mise(s) à jour.");
    } catch (\App\Domain\Books\Carrier\CarrierException $e) {
        $this->error($e->getMessage());

        return 1;
    }

    return 0;
})->purpose('Refresh the status of the book parcels from E-com Delivery');

\Illuminate\Support\Facades\Schedule::command('books:carrier-sync')->everyFifteenMinutes()->withoutOverlapping();

/*
| `books:incomplete-notify` : « طلب غير مكتمل » sur le téléphone pour chaque ligne ENCORE incomplète 10 minutes après
| sa création (owner, 2026-12-08 — BOOKS_STORE.md §6quater ; la règle et ses bornes : Domain\Books\IncompleteNotifier).
| Planifiée toutes les 5 minutes : une ligne sonne donc entre 10 et 15 minutes après la saisie du téléphone.
*/
Artisan::command('books:incomplete-notify', function (\App\Domain\Books\IncompleteNotifier $notifier) {
    $this->line($notifier->run().' ligne(s) incomplète(s) notifiée(s).');

    return 0;
})->purpose('Notify the dashboard phones of the book order lines still incomplete after 10 minutes');

\Illuminate\Support\Facades\Schedule::command('books:incomplete-notify')->everyFiveMinutes()->withoutOverlapping();

/*
| `books:carrier-places` : refait la copie des lieux et du tarif du transporteur (wilayas, modes
| servis, prix, communes, bureaux — BOOKS_STORE.md §2octies). 118 appels, espacés pour rester sous
| son quota de 50 par minute (≈ 3 minutes). Planifiée chaque nuit ; `--fees` ne relit que les
| wilayas et le tarif (2 appels), planifié toutes les heures pour qu'un prix changé soit vu vite.
*/
Artisan::command('books:carrier-places {--fees : only the wilayas and the tariff}', function (\App\Domain\Books\Carrier\CarrierPlaces $places) {
    try {
        if ($this->option('fees')) {
            $this->line($places->syncWilayas().' wilaya(s) relue(s).');

            return 0;
        }
        $result = $places->syncAll(fn () => usleep(2_600_000));
        $this->line($result['wilayas'].' wilaya(s) relue(s), communes et bureaux compris.');
        foreach ($result['failed'] as $id => $problem) {
            $this->warn("Wilaya $id : $problem");
        }
    } catch (\App\Domain\Books\Carrier\CarrierException $e) {
        $this->error($e->getMessage());

        return 1;
    }

    return 0;
})->purpose('Copy the wilayas, communes, stop-desks and tariff of E-com Delivery');

\Illuminate\Support\Facades\Schedule::command('books:carrier-places')->dailyAt('03:10')->withoutOverlapping();
\Illuminate\Support\Facades\Schedule::command('books:carrier-places --fees')->hourlyAt(40)->withoutOverlapping();

/*
| La dépense des annonces Meta de la librairie (BOOKS_STORE.md §6sexies).
| `books:meta-ads-check` : à lancer UNE fois après avoir posé META_ADS_TOKEN et META_ADS_ACCOUNT_ID —
| il dit quel compte répond (nom, devise, fuseau), sans rien écrire.
| `books:meta-ads-sync` : relit les 28 derniers jours (90 au tout premier passage) et remplace ces
| jours ; planifiée toutes les heures. Sans identifiants elle ne fait rien et réussit : le
| planificateur ne doit pas échouer chaque heure avant que le jeton soit posé.
*/
Artisan::command('books:meta-ads-check', function (\App\Domain\Books\Ads\MetaAds $meta) {
    if (! $meta->configured()) {
        $this->warn('Non configuré : META_ADS_TOKEN et META_ADS_ACCOUNT_ID manquent dans le .env du serveur.');

        return 1;
    }
    try {
        $account = $meta->account();
        $this->info('Compte : '.($account['name'] ?? '?').' (act_'.$account['id'].')');
        $this->line('Devise : '.($account['currency'] ?? '?').' · fuseau : '.($account['timezone'] ?? '?').' · état : '.($account['status'] ?? '?').' (1 = actif)');
        if (($account['timezone'] ?? null) !== 'Africa/Algiers') {
            $this->warn('Le fuseau du compte n’est pas celui de l’Algérie : les jours de la dépense ne sont pas tout à fait ceux des commandes.');
        }
    } catch (\App\Domain\Books\Ads\MetaAdsException $e) {
        $this->error($e->getMessage());

        return 1;
    }

    return 0;
})->purpose('Check the Meta Marketing API credentials of the book store');

Artisan::command('books:meta-ads-sync {--days= : how many days to re-read (default 28, 90 on the first pass)}', function (\App\Domain\Books\Ads\MetaAds $meta, \App\Domain\Books\Ads\MetaAdsSync $sync) {
    if (! $meta->configured()) {
        $this->line('Meta non configuré : rien à lire.');

        return 0;
    }
    try {
        $days = $this->option('days');
        $result = $sync->run($days !== null && $days !== '' ? (int) $days : null);
        $this->line("{$result['rows']} ligne(s) du {$result['since']} au {$result['until']}.");
    } catch (\App\Domain\Books\Ads\MetaAdsException $e) {
        $this->error($e->getMessage());

        return 1;
    }

    return 0;
})->purpose('Read the Meta ad spend of the book store');

\Illuminate\Support\Facades\Schedule::command('books:meta-ads-sync')->hourly()->withoutOverlapping();
