# SIGCP · Sécurité de la démonstration 0.12

SIGCP est une démonstration publique sur GitHub Pages. L’interface sépare les registres de trois administrations fictives sur un même navigateur. Chaque administration possède trois comptes de démonstration qui partagent ses dossiers. Les profils illustrent des tâches et ne confèrent aucun droit institutionnel. Une personne ayant accès au navigateur peut consulter ou modifier son stockage local.

## Identifiants et sessions

Les [neuf paires d’identifiants](../README.md#accéder-à-la-démonstration) sont publiques. La [validation locale](../src/demo-auth.ts) retrouve l’administration et le rôle à partir du couple e-mail et mot de passe. Les listes sous le formulaire servent à préparer un exemple. Leur sélection ne remplace jamais la vérification des deux champs. L’adresse est limitée à 254 caractères, débarrassée des espaces de début et de fin puis convertie en minuscules. Le mot de passe est limité à 128 caractères et doit correspondre exactement. Le message d’erreur ne reproduit aucune valeur saisie.

Le [formulaire](../src/Login.tsx) ne transmet pas les identifiants à un serveur et ne les inscrit ni dans une URL, ni dans les journaux, ni dans le stockage de l’application. Il demande au navigateur de désactiver la saisie automatique. Le comportement des gestionnaires de mots de passe dépend du poste utilisé.

La [session de présentation](../src/demo-session.ts) au format **v3** contient uniquement la version du format, l’identifiant de l’administration, le rôle et les deux dates d’ouverture et d’expiration. Au chargement, le navigateur refuse les anciennes sessions sans administration, les champs inattendus, les administrations ou rôles inconnus et les dates incohérentes ou expirées. Une nouvelle connexion est nécessaire après le passage depuis la version 0.10.

La session peut être reprise pendant **huit heures à partir de l’ouverture** dans le même onglet. Recharger la page ne prolonge pas ce délai. Une page déjà ouverte ne coupe pas une saisie à l’échéance. Si le stockage de session est indisponible, la présentation reste utilisable en mémoire jusqu’au rechargement. Fermer la session conserve les registres et les préférences.

## Séparation des administrations et reprise des données

Le [module de stockage](../src/registry.ts) sélectionne le registre et le journal des échanges de l’administration active. Il vérifie l’appartenance des dossiers avant écriture. Chaque échange doit renvoyer à un courrier sortant de cette administration, avec la même référence et le même objet. Les exemples fournis et une simple préparation restent dans le journal de départ.

**Remise locale.** Pour un nouvel échange, le bouton « Transmettre au partenaire » rend visibles l’objet, la référence, l’administration d’origine et la date de transmission. La [passerelle de démonstration](../src/inbox.ts) utilise un identifiant technique pour éviter les doubles réceptions. L’agent destinataire doit accepter la remise pour créer un entrant dans son registre. L’expéditeur peut alors voir la référence de réception et la date d’enregistrement. Les observations, les agents et les pièces de chaque dossier restent dans leur espace à l’écran. Cette séparation d’affichage ne protège pas les données contre une personne qui accède au stockage du navigateur.

**Modifications simultanées.** Les onglets actualisent le registre à la réception des événements de stockage. Une écriture ou une réinitialisation est refusée si la version relue diffère de celle de départ. Ces contrôles locaux laissent subsister un intervalle entre la vérification et l’écriture. Une infrastructure de production devra garantir l’atomicité des opérations sur le serveur.

Pour reprendre les données d’une version antérieure, A conserve ses clés locales historiques. B et C utilisent des emplacements dédiés. Si un emplacement dédié manque, la lecture recherche les éléments valides du registre antérieur correspondant au propriétaire du courrier ou à la source de l’échange. Avant de réécrire une ancienne liste commune, A copie les éléments des partenaires qui n’ont pas encore de liste dédiée. Un registre déjà créé ou réinitialisé pour B ou C reste prioritaire.

La réinitialisation remplace les courriers et les échanges de l’administration active par ses exemples. Elle concerne donc ses trois profils. Effacer toutes les données du site depuis le navigateur supprimerait les données de toutes les administrations.

| Emplacement | Contenu et portée |
| --- | --- |
| Mémoire de la page | Formulaire de connexion, saisies non enregistrées et journal d’activité de la session. |
| Stockage de session de l’onglet | Administration, rôle, version et dates de la session v3. Les [brouillons de courrier](../src/draft.ts) ont des clés distinctes par administration, profil et courrier d’origine. Ils restent disponibles dans le même onglet après déconnexion. La réinitialisation efface ceux de l’administration active dans cet onglet. |
| Stockage local du navigateur | Dossiers et journaux d’échanges par administration, préférences d’affichage communes. Aucune synchronisation entre appareils. |
| Cache de l’application | Ressources statiques publiques prévues par le [générateur du service worker](../scripts/build-pwa.mjs), dont le PDF de présentation. Les requêtes avec paramètres ou en-tête d’autorisation et les données métier en sont exclues. |

La [mise à jour obligatoire](RELEASE_V011.md#mettre-à-jour-sigcp) intervient après la préparation d’une nouvelle version ou son activation dans un autre onglet. Une création de courrier ou un motif de correction en cours suspend le rechargement. Avant de confirmer l’activation, terminez ou fermez la saisie. Seuls les brouillons indiqués comme enregistrés dans cet onglet peuvent être repris après rechargement. Un brouillon conservé en mémoire et un motif de correction en cours sont perdus au rechargement.

## Protections du navigateur

La [politique de sécurité du contenu](../index.html) limite les scripts, connexions réseau, polices, workers et manifestes à la même origine. Les images peuvent aussi utiliser des données intégrées. Les scripts intégrés, les gestionnaires JavaScript dans les attributs HTML, les soumissions HTML natives, les objets intégrés, les cadres et les médias sont bloqués. La page interdit également la modification de son URL de base et demande au navigateur de ne pas transmettre de référent.

Deux limites comptent pour la migration. Les styles intégrés restent autorisés pour l’interface. La directive `frame-src` limite les cadres chargés par la page, sans interdire à un site tiers de l’encadrer. La politique déclarée dans le HTML ne peut pas imposer `frame-ancestors`. Le déploiement GitHub Pages du projet ne définit pas d’en-tête HTTP personnalisé pour cette protection.

## Publication et portée des vérifications

Les versions directes sont fixées dans [package.json](../package.json) et l’arbre de dépendances dans [package-lock.json](../package-lock.json). Les six actions du [workflow GitHub Pages](../.github/workflows/pages.yml) utilisent des références de commit précises. La compilation dispose d’un accès en lecture au dépôt. Seule la tâche de publication sur `main`, hors demandes de fusion et après validation, reçoit les permissions d’écriture Pages et de création d’un jeton d’identité.

La revue hors ligne de 39 fichiers de la version 0.9 n’a confirmé aucune vulnérabilité exploitable dans ce périmètre. Elle excluait l’exécution du site, les réglages de l’hébergeur et les versions ultérieures. L’audit npm de la version 0.10 du 16 décembre 2026 n’a signalé aucune vulnérabilité connue dans les dépendances examinées. Ces résultats historiques ne constituent pas une homologation de la version 0.11.

Avant de traiter des données institutionnelles, l’infrastructure cible devra assurer l’identité et l’authentification multifacteur, contrôler les accès à chaque dossier côté serveur, protéger les documents privés et produire un journal d’audit indépendant des postes clients.
