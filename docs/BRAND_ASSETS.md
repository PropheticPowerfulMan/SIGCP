# Identité visuelle du pilote 0.5.0

## Emblème et icônes

L’emblème provient du fichier `EmblemRDC.jpg` fourni par le concepteur dans Téléchargements. L’original est conservé à l’identique dans `public/brand/emblem-presidence.jpg` : 709 × 709 pixels, 61 844 octets.

SHA-256 : `1D40D86235FF4169450C1BEB9FD47CA4FEC485F3F26FB580A1B874DB6AEC3261`.

L’interface l’affiche avec `object-fit: contain`. Aucune inscription ni armoirie n’est redessinée. Cette intégration ne constitue pas une homologation institutionnelle.

Les icônes dérivées sont produites par `scripts/generate-brand-icons.mjs` en redimensionnant l’image entière : 192 et 512 pixels, maskable 512 avec marge de sécurité, Apple 180 et favicon 64. Elles sont versionnées ; leur génération n’est pas nécessaire au déploiement courant.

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

## État de la vérification

Pour la 0.5.0, 56 tests Node, 27 parcours Chromium, audit sans vulnérabilité et build strict ont réussi en CI PR 5 ; un test de captures conditionnel ignoré. Six parcours locaux distincts ont réussi. Revue visuelle 0.5 confirmée : **54 états et 4 268 éléments** sur six configurations (1440, 390 et 820 px, clair/sombre). Aucun élément contrôlé avec une autre famille de police, aucun débordement horizontal de la racine et aucune erreur JavaScript relevés. Ces contrôles portent sur les états exercés ; ils ne constituent pas une certification générale d’accessibilité. Six captures `v05-*` sont figées. Publication 0.5 confirmée par le [run main 46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706) : les deux WOFF2 (`font/woff2`), les trois icônes et l’emblème répondent en HTTP 200, avec SHA-256 identiques au dist. Le test public hors connexion a réussi en une tentative : IBM Plex Sans 400/700, CSS, images et 42 dossiers disponibles après rechargement avec réseau/cache HTTP désactivés. Le PDF de revue est vérifié : dix pages, 1 146 551 octets, rendues et inspectées sans défaut constaté, avec IBM Plex Sans incorporée aux poids 400/700 sous des noms internes distincts. Le [rapport](VALIDATION_REPORT.md) consigne les preuves et les limites de ces mesures.

Historique 0.4.0 : six captures `v04-*`, 53 états et 1 407 échantillons de contraste calculables sans échec sur 1440/390/820 px clair/sombre. Minimum texte 5,038:1 ; focus 4,269:1 / 8,818:1 ; survol 5,339:1 / 8,347:1. Les dégradés ont été examinés manuellement. Ces mesures concernent l’ancienne typographie et ne valident pas la nouvelle édition ; elles ne constituent aucune certification générale d’accessibilité ou approbation de charte.
