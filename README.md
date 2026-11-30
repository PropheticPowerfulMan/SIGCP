# IMPERIUM RDC · SIGCP

**Système Intégré de Gestion des Courriers Présidentiels — démonstration 0.5.0**

Une information maîtrisée. Une action mieux coordonnée.

Projet initié et conçu par **LOKALA LOMBOTO Jonathan**. Propriétaire intellectuel revendiqué : LOKALA LOMBOTO Jonathan, sous réserve des dispositions institutionnelles, contractuelles et légales applicables.

Proposition technique non homologuée. Institutions, services, agents, références et documents exclusivement fictifs. Ne saisir aucune donnée réelle.

## Accéder à la démonstration

[Ouvrir IMPERIUM RDC](https://propheticpowerfulman.github.io/SIGCP/). L’adresse du projet est conservée. La 0.5.0 est publiée et ses ressources exactes ont été vérifiées ; les preuves de la 0.4.0 restent historiques.

L’écran d’entrée propose **Agent pilote**, **Responsable du courrier** et **Autorité de validation**. Choisir un profil puis « Ouvrir la démonstration ». Aucun mot de passe réel n’est demandé. Le profil présente un usage et n’attribue aucun droit de sécurité. La session locale résiste au rechargement et se ferme depuis le profil.

## Évolutions de la 0.5.0

- Nouvelle typographie **IBM Plex Sans variable**, pour les textes, titres, chiffres et formulaires. Deux fichiers WOFF2 originaux, hébergés dans le projet, remplacent DM Sans et Manrope ; licence OFL et provenance vérifiable conservées.
- Préparation d’une réponse sortante depuis un entrant, avec destinataire et informations préremplis, lien vers l’origine et accès aux réponses depuis la fiche. L’annulation conserve le courrier d’origine ; la réponse suit son propre circuit local.
- Validation des liens de réponse au chargement du registre : origine entrante existante, même institution propriétaire et chronologie cohérente. Les anciens dossiers sans lien restent compatibles.
- Réseau en consultation seule lorsque le registre local est invalide : préparation, progression, reprise et sauvegarde des scénarios sont bloquées ; la lecture de l’historique reste possible.
- Échanges réservés aux sortants validés ou expédiés dont l’institution source est activée. Une destination devenue invalide est effacée et doit être choisie explicitement.
- Nouveau jeu initial de 42 dossiers appartenant à l’espace Pilote A, avec les partenaires fictifs conservés. Les anciens dossiers du navigateur ne sont pas réaffectés automatiquement.

Les thèmes perle bleutée et sombre, l’emblème fourni, la ligne tricolore, la recherche globale Ctrl K, les avertissements de doublons, le menu rétractable, les cartes tactiles et les barres de défilement sur deux axes sont conservés.

La CI a réussi : **56 tests Node, 27 parcours Chromium, audit npm sans vulnérabilité et build TypeScript strict** ; un test de captures conditionnel est ignoré. Six parcours locaux ciblés ont également réussi, sans addition aux suites CI. Aucune nouvelle dépendance npm n’est ajoutée.

Le [run main 46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706) a publié le commit `7228537ffd7bb8a878bd4a7dc59f101b2018ceb5`. Onze URL publiques sont vérifiées en HTTP 200, avec types attendus et empreintes identiques au build ; le cache `9254ae3987de1470e885` contient 13 ressources statiques. La licence OFL est contrôlée séparément.

La revue visuelle couvre 54 états et 4 268 éléments sur 1440/390/820 px en clair/sombre : aucune autre famille de police, aucun débordement horizontal de la racine ni erreur JavaScript relevés. Six captures 0.5 sont figées. Ces contrôles ciblés ne constituent pas une certification générale d’accessibilité.

Le test public hors connexion a réussi en une tentative : réseau coupé et cache HTTP désactivé, IBM Plex Sans 400/700, CSS/images et tableau de bord de 42 dossiers sont disponibles après rechargement. Le PDF de dix pages est rendu et inspecté. Les références et limites de chaque contrôle figurent dans le [rapport de validation](docs/VALIDATION_REPORT.md).

## Démarrer le pilote

Node.js 24 et npm requis.

```sh
npm ci
npm run dev
```

Ouvrir http://127.0.0.1:5173/SIGCP/. Les routes `#/login`, `#/entrant`, `#/workflow` et `#/institutions` fonctionnent sur GitHub Pages sans réécriture serveur.

```sh
npm test
npm run typecheck
npm run build
npm run preview
```

Le build génère le service worker à partir des ressources compilées. Évaluer l’installation et le hors connexion sur la version publiée ou sur la prévisualisation de production.

```sh
npx playwright install chromium
npm run build
npm run test:e2e
```

En local Windows, la configuration utilise Chrome installé ; en CI, Chromium Playwright. Pour les captures, définir `SIGCP_CAPTURE_SCREENSHOTS=1` avant `npm run test:e2e`.

## Parcours disponibles

- Tableau de bord : flux sur sept jours, priorités, échéances, indicateurs et accès aux dossiers.
- Registres entrants et sortants : recherche sans accents, filtres combinés, dates, services, priorités, tri, pagination et export CSV neutralisant les formules.
- Saisie : expéditeur, destinataire, service, agent, canal, priorité, dates, résumé des erreurs et confirmation des doublons potentiels.
- Circuits : affectation, instruction, validation, retour motivé pour correction et archivage. Les entrants ne passent pas par l’expédition ; leurs réponses sortantes possèdent leur propre circuit.
- Fiche : informations, chronologie, liens entre origine et réponses, fiches documentaires fictives téléchargeables en texte.
- Réseau : annuaire fictif, préparation idempotente, transmission/réception/accusé simulés, historique et reprise après échec.
- Navigation clavier, préférence du menu rétractable, modes clair/sombre, notifications locales, journal de session, récupération des données corrompues et réinitialisation.

Sur une ancienne installation, les dossiers déjà enregistrés sont conservés avec leur propriétaire initial. Pour présenter le nouveau jeu de données, utiliser la réinitialisation explicite du pilote après avoir vérifié que seules des données fictives peuvent être effacées.

## Installer l’application

Utiliser « Installer l’application » sur l’écran d’entrée ou « Installer » dans la barre supérieure. Le bouton ouvre la confirmation native quand le navigateur la fournit ; sinon, l’aide indique la procédure de l’appareil : écran d’accueil sur iPhone/iPad et Android, installation Chrome/Edge sur ordinateur, ajout au Dock sur les versions compatibles de Safari pour Mac.

L’identité PWA est propre au projet : identifiant, point d’entrée et périmètre `/SIGCP/`, manifeste, icônes 192/512 pixels et version maskable. La disponibilité et la forme de l’installation dépendent du navigateur et du système ; [voir le guide MDN](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable).

Après une première ouverture en ligne et l’activation du service worker, la coque peut se recharger hors connexion. Le cache contient uniquement le HTML de la version, le JavaScript, le CSS, les polices et les images connues. Aucun résultat d’API, courrier saisi, document téléversé, export ou jeton n’y est ajouté. Le bundle contient le jeu synthétique initial ; les dossiers créés restent dans le stockage local du navigateur.

Une nouvelle version propose une mise à jour explicite, bloquée pendant l’édition d’un formulaire. Le nettoyage concerne seulement les caches préfixés `imperium-sigcp-shell-`.

## Portée du pilote

Les courriers et scénarios utilisent `localStorage`. Aucun serveur métier n’est connecté. Le navigateur n’est pas une frontière de sécurité : les données restent modifiables localement et les journaux n’ont aucune valeur de preuve. Aucun identifiant, jeton ou secret de production n’est demandé.

Les échanges sont des **simulations locales**. Les documents proposés sont des fiches textuelles, sans signature ni valeur institutionnelle. Les profils ne réalisent aucune authentification ou habilitation serveur. L’intégration de l’emblème fourni ne vaut pas approbation institutionnelle.

## Déploiement et documentation

Le workflow [pages.yml](.github/workflows/pages.yml) audite les dépendances, exécute les tests Node, compile et teste les parcours navigateur avant de publier. La source Pages est **GitHub Actions**. Les corrections sont d’abord examinées dans cette démonstration avant migration ; la visibilité du dépôt n’est pas modifiée automatiquement. Voir [la procédure](docs/DEPLOYMENT.md).

Historique : la 0.4.0 avait été publiée par le [run 45986496672](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45986496672), commit `be9463cd13cc596ac63e0e4a190b02272a14c223`. Ses 47 tests Node et 23 parcours Chromium, ses ressources publiques et son contrôle hors connexion ne valident pas la nouvelle édition.

Les deux prompts sont tracés dans [la matrice des exigences](docs/REQUIREMENTS_MATRIX.md). Le backend Java 25/Spring Boot, PostgreSQL, OIDC/MFA, RBAC/ABAC serveur, GED privée, antivirus, messagerie réelle, signatures, passerelle nationale et migration historique restent à réaliser. Le [dossier de revue 0.5.0](docs/IMPERIUM_RDC_Dossier_Revue_Pilote.pdf) comporte dix pages et 1 146 551 octets ; les dix pages rendues sont inspectées et la police est incorporée aux poids 400/700. Il ne remplace pas les douze PDF institutionnels prescrits.

Le générateur PDF `scripts/generate_pilot_report.py` utilise Python 3.12.14, ReportLab 4.4.9 et pypdf 6.21.4 dans l’environnement de génération vérifié ; le rendu `--render` nécessite Poppler (`pdftoppm`). Pour incorporer IBM Plex Sans, FontTools 4.69.1 et Brotli 1.2.1 sont installés uniquement dans `.local/pdf-font-tools`. Les instances temporaires 400/700 restent dans `.local/pdf-fonts`, puis sont incorporées et sous-ensemblées dans le PDF ; aucun TTF séparé n’est distribué. Ces outils n’appartiennent pas aux dépendances de l’application ni à son déploiement Pages.

```sh
python -m pip install --target .local/pdf-font-tools fonttools==4.69.1 brotli==1.2.1
python scripts/generate_pilot_report.py --help
```

Les résultats, révision, URL de CI et captures passés au générateur doivent provenir d’exécutions réelles ; ses valeurs par défaut ne prouvent aucune publication.

Voir [l’état du projet](PROJECT_STATUS.md), [le plan technique](docs/TECHNICAL_PLAN.md), [l’inventaire des dépendances](docs/DEPENDENCIES.md), [la provenance de la police](docs/FONT_PROVENANCE.json) et [les éléments graphiques](docs/BRAND_ASSETS.md). Les [guides de présentation](docs/PRESENTATION_GUIDE.md) et [d’installation](docs/PWA_INSTALLATION.md) sont alignés avec les résultats de la recette 0.5.0.
