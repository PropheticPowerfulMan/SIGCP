# Guide de présentation — IMPERIUM RDC / SIGCP v0.6.0

Édition de revue du **lundi 30 novembre 2026**, heure de Lagos (UTC+1).

Édition **0.6.0 validée et publiée** : dossier illustré téléchargeable depuis l’accès et l’application, icône PWA circulaire et interactions enrichies. La [CI de la PR 6, run 46393395763](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46393395763), tâche build `141761196216`, a réussi, puis la source `b52bcd0cc80b1179a928b0a1343aee896e33c0a6` a été fusionnée et publiée par le [run main 46394172025](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46394172025). Les deux exécutions ont réussi avec **62 tests Node, 34 parcours Chromium et une capture facultative ignorée**, audit npm sans vulnérabilité signalée, typage strict et compilation de production. Sept parcours ciblés ont aussi réussi localement. La version servie a été contrôlée sur **19 URL HTTP 200**, types MIME corrects et SHA-256 identiques au `dist`, puis trois parcours publics ont réussi sans retry, échec fluctuant ni test ignoré. Les bilans 0.5.0 et antérieurs conservés plus bas sont historiques.

Initiateur et concepteur : **LOKALA LOMBOTO Jonathan**.

Objectif : présenter en cinq minutes le parcours d’un courrier, l’identité visuelle et l’accès sous forme d’application installable, puis distinguer clairement le pilote et la future plateforme institutionnelle.

