# Installer et utiliser IMPERIUM RDC — pilote PWA v0.9 publiée

## Mise à jour centrale · version 0.9

Quand une nouvelle version complète est prête, une fenêtre centrale **Mise à jour requise** s’ouvre automatiquement. Choisissez **Mettre à jour maintenant** ; les dossiers enregistrés et les préférences sont conservés. Une version déjà téléchargée peut être activée hors connexion. En cas d’erreur, le bouton est réactivé et une vérification peut être relancée.

Si un formulaire de création est ouvert, choisissez **Terminer ma saisie**, enregistrez votre courrier puis appliquez la mise à jour qui revient automatiquement. Une activation depuis un autre onglet n’efface pas cette saisie. Échap et le fond ne ferment pas la demande de mise à jour.

Une session ouverte sur une version antérieure à ce dispositif doit être rouverte ou actualisée une première fois en ligne pour recevoir le nouveau code. Vérifiez **Version 0.9** sur la connexion ou dans le menu. Aucun effacement des données ou réinstallation n’est nécessaire.

## Animations dans la version 0.9

Dans **Paramètres → Animations de l’interface**, choisir système, complètes ou réduites. La préférence est conservée dans ce navigateur, reste disponible après rechargement hors connexion et peut être changée sans interrompre un téléchargement. Le réglage de réduction de l’appareil et les couleurs forcées restent prioritaires. La mise à jour 0.9 conserve l’identité /SIGCP/, les icônes et les données locales du pilote.


Guide actualisé le 4 décembre 2026. Édition **0.9 publiée**, avec préférence de mouvement persistante et recette de la PWA publique. Voir le [rapport de validation et ses limites](VALIDATION_REPORT.md). Les contrôles des éditions 0.6 et antérieures conservés plus bas sont historiques.

