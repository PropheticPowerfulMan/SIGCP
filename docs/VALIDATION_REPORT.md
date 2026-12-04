# Rapport de validation · IMPERIUM RDC

## Livraison 0.9 · mise à jour obligatoire et effets perceptibles

La version **0.9** est publiée : [CI principale](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47321988074), 62 tests Node et 46 parcours Chromium réussis, une capture facultative ignorée. Audit npm : zéro vulnérabilité signalée. Les six parcours Motion et les deux nouveaux cycles réels de mise à jour sont inclus dans ces 46 parcours.

Source publiée `0d307ced850876afd2a810938ca20e6b1c4b55c2`, tête PR `c8744104d513f5883dfe9f93d2dc6b7f56d06b6f`. Build 145003515911, déploiement 145005122542, bundles index-BptMxh3Y.js / index-C_Sk3fHw.css, cache f3a75184cfd7386da03f. Les contrôles PR et main ne sont pas additionnés.

Les cycles de service worker utilisent un serveur local isolé avec de vraies révisions de worker et de cache : détection automatique, fenêtre déjà en attente au rechargement, absence de fermeture par Échap ou fond, erreur d’activation injectée une fois puis reprise, activation hors connexion, conservation des données. Un deuxième onglet active le worker pendant la création d’un courrier ; la saisie est terminée, enregistrée puis retrouvée après l’actualisation du premier onglet. Les sessions restent propres à chaque onglet.

Les six parcours Motion couvrent aussi la pression native sur ordinateur et via de vrais événements tactiles CDP, l’annulation et la navigation suivante. Le diagnostic initial a confirmé que le bouton recevait pointerdown/touchstart sans état CSS :active ; un état décoratif de pression suit désormais les événements réels et est retiré au relâchement, à l’annulation, au défilement, au retrait du contrôle, à la perte de fenêtre ou à la réduction. Les seuils n’ont pas été abaissés pour faire réussir le test.

L’analyse axe du dialogue ouvert ne signale aucune violation automatisée ; le relevé local à 390px conserve une règle color-contrast incomplète sur cinq nœuds. Les quatre autres parcours axe continuent de couvrir 38 états de l’application. Les dégradés, pseudo-éléments et filigranes restent sujets à une revue humaine ; aucune certification globale n’est revendiquée.

Six états de connexion/tableau de bord/paramètres et quatre vues du dialogue ont été capturés puis relus, à 1440 et 390px dans les deux thèmes. Ces captures de la première compilation 0.9 précèdent la correction du maintien de pression ; le rendu statique reste identique. La validation finale des pressions est celle de la CI ci-dessus.

La recette publique compare 19 URL au dist par statut HTTP, MIME et SHA-256. Elle vérifie le numéro 0.9, la vraie compression du bouton, les trames natives de la prévisualisation 18px/480ms et 900ms, la préférence réduite conservée hors connexion puis le retour au mode complet, le PDF Range 206 et l’emblème original, avec cache HTTP désactivé.

Les premiers runs PR sont conservés comme historique : deux échecs initiaux (pression masquée par le survol et session du nouvel onglet non ouverte dans le test), puis un échec tactile permettant d’isoler l’absence de :active. Les résultats finaux ne remplacent pas ces essais dans l’historique. Le dossier PDF public de 35 pages reste l’édition fonctionnelle 0.6.

[Preuve publique](proofs/v09-public-proof.json) · [Livraison, CI et captures](proofs/v09-release-proof.json).

## Historique 0.8 · mouvements et interactions

La version 0.8 est publiée et contrôlée : [CI principale](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47281443087) avec 62 tests Node et 42 parcours Chromium réussis sans reprise, une capture facultative ignorée, audit npm sans vulnérabilité signalée et build strict. Les quatre parcours axe couvrent 38 états, dont les paramètres en mode complet/réduit ; les quatre parcours Motion vérifient navigation, préférences, focus, géométrie des ondes et impression.

