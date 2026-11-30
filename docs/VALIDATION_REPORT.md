# Rapport des contrôles · démonstration 0.5.0

Date : 30 novembre 2026. Frontend statique à données fictives. La 0.5.0 est publiée ; CI, recette locale, revue visuelle et ressources publiques exactes confirmées. Les contrôles encore attendus restent distingués ; aucun ancien succès n’est attribué à la nouvelle version.

## Contrôles confirmés pour la 0.5.0

| Contrôle | Résultat |
| --- | --- |
| Tests Node métier, échanges et PWA | 56 réussis en CI PR 5/main et localement |
| Typage TypeScript strict et build | Réussis en CI et localement |
| Dépendances npm | Deux dépendances Fontsource retirées ; aucune nouvelle dépendance ; audit du retrait et CI : 0 vulnérabilité signalée |
| Typographie | IBM Plex Sans variable, distribution 5.3.0, fichiers originaux Latin/Latin Extended |
| Ressources de police | 30 964 + 45 712 = 76 676 octets ; deux WOFF2 hébergés dans le projet |
| Provenance et licence | `FONT_PROVENANCE.json` : source, archive, intégrité SHA-512 et SHA-256 par fichier ; `public/licenses/IBM-Plex-Sans-OFL.txt` : OFL-1.1 |
| Compatibilité du registre | `replyToId` optionnel ; les anciens dossiers sans lien restent acceptés, sans réaffectation de propriétaire |
| Backend, identité et droits serveur | Aucun ajout ; profils de présentation uniquement |
| CI PR 5 | [run PR 46367381803](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46367381803), source `628b96ba3ae7cf0b3f2927da3a0a2bdaffc71851`, build `141676117454` réussi |
| Parcours Chromium | 27 réussis en CI ; un test de captures conditionnel ignoré |
| Parcours locaux ciblés | Six réussis ; résultats distincts, non additionnés à la CI |
| Cache publié | `imperium-sigcp-shell-9254ae3987de1470e885`, 13 ressources statiques ; correspondance avec le build confirmée |

## Revue visuelle et captures 0.5.0

Revue visuelle 0.5 confirmée : **54 états et 4 268 éléments** sur six configurations (1440, 390 et 820 px, clair/sombre). Aucun élément contrôlé avec une autre famille de police, aucun débordement horizontal de la racine et aucune erreur JavaScript relevés. Ces contrôles portent sur les états exercés ; ils ne constituent pas une certification générale d’accessibilité.

Six captures figées : [connexion](screenshots/v05-login.png), [tableau de bord](screenshots/v05-dashboard.png), [tablette](screenshots/v05-dashboard-tablet.png), [registre mobile](screenshots/v05-registre-mobile.png), [préparation de réponse](screenshots/v05-reply.png), [réponses liées](screenshots/v05-linked-replies.png).

La PR 5 est fusionnée au commit applicatif `7228537ffd7bb8a878bd4a7dc59f101b2018ceb5`. Sa publication est vérifiée séparément ci-dessous.

## Publication 0.5.0 contrôlée

Publication 0.5.0 confirmée : [run main 46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706), commit applicatif `7228537ffd7bb8a878bd4a7dc59f101b2018ceb5`, build `141678711747`, deploy `141679110918` et artefact `15353830390`. Déploiement réussi le 30 novembre 2026 à 06:43:19 UTC. Le run confirme 56 tests Node, 27 Chromium, audit npm sans vulnérabilité et build strict ; un test de captures conditionnel ignoré.

Onze URL publiques contrôlées en HTTP 200, avec les types MIME attendus et les empreintes SHA-256 identiques au build local : page, manifeste, service worker, JavaScript, CSS, deux WOFF2, trois icônes et emblème. Le cache `9254ae3987de1470e885` contient 13 ressources statiques. Le manifeste conserve id/start_url/scope `/SIGCP/`, `standalone` et trois icônes.

