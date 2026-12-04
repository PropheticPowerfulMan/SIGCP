# État de livraison · IMPERIUM RDC 0.9

La version **0.9** est publiée : [CI principale](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47321988074), 62 tests Node et 46 parcours Chromium réussis, une capture facultative ignorée. Audit npm : zéro vulnérabilité signalée. Les six parcours Motion et les deux nouveaux cycles réels de mise à jour sont inclus dans ces 46 parcours.

| Contrôle actuel | Résultat |
| --- | --- |
| Source publiée | `0d307ced850876afd2a810938ca20e6b1c4b55c2`, PR 10 |
| Mise à jour | Fenêtre centrale obligatoire ; confirmation d’activation, vraie attente/erreur/reprise, création terminée avant rechargement, autre onglet et hors connexion vérifiés |
| Effets | Entrées, graphiques, survol, ondes et pression réelle sur ordinateur et téléphone ; prévisualisation et mode effectif |
| Public | 19 URL HTTP/MIME/SHA-256 identiques au build ; pression, prévisualisation, préférences et PDF partiel hors connexion contrôlés |
| Bundles / cache | index-BptMxh3Y.js / index-C_Sk3fHw.css ; f3a75184cfd7386da03f, 16 ressources |

[Rapport et limites](docs/VALIDATION_REPORT.md).

## Historique 0.8

La version 0.8 est publiée et contrôlée : [CI principale](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47281443087) avec 62 tests Node et 42 parcours Chromium réussis sans reprise, une capture facultative ignorée, audit npm sans vulnérabilité signalée et build strict. Les quatre parcours axe couvrent 38 états, dont les paramètres en mode complet/réduit ; les quatre parcours Motion vérifient navigation, préférences, focus, géométrie des ondes et impression.

| Contrôle actuel | Résultat |
| --- | --- |
| Source publiée | `b04a5fb91b4dc236aa2bd476fef9cd22c13451ed`, PR 9 |
| CI PR / main | [PR](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47280846786) et [main](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47281443087) réussies ; build 144867762783, deploy 144868964475 |
| Mouvements | Panneaux, cartes, graphiques, menu, confirmations et chargements réels ; préférence dans les paramètres |
| Recette locale | 32 états / quatre configurations / onze captures relues ; mesures du menu, nettoyage des observations, mode réduit, vrai PDF et texte espacé à 320px |
| Accessibilité | 38 états axe sans violation automatisée ; incomplets de contraste conservés pour revue humaine |
| Public et PWA | 19 URL HTTP 200/MIME/SHA-256 conformes ; mode réduit persistant, retour au mode complet, recherche/fiche, emblème et PDF 206 hors connexion |
| Bundles / cache | index-BMnf9JWa.js / index-Dj9T3pHJ.css ; 190eccbc3410c335c09c, 16 ressources |
| Dépendances nouvelles | Aucune |

[Validation détaillée](docs/VALIDATION_REPORT.md). Les limites de production du pilote restent applicables ; aucune certification globale ni installation physique universelle n’est déduite des essais.

## Historique 0.7 et antérieur

Version 0.7 publiée et vérifiée : palette mate pour le travail quotidien, contrastes contrôlés, noms accessibles cohérents et navigation au clavier consolidée. Le [run principal](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47223912772) réussit 62 tests Node et 38 parcours Chromium sans reprise ; une capture facultative est ignorée. Audit npm : 0 vulnérabilité signalée. Les quatre parcours axe analysent 30 états dans les deux thèmes, à 1440/390 pixels et jusqu’à 320 pixels CSS.

## Livraison historique 0.7

| Contrôle | Résultat |
| --- | --- |
| Source déployée | `e74c5c223b8e838f742571114c73967e9c3417ff`, PR 8 et correctif ARIA |
| CI PR finale | [run 47222079193](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47222079193), réussi |
| CI principale et Pages | [run 47223912772](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47223912772), build 144673044973 et deploy 144674141881 réussis |
| Contrastes calculés | 110 contextes requis, aucun échec dans le périmètre déclaré |
| Revue visuelle locale | 26 états, quatre configurations, dix captures relues ; texte espacé à 320 px et couleurs forcées contrôlés |
| Analyse axe | Quatre parcours / 30 états ; zéro violation automatisée sur les critères A/AA ciblés, incomplets conservés pour revue humaine |
| Bundles et cache | index-D513YeMT.js / index-CUUsjZVW.css ; 48a969d4c99820384c5e, 16 ressources |
| Site public | 19 URL HTTP 200, MIME et SHA-256 identiques au dist ; thèmes, PWA, rechargement hors connexion et emblème original vérifiés |