Source publiée `b04a5fb91b4dc236aa2bd476fef9cd22c13451ed`, issue de la PR 9, tête `e8e0b074cdc0a54c3cb8ccefaac1edbe32ea6972`. Les résultats du [run PR](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47280846786) et du [run principal](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47281443087) concernent le même produit ; leurs comptes ne sont pas additionnés. Les quatre Motion et les quatre axe sont inclus dans les 42 parcours Chromium réussis.

| Contrôle | Résultat confirmé |
| --- | --- |
| Node / audit / build | 62 réussis, audit 0, compilation et build strict réussis |
| Chromium principal | 42 réussis, zéro échec/reprise/flaky, une capture conditionnelle ignorée |
| Axe | 38 états : thèmes clair/sombre, ordinateur/téléphone, deux redistributions à 320px et paramètres avant/après réduction ; zéro violation et zéro incertitude structurelle |
| Contraste incomplet | 38 occurrences de règle et 702 occurrences de nœuds, toutes color-contrast ; ces répétitions entre états ne sont pas 702 défauts distincts ni des réussites déclarées |
| Recette visuelle instrumentée | 32 états, onze JPEG relus ; quatre configurations 1440 clair/sombre, 390 clair, 820 sombre ; un IntersectionObserver par contexte et aucune cible détachée retenue lors des vérifications |
| Menu mesuré | Largeur réelle de 268 à 78px, valeurs intermédiaires observées ; les captures seules ne démontrent pas une animation |
| Chargement réel | PDF maintenu occupé pendant la requête, un seul appel ; contour animé en mode complet, arrêté en mode réduit, téléchargement toujours effectué |
| Public | 19 URL HTTP 200 avec MIME et SHA-256 identiques au dist |
| PWA publique | Préférence réduite conservée au rechargement hors connexion, retour au mode complet hors connexion, recherche et fiche, focus restauré, emblème original et PDF partiel 206 |
| Bundles / cache | index-BMnf9JWa.js / index-Dj9T3pHJ.css ; cache 190eccbc3410c335c09c, 16 ressources |

Les essais ciblés locaux ont validé sept parcours avant l’ajustement du contrôle de défilement, puis le contrôle corrigé a réussi séparément sans reprise (19,4s de scénario). Le défaut concernait l’observation de l’onde et le choix de la zone défilante du test ; sa durée de 720ms n’a pas été allongée. La suite complète ci-dessus constitue la validation finale.

La palette 0.7 et les couleurs du retour de clic sont conservées. Les nouvelles entrées n’ajoutent pas de fondu sur les textes ; les valeurs restent définitives pendant le tracé décoratif. Les petites légendes des paramètres utilisent désormais le texte secondaire contrasté à 13px. Les calculs 0.7 sont conservés comme référence attribuée à cette édition ; la recette axe et visuelle 0.8 est documentée séparément.

Les dégradés, pseudo-éléments et filigranes nécessitent encore une revue humaine des contrastes ; les résultats incomplets ne sont pas assimilés à des réussites. Aucune certification WCAG complète, ISO, homologation institutionnelle ou installation sur tous les appareils physiques n’est revendiquée. Le PDF public conserve ses 35 pages fonctionnelles 0.6, à l’identique.

[Recette des mouvements](proofs/v08-motion-visual-proof.json) · [Analyse axe et CI](proofs/v08-ci-accessibility-proof.json) · [Fichiers publics](proofs/v08-public-assets-proof.json) · [PWA publique](proofs/v08-public-browser-proof.json). Le premier essai public a expiré sur l’actionabilité d’un résultat de recherche hors connexion ; l’essai suivant a réussi sur le même produit. La cause reste indéterminée et cette limite est conservée dans la preuve, sans l’assimiler à une correction du produit.

## Historique 0.7 · confort quotidien et accessibilité

Version 0.7 publiée et vérifiée : palette mate pour le travail quotidien, contrastes contrôlés, noms accessibles cohérents et navigation au clavier consolidée. Le [run principal](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47223912772) réussit 62 tests Node et 38 parcours Chromium sans reprise ; une capture facultative est ignorée. Audit npm : 0 vulnérabilité signalée. Les quatre parcours axe analysent 30 états dans les deux thèmes, à 1440/390 pixels et jusqu’à 320 pixels CSS.