| Ressource publiée | Taille / type / contrôle |
| --- | --- |
| `index-bUe3Y4zq.js` | 345 414 octets ; 102,21 kB gzip ; JavaScript |
| `index-gEAy0Yuk.css` | 114 616 octets ; 23,82 kB gzip ; CSS |
| `ibm-plex-sans-latin-wght-normal-IvpUvPa2.woff2` | 45 712 octets ; `font/woff2` |
| `ibm-plex-sans-latin-ext-wght-normal-CIII54If.woff2` | 30 964 octets ; `font/woff2` |
| Service worker | 3 347 octets ; cache `9254ae3987de1470e885`, 13 entrées autorisées |
| Manifeste | `application/manifest+json`, identité/périmètre corrects, trois icônes |
| Trois icônes et emblème | `image/png` et `image/jpeg` |
| Licence OFL, contrôle complémentaire | HTTP 200, `text/plain; charset=utf-8`, 4 429 octets ; SHA-256 identique au dist |

Le [relevé public archivé](proofs/v05-public-proof.json) conserve les références GitHub, les réponses HTTP, les tailles, les types MIME, les SHA-256 et leur comparaison au build local. Il décrit les onze ressources réellement contrôlées.

## Rechargement public hors connexion 0.5.0

Un test unique a réussi sur https://propheticpowerfulman.github.io/SIGCP/ : une tentative effective, un succès, aucun échec inattendu, test ignoré ou résultat instable. Le scénario dure **55,024 s** ; l’exécution complète **139,067 s**. Après désactivation du cache HTTP par CDP et coupure du réseau, le rechargement est contrôlé par le service worker et conserve le tableau de bord, 42 dossiers, le CSS, les images visibles et IBM Plex Sans réellement chargée aux poids 400/700. Le nombre exact de FontFace chargées n’est pas exporté ; le test vérifie qu’il est supérieur à zéro.

La [preuve publique hors connexion](proofs/v05-public-offline-proof.json) conserve le résultat, les durées, les assertions, le chemin et le SHA-256 du test. Ce contrôle est distinct des suites CI et locales et n’est pas additionné à leurs totaux. Il ne démontre pas une installation native sur chaque appareil.

## Dossier de revue final 0.5.0

Le [dossier de revue](IMPERIUM_RDC_Dossier_Revue_Pilote.pdf) comporte **10 pages et 1 146 551 octets**. La génération, le rendu et l’inspection des dix pages ont réussi sans défaut constaté ; le texte extrait est sain. Les quatre captures intégrées proviennent des captures réelles 0.5.0.

SHA-256 : `1b37478655e54f78f329349b2d075989e6111d4cfe25aa9d62549e23d639cd71`.

IBM Plex Sans est incorporée en deux sous-ensembles distincts, issus des instances locales de poids 400 et 700 : `ImperiumReportSans-Regular` et `ImperiumReportSans-Bold`. Le générateur vérifie les octets et le SHA-256 du WOFF2 Latin original ainsi que la présence de sa licence, puis recrée les instances temporaires à chaque export. Aucun TTF préalable ni TTF autonome distribué n’est nécessaire ; les WOFF2 de l’application restent intacts. Les outils documentaires sont décrits dans [l’inventaire](DEPENDENCIES.md).

Le run main, le contrôle public hors connexion et leurs limites figurent dans le dossier et les guides. Le dossier de revue ne remplace pas les douze PDF institutionnels prescrits et ne constitue aucune homologation.

## Périmètre fonctionnel de la recette

La nouvelle réponse locale possède une référence et un circuit propres. La préparation conserve l’institution propriétaire, inverse les interlocuteurs et relie la réponse à un entrant existant. Les fiches permettent de suivre ce lien. Annuler la saisie doit laisser l’entrant inchangé. La validation complète refuse les liens absents, incohérents, cycliques ou chronologiquement invalides ; le validateur individuel permet d’échanger une réponse valide sans exiger que son origine soit dupliquée dans un instantané d’échange.