Adresse : [Ouvrir IMPERIUM RDC](https://propheticpowerfulman.github.io/SIGCP/).

## Emporter la présentation illustrée

Le bouton **Télécharger la présentation** figure sur la page de connexion et dans l’application. Il prépare le PDF publié, signale son chargement puis confie son enregistrement au navigateur. **Consulter le PDF** permet de l’ouvrir dans un nouvel onglet lorsque cette option est affichée. Le dossier est également accessible à son [adresse publique stable](https://propheticpowerfulman.github.io/SIGCP/documents/IMPERIUM_RDC_Presentation.pdf), vérifiée en HTTP 200 et `application/pdf`.

Préparer l’appareil en ligne avant un déplacement : le PDF public fait partie des ressources statiques autorisées pour la PWA. La disponibilité hors connexion dépend de la préparation effective et du stockage conservé par le navigateur ; elle doit être vérifiée sur l’appareil de présentation. Aucun courrier saisi ni export métier n’est ajouté à ce précache. Sur iPhone ou iPad, utiliser au besoin la feuille de partage du lecteur PDF pour enregistrer le fichier.

Le dossier donne une page de contexte aux fonctionnalités et une capture réelle aux états utiles. Son inventaire ordonné, ses dimensions, ses routes et les empreintes des images sont consignés dans `docs/screenshots/v06-captures.json`. Les vues téléphone et tablette sont obtenues par dimensions de navigateur ; elles ne constituent pas une certification de tous les appareils physiques.

Le dossier illustré 0.6 final compte **35 pages, 29 captures réelles et 35 signets de navigation**. Les 35 pages ont été rendues et relues ; les empreintes des images et les glyphes du texte extrait ont été contrôlés. Les captures de connexion montrent le bouton PDF sur ordinateur et téléphone ; l’aide d’installation a été capturée dans un contexte réellement contrôlé par le service worker, après vérification de la présence du PDF public dans son cache. Cette préparation locale précède le build final qui embarque le dossier.

Les deux exemplaires `docs/IMPERIUM_RDC_Dossier_Revue_Pilote.pdf` et `public/documents/IMPERIUM_RDC_Presentation.pdf` doivent rester identiques : **4 420 731 octets**, SHA-256 `a2dc0448b6d2d13a7df712210343aa53a7987b2d126fa64f5845a35eab5b0a69`. La page de preuves du PDF distingue les résultats locaux connus et l’historique 0.5 ; elle renvoie au rapport du dépôt pour la publication et la recette finales 0.6, effectuées après sa génération.

La [preuve documentaire 0.6](proofs/v06-pdf-proof.json), la [preuve des icônes](proofs/v06-icons-proof.json), le [relevé de publication](proofs/v06-public-proof.json) et la [preuve des trois parcours publics](proofs/v06-public-offline-proof.json) conservent les contrôles du dossier, de son identité visuelle et de la version servie.

Les trois parcours publics vérifient le téléchargement depuis la connexion avec identité des octets du PDF publié ; le PDF depuis le menu au format téléphone, hors connexion avec cache HTTP désactivé et réponse `Range` 206 ; la coque hors connexion avec service worker actif, styles, images, tableau de bord à 42 dossiers fictifs et IBM Plex Sans réellement chargée en 400/700. Ces essais Chromium ne constituent pas une installation native exécutée sur chaque appareil physique. Préparer et répéter la séance sur l’appareil effectivement utilisé.

Pour générer à nouveau le document depuis les images du dépôt : exécuter `scripts/generate_pilot_report.py` avec le runtime Python documenté, ReportLab, pypdf et les outils de police locaux, puis `--capture-manifest docs/screenshots/v06-captures.json --render`. Relire chaque page rendue avant de copier le même binaire vers `public/documents/IMPERIUM_RDC_Presentation.pdf` ou d’utiliser `--publish`. Le générateur vérifie la provenance de la police et recrée ses instances privées 400/700 ; aucune TTF préexistante n’est requise.

## Repères de la revue 0.6.0

- **Dossier sur le site et dans la PWA.** Télécharger depuis l’accès ou l’espace de travail, conserver une copie locale et vérifier l’ouverture avant la séance. Une erreur de téléchargement reste visible et permet de réessayer.
- **Médaillon circulaire.** Les icônes standard utilisent un contour transparent autour du sceau original complet. Le système peut imposer son propre fond ou masque, particulièrement sur iOS ; ne pas promettre une silhouette identique sur tous les lanceurs.
- **Retours d’action.** Les commandes donnent un retour au clic et les actions en chargement présentent leur état. La préférence de réduction des animations est respectée ; aucun effet n’accorde de droit institutionnel.
- **Visite illustrée complète.** Parcourir le registre entrant et sortant, les filtres, la recherche globale, les onglets de fiche, les erreurs de saisie, le doublon explicite, la réponse liée, les circuits, la validation, les archives, les statistiques, le réseau simulé, le journal et les paramètres. Terminer par le guide d’installation, la tablette, le téléphone et le thème sombre.

## Message d’ouverture

> « IMPERIUM RDC organise les correspondances et rend chaque étape de traitement lisible. Cette démonstration utilise exclusivement des données fictives. Elle sert à valider les usages avant le raccordement à une infrastructure institutionnelle approuvée. »

L’emblème présenté est le fichier fourni et autorisé par le concepteur. Son affichage ne signifie pas que l’application a reçu une homologation institutionnelle.

## Préparation avant la séance

1. Ouvrir la version publiée en ligne dans Chrome ou Edge sur l’ordinateur de présentation et vérifier son numéro de version. Éviter une fenêtre privée pour que les dossiers fictifs puissent être conservés normalement.
2. Vérifier l’affichage de l’emblème, de la nouvelle typographie **IBM Plex Sans**, de la page d’entrée, du tableau de bord et du contrôle d’installation. Attendre le chargement de la coque de l’application avant toute démonstration hors connexion.
3. Se familiariser avec les trois profils fictifs : **Agent pilote**, **Responsable du courrier**, **Autorité de validation**. Ils personnalisent le parcours d’entrée ; ils ne créent aucun droit de sécurité.
4. Préparer un registre de démonstration connu. Une réinitialisation remplace les modifications locales : ne la faire qu’avant la séance, après avoir conservé tout exemple utile.
5. Repérer un courrier entrant d’**Institution partenaire B**, propriété de l’espace pilote A, puis préparer une réponse pour le parcours ci-dessous. Pour l’échange simulé, vérifier un courrier sortant validé ou expédié, une institution source connectée et une institution destinataire distincte et connectée. Un profil en consultation seule conserve l’accès à la lecture, sans faire progresser l’échange.
6. Préparer la connexion Internet, un affichage lisible, la démonstration mobile si disponible et une copie du dossier de revue illustré. Conserver les guides et captures réelles localement en solution de secours.
7. Si une mise à jour est proposée, terminer les formulaires, l’appliquer avant la présentation et refaire un passage rapide sur le parcours.

## Déroulé de cinq minutes

| Temps | Action à montrer | Message à faire passer |
| --- | --- | --- |
| 00:00–00:25 | Page d’entrée, emblème, typographie, profil **Agent pilote**, puis **Ouvrir la démonstration** | « L’interface partage une identité cohérente sur ordinateur, tablette et téléphone. L’entrée reste une session de démonstration, sans mot de passe réel. » |
| 00:25–00:55 | Tableau de bord et recherche globale avec Ctrl K ou la commande de recherche | « Les indicateurs et la recherche portent sur les dossiers fictifs de ce navigateur. La police est servie localement et le thème clair reste adouci. » |
| 00:55–01:35 | **Nouveau courrier** : créer l’exemple ci-dessous | « Le propriétaire du dossier reste distinct du destinataire. La saisie est validée et un doublon possible demande une confirmation explicite. » |
| 01:35–02:25 | Fiche entrante : **Préparer une réponse**, vérifier le préremplissage puis enregistrer le sortant | « Le courrier sortant conserve un lien vers son origine et le même propriétaire. Préparer une réponse ne clôture pas et ne réinitialise pas le courrier reçu. » |
| 02:25–02:55 | Ouvrir le courrier d’origine, retrouver la réponse, puis recharger la page | « Les deux fiches se retrouvent dans les deux sens. Le lien enregistré persiste dans ce navigateur. Il ne s’agit pas d’une transmission réelle. » |
| 02:55–03:45 | Courrier sortant préparé : circuit de validation, puis **Réseau institutionnel** avec partenaire fictif éligible | « La validation reste fictive. Une transmission technique, une réception administrative et un accusé de réception sont trois étapes simulées distinctes. » |
| 03:45–04:20 | **Installer l’application** ; accepter si le navigateur propose l’installation, sinon ouvrir le guide adapté | « Une icône dédiée permet de retrouver l’espace. Le mode d’installation dépend du navigateur et de l’appareil. » |
| 04:20–04:45 | Sur l’appareil préparé, couper temporairement la connexion puis rouvrir l’application ; rétablir le réseau | « La coque statique déjà chargée reste disponible hors connexion. Les dossiers fictifs restent locaux ; aucun serveur institutionnel n’est synchronisé. » |
| 04:45–05:00 | Conclusion et prochaine étape | « Après validation des usages : backend Java/Spring, base PostgreSQL, identité OIDC/MFA, habilitations serveur et GED privée. L’extension nationale se fera par phases autorisées. » |

Si l’installation ou la confirmation système prend trop de temps, montrer le guide et garder le parcours métier comme priorité de la présentation.

## Fonctions métier conservées depuis la revue 0.5.0

- **Typographie locale.** IBM Plex Sans variable unifie les titres, les chiffres, les formulaires et les libellés. Les fichiers de police Latin et Latin Extended sont hébergés avec l’application, sous licence OFL ; aucun service de police tiers n’est appelé. La provenance, la version et les empreintes sont consignées dans `docs/FONT_PROVENANCE.json`, avec la licence dans `public/licenses/IBM-Plex-Sans-OFL.txt`.
- **Réponse liée à un courrier entrant.** Dans sa fiche, choisir **Préparer une réponse**. Le type est fixé à sortant et l’institution propriétaire reste celle de l’entrant ; l’expéditeur devient le destinataire initial et le destinataire devient l’expéditeur du courrier reçu. L’objet est prérempli avec **Réponse :** et reste modifiable dans la limite du formulaire. Contrôler les données puis enregistrer. La fiche sortante affiche **Courrier d’origine** ; la fiche entrante affiche **Réponses préparées**. Utiliser leurs boutons pour naviguer, puis recharger la page afin de constater la conservation du lien. La préparation seule ne crée pas de courrier et ne modifie pas le statut de l’entrant.
- **Registre et échanges cohérents.** Les 42 nouveaux exemples du registre appartiennent à l’espace pilote A ; B et C restent des correspondants fictifs. Les anciens dossiers déjà enregistrés dans le navigateur gardent leurs propriétaires. Pour un échange sortant, le propriétaire représente la source ; les deux institutions doivent être connectées et distinctes. Une réponse adressée au même espace reste locale. Ces règles locales ne créent aucune isolation ou habilitation serveur.

- **Recherche globale.** Depuis les rubriques de l’espace de démonstration, utiliser la commande **Ouvrir la recherche globale**, `Ctrl K` ou `Cmd K` sur Mac. Saisir une référence ou plusieurs mots des métadonnées, puis ouvrir une fiche. `Tab` parcourt les résultats, `Entrée` ouvre le résultat choisi et `Échap` ferme la fenêtre. Fermer d’abord une autre fenêtre ou un formulaire : la recherche ne superpose pas une seconde fenêtre à la saisie en cours.
- **Institutions explicites.** Le champ **Institution propriétaire du dossier** représente l’émetteur d’un échange sortant. **Choisir une institution destinataire** est une aide distincte qui ne change pas ce propriétaire. Le nom libre déjà saisi est conservé ; **Utiliser ce destinataire** permet son remplacement volontaire si un autre choix est proposé.
- **Doublons possibles.** Les courriers partageant l’objet, l’expéditeur, la date et le type après normalisation déclenchent un avertissement avec leurs références. Comparer les dossiers avant de cocher **Je confirme qu’il s’agit d’un courrier distinct.**, puis choisir **Confirmer et enregistrer**. Aucune création ne doit précéder cette confirmation. Des objets identiques ne sont pas interdits arbitrairement ; l’avertissement aide à décider.
- **Erreurs de formulaire.** Les liens du résumé d’erreurs focalisent le champ à corriger et le ramènent dans la zone visible, sans changer de rubrique ni perdre le formulaire.
- **Profils cohérents.** Le profil fictif choisi se retrouve dans l’acteur des créations, transitions et événements présentés. Cette cohérence de démonstration n’ajoute aucune authentification ou habilitation serveur.
- **Lecture plus douce.** Le thème clair utilise des surfaces moins éclatantes. Vérifier le confort de lecture sur l’écran de présentation ; aucune certification d’accessibilité n’est déduite de ce changement visuel.

Pour illustrer l’avertissement de doublon pendant les questions, reprendre volontairement un exemple déjà enregistré. Montrer d’abord l’absence de nouvelle création, puis la comparaison des références. Ne confirmer que si l’on souhaite réellement conserver un second exemple fictif distinct. Une modification des champs ou des dossiers correspondants demande une nouvelle confirmation.

Pour le parcours de réponse, utiliser de préférence un nouvel exemple B → espace pilote A. Dans le formulaire, montrer le bloc **Courrier d’origine de la réponse** avant l’enregistrement. La référence d’origine doit rester un entrant existant du même propriétaire ; une référence absente ou incohérente est refusée. Une réponse est un nouveau dossier sortant avec son propre historique ; aucun statut de l’entrant n’est réinitialisé. Le rechargement d’anciens dossiers sans lien reste accepté.

## Astuces pour téléphone et tablette

- **Téléphone : commencer par l’accès.** Sur petit écran, la zone de profil doit arriver avant la présentation longue du projet. Choisir le profil puis ouvrir la démonstration ; aucun mot de passe réel ne doit être saisi.
- **Navigation rapide en bas.** Utiliser les destinations affichées dans la barre inférieure. Pour les autres fonctions, ouvrir le menu complet. Vérifier la destination active avant de poursuivre la présentation.
- **Courriers sous forme de cartes.** Sur les petits écrans, parcourir les cartes plutôt que chercher les colonnes d’un grand tableau. Toucher le dossier pour voir son détail, sa priorité, son échéance et son évolution. Si la recherche ne donne rien, effacer les filtres avant de changer de registre.
- **Tablette : rail compact.** Le menu latéral compact laisse davantage de place au contenu. Développer le menu pour retrouver les libellés, puis le rétracter pour présenter une fiche ou un registre.
- **Saisie tactile.** Utiliser les commandes principales suffisamment espacées. Quand le clavier est ouvert, faire défiler le formulaire pour retrouver le champ ou la validation ; vérifier l’échéance avant d’enregistrer.
- **Fiches et fenêtres longues.** Faire défiler leur contenu jusqu’aux actions de fin. Fermer la fenêtre avec sa commande dédiée avant de changer de destination.
- **Défilement assorti.** Les barres de défilement reprennent la palette bleu nuit et or lorsque le navigateur permet ce rendu. Leur visibilité reste adaptée au système ; une barre discrète n’empêche pas le geste de défilement.
- **Installation.** Préparer l’appareil en ligne puis utiliser la commande Installer ou son guide adapté. La présentation tactile ne doit pas devenir une promesse d’installation native sur tous les appareils.

Pour la répétition mobile, refaire au minimum : accès, ouverture d’une carte courrier, recherche/filtre, création, détail/chronologie, fermeture d’une fenêtre et retour au tableau de bord. Sur tablette, vérifier le passage rail compact/menu développé et les orientations utiles à la séance. Les dimensions réellement testées doivent être consignées dans le rapport de validation.

## Exemple de courrier à préparer

| Champ | Exemple exclusivement fictif |
| --- | --- |
| Type | Courrier entrant |
| Objet | Note pilote de coordination documentaire - présentation |
| Expéditeur | Institution partenaire B |
| Destinataire | Espace pilote IMPERIUM RDC |
| Service | Direction numérique pilote |
| Agent | Agent pilote A |
| Priorité | Haute |
| Réception | Date du jour de la présentation |
| Échéance | Sept jours après la réception |
| Institution propriétaire | Espace pilote IMPERIUM RDC |
| Observations | Exemple fictif destiné à la revue des usages du 30 novembre 2026. |

Conserver la référence `DEMO/...` affichée après enregistrement pour retrouver rapidement le dossier. La référence est locale au navigateur ; elle n’est pas une référence administrative officielle.

## Ce qu’il faut dire avec précision

| Sujet | Formulation exacte pour le pilote |
| --- | --- |
| Page d’entrée | « Profils de démonstration ; identité institutionnelle à intégrer. » |
| Validation | « Transition de traitement fictive ; aucune décision ni signature officielle. » |
| Réponse préparée | « Nouveau courrier sortant lié à un entrant du même propriétaire ; aucune expédition et aucune clôture automatique de l’entrant. » |
| Échanges | « Simulation des étapes ; aucune transmission à une institution réelle. » |
| Documents | « Fiches documentaires synthétiques ; aucune pièce institutionnelle réelle hébergée. » |
| Hors connexion | « Coque statique préparée en ligne ; données fictives conservées dans ce navigateur. » |
| Sécurité | « Contrôles frontend vérifiés dans le périmètre exécuté ; authentification, autorisation et audit serveur restent à développer. » |
| Résultats des tests | Citer le bilan final 0.6 du rapport de validation. Le bilan 0.5 ci-dessous reste historique : 56 tests Node et 27 parcours Chromium réussis, une capture conditionnelle ignorée, typage strict, audit npm à zéro et compilation réussis. |

## Historique vérifié et publication de la v0.5.0

Le [workflow push main 46368202706](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46368202706), révision publiée `7228537ffd7bb8a878bd4a7dc59f101b2018ceb5`, a réussi : **56 tests Node, 27 parcours Chromium et une capture conditionnelle ignorée**, typage strict, audit npm à zéro vulnérabilité signalée et compilation de production. Les tâches build `141678711747` et deploy `141679110918` sont réussies. Le déploiement a abouti le 30 novembre 2026 à 06:43 UTC. La source de la PR n°5, `628b96ba3ae7cf0b3f2927da3a0a2bdaffc71851`, avait également été validée par le [run de revue 46367381803](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/46367381803).

Six parcours locaux ciblés ont également réussi. Les tests des règles de réponse couvrent la conservation du propriétaire, le préremplissage, les références invalides, la longueur de l’objet, l’intégrité des liens au rechargement et les anciens dossiers sans lien. Les échanges vérifient séparément la structure d’une fiche et l’intégrité du registre complet.

La revue locale couvre **54 états** sur ordinateur (1 440 px), téléphone (390 px) et tablette (820 px), en thèmes clair et sombre. **4 268 échantillons de texte IBM Plex Sans** ont été examinés, sans défaut relevé dans ce périmètre. Les quatre captures v05 figées illustrent l’entrée, le tableau de bord sur ordinateur et tablette, et le registre mobile. Cette recette ciblée ne constitue ni une certification WCAG ni la validation de tous les appareils physiques.

La version publique a été vérifiée en **HTTP 200 sur 11 URL** : page, bundles `index-bUe3Y4zq.js` et `index-gEAy0Yuk.css`, manifeste, service worker, icônes, emblème et les deux polices WOFF2 attendues. Les réponses correspondent au `dist` local par empreinte SHA256 ; les polices sont servies avec le type `font/woff2`. Le manifeste conserve `id`, `start_url` et `scope` sur `/SIGCP/`, le mode `standalone` et trois icônes. Le cache statique est identifié par `9254ae3987de1470e885`, avec **13 ressources**, sans donnée métier ajoutée au cache. Ce contrôle de publication ne prétend pas qu’une installation native a été exécutée sur chaque appareil.

Le **contrôle hors connexion de la version publique a réussi en une tentative effective**, le 30 novembre 2026 : cache HTTP désactivé, service worker actif, rechargement du tableau de bord et de ses 42 dossiers fictifs, styles, images et IBM Plex Sans disponibles, graisses 400 et 700 vérifiées. Les preuves sont conservées dans [le relevé de publication](proofs/v05-public-proof.json) et [le relevé du contrôle hors connexion](proofs/v05-public-offline-proof.json). Cet essai Chromium du pilote ne vaut pas validation de tous les appareils physiques ni synchronisation métier.

## Historique vérifié et publication de la v0.4.0

Le [workflow push main 45986496672](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45986496672), révision `be9463cd13cc596ac63e0e4a190b02272a14c223`, a réussi : **47 tests Node et 23 parcours Chromium réussis**, un scénario de captures conditionnel ignoré, audit npm à zéro vulnérabilité signalée, typage et compilation de production réussis. Six parcours locaux ciblés supplémentaires ont réussi.

Les tâches build et deploy du run main sont toutes deux réussies. La version publique a été vérifiée en HTTP 200 avec `index-DRwZDCfA.js`, `index-CF7AcEUd.css`, son manifeste, son service worker, ses icônes et l’emblème attendu. Le cache statique de la version est identifié par `cc9b9de510c6dda81353`, avec 27 ressources et aucune donnée métier ajoutée au cache.

La revue couvre **53 états sur 6 formats/thèmes**. Sur les 1 407 textes dont le fond est calculable automatiquement, aucun échec mesuré n’a été relevé et le minimum ordinaire observé est **5,038:1**. Les gradients ont fait l’objet d’une revue visuelle manuelle ; ce bilan ciblé ne constitue ni une certification WCAG ni une validation de tous les appareils physiques.

Les quatre captures documentaires v0.4 sont réelles et figées : entrée, tableau de bord sur ordinateur et au format tablette, registre au format téléphone. Les résultats n’établissent pas l’existence de l’identité OIDC/MFA, des habilitations serveur ou de la messagerie institutionnelle, qui restent hors du pilote.

## Historique vérifié de la v0.3.1 — distinct de la recette v0.5.0

Le [workflow main 45886138008](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45886138008), révision `1bee9bf2f77728652758725e404b1aaa1ca68475`, a réussi : **32 tests Node et 19 parcours Chromium réussis**, un scénario de captures conditionnel ignoré, audit npm à zéro vulnérabilité signalée, typage et compilation de production réussis.

Les tâches build et deploy sont toutes deux réussies. La version publique a été contrôlée en HTTP 200 avec ses ressources exactes `index-CA1h1BLN.js` et `index-BctLyuSp.css`, son manifeste, son service worker et son emblème. Le contrôle PWA confirme le cache statique de la version, sans données métier ajoutées au cache.

Les captures finales illustrent l’entrée, le tableau de bord sur ordinateur et tablette, ainsi que les cartes du registre sur téléphone. La recette inclut les parcours tactiles ; elle ne vaut pas démonstration d’une installation native sur chaque appareil réel ni validation de services institutionnels encore absents.

## Historique vérifié de la v0.3 — distinct de la recette v0.5.0

La [CI v0.3, exécution 45881470660](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45881470660) a réussi sur la révision `f6e2175875ddfc3d921db8e0275f192a48445ffb` : **32 tests Node et 17 parcours Chromium réussis**, un scénario de capture conditionnel ignoré, typage strict et compilation réussis, audit npm à zéro vulnérabilité signalée.

Ces résultats portent sur le pilote frontend, ses règles locales et ses parcours navigateur. Ils ne prouvent ni authentification serveur, ni signature officielle, ni conformité de production, ni installation native sur toutes les combinaisons d’appareils. La publication v0.3 a été vérifiée séparément : [déploiement 45881652536](https://github.com/PropheticPowerfulMan/SIGCP/actions/runs/45881652536), réponse HTTP 200, ressources de la version, manifeste et service worker attendus accessibles. Révision publiée : `b8688b1d9e53008efb6d453563d289d5a0d0d58e`.

## Réponses aux questions probables

**Est-ce déjà connecté à la Présidence ?** Aucun annuaire ni système institutionnel réel n’est raccordé à ce pilote. L’emblème fourni sert à la présentation autorisée du projet.

**Les profils garantissent-ils les habilitations ?** Non. Les profils d’entrée sont fictifs. Le refus d’accès selon rôle, service et classification devra être contrôlé côté serveur après intégration de l’identité institutionnelle.

**Pourquoi l’application fonctionne-t-elle sans réseau ?** Une coque composée des ressources statiques approuvées peut être préparée en ligne. Les dossiers de démonstration restent dans le stockage local du navigateur ; les pièces jointes, jetons et futures réponses d’API sensibles ne doivent pas être placés dans le cache du service worker.

**Les données se retrouvent-elles sur un autre appareil ?** Aucune synchronisation de production n’existe. Un autre appareil ou navigateur possède son propre environnement local. Préparer séparément chaque appareil utilisé pendant la séance.

**Peut-on installer sur tous les appareils ?** L’accès web reste disponible sur les navigateurs compatibles. La proposition d’installation, la fenêtre autonome et la commande système diffèrent selon le navigateur et le système. Voir [le guide d’installation](PWA_INSTALLATION.md).

## Solutions de secours

- **Pas de proposition native d’installation** : montrer le guide adapté ; utiliser le menu du navigateur ou poursuivre dans l’onglet web. Ne pas annoncer une installation réussie sur la seule ouverture du guide.
- **Connexion perdue avant la première préparation** : rétablir le réseau ou utiliser les captures réelles et le PDF local ; ne pas promettre un premier chargement hors ligne.
- **Ancienne interface affichée** : revenir en ligne et appliquer la mise à jour proposée après avoir fermé les formulaires. Vérifier la version avant de reprendre.
- **Stockage refusé ou endommagé** : lire le message de l’application ; utiliser un environnement préparé ou réinitialiser explicitement les données fictives. Ne pas présenter la perte de stockage comme un mécanisme de sécurité.
- **Temps réduit** : faire page d’entrée, création, chronologie et synthèse des limites en trois minutes. Reporter l’installation à la période de questions.

## Clôture proposée

> « Le pilote permet de discuter concrètement des usages et de leur évolution. La prochaine décision est de valider le périmètre métier et les responsabilités afin de construire les services institutionnels, leurs habilitations et leurs preuves. »

Proposition technique non homologuée. Ne saisir ni donnée personnelle réelle, ni courrier confidentiel, ni secret de production.
