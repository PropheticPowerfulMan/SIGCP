# Identité visuelle du pilote 0.6.1

État au 3 décembre 2026 : le traitement des filigranes est publié et vérifié. La recette visuelle couvre 47 états ; la CI principale réussit 62 tests Node et 34 parcours Chromium. Les fichiers publics et le fonctionnement mobile hors connexion sont vérifiés. Les preuves 0.6.0 et antérieures ci-dessous sont historiques.

## Filigranes RDC · évolution 0.6.1

Le traitement reprend l'approche de SIGA pour les surfaces d'écran et l'adapte à la charte bleu nuit, or et perle d'IMPERIUM RDC. Le fichier de référence est le même JPG fourni, dont l'empreinte est indiquée plus bas ; aucune copie graphique redessinée n'est créée.

La mise en œuvre est regroupée dans [watermarks.css](../src/watermarks.css). L'espace de travail possède un sceau fixe, centré dans la zone utile après prise en compte du menu et limité par la largeur et la hauteur disponibles. Le centrage suit le rail réduit ; sur téléphone, la largeur du tiroir n'entre pas dans le calcul de la zone de travail.

Chaque fenêtre native et le panneau de notifications disposent d'un sceau dédié sous leur contenu, car les dialogues sont présentés dans une couche native distincte de celle de la page. Le formulaire de connexion et son panneau de présentation reçoivent également leur propre décoration. Les fenêtres larges utilisent une limite de 620 px, les autres une limite de 460 px et les notifications une limite de 170 px, réduites selon leur espace disponible.

| Surface ou mode | Opacité | Traitement de la décoration |
| --- | --- | --- |
| Espace de travail et fenêtres, clair | 6 % | `grayscale(.65)`, mélange `multiply` |
| Espace de travail et fenêtres, sombre | 5 % | `invert(1) grayscale(1)`, mélange `screen` |
| Formulaire de connexion, clair / sombre | 5,2 % / 4,5 % | Traitement du thème concerné |
| Panneau de présentation sur fond bleu nuit | 4,5 % | Gris inversé, mélange `screen` |

Les grandes surfaces laissent légèrement apparaître le sceau : 82 % de la couleur du panneau en clair, 88 % en sombre. Les champs, en-têtes et états colorés conservent leur opacité. Les filigranes restent statiques ; leurs filtres et mélanges ne s'appliquent jamais au texte.

Le positionnement repose sur des contextes isolés et une couche `z-index: -1` sous le contenu. Les éléments décoratifs explicites portent `aria-hidden` ; tous refusent les événements de pointeur et la sélection. Aucun filtre ni transformation n'est ajouté à l'hôte du dialogue, afin de conserver les coordonnées des retours au clic des boutons. Les filigranes sont masqués en impression et en couleurs forcées ; les surfaces retrouvent alors un fond opaque.

La [recette visuelle](proofs/v061-visual-proof.json) confirme les formats 1440 et 390 px en clair/sombre ainsi que 820 px en sombre, les fenêtres, notifications, champs opaques et commandes accessibles, sans débordement. Les filigranes sont correctement masqués à l'impression et en couleurs forcées. Les [fichiers publics](proofs/v061-public-proof.json) correspondent au build et le [contrôle navigateur public](proofs/v061-public-watermark-proof.json) vérifie le sceau dans la PWA hors connexion, cache HTTP désactivé. Ces vérifications sont des émulations de navigateur, sans certification d'appareil physique ni nouvelle mesure WCAG chiffrée.

Le **dossier PDF 0.6.0 de 35 pages reste inchangé** : ses 29 captures sont une référence fonctionnelle du 30 novembre 2026, sans les filigranes 0.6.1. Cette évolution concerne les surfaces d'écran ; elle n'ajoute aucun sceau aux PDF, aux documents métier ni aux impressions.

## Emblème et icônes