Adresse : [IMPERIUM RDC / SIGCP](https://propheticpowerfulman.github.io/SIGCP/).

La PWA fournit un accès web et, lorsque le navigateur le permet, une icône et une fenêtre d’application. Le pilote ne collecte pas de mot de passe institutionnel. L’entrée par profil est une démonstration locale ; elle n’est ni une authentification OIDC/MFA, ni une habilitation serveur.

## Historique de vérification de la publication 0.6

La [CI de la PR 6, run 46393395763](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46393395763), tâche build `141761196216`, a réussi : **62 tests Node, 34 parcours Chromium et une capture facultative ignorée**, audit npm sans vulnérabilité signalée, typage strict et compilation de production. La PR a été fusionnée dans `main`, source `b52bcd0cc80b1179a928b0a1343aee896e33c0a6`. Sept parcours ciblés ont également réussi localement.

Le [workflow de publication main 46394172025](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46394172025) a réussi : tâches build `141763834131` et deploy `141764596276`, artefact `15364664051` de 4 721 315 octets, **62 tests Node et 34 parcours Chromium réussis**, une capture facultative ignorée, audit npm à zéro. La publication a abouti le 30 novembre 2026 à 09:51:08 UTC.

La version servie a été contrôlée sur **19 URL HTTP 200**, avec MIME corrects et SHA-256 identiques au `dist`. Le site référence `index-CUnNY4uk.js` et `index-BP1UKWf3.css`, et le cache statique `7678f4b3332f647e3da6` contient **16 ressources**, dont le seul PDF public de présentation. Le manifeste conserve `/SIGCP/` pour `id`, `start_url` et `scope`, `standalone`, les nouvelles icônes rondes `any` et la variante `maskable`. Le PDF est servi en `application/pdf`. Le contrôle navigateur hors connexion public reste distinct de ces vérifications HTTP.

Le dossier final contient **35 pages, 29 captures réelles et 35 signets**, avec rendu et relecture de toutes les pages. Il mesure **4 420 731 octets**, SHA-256 `a2dc0448b6d2d13a7df712210343aa53a7987b2d126fa64f5845a35eab5b0a69`. Les exemplaires du dépôt et du site sont identiques. Ces contrôles documentaires ne signifient pas qu’une installation native a été exécutée sur chaque appareil.

Les **trois contrôles navigateur publics sont réussis**, sans retry, échec fluctuant ni test ignoré : téléchargement depuis la connexion avec identité des octets du PDF publié ; PDF depuis le menu au format téléphone, hors connexion et cache HTTP désactivé, avec réponse partielle `Range` 206 ; coque hors connexion, service worker actif, CSS, images, 42 dossiers fictifs et IBM Plex Sans chargée en 400/700. Les durées des tests sont respectivement 55,868 s, 46,425 s et 17,383 s ; l’exécution complète a duré 182,785 s. Ces chiffres décrivent cet essai, sans constituer une mesure générale de performance ni une installation native sur chaque appareil.

Voir [le relevé de publication](proofs/v06-public-proof.json), [la preuve des trois contrôles publics](proofs/v06-public-offline-proof.json), [la preuve des icônes](proofs/v06-icons-proof.json), [la preuve du PDF](proofs/v06-pdf-proof.json) et [l’inventaire des captures](screenshots/v06-captures.json).

## Historique vérifié 0.5 et éditions antérieures

Historique distinct de la **0.5.0 validée et publiée** : le [workflow main 46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706), révision `7228537ffd7bb8a878bd4a7dc59f101b2018ceb5`, a réussi : 56 tests Node, 27 parcours Chromium, une capture conditionnelle ignorée, typage strict, audit npm à zéro et compilation de production. Les tâches build et deploy sont réussies. Six parcours locaux ciblés ont également réussi.

La publication 0.5.0 a été contrôlée en HTTP 200 sur 11 URL : page, bundles `index-bUe3Y4zq.js` et `index-gEAy0Yuk.css`, manifeste, service worker, icônes, emblème et deux polices WOFF2. Les empreintes SHA256 correspondent aux fichiers construits localement. Les polices sont servies en `font/woff2`. Le manifeste utilise `/SIGCP/` pour `id`, `start_url` et `scope`, avec le mode `standalone` et trois icônes ; le cache statique `9254ae3987de1470e885` contient 13 ressources. Ces contrôles attestent la version web servie, sans prouver une installation native sur toutes les plateformes.

Le contrôle public hors connexion du 30 novembre 2026 a réussi en **une tentative effective** dans Chromium, cache HTTP désactivé : service worker actif, rechargement du tableau de bord avec ses 42 dossiers fictifs, styles et images présents, IBM Plex Sans chargée et graisses 400/700 vérifiées. Voir [la preuve de publication](proofs/v05-public-proof.json) et [la preuve du contrôle hors connexion](proofs/v05-public-offline-proof.json). Ce résultat porte sur ce parcours exécuté ; chaque appareil destiné à la séance doit encore être préparé en ligne.

Historique 0.4.0 : la [CI main 0.4.0](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45986496672), révision `be9463cd13cc596ac63e0e4a190b02272a14c223`, a réussi : 47 tests Node, 23 parcours Chromium, un scénario de captures conditionnel ignoré, audit npm à zéro, typage et construction stricte réussis. La publication a été vérifiée en HTTP 200 pour la page, les deux bundles exacts, le manifeste, le service worker, les icônes et l’emblème. Ces contrôles concernent la 0.4.0 ; ils ne constituent ni la recette de la 0.5.0, ni une installation native effectuée sur chaque appareil ou navigateur.

Historique 0.3.1 : la [CI main 0.3.1](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45886138008), source `1bee9bf2f77728652758725e404b1aaa1ca68475`, a réussi : 32 tests Node, 19 parcours Chromium, un scénario de captures ignoré, audit npm à zéro et construction stricte réussie. La publication de cette révision a été vérifiée en HTTP 200 pour la page, les bundles attendus, le manifeste, le service worker, l’icône 512 et l’emblème. Ces preuves concernent le pilote web/PWA ; elles ne constituent pas une installation native exécutée sur toutes les plateformes.

Historique distinct : la version publiée v0.3 a été contrôlée le 26 novembre 2026 : accès HTTPS, manifeste, service worker et icônes attendus accessibles. La [CI de publication](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45881652536) est réussie. Cette vérification historique ne constitue pas la recette de la v0.5.0 et ne garantit pas une installation native sur chaque appareil ; utilisez la procédure adaptée ci-dessous.

## Icône circulaire et mise à jour 0.6

Les icônes ordinaires 192/512 et le favicon de cette édition présentent un sceau rond avec un extérieur transparent. L’image d’origine et l’inscription complète sont conservées. Une variante distincte `maskable` protège le médaillon dans la zone sûre et conserve un fond plein ; la variante Apple affiche aussi le sceau rond sur fond plein.

La forme finale du raccourci dépend du navigateur et du système : Android, iOS ou un lanceur peuvent appliquer leur propre cercle, carré arrondi ou autre masque. L’icône fournie exprime la forme circulaire du logo ; elle ne peut pas contraindre la géométrie de tous les emplacements du système. [Spécification des masques et de la zone sûre](https://w3c.github.io/manifest/#icon-masks), [rôle des icônes de manifeste](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/icons).

Pour recevoir l’édition publiée, revenir en ligne, enregistrer les formulaires puis accepter **Nouvelle version** lorsqu’elle apparaît. Les icônes du manifeste ont des noms distincts `icon-round-192.png` et `icon-round-512.png`. Une icône déjà épinglée peut se mettre à jour plus tard que la page ; le délai est contrôlé par la plateforme. Si elle reste ancienne, fermer puis rouvrir l’application et consulter sa gestion d’installation. Ne pas effacer les données locales pour changer l’icône.

## Depuis le bouton de l’application

1. Ouvrir la version publiée en ligne sur l’appareil concerné.
2. Choisir **Installer l’application**, sur la page d’entrée ou dans l’espace du pilote.
3. Si le navigateur a fourni une proposition native d’installation, lire puis confirmer sa fenêtre système. Le choix peut aussi être annulé.
4. Sans proposition native disponible, le bouton ouvre un guide correspondant à l’appareil ; suivre la procédure manuelle ci-dessous. Ce guide ne signifie pas que l’application est déjà installée.

Le mécanisme de proposition programmatique dépend de l’événement du navigateur ; il n’est pas universel, notamment sur iOS. Le site reste utilisable dans un onglet lorsque l’installation n’est pas proposée. [MDN : conditions d’installation et proposition native](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable).

## Choisir la procédure adaptée

| Appareil | Procédure à essayer | Résultat à vérifier |
| --- | --- | --- |
| Windows, macOS ou Linux avec Chrome | Icône Installer dans la barre d’adresse, si présente ; sinon menu du navigateur, puis la commande d’installation de la page comme application. Confirmer la fenêtre proposée. | Lancer IMPERIUM RDC depuis l’icône créée. [Aide Chrome](https://support.google.com/chrome/answer/9658361?hl=fr). |
| Ordinateur avec Edge | Utiliser l’icône d’installation ou la commande d’installation du menu, puis confirmer. | Vérifier l’ouverture dédiée. Les libellés varient selon la version. [MDN : installation des applications web](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing). |
| Android avec Chrome | Ouvrir le menu puis **Installer l’application** ou **Ajouter à l’écran d’accueil**, selon ce que le navigateur propose. | Vérifier l’icône et son lancement ; le type d’intégration dépend de l’appareil et du navigateur. [MDN : différences de prise en charge](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable). |
| iPhone ou iPad | Ouvrir le site dans Safari, puis **Partager** et **Ajouter à l’écran d’accueil**. Confirmer le nom ; choisir l’ouverture comme app si cette option est proposée. | Ouvrir l’icône ajoutée. [MDN : installation sur écran d’accueil](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing). |
| Mac avec Safari | Sur macOS Sonoma ou ultérieur, menu **Fichier**, puis **Ajouter au Dock**. | Vérifier l’icône dans le Dock. Sur un système plus ancien, utiliser l’accès web ou un navigateur compatible. [MDN : prise en charge Safari](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable). |
| Navigateur sans installation proposée | Conserver l’accès web et éventuellement un favori ; essayer Chrome ou Edge si l’installation est souhaitée. | Ne pas confondre un favori avec une installation native. [MDN : installation et raccourcis](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing). |

L’installation n’a pas été démontrée sur chaque combinaison de système et de navigateur. Les étapes ci-dessus décrivent les voies usuelles ; les résultats réellement exécutés sur le pilote doivent figurer dans le rapport de validation.

## Prendre en main le pilote sur petit écran

Sur téléphone, l’accès par profil passe au premier plan. Dans l’espace du pilote, utiliser la navigation rapide inférieure pour les destinations présentes, et le menu complet pour le reste. Les cartes de courrier facilitent la lecture et l’ouverture d’un dossier sans dépendre d’un grand tableau horizontal.

Sur tablette, le rail latéral compact est prévu par défaut ; le développer pour lire les libellés puis le rétracter afin de donner plus de place aux dossiers. Les commandes principales et l’espacement des formulaires sont adaptés au toucher. La recette couvre les tailles et parcours tactiles documentés ; répéter néanmoins la présentation sur l’appareil effectivement utilisé.

Dans une fenêtre longue, faire défiler le contenu jusqu’aux actions. Les barres assorties bleu nuit/or dépendent des possibilités du navigateur et du système ; elles conservent leur fonction habituelle. Si le clavier masque une commande, continuer le défilement du formulaire et vérifier les valeurs avant de valider.

Ces améliorations concernent la présentation et la navigation ; elles ne modifient ni la portée du profil fictif, ni les garanties d’accès, ni le stockage local du pilote.

## Repères de saisie et de recherche en 0.5.0

La nouvelle typographie **IBM Plex Sans variable** est servie depuis les fichiers de l’application, avec ses jeux Latin et Latin Extended. Elle ne nécessite aucune requête à un service externe de polices. Sa licence OFL et sa provenance sont conservées dans le dépôt ; la police fait partie des ressources statiques de la coque préparée pour le mode hors connexion.

La commande de recherche globale de l’en-tête est accessible au toucher. Sur un appareil avec clavier, `Ctrl K` ou `Cmd K` ouvre la même fenêtre depuis les rubriques ; fermer d’abord une autre fenêtre ou un formulaire en cours. La recherche concerne les métadonnées des courriers fictifs de ce navigateur, sans indexer de pièce jointe réelle.

Lors de la préparation d’un courrier sortant, distinguer **Institution propriétaire du dossier** et **Choisir une institution destinataire**. Choisir un destinataire ne change pas l’émetteur. Un texte libre saisi reste conservé tant qu’un remplacement explicite n’a pas été demandé.

Dans une fiche entrante, **Préparer une réponse** ouvre un formulaire sortant prérempli. Le bloc **Courrier d’origine de la réponse** rappelle le dossier reçu. Le type et le propriétaire restent fixés ; l’expéditeur et le destinataire sont inversés depuis l’entrant, et l’objet commence par **Réponse :**. Vérifier les champs avant d’enregistrer. Préparer ou annuler ce formulaire ne crée aucun courrier et ne change pas le statut de l’entrant.

Après enregistrement, utiliser **Courrier d’origine** dans la réponse ou **Réponses préparées** dans l’entrant pour retrouver les deux dossiers. Le lien et les dossiers enregistrés persistent dans le stockage du même navigateur ; recharger la page permet de le vérifier. Une référence absente, un original sortant ou un propriétaire différent est refusé. Les anciens dossiers sans lien restent acceptés et leurs propriétaires ne sont pas réécrits automatiquement. Ce parcours n’effectue aucune transmission ni signature officielle.

Le jeu initial neuf de 42 dossiers appartient à l’espace pilote A ; les partenaires B et C restent des correspondants fictifs. Pour l’échange simulé d’un sortant éligible, la source propriétaire et la destination doivent être connectées et distinctes. Le mode de consultation seule permet de lire les échanges, sans lancer leurs actions. Ces contrôles du pilote ne remplacent pas une autorisation serveur.

Un avertissement de doublon possible ne doit pas être confondu avec un échec de stockage. Comparer les dossiers signalés, puis cocher la confirmation et utiliser **Confirmer et enregistrer** seulement si un nouveau courrier distinct doit être conservé. Le profil utilisé reste un acteur fictif local ; aucun mot de passe institutionnel ni droit serveur n’est ajouté.

## Préparer le mode hors connexion

La PWA doit d’abord être ouverte **en ligne** dans sa version de production. Le service worker de ce projet est enregistré dans le périmètre `/SIGCP/` sur un contexte sécurisé. Le serveur de développement ne constitue pas la preuve de la préparation hors ligne.

Après préparation réussie, la coque statique permet de rouvrir le pilote sans réseau. Les données de démonstration déjà enregistrées restent locales au navigateur. Le profil fictif peut être redemandé à l’ouverture d’une nouvelle fenêtre ; aucun mot de passe réel ne doit être saisi. Une première visite sans réseau, un cache incomplet, une navigation privée ou l’effacement des données peuvent empêcher ce fonctionnement.

Pour une répétition : ouvrir le pilote en ligne, laisser terminer le chargement, fermer les formulaires, couper temporairement le réseau, rouvrir le pilote sur le même appareil, puis rétablir le réseau. Ne pas effectuer cette démonstration sur des données réelles.

## Dossier de présentation public

L’édition 0.6 ajoute le bouton **Télécharger la présentation** à la page d’entrée et à l’espace pilote, y compris depuis la fenêtre PWA. Sur téléphone, ouvrir le menu de navigation pour le retrouver. Le fichier public est servi dans le même site à `documents/IMPERIUM_RDC_Presentation.pdf`. Il présente l’application et ses captures de démonstration ; il ne contient pas de courrier, de scan ni de donnée institutionnelle réelle.

Ouvrir d’abord la version publiée en ligne et laisser terminer sa préparation hors connexion. Le fichier de présentation fait partie de cette préparation. Le téléchargement est ensuite disponible depuis le même appareil quand le cache de cette version est complet ; une première visite sans réseau ou l’effacement des données ne prépare aucun PDF. Le navigateur et le système déterminent l’emplacement d’enregistrement et l’ouverture du fichier. La disponibilité de ce fichier public ne constitue pas une synchronisation de documents métier.

## Ce que le service worker de SIGCP met en cache

La politique du projet limite le précache aux ressources statiques autorisées de la version construite : entrée HTML, manifeste, bundles CSS/JavaScript, polices, images/icônes de la coque et le seul fichier PDF public `documents/IMPERIUM_RDC_Presentation.pdf`. Le build vérifie sa signature PDF et sa taille maximale de 25 Mio avant de préparer la version.

Les requêtes avec autorisation, les URL d’authentification, API, fichiers, exports et documents métier ne sont pas ajoutées au cache du service worker. L’exception porte exclusivement sur le chemin exact du PDF public de présentation, sans paramètres d’URL ; elle n’autorise aucun autre document. Les listes de courriers et journaux fictifs sont conservées par l’application dans le navigateur ; cette conservation locale est distincte du cache de ressources.

Ces règles appartiennent au pilote et doivent être revues avant toute connexion à un serveur institutionnel. Le mode hors ligne ne constitue pas une garantie de confidentialité, de synchronisation ou de conservation réglementaire. Références du dépôt : `scripts/build-pwa.mjs`, `src/pwa.ts`, `src/InstallPrompt.tsx`, `tests/pwa.test.mjs`.

Vérification locale et CI de l’édition 0.6 : **62 tests Node réussis**, dont le cercle et l’opacité des PNG, le cache du seul PDF public, ses plages d’octets et la conservation de l’ancien cache après l’échec simulé d’une nouvelle installation. La révision tient compte des fichiers et du modèle du service worker ; une mise à jour portant seulement sur sa politique reçoit ainsi un cache distinct. Les 34 parcours Chromium de la CI sont réussis, avec une capture facultative ignorée. La publication HTTP et les trois contrôles navigateur publics, incluant le PDF et la coque hors connexion, sont confirmés par leurs preuves distinctes.

## Appliquer une mise à jour

Quand **Nouvelle version** apparaît, enregistrer ou fermer les formulaires en cours, puis confirmer l’actualisation. La mise à jour recharge l’interface. Les dossiers fictifs effectivement enregistrés sont censés rester dans le stockage du même navigateur ; ils ne sont pas répliqués dans un serveur de production.

Si la nouvelle version n’est plus en attente, revenir en ligne et rouvrir le pilote. Ne pas effacer les données du site sans avoir décidé de remplacer les exemples locaux.

## Si l’installation ou le hors-ligne ne fonctionne pas

- Ouvrir le lien HTTPS complet et attendre le chargement en ligne ; éviter un fichier HTML ouvert directement depuis le disque. [MDN : contexte nécessaire à l’installation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable).
- Vérifier si l’application est déjà installée dans le navigateur utilisé. Une installation dans un autre navigateur ne partage pas automatiquement ses données locales. [MDN : installation et environnement du navigateur](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing).
- Utiliser la procédure manuelle si le bouton ne reçoit pas de proposition native ; l’absence de cette proposition n’est pas une erreur de saisie.
- Si l’application signale l’échec de préparation hors connexion, rétablir le réseau et rouvrir la version publiée ; continuer dans l’onglet en ligne si nécessaire.
- Pour la présentation, garder les captures réelles et le dossier PDF local comme solution de secours.

## Désinstallation et données locales

Utiliser les commandes de gestion d’applications du navigateur ou du système. Lire la confirmation avant d’effacer également les données du site, car cela peut supprimer les exemples conservés. L’application web reste accessible à son URL après désinstallation. [Aide Chrome : gestion et suppression d’une application web](https://support.google.com/chrome/answer/9658361?hl=fr).

## Limites du pilote

Aucune authentification institutionnelle réelle, synchronisation serveur, habilitation RBAC/ABAC, signature officielle, GED privée ou messagerie de production n’est fournie. La PWA améliore l’accès à la démonstration ; elle ne transforme pas GitHub Pages en infrastructure institutionnelle.

Initiateur et concepteur : **LOKALA LOMBOTO Jonathan**. Proposition technique non homologuée, exclusivement destinée aux données fictives.
