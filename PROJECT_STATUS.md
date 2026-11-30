# État de livraison · IMPERIUM RDC 0.5.0

Date : 30 novembre 2026. Pilote frontend à données exclusivement fictives, non homologué. Version 0.5.0 publiée sur GitHub Pages ; validations CI/locales, revue visuelle et ressources publiques confirmées. Le contrôle public hors connexion et le dossier PDF de revue sont confirmés.

## Évolutions réalisées

- IBM Plex Sans variable remplace DM Sans et Manrope dans l’interface. Deux fichiers WOFF2 originaux totalisent 76 676 octets ; licence OFL, source, empreintes des fichiers et intégrité SHA-512 de l’archive figurent dans `docs/FONT_PROVENANCE.json`. Aucun nouveau paquet npm.
- Réponse sortante préparée depuis un entrant, champs préremplis et liens de navigation dans les fiches. La réponse possède son propre circuit ; l’annulation laisse l’origine inchangée.
- Champ optionnel `replyToId`, compatible avec les anciens dossiers sans lien. Le chargement du registre contrôle l’existence et le type de l’origine, l’institution propriétaire, les cycles et la chronologie. Le validateur individuel est distinct de la validation des références du registre complet.
- Consultation seule du réseau si le registre est invalide : aucune préparation, progression, reprise, réinitialisation ou sauvegarde des scénarios. L’historique et les dossiers existants restent consultables.
- Seuls les sortants validés/expédiés dont la source est connectée peuvent préparer un échange. Changer de source efface une destination devenue invalide et impose un choix explicite.
- Les 42 nouveaux dossiers synthétiques appartiennent au Pilote A ; expéditeurs et partenaires fictifs restent distincts. Les dossiers déjà persistés ne sont pas réaffectés automatiquement.

L’emblème, la ligne tricolore, le thème perle bleutée, le sombre, les profils AP/RC/AV, la recherche Ctrl K, les doublons potentiels, les cartes mobiles/tablettes, le menu rétractable et les interactions respectant la réduction des mouvements sont conservés.

## Preuves de la 0.5.0

| Contrôle | État |
| --- | --- |
| Tests Node | 56 réussis en CI et localement |
| Typage TypeScript strict et build | Réussis en CI et localement |
| Dépendances | DM Sans/Manrope retirées ; aucune nouvelle dépendance npm ; audit du retrait et CI : 0 vulnérabilité signalée |
| Police | 2 WOFF2 originaux, 76 676 octets ; licence et provenance enregistrées |
| Parcours Chromium | 27 réussis en CI ; un test de captures conditionnel ignoré |
| Parcours locaux distincts | Six réussis, sans addition aux résultats CI |
| Revue visuelle 0.5 | 54 états, 4 268 éléments, six configurations 1440/390/820 px clair/sombre ; aucun autre choix de police, débordement horizontal de la racine ou erreur JavaScript relevés |
| Captures 0.5 | Six PNG v05 figés |
| CI PR 5 | [run PR 46367381803](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46367381803), source `628b96ba3ae7cf0b3f2927da3a0a2bdaffc71851`, job `141676117454` réussi |
| Source applicative fusionnée | PR 5, commit `7228537ffd7bb8a878bd4a7dc59f101b2018ceb5` |
| Publication Pages 0.5 | [run main 46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706), succès ; build `141678711747`, deploy `141679110918`, artefact `15353830390` |
| Cache de coque 0.5 | `9254ae3987de1470e885`, 13 ressources statiques ; correspondance publique confirmée |
| Ressources publiques 0.5 | Onze URL : HTTP 200, MIME attendus, SHA-256 identiques au dist ; page/manifeste/SW/JS/CSS/deux polices/trois icônes/emblème |
| Bundles publiés | `index-bUe3Y4zq.js` (345 414 octets, 102,21 kB gzip), `index-gEAy0Yuk.css` (114 616 octets, 23,82 kB gzip) |
| Hors connexion public 0.5 | Un test réussi, une tentative, aucun flaky/ignoré/échec inattendu ; scénario 55,024 s / exécution 139,067 s, réseau/cache HTTP désactivés, SW/CSS/IBM Plex Sans 400/700/images et 42 dossiers disponibles |
| PDF de revue 0.5 | 10 pages, 1 146 551 octets ; génération, rendu et inspection des dix pages réussis, sans défaut constaté. Texte extrait sain et deux fontes incorporées distinctes, poids 400/700. |

Le [rapport de validation](docs/VALIDATION_REPORT.md) tient séparés les tests locaux, la CI, les mesures visuelles, le déploiement et le contrôle documentaire. Un scénario prévu ou un ancien succès ne constitue pas un résultat de la 0.5.0.

## Données et installation

La PWA conserve l’identité `/SIGCP/` et le cache de coque statique : aucune réponse d’API, donnée saisie, pièce, export ou jeton n’est ajouté au cache. Le jeu synthétique initial fait partie du bundle ; les dossiers créés restent dans le stockage local. La mise à jour est explicite et bloquée pendant l’édition.

Les anciens dossiers restent lisibles sans réaffectation automatique. Pour utiliser les nouveaux exemples, une réinitialisation explicite du pilote peut être effectuée avant la présentation, en acceptant l’effacement des données fictives locales.

Adresse de démonstration vérifiée : https://propheticpowerfulman.github.io/SIGCP/. Déploiement 0.5 réussi le 30 novembre 2026 à 06:43:19 UTC.

## Historique vérifié

La 0.4.0 a été publiée au commit `be9463cd13cc596ac63e0e4a190b02272a14c223`, [run 45986496672](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45986496672) : 47 tests Node, 23 Chromium, typage/build et audit sans vulnérabilité, un test conditionnel ignoré. Six parcours locaux, six captures, revue de 53 états et 1 407 échantillons calculables, hors connexion public et PDF de dix pages/1 251 108 octets ont été vérifiés pour cette édition. Ces résultats sont historiques.

La 0.3.1 a été publiée au commit `1bee9bf2f77728652758725e404b1aaa1ca68475`, [run 45886138008](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45886138008) : 32 Node et 19 Chromium. Les détails des anciennes versions figurent dans le rapport et ne valident pas les changements 0.5.0.

## Limites de production

Aucun backend Java, PostgreSQL, OIDC/MFA, RBAC/ABAC serveur, stockage documentaire privé, antivirus, signature vérifiable, messagerie réelle, audit inviolable, sauvegarde serveur ou migration historique n’est livré. Les profils et journaux locaux n’accordent aucun droit institutionnel. Aucune certification ni homologation revendiquée.

L’emblème fourni ne vaut pas approbation institutionnelle. Les douze PDF prescrits restent à produire avec leurs preuves ; le dossier de revue ne les remplace pas. Aucun accès au système historique n’a été effectué. Les 40 sections sont suivies dans [la matrice des exigences](docs/REQUIREMENTS_MATRIX.md).