La source finale `e74c5c223b8e838f742571114c73967e9c3417ff` réunit la PR 8 et un correctif du groupe ARIA de la fiche, tête de PR `9ac334f61d5f65ae79b32be0410364cc40338fe4`. Le [run PR final](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47222079193) et le [run principal](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47223912772) réussissent. Les premières exécutions de revue ont servi à corriger les noms accessibles, la taille des liens d’erreur et une assertion du profil ; elles ne sont pas présentées comme validations réussies.

| Contrôle actuel | Résultat |
| --- | --- |
| Node / audit / build strict | 62 réussis, audit 0 vulnérabilité, build réussi |
| Chromium complet | 38 réussis sans reprise, zéro échec/flaky, une capture optionnelle ignorée |
| Axe 4.14.1 | Quatre parcours, 30 états ; zéro violation sur les tags WCAG A/AA contrôlés ; aucune incertitude structurelle restante ; seuls les contrastes incomplets sont conservés pour revue humaine |
| Contrastes | 110 contextes calculés, zéro échec requis ; minima texte courant secondaire clair 4,92 / sombre 5,55 ; graphiques barres/piste clair au moins 3,23, sombre 3,54 |
| Revue locale | 26 états, dix captures, ordinateur clair/sombre, téléphone clair et tablette sombre ; focus, redistribution, texte espacé et couleurs forcées |
| Public | 19 URL HTTP 200/MIME et SHA-256 conformes au dist ; coque PWA, thèmes, meta theme-color, emblème original et recherche hors connexion contrôlés |
| Cache / bundles | 48a969d4c99820384c5e, 16 ressources ; index-D513YeMT.js / index-CUUsjZVW.css |

La revue visuelle générale est attribuée au build `5cda2f1`. Les modifications suivantes concernent les noms accessibles, la protection du focus et le texte du rail pour les lecteurs d’écran ; elles sont validées par la CI finale. Deux captures complémentaires et trois états de bouton contrôlent également les couleurs sombres finales et les effets atténués. Le test ciblé local du profil Autorité réussit également sans reprise (29,1 s de scénario, 1,1 min d’exécution). Les résultats locaux ne sont pas additionnés aux comptes CI.

Les filigranes, pseudo-éléments et dégradés provoquent des résultats incomplets de contraste dans axe. Ils ne sont pas supprimés du rapport ni assimilés à des réussites ; la revue humaine et le calcul des couples documentés les complètent. Les limites détaillées figurent dans le référentiel. Aucun audit complet avec lecteurs d’écran, aucune installation physique universelle, aucune certification ISO/WCAG globale ni homologation de production n’en sont déduits.

[Référentiel et méthode](ACCESSIBILITY.md) · [Contrastes](proofs/v07-contrast-proof.json) · [Analyse axe CI](proofs/v07-ci-accessibility-proof.json) · [Revue visuelle](proofs/v07-visual-proof.json) · [Fichiers publics](proofs/v07-public-assets-proof.json) · [PWA publique](proofs/v07-public-browser-proof.json).

Le PDF public 0.6 de 35 pages est conservé à l’identique (4 420 731 octets, SHA-256 `a2dc0448b6d2d13a7df712210343aa53a7987b2d126fa64f5845a35eab5b0a69`). Il ne constitue pas une capture de la palette actuelle.

## Historique 0.6.1 — 3 décembre 2026

Filigranes RDC adaptés du traitement SIGA, avec le JPG original déjà intégré. La recette locale réussit sur 47 états et cinq configurations : ordinateur/téléphone en clair et sombre, tablette en sombre. Six captures ont été relues ; leurs métadonnées sont archivées et les fichiers de recette sont conservés dans l’espace local. Les commandes, le focus, les champs opaques, l’absence de débordement et le masquage impression/couleurs forcées sont contrôlés.

