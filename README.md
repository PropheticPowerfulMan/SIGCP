# SIGCP

**Système intégré de gestion des courriers présidentiels · Démonstration 0.12**

Une information maîtrisée. Une action mieux coordonnée.

Projet initié et conçu par **LOKALA LOMBOTO Jonathan**. Propriétaire intellectuel revendiqué : LOKALA LOMBOTO Jonathan, sous réserve des dispositions institutionnelles, contractuelles et légales applicables.

Proposition technique non homologuée. Institutions, services, agents, références et documents exclusivement fictifs. Ne saisir aucune donnée réelle.

## Accéder à la démonstration

[Ouvrir SIGCP](https://propheticpowerfulman.github.io/SIGCP/) · [Guide de la version 0.12](docs/RELEASE_V012.md) · [Dossier illustré 0.6 de 35 pages](https://propheticpowerfulman.github.io/SIGCP/documents/IMPERIUM_RDC_Presentation.pdf)

Saisissez directement une adresse e-mail et le mot de passe de la même ligne, puis cliquez sur **Ouvrir la démonstration**. Le compte saisi détermine l’administration et le profil.

Pour remplir les deux champs automatiquement, utilisez **Compte de démonstration** sous le formulaire. Choisissez **Administration** et **Profil**, puis **Utiliser les identifiants de démonstration**. Le bouton **Aide** affiche les deux valeurs de votre sélection.

| Administration | Profil | Adresse e-mail | Mot de passe public |
| --- | --- | --- | --- |
| Institution pilote A | Agent pilote | `agent@ipa.sigcp.test` | `SIGCP-IPA-01` |
| Institution pilote A | Responsable du courrier | `courrier@ipa.sigcp.test` | `SIGCP-IPA-02` |
| Institution pilote A | Autorité de validation | `validation@ipa.sigcp.test` | `SIGCP-IPA-03` |
| Institution partenaire B | Agent pilote | `agent@ipb.sigcp.test` | `SIGCP-IPB-01` |
| Institution partenaire B | Responsable du courrier | `courrier@ipb.sigcp.test` | `SIGCP-IPB-02` |
| Institution partenaire B | Autorité de validation | `validation@ipb.sigcp.test` | `SIGCP-IPB-03` |
| Institution partenaire C | Agent pilote | `agent@ipc.sigcp.test` | `SIGCP-IPC-01` |
| Institution partenaire C | Responsable du courrier | `courrier@ipc.sigcp.test` | `SIGCP-IPC-02` |
| Institution partenaire C | Autorité de validation | `validation@ipc.sigcp.test` | `SIGCP-IPC-03` |

Ces neuf comptes sont publics et fictifs. Le navigateur vérifie les identifiants. SIGCP ne les envoie pas à un serveur et ne les enregistre pas. Pour changer de compte, ouvrez votre profil ou cliquez sur le nom de l’administration dans le menu. **Changer d’administration** permet de sélectionner un autre espace puis de se reconnecter.

## Version 0.12 · Suivre un courrier de A à B

Essayez ce parcours dans un même profil de navigateur. Vous pouvez passer d’un compte à l’autre dans un seul onglet ou ouvrir deux onglets sur [SIGCP](https://propheticpowerfulman.github.io/SIGCP/).

1. Dans A, ouvrez **Réseau institutionnel**, puis **Rédiger pour ce partenaire** sur la carte de B. Créez un courrier avec un objet facile à retrouver et faites évoluer sa fiche jusqu’à **Validé**.
2. Dans le réseau, sélectionnez ce nouveau courrier et B, puis **Préparer le scénario** et **Transmettre au partenaire**. Les scénarios fournis en exemple restent des exercices indépendants.
3. Dans B, ouvrez **Courriers à réceptionner** depuis le réseau, puis **Enregistrer la réception**. B obtient sa propre référence dans les courriers entrants.
4. Revenez dans A pour **Constater la réception**, puis **Confirmer l’accusé fictif**. Les deux administrations conservent des dossiers distincts.

Les registres se mettent à jour entre les onglets du même navigateur. Les brouillons de création et de réponse restent dans l’onglet de saisie, par administration et par profil. Le [guide 0.12](docs/RELEASE_V012.md) explique comment les reprendre, gérer une modification concurrente et vérifier les informations partagées.

## Historique 0.11 · Un registre par administration

Les trois profils d’une même administration travaillent sur son registre. Les indicateurs, la recherche, les courriers, les réponses liées, les exports et le journal des échanges suivent l’administration du compte. Sur un navigateur sans données antérieures, A démarre avec 42 dossiers, B avec 24 et C avec 12. Les trois administrations peuvent se connecter. Seules A et B participent à la simulation des échanges.

Le pilote reprend les dossiers valides de l’ancien registre selon leur administration d’origine. Les préférences d’interface restent communes au navigateur. Le [guide 0.11](docs/RELEASE_V011.md#comparer-deux-registres) présente les étapes de comparaison des registres avant l’introduction des remises locales.

Le cloisonnement des comptes sert à la démonstration. GitHub Pages héberge l’application statique. Le pilote ne transmet aucun dossier à une administration réelle ou à un autre appareil. Une mise en service avec des données institutionnelles exige une authentification et un contrôle des droits côté serveur. Voir le [modèle de sécurité](docs/SECURITY_MODEL.md).

## Historique 0.10 · [Connexion et mise à jour obligatoire](docs/RELEASE_V010.md)

La première ouverture de cette version demande de choisir à nouveau un profil si vous aviez une session 0.9. Vos dossiers enregistrés et vos préférences locales sont conservés.

L’application recherche les mises à jour en ligne quand elle est visible. Pour lancer une recherche, ouvrez **Paramètres → Version et mises à jour → Vérifier les mises à jour**. Une fenêtre centrale bloque la navigation dès qu’une nouvelle version est prête. Si vous créez un courrier ou saisissez un motif de correction, choisissez **Terminer ma saisie**, enregistrez votre travail, puis cliquez sur **Mettre à jour maintenant**.

Les [protections et limites du pilote](docs/SECURITY_MODEL.md) détaillent le stockage local, les restrictions du navigateur et les contrôles de publication.

## Historique 0.9 · effets visibles et mise à jour centrale

La version **0.9** a été publiée avec la [CI principale](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47321988074). Elle comptait 62 tests Node et 46 parcours Chromium réussis, une capture facultative ignorée. L’audit npm ne signalait aucune vulnérabilité. Les six parcours Motion et les deux cycles réels de mise à jour étaient inclus dans ces 46 parcours.

- La fenêtre de mise à jour apparaît automatiquement au centre lorsqu’une nouvelle version complète est prête. Elle conserve l’emblème, le filigrane et le bandeau tricolore, bloque Échap et le fond, puis demande **Mettre à jour maintenant**.
- Un formulaire de création peut être terminé et enregistré avant le rechargement. Une activation depuis un autre onglet ne force pas le rechargement de cet onglet en cours de saisie. L’activation d’une version déjà préparée fonctionne hors connexion.
- Ondes de clic plus lisibles, survol de 2px, pression tactile et clavier liée aux événements réels, panneaux de 18px sur 480ms et graphiques de 900ms. La palette quotidienne reste inchangée.
- **Paramètres → Animations de l’interface** affiche le mode effectif et propose **Prévisualiser les effets**. La réduction de l’appareil et les couleurs forcées restent prioritaires. La version reçue est visible dès la connexion.

Si une ancienne session était déjà ouverte avant l’introduction de cette fenêtre, rouvrez ou actualisez une fois l’application en ligne pour recevoir le nouveau comportement. Les données locales enregistrées sont conservées. [Validation détaillée](docs/VALIDATION_REPORT.md).

## Historique 0.8 · une interface vivante

La version 0.8 est publiée et contrôlée : [CI principale](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47281443087) avec 62 tests Node et 42 parcours Chromium réussis sans reprise, une capture facultative ignorée, audit npm sans vulnérabilité signalée et build strict. Les quatre parcours axe couvrent 38 états, dont les paramètres en mode complet/réduit ; les quatre parcours Motion vérifient navigation, préférences, focus, géométrie des ondes et impression.

- Apparition ponctuelle et décalée des panneaux et cartes, graphiques qui se mettent en place, menu fluide et confirmations visuelles. Le rythme s’inspire des composants du projet local KCS Nexus AI ; les effets sont adaptés à une interface de travail quotidienne.
- Retours de pression et contours de chargement liés aux opérations réelles. Les valeurs définitives sont présentes immédiatement.
- Réglage **Paramètres → Animations de l’interface** : système, complètes ou réduites. La réduction de mouvement de l’appareil et les couleurs forcées restent prioritaires. Les graphiques retrouvent leur état final pour l’impression.
- Nettoyage des animations et des cibles retirées, focus stable dans les fenêtres et navigation Retour/Suivant corrigée.
- Légendes des paramètres agrandies et contrastées. La palette douce, les filigranes, IBM Plex Sans et l’identité PWA sont conservés.

Recette visuelle : 32 états sur quatre configurations, onze captures relues, menu réellement mesuré pendant sa transition, filtres répétés sans cible détachée retenue. Le téléchargement du PDF continue correctement lors du passage en mode réduit. Les 19 URL publiques correspondent au build ; la préférence et les mouvements restent utilisables après rechargement hors connexion, cache HTTP désactivé.

[Validation et preuves](docs/VALIDATION_REPORT.md) · [Confort et accessibilité](docs/ACCESSIBILITY.md). Les éditions suivantes sont présentées comme historique ; le PDF de 35 pages reste le dossier fonctionnel 0.6.

## Historique 0.7 · confort quotidien et accessibilité

Version 0.7 publiée et vérifiée : palette mate pour le travail quotidien, contrastes contrôlés, noms accessibles cohérents et navigation au clavier consolidée. Le [run principal](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47223912772) réussit 62 tests Node et 38 parcours Chromium sans reprise ; une capture facultative est ignorée. Audit npm : 0 vulnérabilité signalée. Les quatre parcours axe analysent 30 états dans les deux thèmes, à 1440/390 pixels et jusqu’à 320 pixels CSS.

- Gris doux, bleu ardoise et états désaturés dans les deux thèmes ; bordures fonctionnelles distinctes des séparateurs décoratifs.
- Texte secondaire contrasté, commandes tactiles principales de 44 pixels, focus visible et retrouvé après la fermeture des fenêtres.
- Filigranes plus discrets, surfaces à 96 %, survols cohérents, animations de pression atténuées et mouvements réduits respectés.
- Graphiques avec valeurs et légendes cohérentes, motif pour les sorties et contraste barres/piste contrôlé.
- Couleurs du navigateur et de la PWA harmonisées ; identité installée et données locales conservées.

110 contextes de contraste calculés passent les seuils retenus ; 26 états visuels et dix captures ont été relus. Les résultats incomplets d’axe restent soumis à la revue humaine. Ces contrôles ciblés ne constituent ni une certification WCAG complète ni une certification ISO. Voir [le périmètre et les preuves](docs/ACCESSIBILITY.md).

[Publication vérifiée](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47223912772) · [Validation](docs/VALIDATION_REPORT.md). Le PDF reste le dossier fonctionnel 0.6 et ne présente pas la nouvelle palette. Les éléments ci-dessous décrivent l’historique vérifié des éditions précédentes.

## Historique 0.6.1 · filigranes RDC

Le traitement de l'emblème reprend l'approche de SIGA, adaptée aux surfaces bleu nuit et perle du pilote. Le JPG original demeure intact ; aucun nouvel emblème n'est dessiné.

- Sceau centré derrière l'espace de travail, avec un positionnement tenant compte du menu déployé, du rail réduit et du tiroir mobile.
- Sceau propre à chaque fenêtre native, aux notifications, au formulaire de connexion et à son panneau de présentation ; le contenu et les champs restent au premier plan.
- En clair : opacité de 6 %, gris partiel et mélange `multiply`. En sombre : 5 %, inversion en gris et mélange `screen`. La connexion emploie un traitement plus léger à 5,2 % / 4,5 %.
- Grandes surfaces légèrement translucides, tout en conservant l'opacité des champs, en-têtes et états colorés. Les couches décoratives sont ignorées par les technologies d'assistance et ne capturent ni clic ni sélection.
- Filigranes masqués en impression et en couleurs forcées. Les effets et coordonnées des boutons conservent leur propre espace : aucun filtre ou transformation n'est ajouté à l'hôte du dialogue.

La version 0.6.1 est validée et publiée par le [run 47198652548](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/47198652548). Les [preuves visuelles](docs/proofs/v061-visual-proof.json), la [vérification des fichiers publics](docs/proofs/v061-public-proof.json) et le [contrôle navigateur hors connexion](docs/proofs/v061-public-watermark-proof.json) sont archivés. Les détails de ce traitement sont documentés dans [les éléments graphiques](docs/BRAND_ASSETS.md).

Le **dossier PDF 0.6.0 de 35 pages est conservé sans modification** comme référence fonctionnelle du 30 novembre 2026. Ses 29 captures ne présentent pas les filigranes ajoutés en 0.6.1 ; il ne constitue donc pas une preuve visuelle de cette mise à jour.

## Historique vérifié · évolutions de la 0.6.0

- Dossier public illustré accessible depuis la connexion, le menu, la barre supérieure et l’aide. Le téléchargement affiche son véritable état de préparation, permet de réessayer après une erreur et offre un lien de consultation. Une requête déjà en cours ne se répète pas au double clic.
- Contrôle de la réponse HTTP, de la signature `%PDF-` et de la limite de **25 Mio** avant téléchargement. Le PDF final vérifié comporte 35 pages, 29 captures réelles et 35 signets, pour 4 420 731 octets ; sa copie publique est vérifiée en HTTP 200, application/pdf et empreinte identique.
- Seul le chemin `documents/IMPERIUM_RDC_Presentation.pdf` rejoint la liste des ressources statiques admises en cache. Les courriers, documents métier, téléversements, exports, réponses d’API et jetons restent exclus. Le lecteur PDF bénéficie des plages simples HTTP 206 et du refus 416 des plages impossibles, y compris hors connexion après activation du cache.
- Icônes PWA 192/512 arrondies à coins transparents et icône maskable distincte à fond opaque. Le JPG de l’emblème fourni reste intact.
- Effets de pression et d’onde sur les boutons et liens de navigation concernés, compatibles avec clavier, dialogues et activation assistée. Les contrôles désactivés ou occupés et la préférence de réduction des mouvements sont respectés ; les indicateurs de chargement suivent les opérations réelles.

IBM Plex Sans locale, thèmes perle bleutée/sombre, emblème et ligne tricolore, menu rétractable, cartes tactiles, scrollbars sur deux axes, recherche Ctrl K et réponses liées sont conservés. Les anciens dossiers du navigateur ne sont pas réaffectés.

Preuves historiques du 30 novembre 2026 : la CI 0.6.0 a réussi avec **62 tests Node, 34 parcours Chromium, audit npm sans vulnérabilité et build TypeScript strict** ; un test de captures conditionnel est ignoré. Sept nouveaux parcours locaux avaient également réussi sans reprise (quatre effets, trois PDF), sans addition aux suites CI.

Le [run main 46394172025](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46394172025) a publié le commit `b52bcd0cc80b1179a928b0a1343aee896e33c0a6`. Les 19 URL contrôlées répondent en HTTP 200, avec types MIME et SHA-256 conformes au build. Cache `7678f4b3332f647e3da6`, 16 ressources ; PDF public identique aux copies de revue et de construction.

**Trois tests publics ont réussi sans reprise** : téléchargement du PDF depuis la connexion, accès mobile et PDF hors connexion avec plage 206, puis rechargement du tableau de bord de 42 dossiers avec IBM Plex Sans 400/700, CSS et images. Le cache HTTP est désactivé pour les contrôles hors connexion. Les durées, preuves et limites sont consignées dans le [rapport de validation](docs/VALIDATION_REPORT.md). Les résultats 0.5 restent historiques.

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

Le build exige le PDF public dans `public/documents/IMPERIUM_RDC_Presentation.pdf`. Il refuse un fichier absent, sans signature `%PDF-` ou supérieur à 25 Mio. La version du cache dépend des octets du PDF et du code canonique du service worker. Une modification du document ou du worker crée un espace de cache distinct ; une installation échouée conserve le cache de la version active.

```sh
npx playwright install chromium
npm run build
npm run test:e2e
```

En local Windows, la configuration utilise Chrome installé ; en CI, Chromium Playwright. Pour les captures conditionnelles, définir `SIGCP_CAPTURE_SCREENSHOTS=1`. Évaluer installation et hors connexion sur une construction de production, pas avec le serveur de développement.

## Parcours disponibles

- Tableau de bord : flux sur sept jours, priorités, échéances, indicateurs et accès aux dossiers.
- Registres : recherche sans accents, filtres combinés, tri, pagination et CSV neutralisant les formules.
- Les formulaires vérifient les champs et les doublons potentiels. Un brouillon de création ou de réponse peut être repris dans le même onglet.
- Circuits : affectation, instruction, validation, retour motivé pour correction et archivage. Les réponses sortantes liées aux entrants suivent leur propre circuit.
- Fiche : informations, chronologie, origine/réponses et fiches documentaires synthétiques téléchargeables en texte.
- Le réseau relie les registres locaux de A et B pour exercer la transmission, la réception et l’accusé. C conserve un registre autonome.
- Présentation : dossier public illustré, avec préparation, confirmation et reprise de téléchargement.

Avant de restaurer les exemples, exportez les dossiers à garder. La [procédure de réinitialisation](docs/RELEASE_V012.md#restaurer-les-exemples) précise les effets sur les dossiers, les échanges et les brouillons.

## Installer l’application

Utiliser « Installer l’application » à l’entrée ou « Installer » dans la barre supérieure. Quand le navigateur le permet, le bouton ouvre sa confirmation native ; sinon, l’aide décrit la procédure adaptée à l’appareil. L’installation dépend du navigateur et du système : [guide MDN](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable).

Identifiant, point d’entrée et périmètre restent `/SIGCP/`, en mode `standalone`. Les icônes `any` arrondies et l’icône maskable remplissent des usages différents ; la forme finale dépend du lanceur du système.

Après une première ouverture en ligne et l’activation du service worker, les ressources statiques connues et le seul PDF public de présentation sont disponibles dans le cache. Les dossiers créés restent dans `localStorage`, indépendamment du cache PWA. Les documents métier ne deviennent pas des ressources publiques ou hors connexion.

La fenêtre obligatoire s’affiche lorsqu’une mise à jour complète est prête. Le rechargement attend la fin de la saisie protégée et votre confirmation. Le nettoyage vise uniquement les caches de l’application. Voir le [guide PWA](docs/PWA_INSTALLATION.md) et la [procédure de mise à jour 0.12](docs/RELEASE_V012.md#mettre-à-jour-sigcp).

## Portée et documentation

La démonstration ne comporte aucun serveur métier. Le navigateur et ses journaux ne constituent pas une frontière de sécurité ni une preuve institutionnelle. Aucun identifiant, secret ou jeton de production n’est demandé. Les profils ne réalisent aucune authentification ou habilitation serveur ; les échanges sont des simulations locales.

Le dossier de présentation est un document public du projet, distinct des fiches de courriers fictives et des futurs documents institutionnels privés. Il ne remplace pas les douze PDF prescrits dans les deux prompts. Le [dossier public](https://propheticpowerfulman.github.io/SIGCP/documents/IMPERIUM_RDC_Presentation.pdf) est vérifié sur `/SIGCP/documents/IMPERIUM_RDC_Presentation.pdf`, avec le même contenu que les copies de revue et de construction.

Le workflow [pages.yml](.github/workflows/pages.yml) audite les dépendances, teste, compile puis publie sur `main`. Source Pages : **GitHub Actions**. Les corrections sont examinées dans cette démonstration avant migration. Voir [la procédure](docs/DEPLOYMENT.md).

Historique 0.5 : [run main 46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706), commit `7228537ffd7bb8a878bd4a7dc59f101b2018ceb5`, 56 Node/27 Chromium, cache `9254ae3987de1470e885`, contrôle public hors connexion et PDF de dix pages vérifiés. Ces résultats restent attribués à cette ancienne édition.

Le générateur documentaire utilise Python, ReportLab, pypdf et les outils locaux FontTools/Brotli pour incorporer IBM Plex Sans ; Poppler sert au rendu. Ils ne font pas partie des dépendances npm de l’application. Voir [l’inventaire](docs/DEPENDENCIES.md). Les résultats et captures fournis au générateur doivent provenir d’exécutions réelles.

Voir [l’état du projet](PROJECT_STATUS.md), [les 40 sections des exigences](docs/REQUIREMENTS_MATRIX.md), [le plan technique](docs/TECHNICAL_PLAN.md), [la provenance de la police](docs/FONT_PROVENANCE.json), [les éléments graphiques](docs/BRAND_ASSETS.md) et [le guide de présentation](docs/PRESENTATION_GUIDE.md).