L’emblème provient du fichier `EmblemRDC.jpg` fourni par le concepteur dans Téléchargements. L’original est conservé à l’identique dans `public/brand/emblem-presidence.jpg` : 709 × 709 pixels, 61 844 octets.

SHA-256 : `1D40D86235FF4169450C1BEB9FD47CA4FEC485F3F26FB580A1B874DB6AEC3261`.

L’interface l’affiche avec `object-fit: contain`. Aucune inscription ni armoirie n’est redessinée. Cette intégration ne constitue pas une homologation institutionnelle.

Les icônes dérivées sont produites par `scripts/generate-brand-icons.mjs`, qui contrôle l’empreinte de l’original avant tout rendu. La 0.6 propose un médaillon circulaire bordé d’or ; la découpe retire uniquement les coins vierges de la page carrée fournie, sans supprimer le sceau ni son inscription. L’original JPG du dépôt reste inchangé.

Les nouvelles icônes `icon-round-192.png` et `icon-round-512.png`, déclarées séparément avec `purpose: any`, ont un contour transparent et un centre opaque. Le favicon est circulaire lui aussi. Les anciens noms `icon-192.png` et `icon-512.png` sont régénérés en cercle pour la compatibilité des anciennes références. Les noms distincts du manifeste rendent la nouvelle ressource identifiable par les navigateurs ; la récupération d’une icône déjà installée reste décidée par le système.

