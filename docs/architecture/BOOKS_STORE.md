# La librairie — livres papier vendus par la plateforme

> **Faisant autorité pour** : le catalogue public `/books`, la page d'un livre
> (`/books/:slug`), la commande SANS paiement en ligne, le formulaire de
> contact d'un livre, et le suivi administrateur (commandes, livraison,
> encaissements, messages). Établi le 2026-10-17 par l'intégration du site
> autonome du premier livre (« بروتوكول SMART لحل المسائل الرياضية »).
> Le code est la source de vérité ; ce fichier le décrit.

## 1. Décision d'architecture

La librairie est un **module de la plateforme** (`smarter-academy.com/books`),
pas un site à part (`books.…`). Un compte, une API (Laravel), une base, un
panneau d'administration. Le livre n'est PAS lu en ligne : la page est une
vitrine + une demande de commande.

L'ancien site (React + Express + Postgres) n'est pas repris tel quel : son
contenu (textes, FAQ, chiffres, images, wilayas, champs du formulaire de
contact) est porté ; son backend est remplacé par l'API Laravel.

## 2. Modèle de données (migration `2026_10_17_000001`)

| Table | Rôle |
|---|---|
| `books` | un livre : `slug`, titre, prix (DA, entier), `status` (`draft` \| `published`), `content` JSON (badge, stats, steps, highlights, faq), `gallery` JSON |
| `book_orders` | une commande — ou une commande **incomplète** (`kind`, §2quater, 2026-11-28 ; migration `2026_11_28_000001` : `kind` `order` \| `incomplete`, indexé ; `draft_token` ; `customer_name`, `wilaya`, `commune` deviennent `NULL`-ables) : client, wilaya/commune, adresse **facultative** (`NULL` depuis le 2026-11-13, migration `2026_11_13_000001`), `quantity`, `unit_price` **figé**, `delivery_mode` (`home` \| `desk` \| `NULL`, migration `2026_11_22_000001`), `delivery_fee` **NULLABLE** (calculé à la commande par le tarif, §2bis ; `NULL` = à fixer à l'appel), `call_status`, `delivery_status` (migration `2026_11_24_000001`, qui a remplacé `status`) |
| `book_prices` | l'historique du prix d'un livre (migration `2026_11_28_000002`, §2ter) : `book_id`, `price`, `effective_from`, `changed_by` (`users`, `NULL` à la suppression du compte), `note` facultative |
| `book_orders.call_attempts` | le nombre d'appels SANS RÉPONSE (migration `2026_12_05_000001`, §2nonies) |
| `book_orders.carrier_*` | le colis chez le transporteur (numéro de suivi, situation, état logistique, dates — §2septies, 2026-11-30) |
| `book_orders.carrier_parcel`, `carrier_sync_error`, `carrier_retry_at` ; table `book_order_claims` | ce que le transporteur PORTE, le dernier refus, le prochain essai ; les réclamations ouvertes chez lui (migration `2026_12_05_000002`, §2decies) |
| `book_order_payments` | un encaissement = UNE ligne (`payment` ou `refund`, montant, méthode, date ; `automatic` — migration `2026_11_29_000001` — pour la ligne posée par « Livrée », §2quinquies) |
| `book_order_events` | l'historique d'une commande (création, états, livraison, paiements) |
| `book_messages` | la boîte de réception des formulaires de contact des pages livres |
| `book_direct_sales` | une vente HORS du site (§6decies, 2026-12-03) : `scope` `shared` (vendue ensemble) \| `personal` (l'administrateur seul) |
| `book_expenses.paid_by` | « من دفع » : qui a payé la dépense — son capital (§6decies) |
| `book_ad_payers`, `book_share_rules` | deux règles DATÉES : qui paie les annonces Meta ; l'accord de partage (§6decies) |

Règles :
- **Total et état du paiement sont CALCULÉS** (`BookOrder::total()`,
  `paymentStatus()` : `unpaid | partial | paid | overpaid`), jamais stockés.
- Le prix d'une commande est figé : modifier le prix du livre ne réécrit pas
  les commandes reçues.
- **Deux états indépendants (owner, 2026-11-24)**, chacun corrigé LIBREMENT à tout moment
  (une erreur de clic se reprend ; aucune transition imposée, chaque changement est dans
  l'historique — événements `call_status` / `delivery_status`) :
  - l'appel `call_status` : `new` (Nouvelle, en attente) | `contacted` (Contactée) |
    `no_answer` (Pas de réponse) | `confirmed` (Confirmée) | `cancelled` (Annulée) ;
  - le colis `delivery_status` : `NULL` (Non expédiée) | `shipped` (Expédiée) |
    `in_transit` (En livraison) | `delivered` (Livrée) | `returned` (Retour).
  La migration a reporté l'ancien `status` : `pending`→new, `confirmed`→confirmed,
  `in_way`→confirmed+in_transit, `delivered`/`returned`→confirmed+idem, `cancelled`→cancelled.
  **Puis (owner, 2026-11-24) `2026_11_24_000002` a remis les anciennes commandes au premier état** :
  `new` + non expédiée, sauf celles déjà traitées sous le nouveau système (au moins un événement
  `call_status` / `delivery_status`) — l'ancien état unique n'est donc plus lisible que dans l'historique.
  Une commande est « vivante » sauf annulée ou retournée (`BookOrder::isLive`). **Toute commande se supprime depuis sa
  fiche (owner, 2026-12-13 ; avant : annulée, retournée ou incomplète seulement)**, sauf un colis encore chez le
  transporteur (numéro de suivi, ni livré ni retourné → 422 : le supprimer d'abord chez lui) — `BookOrder::isDeletable`.
  Le journal (`BOOK_ORDER_DELETED`) garde la commande entière telle que présentée (client, montants, états, paiements).
  Une commande est **TERMINÉE** (2026-11-28, `BookOrder::isEnded`, scope `ended` / `notEnded`) quand le
  colis est livré ou retourné, ou l'appel annulé : elle quitte la page des commandes pour celle des
  terminées (§4) ; rien n'est supprimé, et corriger l'état (libre) la ramène.
- Un remboursement ne peut dépasser l'encaissé.
- Le frais de livraison est **calculé par le SERVEUR à la commande** (§2bis) et figé sur
  la commande ; l'administrateur peut le corriger (`PATCH /admin/book-orders/{id}`).

## 2bis. Frais de livraison par wilaya (2026-11-22 ; tarif LU CHEZ LE TRANSPORTEUR depuis le 2026-12-02)

**Depuis le 2026-12-02 le tarif n'est plus un tableau écrit dans le code** (owner : « the price of delivery must
change automatically based on the data responded from the delivery API ») : `App\Domain\Books\DeliveryFees::fee($wilayaId,
$mode)` lit la copie de l'API du transporteur (`carrier_wilayas.fee_home` / `fee_desk`, §2octies) — deux montants en
دج par wilaya, **à domicile** (`home`) et **au bureau du transporteur / stop-desk** (`desk`). Un prix se change CHEZ
LE TRANSPORTEUR ; le site le reprend dans l'heure et l'annonce (§2octies « أسعار التوصيل »). Les tableaux du
2026-11-22 et du 2026-11-28 (PDF du propriétaire) ont disparu ; le jour du passage, le tarif du transporteur était
le même que celui du PDF (vérifié par `books:carrier-check` le 2026-11-30).

- Les wilayas **50 (Bordj Badji Mokhtar) et 54 (In Guezzam) ne sont pas servies par le transporteur** (ni domicile,
  ni bureau) : pas de prix → `delivery: { home: null, desk: null }`, le frais reste `NULL` et se fixe à l'appel.
- **Un frais par COMMANDE** (un colis), quel que soit le nombre de copies (1–10). Hypothèse
  à confirmer par le propriétaire.
- Le client envoie le MODE (`deliveryMode`), jamais un montant : un `deliveryFee` venu du
  navigateur est ignoré. Sans mode (navigateur gardant l'ancien formulaire en cache) : mode
  et frais `NULL`.
- Le frais est figé sur la commande : modifier le tarif ne réécrit pas les commandes reçues.
- **Changer le mode RECALCULE le frais (owner, 2026-12-02 : « when i change the destination from home to desk or the
  opposite the price of the delivery do not update » — un bug dangereux : le client payait le mauvais prix ; la règle
  d'avant, « changer le mode ne recalcule PAS le frais », est ABROGÉE).** UNE règle, à un seul endroit —
  `DeliveryFees::whenModeBecomes($order, $mode)` : le frais d'une commande dont le mode devient `$mode` est le TARIF de
  sa wilaya pour ce mode ; sans tarif connu (mode effacé, wilaya absente ou non tarifée — 50 et 54) le frais reste ce
  qu'il est. Elle sert aux DEUX chemins par lesquels un mode change :
  - **la fiche** (`PATCH /admin/book-orders/{id}` avec `deliveryMode`) : événements `delivery_mode` et `delivery_fee`,
    total et ligne d'encaissement automatique recalculés. Un frais **saisi à la main dans la même requête** fait
    autorité : `deliveryFeeManual: true`, ou un `deliveryFee` différent de celui de la commande (un écran resté en
    cache n'envoie pas le drapeau et renvoie le frais affiché, l'ancien : le tarif gagne alors) ;
  - **l'envoi au transporteur** (§2septies) : voir ce paragraphe.
  À l'écran (`OrderDetailPanel.jsx`), choisir un mode met AUSSITÔT le tarif dans le champ du frais (liste de
  `GET /books/wilayas`), avec « سعر التوصيل حُدّث حسب طريقة الاستلام » et « المجموع الجديد » avant même d'enregistrer ;
  retaper le frais le rend manuel. Les commandes déjà enregistrées avec un mode et un frais qui ne vont pas ensemble
  ne sont PAS corrigées rétroactivement.
- La colonne « Annuler » du tableau du 2026-11-22 et la colonne « Retour » du PDF du 2026-11-28
  (0 partout) ne sont pas reprises. Les commandes reçues avant le 2026-11-28 gardent leur frais figé.

## 2ter. Le prix d'un livre et son historique (2026-11-28)

`books.price` reste **le prix EN VIGUEUR** (tout le lit : la vitrine, le formulaire, la barre
collée, le Pixel, le serveur qui fige `unit_price`). Chaque création d'un livre et chaque
changement de son prix écrivent **UNE ligne** dans `book_prices` (`effective_from` = maintenant,
`changed_by`, `note`). La migration a donné à chaque livre existant une première ligne : son prix,
depuis sa création, sans auteur.

- **Le prix ne change que par une action** : « تغيير السعر » — `POST /admin/books/{id}/price`
  (`price`, `note` facultative), porte `can:books` (administrateur ET gestionnaire, qui édite déjà
  les fiches). La mise à jour générale `PUT /admin/books/{id}` accepte encore `price` (facultatif)
  et le fait passer par LA même fonction, `Book::changePrice()` (transaction : livre + ligne).
  Filet : les événements `created` / `updated` du modèle `Book` écrivent la ligne pour TOUTE
  sauvegarde qui change le prix — l'historique ne peut pas être sauté. Même prix que l'actuel :
  aucune ligne, aucune erreur. Journal : `book.price_changed` (ancien → nouveau).
- **Les commandes gardent leur prix** : rien ne réécrit le `unit_price` d'une ligne `kind=order`
  (prouvé par un test : prix, total et état du paiement inchangés ; la commande suivante prend le
  nouveau prix). Une ligne **incomplète** n'est pas encore une commande : son `unit_price` suit le
  prix courant (la liste l'affiche, « بسعر الكتاب الحالي ») et il est **figé au prix en vigueur
  quand elle DEVIENT une commande** (envoi du visiteur ou conversion par l'administration).
- **Historique** : `GET /admin/books/{id}/prices` (et la réponse de l'action) — le plus récent
  d'abord : `price`, `from`, `until` (date de la ligne suivante ; `null` = en vigueur), `current`,
  `by`, `note`, et, CALCULÉS par prix : `ordersCount` (commandes `kind=order` de ce livre à ce
  `unit_price`), `copies`, `liveBooksValue` (prix × quantité des commandes vivantes, sans
  livraison). Un prix revenu deux fois dans l'historique partage ses chiffres (ils se lisent par prix).
- **Tableau de bord** : la fiche d'un livre (« الكتب », `BookPriceBox.jsx`) montre le prix actuel,
  le formulaire « تغيير السعر » (nouveau prix, note, puis une confirmation : « الطلبات المستلمة تحتفظ
  بسعرها، والطلبات الجديدة وحدها تأخذ السعر الجديد ») et le tableau de l'historique. Le champ
  « السعر » du formulaire n'existe plus que pour un livre NOUVEAU.
- **Fenêtre du cache public** : `bookCache.js` garde une fiche 5 min. Juste après un changement,
  un visiteur peut lire l'ancien prix sur la page et dans le total du formulaire ; le serveur fige
  le NOUVEAU. L'écran de succès affiche le montant RENVOYÉ par le serveur (`total`), le `Purchase`
  du Pixel aussi, et le `Lead` prend `subtotal` du serveur depuis le 2026-11-28 : le visiteur voit le
  bon montant dès la confirmation. La page de partage (§6bis, figée au build) se met à jour au
  chargement (`__SA_BOOK_SNAPSHOT__` puis relecture de l'API).
- Aucun texte du dépôt n'écrit le prix en dur (vérifié le 2026-11-28 : `BookSeeder` — qui ne
  réécrit jamais une fiche existante —, migrations de contenu, `shareCards.json`, cartes OG). Le
  contenu en base (`content` : FAQ, accroche) n'est pas dans le dépôt : à relire par le propriétaire.

## 2quater. Les commandes incomplètes (2026-11-28)

Un visiteur qui remplit le formulaire SANS l'envoyer laisse une ligne `kind = incomplete` dans
`book_orders` — pour le rappeler. **Rien n'est gardé sans un téléphone algérien valide.**

- `POST /books/{slug}/orders/draft` (limiteur nommé `book-order-drafts` : 30 / 10 min / IP ; même
  pot de miel que la commande). Corps : `draftToken` (requis, 16–64, `[A-Za-z0-9-]`), `phone`
  (requis, même règle `PHONE`), et facultatifs `customerName` (≤ 150, sans minimum), `wilaya` (de la
  liste), `commune`, `email`, `customerNote`, `quantity` (1–10, défaut 1), `deliveryMode`.
  Réponse : `{ success: true }` seulement — jamais un numéro de commande. **Aucune notification à la création** ;
  depuis le 2026-12-08, une ligne ENCORE incomplète 10 minutes après sa création sonne une fois sur les téléphones du
  tableau de bord (sujet `book_incomplete`, `books:incomplete-notify` — §6quater).
- Rien n'est enregistré si une commande `kind=order` de ce livre porte ce jeton, ou ce numéro
  depuis moins de 48 h. Sinon UNE ligne est créée ou mise à jour : trouvée par son jeton (un numéro
  corrigé reste la même ligne), sinon par livre + numéro ; créée avec une référence provisoire `DRAFT-…` (pas de numéro de commande, §2sexies), `call_status`
  `new`, `unit_price` = prix courant, frais = tarif si wilaya et mode sont connus (sinon `NULL`) et
  un événement `created` (`incomplete`). Une commande n'est jamais modifiée par cette route.
- **L'envoi réel** (`POST /books/{slug}/orders`) accepte `draftToken` : la ligne incomplète de ce
  livre trouvée par le jeton ou le numéro DEVIENT la commande (tous les champs réécrits, prix figé
  au prix en vigueur, frais recalculé, `kind` → `order`, événement `kind` incomplete → order ; sa
  date de création reste celle du brouillon ; ses états éventuels sont gardés). Les autres lignes
  incomplètes de ce livre et de ce numéro sont supprimées. Notification et réponse inchangées.
- **Administration (refaite le 2026-11-29, owner : « exactement comme les autres »)** : une ligne
  incomplète vit à DEUX endroits (§4) — DANS la liste des commandes, mêlée aux autres, ET sur sa page
  « الطلبات غير المكتملة » —, avec les mêmes colonnes, les mêmes états et la même fiche. `PATCH /admin/book-orders/{id}` accepte en plus, sur TOUTE ligne — incomplète ou
  commande, à tout moment (owner, 2026-12-02 : « the admin or library admin could always edit the informations of the
  client ») —, `customerName`, `phone` (même règle `PHONE` que le formulaire, normalisé), `wilaya` (de la liste),
  `commune`, `address`, `quantity` (1–10), chaque changement dans l'historique ; une wilaya changée ou complétée prend
  son tarif si le mode est connu (sauf `deliveryFee` envoyé à côté). Une COMMANDE ne perd ni nom, ni téléphone, ni
  wilaya, ni commune (422 sur le champ vidé) ; son prix unitaire reste figé. Un colis déjà chez le transporteur n'est
  PAS modifié chez lui (l'écran le dit). **Plus d'étape « convertir »**
  (route `…/convert` supprimée) : la sauvegarde de ces champs qui rend nom, wilaya ET commune présents
  fait de la ligne une COMMANDE, toute seule — prix unitaire figé au prix en vigueur, événement `kind`,
  journal `book_order.converted`. Même chose si l'on expédie (`deliveryStatus` non nul) une ligne déjà
  complète (le visiteur avait tout rempli sans envoyer).
  - L'appel (`call_status`) se suit librement sur une ligne incomplète (rappel du visiteur) ; annulée,
    elle passe aux terminées comme une commande.
  - **Un colis ne part pas** tant que nom, wilaya ou commune manque : un `deliveryStatus` non nul est
    refusé (422 sur `deliveryStatus`, message clair) ; l'écran le dit avant même d'appeler le serveur.
  - Une ligne incomplète se supprime définitivement (bouton corbeille dans la liste, une confirmation,
    le `DELETE` existant) ; les vraies commandes gardent leur règle (annulées ou retournées seulement).
  - Elle n'entre dans AUCUN chiffre (statistiques, compteur « الطلبات » du catalogue, historique du
    prix) et n'a jamais de ligne de paiement automatique.
- **Rien ne peut être récupéré pour les visiteurs d'AVANT le 2026-11-28** : leur brouillon ne vivait
  que dans leur propre navigateur (`sessionStorage`), et le Pixel ne reçoit aucune donnée personnelle.
- La politique de confidentialité (`Confidentialite.jsx`, §4 « مشاركة البيانات ») le dit : ce qui est
  tapé dans le formulaire de commande est gardé avant l'envoi pour rappeler la personne, et effacé
  à sa demande. (La date « آخر تحديث » n'a pas été changée : elle est liée à `privacy_version` du
  serveur, qui redemanderait le consentement à tous les comptes — décision du propriétaire.)

## 2quinquies. « Livrée » encaisse toute seule (2026-11-29)

Owner : une commande livrée est payée à la livraison — plus besoin de saisir un paiement pour
chaque colis, « Encaissé » suit tout seul.

- `App\Domain\Books\DeliveryPayment::sync(order, by)` — UNE fonction, appelée après tout changement
  de l'état du colis, du frais, de la quantité, du genre (incomplète → commande) et des paiements
  saisis à la main. Commande (`kind=order`) **livrée** : la ligne AUTOMATIQUE (`automatic = true`,
  `payment`, `cash_on_delivery`, `received_at` = sa création, `recorded_by` = le compte qui agit) est
  créée ou ajustée à **total − paiements saisis à la main** ; si c'est ≤ 0, pas de ligne (supprimée si
  elle existait). Non livrée (état corrigé, retour) : la ligne automatique est supprimée. Les lignes
  saisies à la main ne sont jamais touchées. Chaque création, ajustement ou suppression laisse un
  événement (`auto_payment`, `auto_payment_removed`).
- **Remboursements** : ils ne sont PAS retranchés du calcul de la ligne automatique (écart volontaire
  avec la formule « total − (paiements − remboursements) » du brief) — sinon la ligne automatique
  grossirait d'autant et annulerait tout remboursement fait après livraison. Un remboursement reste
  donc un vrai remboursement : l'encaissé baisse.
- La ligne automatique ne se supprime pas à la main (`DELETE /admin/book-order-payments/{id}` → 422) :
  elle suit l'état. La fiche la montre « عند التسليم — تلقائي ».
- **Rattrapage** (migration `2026_11_29_000001`, constructeur de requêtes, rejouable — méthode publique
  `backfill()`) : chaque commande DÉJÀ livrée et pas entièrement payée (paiements saisis) a reçu sa
  ligne automatique, `received_at` = la dernière mise à jour de la commande, avec son événement.
- La carte « الدفعات » de la fiche reste (correction, remboursement, CCP avant livraison) mais est
  **repliée** : son titre dit l'encaissé, on l'ouvre si besoin. « Livré non encaissé » vaudra
  normalement 0 ; la carte est gardée (elle révèle un remboursement ou une correction à la main).

## 2sexies. Les numéros de commande courts (2026-11-29)

Owner : « A-001, A-002 … A-100, B-001 … » au lieu de `BK-261128-KAEH`.

- `App\Domain\Books\OrderNumber::format(n)` : 100 commandes par lettre — le n-ième numéro a la lettre
  d'indice `(n−1) div 100` (A … Z, puis AA, AB… comme les colonnes d'un tableur) et le numéro
  `((n−1) mod 100) + 1` sur trois chiffres : 1 → A-001, 100 → A-100, 101 → B-001, 2600 → Z-100,
  2601 → AA-001 (`tests/Unit/Books/OrderNumberTest.php`).
- Le n vient d'un COMPTEUR du serveur (`book_order_counters`, ligne `order`) lu et incrémenté SOUS VERROU
  DE LIGNE dans la transaction qui crée la commande (`OrderNumber::next`) : deux commandes simultanées
  n'ont jamais le même numéro ; un numéro n'est jamais réutilisé, même après une suppression.
- Un numéro est pris quand une ligne DEVIENT une commande (envoi du visiteur, ou complétion par
  l'administration) : une ligne incomplète n'en consomme pas — elle porte une référence interne
  provisoire `DRAFT-…`, jamais affichée (la liste montre « غير مكتمل », la fenêtre « غير مكتمل » comme titre).
- Le faux succès du pot de miel répond un numéro de la même forme, sans toucher au compteur.
- **Les commandes reçues avant le 2026-11-29 ont été RENUMÉROTÉES** (migration `2026_11_29_000002`,
  rejouable) dans l'ordre de réception (`created_at`, puis `id`) : la plus ancienne est A-001, le compteur
  reprend après la dernière. Leur ANCIEN numéro (BK-…, celui que le client a reçu et l'`eventID` du
  `Purchase` Meta) est gardé dans `book_orders.legacy_reference` : la fiche le montre (« الرقم القديم »)
  et la recherche de l'administration trouve une commande par l'un ou l'autre. Les lignes incomplètes ont
  reçu `DRAFT-<id>`. `down()` remet l'ancien numéro.

## 2nonies. Les appels sans réponse, et reprendre un changement fait par erreur (2026-12-05)

Owner : « when the user calls the client and sets “no answer”, he can raise the number of calls » ; « the user can
always change a status by mistake — keep a simple system of track that allows him to undo it, especially when he
changes it to “Annulée” ».

- **Le nombre d'appels** — `book_orders.call_attempts` (entier ≥ 0, défaut 0). Chaque PASSAGE à « Pas de réponse »
  compte un appel (`AdminBookOrderController::updateStatus`) ; `PATCH …/status` accepte `callAttempts` (0–999), posé
  TEL QUEL — « +1 » de la liste et de la fiche, « −1 » de la fiche, et la reprise d'un changement. Quand la requête
  porte `callAttempts`, il l'emporte sur le compte automatique. Chaque changement laisse un événement `call_attempts`
  (ancien → nouveau). Rattrapage de la migration : le nombre de passages à `no_answer` déjà dans l'historique, au
  moins 1 pour une commande qui y est encore.
- **À l'écran** (`orderUi.jsx › CallControl`, liste, carte téléphone et fiche) : sous « Pas de réponse », une pastille
  « ×n » et « + » (« اتصلتُ مرة أخرى دون رد ») ; la fiche ajoute « − » (au-dessus de 1).
- **Reprendre — deux chemins, rien de nouveau côté serveur que des champs lus** (l'état reste LIBRE, §2) :
  - la barre « تراجع » (`UndoBar`, liste) garde le DERNIER changement de l'appel (état ou nombre d'appels, fait dans
    la liste ou dans la fiche ouverte depuis elle) jusqu'à ce qu'on la ferme ou qu'un autre changement la remplace ;
    elle renvoie l'état ET le nombre d'avant, puis relit la liste (une commande annulée, partie de la page, y revient).
    Une annulation s'y montre en rouge. La fiche a la même reprise en ligne (la page seule n'a pas la barre) ;
  - « استرجاع » sur toute commande ANNULÉE (liste, page « الملغاة », fiche), même des jours après : la commande
    reprend `previousCallStatus` — l'état d'avant le DERNIER changement de l'appel, lu dans l'historique (une
    sous-requête dans la liste, l'historique chargé dans la fiche). Le nombre d'appels est renvoyé tel quel (revenir à
    « Pas de réponse » ne compte pas un appel).
- Rien ne touche le colis ni le transporteur : annuler l'appel d'une commande déjà expédiée ne supprime pas son colis
  (règle du §2septies, inchangée).

## 2undecies. « تنزيل CSV » — les ventes du site dans un tableur (2026-12-08)

Owner : « add in the book space the ability for the library manager to download the data of selling with ads: orders,
number of books by order, date, all status … as csv ».

- **API** `GET /admin/book-orders/export` (`can:books` : administrateur ET « مسؤول المبيعات » ; déclarée avant les routes
  `{id}`) — `AdminBookOrderController::export`, mince ; les règles du fichier sont dans `App\Domain\Books\OrderExport`.
  `from` / `to` facultatifs (`Y-m-d`, jours ALGÉRIENS sur `created_at`, la convention de `SalesAnalytics` ; `to` avant
  `from` → 422) ; sans paramètre, tout l'historique. Réponse en FLUX (`streamDownload`) : `text/csv; charset=UTF-8`,
  `attachment; filename=commandes-livres-AAAA-MM-JJ.csv` (le jour d'Alger).
- **Le fichier** : UTF-8 AVEC BOM, séparateur `;` et fin de ligne CRLF (Excel sur un poste en français, le cas algérien,
  l'ouvre tel quel), chaque valeur texte entre guillemets (guillemet doublé), les montants en entiers nus (ni « دج »,
  ni séparateur : ils s'additionnent). Une valeur texte qui commence par `=`, `+`, `-`, `@`, une tabulation ou un retour
  reçoit `'` devant (injection de formule : nom, commune… sont tapés par un visiteur).
- **Le téléphone** s'écrit `0555 12 34 56` (4-2-2-2) : avec ses espaces Excel le garde en TEXTE (sans eux il en ferait
  le nombre 555123456, le 0 perdu) ; aucun signe caché ni formule, tout autre outil le lit tel quel. Un numéro d'une
  autre forme reste tel qu'enregistré.
- **Les lignes** : TOUTE ligne de `book_orders` — commandes et incomplètes —, de la plus ancienne à la plus récente, lue
  par paquets de 500 (`chunkById`, rien en mémoire) ; les noms d'annonce et de campagne par paquet
  (`AdsAnalytics::adNames`, une requête). Une ligne par commande ; colonnes (en-têtes arabes) : رقم الطلب (une ligne
  incomplète : « غير مكتمل », jamais son `DRAFT-…`), النوع (طلب / غير مكتمل), التاريخ et الساعة (Alger, `AAAA-MM-JJ` /
  `HH:MM`), الكتاب, عدد النسخ, سعر النسخة, قيمة الكتب (prix × copies), سعر التوصيل, المجموع, حالة الاتصال, محاولات
  الاتصال دون رد (`call_attempts`), حالة الطرد, مآل الطلب (`SalesAnalytics::outcome` ; vide pour une ligne incomplète),
  حالة الدفع, المبلغ المحصَّل, الولاية, البلدية, طريقة الاستلام, مكتب الاستلام, رقم التتبّع, اسم الزبون, الهاتف, المصدر
  (`BookOrder::adSource()`), الإعلان, الحملة, آخر تحديث.
- **Les libellés des états sont ceux de l'écran** (`features/books/strings.js › admin` : l'appel et le colis en
  français — « Confirmée », « Retour »… —, le paiement, la source et l'issue en arabe) : les cartes de `OrderExport` en
  sont une COPIE ; un libellé changé à l'écran se change là aussi. « قيد المعالجة » (issue en cours) est le seul mot
  propre au fichier.
- **Journal** : chaque téléchargement (`ActivityLogger::BOOK_ORDERS_EXPORTED`, `book_orders.exported` : période et
  nombre de lignes) — le fichier porte les noms et les téléphones des clients.
- **L'écran** : « تنزيل CSV » (icône `Download`) à côté de « الأعمدة » sur « طلبات الكتب » (`OrderExportButton.jsx`,
  logique pure dans `orderExport.js`), pour les deux rôles, avec un choix compact « كل الطلبات » (défaut) / « آخر 30
  يومًا » / « آخر 90 يومًا ». Il ignore les filtres de la liste. Le fichier passe par le client authentifié (`apiBlob`,
  `bookService.js › downloadBookOrders`) puis un lien `<a download>` temporaire ; « جارٍ التنزيل… » pendant, une ligne
  d'erreur arabe si cela échoue. Sur téléphone le bouton passe à la ligne sous les filtres.
- **Non vérifié** : l'ouverture réelle dans Excel (français ou arabe) et dans LibreOffice / Google Sheets — le fichier
  est testé octet par octet (`BookOrderExportTest`), pas ouvert dans un tableur ; le bouton n'a pas été regardé à
  l'écran.

## 2septies. Le transporteur : envoyer un colis en un clic, suivre son état (2026-11-30)

Owner : « après l'appel de confirmation, un bouton envoie la commande au site du transporteur au
lieu de la ressaisir ; et l'état de chaque colis se lit dans MON site, sans le changer à la main ».
Le transporteur est **E-com Delivery** (API v2, `https://ecom-dz.com/api_v2`).

- **Identifiants** : `ECOM_DELIVERY_KEY` (le champ « KEY », fixe) et `ECOM_DELIVERY_TOKEN` (le champ
  « Token », régénérable) dans le `.env` du SERVEUR (`config/services.php › ecom_delivery`) — jamais
  dans le dépôt, jamais renvoyés au navigateur. Absents : la fonction est désactivée (l'écran le dit).
  `php artisan books:carrier-check` (à lancer une fois) dit quel compte répond et s'il autorise les colis
  sans montant — sans rien créer (il ne compare plus de grille : le tarif EST celui du transporteur, §2octies).
- **Code** : `App\Domain\Books\Carrier\` — `EcomDelivery` (le client HTTP, rien d'autre),
  `CarrierParcels` (les règles : envoyer, prêt, supprimer, relire), `CarrierPlaces` (la copie des lieux et du
  tarif, §2octies), `CarrierStatus` (le classement des
  situations), `CarrierException` (un refus ou une panne, message lisible → 422 sous la clé `carrier`).
  Contrôleur `AdminBookCarrierController`, porte `can:books`.
- **Colonnes** (migration `2026_11_30_000001`) : `carrier_tracking` (unique), `carrier_situation_id` /
  `carrier_situation`, `carrier_state_id` / `carrier_state` (l'état logistique), `carrier_ready`,
  `carrier_sent_at`, `carrier_synced_at`. La commande présentée porte `carrier: { tracking, status,
  ready, sentAt, syncedAt } | null` (liste et fiche).
- **Envoyer** — `GET /admin/book-orders/{id}/carrier` donne les **communes et les bureaux du
  transporteur** pour la wilaya de la commande (la copie de §2octies), la désignation par défaut
  (le titre du livre) et le total ; `POST …/carrier` (`stopdesk`, `commune` | `stopdeskCode`, `address`,
  `phone2`, `article`, `note`, `ready`) crée le colis. Règles :
  - nom, téléphone, wilaya, quantité viennent de la commande ; **le montant à ramasser est le TOTAL de
    la commande** (jamais saisi à l'envoi : pour le changer, corriger le frais dans la fiche) ;
    `id_externe` = le numéro de commande (A-001) ;
  - la commune du colis est celle DU TRANSPORTEUR (libellé français). Depuis le 2026-12-02 la commande la porte
    déjà (le client l'a choisie dans SA liste, §2octies), avec le bureau du retrait : l'écran les présélectionne.
    Une commande ancienne (commune en arabe) : rien trouvé → l'administrateur choisit, jamais une commune devinée ;
    une commune « non livrable » est grisée ;
  - **l'appel est à NOUS seuls, le colis au transporteur seul (owner, 2026-11-30 : « الاتصال is 100%
    changed by us not the company but التوصيل is by them »)** : l'envoi EXIGE une commande
    « Confirmée » (422 sinon) et ne change jamais l'appel ; la commande passe « Expédiée » ; le mode choisi à l'envoi
    est posé sur la commande **et son frais suit le tarif de ce mode AVANT la création du colis** (règle du §2bis,
    2026-12-02) : le `total` envoyé au transporteur est le NOUVEAU total, jamais l'ancien ; événements `delivery_mode`
    et `delivery_fee` ; un envoi refusé ne change ni l'un ni l'autre. `GET …/carrier` donne `totals: { home, desk }` et
    l'écran d'envoi affiche le montant du mode choisi, avec l'ancien et le nouveau quand ils diffèrent ;
  - **une commande = un colis** : second envoi refusé ; une ligne incomplète ne part pas ; un verrou
    empêche deux envois simultanés ;
  - **réponse perdue** (délai, coupure) : rien n'est enregistré, un événement `carrier_unknown` est
    posé, et l'envoi suivant cherche d'abord chez le transporteur un colis portant notre numéro
    (`POST /colis/statuts` par `id_externe`) — trouvé, il est repris au lieu d'en créer un second ;
  - l'API du transporteur répond 201 même quand la ligne est refusée : c'est `resultats[0].ok` qui est
    lu, et SON motif revient à l'écran (commune introuvable, total sous le tarif de la wilaya…).
- **Rattacher** — une commande expédiée À LA MAIN sur le site du transporteur (avant cette fonction)
  se rattache par son numéro de suivi : `POST …/{id}/carrier/link { tracking }` (champ « رقم التتبّع »
  de la carte). Le numéro doit exister sur notre compte et n'être à aucune autre commande ; son état est
  lu aussitôt. Un colis rattaché ne se supprime pas d'ici.
- **« Prêt à expédier »** : par défaut le colis est créé « En Préparation » (encore supprimable chez le
  transporteur). La case de l'envoi (`ready`) ou le bouton « جاهز للشحن » (`POST …/carrier/ready`)
  le confirme — après quoi il ne se modifie ni ne se supprime plus. `DELETE …/carrier` le supprime
  tant qu'il est en préparation (409 du transporteur → 422) : la commande redevient « Non expédiée ».
- **Suivre** — l'état est RELU chez le transporteur (`POST /colis/statuts`, 100 colis par appel) :
  par la liste des commandes à son ouverture puis toutes les 3 min (`POST /admin/book-orders/carrier/sync`,
  le serveur ne relit qu'une fois toutes les 2 min), par « تحديث » sur la fiche (`POST …/{id}/carrier/sync`),
  et par la commande planifiée `books:carrier-sync` (toutes les 15 min, si le cron du serveur tourne).
  Sont relus les colis envoyés depuis moins de 90 jours et pas encore « Recouvert ».
  - Le libellé du transporteur est montré TEL QUEL (« Sortir en livraison · En livraison ») sous la
    pastille de la liste et dans la carte « شركة التوصيل » de la fiche, avec le numéro de suivi.
  - `CarrierStatus` range la commande : Livrée / Encaisser / Recouvert (ou état logistique « Livrée »)
    → `delivered` ; Annuler, Annuler x3, Commande Annuler, Retour de Dispatche, Retour Navette →
    `returned` ; Ne répond pas #1–#3, En attente du client, Reporté…, Sortir en livraison (ou état
    « En livraison ») → `in_transit` ; le reste → `shipped`. **Mon classement, à revoir par le
    propriétaire sur de vrais colis.** « Livrée » encaisse toute seule (§2quinquies).
  - **L'état du colis ne se CHOISIT plus à l'écran** (owner, 2026-11-30) : la liste et la fiche le
    montrent en pastille (`orderUi.jsx › DeliveryPill`), le sélecteur est supprimé. Dans la liste, une
    commande confirmée et pas encore envoyée porte le bouton « إرسال » : il ouvre l'envoi DANS UNE
    FENÊTRE de la liste, sans ouvrir la fiche (owner, 2026-11-30 : « outside, not in the sheet » —
    `CarrierCard.jsx › CarrierSendPanel`, le même formulaire que la carte de la fiche, qui reste). Une commande sans colis rattaché garde l'état qu'elle avait : pour qu'il bouge,
    l'envoyer ou la rattacher. L'API `PATCH …/status` accepte encore `deliveryStatus` : seul l'écran d'une
    commande « أوصله أنا » l'envoie (§2duodecies, 2026-12-12).
  - L'état de la commande ne suit que lorsque le transporteur CHANGE d'état. Chaque changement laisse `carrier_status` (et
    `delivery_status`, sans auteur) dans l'historique.
  - Une panne du transporteur ne casse jamais la liste (`changed: null`, `problem`).
- **Pas fait** : les webhooks du transporteur (l'état arrive par relecture, pas en temps réel) ; un
  compte « stock » (`ref_article` du catalogue du transporteur — `books:carrier-check` le signale) ;
  l'impression du bordereau, la demande de ramassage. La modification d'un colis envoyé et les réclamations
  sont FAITES depuis le 2026-12-05 : §2decies. **Vérifié contre le vrai transporteur le 2026-12-02** (compte du
  propriétaire, depuis la base locale) : un colis au bureau et un colis à domicile créés par `CarrierParcels::send`,
  relus (bon bureau, bonne commune, bon total, bon tarif), puis supprimés. Les états APRÈS « En Préparation »
  (ramassage, livraison, retour) ne l'ont pas été : le classement de `CarrierStatus` reste le mien.

## 2decies. Une commande corrigée APRÈS l'envoi : le colis suit (2026-12-05)

Owner, 2026-12-05 : « when we confirm the order of a client, the system sends the order to the delivery platform, but if
later the client calls to change the destination to home or desk, it does not update in the delivery website ». Avant,
toute correction après « إرسال » restait chez nous : le transporteur gardait l'ancien mode, l'ancienne adresse et
l'ANCIEN montant à ramasser. Choix de l'owner (sur la documentation de l'API v2 du transporteur) : **modifier le colis
tant qu'il est en préparation, ouvrir une réclamation ensuite**.

- **Le code** : `Domain/Books/Carrier/CarrierSync.php` ; le client `EcomDelivery` a gagné `update` (`PUT /colis/{tracking}`),
  `detail`, `claimReasons`, `openClaim`, `cancelClaim`, `claimsSince`.
- **Ce que le transporteur porte** : `book_orders.carrier_parcel` = `{ state, extras }`. `state` est l'état de la commande
  au dernier accord (`name`, `phone`, `wilaya`, `mode`, `commune`, `desk`, `address`, `quantity`, `total` —
  `CarrierSync::state`) ; `extras` est ce qui n'est écrit QUE chez lui, saisi à l'envoi (second téléphone, adresse,
  désignation, note) et redit tel quel à chaque modification. Posé à l'envoi (`remember`), effacé à la suppression du
  colis (`forget`). Un colis d'avant cette fonction, rattaché ou retrouvé après une réponse perdue : lu chez le
  transporteur au premier besoin (`GET /colis/{tracking}` ; l'adresse n'y est pas, elle n'est donc pas comparée).
- **L'écart** : `CarrierSync::pending` = les champs où la commande diffère de `state`. Rien n'est comparé pour un colis
  livré ou revenu.
- **Quand** : `AdminBookOrderController::update` appelle `push` APRÈS son enregistrement. `push` ne lève jamais : la
  commande est toujours enregistrée, et la réponse porte `carrierSync` = `none | updated | claimed | manual | failed`.
  - **Colis en préparation** (`carrier_ready` faux) : `PUT /colis/{tracking}` avec TOUT le colis (mêmes champs que la
    création, sans `id_externe` ni `confirmee`). Le numéro de suivi ne change pas ; le transporteur refait le bordereau.
    Un refus métier revient en 200 `ok:false` ; s'il dit que le colis n'est plus en préparation, la commande passe
    `carrier_ready` et on réclame.
  - **Colis « prêt à expédier »** : une réclamation par nature de changement, le motif étant le premier motif actif du
    compte dont le `type_champ` convient — `livraison` (mode, commune, bureau, adresse, dans la MÊME wilaya ; le bureau y
    est nommé par son numéro `id_stopdesk`, pas par son code), `montant` (le total), `telephone`. Une réclamation DEMANDE :
    un agent l'applique ou la refuse. Déjà demandée telle quelle, ou refusée telle quelle : pas rouverte. Une réclamation
    ouverte qui ne demande plus ce que la commande porte est annulée si le transporteur le permet encore.
  - **À la main** : le nom, la quantité, une autre wilaya (aucune réclamation ne déplace un colis de wilaya — ni la
    livraison ni le montant ne partent alors), une réclamation refusée, un compte sans motif du bon type.
- **Un refus** est gardé (`carrier_sync_error`) et montré. S'il tient à l'heure (guichet des réclamations fermé, quota,
  panne — `CarrierException::$retryable`), `carrier_retry_at` est posé à 30 minutes et la relecture des colis
  (`CarrierParcels::refreshAll`) le repousse toute seule (`retryDue`, 10 commandes par lecture).
- **Le suivi des réclamations** : la même relecture lit les réclamations ouvertes (`refreshClaims`,
  `GET /reclamations?date_debut=`). « Traité » : `state` prend ce qu'elle demandait — la commande et le transporteur sont
  d'accord. « Refusée » : l'écart reste, à corriger à la main.
- **L'écran** (`CarrierCard.jsx › SyncNotice`, sous le numéro de suivi) : un encadré rouge « الطرد عند شركة التوصيل لا يطابق
  الطلب » avec les champs, le motif du transporteur, « أعد المحاولة » (`POST …/carrier/push`) et « صُحِّح يدويًا »
  (`POST …/carrier/acknowledge` : `state` devient l'état de la commande) ; un encadré bleu quand une réclamation en
  cours couvre l'écart ; les quatre dernières réclamations avec leur état et la remarque du transporteur. La liste dit
  « الطرد لا يطابق الطلب » sous le numéro de suivi d'une ligne à corriger. L'historique porte `carrier_updated`,
  `carrier_claim`, `carrier_ack`.
- **Non vérifié contre le vrai transporteur** : les clés locales sont refusées (401) depuis le 2026-12-05. Tout est
  écrit sur sa documentation et testé contre une API simulée ; les libellés et les `type_champ` RÉELS des motifs du compte,
  et le texte exact du refus « plus en préparation » (reconnu au mot « préparation »), restent à voir sur un vrai colis.
- **Pas fait** : la quantité et le nom d'un colis prêt (aucun motif de réclamation ne les porte) ; les webhooks.

## 2duodecies. « أوصله أنا » — une commande livrée par l'administrateur lui-même (2026-12-12)

Owner, 2026-12-12 : « sometimes I deliver the book myself, not by the company … keep the counting of delivery
separated between them ».

- **La colonne** `book_orders.delivered_by` (migration `2026_12_12_000001`) : `carrier` (défaut — toutes les commandes
  d'avant) ou `self`. `BookOrder::BY_CARRIER` / `BY_SELF` / `DELIVERERS`, `isSelfDelivered()`. Présentée `deliveredBy`.
- **Le choix** se fait dans la fiche (fenêtre de la liste et page `/admin/livres/commandes/:id`), carte de l'état :
  ligne « من يوصله », deux boutons « شركة التوصيل » / « أوصله أنا » → `PATCH …/status { deliveredBy }`, événement
  `delivered_by` dans l'historique. Une commande dont le colis est DÉJÀ chez le transporteur (`carrier_tracking`) ne
  passe pas à `self` : 422 sous `deliveredBy` (supprimer d'abord le colis) — une commande n'est jamais comptée des deux côtés.
- **Une commande « أوصله أنا »** : son état du colis se CHOISIT à la main (`orderUi.jsx › DeliveryControl` →
  `DeliveryStatusSelect`), dans la fiche ET dans la liste, avec la marque « أوصله أنا » ; c'est l'exception à « l'état
  du colis ne se choisit pas » (§2septies), qui reste vraie pour le transporteur. La carte « شركة التوصيل » de la fiche
  n'est pas montrée, la ligne ne porte pas « إرسال », et le serveur refuse l'envoi et le rattachement d'un colis
  (`CarrierParcels::send` / `link`, 422). « Livrée » encaisse toute seule comme toute commande (§2quinquies) ; « Retour »
  notifie comme toute commande (§6quater).
- **Les chiffres séparés** (`GET …/stats`) : `byDeliverer { carrier: {shipped, in_transit, delivered, returned}, self: {…} }`
  (`byDelivery` reste le total) ; `toShip` ne compte plus que ce qui va au transporteur ; `toDeliverSelf { orders, copies }`
  = confirmées, `self`, pas encore parties. Les cartes « Expédiées / en livraison », « Livrées », « Retours » disent en
  détail « Société n · Moi m » ; la carte « À livrer moi-même » n'apparaît que si `toDeliverSelf.orders > 0`.
- **Filtre** `deliveredBy=carrier|self` de la liste (sélecteur « من يوصله »). **CSV** : colonne « التوصيل بواسطة »
  (« شركة التوصيل » / « أوصله أنا »), après le numéro de suivi.
- **Choix de Claude, à dire à l'owner** : les dépenses « par colis » (`unit_of = parcel`, l'emballage) comptent aussi
  les commandes « أوصله أنا » — le livre est emballé quand même ; le frais de livraison de la commande n'est pas changé
  par le choix (il se corrige à la main dans la fiche).
- Tests : `apps/api/tests/Feature/BookSelfDeliveryTest.php`.

## 2octies. Les lieux et le tarif SONT ceux du transporteur (2026-12-02)

Owner, 2026-12-02 : « use only the APIs' response to fill the wilayas and communes, never a static data, so they
will be synchronised with the delivery company data, not different, and all in French ; if the client chooses
delivery to desk it gives him all the addresses of the desks to choose, obligatory ; if only one is available it is
prechecked ; the address of each desk must be clear, with the link to see it in Google Maps ; when the admin clicks
إرسال all the data must be filled correctly in the delivery company website ». Puis : « the price of delivery must
change automatically based on the data responded from the delivery API » et « add a page for the prices of delivery
for all wilayas, desk and home, with an alert if the price changes ».

**Pourquoi** : le transporteur refuse un colis dont la commune n'est pas écrite COMME LUI l'écrit (il écrit
« Bab Azzouar » ; « Bab Ezzouar » est refusé — constaté le 2026-12-02). L'ancienne liste arabe figée
(`Wilayas.php`, `dzCommunes.json`, `carrierMatch.js`) obligeait à deviner la correspondance à l'envoi : elle est
SUPPRIMÉE. Il n'existe plus qu'une liste, la sienne.

- **La copie** — `carrier_wilayas` (migration `2026_12_02_000001`, modèle `CarrierWilaya`, `id` = le numéro de la
  wilaya chez le transporteur) : `name` (son libellé français), `home` / `desk` (les modes qu'il y sert),
  `fee_home` / `fee_desk` (son tarif ; `NULL` pour un mode non servi), `communes` (JSON `[{ name, deliverable }]`),
  `stopdesks` (JSON `[{ code, name, commune, address, phone, map }]` — `map` = son lien Google Maps, sinon la
  recherche Google Maps de l'adresse, construite à la copie : 17 bureaux sur 112 le 2026-12-02), `places_synced_at`.
  Écrite par `Domain\Books\Carrier\CarrierPlaces` SEUL, jamais à la main :
  - au premier besoin (table vide → `/wilayas` + `/tarifs` ; wilaya jamais lue → `/communes` + `/stopdesks`) ;
  - chaque nuit en entier — `books:carrier-places` (03:10 ; 118 appels espacés de 2,6 s par wilaya pour rester sous
    son quota de 50 par minute, ≈ 3 minutes) ; `books:carrier-places --fees` toutes les heures (2 appels : wilayas,
    modes servis, tarif) ;
  - une lecture qui échoue garde ce qui était là. **Le formulaire public lit la copie, jamais l'API** : une panne du
    transporteur n'arrête pas les commandes. Sans identifiants (`ECOM_DELIVERY_*`) ET sans copie, la liste des
    wilayas est vide et le formulaire ne peut pas commander — la production a les deux.
- **La commande** — `book_orders.wilaya_id` (le numéro : la vérité ; `wilaya` en est le libellé, au nom du
  transporteur — `CarrierPlaces::syncWilayas` renomme les commandes anciennes « الجزائر - Alger » en « Alger », leur
  `wilaya_id` ayant été retrouvé une fois par la migration), `commune` (le nom du transporteur, validé contre sa
  liste quand le formulaire envoie `wilayaId`), `stopdesk_code` / `stopdesk_name` (le bureau du retrait).
  **Les commandes d'avant gardent leur commune en arabe** : rien ne permet plus de la traduire ; à l'envoi
  l'administrateur la rechoisit dans la liste (elle est alors écrite sur la commande, événement `commune`).
- **Le bureau est OBLIGATOIRE au retrait** : `POST /books/{slug}/orders` avec `deliveryMode: desk` et `wilayaId`
  refuse (422 `stopdeskCode`) une commande sans bureau de CETTE wilaya, dès que la wilaya en a. Un navigateur qui
  garde l'ancien formulaire en cache (il envoie `wilaya`, un libellé, sans `wilayaId`) commande encore : sa wilaya
  est retrouvée par son nom (`CarrierPlaces::byLabel`, accents et casse ignorés), sans bureau ni contrôle de commune.
- **L'administration** (`PATCH /admin/book-orders/{id}`) : `wilayaId` (ou `wilaya`, un libellé), `stopdeskCode`.
  Changer la wilaya prend son prix pour le mode en vigueur et efface le bureau ; passer « à domicile » efface le
  bureau ; au mode « bureau », le SEUL bureau d'une wilaya est pris d'office ; un bureau d'une autre wilaya est
  refusé (422 `stopdeskCode`) ; événement `stopdesk`. Le prix suit `DeliveryFees::whenModeBecomes` (§2bis).
- **L'envoi** (§2septies) : `GET …/carrier` rend les communes et les bureaux de la copie (plus aucun appel au
  transporteur pour ouvrir la fenêtre) ; la commune et le bureau de la commande y sont déjà les siens, l'écran les
  présélectionne. `CarrierParcels::send` écrit sur la commande le bureau (ou la commune rechoisie) du colis parti.
- **« أسعار التوصيل »** (`/admin/livres/tarifs`, `can:books`) : le prix du transporteur par wilaya, à domicile et au
  bureau. **Un prix qui CHANGE chez lui** (jamais la première copie) est noté dans `carrier_fee_changes`
  (`wilaya_id`, `mode`, `old_fee`, `new_fee`, `seen_at`) par `syncWilayas`, et ANNONCÉ tant qu'il n'est pas lu : en
  tête de la page (wilaya, mode, ancien → nouveau prix, date, bouton « تم الاطّلاع ») et par une ligne en tête de la
  liste des commandes (`POST /admin/book-orders/carrier/sync` rend `feeChanges`). Le nouveau prix s'applique
  AUSSITÔT aux nouvelles commandes et aux changements de mode ; les commandes déjà reçues gardent leur frais figé.
  Routes : `GET /admin/book-delivery-fees`, `POST …/refresh` (relit maintenant), `POST …/seen`.
  **Les bureaux d'une wilaya (owner, 2026-12-05)** : un clic sur une wilaya (ou son bouton « عرض المكاتب ») ouvre une
  GRANDE fenêtre (`WilayaDesksModal.jsx`) avec TOUS les bureaux du transporteur de cette wilaya — nom, adresse,
  commune, téléphone, code, le lien de la carte écrit en entier, et trois boutons : « نسخ الرابط », « نسخ المكتب
  كاملًا » (nom, adresse, commune, téléphone, lien — une ligne chacun, `deskText.js`) et « فتح الخريطة ». La liste est
  la copie du serveur (`fetchWilayaPlaces`), aucun appel au transporteur.
- **Tout en UNE demande, dès l'ouverture de la page (owner, 2026-12-02 : « make all the best changes that increase
  the speed of the load », après un conseil)** : `GET /books/delivery` rend chaque wilaya (`CarrierPlaces::present`)
  avec `places: { communes, stopdesks } | null` — toute la copie, ~20 Ko compressés, lue de la base SANS jamais appeler
  le transporteur (`places: null` = wilaya jamais relue : le formulaire retombe sur `GET /books/wilayas/{id}/places`).
  `ETag` fort + `304`, `Cache-Control: public, max-age=300`. Côté web `bookService.js` garde UNE promesse partagée
  (`prefetchDelivery()` lancée par `BookDetailPage` à son ouverture ; `fetchWilayas` / `fetchWilayaPlaces` y répondent
  de mémoire, et retombent sur les deux anciennes routes si elle échoue) : choisir une wilaya, une commune ou un bureau
  ne coûte plus aucun aller-retour (vérifié à l'écran : 1 demande à l'ouverture, 0 pour 4 changements de wilaya).
  Écarté par le conseil : fichier statique écrit à la synchronisation, cache du téléphone avec durée, liste dans le
  bundle. Mesuré avant : 0,4–1,0 s par demande, dont 0,14–0,30 s de connexion.
- **Le prix vu est le prix payé** : `POST /books/{slug}/orders` accepte `deliveryFeeSeen` (le frais AFFICHÉ). S'il
  diffère du tarif au moment de l'envoi : `409 { code: 'delivery_fee_changed', deliveryFee, total }` et RIEN n'est
  enregistré (ni commande, ni brouillon converti, ni notification). Le formulaire garde tout ce qui est écrit, oublie sa
  copie (`forgetDelivery()`, relecture hors cache), montre le nouveau total et demande d'appuyer de nouveau
  (`S.order.feeChanged*`). Absent (ancien formulaire en cache) : comme avant. La page « أسعار التوصيل » oublie aussi
  la copie après une relecture du tarif.
- **Notification sur le téléphone (owner, 2026-12-02)** : une relecture du tarif qui note au moins un changement
  envoie UNE notification (sujet `book_delivery_fee`, §6quater) — `CarrierPlaces::syncWilayas()`, envoi direct
  (la relecture tourne dans le planificateur), une panne d'envoi est journalisée (`webpush.fee_failed`) et ne
  casse pas la copie. Vérifié par `AdminPushTest`, pas sur un vrai téléphone.
- **Pas fait** : la traduction
  arabe des noms (le transporteur ne donne que le français) ; les 69 wilayas du découpage de 2025 (le transporteur
  en a 58 — la librairie suit SA liste).

## 3. API (`/api/v1`)

Public (`BookStoreController`) : `GET /books`, `GET /books/{slug}`,
`GET /books/wilayas`, `GET /books/wilayas/{id}/places` (communes et bureaux du transporteur, §2octies),
`POST /books/{slug}/orders` (limiteur nommé `book-orders` : 8 / 10 min / IP),
`POST /books/{slug}/orders/draft` (commande incomplète, `book-order-drafts` : 30 / 10 min / IP, §2quater),
`POST /books/{slug}/events` (étapes d'une visite, compteurs seulement, `book-page-events` : 120 / 10 min / IP, §6septies),
`POST /books/messages` (`book-messages` : 5 / 10 min / IP). Limiteurs NOMMÉS
(`AppServiceProvider`) : un `throttle:8,10` en ligne partagerait sa clé « domaine|IP »
avec les autres routes publiques et la navigation l'épuiserait. Un livre en brouillon répond 404.
Les deux POST ont un **pot de miel** (champ caché `website`) : rempli → faux
succès, rien d'enregistré. Le téléphone est validé (format algérien) et la
wilaya (`wilayaId`) doit être une wilaya du transporteur (§2octies). `GET /books/wilayas` donne pour chaque
wilaya `{ id, name, home, desk, delivery: { home, desk } }` (un prix `null` = mode non servi) ; la commande accepte
`deliveryMode` (`home` | `desk`, facultatif), `stopdeskCode` (obligatoire au retrait, §2octies) et répond
`deliveryFee` et `total` (§2bis). L'adresse n'est plus demandée par le formulaire (`address` : `nullable`) ; la
commune doit être une commune du transporteur dans cette wilaya.

Admin (`can:books` — l'administrateur ET le gestionnaire `book_manager`, §6ter — `/admin/…`) : `books` (liste, création, mise à jour ;
`GET …/{id}/prices`, `POST …/{id}/price` — §2ter),
`book-orders` (`GET book-orders/export` — le fichier CSV, §2undecies ; liste `scope=active` (défaut : non terminées) `| ended` (terminées) `| all` (sans
condition d'état : la page des lignes incomplètes) — les DEUX genres dans chaque portée depuis le
2026-11-29 —, filtrable DANS la portée
`kind|callStatus|deliveryStatus|deliveredBy|bookId|wilaya|paymentStatus|search|from|to|duplicates` (`kind` = `order` | `incomplete` ;
`from` / `to` = jours algériens `Y-m-d`, bornes comprises, 422 sinon ; `duplicates=1` = seules les lignes dont le téléphone
revient sur une AUTRE ligne, toutes pages et genres confondus, triées par téléphone — 2026-12-13). Chaque ligne porte
`samePhoneCount` (les lignes de ce téléphone, elle comprise) et la réponse `duplicates` (les lignes « مكرّر » sous les
filtres posés, avant `duplicates=1`),
`deliveryStatus=none` = pas encore expédiée ; `stats` → `byCall`, `byDelivery` et les montants sur
TOUTES les commandes `kind=order` (terminées comprises, incomplètes exclues), plus
`toShip { orders, copies }` — ce qu'il reste à APPORTER au transporteur (owner, 2026-12-12) : appel `confirmed`, colis
`NULL` et aucun numéro de suivi, donc les lignes qui portent « إرسال ». C'est la carte « Confirmées » (le nombre de
commandes, et en détail « Livres à emporter : n ») ; `byCall.confirmed` reste le compte de l'appel. La pagination de
la liste est AU-DESSUS du tableau (owner, 2026-12-12). Plus
`expectedBooksRevenue` / `deliveredBooksRevenue` (prix × quantité, sans livraison, sur les mêmes
commandes que `expectedRevenue` / `deliveredRevenue`), `collectedBooks` (l'encaissé, part des livres seule :
min(encaissé, prix × quantité) par commande), `incompleteOrders` (le nombre de lignes incomplètes, à part) et
`incompleteToCall` (les incomplètes encore à appeler : `new` ou `no_answer`, les annulées exclues). Les cartes de la
page n'affichent QUE des montants sans livraison (owner, 2026-12-06) : « CA attendu (livres) » (+ livrés), « Encaissé
(livres) », plus de « CA attendu » ni de « Livré non encaissé » ; la carte « Incomplètes à appeler » = `incompleteToCall` ; `book-analytics` (§6quinquies) ;
fiche (avec `kind`), `PATCH` livraison (frais, mode)/note (+ nom, téléphone, wilaya, commune, adresse, quantité de
toute ligne), `PATCH …/status` (`{ callStatus?, callAttempts?, deliveryStatus?, deliveredBy? }` — `deliveredBy` : §2duodecies,
libres — la commande présentée porte `callAttempts` et `previousCallStatus`, §2nonies ; un colis refusé sur une ligne incomplète à qui il manque nom, wilaya ou commune), `POST …/payments`,
`DELETE` ; le colis chez le transporteur : `GET|POST|DELETE …/{id}/carrier`, `POST …/{id}/carrier/ready`,
`POST …/{id}/carrier/sync`, `POST book-orders/carrier/sync` — §2septies ; `POST …/{id}/carrier/push` et `POST …/{id}/carrier/acknowledge`, et `carrierSync` dans la réponse de `PATCH book-orders/{id}` ; la commande présentée porte `carrier.sync` = `{ pending, covered, error, retryAt, claims }` — §2decies), `book-order-payments/{id}` (DELETE ; 422 pour la ligne automatique, §2quinquies), `book-messages` (liste, PATCH
état/note), le message WhatsApp au client (`book-whatsapp-message`, `PATCH book-orders/{id}/whatsapp`, filtre
`whatsappStatus` — §6octies), les dépenses (`book-expenses` — §6nonies), le coût des annonces saisi à la main
(`book-ad-costs` — §6duodecies). Les ventes hors du site
(`book-direct-sales`, `book-personal-sales`), « الحساب بيننا » (`book-account`), `book-ad-payer` et
`book-share-rule` sont `can:admin` (§6decies). Gestes journalisés (`ActivityLogger::BOOK_*`). Les formes JSON
sont dans `Domain/Books/BookPresenter.php` (camelCase).
Le même groupe `can:books` porte « حسابي » (`/admin/account*`). Les gestionnaires eux-mêmes
(`/admin/book-managers`, §6ter) restent `can:admin`.

## 4. Frontend

- Public (lots paresseux sous `MainLayout`) : `features/books/` —
  `BooksPage` (catalogue), `BookDetailPage` (présentation, étapes SMART,
  galerie, commande, FAQ, contact), `OrderForm`, `ContactForm`,
  `bookService.js`.
- Chaînes arabes : `features/books/strings.js` (module local, **pas** un
  namespace i18n : rien de la librairie n'entre dans le lot d'entrée).
- Contenu d'une page livre : entièrement tiré de la fiche (`content` JSON,
  éditable dans « الكتب »). Un nouveau livre = une ligne, aucun code.
  `content.socials` = `[{ network: 'youtube'|'facebook', url }]` → section « تابعنا » (avant le
  contact), un bouton par chaîne, nouvel onglet ; un réseau inconnu est ignoré. `smart-protocol` :
  `@SmartMathProtocol` sur YouTube et Facebook (2026-10-20, migration
  `2026_10_20_000001_add_socials_to_smart_protocol_book` — le seeder n'écrase pas une fiche existante).
- Admin : `pages/admin/books/` — `BookOrders` (chiffres + liste),
  `OrderDetailPanel` (la fiche : client, les deux états, montants, livraison, paiements,
  historique replié), `BookOrderDetail` (la même fiche en page — l'adresse des notifications),
  `orderUi.jsx` (couleurs, sélecteurs d'état en pastille, « copier le numéro »),
  `BookCatalog` (fiches), `BookMessages`. Routes `/admin/livres/*`, section
  « الكتب » de la barre latérale. Images : `public/images/books/<slug>/`.
- **La liste des commandes (2026-11-24)** :
  - les ÉTATS et les CARTES DE CHIFFRES sont en **français** (owner) ; le reste du panneau en arabe ;
  - colonne « الاتصال » : la pastille EST un sélecteur — l'état se lit et se change dans la liste,
    sans ouvrir la commande ; la ligne est remplacée sans recharger. Colonne « التوصيل » : en LECTURE
    seule depuis le 2026-11-30 — l'état vient du transporteur (§2septies) ;
  - **les filtres (owner, 2026-12-13 — `OrderFilters.jsx`)**, en trois étages dans une carte : (1) la recherche, « مكرّر »
    (les téléphones en double, avec leur nombre `duplicates`) et « فلاتر » (le nombre de listes posées) ; la période en
    un clic — « كل التواريخ / اليوم / أمس / آخر 7 أيام / آخر 30 يومًا » (jours d'Alger) — ou « فترة محدّدة » (deux
    dates) ; (2) le panneau des listes, chacune avec son libellé VISIBLE (le livre, l'appel, le colis, « من يوصله »,
    le paiement, WhatsApp, « نوع الطلب » — seulement celles que la page propose) ; (3) les filtres posés en pastilles qui
    se retirent d'un clic, et « مسح الكل ». Les filtres vivent dans l'ADRESSE (`?callStatus=…&from=…&duplicates=1`) :
    une page rechargée ou un lien envoyé les garde ; une valeur que la page ne propose pas est ignorée (`readFilters`).
    La recherche reste locale. Une ligne dont le téléphone revient ailleurs porte « مكرّر ×n » sous le numéro ; un clic
    cherche ce numéro. Le sélecteur de période du bouton « تنزيل CSV » reste le sien (il ignore les filtres, §2undecies) ;
  - **« حذف الطلب » en tête de la fiche (owner, 2026-12-13)**, pour toute commande ; désactivé (motif écrit) quand le
    colis est chez le transporteur. L'avertissement dit QUELLE commande (numéro, client, téléphone, total, états), que
    rien ne la ramène, ce qui part avec elle (les chiffres, les paiements saisis, l'historique ; le colis reste chez le
    transporteur), et conseille « Annulée » quand le client s'est rétracté ;
  - plus de colonne « الدفع » (le filtre reste ; l'état du paiement est dans la fiche) ;
    la colonne et le filtre « الكتاب » n'apparaissent que s'il y a plus d'un livre ;
  - « الأعمدة » : une case par colonne, choix gardé sur l'appareil
    (`admin_book_orders_hidden_columns`) ;
  - le numéro de téléphone a un bouton « نسخ الرقم » (liste et fiche), la fiche un bouton « اتصال » ;
  - un clic sur une ligne ouvre la fiche dans une **fenêtre** (`Modal`), avec « فتح في صفحة » ;
  - **trois pages, UNE liste** — `<AdminBookOrders view="active|ended|incomplete" />`, la portée
    `scope` (et le genre `kind`) de l'API : « طلبات الكتب » `/admin/livres/commandes` (en cours, avec
    les chiffres), « المنتهية » `/admin/livres/terminees` (livrées, retournées, annulées ; elle seule porte la
    carte « رسالة واتساب » et, par ligne, le bouton et l'état WhatsApp — §6octies) et « الطلبات
    غير المكتملة » `/admin/livres/incompletes` (les SEULES lignes incomplètes, en cours ou terminées :
    `scope=all` + `kind=incomplete` fixé — même tableau, mêmes options). Entrées de la section « الكتب »
    (`adminNavigation.js`), ouvertes au gestionnaire. Chaque page n'offre que les filtres d'état qui
    peuvent y exister (en cours : pas « Annulée », ni « Livrée » / « Retour »). Une ligne dont l'état
    change de page quitte la liste sur place (`orderScope.js`, même règle que `BookOrder::isEnded`) —
    rien n'est supprimé. **Une page par fin (owner, 2026-12-05)** — « المسلَّمة » `/admin/livres/livrees`,
    « الملغاة » `/admin/livres/annulees`, « المرتجعة » `/admin/livres/retours` : la même liste, portée `ended`, avec un
    filtre FIXE (`VIEWS[*].fixed` : colis `delivered`, appel `cancelled`, colis `returned`) que la page ne propose pas ;
    une ligne qui n'y répond plus la quitte (`orderScope.js › matchesFixed`). « المسلَّمة » porte, comme « المنتهية »
    (qui reste), le message WhatsApp ; « الملغاة » porte « استرجاع » sur chaque ligne (§2nonies). Les adresses
    `livrees` et `retours` redirigeaient vers les terminées depuis le 2026-11-24 ; elles sont maintenant ces pages ;
  - **les lignes incomplètes DANS la liste aussi (2026-11-29)** — en plus de leur page, elles sont
    mêlées aux autres dans « طلبات الكتب » et « المنتهية » ; une ligne qui devient une commande quitte
    d'elle-même la page des incomplètes et reste dans « طلبات الكتب ». Partout : mêmes colonnes et mêmes sélecteurs d'appel et de colis, une pastille « غير مكتمل » sous le numéro,
    « — » pour ce qui manque, un filtre « نوع الطلب » sur les deux premières pages (« غير المكتملة فقط (n) » — n = `incompleteOrders`
    des chiffres — / « المكتملة فقط »), une corbeille sur la ligne (suppression définitive, une
    confirmation). Expédier une ligne à qui il manque nom, wilaya ou commune est refusé à l'écran
    (« لا يُشحن طرد قبل إكمال الاسم والولاية والبلدية. ») et par le serveur. La fiche est la même que
    pour une commande (paiements compris) plus la carte « إتمام الطلب » (`CustomerEditCard.jsx`), ouverte ; elle dit ce qui
    manque, ou que la sauvegarde en fera une commande. **Sur une commande : un bouton « تعديل » DANS la carte du
    client**, qui ouvre la feuille « تعديل معلومات الزبون » ;
  - **le formulaire du client est TÉLÉPHONE D'ABORD (owner, 2026-12-02 : « easy and mobile first »)** — le même pour
    la carte et la feuille : une colonne sous `sm` (deux au-delà), champs de 50 px et texte de 16 px (iOS ne zoome
    pas), clavier téléphonique pour le numéro, **wilaya et commune par les listes à chercher du formulaire public**
    (`SearchSelect` : numéro ou nom, listes du transporteur — §2octies ; changer de wilaya fait rechoisir la
    commune et le bureau ; une valeur déjà enregistrée hors de la liste, comme la commune arabe d'une commande
    ancienne, reste choisie ; au mode « bureau », le choix du bureau du retrait avec son adresse et son lien de
    carte), quantité au pouce (− / +, 1–10), l'erreur
    en arabe SOUS son champ avant d'enregistrer, et « سعر التوصيل الجديد » / « المجموع الجديد » dès que la wilaya ou
    la quantité change. Sous `sm` la feuille est PLEIN ÉCRAN, en-tête et « حفظ التعديلات » fixes
    (`components/admin/ui/Modal.jsx › sheet`, réutilisable : un formulaire d'administration rempli au pouce) ; à
    partir de `sm`, une boîte de dialogue. Les règles (ce qu'une commande ne peut pas perdre, ce qui part dans le
    PATCH : seulement les champs changés ; une ligne incomplète envoie tout) sont dans `customerEdit.js`, testé.
    Deux boîtes empilées (fiche ouverte depuis la liste, puis la feuille) : Échap ne ferme que celle du dessus.
    Regardé et joué à 390 × 800 et 1366 × 768 avec une API simulée ; pas essayé sur un vrai téléphone ;
  - cartes de chiffres : « Livres attendus (hors livraison) » (et « Livrés : … » en détail) à côté
    de « CA attendu » ; « Incomplètes (non envoyées) » compte les lignes incomplètes à part.
- **Le tableau de bord de la librairie sur TÉLÉPHONE (2026-11-30, owner : « very responsive,
  specially طلبات الكتب »)** — sous `md`, un tableau devient des CARTES (`DataTable` : `renderCard(row)`
  pour une carte dessinée par la page, `stackOnMobile` pour la carte générique « libellé : valeur » ;
  sans ces props un tableau ne change pas — les autres écrans d'administration n'y sont pas passés) :
  - « طلبات الكتب » / « المنتهية » / « غير المكتملة » : une carte par commande — numéro et date, nom,
    téléphone (copier) et un grand bouton « اتصال », wilaya et mode, quantité × total, le sélecteur
    de l'appel, l'état du colis et la ligne du transporteur ; un toucher ouvre la fiche. Les 13 cartes de chiffres
    sont REPLIÉES derrière une ligne (« Nouvelles n · Confirmées n · Expédiées n ») : les commandes sont
    au premier écran. « الأعمدة » n'apparaît que pour le tableau ;
  - « الكتب », « الرسائل », « مسؤولو المبيعات » : la carte générique.
  Regardé à 390 × 800 avec une API simulée (liste, fiche, envoi au transporteur, messages) : aucun
  défilement horizontal. Pas essayé sur un vrai téléphone.
- Lien « الكتب » dans la navigation visiteur (`data/navigation.js`).
- **Chargement sans cascade (2026-10-17)** : `features/books/bookCache.js` (importé par `App.jsx`,
  ne dépend que d'`apiClient`) lance `/books` ou `/books/:slug` DANS le `lazy()` de la route — les
  données partent avec le lot de la page, pas après lui. Une carte de la liste précharge la fiche et le
  lot `BookDetailPage` au survol / focus (`prefetchBookPage`). Une réponse reçue est rendue tout de suite
  au retour (`peekBook`, `peekBooks`), gardée 5 min puis redemandée en arrière-plan. Les pages publiques
  lisent `bookCache` ; `bookService.js` garde les écritures (commande, message) et l'admin.
- **Conversion, téléphone d'abord (2026-10-17)** — le lien arrive par WhatsApp : la page d'achat
  est la SEULE surface de la plateforme conçue aussi pour le téléphone (le reste : tablette et
  ordinateur). `BookHero` : sur téléphone l'image compacte d'abord, puis titre, prix « للنسخة »,
  bouton pleine largeur et trois garanties vérifiées (`S.detail.trust` : sans paiement en ligne,
  appel de confirmation, 58 wilayas) — résumé et auteur APRÈS (`order-last`), pour que l'achat
  tienne au-dessus du pli. `StickyOrderBar` (< lg) : prix + « اطلب نسختك » collés en bas dès que
  le bouton du haut sort de la vue, effacés quand le formulaire est à l'écran. Étapes SMART en
  cartes compactes, galerie en carrousel glissé au pouce, espacements resserrés.
- **Page d'atterrissage des publicités Facebook (2026-11-13)** — l'ordre de la page suit les
  questions du visiteur venu d'une pub (téléphone, quelques secondes pour décider) :
  - premier écran (`BookHero`) : livre en GRAND (190 px sur téléphone), badge, **`content.hook`**
    (le PROBLÈME du visiteur, avant le nom du produit ; le titre reste le `h1`), titre, prix,
    **UN seul bouton** « اطلب نسختك / الدفع عند الاستلام » (« اطرح سؤالًا » retiré du premier
    écran), trois garanties (sur téléphone : UNE ligne de mots courts, `S.detail.trustShort`).
    **Peu de texte** (owner, 2026-11-13) : avec une accroche, le titre est `sr-only` sur
    téléphone (la couverture le montre), et `hookSub` REMPLACE le sous-titre et le résumé (qui
    le répétaient) à toutes les tailles ; l'auteur reste dès `md`. Mesuré : le bouton est
    au-dessus du pli à 390×700 (540 px), 1024×768 et 1366×768 (665 px) ;
  - puis : pages INTÉRIEURES (galerie réordonnée, agrandies au toucher — « صفحات حقيقية ») →
    « ماذا ستجد داخل الكتاب؟ » (`stats`) → **« هل هذا الكتاب لك؟ »** (`content.forWho.yes / no`,
    dire aussi pour qui ce n'est PAS) → **« من كتب هذا الكتاب؟ »** (`content.authorBio` : photo ronde
    `author.webp` — recadrée avec la tour Eiffel, migration `2026_11_13_000003` + seeder — et trois
    lignes de références fournies par l'auteur ; jamais de titre inventé) → points forts → étapes SMART terminées par un bouton →
    commande → FAQ → réseaux → contact **replié** (ouvert d'office sur `#contact`) ;
  - clés `hook`, `hookSub`, `forWho` facultatives (une fiche sans elles garde l'ancien premier
    écran), éditables dans « الكتب » ; posées pour `smart-protocol` par la migration
    `2026_11_13_000002` (qui corrige aussi la réponse « كيف أدفع؟ ») et par `BookSeeder` ;
  - jamais d'urgence ou de preuve inventée (compteurs, « stock limité », avis) : la preuve
    sociale attend de VRAIS avis du propriétaire.
- **LE FORMULAIRE EN HAUT, et l'ordre d'une page de vente (owner, 2026-12-02) — REMPLACE l'ordre des deux puces
  ci-dessus.** Mesure du jour : 298 pages chargées depuis les annonces, 27 numéros de téléphone laissés ; le formulaire
  était tout en bas de la page.
  - **La fiche sur téléphone, 2026-12-03 (owner et son mentor ; maquette `docs/experiments/book-landing-proposal-2026-12-03/`,
    inspirée d'une page de vente algérienne lue à 473 px). CE QUI SUIT PRIME sur les descriptions plus anciennes du
    premier écran, des tailles et de la galerie ; l'ORDRE des idées de la page ne change pas.**
    - **Le livre en grand** : `BookHero` réserve `h-[min(108vw,440px)]` (390 px à 360 px de large, contre 100 px
      avant), le prix sur une pastille ronde posée sur le livre, puis titre (17 px), sous-titre, deux chiffres de la
      fiche, LE bouton de commande (`#book-hero-cta`) et les trois garanties. Le formulaire commence à ~640 px : il
      n'est plus dans le premier écran d'un téléphone, c'est voulu (« even if the form goes to the bottom »). Le
      problème (`hook`) et la solution (`hookSub`) restent sous le formulaire. Dès `md`, rien ne change de place.
    - **Les tailles** (« the font size across all the page is still big ») : sur téléphone, titres de section 17 px
      (24 avant), titres de carte 15 px, texte courant 13,5 px (16 avant), petits textes 11,5–12,5 px, chiffres 21 px
      (30 avant) ; les champs font 46 px. **Le texte TAPÉ dans un champ reste à 16 px** : en dessous, Safari sur
      iPhone zoome la page au toucher du champ. Les tailles `sm:` et plus sont celles d'avant.
    - **LE bouton de commande** : UNE classe, `.book-cta` (`index.css`, `@layer components`), pour le bouton du premier
      écran, « أرسل الطلب », ceux des sections et la barre collée (`.book-cta-compact`) ; son contenu est
      `OrderCtaLabel` (exporté par `BookHero.jsx`, pur). Orange → rouge, un disque BLEU qui porte le panier, un halo
      bleu qui bat, un reflet qui passe. **Il vit du chargement jusqu'à la commande** : `OrderForm` pose
      `data-book-ordered` sur `<html>` tant que l'écran de succès est affiché, et les boutons comme le livre
      (`.book-float`) se reposent. Seuls `transform`, `box-shadow` et un pseudo-élément sont animés (aucune mise en
      page) ; rien ne bouge sous `prefers-reduced-motion`. C'est un écart VOULU à WCAG 2.2.2 (mouvement de plus de
      5 s), demandé par l'owner. « أرسل الطلب » dit sous lui ce qui sera payé, frais compris
      (`S.order.submitHint`), ou « الدفع عند الاستلام » tant que le frais est inconnu.
    - **Les pages du livre l'une sous l'autre** (« the images of the book could be vertical not horizontal ») : plus de
      carrousel ; sur téléphone chaque page prend toute la largeur, à sa hauteur naturelle, sous sa légende
      `content.galleryCaptions[src]` (facultative, une chaîne par image). L'image du premier écran
      (`content.heroImage`) et la couverture (`coverImage`) ne sont pas répétées dans la galerie. La section finit sur
      un bouton de commande. Migration `2026_12_03_000011` (fiche `smart-protocol`) : la page du protocole remise À
      L'ENDROIT (`protocol.webp` remplace `prtocole.webp`, qui était couchée dans un cadre portrait), les pages dans
      l'ordre du livre, les cinq légendes. `prtocole.webp` reste dans `public/` le temps qu'aucune page en cache ne
      le demande plus.
    - **Vitesse — la page doit s'afficher en moins de 1,2 s (owner, 2026-12-03).** Mesuré le 2026-12-03 sur le build
      servi en local, téléphone 360 × 740, réseau 4G simulé (9 Mbit/s, 60 ms) et processeur ralenti 4× : premier
      affichage 400 ms, plus grand élément (le livre) 444 ms, `load` 1098 ms, CLS 0,007. NON mesuré sur le serveur
      de production ni sur un vrai téléphone. Ce qui tient ce chiffre et ne doit pas se perdre : le premier écran
      rendu au build (§6bis), l'image du livre préchargée, la hauteur du livre et celle du formulaire RÉSERVÉES
      (boîte de 790 px au build — à remesurer si le formulaire change), les pages de la galerie en `loading="lazy"`,
      aucune bibliothèque ajoutée.
  - **Premier écran (`BookHero`)**, sur téléphone dans cet ordre : le livre et son nom (ci-dessous), **le formulaire**
    (`#order`, prop `order` de `BookHero`), **le bouton WhatsApp** juste sous lui, puis le texte qui était au-dessus :
    badge, `content.hook` (le problème), `hookSub` (la solution, juste après le problème — plus de `order-last`), prix,
    un bouton « اطلب نسختك » qui REMONTE au formulaire, les trois garanties. Dès `md` : image + texte d'un côté, le
    formulaire de l'autre, sur le même écran (le bouton du texte est alors caché).
  - `BookHero` reste PUR (il est rendu au build, §6bis) : le build n'a pas de formulaire et pose à sa place une boîte de
    la même hauteur (867 px, 917 px dès `md` — la hauteur MESURÉE du formulaire ; à revoir si le formulaire change de
    hauteur), pour que le texte ne saute pas quand React arrive.
  - **Le formulaire** (`OrderForm`) : **le numéro de téléphone est son PREMIER champ**, le nom ensuite (un visiteur qui
    s'arrête après le téléphone laisse une commande incomplète à rappeler, §2quater) ; son en-tête s'affiche à toutes
    les tailles — l'ancienne section « Commande » du bas
    de page, son titre et ses trois étapes longues (`S.detail.steps`) sont supprimés.
  - **Le téléphone accepté** (`orderValidation.js › normalizePhone`, même règle que `BookStoreController::PHONE` /
    `normalizePhone`) : un mobile algérien sous toutes les formes qu'un client tape — « 0555 12 34 56 », « 555123456 »,
    chiffres arabes, « +213… », « 00213… », et depuis le 2026-12-02 **« 213… » sans le plus**, **« +213 0555… »** et
    **« +213 (0) 555… »** (le 0 gardé après l'indicatif), qui étaient refusés. Le numéro GARDÉ est toujours « 0 » + neuf
    chiffres (le serveur le normalise lui aussi : avant, il ne retirait que les séparateurs).
  - **La commande par WhatsApp** : `content.whatsapp` = le numéro (mobile algérien, n'importe laquelle des formes
    ci-dessus). **Il a SON champ dans la fiche du livre de « الكتب »** (`BookCatalog.jsx`, « رقم واتساب لاستقبال
    الطلبات » — owner, 2026-12-02 : « editable from the admin panel ») : hors du JSON du contenu, refusé s'il n'est pas
    un mobile algérien, gardé « 0 » + neuf chiffres, vide = pas de bouton. Présent : un bouton « أو اطلب عبر واتساب » sous le formulaire ouvre
    `https://wa.me/213…` avec le message déjà écrit (« السلام عليكم، أريد طلب كتاب «titre». ») ;
    `pageSteps.js › whatsappOrderLink`. Absent ou invalide : pas de bouton. **État au 2026-12-02 : aucun numéro n'est
    posé sur `smart-protocol` — le bouton n'apparaît pas tant que l'owner ne l'a pas écrit.** Une commande prise par
    WhatsApp n'entre pas toute seule dans « طلبات الكتب » : elle se saisit à la main.
  - **L'allure du premier écran et du formulaire — d'après la maquette de l'owner (2026-12-02 : « inspire from this one
    and enhance the design so the conversion will increase »).**
    - En haut, **le livre et son nom côte à côte** : le titre (`h1`), le sous-titre, et un ou deux chiffres VRAIS de la
      fiche (`content.stats` : un sur téléphone, deux dès `sm`) à droite, l'image à gauche (100 px sur téléphone). Le
      bloc de texte sous le formulaire ne répète plus le titre ni le sous-titre.
    - **Le formulaire** : un en-tête en deux moitiés bord à bord comme deux onglets (« نموذج الطلب » souligné de bleu /
      « الدفع عند الاستلام » et son bouclier vert) ; **téléphone puis nom, chacun sur TOUTE la largeur**, avec son
      icône bleue (côte à côte comme sur la maquette, un numéro de dix chiffres et un nom complet étaient COUPÉS dans
      leur champ — owner, 2026-12-03, vu sur la page en ligne ; mesuré depuis : « +213 0552 18 89 23 » entier à 320,
      360, 800 et 1366 px de large) ; wilaya et commune ; le mode de livraison en **deux cartes à bouton radio** qui disent chacune son
      frais (après la wilaya, qui fixe les frais) ; un bandeau bleu clair « عدد النسخ | filet | المجموع عند الاستلام » ;
      le bouton « أرسل الطلب » avec un panier et une flèche ; **trois garanties sous le bouton** (`S.detail.trustShort`).
      Les trois étapes de l'en-tête (`stepsShort`) et la note d'appel (`callNote`) sont supprimées : les garanties les
      disent.
    - **Ce que la maquette montrait et qui n'est PAS repris, exprès** : la note « 4.8 ★ » (aucun avis réel n'existe —
      règle ci-dessus : jamais de preuve inventée) et le choix « ادفع عبر البطاقة » (il n'y a aucun paiement en ligne).
    - **Des tailles de texte retenues** (owner, 2026-12-02 : « reduce the font size of the text so it does not appear
      full ») : sur téléphone le titre est à 16 px, le sous-titre à 12 px, l'accroche à 20 px, le prix à 24 px ; dès
      `sm`, titre et accroche à 24 px (30 px dès `lg`). Rien sous 12 px.
    - **« مكتب التوصيل » est le mode PAR DÉFAUT d'un formulaire neuf** (owner, 2026-12-02 : « the default input must be
      the desk not the home ») et sa carte vient en premier (`FORM_MODES`) ; une wilaya sans bureau retombe sur le
      domicile (`resolveMode`), un brouillon repris garde son mode. **Conséquence mesurée** : au bureau, le choix du
      bureau est obligatoire et sa liste s'ouvre d'office (Alger, présélectionnée : 14 bureaux) — à 360×740 le bas du
      bouton « أرسل الطلب » est SOUS le premier écran (formulaire de 867 px depuis le 2026-12-03) ; à 1366×768 aussi (917 px). Avec le
      domicile choisi, le bas du bouton était à 698 px à 360×740 et à 646 px à 1366×768 (mesure du 2026-12-02, NON refaite
      après le changement du 2026-12-03 ci-dessous).
    - **Le formulaire plus haut, ses champs plus espacés (owner, 2026-12-03)** : sur téléphone l'image du haut passe
      de 132 à 100 px (26 % de la largeur) et le sous-titre du livre perd « — مرجعك لبكالوريا الرياضيات » (migration
      `2026_12_03_000002`, seulement si le sous-titre est encore celui d'origine) : à 360×740 le formulaire commence à
      201 px. Entre deux champs, 12 px au lieu de 8 sur téléphone (`gap-3`), 14 px avant le total et avant le bouton.
      Le chiffre « تمرين تدريبي » de `content.stats` est « +40 » (migration `2026_12_03_000001`). `SearchSelect` (wilaya, commune) a pris le même fond et le même arrondi — il
      sert aussi la fiche client de l'administration (`CustomerEditCard`).
  - **La suite de la page** (structure donnée par l'owner : problème → solution → bénéfices → mode d'emploi → contenu →
    preuve → FAQ) : « هل هذا الكتاب لك؟ » (`forWho`) → « لماذا هذا الكتاب؟ » (`highlights`) → étapes SMART (terminées
    par un bouton) → « ماذا ستجد داخل الكتاب؟ » (`stats`) → pages intérieures (galerie) → **avis de lecteurs** →
    l'auteur → FAQ → réseaux → contact replié.
  - **Avis de lecteurs** : `content.testimonials = [{ text, name, role? }]` → section « ماذا قال من قرأه؟ » ; elle
    n'existe que si la fiche en porte. **Aucun avis n'est posé** (owner : « will be integrated later ») ; la règle
    ci-dessus tient : de VRAIS avis seulement.
  - **Les pas du visiteur** (`pageSteps.js`, §6septies) : `view`, `form_seen`, `form_touched`, `cta`, `whatsapp` —
    chacun part une fois par visite et par livre.
- **Meta Pixel (2026-11-13)** — `features/books/metaPixel.js`, ID `29440028942323985`. Chargé
  UNIQUEMENT par `BookDetailPage` / `OrderForm` (lot paresseux de la fiche) : jamais dans l'espace
  élève, l'espace parent ni l'administration (promesse « jardin clos » faite aux parents,
  `PARENT_SPACE.md`) ; ne pas l'importer ailleurs. Événements : `PageView` + `ViewContent` (arrivée
  sur la fiche), `InitiateCheckout` (premier champ touché, une fois), `Lead` (commande envoyée) et,
  depuis le 2026-11-25, `Purchase` (`trackPurchase`, au moment où l'écran « تم استلام طلبك »
  s'affiche : la commande reste sur la même page, pas d'URL de remerciement). `Purchase` : valeur =
  total à payer à la réception (livre + livraison, sinon prix des exemplaires), `DZD`, et
  `eventID` = numéro de commande (déduplication si le serveur envoie le même événement). Il
  mesure « commande acceptée » : annulations et retours ne sont pas renvoyés à Meta. Valeur en `DZD`.
  AUCUNE donnée personnelle envoyée (ni nom, ni téléphone, ni commune). Rien n'est envoyé depuis
  `localhost`, sauf avec `?pixel=1` (test). La politique de confidentialité (§4) le dit.
  En développement, React.StrictMode rejoue les effets : `PageView` y apparaît deux fois, pas en
  production.
  Domaine vérifié chez Meta par `<meta name="facebook-domain-verification">` dans `apps/web/index.html`
  (HTML statique : le robot de Meta n'exécute pas React ; reprise par les pages de partage du build).
  Vérifié en production le 2026-11-13 : `PageView` et `ViewContent` reçus par le Pixel.
  **`PageView` part du HTML de la fiche, pas de React (2026-12-02).** Meta signalait « 32 % des clics ne chargent pas
  la page ». Mesuré sur 14 jours : 333 clics, 230 « vues de page de destination » (69 %), mais 256 `ViewContent`
  (77 %) — et le pixel ne partait qu'après le lot d'entrée (199 Ko compressés), le lot de la fiche, le montage de React
  puis le téléchargement de `fbevents.js` (99 Ko), alors que la fiche est à l'écran vers 1 s : tout visiteur reparti
  entre les deux était compté « page non chargée ». Le build écrit donc en TÊTE du `<head>` de la page de chaque livre
  (`vite-plugin-share-pages.js › withEarlyPixel`, texte du script : `metaPixel.js › earlyPageViewScript`) un script qui
  charge le pixel et envoie `PageView` au premier octet, et pose `window.__SA_PIXEL_PAGEVIEW__ = <slug>` ;
  `BookDetailPage` passe par `trackPageView(slug)`, qui ne renvoie pas ce `PageView` (drapeau consommé : un retour sur
  la fiche par la navigation interne en envoie un nouveau). `ViewContent` reste envoyé par React, avec le prix relu à
  l'API. Même règle pour `localhost`. **Seules les pages `/books/<slug>` portent ce script** — ni `/books`, ni
  `index.html` (testé) : la promesse « jardin clos » est inchangée. Un écart de 15 à 25 % reste normal sur mobile
  (clics accidentels, navigateur intégré fermé aussitôt) ; le placement Audience Network (17 % des clics, la moitié
  seulement chargeait la page) est à exclure dans les ensembles de publicités.
- **Formulaire de commande (refonte du 2026-11-13, après un relevé de 7 pages COD algériennes
  + 2 internationales et un conseil à 5 voix)** — `OrderForm.jsx` :
  - **le formulaire ENTIER tient sur un écran de téléphone, sans défiler (2026-11-26)** : mesuré
    à 360 × 600 (en-tête du site compris), formulaire vide 513 px, rempli 517 px (avant la ligne de la
    commande incomplète du 2026-11-28 : + 16 px sous le bouton, voir plus bas), du haut de la
    carte au lien « + ملاحظة أو بريد » ; « اطلب الآن » (`#order`, `scroll-mt-[66px]`) l'amène en
    entier, bouton compris. Comment : sous `sm`, la section cache son titre et ses trois cartes
    d'étapes — la carte du formulaire porte une ligne « نموذج الطلب » + pastille « الدفع عند
    الاستلام » et une ligne d'étapes courtes (`S.detail.stepsShort`) ; chaque libellé est DANS
    son champ (petit, en haut — `lbl` d'`OrderForm`, et `SearchSelect` écrit son `label` dans le
    déclencheur), champs de 50 px ; wilaya et commune côte à côte ; le mode de livraison est un
    sélecteur à deux segments d'une ligne ; quantité et total partagent UNE ligne au-dessus du
    bouton. Un message d'erreur ajoute une ligne (≈ 24 px) : le bouton reste visible. Ordinateur
    et tablette gardent le titre et les trois cartes au-dessus du formulaire ;
  - champs : nom → téléphone → wilaya → commune → **mode de livraison** → nombre de copies ; courriel et note repliés
    derrière le lien « + ملاحظة أو بريد » de la dernière ligne ; **plus d'adresse** (la dernière ligne :
    « نتصل بك لتأكيد الطلب والعنوان ») ;
  - **wilaya, commune, bureau : les listes DU TRANSPORTEUR, en français (owner, 2026-12-02 — §2octies)** ; plus
    aucune liste dans le code (`dzCommunes.json`, son script et la recherche d'une wilaya par une commune ont
    disparu). Les règles pures sont dans `features/books/places.js` (testé) :
    - **Alger (16) est choisie d'avance dans un formulaire NEUF** (owner, 2026-12-02 : « most orders came from there » ;
      `DEFAULT_WILAYA_ID` dans `OrderForm.jsx`) : le client la change comme avant, un brouillon repris garde la
      sienne, la commune reste à choisir.
    - **wilaya** : `SearchSelect.jsx`, numérotée (« 16 Alger »), de `GET /books/wilayas`, cherchée par numéro
      (16, ١٦) ou par nom (`dzSearch.js`, accents ignorés) ;
    - **commune** : inactive tant qu'aucune wilaya n'est choisie, puis les communes de CETTE wilaya
      (`GET /books/wilayas/{id}/places`, gardées en mémoire pour la visite ; une réponse vide n'est pas gardée).
      À domicile, une commune que le transporteur ne livre pas est grisée, avec son motif. Si la liste revient
      vide (transporteur injoignable à la toute première lecture), le champ devient un champ à taper : une panne
      ne bloque pas la commande ;
    - **mode** : un mode que le transporteur ne sert pas dans la wilaya est grisé « غير متوفر » (l'autre est pris) ;
      aucun mode servi (wilayas 50 et 54) → `deliveryMode: null`, « التوصيل يُحدَّد بالهاتف » ;
    - **bureau du retrait — OBLIGATOIRE au mode « bureau »** : la liste des bureaux de la wilaya, en vrais boutons
      radio dans un cadre de 232 px qui défile DANS le formulaire (Alger en a 14) — le NOM en gras, l'ADRESSE et la
      commune, et le lien « عرض على الخريطة » (nouvel onglet ; posé à côté du libellé, il ne coche rien). Les
      bureaux de la commune du client d'abord ; le SEUL bureau d'une wilaya est coché d'office ; sans bureau,
      l'erreur « اختر مكتب الاستلام من القائمة » sous la liste (et le 422 `stopdeskCode` du serveur au même
      endroit). L'écran de succès rappelle le bureau choisi ;
    - un brouillon de l'ancien formulaire resté en `sessionStorage` (un libellé `wilaya`) est nettoyé à la lecture
      (`orderDraft.js › restoreForm`) ;
  - `SearchSelect` : plein écran rendu dans `<body>` sous 640 px (la barre du site ne le couvre
    pas), menu sous le champ au-delà ; ↑ ↓ Entrée Échap ; le « retour » d'Android FERME la liste
    (entrée d'historique sur la même URL) — une liste qui s'ouvre attend le `history.back()` de
    la précédente ;
  - téléphone : gabarit « 05 / 06 / 07 … » (jamais un vrai numéro), `type=tel`, chiffres
    arabo-hindis / +213 / 00213 ramenés à « 0XXXXXXXXX » (`orderValidation.js`, même règle que
    `BookStoreController::PHONE`) ;
  - nombre de copies : − / + ET saisie directe (chiffres arabes ou latins), borné à 1–10 ;
  - erreurs : message arabe sous CHAQUE champ (au départ du champ, puis à l'envoi, focus sur le
    premier) ; un 422 du serveur revient sous le champ concerné (`error.fields`) ;
  - brouillon gardé en `sessionStorage` (rechargement, navigateur intégré de WhatsApp), effacé
    après une commande ;
  - **commande incomplète (2026-11-28, §2quater)** : un jeton (`orderDraft.js › newDraftToken`,
    `crypto.randomUUID` ou repli) est gardé AVEC ce brouillon, renouvelé après une commande et envoyé
    comme `draftToken` à l'envoi réel. Dès que le téléphone est valide (`orderValidation.js`), le
    formulaire part au serveur (`sendBookOrderDraft`, `orderDraft.js › draftPayload`) ~1,5 s après la
    dernière modification et une fois sur `pagehide` / `visibilitychange → hidden`
    (`fetch(…, { keepalive: true })`) ; jamais deux fois le même contenu, jamais pendant ni après
    l'envoi réel, jamais avec le pot de miel rempli ; un échec est silencieux. Une ligne discrète
    « نحفظ ما تكتبه هنا لنتّصل بك إن لم يكتمل طلبك. » est posée SOUS « نتصل بك لتأكيد الطلب والعنوان »,
    à côté du lien « + ملاحظة أو بريد ». Mesuré le 2026-11-28 (formulaire vide, données simulées) : la
    phrase passe sur deux lignes, la carte grandit de 16 px EN DESSOUS du bouton (513 → 529 px) ; le
    bouton « أرسل الطلب » ne bouge pas (bas à 537 px). À 390 × 700 tout le formulaire reste à l'écran
    (bas de carte à 602 px) ; à 360 × 600, la fin de cette petite ligne passe sous le pli (≈ 6 px), le
    bouton restant visible ;
  - **mode de livraison (2026-11-22 ; segments le 2026-11-26)** : deux segments radio sur une
    ligne, « إلى المنزل » (présélectionné) et « مكتب التوصيل », chacun avec SON prix dès la
    wilaya choisie (`delivery.js` : `deliveryFeeFor`, `orderTotal` — affichage seul, le serveur
    recalcule) ; les deux prix côte à côte disent lequel coûte moins (plus de « أقلّ تكلفة ») ;
  - quantité et total sur une ligne juste AU-DESSUS du bouton « أرسل الطلب » : **« المجموع عند
    الاستلام » (frais compris)** avec son détail en petit (« 2 × 1000 + 300 ») ; sans wilaya,
    « المجموع دون التوصيل » et « + التوصيل حسب الولاية » ; pour une wilaya sans tarif, « + التوصيل
    يُحدَّد بالهاتف » — jamais un total qui tait un frais connu. L'écran de
    succès redit le montant à payer à la réception. La valeur du `Lead` reste celle du
    livre, sans la livraison (celle de `Purchase` inclut la livraison) ;
  - **le bouton vit du chargement de la page jusqu'à la commande** (`.book-cta`, depuis le 2026-12-03 — voir
    « La fiche sur téléphone, 2026-12-03 » plus haut) ; les 3 battements de `animate-cta-ready` (2026-11-13) et leur
    animation Tailwind sont supprimés. Jamais sous `prefers-reduced-motion` ;
  - garanties : « التوصيل إلى كل ولايات الوطن » (et non « 58 ») ; le paiement à la réception est
    la pastille verte de l'en-tête du formulaire (téléphone) et la troisième carte d'étape (ordinateur).
- **Aucun saut de mise en page** : squelettes à la forme des cartes / de la présentation pendant le
  chargement ; l'image de présentation est dans une boîte de hauteur fixe (`h-[420px] lg:h-[540px]`,
  `fetchpriority="high"`). CLS de la fiche mesuré 0,44 avant ce changement.

## 5. Premier livre et mise en service

`php artisan db:seed --class=BookSeeder` crée `smart-protocol` (idempotent,
n'écrase jamais une fiche existante ; aussi appelé par `DatabaseSeeder`).

## 6. Non implémenté / à venir

- Frais de livraison : fait le 2026-11-22 (§2bis), lus chez le transporteur depuis le 2026-12-02 (§2octies).
  Restent : les wilayas 50 et 54, qu'il ne sert pas (frais fixé à l'appel) ; la FAQ « كيف أدفع؟ »
  de la fiche `smart-protocol` (contenu en base) dit encore « وإخبارك بتكلفة التوصيل ».
- Les 69 wilayas du découpage de 2025 : la librairie suit la liste du transporteur (58 le 2026-12-02) ;
  la recherche d'une wilaya par le nom d'une de ses communes a disparu avec la liste figée (2026-12-02).
- Mesure complète de l'entonnoir (vue → début → envoi → confirmée → livrée) : le Pixel couvre les
  trois premières étapes ; « confirmée » et « livrée » restent dans l'admin des commandes. API de
  conversions (côté serveur) non faite.
- Paiement en ligne : volontairement absent.
- Stock, export CSV des commandes, notification (e-mail/WhatsApp) à la
  réception d'une commande.

## 6bis. Aperçu de partage (WhatsApp / Facebook / Telegram)

Les robots de partage lisent le HTML sans exécuter React. Le build écrit donc,
pour chaque entrée de `apps/web/src/features/books/shareCards.json`, un fichier
`dist/share/<path>.html` (`share/books.html`, `share/books/smart-protocol.html`) = l'`index.html` du build dont `<title>`, description,
`og:*`, `twitter:*` et `canonical` parlent de CETTE page
(`apps/web/vite-plugin-share-pages.js`, testé par `vite-plugin-share-pages.test.js`), et remplace
le marqueur `# @share-pages` par UNE règle explicite par page
(`RewriteRule ^books/smart-protocol/?$ share/books/smart-protocol.html [L]`, avec ou sans « / » final).
Le plugin ne relit JAMAIS `dist/` comme source (depuis le 2026-10-29) : le modèle est `public/.htaccess`, le résultat
est écrit dans `dist/.htaccess`, et l'`index.html` de base est pris dans le lot du build (`writeBundle`). Un `dist/`
laissé par un autre build — deux builds lancés en même temps dans le même arbre — ne fait plus échouer `npm run build`.
**Aucun dossier ni fichier ne porte le chemin public** : LiteSpeed (Hostinger) redirige tout dossier
existant vers « …/ » AVANT les règles de réécriture et ignore `DirectorySlash` — jusqu'au 2026-10-17,
`dist/books/smart-protocol/index.html` coûtait un 301 avant tout affichage. Le déploiement efface les
restes des anciens builds (`books/`, `books.html` à la racine ; rsync ne supprime rien) et vérifie que
`/books/smart-protocol` répond 200 avec sa page de partage (`deploy.yml`, « Verify the assets and SPA routing »).

**Le premier écran de la fiche est dans le HTML (2026-10-17).** Pour une carte de livre, le
plugin lit le livre à l'API (`VITE_API_URL`, délai 8 s) pendant le build et écrit :
- le composant RÉEL `features/books/BookHero.jsx` rendu par `react-dom/server` (aucune copie à
  maintenir : BookHero doit rester pur — ni hook, ni contexte, ni routeur ; le lien « كل الكتب »
  est une prop `LinkComponent`), dans un calque `#sa-static-shell` posé AU-DESSUS de `#root`
  (avec une barre de navigation réduite) ; l'écran « جارٍ تحميل Smarter Academy » est retiré ;
- `window.__SA_BOOK_SNAPSHOT__` (lu par `bookCache.js` : la fiche React s'affiche sans attendre
  l'API, puis se met à jour — prix compris — si le livre a changé depuis le build) ;
- `<link rel="preload">` de l'image et `<link rel="modulepreload">` du lot `BookDetailPage` et
  de ses imports.
- le Meta Pixel et son `PageView`, en tête du `<head>` (2026-12-02, §4 « Meta Pixel ») — aussi quand l'API n'a pas
  répondu au build.
`BookDetailPage` retire le calque (`removeStaticBookShell`) une fois la vraie fiche montée :
jamais d'écran blanc. **« هذا الكتاب غير موجود » n'apparaît que sur un 404** : un échec de la
relecture (réseau, 429, 500, CORS) laisse la fiche déjà affichée (2026-10-20 — sur
`www.smarter-academy.com`, l'appel à `https://smarter-academy.com/api/v1` était bloqué par le CORS
et remplaçait la fiche par ce message). Depuis, `public/.htaccess` redirige (301) tout `www.` vers
le domaine nu : le site n'a qu'un hôte, celui de `VITE_API_URL`. Si l'API ne répond pas au build, la page reste une simple page de partage
(avertissement dans le log du build). Mesuré (téléphone 390×844 et tablette, 1,6 Mbit/s, 4× CPU) :
contenu visible à ≈ 1,0 s au lieu de 4,8 s, sans écran de chargement. **Un nouveau livre** : une entrée dans `shareCards.json`,
sa carte 1200×630 dans `public/og/` (`python3 scripts/og-book-card.py <couverture>.webp "<titre>"
--eyebrow "…" -o apps/web/public/og/<slug>.png` : la VRAIE couverture + le titre ;
`scripts/og-card.py` reste le gabarit texte seul) et une ligne dans
`public/sitemap.xml`. Le premier livre : `og/smart-protocol.png`.
Limite : titre/description de partage sont figés au build — les modifier dans
l'admin ne change pas l'aperçu avant un nouveau build.

## 6ter. Le gestionnaire de la librairie « مسؤول المبيعات » (2026-11-13)

Un rôle de plus dans la colonne libre `users.role` : **`book_manager`** (`User::ROLE_BOOK_MANAGER`).
Il vend les livres et ne fait RIEN d'autre sur la plateforme.

- **Création : par l'administrateur seul**, jamais par une inscription. Page « مسؤولو المبيعات »
  `/admin/livres/gestionnaires` (section « الكتب », visible de l'administrateur seul) :
  nom, prénom, adresse → un compte `book_manager` à l'adresse vérifiée et un mot de passe
  généré, **montré une fois** (copier puis remettre). Une adresse qui a déjà un compte est
  refusée (`reason: email_taken`) — on ne transforme pas un élève ou un enseignant. La même page
  suspend / réactive (suspendre ferme ses sessions) et réédite le mot de passe (sessions fermées).
  API `can:admin` : `GET|POST /admin/book-managers`, `PATCH …/{id}/status` (`active|suspended`),
  `POST …/{id}/password` (`AdminBookManagerController`). Journal : `book_manager.*`, jamais le mot de passe.
- **Ce qu'il ouvre : la porte `books`** (`Gate::define('books')` = admin ou book_manager) —
  `books`, `book-orders` (dont le fichier CSV « تنزيل CSV », §2undecies), `book-order-payments`, `book-messages`,
  `book-alerts`, `push`, `book-expenses` (§6nonies), `book-ad-costs` (§6duodecies) et son propre compte
  `/admin/account*`. Toute autre route `/admin/*` lui répond 403 (`AdminAuthorizationTest`
  balaie toutes les routes).
- **Frontend :** il se connecte par la page de connexion normale et atterrit sur
  `/admin/livres/commandes`. Le panneau est le même (`AdminLayout`) ; la barre latérale ne
  montre que « الكتب » (الطلبات · الكتب · الرسائل) et « حسابي » (`adminNavSectionsFor(role)` ;
  `roles` sur une section / un lien, absent = administrateur seul). Toute autre adresse
  `/admin/*` le ramène aux commandes (`components/auth/AdminOnlyOutlet.jsx`).
- **Ce qu'il ne lit JAMAIS (2026-12-03, §6decies)** : les ventes personnelles de l'administrateur — ni la page
  « مبيعاتي الخاصة », ni un chiffre qui en dépend (coût, stock, types de vente, période « منذ البداية »).

## 6quater. Notifications du tableau de bord sur le téléphone (Web Push, 2026-11-13)

Chaque événement de la plateforme envoie une notification aux appareils des comptes du tableau
de bord qui l'ont activée — même site fermé. Un événement = un **sujet** (`App\Domain\Push\AdminPush::TOPICS`) :

| Sujet | Déclencheur | Public | Écran verrouillé | Ouvre |
|---|---|---|---|---|
| `book_order` | `BookStoreController::order` | admin + « مسؤول المبيعات » | « طلب جديد · BK-… » — wilaya · copies · montant | la commande |
| `book_message` | `BookStoreController::message` | admin + « مسؤول المبيعات » | le sujet du message | `/admin/livres/messages` |
| `book_incomplete` (2026-12-08) | `books:incomplete-notify` (toutes les 5 min) : une ligne ENCORE incomplète 10 min après sa création (`IncompleteNotifier`) | admin + « مسؤول المبيعات » | « طلب غير مكتمل » — wilaya si connue · copies · « لم يُرسل الزبون النموذج » | sa fiche `/admin/livres/commandes/{id}` |
| `book_returned` (2026-12-08) | un colis qui DEVIENT « Retour » : `AdminBookOrderController::updateStatus` (après la réponse) et la relecture du transporteur `CarrierParcels::apply` | admin + « مسؤول المبيعات » | « طلب مرتجع · A-… » — wilaya · copies · valeur des livres | la commande |
| `book_delivery_fee` (2026-12-02) | `CarrierPlaces::syncWilayas` (un prix du transporteur a changé, §2octies) | admin + « مسؤول المبيعات » | « تغيّر سعر التوصيل » — un seul changement non lu : mode · wilaya · ancien ← nouveau prix ; plusieurs : leur nombre. Même `tag` : remplacée | `/admin/livres/tarifs` |
| `new_student` / `new_teacher` | `AuthController::register`, `GoogleAccountLinker` (inscription Google) | admin | « تلميذ جديد » / « أستاذ جديد » + nombre d'inscriptions du jour (Alger) | la fiche |
| `contact_message` | `ContactController::store` | admin | « رسالة جديدة » | `/admin/systeme/messages` |
| `student_report` (بلاغ) | `ReportService::create` | admin | la catégorie (« خطأ رياضي »…) · code de leçon | le signalement |
| `subscription_request` | `SubscriptionRequestService` | admin | l'offre · sièges | `/admin/offres/demandes` |

- Les comptes créés PAR l'administration (classes d'une école, gestionnaires) ne notifient pas.
- Les inscriptions portent le MÊME `tag` : une seule notification, remplacée et recomptée — une
  vague d'inscriptions ne remplit pas l'écran.
- **Écran verrouillé** : jamais le nom, le téléphone, l'adresse ou le texte d'un message (des
  élèves mineurs y figurent) — vérifié par `AdminPushTest`.
- **Envoi après la réponse** (`AdminPush::later()` → `dispatch(...)->afterResponse()`, exécuté dans le
  même processus PHP après l'envoi de la réponse — `litespeed_finish_request` sur l'hébergeur) : une
  inscription, une commande ou un signalement ne dépend jamais de l'envoi. Depuis le 2026-11-29 une
  panne est JOURNALISÉE (`webpush.later_failed`, `webpush.failed` avec l'hôte du service, `webpush.error`)
  — avant, une exception du calcul du message était avalée sans trace. Un appareil expiré (404/410) est
  supprimé ; une autre erreur (panne passagère du service) le garde et se journalise ; rien n'est réessayé.
- **Durée de garde (2026-11-29, défaut PROUVÉ)** : chaque message partait avec `TTL = 3600` (1 h) — un
  téléphone éteint ou hors réseau plus d'une heure ne recevait JAMAIS la commande, même rallumé. Désormais
  `AdminPush::TTL` : commande, message de livre, ligne incomplète et retour 3 jours, le reste 1 jour, urgence `high` (ces deux
  réglages ne partent pas dans le contenu).
- **Le service worker (2026-11-29)** : `push` montre TOUJOURS une notification (exigence d'iOS et de
  Chrome) et prévient l'onglet ouvert du tableau de bord (`postMessage({ type: 'sa-push', topic })`) ;
  `notificationclick` ouvre la commande dans l'onglet ouvert, et une NOUVELLE fenêtre si cet onglet refuse
  de naviguer (`navigate()` rejette sur un onglet non contrôlé — avant, rien ne s'ouvrait : défaut
  SOUPÇONNÉ, lu dans la spécification, non reproduit sur un téléphone). Enregistré avec
  `updateViaCache: 'none'` : une nouvelle version de `sw.js` est prise sans attendre le cache HTTP.
  Testé (`features/books/serviceWorker.test.js`, `self` simulé).
- **L'appareil suit la session (2026-11-29)** : un abonnement est un appareil attaché à un COMPTE sur le
  serveur ; il reçoit les notifications même quand l'application est fermée ou la session expirée. À la
  déconnexion VOLONTAIRE, l'appareil est détaché de ce compte (avant la révocation du jeton) ; à la
  connexion d'un compte du tableau de bord, un appareil qui a déjà la permission et garde son abonnement
  est rattaché automatiquement (`pages/admin/notifications/pushDevice.js`, chargé à la demande). Son choix
  de sujets repart alors de « tous ».
- **Une ligne INCOMPLÈTE notifie — 10 minutes plus tard (owner, 2026-12-08 : « enhance the notification to handle
  also: order not complete, any order that returned »)**. La règle d'avant (« une commande incomplète ne notifie pas »)
  est levée. Un visiteur qui tape son téléphone crée la ligne AUSSITÔT et la plupart envoient la vraie commande quelques
  secondes après : sonner à la création sonnerait deux fois par commande. `App\Domain\Books\IncompleteNotifier`
  (`DELAY_MINUTES = 10`, `MAX_AGE_HOURS = 24`), lancé par `books:incomplete-notify` (`routes/console.php`,
  `everyFiveMinutes()->withoutOverlapping()` — une ligne sonne donc 10 à 15 min après la saisie) : chaque ligne
  `kind = incomplete`, `book_orders.incomplete_notified_at` NULL, créée il y a plus de 10 min, est marquée (sous
  condition, avant l'envoi : deux passages ne sonnent pas deux fois) puis notifiée — sauf si elle a plus de 24 h ou si
  son appel est annulé (marquée sans sonner). Une ligne devenue commande entre-temps n'est jamais choisie (et le contenu
  n'est construit que si la ligne est encore incomplète). Les lignes incomplètes déjà là au déploiement ont reçu `now()`
  (migration `2026_12_08_000002`) : l'arriéré ne sonne pas. Une vraie commande notifie toujours par `book_order`
  quand le visiteur l'envoie — pas quand l'administration la complète (c'est elle qui agit).
- **Un colis RETOURNÉ notifie (2026-12-08)** au PASSAGE à `returned` seulement (déjà « Retour » : rien) : à la main
  (`updateStatus`, `AdminPush::later`) et à la relecture du transporteur (`CarrierParcels::apply` → `AdminPush::soon` :
  envoi DIRECT dans une commande artisan — `later()` y partirait aussi, à la fin du processus, par
  `Kernel::terminate`, mais le direct ne dépend pas de cette fin et se teste —, après la réponse sous une requête ;
  une panne est journalisée `webpush.console_failed`). Le contenu n'est construit que si la commande est encore
  « Retour ».
- **« منذ آخر زيارة » — ce qui est arrivé se VOIT, notification ou pas (2026-11-29)** : un « vu jusqu'à » par
  COMPTE et par sujet, sur le serveur (`admin_seen_marks` : `book_order`, `incomplete`, `book_message`, et `returned`
  depuis le 2026-12-08) —
  `GET /admin/book-alerts` (les nombres arrivés depuis ; jamais regardé : les dernières 24 h ; ce que le
  compte a fait lui-même n'est pas compté) et `POST /admin/book-alerts/seen {topic}` (rend le « vu »
  précédent). La barre latérale (et le bouton du menu sur téléphone) porte une pastille par lien
  (`badge` dans `adminNavigation.js`, `useBookAlerts`) ; ouvrir « طلبات الكتب », « غير المكتملة », « المرتجعة » ou
  « الرسائل » les marque vus. Dans la liste, chaque ligne arrivée depuis la visite précédente porte
  « جديد », avec une ligne « n طلبات جديدة منذ آخر زيارتك ». **`returned`** (2026-12-08) : les commandes devenues
  « Retour » depuis (l'événement `delivery_status` → `returned`, écrit par le changement à la main ET par la relecture
  du transporteur avec `user_id` NULL), encore « Retour », sauf ce que ce compte a fait lui-même ; sur la page
  « المرتجعة » la liste porte `returnedAt` (quand le colis est revenu — sous-requête posée pour le filtre
  `deliveryStatus=returned` seul) et « جديد » se lit sur cette date (« n طرود رجعت منذ آخر زيارتك »).
- **La liste se met à jour seule (2026-11-29)** : les pages des commandes (en cours, terminées,
  incomplètes) relisent la liste et les chiffres toutes les 25 s tant que l'onglet est visible (en pause
  caché), dès qu'il redevient visible et dès que le service worker reçoit une notification
  (`pages/admin/books/liveRefresh.js`). Sans écran de chargement : la fenêtre ouverte (et ce qu'on y
  tape), les filtres, la page et le défilement restent ; une ligne arrivée porte « جديد ».
- **À vérifier sur un vrai téléphone (deux minutes)** : 1) sur le téléphone, « الإشعارات على هاتفك » →
  « أرسل إشعارًا تجريبيًا » : la notification arrive ; 2) mettre le téléphone en mode avion, passer une
  commande depuis l'ordinateur, attendre plus d'une heure, réactiver le réseau : la notification arrive
  (elle était perdue avant) ; 3) toucher la notification : la commande s'ouvre ; 4) laisser
  « طلبات الكتب » ouverte sur l'ordinateur et passer une commande : elle apparaît en moins de 30 s avec
  « جديد ». Côté serveur, `storage/logs/laravel.log` ne doit pas montrer `webpush.failed` /
  `webpush.later_failed`, et les clés `VAPID_*` doivent être dans le `.env` de production (non vérifiable
  d'ici). iPhone : seulement depuis le site AJOUTÉ à l'écran d'accueil, iOS 16.4+.
- **Choix par appareil** : `push_subscriptions.topics` (JSON, `NULL` = tous les sujets du rôle).
  Le panneau « الإشعارات على هاتفك » (`pages/admin/notifications/AdminNotifications.jsx`) montre une
  case par sujet du rôle (libellés : `pages/admin/notifications/strings.js › topics` — « طلبات غير مكتملة (بعد 10
  دقائق) », « الطلبات المرتجعة » depuis le 2026-12-08 ; la liste se recharge à TOUTE notification, quel que soit son
  sujet : `liveRefresh.js` ne filtre pas) ; l'administrateur l'a sur l'accueil du tableau de bord, le gestionnaire
  sur « طلبات الكتب ». Il propose aussi « أرسل إشعارًا تجريبيًا », « إيقاف على هذا الجهاز » et
  « أضف إلى الشاشة الرئيسية » (`beforeinstallprompt`, sinon la marche à suivre).
- **Rester connecté dans l'application installée (2026-11-24 ; refait le 2026-11-29)** — owner : « il
  ne se déconnecte jamais, sauf après un mois sans ouvrir l'application ». Le jeton est dans
  `localStorage`. Pour un compte du tableau de bord (administrateur, « مسؤول المبيعات »), le jeton
  **glisse** : il vit tant qu'il SERT au moins une fois tous les 30 jours, compté sur le serveur depuis
  sa dernière utilisation (`last_used_at`, écrit au plus toutes les 5 min) —
  `App\Models\PersonalAccessToken::stillAlive`, branché par `Sanctum::authenticateAccessTokensUsing`.
  Inutilisé 30 jours → 401, il se reconnecte. Le renouvellement hebdomadaire par `/auth/me` du
  2026-11-24 est retiré (il ne glissait qu'au DÉMARRAGE de l'application : une application restée ouverte
  en arrière-plan plus de 30 jours après la création de son jeton recevait un 401 — prouvé par lecture
  du code ; il empilait aussi un jeton neuf par semaine).
  - Portée : le RÔLE, pas « application installée » — le serveur ne sait pas distinguer l'application
    installée d'un onglet ; les élèves, enseignants et parents gardent les 30 jours absolus de Sanctum.
  - Se connecter sur l'ordinateur ne déconnecte pas le téléphone (une connexion crée un jeton, n'en
    révoque aucun — testé) ; « تسجيل الخروج » révoque le SEUL jeton de cet appareil (testé). Ce qui
    révoque tous les jetons d'un compte, volontairement : mot de passe réinitialisé, compte suspendu,
    gestionnaire suspendu ou mot de passe réédité, première connexion Google d'un compte jamais vérifié.
  - Le web ne ferme la session que sur un refus du SERVEUR (401/403 — `context/sessionRules.js ›
    sessionRefused`) ; une coupure réseau ou un 5xx ne jette jamais le jeton. Aucun minuteur côté client.
  - Ne jamais planifier `sanctum:prune-expired` tel quel : il supprime par date de création.
  - Hors de notre main : iOS peut vider le stockage d'une application de l'écran d'accueil restée
    longtemps inutilisée (politique de Safari) — la reconnexion est alors demandée.
- **`public/sw.js` n'a AUCUN gestionnaire `fetch`** : rien en cache ; il affiche la notification
  et ouvre sa page au toucher. Il n'est enregistré qu'au clic d'un compte du tableau de bord —
  jamais chez un élève. Pas de raccourci dans le manifeste (visible de tout visiteur).
- **API** (porte `books`, chaque compte ne gère que SES appareils et seulement les sujets de son
  rôle — 422 sinon) : `GET /admin/push[?endpoint=]`, `POST|PATCH|DELETE /admin/push/subscriptions`,
  `POST /admin/push/test` (`AdminPushController`). `AdminAuthorizationTest` ouvre `push` au
  gestionnaire.
- **Envoi** : `WebPushSender` (paquet `minishlink/web-push`, `aes128gcm`, VAPID) derrière
  l'interface `PushSender` (remplacée en test).
- **Clés VAPID** : `php artisan books:vapid-keys` → `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`,
  `VAPID_SUBJECT` dans le `.env` du SERVEUR (le déploiement ne le livre jamais). Sans clés, la
  fonction est désactivée (le panneau le dit). Changer de clés désabonne tous les appareils.
- **Appareils** : Android + Chrome ; iPhone : iOS 16.4+, depuis le site AJOUTÉ à l'écran d'accueil.
- **Tableau de bord sur téléphone** : la grille des cartes « récentes » (`Dashboard.jsx`) a
  `[&>*]:min-w-0` — sans cela, un titre long élargissait la page de 21 px (décalage RTL invisible).
- Tests : `AdminPushTest` (publics par sujet, choix par appareil, 422 pour un sujet hors rôle,
  textes sans donnée personnelle, comptes suspendus exclus, désabonnement, expirés, sans clés ; depuis le 2026-12-08 :
  la ligne incomplète — rien avant 10 min, une seule fois, jamais une ligne devenue commande, l'annulée et celle de plus
  de 24 h marquées sans sonner, la commande artisan —, le retour au passage seulement par les deux chemins, `returned`
  de « منذ آخر زيارة » par compte et `returnedAt`). **Non vérifié** : la réception sur un vrai téléphone des deux
  nouveaux sujets, et que le cron de production lance bien `schedule:run` (sans lui, ni `books:incomplete-notify` ni
  la relecture planifiée des colis ne tournent ; un retour lu en ouvrant la liste sonne quand même).
  Vérifié le 2026-11-13 : un vrai envoi chiffré et signé reçu par un récepteur local (201).

## 6quinquies. « تحليل المبيعات » — la page d'analyse (2026-12-02)

Owner : « add a new page in the book selling space that give us the analysis: per day, price of the book when it was
1000 how many books we sell, 1200 how many, which wilaya… the best page that help us take the best decisions ».

- **Page** `/admin/livres/analyse` (`pages/admin/books/BookAnalysis.jsx`, lien « تحليل المبيعات » de la section
  « الكتب », administrateur ET « مسؤول المبيعات »). **API** `GET /admin/book-analytics` (`can:books`, lecture seule ;
  `AdminBookAnalyticsController` → `App\Domain\Books\SalesAnalytics`) : `bookId?`, `from?` / `to?` (jours `YYYY-MM-DD`),
  `all=1` (depuis la première ligne) ; sans paramètre, les 30 derniers jours ; 731 jours au plus.
- **Définitions (une seule source : `SalesAnalytics`)** :
  - une commande (`kind=order`) est comptée **au jour où elle a été passée** ; une ligne incomplète n'entre que dans
    les « formulaires commencés » (`drafts`, `formConversion` = commandes / (commandes + incomplètes)) ;
  - jours et heures sont ceux de **l'Algérie** (`Africa/Algiers`) — la base stocke en UTC ;
  - l'**issue** : `delivered` | `returned` | `cancelled` (annulée à l'appel, sans colis) | `pending` ;
    **taux de réussite** = livrées / (livrées + retournées + annulées) ; **taux de retour** = retournées /
    (livrées + retournées) ; les montants sont ceux des LIVRES (prix × quantité, sans livraison) ;
  - **le prix** : celui figé sur la commande ; les jours passés à ce prix viennent de `book_prices` (§2ter), coupés
    à la période et à maintenant. **On compare des commandes PAR JOUR, jamais des totaux** ;
    `expectedBooksRevenuePerDay` = exemplaires/jour × prix × taux de réussite (1 s'il n'est pas encore connu).
- **Ce que la réponse porte** : `summary`, `daily` (une ligne par jour), `prices` (une ligne par livre et par prix),
  `priceChanges` (repères du graphique), `wilayas`, `weekdays` (total et moyenne par jour de ce type), `hours`,
  `modes` (domicile / bureau), `quantities` (1, 2, 3, 4+), `funnel` (page ouverte → formulaire vu → premier champ
  touché — les compteurs de la page, §6septies, toutes sources, filtrés par livre — → « كتب رقم هاتفه » (`started` =
  commandes + incomplètes : une ligne incomplète n'existe pas sans un téléphone valide) → commandé → confirmé →
  expédié → livré ; étapes `view`, `form_seen`, `form_touched`, `started`, `ordered`, `confirmed`, `shipped`,
  `delivered`), `funnelSince` (le premier jour compté par la page, tous livres, ou `null`), `calls`.
- **L'écran, de haut en bas** : filtres (livre, 7 / 30 / 90 jours / depuis le début, dates) ; **« ما الذي تقوله
  الأرقام »** ; huit tuiles ; le graphique jour par jour (commandes / exemplaires / valeur des livres, un trait
  pointillé à chaque changement de prix ; **deux formes** au choix, « أعمدة » ou « منحنى » — la courbe trace chaque jour
  en bleu clair et sa **moyenne sur 7 jours** en bleu plein, calculée à l'écran, avec sa légende) ; le tableau des prix ; l'entonnoir et les quantités ; le tableau des wilayas
  (triable, 12 premières puis « عرض كل الولايات ») ; jours de la semaine (la semaine commence le samedi) et heures ;
  le mode de livraison. Les axes du temps restent LTR (comme `analytics/Platform.jsx`) ; les barres de catégories
  sont en HTML et suivent le RTL. Une seule teinte (bleu) : un graphique = une série.
- **Les conclusions** (`analysisInsights.js`, logique pure, testée) ne s'écrivent **que si l'échantillon les porte**
  (`MIN` : 20 commandes et 5 jours par prix pour comparer deux prix, 10 issues connues pour un taux, 5 colis pour
  juger une wilaya ou un mode, 20 commandes pour les jours / heures / quantités) ; sous le seuil la page se tait ou
  dit « غير موثوقة بعد », et le tableau des prix marque « عيّنة صغيرة ». Ajouter une conclusion : une règle dans
  `buildInsights`, sa phrase dans `strings.js › admin.analysis.insights`, un cas dans le test.
- **Limites connues** : cette page ne lit pas la dépense publicitaire (elle est sur « الإعلانات », §6sexies, vers
  laquelle le tableau des prix renvoie) — une comparaison de prix ne vaut que si l'annonce était comparable sur les
  deux périodes (la page le dit) ; les coûts (impression, retours) et la
  marge sont sur « المصاريف » (§6nonies), pas ici. Regardé à 1366 × 768 et à 390 × 800 avec une API simulée (données
  synthétiques) ; **pas regardé avec les vraies commandes**.

## 6sexies. « الإعلانات » — la dépense Meta à côté des commandes (2026-12-02)

Owner : « connect Meta Business with my website to get all the analysis of the cost of the ads… build all the
necessary pages, I will integrate the token later ». Trois pièces : la dépense LUE chez Meta, chaque commande
RATTACHÉE à l'annonce qui l'a amenée, une page qui met les deux côte à côte.

**Rien ne change pour le « jardin clos »** : tout se passe de serveur à serveur ; aucun script de plus dans le
navigateur, le pixel reste limité aux pages de la librairie (`metaPixel.js`), aucune donnée d'un client n'est envoyée
à Meta par cette fonction (elle ne fait que LIRE des statistiques d'annonces).

### a. Identifiants (posés plus tard par l'owner)

`.env` du SERVEUR, `config/services.php › meta_ads` — jamais dans le dépôt, jamais renvoyés au navigateur :

| Variable | Rôle |
|---|---|
| `META_ADS_TOKEN` | jeton d'un utilisateur système du portefeuille Business qui possède le compte publicitaire, droit `ads_read` |
| `META_ADS_ACCOUNT_ID` | le compte publicitaire, chiffres seuls (sans `act_`) |
| `META_GRAPH_VERSION` | la version de la Graph API ; absente ou vide = `v27.0` (défaut de `config/services.php`). Un appel SANS version est refusé par l'API des annonces (« #2635 deprecated version », vu en production le 2026-12-02) : Meta sert alors la plus ancienne version de l'application. À relever quand Meta retire `v27.0` — la page affiche alors ce même refus |
| `META_GRAPH_URL` | facultatif, l'adresse de la Graph API (`https://graph.facebook.com`) — pour un essai seulement |

Absents : la fonction est désactivée, la page le dit et donne ces étapes. `php artisan books:meta-ads-check` dit quel
compte répond (nom, devise, fuseau) sans rien écrire. Un `act_` collé devant le numéro du compte est retiré.
**État au 2026-12-02 : le jeton n'est PAS posé** — rien n'a encore été lu chez Meta par ce code ; les noms des champs
et des actions de la Graph API ne sont prouvés que contre un Meta simulé (`Http::fake`).

### b. La dépense — `App\Domain\Books\Ads\`

- `MetaAds` : le client HTTP de la Graph API, rien d'autre (`configured()`, `account()`, `insights(since, until)` —
  `GET act_{id}/insights`, `level=ad`, `time_increment=1`, pagination suivie). `MetaAdsException` : un refus ou une
  panne, message lisible EN ARABE (c'est l'owner qui le lit sur la page) : jeton expiré ou invalide (code 190), droit
  `ads_read` manquant (10, 200–299), trop d'appels (4, 17, 32, 613, 80000, 80004), compte introuvable (100), sinon le
  motif de Meta — le jeton y est remplacé par `***` ; il n'est jamais écrit dans une réponse ni dans un journal. Un
  lien `paging.next` n'est suivi que s'il reste en `https` chez le même hôte ; 200 pages au plus.
- `MetaAdsSync::run(days)` : relit les `days` derniers jours (28 par défaut : Meta révise ses chiffres plusieurs
  jours après) et remplace les lignes de ces jours (comptés dans le fuseau du compte) ; au tout premier passage,
  90 jours. Note l'heure et la dernière erreur (effacée au passage réussi suivant). Sans identifiants : la commande
  planifiée sort sans rien dire, le bouton répond 422 et n'écrit pas d'erreur. Commande `books:meta-ads-sync {--days=}`, planifiée toutes les heures ; bouton « تحديث الآن » de la page.
- Table `meta_ad_insights` — UNE ligne par (jour, annonce) : `date`, `account_id`, `campaign_id` / `campaign_name`,
  `adset_id` / `adset_name`, `ad_id` / `ad_name`, `spend` (devise du compte, 2 décimales), `currency`, `impressions`,
  `link_clicks`, `landing_page_views`, `view_content`, `initiate_checkout`, `purchases` et `purchase_value` (ce que
  META compte, par son pixel). Le jour est celui du FUSEAU DU COMPTE publicitaire. La portée (`reach`) n'est pas
  gardée : elle ne s'additionne ni entre jours ni entre annonces.
- Table `meta_ad_states` — l'état du branchement (une ligne) : compte (numéro, nom, devise, fuseau, état),
  `synced_at`, `last_error`, `last_error_at`.
- **Le taux de change** : Meta facture dans la devise du compte (USD) ; l'owner paie ses dollars à SON taux. Table
  `meta_ad_rates` (`rate` = دج pour 1 unité de la devise du compte, `effective_from` jour, `changed_by`) — un
  historique, comme `book_prices` : un jour est converti au taux en vigueur ce jour-là ; les jours d'avant le premier
  taux prennent le premier. Sans aucun taux : les montants en دج sont `null` et la page demande le taux.
  **Depuis le 2026-12-08 (§6duodecies), ce taux ne sert plus qu'à LIRE cette page** : le coût des annonces compté dans
  « المصاريف » et « الحساب بيننا » est celui saisi à la main sur « تكاليف الإعلانات ».

### c. D'où vient une commande

- **Dans l'annonce** (champ « URL parameters » de Meta), une fois par annonce :
  `utm_source=facebook&utm_medium=paid&utm_campaign={{campaign.id}}&utm_term={{adset.id}}&utm_content={{ad.id}}`
  (la page donne cette ligne à copier).
- **Le navigateur** (`features/books/adSource.js`, pages de la librairie seulement) : à l'arrivée, `utm_source`,
  `utm_medium`, `utm_campaign`, `utm_term`, `utm_content` et la PRÉSENCE de `fbclid` (jamais sa valeur) sont gardés
  7 jours dans `localStorage` ; un nouveau clic d'annonce remplace l'ancien (dernier clic). Ils partent avec le
  brouillon et avec la commande : `source: { utmSource, utmMedium, utmCampaign, utmTerm, utmContent, metaClick }`.
- **Le serveur** (migration `book_orders` : `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content` —
  100 caractères au plus, `NULL` — et `meta_click` booléen) les fige sur la ligne ; une commande née d'un brouillon
  garde la source du brouillon si elle n'en apporte pas ; une source qui porte quelque chose remplace les six colonnes
  (dernier clic). Une source invalide ne fait JAMAIS refuser une commande : elle est nettoyée à la main
  (`BookStoreController::source` — caractères de contrôle et marques bidi retirés, 100 caractères, tout ce qui n'est
  pas une chaîne est écarté : un identifiant d'annonce part donc en CHAÎNE).
- **Le classement** (`BookOrder::adSource()`, une seule source) : `ad` — `utm_content` est un identifiant d'annonce
  (chiffres seuls) ; `meta` — pas d'annonce connue mais `meta_click` ou `utm_source` ∈ facebook / fb / instagram /
  ig / meta ; `other` — un autre `utm_source` ; `unknown` — rien (accès direct, ou commande d'avant cette fonction).
  `fbclid` est posé par Facebook sur TOUT lien cliqué chez lui, annonce ou non : `meta` veut dire « venu de
  Facebook / Instagram », pas « venu d'une annonce ».
- La commande présentée à l'administration porte `source: { kind, adId, adName, campaignName } | null` (`null` pour
  `unknown` ; les noms viennent de la ligne la plus récente de l'annonce dans `meta_ad_insights`, lus en UNE requête
  pour toute une page de la liste). La fiche l'écrit sur une ligne « المصدر » ; un `utm_source` autre que Meta s'y lit
  « مصدر آخر » (la valeur brute n'est pas présentée).

### d. API (`can:books`)

- `GET /admin/book-ads` — `from?` / `to?` / `all?` comme `book-analytics` (jours algériens pour les commandes, jours
  du compte pour la dépense). Réponse :
  - `configured`, `account { id, name, currency, timezone } | null`, `syncedAt`, `lastError`,
    `timezoneDiffers` (fuseau du compte ≠ `Africa/Algiers`) ;
  - `rate { rate, effectiveFrom } | null` (le taux en vigueur aujourd'hui), `rates[] { id, rate, effectiveFrom, by,
    createdAt }` (l'historique, le plus récent d'abord) ;
  - `urlParameters` (la ligne à copier, §c) ; `from`, `to`, `days` (jours du calendrier, bornes comprises ; `all=1`
    part de la première commande OU de la première dépense, la plus ancienne des deux) ;
  - `summary { spend, spendDzd, impressions, linkClicks, landingPageViews, metaPurchases, metaPurchaseValue,
    drafts, all {…}, meta {…} }` — `all` et `meta` sont les compteurs de `SalesAnalytics::tally` (orders, copies,
    delivered, returned, cancelled, pending, shipped, decided, successRate, deliveredBooksRevenue,
    liveBooksRevenue…) plus `confirmed`, pour TOUTES les commandes de la période et pour celles de genre `ad` + `meta` ;
    `steps { since, all { view, formSeen, formTouched, cta, whatsapp }, meta { … } }` — les compteurs de la page sur la
    période (§6septies), toutes sources et genres `ad` + `meta` ; `since` = le premier jour jamais compté ou `null` ;
  - `daily[] { date, spend, spendDzd, impressions, linkClicks, landingPageViews, metaPurchases, orders, metaOrders,
    drafts }` ;
  - `ads[] { adId, adName, adsetId, adsetName, campaignId, campaignName, spend, spendDzd, impressions, linkClicks,
    landingPageViews, metaPurchases, + les compteurs des commandes dont `utm_content` = cette annonce }` — une
    annonce qui a des commandes mais aucune dépense lue y figure aussi ;
  - `sources[] { kind, + compteurs }` — toujours CINQ lignes, dans l'ordre ad, meta, other, unknown, before
    (`before` = les commandes d'avant le suivi, §f ; `unknown` ne garde que les commandes sans source d'APRÈS) ;
  - `ads[].estimated { orders, copies, confirmed, delivered, deliveredCopies, returned, cancelled, pending, decided,
    deliveredBooksRevenue, liveBooksRevenue }` et `estimate { since, orders, distributed, basis }` (§f).
  Les montants en دج sont des entiers, ceux de la devise du compte ont 2 décimales. Les ratios (coût par commande,
  par livrée, clics / affichages…) sont calculés par la page (`adsInsights.js`), pas par l'API.
- `POST /admin/book-ads/sync` — relit maintenant (422 sous la clé `ads` si Meta refuse ou si rien n'est configuré) ;
  répond `{ synced { days, since, until, rows }, syncedAt }`, la page recharge ensuite le `GET`.
- `POST /admin/book-ads/rate` — `rate` (nombre > 0, 100000 au plus), `effectiveFrom?` (jour, défaut aujourd'hui) : une
  ligne de plus (201, `{ rate, rates }`).

### e. La page `/admin/livres/publicites` (`pages/admin/books/BookAds.jsx`, lien « الإعلانات »)

Administrateur ET « مسؤول المبيعات ». De haut en bas : l'état du branchement (non configuré → les étapes ; erreur →
le message ; sinon le compte, la dernière lecture, « تحديث الآن ») ; les filtres de période ; « ما الذي تقوله
الأرقام » ; les tuiles (dépense en دج et dans la devise, coût par commande, coût par commande livrée, valeur des
livres commandés pour 100 دج d'annonce, clics → pages chargées) ; le graphique par jour (dépense en barres, commandes
en ligne, deux axes, une légende) ; l'entonnoir de l'affichage au livre livré — **chaque barre est la part de l'étape
PRÉCÉDENTE** (rapportées aux affichages, les étapes suivantes seraient invisibles) ; ses trois premières étapes sont
celles de Meta (son trafic seulement), puis celles de NOTRE site (§6septies : « فتح الصفحة », « رأى النموذج », « لمس أول
حقل », tous les visiteurs), puis « كتب رقم هاتفه » (`drafts` + commandes) et les commandes du site ; « فتح الصفحة » ouvre
une NOUVELLE base (barre pleine, son nombre et « عدّ جديد », pas de pourcentage des pages chargées de Meta), et « كتب رقم
هاتفه » aussi tant que nos étapes ne couvrent pas toute la période (`adsInsights.js › adsFunnel`) ; sous l'entonnoir,
trois chiffres à part (« نقر على «اطلب الآن» », « نقر على واتساب », « فتح الصفحة من فيسبوك وإنستغرام ») et la note des
sources, plus, en ambre, le jour où notre comptage a commencé ou le fait qu'il n'a pas commencé ; le tableau des annonces (triable) ; le tableau des sources ; le taux de
change et son historique — sous son explication, une ligne discrète (2026-12-08) : ce taux sert à lire cette page, le
coût compté dans les comptes est celui de « تكاليف الإعلانات » (lien, §6duodecies) ; la ligne « URL parameters » à copier.

### f. Les commandes d'avant le suivi : une ESTIMATION par annonce (2026-12-02)

Owner : « for only the past orders, connect them — read the db and the meta data of each ad, then connect by an
estimation ». La source d'une commande n'est enregistrée que depuis `AdsAnalytics::TRACKING_SINCE`
(`2026-12-02 19:45:00` UTC, la mise en service) ; avant, tout est `unknown`.

- **Calculé à la lecture, en agrégat** : RIEN n'est écrit en base et aucune commande n'est attribuée à une annonce
  (laquelle serait livrée, laquelle retournée serait arbitraire). Une commande est « d'avant le suivi » quand
  `adSource()` = `unknown` ET `created_at` < `TRACKING_SINCE`.
- **La règle** : pour chaque jour algérien, les compteurs des commandes d'avant le suivi de ce jour sont répartis
  entre les annonces en proportion des `purchases` que META a comptés pour chacune ce jour-là ; aucun achat ce
  jour-là → les `link_clicks` ; sinon la `spend` ; aucune ligne Meta ce jour-là → non réparties. Fractions sommées,
  arrondies à 1 décimale à la fin. `estimate.basis` = `purchases`, `mixed` (au moins un jour aux clics ou à la
  dépense) ou `null`.
- **Hypothèse dite à l'owner** : toutes les commandes de ces jours venaient des annonces (une visite directe de
  cette période est comptée comme une commande d'annonce).
- **À l'écran** : un chiffre qui contient une part estimée est précédé de « ≈ » (une décimale au plus) ; le coût
  par commande, « عيّنة صغيرة », le tri et la phrase meilleure / pire annonce prennent exact + estimé ; une note sous
  le tableau dit ce que ≈ veut dire, depuis quel jour les chiffres sont exacts, et combien de commandes n'ont pu
  être réparties. Les commandes passées depuis le suivi restent exactes, sans ≈.

### g. Le choix « دج / USD » et le coût par livre RÉELLEMENT vendu (2026-12-02)

- **Le choix d'unité** (owner : « make it possible to switch in the top between DA and USD ») : sur la ligne des
  filtres, « دج » ou la devise du compte. UN drapeau, `inDzd = hasRate && unit === 'dzd'`, décide de tout
  l'affichage (tuiles, graphique, tableau, phrase meilleure / pire) — c'est le mode « sans taux » d'avant, rendu
  choisissable. Sans taux, « دج » est désactivé. Le choix est gardé dans `localStorage` (`sa.books.adsUnit`). En
  devise, la tuile « pour 100 دج » devient la valeur des livres (en دج) pour 1 unité de la devise ; la phrase du
  coût comparé à la valeur des livres reste en دج.
- **« تكلفة الإعلان لكل كتاب مسلَّم »** (owner : « the cost per book given by Meta is not the exact one we need…
  add the cost of ads per the actual sold book, status Livrée ») : dépense ÷ exemplaires des commandes « مسلَّمة »
  à ce jour (`deliveredCopies`) — une tuile (qui dit combien de livres sont livrés et combien de commandes n'ont
  pas encore d'issue) et une colonne triable par annonce (exact + estimé). `null` tant qu'aucun livre n'est livré.
  Il BAISSE à mesure que les colis en route arrivent : la tuile voisine, le coût ATTENDU d'une commande livrée
  (coût par commande ÷ taux de réussite), reste la prévision par COMMANDE.
- **« التكلفة المتوقَّعة لكل كتاب »** (owner : « add the predicted cost per book — include all the confirmed +
  delivered ») : dépense ÷ `expectedCopies`, les exemplaires des commandes confirmées (appel confirmé ou colis
  parti) ou livrées, SANS les retours ni les annulées à l'appel — compteur ajouté par `AdsAnalytics::counters`
  (résumé, annonces, sources) et à l'estimation. Une tuile et une colonne triable par annonce. Il suppose que tout
  colis confirmé arrivera : c'est donc un plancher optimiste, le coût par livre livré en est le plafond du moment.

**Définitions (une seule source, `adsInsights.js`)** : coût par commande = dépense ÷ TOUTES les commandes de la
période (le mélange, toujours calculable) ; par annonce = sa dépense ÷ les commandes rattachées à elle ; coût par
commande livrée attendu = coût par commande ÷ taux de réussite (dit seulement à partir de 10 issues connues) ; le
quotient « dépense ÷ exemplaires livrés à ce jour » (§g) est donné À CÔTÉ, avec le nombre de commandes encore sans
issue, parce qu'il surestime le coût tant que des colis sont en route.
« Valeur des livres commandés » = `liveBooksRevenue` (commandes ni annulées ni retournées, sans la livraison).
Les conclusions ne s'écrivent que si l'échantillon les porte : les seuils `MIN` de §6quinquies (20 commandes pour le
coût, 10 issues pour le coût livré) et `ADS_MIN` (100 clics pour « des clics ne chargent pas la page », dite au-delà
de 25 % de perdus ; 10 commandes rattachées pour juger une annonce — sous ce seuil la ligne porte « عيّنة صغيرة ») ;
le coût passe à l'ambre quand il atteint la moitié de la valeur des livres d'une commande. Sans taux de change, les
tuiles, le graphique et le tableau passent dans la devise du compte et « pour 100 دج » se tait.

**Les pièces partagées avec « تحليل المبيعات »** sont dans `pages/admin/books/analysisUi.jsx` (`Tile`, `BarRow`,
`InsightList`, `usePeriod` + `PeriodFilter`, `SortTh`, les constantes de tableau et de graphique) : une troisième page
de chiffres de la librairie les reprend, elle ne les recopie pas. Côté API, `SalesAnalytics::period()` lit `from` /
`to` / `all` pour les deux contrôleurs et `SalesAnalytics::tally` est public.

**Regardé** (2026-12-02) à 1366 × 768 et à 390 × 800 avec une API SIMULÉE : la dépense et les clics sont ceux lus
le jour même dans le compte « protocol smart », les commandes et le taux (250) sont inventés. Les quatre états :
données, sans taux, non configuré, erreur de jeton. **Pas regardé avec la vraie API ni les vraies commandes.** Sur
téléphone, les tableaux défilent dans leur carte (comme la page d'analyse) : seule la première colonne se lit sans
glisser. Relu de la même façon après §f et §g (≈, cinq sources, choix d'unité, coût par livre vendu) ; à 1366 le
tableau des annonces tient dans sa carte. L'estimation n'a été essayée que sur des données fabriquées.

**Limites connues** : les commandes d'avant cette fonction n'ont pas de source (`unknown`) ; une annonce sans les
« URL parameters » ne donne que `meta` ; le jour de Meta est celui du fuseau du compte ; les coûts de fabrication
et la marge sont sur « المصاريف » (§6nonies), pas ici ; **la dépense lue chez Meta n'est plus un coût depuis le
2026-12-08** : les chiffres de cette page (dépense convertie par `meta_ad_rates`, coût par commande…) restent l'ANALYSE
des annonces, et peuvent différer de ce qui a été réellement payé et saisi sur « تكاليف الإعلانات » (§6duodecies) ; la Conversions API (l'achat renvoyé par le serveur) n'est PAS
construite ; Meta ne sait ni les annulations ni les retours — ses « achats » sont des commandes acceptées.

## 6septies. Les étapes d'une visite, comptées par notre site (2026-12-02)

Owner : entre « la page a chargé » (Meta, 298) et « a tapé un téléphone valide » (27), rien n'était mesuré. Le site
compte maintenant ces étapes lui-même, pour TOUTES les sources de trafic.

- **Route** `POST /api/v1/books/{slug}/events` (publique, `BookStoreController::event`, limiteur nommé
  `book-page-events` : 120 / 10 min / IP — une visite envoie jusqu'à cinq événements, beaucoup de visiteurs partagent
  l'IP d'un opérateur mobile). Corps `{ step, source? }` ; `source` a la forme de celle d'une commande (§6sexies c) et
  est nettoyée par le même `BookStoreController::source` — une source absurde ne fait jamais refuser l'événement.
  Réponse 204 sans corps ; livre inconnu ou en brouillon : 404 ; `step` inconnue ou absente : 422.
- **Les étapes** (le navigateur envoie chacune au plus une fois par visite) : `view` — la page du livre est ouverte ;
  `form_seen` — le formulaire de commande est venu à l'écran ; `form_touched` — un premier champ du formulaire a pris le
  focus ; `cta` — un bouton « اطلب الآن » a été tapé ; `whatsapp` — le bouton de commande par WhatsApp a été tapé. Les
  deux derniers ne sont pas des étapes de l'entonnoir : ils sont montrés à côté.
- **Stockage** — table `book_page_events` (migration `2026_12_02_000004`, modèle `BookPageEvent`) : des COMPTEURS
  seulement, une ligne par (`date` = jour ALGÉRIEN, `book_id`, `step`, `source_kind`, `ad_id`) avec un `count` ;
  index unique sur ces cinq colonnes, un événement = UN upsert `count + 1` (pas de course). `source_kind` vient de
  `BookOrder::classifySource()` — la règle de `adSource()` (§6sexies c), partagée et non recopiée ; `ad_id` =
  `utm_content` pour le genre `ad`, sinon `''` (jamais `NULL`, pour que l'index unique voie ces lignes égales).
  **Rien de personnel** : ni IP, ni navigateur, ni identifiant de visite, ni téléphone (un champ de plus dans le corps
  est ignoré).
- **Lecture** — `BookPageEvent::totals(from, to, bookId?, kinds?)` (clés `view`, `formSeen`, `formTouched`, `cta`,
  `whatsapp`) et `BookPageEvent::since()` (le premier jour jamais compté, tous livres). `GET /admin/book-ads` les porte
  dans `summary.steps` (§6sexies d), `GET /admin/book-analytics` dans `funnel` et `funnelSince` (§6quinquies).
- **Le comptage commence au déploiement** : aucune visite d'avant n'est connue. `analysisInsights.js ›
  stepsCoverage(since, from)` dit `none` (jamais commencé), `partial` (commencé le premier jour de la période ou après
  — ce premier jour n'est compté qu'en partie) ou `full`. Hors `full`, les deux pages le disent en ambre (« العدّ على
  موقعنا بدأ يوم … » ou « لم يبدأ العدّ … ») et « كتب رقم هاتفه » n'est PAS rapportée à « لمس أول حقل » : elle ouvre une
  nouvelle base (`funnelBars`, partagé par les deux pages). Sur « تحليل المبيعات », chaque barre est rapportée à la base
  de son segment, le pourcentage écrit reste celui de l'étape précédente.
- **Limites connues** : un bloqueur de publicité ou un navigateur sans JavaScript n'envoie rien ; « au plus une fois par
  visite » est tenu par le navigateur, pas vérifié par le serveur (un compteur peut être gonflé par un script, dans la
  limite du limiteur) ; regardé dans aucun navigateur à la livraison de cette partie (seuls les tests ci-dessous l'ont
  vérifié).

## 6octies. Un message WhatsApp au client, envoyé à la main (2026-12-03)

Owner : sur « الطلبات المنتهية », l'administrateur et le gestionnaire écrivent au client sur WhatsApp. **Le site
n'envoie RIEN** : il ouvre WhatsApp sur le numéro du client, message déjà écrit, et la personne appuie sur « envoyer ».

- **Le message** : UN texte pour toute la librairie, modifiable à tout moment dans la carte « رسالة واتساب » en haut de
  la page. Il est gardé dans `platform_settings` (clé `book_whatsapp_message`, `{ text }`) par
  `App\Domain\Books\WhatsappMessage` ; sans ligne, le texte par défaut de cette classe.
  `GET|PUT /admin/book-whatsapp-message` (`can:books`) → `{ text, isDefault, updatedAt }` ; `text` non vide, 2000 au plus.
- **Les variables** sont remplacées par le NAVIGATEUR (`pages/admin/books/whatsappMessage.js`), le serveur garde le texte
  tel quel : `{الاسم}` nom, `{الهاتف}` téléphone, `{الولاية}` wilaya, `{البلدية}` commune, `{الكتاب}` titre du livre,
  `{رقم الطلب}` numéro de commande (vide pour une ligne incomplète). Une valeur absente laisse un vide, nettoyé ;
  un `{…}` inconnu reste tel quel. La carte montre un aperçu sur la première commande de la page.
- **Le bouton « إرسال »** de chaque ligne est un vrai lien `https://wa.me/213…?text=…` (nouvel onglet ; pas de fenêtre
  bloquée). Il utilise le texte ÉCRIT en haut, enregistré ou non. Un numéro qui n'est pas un mobile algérien : pas de lien.
- **L'état** (`book_orders.whatsapp_status`, `whatsapp_sent_at` ; `whatsappStatus`, `whatsappSentAt` dans le JSON) :
  `not_sent` (défaut) · `sent` — posé TOUT SEUL au clic sur le bouton · `no_whatsapp` — posé À LA MAIN après l'essai.
  Il se corrige librement dans la ligne (`PATCH /admin/book-orders/{id}/whatsapp` `{ status }`, événement
  `whatsapp_status` dans l'historique, journal `BOOK_ORDER_WHATSAPP`) et se filtre (`whatsappStatus` de la liste).
- **Limite connue** : « sent » veut dire « WhatsApp a été ouvert sur ce numéro », pas « le message est parti » — le site
  ne peut pas le savoir. Quelqu'un qui ferme WhatsApp sans envoyer remet l'état à « Non envoyé » à la main.

## 6nonies. « المصاريف » — les dépenses du projet et le coût de chaque livre (2026-12-03)

Owner : « a page where to track all the expenses of the book project: ads, printing, packaging… I do not know the
future expenses, they will be added by the admin or the library manager — add, see all of them with stats, organised
so that the cost of each book is easy to calculate: some expenses are global, others per book, like printing (date,
unit price, quantity) ». Puis : « mobile first, specially the add / edit », « if one book exists choose it directly »,
« make all the parts on top of the table hidable — default shown ».

### a. Une dépense — table `book_expenses` (migration `2026_12_03_000004`, modèle `BookExpense`)

`spent_on` (jour), `category` (60 car.), `book_id` (`NULL` = « كل الكتب », une dépense globale), `label` (note
facultative), `kind`, `unit_of`, `unit_price` (2 décimales), `quantity`, `amount` (دج entiers), `created_by`.

| `kind` | Exemple | Ce qui entre dans le coût |
|---|---|---|
| `unit` — « سعر الوحدة × الكمية » : du STOCK. `unit_of` dit ce qu'UNE unité sert : `copy` (un exemplaire) ou `parcel` (un colis). Le SERVEUR calcule `amount` = prix × quantité | impression : 500 × 350 دج (`copy`) ; enveloppes : 1000 × 20 دج (`parcel`) | seulement les unités qui ont servi : exemplaires livrés, colis partis. Le reste est du stock |
| `lump` — « مبلغ إجمالي » | un graphiste, un outil, la facture de retours du transporteur | en entier, dans la période où il a été payé |

**Les catégories sont ouvertes** : sept clés proposées (`printing`, `packaging`, `ads`, `delivery`, `design`, `tools`,
`other` — `BookExpense::CATEGORIES`, traduites par la page), et tout autre texte tapé devient une catégorie, reproposée
ensuite. `meta_ads` est réservée (refusée à la saisie). **Depuis le 2026-12-08, la puce `ads` n'est plus proposée à
l'AJOUT** (les annonces ont leur page, §6duodecies — `expenseForm.js › categoryChoices`) ; le serveur l'accepte
toujours, et une ancienne dépense `ads` s'affiche (« الإعلانات ») et se modifie avec sa puce.

### b. Les règles du coût — UNE source : `App\Domain\Books\ExpenseAnalytics` (la page ne recalcule rien)

Les commandes sont les `kind=order` passées dans la période (jours algériens, comme §6quinquies) ; « livré » =
l'issue `delivered` ; un colis « parti » = `delivery_status` non `NULL`.

1. **Stock.** Les dépenses `unit` datées jusqu'à `to` (TOUTES, pas seulement celles de la période : un tirage d'avant
   sert ces ventes) forment des groupes (livre, catégorie, `unit_of`) ; prix moyen = Σ montants ÷ Σ quantités. Un
   livre est chargé du prix moyen × ses exemplaires livrés (`copy`) ou × ses colis partis (`parcel`) — avec SON
   groupe s'il existe, sinon le groupe global de la même (catégorie, `unit_of`) ; jamais les deux.
2. **Montant.** Un `lump` de la période est compté entier : à son livre (`direct`), ou, global, partagé entre les
   livres au prorata de leurs exemplaires livrés (`shared`). Aucun exemplaire livré : il ne va à aucun livre mais
   reste dans `summary.cost`.
3. **Le coût des annonces** (depuis le 2026-12-08, §6duodecies) = Σ `amount` des `book_ad_costs` dont le jour est
   dans la période — les paiements SAISIS À LA MAIN sur « تكاليف الإعلانات » (dollars × prix du dollar). Un montant
   GLOBAL compté en entier dans la période de son jour, comme un `lump` global, partagé entre les livres au prorata des
   exemplaires vendus ensemble (ligne `meta_ads`, base `ads` — la clé a gardé son nom) ; jamais une ligne de
   `book_expenses`. La dépense LUE chez Meta (`meta_ad_insights` × `meta_ad_rates`) n'entre plus dans aucun coût.
4. **Par livre** : `cost` = Σ lignes ; `costPerCopy` = ÷ exemplaires LIVRÉS ; `marginPerCopy` = prix de vente moyen −
   coût ; `profit` = valeur des livres livrés (sans livraison) − coût ; `missingCopyCost` quand des exemplaires sont
   livrés sans qu'aucun groupe `copy` s'applique (l'impression n'a jamais été saisie).
5. **Résumé** : `spent` = l'argent sorti en dépenses (les achats de stock EN ENTIER ; SANS les annonces) ; `cost` =
   stock utilisé + montants + annonces ; `stockValue` = Σ max(0, restant) × prix moyen. `totalSpent` et `adsSpendDzd`
   n'existent plus (2026-12-08). **Choix de Claude, à confirmer par l'owner** : `cost`, `costPerCopy`, `profit` et les
   lignes par livre COMPTENT toujours les annonces (le coût d'un livre reste vrai) — un seul endroit le décide
   (`ExpenseAnalytics::build`, `$chargedAds`), pour le retirer si l'owner le veut.
6. **`stock`** (sur toutes les commandes jusqu'à `to`) : acheté, utilisé, en route (exemplaires des colis `shipped` /
   `in_transit`), restant = acheté − utilisé − en route. Un restant NÉGATIF est gardé tel quel : un achat n'a pas
   été saisi (la page le signale en ambre).

Choix dits à l'owner : l'emballage d'un colis RETOURNÉ est compté (il a servi), le livre non (il revient au stock —
un livre revenu abîmé n'est pas traité) ; le frais de livraison payé par le client n'est ni un revenu ni un coût, seul
ce que le transporteur facture se saisit.

### c. API (`can:books`, `AdminBookExpenseController`)

- `GET /admin/book-expenses` — `from?` / `to?` / `all?` (`SalesAnalytics::period`, 3660 jours au plus ; `all` part de la
  première dépense, commande, vente ou coût d'annonces saisi). Répond `from`, `to`, `days`, `books[]`, `categories[]`,
  `expenses[]` (celles de la période, la plus récente d'abord), `adCosts { count, usd, amount }` (les annonces saisies
  de la période, §6duodecies), `summary`, `byCategory[] { category, amount, count }` (les dépenses saisies seules),
  `byMonth[] { month, amount }`,
  `perBook[] { …, lines[] { category, basis: copy|parcel|direct|shared|ads, amount }, cost, costPerCopy,
  marginPerCopy, profit, missingCopyCost }`, `stock[]`.
- `POST /admin/book-expenses` (201), `PUT …/{id}`, `DELETE …/{id}` (204) : `date` (pas après aujourd'hui), `category`,
  `bookId?`, `label?`, `kind`, puis `amount` (`lump`) ou `unitPrice` + `quantity` + `unitOf` (`unit`). Journal
  `ActivityLogger::BOOK_EXPENSE_SAVED` / `BOOK_EXPENSE_DELETED`. L'administrateur ET le gestionnaire écrivent,
  modifient et suppriment.

### d. La page `/admin/livres/depenses` (`pages/admin/books/BookExpenses.jsx`, lien « المصاريف »)

**Pensée pour le TÉLÉPHONE d'abord** (390 px), puis élargie : le gestionnaire saisit debout à l'imprimerie.

- **La saisie** (`ExpenseSheet.jsx`, `Modal sheet` : plein écran au téléphone, pied fixe « حفظ ») : une colonne — le
  genre en deux grands boutons, la catégorie en puces (+ « فئة جديدة… »), le livre en puces, prix et quantité aux
  claviers numériques avec le total EN DIRECT (« 500 × 350 = … دج »), la date (aujourd'hui), la note. Champs de 16 px
  et 48 px de haut au téléphone. Présélections d'un AJOUT, tant que l'utilisateur n'a pas choisi lui-même :
  « الطباعة » → unité par exemplaire, « التغليف » → unité par colis, autre → montant ; **le livre est le SEUL livre
  quand il n'y en a qu'un**, sinon « كل الكتب ». Chiffres arabes et virgule décimale acceptés. La logique (pure,
  testée) est dans `expenseForm.js`.
- **« إضافة مصروف »** : au téléphone une barre fixe en bas de l'écran (le bouton d'en-tête n'y est pas répété).
- **Au-dessus de la liste, des cartes REPLIABLES** (`FoldCard.jsx` : ouvertes par défaut, un appui sur le titre
  replie, choix gardé sur l'appareil — `localStorage` `sa.books.expensesHidden`) : « كيف تُحسب الأرقام », « الأرقام
  الرئيسية » (4 tuiles), « تكلفة كل كتاب » (une carte par livre, ses lignes), « حسب الفئة », « حسب الشهر » (à partir de
  deux mois), « المخزون ».
- **Les annonces : UNE ligne** (depuis le 2026-12-08, §6duodecies), au-dessus de « كيف تُحسب الأرقام » : « تكاليف الإعلانات
  في هذه الفترة: … — محسوبة في تكلفة كل كتاب. » (ou « لا تكاليف إعلانات مُدخَلة في هذه الفترة. ») et le lien « صفحة تكاليف
  الإعلانات » ; absente sous « وحدي » (aucune annonce n'y est comptée). La page ne montre plus rien de la dépense Meta : ni
  la note « لا تُدخله هنا », ni l'alerte « سعر الصرف », ni la ligne automatique de « حسب الفئة », ni la part des annonces de
  « حسب الشهر » ; la tuile « مجموع المصاريف » est `summary.spent` (« دون الإعلانات: لها صفحتها »). Dans « تكلفة كل كتاب »,
  la ligne `meta_ads` s'appelle « الإعلانات · حصّة من تكاليف الإعلانات ».
- **La liste « سجلّ المصاريف »** : des CARTES au téléphone, un tableau de six colonnes dès `md` (la note sous le livre,
  l'auteur sous la date : à 1366 px il tient dans sa carte, boutons compris) ; filtres par catégorie et par livre
  (ce dernier dès deux livres) ; suppression confirmée.
- La période commence sur « منذ البداية » (`usePeriod('all')` — l'argument est facultatif, les deux autres pages
  gardent 30 jours).

**Regardé** (2026-12-03) à 390 × 800 et à 1366 × 768 : ajout (quatre genres de saisie), modification et suppression
PAR LE FORMULAIRE contre la vraie API locale ; les chiffres (coût par livre, mois, stock, restant négatif) avec une
réponse SIMULÉE, la base locale n'ayant aucun colis livré. **Pas regardé** : sur un vrai téléphone (clavier d'iOS),
ni avec les vraies commandes et la vraie dépense Meta.

**Depuis le 2026-12-03 (§6decies)** : chaque dépense dit qui l'a payée (`paidBy`) ; « exemplaires livrés » compte aussi
les ventes hors du site ; `scope` choisit le type de vente.

**Limites connues** : `costPerCopy` est par exemplaire livré À CE JOUR — il baisse quand les colis en route arrivent ;
une dépense globale est partagée par exemplaires livrés, pas par chiffre d'affaires ; pas de pièce jointe (facture) ;
les montants s'écrivent avec la virgule des milliers de `formatDa`, comme toute la librairie.

## 6decies. Les types de vente, « مبيعاتي الخاصة », « من دفع », « الحساب بيننا » (2026-12-03)

Owner : « i am the owner the admin, i added a library manager who share profit with me — we sell together and i sell
alone ; the platform supports what we sell together through fb ads, not what we sell together outside the fb ads (in
hand, in a public library…) and not what i sell myself ». Puis : une page de ses ventes personnelles que le
gestionnaire n'ouvre pas ; les chiffres « in total or for type of selling : together or alone » ; sur une dépense,
« the one who pay it (default is the user) » ; et l'accord entre eux.

**Les deux noms à l'écran (owner, 2026-12-03 : « use المؤلف instead of المدير and use مسؤول المبيعات for the other
role »)** : l'administrateur est « المؤلف » dans ces pages, et le rôle `book_manager` s'appelle « مسؤول المبيعات »
partout dans le panneau (il s'appelait « مسيّر المكتبة » jusque-là ; le rôle et les routes ne changent pas de nom).

**Le prix d'une vente hors publicités est TAPÉ à chaque vente (owner, 2026-12-03 : « when we sell the book alone or
together outside the fb ads we define the price, not automatically the price defined on the platform »)** : le
formulaire s'ouvre sur un prix vide et obligatoire ; le prix de la boutique n'y est jamais repris.

### a. Trois types de vente

| Type | D'où il vient | Qui le lit |
|---|---|---|
| `ads` — « معًا · الإعلانات » | les commandes du site LIVRÉES | les deux |
| `direct` — « معًا · مباشر » | `book_direct_sales`, `scope = shared` : de la main à la main, bibliothèque, salon, gros… | les deux |
| `personal` — « وحدي » | `book_direct_sales`, `scope = personal` : l'administrateur seul | l'administrateur SEUL |

Une vente hors du site (modèle `BookDirectSale`, migration `2026_12_03_000005`) : `sold_on`, `book_id`, `quantity`,
`unit_price` (دج), `scope`, `channel` (six clés proposées — `hand`, `library`, `fair`, `school`, `bookshop`, `other` —
ou un texte libre, reproposé ensuite), `note`, et pour `shared` : `seller_percent` (la part convenue « بالمفاهمة » ;
`NULL` = l'accord) et `collected_by` (« من قبض المال »). Elle est payée le jour même : pas d'état, pas de livraison,
elle compte aussitôt.

**Le périmètre vient de la ROUTE, jamais du corps** (`AdminBookDirectSaleController`, `defaults('scope', …)`) :
`GET|POST /admin/book-direct-sales`, `PUT|DELETE …/{id}`, `POST …/{id}/sold` (lignes `shared`) et
`GET|POST /admin/book-personal-sales`, `PUT|DELETE …/{id}`, `POST …/{id}/sold` (lignes `personal`) — les DEUX
portes sont `can:admin`. Une ligne de l'autre périmètre répond 404. Journal : `book_direct_sale.saved` / `.deleted`.

**« البيع المباشر » et « الحساب بيننا » sont à l'administrateur SEUL (owner, 2026-12-03 : « make this part الحساب
بيننا and البيع المباشر visible only for me »)** : leurs routes sont `can:admin`, leurs pages dans `AdminOnlyOutlet`,
leurs liens sans `roles`. Le « مسؤول المبيعات » ne saisit donc plus de vente directe et ne lit plus le compte ; les
ventes ensemble restent comptées dans SES « المصاريف » et « تحليل المبيعات » (carte « حسب نوع البيع », ligne
« معًا · مباشر ») — ce sont des ventes faites ensemble, l'owner n'a pas demandé de les en retirer.

**L'acheteur de chaque vente hors publicités (owner, 2026-12-03 : « i have to specify the personal name or library
and phone number if exist »)** — colonnes `buyer_name` (120) et `buyer_phone` (20), dans les deux périmètres :
`buyerName` est OBLIGATOIRE à chaque création ou modification (NULL seulement sur les ventes d'avant cette règle —
les modifier demande alors le nom), `buyerPhone` est facultatif (« + » permis, 8 chiffres au moins ; vide = NULL).
La page écrit le nom sous la manière de vendre, et le téléphone en lien d'appel (`tel:`).

**Une commande d'abord, vendue ensuite (owner, 2026-12-03 : « enter first the order with default not selled, then
when i get the cash i set as selled »)** — colonnes `status` (`pending` | `sold`) et `ordered_on` :

- une vente se crée `pending` par défaut (le corps peut dire `status: sold`) : elle n'a pas d'encaisseur et ne compte
  NULLE PART — ni revenu, ni exemplaires, ni stock, ni « الحساب بيننا », ni `byType` (`BookDirectSale::scopeSold`, la
  seule requête des calculs) ;
- `POST …/{id}/sold` (« تمّ البيع », `{ date?, collectedBy? }`) : `status = sold`, `ordered_on` = le jour de la
  commande, `sold_on` = aujourd'hui (ou `date`, jamais demain), l'encaisseur = l'utilisateur par défaut (`shared`) ;
  409 si elle est déjà vendue. Le formulaire fait la même chose par `PUT` (le jour tapé est celui de l'encaissement),
  et peut remettre une vente en attente (`ordered_on` et l'encaisseur s'effacent) ;
- la liste montre TOUTES les commandes en attente d'abord, quelle que soit la période, puis les ventes de la
  période ; `summary` ne compte que les ventes, et `summary.pending { sales, copies, amount }` dit ce qui attend ;
- les exemplaires d'une commande ne sortent pas du stock tant qu'elle n'est pas vendue (choix de Claude, dit à
  l'owner : s'ils sont déjà remis à l'acheteur, le stock affiché est plus haut que le vrai jusqu'à l'encaissement) ;
- les ventes saisies avant cette règle sont `sold` (migration `2026_12_03_000009`).

### b. Ce que le gestionnaire ne voit pas

Owner : le gestionnaire ne reçoit rien et ne voit rien de ce qui est vendu seul, et son stock IGNORE ces exemplaires
(« hidden completely » — son stock restant est donc plus haut que le vrai dès qu'une vente personnelle existe ; choix
de l'owner, dit). Côté serveur, UN drapeau : `$seesPersonal` (= `isAdmin()`), passé à `ExpenseAnalytics` et à
`SaleTypes`. Pour le gestionnaire : `scope` forcé à `together` (le paramètre est ignoré), aucune ligne `personal` dans
`byType`, le stock et le premier jour de « منذ البداية » calculés sans les ventes personnelles ; `book-account` est
toujours calculé sans elles. Un test cherche le mot `personal` dans ses réponses.

### c. « المصاريف » et « تحليل المبيعات » par type (`ExpenseAnalytics`, règle 7 de son en-tête ; `SaleTypes`)

- `GET /admin/book-expenses?scope=all|together|mine` (administrateur ; défaut `all`). Un exemplaire « vendu » = livré par
  le site, ou vendu hors du site : `deliveredCopies` et `deliveredBooksRevenue` gardent leur nom et comptent les ventes
  du périmètre. **Les colis, les montants et les annonces (saisies sur « تكاليف الإعلانات » depuis le 2026-12-08, §6duodecies) ne servent que les ventes ensemble** (owner : « when i sell alone i use
  only my own capital ») : sous `mine`, seul le stock par exemplaire est imputé ; un montant global se partage au
  prorata des exemplaires vendus ENSEMBLE. Le stock de l'administrateur compte toujours toutes les ventes, quel que
  soit `scope`. La liste des dépenses, `spent`, `byCategory`, `byMonth`, `byPayer` ne dépendent pas de `scope`.
- Nouveau dans la réponse : `scope`, `people[] { id, name, side }` (les comptes de la porte `books`, l'administrateur
  d'abord), `byPayer[]`, `byType[] { type, sales, copies, revenue }`, et `expense.paidBy`.
- `GET /admin/book-analytics` porte aussi `byType` (filtré par le livre et la période). Le reste de la page reste les
  commandes du site, et la page le dit.

### d. « من دفع » (`book_expenses.paid_by`, migration `2026_12_03_000006`)

Chaque dépense dit qui l'a payée : `paidBy` à l'écriture (un compte `admin` ou `book_manager` ; absent → celui qui
saisit à l'ajout, inchangé à la modification). Les dépenses d'avant : payées par celui qui les avait saisies. **Toutes
les dépenses sont communes** (owner : pas de dépense « personnelle »). Le CÔTÉ d'un compte : `seller` pour un
gestionnaire, `owner` pour tout autre — et pour un payeur dont le compte a été supprimé (`ExpenseAnalytics::side`).

### e. « الحساب بيننا » — la part de chacun (`App\Domain\Books\BookAccount`, la SEULE source de la règle)

`GET /admin/book-account` (`can:admin` depuis le 2026-12-03, `from` / `to` / `all`), sur ce qui est vendu ENSEMBLE dans la période :

1. `cost` = le stock utilisé + les montants de la période + les annonces = le **capital utilisé**, par côté : un montant
   à qui l'a payé ; le stock utilisé d'un groupe (§6nonies b.1) aux payeurs de ce groupe, au prorata de ce que chacun en
   a payé (owner : l'impression est un coût ET le capital de qui l'a payée) ; les annonces — depuis le 2026-12-08 chaque
   paiement saisi sur « تكاليف الإعلانات » (§6duodecies), à SON jour, et non plus la dépense lue chez Meta — selon la
   règle datée `book_ad_payers` (`POST /admin/book-ad-payer`, `can:admin` : à partir d'un jour, le gestionnaire paie x %). Sans
   règle : **le gestionnaire paie tout** (owner : « the default is the manager… give us the ability to be flexible »).
2. `profit` = valeur des livres vendus ensemble − `cost`. **≤ 0 : `shares` est `null`** — la page montre la perte et ne
   calcule aucune part (owner).
3. `profit` > 0 : la part du **capital** (65 %) se partage au prorata du capital de chaque côté ; la part du **travail**
   (35 %) est répartie sur les ventes au prorata de leur valeur, chaque tranche entre le vendeur (sa part pour CETTE
   vente) et l'écrivain (le reste). La part du vendeur : 40 % (site, vente directe), 50 % pour UNE vente de plus de 80
   exemplaires (« بالجملة »), ou le % tapé sur la vente (« بالمفاهمة »).
4. **L'accord est daté et modifiable** (`book_share_rules`, `POST /admin/book-share-rule`, `can:admin` ; owner : « the
   shares could be edited later after 1000 sold copies of the book ») : `capitalPercent`, `sellerPercent`,
   `wholesalePercent`, `wholesaleAbove` à partir d'un jour ; sans ligne, `BookShareRule::DEFAULTS` (65 / 40 / 50 / 80).
   La part du vendeur d'une vente est celle de l'accord DU JOUR de la vente (une commande : le jour où elle a été passée,
   à Alger). Le partage capital / travail d'une période suit l'accord de son DERNIER jour ; `ruleChangedInPeriod` signale
   un changement dans la période (la page conseille une période par accord). Le seuil des 1000 exemplaires n'est pas
   surveillé : l'administrateur pose la nouvelle ligne le jour venu.
5. `collected[]` : qui tient l'argent des ventes hors du site. **Pas de solde ni de versements entre eux** (owner :
   « shares only for now ») — l'argent des commandes du site (le transporteur) n'est pas suivi ici.

**Exemple vérifié au dinar par `BookDirectSalesTest::test_la_part_de_chacun`** : valeur 327 800 دج (96 exemplaires du site,
100 en gros, 10 en bibliothèque, 5 « بالمفاهمة » à 20 %) ; capital 88 850 (propriétaire : impression 211 × 350, design)
et 41 200 (vendeur : emballage, transport, annonces 31 400 — depuis le 2026-12-08 deux paiements saisis de 157 $ à
100 دج, et non plus une dépense lue chez Meta : mêmes دج, mêmes chiffres) ; bénéfice 197 750 ; capital 128 538 → vendeur 40 721 ; travail 69 212,
part pondérée du vendeur 43,42 % → 30 050 ; parts : 126 979 et 70 771.

Les arrondis : la part du vendeur est arrondie, celle du propriétaire est le reste — les deux font le total.

### f. Les pages

- « البيع المباشر » `/admin/livres/ventes-directes` et « مبيعاتي الخاصة » `/admin/livres/mes-ventes` (toutes deux
  dans `AdminOnlyOutlet` ; liens sans `roles`) : UNE page, `pages/admin/books/BookDirectSales.jsx` (`scope`), sa feuille
  `DirectSaleSheet.jsx`, sa logique `directSaleForm.js` — pensées pour le téléphone comme « المصاريف ». Le
  formulaire s'ouvre sur l'état « طلب » ; une commande porte la pastille « لم يُبَع بعد » et le bouton vert
  « تمّ البيع » (confirmation) ; un bandeau dit le montant qui attend.
- « الحساب بيننا » `/admin/livres/compte-commun` (`BookAccount.jsx`, `AdminOnlyOutlet`) : les tuiles, le capital par côté, le partage, la
  part du vendeur par manière de vendre, l'accord et la règle « من يدفع الإعلانات؟ » (les deux formulaires pour
  l'administrateur seul). La réponse porte `ads { hasCosts }` (depuis le 2026-12-08 ; avant `{ hasRate, hasSpend }`) :
  aucun paiement d'annonces saisi dans la période → une ligne discrète et le lien « صفحة تكاليف الإعلانات » dans la carte
  de la règle (l'alerte « سعر الصرف » n'existe plus).
- « المصاريف » : « من دفع » dans la feuille, la liste (filtre) et la carte « حسب من دفع » ; « نوع البيع »
  (الكلّ · معًا · وحدي, administrateur seul) et la carte « حسب نوع البيع » (`SaleTypes.jsx`, aussi dans
  « تحليل المبيعات »).

## 6undecies. « صفحات الزوار » — les pages publiques depuis le tableau de bord (2026-12-05)

Owner : « when we enter the dashboard we cannot access the visitor pages, especially the purchase page — add easy
access to the purchase page for the library manager, and for the admin all the visitor pages ». « عرض الموقع » menait
à « / », que `HomeRedirect` renvoie à l'espace d'un compte connecté.

- **Le menu** `components/admin/VisitorPagesMenu.jsx`, en pied de la barre latérale (à la place de « عرض الموقع ») et
  dans le tiroir du téléphone : la page d'achat de chaque livre PUBLIÉ (« صفحة الشراء — titre », lus à la première
  ouverture du menu) et « كل الكتب » pour les deux rôles ; l'administrateur a en plus l'accueil, la méthode, « من
  نحن », la FAQ, le contact, le guide « حماية الجهاز », la confidentialité et les CGU. Chaque lien s'ouvre dans un
  NOUVEL onglet avec `?apercu=1` (`staffPreview.js › previewPath`) : le tableau de bord reste ouvert.
- **L'accueil** : `HomeRedirect` montre la page d'accueil à un `admin` ou `book_manager` quand l'adresse porte
  `?apercu=1` (sinon il le renvoie à son espace, comme avant).
- **Les chiffres des annonces ne sont pas faussés** : le menu MARQUE l'appareil (`localStorage.sa_staff_device`,
  `markStaffDevice`). Sur un appareil marqué, ou pour une adresse `?apercu=1`, le Pixel ne part pas (ni le `PageView`
  du `<head>` — `earlyPageViewScript` lit la même marque —, ni les événements de React) et les pas de visite (§6septies)
  non plus (`pageSteps.js › sendStep`). **Une COMMANDE, elle, part toujours** (une commande saisie pour un client est
  une vraie commande ; son `Purchase` Pixel ne part pas depuis un appareil marqué). La marque reste sur l'appareil ;
  pour la retirer : effacer les données du site dans le navigateur.

## 6duodecies. « تكاليف الإعلانات » — le coût des annonces saisi à la main (2026-12-08)

Owner (2026-12-08) : « separate the ads cost from المصاريف page → i will enter them manually specifying how much in
dollars and the price of dollar in DA ».

**Pourquoi (lecture de Claude, pas les mots de l'owner)** : jusque-là le coût des annonces de « المصاريف » et de
« الحساب بيننا » était LU chez Meta (`meta_ad_insights`, chaque jour converti par la table datée `meta_ad_rates` —
`ExpenseAnalytics` règle 3, `BookAccount` règle 2). L'owner achète ses dollars à un prix qui change à chaque achat : il
écrit lui-même chaque paiement — tant de dollars, à tel prix du dollar — et c'est cela, le coût.

### a. Un paiement — table `book_ad_costs` (migration `2026_12_08_000001`, modèle `BookAdCost`)

`spent_on` (jour), `usd` (décimal 10,2, > 0), `rate` (décimal 8,2 : دج pour 1 $, > 0), `amount` (دج entiers =
round(usd × rate), calculé par le SERVEUR — `BookAdCost::amountOf`, après arrondi de `usd` et `rate` à 2 décimales ;
jamais reçu), `note` (255, facultative), `created_by` (`NULL` si le compte est supprimé), horodatage. **Pas de « من
دفع »** : qui paie les annonces reste la règle datée `book_ad_payers` (§6decies e — sans règle, le gestionnaire paie
tout), appliquée à chaque paiement selon SON jour.

### b. Où il compte

- **« المصاريف »** (`ExpenseAnalytics`, règle 3) : Σ `amount` des paiements de la période = un montant GLOBAL compté en
  entier dans la période de son jour, partagé entre les livres au prorata des exemplaires vendus ensemble (ligne
  `meta_ads`, base `ads`), jamais sous « وحدي » ; il entre dans `summary.cost`, `costPerCopy`, `profit` et les lignes par
  livre. La page n'en montre qu'une ligne et le lien (§6nonies d) ; `adCosts { count, usd, amount }` dans la réponse.
  `all` part aussi du premier paiement.
- **« الحساب بيننا »** (`BookAccount`, règle 2) : la ligne de capital `meta_ads`, chaque paiement partagé par
  `BookAdPayer::percentOn($rules, son jour)`.
- **« الإعلانات »** (§6sexies) : RIEN ne change dans ses chiffres — elle compare toujours la dépense lue chez Meta
  (convertie par `meta_ad_rates`) aux commandes, jour par jour et annonce par annonce ; c'est l'analyse, pas la
  comptabilité. Une ligne discrète sous le taux de change renvoie à cette page. `meta_ad_rates` et sa route restent.
- La dépense lue chez Meta, seule, n'est plus un coût nulle part (`BookExpensesTest::test_la_depense_meta_seule_n_est_plus_comptee`).

### c. API (`can:books`, `AdminBookAdCostController` — l'administrateur ET le gestionnaire écrivent, modifient, suppriment)

- `GET /admin/book-ad-costs` — `from?` / `to?` / `all?` (`SalesAnalytics::period`, 3660 jours au plus ; `all` part du
  premier paiement). Répond `{ from, to, days, costs[] { id, date, usd, rate, amount, note, by, createdAt }` (la plus
  récente d'abord), `summary { count, usd, amount, avgRate }` (`avgRate` = Σ دج ÷ Σ $, 2 décimales, `null` sans
  paiement), `byMonth[] { month, usd, amount }` (les mois qui ont un paiement), `lastRate` (le prix du dernier paiement
  saisi, toutes périodes — il préremplit le formulaire d'un ajout ; `null` s'il n'y en a aucun) `}`.
- `POST /admin/book-ad-costs` (201, `{ cost }`), `PUT …/{id}` (`{ cost }`), `DELETE …/{id}` (204) : `date` (Y-m-d, pas
  après aujourd'hui à Alger), `usd` (nombre > 0, 1 000 000 au plus), `rate` (nombre > 0, 100 000 au plus), `note?`.
  Un nombre qui s'arrondit à 0 (0,001) est refusé comme 0. Journal : `ActivityLogger::BOOK_AD_COST_SAVED` (avant →
  après) / `BOOK_AD_COST_DELETED`.

### d. La page `/admin/livres/cout-publicites` (`pages/admin/books/BookAdCosts.jsx`, lien « تكاليف الإعلانات »)

Administrateur ET « مسؤول المبيعات » (`roles: BOOKS_ROLES`, juste après « الإعلانات »). Faite sur le modèle de
« المصاريف » et AVEC ses pièces (`usePeriod('all')` + `PeriodFilter`, `Tile`, `FoldCard`, `ByMonth` de `expenseFigures.jsx`
— paramétré par `id` / `title` / `name` —, `field` / `fieldLabel` de `ExpenseSheet.jsx`, les boutons de ligne de
`ExpenseList.jsx`, `formatDa`) ; téléphone d'abord :

- une phrase : à quoi sert la page, et que ces montants entrent dans le coût de chaque livre et « الحساب بيننا » ;
- la période (« منذ البداية » par défaut) ; trois tuiles (le total en دج et le nombre de paiements, le total en dollars,
  le prix moyen du dollar réellement payé) ; « حسب الشهر » à partir de deux mois ; la liste « سجلّ الدفعات » — des
  cartes au téléphone, un tableau dès `md` (date + auteur, dollars, prix du dollar, دج, note, modifier / supprimer avec
  confirmation) ; « إضافة تكلفة » en barre fixe au téléphone ;
- la feuille `AdCostSheet.jsx` (`Modal sheet`, pied fixe « حفظ », champs de 16 px / 48 px) : les dollars (clavier
  décimal), le prix du dollar en دج (prérempli par `lastRate` à l'ajout, modifiable), le montant EN DIRECT sur une
  ligne qui ne se coupe jamais (« 50 $ × 245 = 12,250 دج »), la date (aujourd'hui), la note. Chiffres arabes et virgule
  décimale acceptés (`expenseForm.js › cleanNumber`, exporté pour elle). La logique pure : `adCostForm.js` (testée).
- Les dollars s'écrivent à 2 décimales suivis de « $ » (`formatUsd`) ; les دج avec `formatDa`, comme toute la librairie.

### e. Ce qui est un choix de Claude, pas de l'owner (à lui dire)

1. Le coût de chaque livre (`cost`, `costPerCopy`, `profit`) et « الحساب بيننا » COMPTENT toujours les annonces,
   désormais depuis les paiements saisis — un seul endroit pour le retirer (`ExpenseAnalytics::build`, `$chargedAds`).
2. Qui a payé reste la règle datée `book_ad_payers` : un paiement n'a pas de « من دفع ».
3. Un paiement compte EN ENTIER dans la période de son jour : une recharge payée le 1er qui nourrit dix jours d'annonces
   est entièrement sur le 1er.
4. La page « الإعلانات » garde les chiffres de Meta (dépense × `meta_ad_rates`) : elle peut donc dire un autre montant
   que « تكاليف الإعلانات ».

Aussi : la puce `ads` n'est plus proposée à l'ajout d'une dépense (§6nonies a) — une ancienne dépense `ads` reste
comptée comme une dépense ordinaire, EN PLUS des paiements saisis ici : si l'owner en avait saisi, il faut la supprimer
pour ne pas compter deux fois.

**PAS regardé** (2026-12-08) : ni la nouvelle page ni « المصاريف » changée n'ont été vues à l'écran (aucun serveur de
développement de ce dépôt ni API locale ne tournait). Ce qui a tourné : les tests PHP (`BookAdCostsTest`,
`BookExpensesTest`, `BookDirectSalesTest`, `BookAdsTest`, `BookManagerTest`) et web (`adCostForm`, `expenseForm`,
`bookService`, `adminServices`), ESLint, `check:unused`, `check:unreached`. À regarder à 390 px et à 1366 × 768.

## 7. Tests

`apps/api/tests/Feature/BookStoreTest.php › test_pas_de_reponse_compte_les_appels_et_un_changement_se_reprend`
(§2nonies : un appel par passage à « Pas de réponse », « +1 » sans changer l'état, 422 sous 0, `previousCallStatus`
dans la liste des annulées, la reprise remet état et nombre, un événement par changement du nombre) ; côté web
`pages/admin/books/deskText.test.js` (`deskText`, `matchesFixed`) et `features/books/staffPreview.test.js`
(`previewPath`, la garde du script du `<head>` avant `PageView`).

`apps/api/tests/Feature/BookOrderFiltersTest.php` (§4 : la période en jours algériens — 23 h 30 et 00 h 30 à Alger —
et 422 ; les téléphones en double comptés, marqués `samePhoneCount`, un double terminé compris, `duplicates=1` groupé par
téléphone ; toute commande se supprime, livrée comprise, sauf un colis chez le transporteur) ; côté web
`pages/admin/books/OrderFilters.test.js` (le jour d'Alger, les périodes en un clic, une période relue de l'adresse).

`apps/api/tests/Feature/BookOrderExportTest.php` (§2undecies : gestionnaire et administrateur → 200, BOM, en-tête,
une ligne par ligne de commande dans l'ordre, date et heure d'Alger, montants, libellés des états, téléphone
`0555 12 34 56`, annonce et campagne, aucun `DRAFT-`, journal ; période en jours algériens et 422 ; formule neutralisée,
guillemet doublé, CRLF ; enseignant et élève 403) ; le balayage `AdminAuthorizationTest` couvre la route par le préfixe
`book-orders` ; côté web `pages/admin/books/orderExport.test.js` (jour d'Alger, période, nom du fichier, lien temporaire).

`apps/api/tests/Feature/BookDirectSalesTest.php` (§6decies : une vente ensemble saisie, montant
calculé, gros et part convenue, périmètre de la route ; les ventes personnelles fermées au gestionnaire — 403, 404 —
et absentes de ses dépenses, de son stock, de son analyse et du compte ; « من دفع » ; la part de chacun au dinar ; la
règle Meta datée et une perte ; l'accord modifié à partir d'un jour ; une commande ne compte qu'une fois vendue —
liste, résumé, stock, compte, `byType`, « تمّ البيع », 409, retour en attente) ; `AdminAuthorizationTest` :
`book-direct-sales`, `book-account`, `book-personal-sales`, `book-ad-payer`, `book-share-rule` fermés au gestionnaire.

`apps/api/tests/Feature/BookExpensesTest.php` (§6nonies : administrateur et gestionnaire lisent / créent / modifient /
suppriment, élève et enseignant refusés, validation, montant d'une unité calculé par le serveur, les règles du coût
sur de petits nombres — tirage, emballage global, montant direct et partagé entre deux livres, annonces saisies
(`BookAdCost`, depuis le 2026-12-08 ; plus de ligne automatique dans `byCategory` / `byMonth`), groupe du livre devant le
global, stock restant, période qui exclut un vieux montant mais garde le prix d'un vieux tirage ; la dépense Meta seule
— insights + taux — n'est plus comptée, un paiement saisi l'est, `all` part du premier paiement) ;
`AdminAuthorizationTest` : `book-expenses` dans les routes de la librairie ; côté web
`pages/admin/books/expenseForm.test.js` (présélections, seul livre, validation, total en direct, corps envoyé,
filtres, repli) et `features/books/bookService.test.js`.

`apps/api/tests/Feature/BookAdCostsTest.php` (§6duodecies : administrateur et gestionnaire ajoutent / modifient /
suppriment, montant calculé par le serveur et arrondi, enseignant / élève / anonyme refusés, date de demain à Alger,
zéro, négatif, trop grand, arrondi à 0, résumé, prix moyen, `byMonth`, `lastRate`, période et `all`, journal avant →
après) ; `BookDirectSalesTest` nourrit la part de chacun et la règle datée par des paiements saisis (mêmes دج, mêmes
chiffres) et vérifie qu'ils ne comptent pas sous « وحدي » ; `AdminAuthorizationTest` : `book-ad-costs` ouvert au
gestionnaire ; côté web `pages/admin/books/adCostForm.test.js` (prix prérempli, montant en direct, chiffres arabes et
virgule, validation, corps sans montant, formats), `expenseForm.test.js` (la puce `ads` retirée à l'ajout, gardée pour
une ancienne dépense), `features/books/bookService.test.js` et `services/admin/adminServices.test.js` (le lien dans
le menu du gestionnaire).

`apps/api/tests/Feature/BookWhatsappTest.php` (§6octies : texte par défaut puis enregistré, administrateur et
gestionnaire admis, élève et anonyme refusés, texte vide refusé, les trois états, date d'envoi, événement, filtre) ;
côté web `pages/admin/books/whatsappMessage.test.js` (variables, valeurs absentes, numéro international, lien).

`apps/api/tests/Feature/BookEventsTest.php` (§6septies : chaque étape comptée et incrémentée au jour algérien, source
classée comme celle d'une commande — annonce, Meta, autre, inconnue, source absurde acceptée —, livre inconnu ou en
brouillon 404, étape inconnue 422, aucune colonne ni valeur personnelle gardée, limiteur à part) ; `BookAdsTest`
(`summary.steps` toutes sources et Meta, `since` hors période) et `BookAnalyticsTest` (les trois étapes en tête de
l'entonnoir, filtrées par livre, `funnelSince`) ; côté web `analysisInsights.test.js` (`stepsCoverage`, `funnelBars`) et
`adsInsights.test.js` (`adsFunnel` : ordre, nouvelle base, coupure quand le comptage ne couvre pas la période).

`apps/api/tests/Feature/BookAdsTest.php` (§6sexies, Meta SIMULÉ par `Http::fake` : sans identifiants, lecture en deux
pages, relecture sans doublon, jeton refusé → 422 lisible sans le jeton, historique du taux et conversion avant /
après un changement, sans taux, source d'une commande et d'un brouillon nettoyée — une source absurde crée quand même
la commande —, source du brouillon gardée, les quatre genres, compteurs par annonce et par source, annonce avec
commandes sans dépense, élève et anonyme refusés) ; côté web `features/books/adSource.test.js` (dernier clic, 7 jours,
`fbclid` jamais gardé) et `pages/admin/books/adsInsights.test.js` (ratios `null` sans dénominateur, seuils).
`AdminAuthorizationTest` : `book-ads` ET `book-delivery-fees` (oublié jusque-là, le balayage échouait) sont dans la
liste des routes de la librairie.

`apps/api/tests/Feature/BookAnalyticsTest.php` (§6quinquies : prix comparés par jour, jours et heures algériens,
incomplètes à part, `all=1`, accès refusé hors `can:books`) ; `apps/web/src/pages/admin/books/analysisInsights.test.js`
(les conclusions et leurs seuils) ; la correction du client d'une commande à tout moment est dans `BookStoreTest`.

`apps/api/tests/Feature/BookStoreTest.php` (vitrine, prix figé, validation,
pot de miel, états, livraison — frais par wilaya et par mode, frais du client ignoré,
wilaya non servie ; depuis le 2026-12-02 (`tests/Support/CarrierPlacesFixtures.php` remplit la copie du
transporteur) : wilayas, communes et bureaux de la copie, bureau obligatoire au retrait, commune du transporteur
exigée, mode / bureau / wilaya changés par l'administration —, paiements, statistiques, interdiction élève ;
depuis le 2026-11-28 : commandes incomplètes — brouillon au seul téléphone, refusé sans téléphone
valide, mise à jour par jeton puis par numéro, pot de miel, rien après une vraie commande récente,
l'envoi convertit le brouillon en UNE commande, les portées portant les deux genres, le filtre
`kind` et `scope=all`, chiffres sans les incomplètes et valeur des livres, complétion qui fait d'elle une commande
toute seule (colis refusé tant qu'un champ manque ; route de conversion disparue), une ligne complète
expédiée devient commande, suppression, limiteur à part — ; « Livrée » encaisse (2026-11-29) : ligne
automatique = total, retirée au retour à « en livraison » ou « retour », ajustée quand le frais change,
réduite au reste d'un paiement saisi avant, absente après un paiement complet, non supprimable à la
main, jamais sur une ligne incomplète, rattrapage de la migration ; prix : première ligne à la création, rien si inchangé, ancienne
commande gardée / nouvelle au nouveau prix, chiffres par prix, mise à jour générale par le même
chemin, droit du gestionnaire) ;
depuis le 2026-11-29 aussi : numéros A-001 qui se suivent, ligne incomplète sans numéro puis le suivant,
numéro supprimé jamais redonné, renumérotation (ordre, ancien numéro gardé et cherchable, compteur,
second passage sans effet), « منذ آخر زيارة » par compte ; `tests/Unit/Books/OrderNumberTest.php` (les
bords 1, 100, 101, 2600, 2601) ; `AdminPushTest` (numéro court, `topic`, TTL de 3 jours, urgence,
`tag` par commande) ; `AuthenticationFlowTest` (jeton du tableau de bord glissant : utilisé au jour 29
→ vivant au jour 40, inutilisé 31 jours → 401 ; élève : 30 jours absolus ; une seconde connexion ne
révoque pas le téléphone ; la déconnexion ne révoque que son jeton) ;
`features/books/delivery.test.js`, `features/books/orderDraft.test.js`, `features/books/serviceWorker.test.js`,
`pages/admin/books/orderScope.test.js`, `pages/admin/books/liveRefresh.test.js` et
`context/sessionRules.test.js` côté web ;
`tests/Feature/BookCarrierSyncTest.php` (2026-12-05, §2decies, transporteur simulé : colis en préparation modifié par `PUT` avec tout le colis et le même numéro, une correction qui ne touche pas le colis n'appelle personne, refus gardé et montré puis « صُحِّح يدويًا », colis prêt → réclamations livraison et montant, pas rouvertes, « Traité » met d'accord et « Refusée » reste à la main, guichet fermé réessayé à la relecture, autre wilaya à la main, colis sorti de préparation chez le transporteur → réclamation) ;
`tests/Feature/BookCarrierTest.php` (2026-11-30, transporteur SIMULÉ par `Http::fake` : options, sans
clés, envoi à domicile et au bureau, commande non confirmée refusée, rattachement par numéro de suivi,
refus de ligne en 201, un seul colis, réponse perdue reprise sans
doublon, relecture → état et encaissement, correction à la main gardée, prêt, suppression, classement,
élève refusé ; depuis le 2026-12-02 : la copie des lieux remplie par l'API au premier besoin puis plus aucun appel,
commande ancienne renommée au nom du transporteur, lien Google Maps construit, prix changé noté / annoncé / lu) ;
le balayage `AdminAuthorizationTest` couvre les routes `/admin/book*` et prouve que le
gestionnaire `book_manager` n'ouvre QUE la librairie et son compte ; `BookManagerTest`
(création, adresse prise, suspension, mot de passe réédité) ; côté web
`services/admin/adminServices.test.js` (porte `/admin`, navigation filtrée par rôle).
