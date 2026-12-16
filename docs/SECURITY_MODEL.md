# IMPERIUM RDC · Sécurité de la démonstration 0.10

Le pilote sur GitHub Pages est une application statique publique. Il permet de présenter des circuits de courrier avec des données synthétiques. Toute personne ayant accès au navigateur peut lire et modifier son stockage local. Les trois profils partagent le même registre fictif et ne confèrent aucun droit institutionnel.

## Identifiants et sessions

Les [comptes de présentation](../README.md#accéder-à-la-démonstration) et leur mot de passe sont publics. La [validation locale](../src/demo-auth.ts) vérifie que le profil et l’adresse correspondent, puis compare le mot de passe en respectant la casse. Les champs acceptent au maximum 254 caractères pour l’adresse et 128 pour le mot de passe. Une combinaison incorrecte ne fait pas réapparaître les valeurs saisies dans le message d’erreur.

Le [formulaire](../src/Login.tsx) ne transmet pas les identifiants à un serveur et ne les inscrit ni dans une URL, ni dans les journaux, ni dans le stockage de l’application. Il demande au navigateur de désactiver la saisie automatique. Le comportement des gestionnaires de mots de passe dépend du poste utilisé.

La [session de présentation](../src/demo-session.ts) est enregistrée sous la clé `imperium-demo-session` dans `sessionStorage`. Elle contient la version du format, le profil et les deux dates d’ouverture et d’expiration. Le navigateur contrôle ces informations au chargement et rejette les formats anciens, les champs inattendus, les rôles inconnus et les dates incohérentes ou expirées.

La durée de reprise est de **huit heures à partir de l’ouverture**, sans prolongation lors d’un rechargement. Une page restée ouverte au-delà de ce délai ne coupe pas automatiquement une saisie. Si le stockage de session est indisponible, la présentation reste utilisable en mémoire jusqu’au rechargement. Fermer la session ne supprime ni les dossiers ni les préférences.

## Données et mise à jour

| Emplacement | Contenu et portée |
| --- | --- |
| Mémoire de la page | Formulaire de connexion et saisies non enregistrées. Fermer ou recharger manuellement la page peut les faire perdre. |
| Stockage local du navigateur | Dossiers fictifs, échanges simulés et préférences. Le registre reste accessible aux autres profils sur ce navigateur. Aucune synchronisation entre appareils. |
| Cache de l’application | Ressources statiques publiques prévues par le [générateur du service worker](../scripts/build-pwa.mjs), dont le seul PDF de présentation. Le cache exclut les requêtes avec paramètres ou en-tête d’autorisation et ne sauvegarde aucun formulaire. |

La [mise à jour obligatoire](RELEASE_V010.md#recevoir-et-appliquer-une-mise-à-jour) repose sur la préparation effective d’une nouvelle version ou son activation dans un autre onglet. Une création de courrier ou un motif de correction en cours suspend le rechargement. Cette protection ne sauvegarde pas automatiquement un brouillon. L’utilisateur doit terminer ou abandonner sa saisie, puis confirmer l’activation.

## Protections du navigateur

La [politique de sécurité du contenu](../index.html) limite les scripts, connexions réseau, polices, workers et manifestes à la même origine. Les images peuvent aussi utiliser des données intégrées. Les scripts intégrés, les gestionnaires JavaScript dans les attributs HTML, les soumissions HTML natives, les objets intégrés, les cadres et les médias sont bloqués. La page interdit également la modification de son URL de base et demande au navigateur de ne pas transmettre de référent.

Deux limites comptent pour la migration. Les styles intégrés restent autorisés pour l’interface. La directive `frame-src` limite les cadres chargés par la page, sans interdire à un site tiers de l’encadrer. La politique déclarée dans le HTML ne peut pas imposer `frame-ancestors`. Le déploiement GitHub Pages du projet ne définit pas d’en-tête HTTP personnalisé pour cette protection.

## Publication et portée des vérifications

Les versions directes sont fixées dans [package.json](../package.json) et l’arbre de dépendances dans [package-lock.json](../package-lock.json). Les six actions du [workflow GitHub Pages](../.github/workflows/pages.yml) utilisent des références de commit précises. La compilation dispose d’un accès en lecture au dépôt. Seule la tâche de publication sur `main`, hors demandes de fusion et après validation, reçoit les permissions d’écriture Pages et de création d’un jeton d’identité.

La revue hors ligne de 39 fichiers de la version 0.9 n’a confirmé aucune vulnérabilité exploitable dans ce périmètre. Elle excluait l’exécution du site, les réglages de l’hébergeur et la version 0.10. L’audit npm séparé du 16 décembre 2026 n’a signalé aucune vulnérabilité connue dans les dépendances examinées. Ces vérifications ciblées ne constituent pas une homologation.

Avant de traiter des données institutionnelles, l’infrastructure cible devra assurer l’identité et l’authentification multifacteur, contrôler les accès à chaque dossier côté serveur, protéger les documents privés et produire un journal d’audit indépendant des postes clients.
