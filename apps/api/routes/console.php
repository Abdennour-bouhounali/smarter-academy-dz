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
| ECOM_DELIVERY_TOKEN dans le .env du serveur — il dit quel compte répond et compare SA grille
| de tarifs à celle de la librairie (DeliveryFees), sans rien créer.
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
        $differences = 0;
        foreach ($carrier->tariffs()['wilayas'] ?? [] as $row) {
            $ours = \App\Domain\Books\DeliveryFees::forWilaya((int) $row['wilaya']);
            $theirs = ['home' => (int) $row['domicile'], 'desk' => (int) $row['stopdesk']];
            // 0 et 0 chez le transporteur = pas de tarif pour cette wilaya, comme chez nous.
            if ($ours === null && $theirs === ['home' => 0, 'desk' => 0]) {
                continue;
            }
            if ($ours !== $theirs) {
                $differences++;
                $this->line(sprintf('Wilaya %d — site : %s ; transporteur : domicile %d, stopdesk %d', $row['wilaya'], $ours ? "domicile {$ours['home']}, stopdesk {$ours['desk']}" : 'pas de tarif', $theirs['home'], $theirs['desk']));
            }
        }
        $this->info($differences ? "$differences wilaya(s) dont le tarif diffère (ci-dessus)." : 'Les tarifs du site sont ceux du transporteur.');
    } catch (\App\Domain\Books\Carrier\CarrierException $e) {
        $this->error($e->getMessage());

        return 1;
    }

    return 0;
})->purpose('Check the E-com Delivery credentials and compare its tariffs with the store');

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