Le réseau doit rester en consultation seule lorsque le registre est invalide, sans écriture de scénarios lors de l’affichage ou du rechargement. Seuls les sortants validés/expédiés à source connectée sont admissibles. Si la source rend la destination invalide, la sélection est vidée ; la préparation exige un choix explicite.

Les nouveaux jeux initiaux placent les 42 dossiers dans l’espace Pilote A. Les anciens dossiers du navigateur ne sont pas migrés silencieusement. La réinitialisation reste une action explicite portant sur des données fictives.

Les résultats Node et le build ne prouvent pas à eux seuls la lisibilité sur tous les appareils, l’installation native sur chaque système, l’accès serveur ou l’authenticité d’une signature. Les mesures de contraste et les captures devront désigner précisément les états réellement exercés.

## Historique vérifié de la version 0.4.0

Les références suivantes appartiennent au 27 novembre 2026. Elles sont conservées pour la traçabilité et ne valident pas les modifications 0.5.0. Les fichiers de revue à chemin stable peuvent être remplacés lors d’une nouvelle édition.

| Contrôle historique 0.4 | Résultat |
| --- | --- |
| Source publiée / PR | `be9463cd13cc596ac63e0e4a190b02272a14c223`, PR 4 fusionnée |
| Validation PR | [45985797807](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45985797807), source `ea5eccfa` |
| Publication main | [45986496672](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45986496672), succès |
| Jobs / artefact | Build `140463373730`, deploy `140463879230`, artefact `15191024538` |
| Tests | 47 Node et 23 Chromium réussis ; un test de captures conditionnel ignoré |
| Typage/build/audit | Réussis ; aucune vulnérabilité npm signalée |
| JavaScript | `index-DRwZDCfA.js`, 339 742 octets, 100,72 kB gzip |
| CSS | `index-CF7AcEUd.css`, 112 815 octets, 23,20 kB gzip |
| Cache | `imperium-sigcp-shell-cc9b9de510c6dda81353`, 27 ressources |
| Ressources publiques | Page, manifeste, SW, JS/CSS, trois icônes et emblème : HTTP 200 et types attendus |
| Recette locale distincte | Six parcours réussis, sans addition aux résultats CI |
| Revue visuelle | 1440/390/820 px en clair/sombre ; 53 états, 1 407 échantillons calculables sans échec |
| Contrastes mesurés | Texte minimum 5,038:1 ; focus clair/sombre 4,269:1 / 8,818:1 ; survol 5,339:1 / 8,347:1 |
| Hors connexion public | Un test réussi, scénario 25,0 s / exécution 1,0 min, code 0 ; cache HTTP et réseau désactivés, 42 dossiers/SW/CSS/DM Sans/images disponibles |
| PDF d’alors | Dix pages, 1 251 108 octets ; génération, rendu et inspection des dix pages réussis |

Captures historiques : [connexion](screenshots/v04-login.png), [tableau de bord](screenshots/v04-dashboard.png), [tablette](screenshots/v04-dashboard-tablet.png), [registre mobile](screenshots/v04-registre-mobile.png), [recherche](screenshots/v04-global-search.png), [doublons](screenshots/v04-duplicate-warning.png). Les dégradés ont été examinés manuellement. Les mesures ciblées ne constituent pas une certification WCAG.

Le manifeste publié avait id/scope/start_url `/SIGCP/`, mode `standalone` et icônes 192 any, 512 any, 512 maskable. La publication avait terminé à 10:59:17 UTC. Aucun changement du schéma Mail n’avait été ajouté par cette ancienne édition.

## Historique vérifié de la version 0.3.1


Date : 26 novembre 2026. Portée : frontend statique à données fictives. Version 0.3.1 validée en CI et publiée sur GitHub Pages. Dix captures et le PDF final inspectés ; contrôle hors connexion public réussi. Les preuves 0.3 et 0.2 sont conservées uniquement dans l’historique.

### Bilan confirmé pour la 0.3.1