[Référentiel](docs/ACCESSIBILITY.md) · [Validation et limites](docs/VALIDATION_REPORT.md). Les profils restent fictifs, sans habilitation serveur. Le PDF illustré reste une référence fonctionnelle 0.6.

## Historique des éditions précédentes

## Évolution 0.6.1 · filigranes d'écran

- Adaptation du traitement SIGA au sceau RDC déjà fourni, dont le JPG original conserve l'empreinte SHA-256 `1D40D86235FF4169450C1BEB9FD47CA4FEC485F3F26FB580A1B874DB6AEC3261`.
- Filigrane fixe dans la zone de travail utile ; centrage adapté au menu déployé ou réduit et au format mobile. Chaque dialogue et le panneau de notifications disposent d'une couche propre.
- Sceaux décoratifs dans le formulaire de connexion et le panneau de présentation. Le texte, les champs, les en-têtes et les états colorés restent opaques.
- Opacité clair 6 % / sombre 5 %, avec filtres et mélanges limités à la décoration ; connexion à 5,2 % / 4,5 %. Les surfaces principales utilisent 82 % / 88 % de la couleur du panneau.
- Couches isolées sous le contenu, `aria-hidden` pour les éléments décoratifs, aucun événement de pointeur ni sélection. L'hôte du dialogue ne reçoit ni filtre ni transformation ; les effets des boutons conservent leur positionnement.
- Filigranes désactivés en impression et en couleurs forcées. Les données, circuits, téléchargements et profils restent ceux du pilote existant.

| Contrôle 0.6.1 | État |
| --- | --- |
| Implémentation des filigranes | Livrée et contrôlée dans les espaces et dialogues |
| Build et typage strict | Réussis localement et en CI |
| Recette visuelle clair/sombre et formats adaptatifs | 47 états, cinq configurations et six captures relues ; aucune anomalie détectée |
| CI de la mise à jour | PR 7 puis main : 62 Node et 34 Chromium réussis ; audit 0 sur main, une capture facultative ignorée |
| Déploiement GitHub Pages | Run 47198652548, build 144583775308 et deploy 144584765958 réussis ; source 1cfb91e6d431aff2139973e0b229d54f420c2851 |
| Contrôle de la version publique | Six URL HTTP 200, SHA-256 identiques au dist ; mobile clair/sombre, dialogues et emblème hors connexion vérifiés avec cache HTTP désactivé |

Le dossier PDF public **0.6.0**, de 35 pages et 29 captures, demeure une référence fonctionnelle historique inchangée. Il ne montre pas les nouveaux filigranes d'écran et n'est pas régénéré pour cette évolution visuelle. Les résultats de la version précédente ne valident pas la 0.6.1.

## Historique vérifié 0.6.0 · changements réalisés

- Dossier de présentation public publié à `/SIGCP/documents/IMPERIUM_RDC_Presentation.pdf`, accessible depuis la connexion, le menu, la barre supérieure et l’aide.
- Téléchargement avec état de préparation réel, contrôle HTTP 200/signature `%PDF-`/limite 25 Mio, verrou contre le double clic, message de réussite, erreur et nouvelle tentative.
- Exception de cache limitée au seul PDF public nommé ; documents métier, exports, pièces, données saisies, réponses d’API et jetons restent exclus. Plages simples PDF 206 et refus 416 supportés par le service worker.
- Build refusant un PDF absent, sans signature ou trop volumineux ; empreinte du cache dépendant aussi du PDF et du code canonique du worker ; modification du worker seul isolée et ancien cache actif préservé si installation échouée.
- Icônes `any` arrondies 192/512 à coins transparents, maskable opaque distincte ; emblème JPG original intact.
- Effets décoratifs de pression/onde, activation clavier et dialogues, respect des états occupés/désactivés et des mouvements réduits. Les spinners restent liés aux opérations réelles.

Les fonctions 0.5 sont conservées : IBM Plex Sans locale, réponses liées, validation du registre complet, réseau en consultation seule sur registre invalide, source connectée et destination explicite, 42 nouveaux dossiers du Pilote A sans réaffectation des anciens dossiers.

## Preuves de la 0.6.0