La [PR 7](https://github.com/PropheticPowerfulMan/SIGCP/pull/7) utilise la source `0b5d297e218cf7e69726329a9eaca7a265bd259b`. Son run `47155724458` a réussi : 62 Node, 33 parcours Chromium au premier passage et un contrôle de focus réussi à la reprise ; une capture facultative ignorée. Le [run main 47198652548](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47198652548) publie `1cfb91e6d431aff2139973e0b229d54f420c2851` avec **62 Node, 34 Chromium réussis sans reprise**, audit 0, build `144583775308` et deploy `144584765958` réussis.

Bundles `index-yZnQSMAk.js` / `index-DKYOaa-C.css`, cache `72c09c889333460913b6`, 16 ressources. Six URL publiques répondent HTTP 200 et leur SHA-256 est identique au dist. Le contrôle navigateur public vérifie les filigranes clair/sombre, les dialogues et, sur téléphone émulé, le rechargement hors connexion et le JPG original de 61 844 octets, cache HTTP désactivé.

[Recette visuelle](proofs/v061-visual-proof.json) · [Fichiers publics](proofs/v061-public-proof.json) · [PWA publique hors connexion](proofs/v061-public-watermark-proof.json).

Le dossier PDF de 35 pages demeure la référence fonctionnelle 0.6.0 du 30 novembre, sans les nouveaux filigranes d’écran. Les installations physiques et une nouvelle certification d’accessibilité ne sont pas déduites de ces contrôles.

## Historique de validation et de publication 0.6.0


Date : 30 novembre 2026. Frontend statique à données fictives. CI, PDF final, publication et trois contrôles publics PDF/hors connexion 0.6.0 réussis. Aucun ancien succès n’est présenté comme preuve de la nouvelle édition.

## Résultats confirmés pour la 0.6.0

| Contrôle | Résultat |
| --- | --- |
| Tests Node métier, échanges et PWA | 62 réussis en CI et localement |
| TypeScript strict/build final avec PDF | Réussis en CI PR 6 |
| Périmètre technique | React/TypeScript statique ; aucun backend ni habilitation serveur ajouté |
| Modèle et stockage | Réponses liées et anciens dossiers conservés ; pas de réaffectation automatique |
| Nouvelle dépendance npm | Aucune ; audit CI sans vulnérabilité signalée |
| CI PR 6 | [run PR 46393395763](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46393395763), build `141761196216` réussi |
| Suite Chromium complète | 34 réussis ; un test de captures conditionnel ignoré |
| Source fusionnée | PR 6, `b52bcd0cc80b1179a928b0a1343aee896e33c0a6` |
| Cache publié | `7678f4b3332f647e3da6`, 16 ressources ; correspondance publique confirmée |
| Bundles du build | `index-CUnNY4uk.js` : 352 604 octets ; `index-BP1UKWf3.css` : 123 032 octets |
| Nouveaux parcours Chrome locaux | Sept réussis sans reprise (quatre effets, trois PDF), 1,1 min ; distincts de la CI complète |
| PWA Node | Dix tests dans la suite de 62, dont changement du worker seul et conservation de l’ancien cache si installation échouée |
| PDF Node | Quatre tests dans la suite de 62 |

## Contrôles navigateur sur la publication 0.6.0

Trois tests publics réussis en trois tentatives, sans reprise, résultat instable, test ignoré ni échec inattendu ; exécution totale **182,785 s**. Ils sont distincts de la CI et des sept nouveaux parcours locaux, sans addition des suites.

| Parcours public | Durée | Résultat vérifié |
| --- | --- | --- |
| PDF depuis la connexion | 55,868 s | Nom du téléchargement et octets identiques au PDF publié |
| Menu mobile et PDF hors connexion | 46,425 s | Accès mobile, service worker, réseau hors ligne/cache HTTP désactivé, plage 206 contenant `%PDF-` |
| Rechargement de la coque hors connexion | 17,383 s | Service worker, tableau de bord/42 dossiers, CSS, images visibles et IBM Plex Sans 400/700 disponibles |

La [preuve publique archivée](proofs/v06-public-offline-proof.json) conserve les trois résultats, leurs durées, les SHA-256 des fichiers de tests et les octets/empreinte du PDF. Les tests ciblent le commit publié `b52bcd0cc80b1179a928b0a1343aee896e33c0a6`. Ils vérifient un nombre positif de FontFace chargées, sans en exporter le nombre exact.

Le navigateur public exerce la plage **206** ; le contrat du worker comprend aussi le refus **416** des plages impossibles. Ces vérifications ne constituent ni une certification sur tous les appareils ni une preuve d’installation native universelle.

## Publication 0.6.0 contrôlée

Le [run main 46394172025](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46394172025) a publié le commit `b52bcd0cc80b1179a928b0a1343aee896e33c0a6` le 30 novembre 2026 à **09:51:08 UTC**. Build `141763834131` et deploy `141764596276` réussis ; artefact Pages `15364664051`, 4 721 315 octets, digest `sha256:38c9bebb385a60713c32bdf0180d7b1e6cf47ca23bf66050f32a97e6d2572a2c`.

Le push confirme **62 Node et 34 Chromium réussis**, un test de captures conditionnel ignoré, audit sans vulnérabilité et build strict. La validation PR 6 concernait la source `1f41d721a75cfef291246f9d43665470b1db25ad` ; son job deploy était ignoré, tandis que la publication ci-dessus est une exécution push sur `main`.

Dix-neuf URL publiques répondent en HTTP 200 avec les types MIME attendus et des SHA-256 identiques au `dist` : toutes les entrées du cache, la racine, le service worker et la licence. Le [relevé public archivé](proofs/v06-public-proof.json) en conserve les réponses et les références GitHub.

| Ressource publiée | Résultat |
| --- | --- |
| `index-CUnNY4uk.js` | 352 604 octets ; 104,68 kB gzip ; JavaScript |
| `index-BP1UKWf3.css` | 123 032 octets ; 25,19 kB gzip ; CSS |
| Service worker | 5 058 octets ; cache `7678f4b3332f647e3da6`, 16 ressources admises |
| Manifeste | Un seul id `/SIGCP/`, start_url/scope identiques, `standalone`, any round-192/round-512 et maskable distincte |
| Deux polices | `font/woff2`, tailles et empreintes conformes ; CSS lié aux deux fichiers locaux |
| Emblème et icônes | JPEG/PNG conformes ; maskable au chemin/purpose conservés et binaire 0.6 vérifié |
| Licence OFL | `text/plain; charset=utf-8`, 4 429 octets |
| PDF public | `application/pdf`, signature `%PDF-`, 4 420 731 octets ; même SHA-256 que les copies public/docs/dist |

[Ouvrir le dossier public](https://propheticpowerfulman.github.io/SIGCP/documents/IMPERIUM_RDC_Presentation.pdf). Son contrôle HTTP et son fonctionnement hors connexion sont confirmés par des vérifications distinctes.

## Dossier illustré 0.6.0 vérifié localement

Le [dossier de présentation](../public/documents/IMPERIUM_RDC_Presentation.pdf) et sa [copie de revue](IMPERIUM_RDC_Dossier_Revue_Pilote.pdf) sont strictement identiques : **35 pages, 29 captures réelles, 35 signets, 4 420 731 octets**.

SHA-256 : `a2dc0448b6d2d13a7df712210343aa53a7987b2d126fa64f5845a35eab5b0a69`.

Les 35 pages ont été rendues et relues ; la page 4 harmonisée avec les résultats de 62 tests Node et sept nouveaux parcours Chrome locaux a été contrôlée visuellement, les 34 autres textes restant identiques. Les 29 SHA-256 des captures correspondent au manifeste, les glyphes extraits sont sains et les fontes IBM Plex Sans Regular/Bold incorporées sont distinctes. La génération comporte des gardes de débordement et des signets ; aucun nouveau prérequis documentaire n’est ajouté.

Le PDF présente les résultats locaux connus et renvoie au rapport et à GitHub Actions pour le bilan final de publication ; il n’invente aucune future exécution CI. Ce dossier public ne remplace pas les douze livrables institutionnels et ne constitue aucune homologation. La disponibilité HTTP de cette nouvelle copie est vérifiée ; son hors connexion est contrôlé séparément.

## Périmètre des contrôles PDF et PWA

Le téléchargement vise uniquement `/SIGCP/documents/IMPERIUM_RDC_Presentation.pdf`. Il exige HTTP 200, une signature `%PDF-` et au plus 25 Mio, expose les vrais états de préparation/réussite/erreur et empêche une seconde requête pendant l’opération. L’erreur permet une nouvelle tentative ou la consultation directe. La signature initiale n’est pas une analyse structurelle exhaustive du PDF ; son contenu et son rendu font l’objet d’une inspection distincte.

Le build refuse l’absence du document, une signature incorrecte ou une taille supérieure à 25 Mio. Le seul fichier public nommé est admis au précache ; les autres chemins `documents`, téléversements, exports et réponses d’API restent exclus. Les octets du PDF et le code canonique du worker contribuent à la version du cache : une modification du worker seul change son espace de cache, et un échec d’installation ne supprime pas le cache actif de l’ancienne version. Le lecteur utilise des plages simples, avec réponse 206 ou refus 416 pour une plage impossible ; ce contrat ne revendique pas un protocole d’échange documentaire institutionnel.

Sept nouveaux parcours Chrome locaux ont réussi sans reprise : quatre effets et trois PDF, en 1,1 min. Ils contrôlent notamment les octets du téléchargement, le refus d’une réponse HTML et la reprise, le double clic, l’accès mobile à 390 px et le PDF hors connexion avec plage 206/cache HTTP désactivé. Ce résultat local reste distinct des 34 parcours réussis en CI et ne constitue pas une preuve de publication. La disponibilité en ligne du PDF ne suffit pas à démontrer son fonctionnement hors connexion sur la nouvelle publication.

## Périmètre des effets et icônes

Les effets de pression/onde concernent les boutons et liens de navigation prévus, y compris les dialogues et l’activation clavier/assistée. Ils doivent être absents sur les contrôles désactivés ou occupés et respecter `prefers-reduced-motion`. Les indicateurs d’action restent associés à un véritable état de traitement.

Les icônes `any` 192/512 arrondies ont des coins transparents ; l’icône maskable est distincte, opaque et garde son contenu dans sa zone de sécurité. Le JPG de l’emblème reste intact. Le rendu final du lanceur et l’installation native dépendent du navigateur et du système. Les preuves géométriques dédiées sont suivies dans [l’identité visuelle](BRAND_ASSETS.md) et le [guide PWA](PWA_INSTALLATION.md).

Le [manifeste des captures 0.6](screenshots/v06-captures.json) décrit 29 vues réelles de la prévisualisation de production, leurs routes, formats, thèmes et SHA-256. Les formats 1440, 820 et 390 px et les modes clair/sombre sont représentés ; il s’agit d’émulation de viewport, sans certification sur appareils physiques. Le PDF final, ses deux copies et son rendu sont vérifiés localement ; les contrôles publics restent séparés.

## Historique vérifié de la version 0.5.0

Ces résultats appartiennent à la publication du 30 novembre 2026 et ne valident pas la 0.6.0. Les fichiers PDF et guides à chemin stable peuvent être remplacés lors d’une nouvelle édition.

| Contrôle historique 0.5 | Résultat |
| --- | --- |
| Validation PR 5 | [46367381803](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46367381803), source `628b96ba3ae7cf0b3f2927da3a0a2bdaffc71851`, build `141676117454` |
| Publication main | [46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706), succès ; commit `7228537ffd7bb8a878bd4a7dc59f101b2018ceb5` |
| Jobs/artefact | Build `141678711747`, deploy `141679110918`, artefact `15353830390` |
| Tests/qualité | 56 Node, 27 Chromium, un test de captures conditionnel ignoré ; audit 0 et build strict réussis |
| Parcours locaux | Six ciblés réussis, distincts de la CI |
| Revue visuelle | 54 états/4 268 éléments, six configurations 1440/390/820 px clair/sombre ; aucun autre choix de police, débordement horizontal de racine ou erreur JS relevé |
| Bundles | `index-bUe3Y4zq.js` : 345 414 octets / 102,21 kB gzip ; `index-gEAy0Yuk.css` : 114 616 octets / 23,82 kB gzip |
| Cache | `9254ae3987de1470e885`, 13 ressources statiques |
| HTTP | Onze URL HTTP 200/MIME et SHA-256 identiques au dist ; licence OFL contrôlée séparément : HTTP 200, 4 429 octets |
| Hors connexion | Une tentative, un succès, aucun flaky/ignoré/échec inattendu ; scénario 55,024 s / exécution 139,067 s, cache HTTP et réseau désactivés, SW/CSS/IBM Plex Sans 400/700/images et 42 dossiers disponibles |
| PDF d’alors | Dix pages, 1 146 551 octets ; génération, rendu et inspection réussis, texte sain, fontes 400/700 distinctes |
| SHA-256 du PDF d’alors | `1b37478655e54f78f329349b2d075989e6111d4cfe25aa9d62549e23d639cd71` |

[Preuve de publication 0.5](proofs/v05-public-proof.json) et [preuve hors connexion 0.5](proofs/v05-public-offline-proof.json). Captures historiques : [connexion](screenshots/v05-login.png), [tableau de bord](screenshots/v05-dashboard.png), [tablette](screenshots/v05-dashboard-tablet.png), [registre mobile](screenshots/v05-registre-mobile.png), [réponse](screenshots/v05-reply.png), [réponses liées](screenshots/v05-linked-replies.png). Ces contrôles ciblés ne constituent pas une certification générale d’accessibilité.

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
| CSS | `index-6kHQ4sAP.css` : 79,43 kB, 16,62 kB gzip |
| Cache | `imperium-sigcp-shell-89c6d17eea990bedf670`, 27 ressources |

Le [run de publication 45881652536](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45881652536) avait réussi au commit fusionné : build `140122197195`, deploy `140122737703`. La page https://propheticpowerfulman.github.io/SIGCP/ et les bundles exacts avaient été vérifiés en HTTP 200, ainsi que le service worker, le manifeste `application/manifest+json`, l’emblème et les icônes PNG 512, Apple 180 et favicon 64 avec les types attendus. Le manifeste avait id/scope/start_url `/SIGCP/`, standalone et trois icônes.

Un test public hors connexion avait réussi en 30 secondes avec code de sortie 0 : service worker actif au bon périmètre, cache HTTP désactivé par CDP, tableau de bord de 42 dossiers, CSS, polices et images chargés. Ce contrôle est distinct des parcours CI.

Les captures 0.3 avaient été produites et inspectées : connexion ordinateur 1440 × 1142, connexion mobile 390 × 1489, tableau de bord ordinateur 1440 × 1917 et mobile 390 × 2562. Le dossier PDF de revue 0.3 comportait huit pages et 1 098 386 octets ; son rendu avait été inspecté. Ces artefacts historiques ont été remplacés par les supports 0.3.1 vérifiés séparément ci-dessus.

### Historique de la version 0.2

Le [run 45871315126](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45871315126) avait validé la révision `5528c99621b8bbc0f43cc063e0db855e94f65cbc` : 24 tests métier, typage/build, 10 parcours Playwright et audit sans alerte. Artefact `15141849152`, build `140087156007`, deploy `140107074425`. Les ressources publiques contrôlées étaient `index-8ktd3b7o.js` et `index-DAab89lC.css`. Ces références ne valident pas les éditions suivantes.

### Portée

Ces contrôles concernent le pilote statique à données fictives. Ils ne démontrent ni authentification réelle, ni autorisation serveur, ni signature officielle, ni conformité ASVS, ni capacité d’une infrastructure institutionnelle. Le dossier de revue ne remplace pas les douze PDF institutionnels prescrits. Aucun accès au système historique ni test sur une institution réelle n’a été effectué.