| Contrôle ou référence | État |
| --- | --- |
| Révision finale de `main` | `1bee9bf2f77728652758725e404b1aaa1ca68475` |
| Tests Node métier, échanges et PWA | 32 sur 32 réussis |
| Parcours navigateur Chromium | 19 réussis ; 1 test de captures conditionnel ignoré |
| Audit npm | 0 vulnérabilité signalée |
| Typage TypeScript strict et build | Réussis |
| GitHub Actions | [Run 45886138008](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45886138008), succès |
| Jobs Pages | Build `140137188118` et deploy `140137540180`, succès |
| Artefact Pages | `15149296772` |
| JavaScript | `index-CA1h1BLN.js` : 330,44 kB, 97,65 kB gzip |
| CSS | `index-BctLyuSp.css` : 99,43 kB, 20,60 kB gzip |
| Cache de coque | `imperium-sigcp-shell-9f7f654df48ed8f6037f`, 27 ressources statiques |
| Page, manifeste, SW, JS, CSS, PNG 512, emblème publics | HTTP 200 avec les types MIME attendus et les ressources exactes de la révision |
| Manifeste publié | id/scope/start_url `/SIGCP/`, `standalone`, trois icônes |
| Contrôles tactiles locaux supplémentaires | 2 parcours réussis ; détails ci-dessous |
| Captures | 9 claires et 1 sombre produites et inspectées |
| Contrôle final du mode sombre | Réussi : dialogue sans débordement, sauvegarde entièrement visible et notice corrigée |
| Rechargement hors connexion sur le site public | 1 test réussi en 36 s, code de sortie 0, cache HTTP désactivé |
| Dossier PDF de revue 0.3.1 | 10 pages, 1 419 426 octets ; rendu et inspection réussis |

Le run ci-dessus valide et publie cette édition sur https://propheticpowerfulman.github.io/SIGCP/. Aucun résultat de la 0.3 ou de la 0.2 n’est présenté comme preuve de ses nouveaux changements. Le test de captures conditionnel ignoré n’est pas compté parmi les succès.

### Parcours de recette de la 0.3.1

Les parcours couvrent les cartes des mêmes courriers jusqu’à 1000 px, les tableaux sur ordinateur, les dates/échéances, le tri, la recherche, la pagination et l’ouverture des dossiers. Les états vides ont une présentation adaptée sans duplication visible.

Les deux parcours tactiles ont aussi été exécutés localement avec succès : sur 390 px, la première carte est entièrement visible avant la navigation basse (bas de carte vers 730 px, navigation vers 778 px) ; sur 820 px, l’action de sauvegarde est entièrement accessible. Le rail de 78 px, la préférence explicite, le rechargement et la rotation à 1024 px sont contrôlés sans débordement horizontal. Ces mesures décrivent les configurations de recette, pas tous les appareils possibles.

La recette couvre également la navigation basse sur téléphone, la connexion donnant priorité à l’accès et les champs tactiles de 16 px avec hauteur minimale de 48 px.

Les contrôles d’interaction portent sur le focus clavier, la pression et le survol, les mouvements réduits, les barres de défilement horizontales/verticales et le retour aux couleurs système en mode forcé. Les spinners doivent correspondre aux opérations réelles de sauvegarde, d’installation ou d’activation d’une mise à jour ; le bouton d’installation de l’espace de travail doit rester dans la barre supérieure et ne pas recouvrir les cartes.

La stratégie PWA reste celle de la coque statique connue : aucune réponse d’API, identité, pièce, donnée saisie, export ou jeton ajouté au cache ; périmètre `/SIGCP/`, mise à jour explicite et conservation des caches des autres projets.

Un test final a été exécuté contre https://propheticpowerfulman.github.io/SIGCP/ : un succès en 36 secondes, code de sortie 0. Avec le cache HTTP désactivé puis la connexion coupée, le rechargement confirme le service worker, le tableau de bord de 42 dossiers, le CSS, la police DM Sans et les images. Cette vérification publique est distincte de la CI et ne prétend pas installer nativement l’application sur tous les systèmes.