| Contrôle | État |
| --- | --- |
| Tests Node | 62 réussis en CI et localement |
| Typage strict/build final avec PDF | Réussis en CI PR 6 |
| Nouveaux parcours effets | Quatre réussis localement sans reprise |
| Nouveaux parcours téléchargement/PDF | Trois réussis localement sans reprise ; les sept nouveaux parcours durent 1,1 min |
| CI PR 6/audit | [run PR 46393395763](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46393395763), build `141761196216` réussi ; 0 vulnérabilité signalée |
| Suite Chromium complète | 34 réussis, un test de captures conditionnel ignoré |
| Source applicative fusionnée | PR 6, `b52bcd0cc80b1179a928b0a1343aee896e33c0a6` |
| PDF illustré et captures | 35 pages, 29 captures, 35 signets, 4 420 731 octets ; deux copies identiques, rendu/relecture contrôlés, glyphes sains et IBM Regular/Bold distinctes ; SHA-256 dans le rapport |
| Icônes PWA | Sept PNG générés et relus ; any arrondies 192/512 à coins transparents et maskable opaque distincte ; contrôles détaillés dans BRAND_ASSETS/PWA_INSTALLATION |
| Publication Pages | [run main 46394172025](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46394172025), succès ; build `141763834131`, deploy `141764596276`, artefact `15364664051` |
| Cache/bundles publiés | `index-CUnNY4uk.js` (352 604 octets / 104,68 kB gzip), `index-BP1UKWf3.css` (123 032 / 25,19 kB gzip), cache `7678f4b3332f647e3da6`, 16 ressources ; correspondance publique confirmée |
| Ressources publiques | 19 URL HTTP 200/MIME attendus et SHA-256 identiques au dist, dont PDF exact, icônes et polices |
| Contrôles publics PDF/hors connexion | Trois réussis, zéro reprise/flaky/ignoré/échec inattendu ; 55,868 s + 46,425 s + 17,383 s, total 182,785 s. PDF identique, menu mobile/206, coque/SW/IBM 400-700/CSS/images/42 dossiers vérifiés |

Le [rapport de validation](docs/VALIDATION_REPORT.md) distingue les preuves locales, la CI, le PDF et les trois contrôles publics réussis. Les suites ne sont pas additionnées et aucune installation native universelle n’en est déduite.

## Données et installation

Identité PWA `/SIGCP/`, profils fictifs AP/RC/AV, modes clair/sombre, responsive et mise à jour explicite sont conservés. Le cache statique admet désormais le seul PDF public de présentation, pas les documents métier. Les dossiers créés restent dans le stockage local. Les anciens propriétaires ne sont pas réaffectés automatiquement.

Adresse du projet vérifiée : https://propheticpowerfulman.github.io/SIGCP/. Publication 0.6 réussie à 09:51:08 UTC le 30 novembre 2026.

## Historique vérifié 0.5.0

Le [run main 46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706) a publié le commit `7228537ffd7bb8a878bd4a7dc59f101b2018ceb5` : 56 Node, 27 Chromium, un test de captures ignoré, audit sans vulnérabilité et build strict. Six parcours locaux distincts ont réussi.

Revue : 54 états/4 268 éléments sur six configurations 1440/390/820 px clair/sombre, six captures figées. Onze URL publiques HTTP 200/MIME/digests conformes et licence OFL contrôlée séparément. Bundles `index-bUe3Y4zq.js` / `index-gEAy0Yuk.css`, cache `9254ae3987de1470e885` de 13 ressources. Test public hors connexion : une tentative réussie, 55,024 s de scénario / 139,067 s d’exécution. PDF d’alors : dix pages, 1 146 551 octets, rendu et inspection réussis. Ces preuves ne valident pas la 0.6.0 ; les éditions antérieures sont également historiques.

## Limites de production

Aucun backend Java, PostgreSQL, OIDC/MFA, RBAC/ABAC serveur, GED privée, antivirus, signature vérifiable, messagerie réelle, audit inviolable, sauvegarde serveur ou migration historique livré. Aucun accès au système historique. Profils et journaux locaux n’accordent aucun droit institutionnel.

L’emblème fourni ne vaut pas approbation de charte. Le dossier public ne constitue pas une homologation et ne remplace pas les douze PDF institutionnels. Les 40 sections restent tracées dans [la matrice](docs/REQUIREMENTS_MATRIX.md).
