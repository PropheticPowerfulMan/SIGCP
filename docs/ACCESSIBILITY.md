# Confort quotidien et accessibilité · pilote 0.9

La version 0.7 remplace les blancs lumineux et les accents dispersés par des surfaces grises mates, un bleu ardoise et des couleurs d’état désaturées. Le choix cherche à limiter la distraction sans réduire la lisibilité. Il ne constitue pas une mesure clinique de fatigue visuelle.

## Référentiels et portée

Le référentiel technique est [WCAG 2.2, recommandation W3C](https://www.w3.org/TR/WCAG22/), avec des contrôles ciblant les critères A et AA applicables aux parcours examinés. Les principes de conception centrée sur l’humain de [ISO 9241-210:2019](https://committee.iso.org/standard/77520.html?browse=tc) guident la démarche. Il n’est revendiqué ni certification ISO, ni conformité WCAG complète, ni homologation institutionnelle.

Une évaluation complète nécessite notamment des essais avec lecteurs d’écran, des agents représentatifs des usages réels, des appareils physiques et un audit humain de tous les contenus et parcours. La conformité juridique et les exigences de l’infrastructure présidentielle devront être déterminées séparément lors de la migration.

| Point contrôlé | Référence et objectif |
| --- | --- |
| Texte courant | [1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) : au moins 4,5:1 ; le seuil de 3:1 est réservé au grand texte répondant à la définition WCAG |
| Contrôles et graphiques informatifs | [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) : au moins 3:1 pour les éléments nécessaires à leur identification |
| Texte visible et nom accessible | 2.5.3 : le nom accessible contient le texte affiché, y compris pendant les états de préparation |
| Cibles | [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) : minimum de 24 pixels CSS ou exceptions prévues ; les commandes tactiles principales visent 44 pixels |
| Clavier | 2.1.1, 2.4.7 et [2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) : accès clavier, focus visible, déclencheur retrouvé après fermeture et non masqué par les surfaces fixes |
| Redistribution et texte | 1.4.10 et 1.4.12 : contrôle à 320 pixels CSS et essai d’espacement accru ; les tableaux peuvent conserver leur propre région défilante |
| Signification des couleurs | 1.4.1 : statuts écrits, valeurs chiffrées, séries nommées et motif distinct pour les sorties ; la couleur n’est pas le seul moyen de transmettre l’état |

## Palette et surfaces

Le fond clair est `#e7e9eb`, les panneaux `#f1f3f4`, le texte principal `#293742` et le secondaire `#52606c`. Le thème sombre utilise `#1b232b`, `#222d36`, `#dce3e8` et `#abb9c5`. La couleur d’action, son survol et sa pression sont définis séparément. Les bordures des champs utilisent un token fonctionnel distinct des séparateurs décoratifs.

Les avertissements, erreurs, informations et réussites ont chacun une couleur de texte et de fond cohérente dans les deux thèmes. Le bandeau permanent de démonstration est neutre. Les anciennes surcharges sombres sont retirées pour éviter que les badges, formulaires et colonnes conservent une autre palette.

Le JPG officiel fourni est conservé intact. Filigrane de travail/fenêtres : 3,5 % en clair, 3,2 % en sombre ; connexion 3,5 % / 3 % ; panneau de présentation 3 %. Les grandes surfaces contiennent 96 % de leur couleur de panneau. Les champs et états colorés restent opaques. La décoration ne capture aucun événement et est ignorée par les technologies d’assistance. Elle disparaît en impression et en couleurs forcées.

Les boutons gardent un retour de pression discret, des ondes moins lumineuses et des déplacements limités à un pixel. Les chargements restent liés à l’opération réelle et bloquent les doubles actions. La préférence système de réduction des mouvements est respectée. Le calcul conservateur des effets superposés (reflet, onde et ombre interne) considère également leur action sur le texte : le minimum des boutons sombres étudiés reste à 4,81:1, et celui des boutons clairs à 5,12:1. Les 110 contextes et les limites du modèle sont documentés dans la preuve de contraste.

## Mouvements et actions · version 0.9

Le mode réellement actif et la cause d’une réduction sont affichés dans les paramètres. Le bouton **Prévisualiser les effets** rejoue les animations natives sans modifier la préférence ; il est indisponible quand les mouvements sont réduits. Les entrées utilisent 18px sur 480ms, les barres 900ms et un décalage plafonné à 200ms. Les textes restent opaques et les valeurs exactes sont immédiatement présentes.

Le survol relève les boutons de 2px. La pression de 3% fonctionne aussi sur les navigateurs tactiles qui n’activent pas :active, avec nettoyage des états au relâchement, à l’annulation ou lors des changements de contexte. Les ondes sont plus visibles, bornées à six et toujours retirées après 720ms. Réduction système, couleurs forcées et impression gardent leur priorité.

La fenêtre de mise à jour utilise un dialogue natif nommé, un titre focalisé et le confinement du focus. Elle ne se ferme pas par Échap ou le fond. Lorsqu’une création est ouverte, **Terminer ma saisie** rend l’accès au formulaire avant de reproposer la mise à jour. Les résultats axe ciblés et les incomplets sont documentés dans le [rapport](VALIDATION_REPORT.md).

## Historique des mouvements · version 0.8

Le réglage **Paramètres → Animations de l’interface** propose système, complètes ou réduites. Le choix reste local au navigateur et fonctionne dans la PWA hors connexion. La réduction de l’appareil et les couleurs forcées restent prioritaires.

Les panneaux se mettent en place en 320ms avec un déplacement de 4–8px ; les décalages sont plafonnés à 160ms. Les barres utilisent une transformation de 620ms et conservent leurs valeurs exactes. Le menu se rétracte en 240ms sur ordinateur et 200ms sur téléphone. Les fenêtres conservent leur hôte natif sans transformation ; leur ombre et leur voile apparaissent brièvement. Les chargements suivent les opérations réelles, sans attente artificielle.

Un seul IntersectionObserver sert aux apparitions ponctuelles. Les observations et animations détachées sont libérées, les mouvements sont interrompus à la réduction, en arrière-plan et pour l’impression. Le contenu final reste visible si ces API sont indisponibles. Les ancêtres animés se stabilisent dès l’appui du pointeur ou la prise de focus de leurs contrôles ; ni le main ni les formulaires ne sont remontés pour jouer une transition. Les ondes de clic gardent une durée de 720ms et un maximum de six effets ; elles sont retirées lorsque leur contrôle disparaît ou qu’un défilement commence.

La comparaison de route utilise le hash complet et vide le marqueur de navigation à chaque changement : Retour/Suivant et les liens profonds restent cohérents. Lorsqu’un indicateur de départ est démonté, le titre reçoit le focus ; une focalisation ultérieure vers une recherche ou une fenêtre reste prioritaire.

La recette 0.8 couvre 38 états axe et 32 états visuels instrumentés, avec onze captures relues. Les légendes de disponibilité des paramètres ont été agrandies à 13px et utilisent le token de texte secondaire. Voir [le rapport et les limites](VALIDATION_REPORT.md).

## Recette reproductible

```sh
npm ci
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Le test `tests/accessibility.spec.ts` utilise `@axe-core/playwright` 4.14.1 avec les tags WCAG A/AA de 2.0, 2.1 et 2.2. Quatre parcours couvrent les thèmes clair/sombre à 1440 et 390 pixels : connexion et bouton survolé, tableau de bord, registre, formulaire avec erreurs, recherche, fiche ouverte depuis la recherche, statistiques. Les deux parcours mobiles ajoutent une largeur de 320 pixels CSS. Les quatre configurations vérifient aussi les paramètres avant et après choix des animations réduites, soit 38 états analysés.

Chaque état conserve les violations, les règles réussies et les résultats incomplets nécessitant une revue humaine. Les vérifications de focus et de débordement restent indépendantes de l’analyse axe. Le pipeline conserve `playwright-report` et `test-results` pendant 14 jours, même en cas de réussite ; les preuves synthétiques retenues pour la livraison sont également archivées dans `docs/proofs`.

Les images, dégradés, pseudo-éléments et filigranes peuvent empêcher axe de déterminer certains fonds. Ces résultats incomplets ne sont pas convertis en réussites : les couleurs sont contrôlées séparément par calcul et revue visuelle. Les calculs conservateurs considèrent une variation de fond de 3,5 % vers le noir ou le blanc en sRGB ; ils concernent les couples documentés, pas chaque pixel ou chaque combinaison arbitraire.

## Limites de la livraison

Le pilote reste une application statique à données fictives. Les profils ne confèrent aucun droit institutionnel. Le PDF de présentation de 35 pages conserve les captures fonctionnelles de la version 0.6 ; il ne sert pas de preuve visuelle de la palette 0.7. L’installation PWA dépend du navigateur et du système. L’identité `/SIGCP/`, les données locales et le périmètre de cache sont conservés.

Les résultats effectivement obtenus, les références CI et les contrôles publics sont consignés dans le [rapport de validation](VALIDATION_REPORT.md).