### Captures et dossier de revue 0.3.1

Neuf captures claires et la capture [formulaire tablette sombre](screenshots/formulaire-tablette-sombre.png) sont figées dans `docs/screenshots/` et ont été inspectées. Après défilement, le dialogue sombre n’a pas de débordement et la sauvegarde est entièrement visible. La notice utilise le texte `#a6b6c8` sur le fond `#1b2e43`.

Le [dossier PDF de revue](IMPERIUM_RDC_Dossier_Revue_Pilote.pdf) documente la 0.3.1 avec la source et le run actuels : dix pages, 1 419 426 octets. Le rendu Poppler, l’inspection des dix pages et la vérification des quatre légendes ont réussi. Ce document ne remplace pas les douze livrables institutionnels demandés.

### Historique vérifié de la version 0.3

Le [run de validation 45881470660](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45881470660) avait réussi pour la source `f6e2175875ddfc3d921db8e0275f192a48445ffb`. La PR 2 a été fusionnée au commit `b8688b1d9e53008efb6d453563d289d5a0d0d58e`.

| Contrôle historique 0.3 | Résultat |
| --- | --- |
| Tests Node | 24 métier/échanges et 8 PWA, soit 32 réussis |
| Parcours Chromium | 17 réussis ; 1 test de captures conditionnel ignoré |
| Audit npm | 0 vulnérabilité signalée |
| Typage et build | Réussis |
| JavaScript | `index-DCWiXY7w.js` : 325,75 kB, 96,43 kB gzip |
| CSS | `index-6kHQ4sAP.css` : 79,43 kB, 16,61 kB gzip |
| Cache | `imperium-sigcp-shell-89c6d17eea990bedf670`, 27 ressources |

Le [run de publication 45881652536](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45881652536) avait réussi au commit fusionné : build `140122197195`, deploy `140122737703`. La page https://propheticpowerfulman.github.io/SIGCP/ et les bundles exacts avaient été vérifiés en HTTP 200, ainsi que le service worker, le manifeste `application/manifest+json`, l’emblème et les icônes PNG 512, Apple 180 et favicon 64 avec les types attendus. Le manifeste avait id/scope/start_url `/SIGCP/`, standalone et trois icônes.

Un test public hors connexion avait réussi en 30 secondes avec code de sortie 0 : service worker actif au bon périmètre, cache HTTP désactivé par CDP, tableau de bord de 42 dossiers, CSS, polices et images chargés. Ce contrôle est distinct des parcours CI.

Les captures 0.3 avaient été produites et inspectées : connexion ordinateur 1440 × 1142, connexion mobile 390 × 1489, tableau de bord ordinateur 1440 × 1917 et mobile 390 × 2562. Le dossier PDF de revue 0.3 comportait huit pages et 1 098 386 octets ; son rendu avait été inspecté. Ces artefacts historiques ont été remplacés par les supports 0.3.1 vérifiés séparément ci-dessus.

### Historique de la version 0.2

Le [run 45871315126](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45871315126) avait validé la révision `5528c99621b8bbc0f43cc063e0db855e94f65cbc` : 24 tests métier, typage/build, 10 parcours Playwright et audit sans alerte. Artefact `15141849152`, build `140087156007`, deploy `140107074425`. Les ressources publiques contrôlées étaient `index-8ktd3b7o.js` et `index-DAab89lC.css`. Ces références ne valident pas les éditions suivantes.

### Portée

Ces contrôles concernent le pilote statique à données fictives. Ils ne démontrent ni authentification réelle, ni autorisation serveur, ni signature officielle, ni conformité ASVS, ni capacité d’une infrastructure institutionnelle. Le dossier de revue ne remplace pas les douze PDF institutionnels prescrits. Aucun accès au système historique ni test sur une institution réelle n’a été effectué.