L’icône `maskable` possède un fond bleu nuit entièrement opaque et un sceau rond à l’intérieur. Le médaillon et sa bordure restent dans un rayon de 37,4 % de la largeur, inférieur à la zone sûre circulaire de 40 % définie par la [spécification Web App Manifest](https://w3c.github.io/manifest/#icon-masks). Apple dispose d’une variante opaque avec le même sceau rond. Le système peut appliquer son propre carré arrondi ou autre masque : un site ne peut pas imposer un cercle à chaque écran d’accueil. Les variantes et leur rôle suivent la [référence MDN des icônes de manifeste](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/icons) ; l’icône Apple utilise le lien [apple-touch-icon documenté par Apple](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html).

| Icône 0.6 | Taille | Vérification de forme |
| --- | --- | --- |
| `icon-round-192.png` | 192 × 192, 45 142 octets | Coins alpha 0 ; disque opaque, centre alpha 255 |
| `icon-round-512.png` | 512 × 512, 236 667 octets | Coins alpha 0 ; disque opaque, centre alpha 255 |
| `icon-maskable-512.png` | 512 × 512, 309 738 octets | Image entièrement opaque ; médaillon dans la zone sûre |
| `apple-touch-icon-180.png` | 180 × 180, 50 066 octets | Fond opaque et sceau circulaire |
| `favicon-64.png` | 64 × 64, 7 874 octets | Coins alpha 0 et centre alpha 255 |

Les PNG ont été relus visuellement pour la 0.6.0. Un test Node indépendant décompresse les pixels des fichiers exportés et vérifie la transparence hors du cercle, l’opacité du médaillon et l’empreinte de l’emblème source. Les fichiers PNG restent versionnés ; leur génération n’est pas nécessaire au déploiement courant. La CI complète, la publication et les trois contrôles navigateur publics de la 0.6.0 ont réussi ; ces preuves restent attribuées à cette édition.

Les dimensions, les empreintes et les contrôles de transparence sont conservés dans [la preuve des icônes 0.6](proofs/v06-icons-proof.json).

## Typographie

**IBM Plex Sans variable** remplace DM Sans et Manrope. La police est distribuée sous OFL-1.1 et hébergée dans le projet, sans chargement depuis un service de polices externe. Les fichiers originaux de la distribution `@fontsource-variable/ibm-plex-sans` 5.3.0 sont utilisés sans modification :

| Ressource | Taille | SHA-256 |
| --- | --- | --- |
| `src/assets/fonts/ibm-plex-sans-latin-ext-wght-normal.woff2` | 30 964 octets | `d160e20920ae4d6556518d352d3af27a74e9b0de3d8fe17b1c1044fc75aa2f81` |
| `src/assets/fonts/ibm-plex-sans-latin-wght-normal.woff2` | 45 712 octets | `e2291e842cf5af167122a22881a740c7f2dda7716f1e8cd76680264f4a859470` |

Total : **76 676 octets**. `src/typography.css` définit les variantes Latin/Latin Extended, les poids variables 100–700, `font-display: swap`, les replis système et les chiffres tabulaires pour les références et indicateurs. Titres, textes, formulaires et boutons utilisent la même famille.

La [provenance](FONT_PROVENANCE.json) conserve l’origine IBM, l’URL de l’archive, son intégrité SHA-512, sa taille et les empreintes des deux fichiers. Le texte OFL est conservé dans `public/licenses/IBM-Plex-Sans-OFL.txt` et [disponible sur le site publié](https://propheticpowerfulman.github.io/SIGCP/licenses/IBM-Plex-Sans-OFL.txt) : HTTP 200, `text/plain`, 4 429 octets, SHA-256 identique au dist. La police est une ressource versionnée ; le paquet de distribution n’est pas ajouté aux dépendances npm.

## Charte et interactions

La ligne d’identité suit l’ordre bleu `#007fff`, jaune `#f7d618`, rouge `#ce1021`, dans les proportions du projet SSDC. Le menu reprend les usages de KCS Nexus AI : rail rétractable, liens nommés, préférence locale et ouverture mobile indépendante.

Les surfaces perle bleutée, les champs adoucis, le bleu nuit/or et le sombre sont conservés. Les profils AP/RC/AV restent des personnages de démonstration. Les cartes tactiles, le rail tablette de 78 px sans préférence explicite, la navigation basse téléphone et les scrollbars sur deux axes sont conservés, avec couleurs forcées et réduction des mouvements.

La 0.6 ajoute un retour visuel au clic et à l’appui clavier, sans remplacer l’action native des boutons. Les états occupés bloquent la répétition de l’action et affichent un chargement explicite. La préférence de réduction des mouvements supprime les effets animés tout en préservant l’usage au clavier ; ces comportements font partie des tests Chromium de cette édition.

## Présentation illustrée 0.6

Le dossier téléchargeable compte **35 pages, 29 captures réelles et 35 signets de navigation**. Toutes ses pages ont été rendues et relues ; les glyphes et les empreintes des captures ont été contrôlés. Les deux exemplaires `docs/IMPERIUM_RDC_Dossier_Revue_Pilote.pdf` et `public/documents/IMPERIUM_RDC_Presentation.pdf` sont identiques : **4 420 731 octets**, SHA-256 `a2dc0448b6d2d13a7df712210343aa53a7987b2d126fa64f5845a35eab5b0a69`. La police IBM Plex Sans reste incorporée en 400/700. Les captures et leurs dimensions de navigateur sont recensées dans [l’inventaire illustré](screenshots/v06-captures.json) ; elles ne constituent pas une validation de tous les appareils physiques.

La [preuve documentaire 0.6](proofs/v06-pdf-proof.json) consigne les vérifications du fichier, du texte et des captures.

## Vérification de la publication 0.6

La suite Node locale est passée à **62 tests réussis**, dont dix tests PWA et quatre tests consacrés au PDF public. Les pixels PNG exportés sont contrôlés, ainsi que l’exclusion des documents métier et les réponses PDF complètes ou par plages d’octets. Une régression construit deux workers depuis des copies temporaires du générateur, change seulement la politique du second et confirme qu’il reçoit un cache distinct malgré des assets identiques. L’échec simulé de son installation laisse l’ancien cache et sa coque hors connexion disponibles.

La [CI de la PR 6, run 46393395763](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46393395763), tâche build `141761196216`, a réussi : **62 tests Node, 34 parcours Chromium et une capture facultative ignorée**, audit npm sans vulnérabilité signalée, typage strict et compilation de production. La PR a été fusionnée dans `main`, source `b52bcd0cc80b1179a928b0a1343aee896e33c0a6`. Sept parcours Chromium ciblés avaient également réussi localement.

Le [run de publication main 46394172025](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46394172025) a réussi avec les mêmes **62 tests Node et 34 parcours Chromium**, une capture facultative ignorée et audit npm à zéro. Les tâches build `141763834131` et deploy `141764596276` ont réussi ; l’artefact `15364664051` mesure 4 721 315 octets. Le déploiement a abouti le 30 novembre 2026 à 09:51:08 UTC.

Le contrôle public a vérifié **19 URL HTTP 200**, types MIME corrects et SHA-256 identiques au `dist` : les 16 ressources précachées, la racine du site, le service worker et la licence OFL. La racine sert `index-CUnNY4uk.js` et `index-BP1UKWf3.css`, avec le cache `7678f4b3332f647e3da6`. Le PDF public est servi en `application/pdf` et correspond aux exemplaires `docs`, `public` et `dist`. Le manifeste garde l’identité `/SIGCP/`, `standalone` et les deux icônes `any` rondes ; le chemin et le rôle `maskable` sont conservés, mais son binaire a bien changé pour la 0.6 (309 738 octets). Ces constats portent sur la version web servie ; l’essai navigateur hors connexion public est distinct.

Le [relevé de publication 0.6](proofs/v06-public-proof.json) archive les réponses, les empreintes et les identifiants du déploiement.

Les [trois contrôles navigateur publics](proofs/v06-public-offline-proof.json) ont réussi sans retry, échec fluctuant ni test ignoré : téléchargement depuis la connexion avec identité des octets du PDF publié ; PDF depuis le menu au format téléphone, hors connexion avec cache HTTP désactivé et réponse `Range` 206 ; coque hors connexion avec service worker actif, CSS, images, tableau de bord à 42 dossiers fictifs et IBM Plex Sans 400/700 réellement chargée. Ces parcours Chromium vérifient les états exercés ; ils ne constituent pas une installation native effectuée sur chaque appareil physique.

## Historique de la vérification 0.5

Pour la 0.5.0, 56 tests Node, 27 parcours Chromium, audit sans vulnérabilité et build strict ont réussi en CI PR 5 ; un test de captures conditionnel ignoré. Six parcours locaux distincts ont réussi. Revue visuelle 0.5 confirmée : **54 états et 4 268 éléments** sur six configurations (1440, 390 et 820 px, clair/sombre). Aucun élément contrôlé avec une autre famille de police, aucun débordement horizontal de la racine et aucune erreur JavaScript relevés. Ces contrôles portent sur les états exercés ; ils ne constituent pas une certification générale d’accessibilité. Six captures `v05-*` sont figées. Publication 0.5 confirmée par le [run main 46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706) : les deux WOFF2 (`font/woff2`), les trois icônes et l’emblème répondent en HTTP 200, avec SHA-256 identiques au dist. Le test public hors connexion a réussi en une tentative : IBM Plex Sans 400/700, CSS, images et 42 dossiers disponibles après rechargement avec réseau/cache HTTP désactivés. Le PDF de revue est vérifié : dix pages, 1 146 551 octets, rendues et inspectées sans défaut constaté, avec IBM Plex Sans incorporée aux poids 400/700 sous des noms internes distincts. Le [rapport](VALIDATION_REPORT.md) consigne les preuves et les limites de ces mesures.

Historique 0.4.0 : six captures `v04-*`, 53 états et 1 407 échantillons de contraste calculables sans échec sur 1440/390/820 px clair/sombre. Minimum texte 5,038:1 ; focus 4,269:1 / 8,818:1 ; survol 5,339:1 / 8,347:1. Les dégradés ont été examinés manuellement. Ces mesures concernent l’ancienne typographie et ne valident pas la nouvelle édition ; elles ne constituent aucune certification générale d’accessibilité ou approbation de charte.
